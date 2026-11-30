import { NextResponse } from "next/server";
import {
  AdvertiserRole,
  ListingIntent,
  ListingKind,
  ListingStatus,
  Prisma,
} from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import {
  publicListingInclude,
  toPublicMarketplaceItem,
} from "@/lib/listing-mapper";
import {
  SAMPLE_MARKETPLACE_ITEMS,
  sanitizeMediaUrls,
} from "@/lib/marketplace";
import { detectListingSignals, maskExposedPhones } from "@/lib/moderation";
import { prisma } from "@/lib/prisma";

const AVAILABILITY_WINDOW_DAYS = 7;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const citySlug = searchParams.get("city");
  const kindParam = searchParams.get("kind") as ListingKind | null;
  const intentParam = searchParams.get("intent") as ListingIntent | null;
  const categorySlug = searchParams.get("category");
  const q = searchParams.get("q")?.trim();

  if (!process.env.DATABASE_URL) {
    const filtered = SAMPLE_MARKETPLACE_ITEMS.filter((item) => {
      if (citySlug && citySlug !== "all" && item.citySlug !== citySlug) return false;
      if (kindParam && item.kind !== kindParam) return false;
      if (intentParam && item.intent !== intentParam) return false;
      if (categorySlug && categorySlug !== "all" && item.categorySlug !== categorySlug) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description} ${item.locality}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });

    return NextResponse.json({
      source: "preview-fallback",
      count: filtered.length,
      listings: filtered,
    });
  }

  try {
    const where: Prisma.ListingWhereInput = {
      status: ListingStatus.ACTIVE,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      ...(citySlug && citySlug !== "all" ? { city: { slug: citySlug } } : {}),
      ...(kindParam ? { kind: kindParam } : {}),
      ...(intentParam ? { intent: intentParam } : {}),
      ...(categorySlug && categorySlug !== "all"
        ? { category: { slug: categorySlug } }
        : {}),
      ...(q
        ? {
            AND: [
              {
                OR: [
                  { title: { contains: q, mode: "insensitive" } },
                  { description: { contains: q, mode: "insensitive" } },
                  { locality: { name: { contains: q, mode: "insensitive" } } },
                ],
              },
            ],
          }
        : {}),
    };

    const records = await prisma.listing.findMany({
      where,
      include: publicListingInclude,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const listings = records.map(toPublicMarketplaceItem);
    return NextResponse.json({
      source: "postgresql",
      count: listings.length,
      listings,
    });
  } catch (err) {
    console.error("GET /api/listings error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Unable to query database listings." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        error: "DATABASE_URL is not configured. Copy .env.example to .env and run Prisma migrations.",
      },
      { status: 503 }
    );
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please verify your mobile number via OTP before posting a listing." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const kind = body?.kind as ListingKind;
    const intent = body?.intent as ListingIntent;
    const advertiserRole = body?.advertiserRole as AdvertiserRole;
    const citySlug = String(body?.citySlug ?? "").trim();
    const localityName = String(body?.locality ?? "").trim();
    const categorySlug = String(body?.categorySlug ?? "").trim();
    const title = String(body?.title ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const priceValue = Number(body?.priceValue ?? 0);

    if (
      !kind ||
      !intent ||
      !advertiserRole ||
      !citySlug ||
      !categorySlug ||
      !title ||
      !description ||
      Number.isNaN(priceValue) ||
      priceValue <= 0
    ) {
      return NextResponse.json(
        { error: "Missing or invalid required listing fields." },
        { status: 400 }
      );
    }

    const [city, category] = await Promise.all([
      prisma.city.findUnique({ where: { slug: citySlug } }),
      prisma.category.findUnique({ where: { slug: categorySlug } }),
    ]);

    if (!city || !category) {
      return NextResponse.json(
        { error: "Invalid city or category selected. Run prisma db seed first." },
        { status: 400 }
      );
    }

    let localityId: string | null = null;
    if (localityName) {
      const localitySlug = localityName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const existingLoc = await prisma.locality.findUnique({
        where: { cityId_slug: { cityId: city.id, slug: localitySlug } },
      });
      if (existingLoc) {
        localityId = existingLoc.id;
      } else {
        const createdLoc = await prisma.locality.create({
          data: { cityId: city.id, name: localityName, slug: localitySlug },
        });
        localityId = createdLoc.id;
      }
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + AVAILABILITY_WINDOW_DAYS * 24 * 60 * 60 * 1000
    );

    const existingCityListings = await prisma.listing.findMany({
      where: { cityId: city.id, status: ListingStatus.ACTIVE },
      select: { title: true, description: true },
      take: 40,
    });

    const signals = detectListingSignals({
      title,
      description,
      priceValue,
      intent,
      existingTitles: existingCityListings.map((l) => `${l.title} ${l.description}`),
    });

    const safeTitle = maskExposedPhones(title).maskedText;
    const safeDescription = maskExposedPhones(description).maskedText;
    const validMediaUrls = sanitizeMediaUrls(body?.mediaUrls);
    const moderationNote =
      signals.length > 0
        ? `Submitted with signals: ${signals.map((s) => s.code).join(", ")}`
        : "Submitted by verified user";

    const created = await prisma.$transaction(async (tx) => {
      const listing = await tx.listing.create({
        data: {
          ownerId: user.id,
          kind,
          intent,
          advertiserRole,
          categoryId: category.id,
          cityId: city.id,
          localityId,
          title: safeTitle,
          description: safeDescription,
          status: ListingStatus.PENDING_MODERATION,
          showExactAddr: Boolean(body?.showExactAddr ?? false),
          allowCall: Boolean(body?.allowCall ?? false),
          allowWhatsApp: Boolean(body?.allowWhatsApp ?? false),
          lastConfirmedAt: now,
          expiresAt,
          ...(validMediaUrls.length > 0
            ? {
                media: {
                  create: validMediaUrls.map((url, index) => ({
                    url,
                    mediaType: "IMAGE",
                    sortOrder: index,
                  })),
                },
              }
            : {}),
          statusHistory: {
            create: {
              toStatus: ListingStatus.PENDING_MODERATION,
              actorId: user.id,
              reason: moderationNote,
            },
          },
          ...(kind === ListingKind.PROPERTY_OFFER
            ? {
                propertyDetail: {
                  create: {
                    priceMinor: BigInt(Math.round(priceValue)),
                    pricePeriod: intent === ListingIntent.RENT ? "MONTHLY" : "TOTAL",
                    depositAmount: body?.deposit
                      ? BigInt(Math.round(Number(body.deposit)))
                      : null,
                    bhk: body?.bhk ? Number(body.bhk) : null,
                    areaValue: body?.area ? Number(body.area) : null,
                    areaUnit: "sqft",
                    amenities: [],
                  },
                },
              }
            : {}),
          ...(kind === ListingKind.SERVICE_OFFER
            ? {
                serviceDetail: {
                  create: {
                    indicativePrice: BigInt(Math.round(priceValue)),
                    pricingUnit: "QUOTE_ON_REQUEST",
                  },
                },
              }
            : {}),
          ...(kind === ListingKind.PROPERTY_REQUIREMENT ||
          kind === ListingKind.SERVICE_REQUIREMENT
            ? {
                requirementDetail: {
                  create: {
                    budgetMax: BigInt(Math.round(priceValue)),
                    preferredBhk: body?.bhk ? Number(body.bhk) : null,
                    preferredAreaMin: body?.area ? Number(body.area) : null,
                    areaUnit: "sqft",
                    timeline: body?.timeline ? String(body.timeline) : "WITHIN_30_DAYS",
                  },
                },
              }
            : {}),
        },
        include: publicListingInclude,
      });

      return listing;
    });

    return NextResponse.json(
      {
        status: created.status,
        listing: toPublicMarketplaceItem(created),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/listings error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Failed to create listing." }, { status: 500 });
  }
}
