import { NextResponse } from "next/server";
import { ListingStatus, RoleType } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Stale-listing expiry worker endpoint (Spec Section 7 & 15).
 * Marks active listings past `expiresAt` as EXPIRED and records history.
 * Accepts either `x-cron-secret`, `Authorization: Bearer <CRON_SECRET>` (Vercel Cron), or an ADMIN session.
 */
async function runExpireListings(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const cronSecret = process.env.CRON_SECRET;
  const providedSecret = request.headers.get("x-cron-secret");
  const authHeader = request.headers.get("authorization");
  const bearerSecret = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : null;
  const authorizedByCron = Boolean(
    cronSecret && (providedSecret === cronSecret || bearerSecret === cronSecret)
  );

  if (!authorizedByCron) {
    const user = await getSessionUser();
    if (!hasAnyRole(user, [RoleType.ADMIN])) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  const now = new Date();
  const staleListings = await prisma.listing.findMany({
    where: {
      status: ListingStatus.ACTIVE,
      expiresAt: { lt: now },
    },
    select: { id: true },
  });

  if (staleListings.length === 0) {
    return NextResponse.json({ expiredCount: 0 });
  }

  const ids = staleListings.map((l) => l.id);

  await prisma.$transaction(async (tx) => {
    await tx.listing.updateMany({
      where: { id: { in: ids } },
      data: { status: ListingStatus.EXPIRED },
    });

    await tx.listingStatusHistory.createMany({
      data: ids.map((listingId) => ({
        listingId,
        fromStatus: ListingStatus.ACTIVE,
        toStatus: ListingStatus.EXPIRED,
        reason: "7-day availability window elapsed without reconfirmation",
      })),
    });
  }, { maxWait: 10000, timeout: 15000 });

  return NextResponse.json({ expiredCount: ids.length });
}

export async function GET(request: Request) {
  return runExpireListings(request);
}

export async function POST(request: Request) {
  return runExpireListings(request);
}
