import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { publicListingInclude, toPublicMarketplaceItem } from "@/lib/listing-mapper";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ listings: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const records = await prisma.listing.findMany({
    where: { ownerId: user.id },
    include: publicListingInclude,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    listings: records.map((r) => ({
      ...toPublicMarketplaceItem(r),
      rawStatus: r.status,
      rejectionReason: r.rejectionReason,
      closureReason: r.closureReason,
      expiresAt: r.expiresAt,
    })),
  });
}
