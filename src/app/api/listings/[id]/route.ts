import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import {
  publicListingInclude,
  toPublicMarketplaceItem,
} from "@/lib/listing-mapper";
import { SAMPLE_MARKETPLACE_ITEMS } from "@/lib/marketplace";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!process.env.DATABASE_URL) {
    const sample = SAMPLE_MARKETPLACE_ITEMS.find((item) => item.id === id);
    if (!sample) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }
    return NextResponse.json({ source: "preview-fallback", listing: sample });
  }

  const record = await prisma.listing.findUnique({
    where: { id },
    include: publicListingInclude,
  });

  if (!record) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  const user = await getSessionUser();
  const isOwner = user?.id === record.ownerId;

  if (record.status !== ListingStatus.ACTIVE && !isOwner) {
    return NextResponse.json({ error: "Listing not available." }, { status: 404 });
  }

  return NextResponse.json({
    source: "postgresql",
    isOwner,
    listing: toPublicMarketplaceItem(record),
  });
}

export async function PATCH(
  request: Request,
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
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }
  if (existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const body = await request.json();
  const action = body?.action as "PAUSE" | "RESUME" | "CLOSE";
  const closureReason = body?.closureReason ? String(body.closureReason) : null;

  let nextStatus: ListingStatus;
  if (action === "PAUSE" && existing.status === ListingStatus.ACTIVE) {
    nextStatus = ListingStatus.PAUSED;
  } else if (action === "RESUME" && existing.status === ListingStatus.PAUSED) {
    nextStatus = ListingStatus.ACTIVE;
  } else if (action === "CLOSE") {
    nextStatus = ListingStatus.CLOSED;
  } else {
    return NextResponse.json(
      { error: "Invalid lifecycle transition for current listing status." },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const item = await tx.listing.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(action === "CLOSE" && closureReason ? { closureReason } : {}),
      },
    });

    await tx.listingStatusHistory.create({
      data: {
        listingId: id,
        fromStatus: existing.status,
        toStatus: nextStatus,
        actorId: user.id,
        reason: closureReason ?? `Owner action: ${action}`,
      },
    });

    return item;
  }, { maxWait: 10000, timeout: 15000 });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
