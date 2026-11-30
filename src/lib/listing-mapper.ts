import { Prisma } from "@prisma/client";
import { MarketplaceItem } from "./marketplace";

export const publicListingInclude = {
  city: true,
  locality: true,
  category: true,
  propertyDetail: true,
  serviceDetail: true,
  requirementDetail: true,
  media: {
    orderBy: { sortOrder: "asc" as const },
  },
  owner: {
    select: {
      mobileVerified: true,
      verifications: {
        where: { status: "APPROVED" },
        select: { type: true },
      },
    },
  },
} satisfies Prisma.ListingInclude;

export type PublicListingRecord = Prisma.ListingGetPayload<{
  include: typeof publicListingInclude;
}>;

export function toPublicMarketplaceItem(record: PublicListingRecord): MarketplaceItem {
  const verifications: MarketplaceItem["verifications"] = [];
  if (record.owner.mobileVerified) verifications.push("Mobile OTP");

  for (const v of record.owner.verifications) {
    if (v.type === "IDENTITY" && !verifications.includes("Identity")) {
      verifications.push("Identity");
    }
    if (v.type === "OWNERSHIP_EVIDENCE" && !verifications.includes("Ownership")) {
      verifications.push("Ownership");
    }
    if (v.type === "BUSINESS_CREDENTIALS" && !verifications.includes("Business")) {
      verifications.push("Business");
    }
  }

  let priceValue = 0;
  let priceLabel = "Price on request";
  let depositLabel: string | undefined;
  let brokerageLabel: string | undefined;
  let areaLabel: string | undefined;
  let bhk: number | undefined;
  let furnishing: MarketplaceItem["furnishing"];
  let timeline: string | undefined;

  if (record.propertyDetail) {
    priceValue = Number(record.propertyDetail.priceMinor);
    const formatted = priceValue.toLocaleString("en-IN");
    priceLabel =
      record.propertyDetail.pricePeriod === "MONTHLY"
        ? `₹${formatted} / month`
        : `₹${formatted}`;
    if (record.propertyDetail.depositAmount) {
      depositLabel = `₹${Number(record.propertyDetail.depositAmount).toLocaleString("en-IN")} deposit`;
    }
    brokerageLabel =
      record.propertyDetail.brokerageTerms ??
      (record.advertiserRole === "OWNER" ? "Zero brokerage (Owner)" : undefined);
    if (record.propertyDetail.areaValue) {
      areaLabel = `${record.propertyDetail.areaValue} ${record.propertyDetail.areaUnit ?? "sq.ft"}`;
    }
    bhk = record.propertyDetail.bhk ?? undefined;
    if (record.propertyDetail.furnishing === "FURNISHED") furnishing = "Furnished";
    if (record.propertyDetail.furnishing === "SEMI_FURNISHED") furnishing = "Semi-Furnished";
    if (record.propertyDetail.furnishing === "UNFURNISHED") furnishing = "Unfurnished";
  } else if (record.serviceDetail) {
    priceValue = Number(record.serviceDetail.indicativePrice ?? 0);
    priceLabel =
      priceValue > 0
        ? `From ₹${priceValue.toLocaleString("en-IN")}`
        : "Quote on request";
  } else if (record.requirementDetail) {
    priceValue = Number(record.requirementDetail.budgetMax ?? 0);
    priceLabel =
      priceValue > 0
        ? `Budget up to ₹${priceValue.toLocaleString("en-IN")}`
        : "Flexible budget";
    bhk = record.requirementDetail.preferredBhk ?? undefined;
    timeline = record.requirementDetail.timeline ?? undefined;
  }

  const confirmedDate = record.lastConfirmedAt ?? record.updatedAt;
  const lastConfirmedAt = `Confirmed ${confirmedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })}`;

  const mediaUrls = record.media.map((m) => m.url);

  return {
    id: record.id,
    kind: record.kind,
    intent: record.intent,
    advertiserRole: record.advertiserRole,
    categorySlug: record.category.slug,
    categoryLabel: record.category.name,
    citySlug: record.city.slug,
    cityName: record.city.name,
    locality: record.locality?.name ?? record.city.name,
    title: record.title,
    description: record.description,
    priceLabel,
    priceValue,
    depositLabel,
    brokerageLabel,
    bhk,
    areaLabel,
    furnishing,
    timeline,
    verifications,
    lastConfirmedAt,
    status:
      record.status === "ACTIVE" || record.status === "EXPIRED"
        ? record.status
        : "PENDING_MODERATION",
    coverImage: mediaUrls[0],
    mediaUrls: mediaUrls.length > 0 ? mediaUrls : undefined,
    isPreviewSample: false,
  };
}
