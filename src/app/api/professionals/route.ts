import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { publicListingInclude, toPublicMarketplaceItem } from "@/lib/listing-mapper";
import { SAMPLE_PROFESSIONALS, ProfessionalProfileView } from "@/lib/professionals";
import { prisma } from "@/lib/prisma";

function slugifyBusinessName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const citySlug = searchParams.get("city");
  const specialty = searchParams.get("specialty")?.trim().toLowerCase();

  if (!process.env.DATABASE_URL) {
    const filtered = SAMPLE_PROFESSIONALS.filter((p) => {
      if (citySlug && citySlug !== "all" && p.citySlug !== citySlug) return false;
      if (
        specialty &&
        !p.specialties.some((s) => s.toLowerCase().includes(specialty)) &&
        !p.headline.toLowerCase().includes(specialty)
      ) {
        return false;
      }
      return true;
    });
    return NextResponse.json({
      source: "preview-fallback",
      professionals: filtered,
    });
  }

  try {
    const records = await prisma.professionalProfile.findMany({
      where: {
        ...(citySlug && citySlug !== "all" ? { primaryCity: { slug: citySlug } } : {}),
      },
      include: {
        primaryCity: true,
        portfolioItems: { orderBy: { createdAt: "desc" } },
        user: {
          select: {
            mobileVerified: true,
            verifications: {
              where: { status: "APPROVED" },
              select: { type: true },
            },
            listings: {
              where: { status: ListingStatus.ACTIVE },
              include: publicListingInclude,
              take: 6,
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 40,
    });

    const mapped: ProfessionalProfileView[] = records
      .map((rec) => {
        const verifications: ProfessionalProfileView["verifications"] = [];
        if (rec.user.mobileVerified) verifications.push("Mobile OTP");
        if (rec.user.verifications.some((v) => v.type === "IDENTITY")) {
          verifications.push("Identity");
        }
        if (
          rec.isVerifiedBiz ||
          rec.user.verifications.some((v) => v.type === "BUSINESS_CREDENTIALS")
        ) {
          verifications.push("Business Credentials");
        }

        return {
          id: rec.id,
          slug: rec.slug,
          businessName: rec.businessName,
          headline: rec.headline ?? "Independent Home Service Professional",
          bio: rec.bio ?? "",
          citySlug: rec.primaryCity?.slug ?? "indore",
          cityName: rec.primaryCity?.name ?? "Indore",
          specialties: rec.specialties,
          experienceYears: rec.experienceYears ?? 1,
          serviceRadiusKm: rec.serviceRadiusKm,
          indicativeRate: rec.indicativeRate ?? "Quote on request",
          credentials: rec.credentials ?? "Independent Practice",
          verifications,
          portfolioItems: rec.portfolioItems.map((pf, idx) => ({
            id: pf.id,
            title: pf.title,
            category: pf.category,
            location: pf.location,
            year: pf.year ?? "2026",
            scopeNote: pf.scopeNote ?? "",
            imageUrl: pf.imageUrl ?? undefined,
            palette: (["terracotta", "espresso", "sand", "sage"] as const)[idx % 4],
          })),
          activeListings: rec.user.listings.map(toPublicMarketplaceItem),
          isPreviewSample: false,
        };
      })
      .filter((p) => {
        if (!specialty) return true;
        return (
          p.specialties.some((s) => s.toLowerCase().includes(specialty)) ||
          p.headline.toLowerCase().includes(specialty)
        );
      });

    return NextResponse.json({
      source: "postgresql",
      professionals: mapped,
    });
  } catch (err) {
    console.error("GET /api/professionals error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Unable to load professionals directory." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured yet." },
      { status: 503 }
    );
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Mobile OTP to publish a professional profile." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const businessName = String(body?.businessName ?? "").trim();
  const headline = String(body?.headline ?? "").trim();
  const bio = String(body?.bio ?? "").trim();
  const citySlug = String(body?.citySlug ?? "indore").trim();
  const specialties = Array.isArray(body?.specialties)
    ? body.specialties.map((s: unknown) => String(s).trim()).filter(Boolean)
    : [];
  const indicativeRate = String(body?.indicativeRate ?? "").trim();
  const credentials = String(body?.credentials ?? "").trim();
  const experienceYears = Number(body?.experienceYears ?? 1);
  const serviceRadiusKm = Number(body?.serviceRadiusKm ?? 15);
  const portfolioProject = body?.portfolioProject as
    | { title?: string; category?: string; location?: string; year?: string; scopeNote?: string }
    | undefined;

  if (!businessName || !headline) {
    return NextResponse.json(
      { error: "Business name and headline are required." },
      { status: 400 }
    );
  }

  const city = await prisma.city.findUnique({ where: { slug: citySlug } });
  const baseSlug = slugifyBusinessName(businessName) || `pro-${user.id.slice(-6)}`;

  const existingOwn = await prisma.professionalProfile.findUnique({
    where: { userId: user.id },
  });

  let slug = existingOwn?.slug ?? baseSlug;
  if (!existingOwn) {
    const conflict = await prisma.professionalProfile.findUnique({ where: { slug } });
    if (conflict) {
      slug = `${baseSlug}-${user.id.slice(-4)}`;
    }
  }

  const profile = await prisma.professionalProfile.upsert({
    where: { userId: user.id },
    update: {
      businessName,
      headline,
      bio: bio || null,
      specialties,
      indicativeRate: indicativeRate || null,
      credentials: credentials || null,
      experienceYears: Number.isNaN(experienceYears) ? 1 : Math.max(0, experienceYears),
      serviceRadiusKm: Number.isNaN(serviceRadiusKm) ? 15 : Math.max(1, serviceRadiusKm),
      primaryCityId: city?.id ?? null,
    },
    create: {
      userId: user.id,
      businessName,
      slug,
      headline,
      bio: bio || null,
      specialties,
      indicativeRate: indicativeRate || null,
      credentials: credentials || null,
      experienceYears: Number.isNaN(experienceYears) ? 1 : Math.max(0, experienceYears),
      serviceRadiusKm: Number.isNaN(serviceRadiusKm) ? 15 : Math.max(1, serviceRadiusKm),
      primaryCityId: city?.id ?? null,
    },
  });

  if (portfolioProject?.title && portfolioProject?.category && portfolioProject?.location) {
    await prisma.providerPortfolioItem.create({
      data: {
        profileId: profile.id,
        title: String(portfolioProject.title).trim(),
        category: String(portfolioProject.category).trim(),
        location: String(portfolioProject.location).trim(),
        year: portfolioProject.year ? String(portfolioProject.year).trim() : "2026",
        scopeNote: portfolioProject.scopeNote
          ? String(portfolioProject.scopeNote).trim()
          : null,
      },
    });
  }

  return NextResponse.json({ slug: profile.slug, id: profile.id }, { status: 201 });
}
