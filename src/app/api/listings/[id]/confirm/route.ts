import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const AVAILABILITY_WINDOW_DAYS = 7;

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const listing = await prisma.listing.findUnique({ where: { id } });

  if (!listing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }
  if (listing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  if (listing.status === ListingStatus.CLOSED || listing.status === ListingStatus.REJECTED) {
    return NextResponse.json(
      { error: "Closed or rejected listings cannot be reconfirmed." },
      { status: 400 }
    );
  }

  const now = new Date();
  const nextExpiry = new Date(
    now.getTime() + AVAILABILITY_WINDOW_DAYS * 24 * 60 * 60 * 1000
  );
  const nextStatus =
    listing.status === ListingStatus.EXPIRED ? ListingStatus.ACTIVE : listing.status;

  const updated = await prisma.$transaction(async (tx) => {
    const item = await tx.listing.update({
      where: { id: listing.id },
      data: {
        lastConfirmedAt: now,
        expiresAt: nextExpiry,
        status: nextStatus,
      },
    });

    if (listing.status !== nextStatus) {
      await tx.listingStatusHistory.create({
        data: {
          listingId: listing.id,
          fromStatus: listing.status,
          toStatus: nextStatus,
          actorId: user.id,
          reason: "Owner confirmed availability",
        },
      });
    }

    return item;
  }, { maxWait: 10000, timeout: 15000 });

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    lastConfirmedAt: updated.lastConfirmedAt,
    expiresAt: updated.expiresAt,
  });
}
