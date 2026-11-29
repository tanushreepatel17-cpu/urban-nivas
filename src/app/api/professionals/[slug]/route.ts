import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { publicListingInclude, toPublicMarketplaceItem } from "@/lib/listing-mapper";
import { SAMPLE_PROFESSIONALS, ProfessionalProfileView } from "@/lib/professionals";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  if (!process.env.DATABASE_URL) {
    const sample = SAMPLE_PROFESSIONALS.find((p) => p.slug === slug);
    if (!sample) {
      return NextResponse.json({ error: "Professional profile not found." }, { status: 404 });
    }
    return NextResponse.json({ source: "preview-fallback", profile: sample });
  }

  const rec = await prisma.professionalProfile.findUnique({
    where: { slug },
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
          },
        },
      },
    },
  });

  if (!rec) {
    return NextResponse.json({ error: "Professional profile not found." }, { status: 404 });
  }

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

  const profile: ProfessionalProfileView = {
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

  return NextResponse.json({ source: "postgresql", profile });
}
