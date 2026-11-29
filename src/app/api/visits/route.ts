import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ incoming: [], outgoing: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const listingId = searchParams.get("listingId");

  const [incoming, outgoing] = await Promise.all([
    prisma.visitRequest.findMany({
      where: {
        listing: { ownerId: user.id },
        ...(listingId ? { listingId } : {}),
      },
      include: {
        listing: { select: { id: true, title: true } },
        seeker: { select: { id: true, name: true, mobileVerified: true } },
      },
      orderBy: { slotStart: "asc" },
    }),
    prisma.visitRequest.findMany({
      where: {
        seekerId: user.id,
        ...(listingId ? { listingId } : {}),
      },
      include: {
        listing: { select: { id: true, title: true } },
      },
      orderBy: { slotStart: "asc" },
    }),
  ]);

  return NextResponse.json({ incoming, outgoing });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Mobile OTP to request a visit slot." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const listingId = String(body?.listingId ?? "").trim();
  const slotStartRaw = String(body?.slotStart ?? "");
  const slotEndRaw = String(body?.slotEnd ?? "");

  const slotStart = new Date(slotStartRaw);
  const slotEnd = new Date(slotEndRaw);

  if (
    !listingId ||
    Number.isNaN(slotStart.getTime()) ||
    Number.isNaN(slotEnd.getTime()) ||
    slotEnd <= slotStart
  ) {
    return NextResponse.json(
      { error: "Valid listingId, slotStart, and slotEnd are required." },
      { status: 400 }
    );
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== ListingStatus.ACTIVE) {
    return NextResponse.json({ error: "Active listing not found." }, { status: 404 });
  }
  if (listing.ownerId === user.id) {
    return NextResponse.json(
      { error: "Cannot schedule a visit to your own listing." },
      { status: 400 }
    );
  }

  // Prevent overlapping accepted visits on the same listing
  const conflict = await prisma.visitRequest.findFirst({
    where: {
      listingId,
      status: "ACCEPTED",
      slotStart: { lt: slotEnd },
      slotEnd: { gt: slotStart },
    },
  });

  if (conflict) {
    return NextResponse.json(
      { error: "That time slot is already booked. Please choose another slot." },
      { status: 409 }
    );
  }

  const visit = await prisma.visitRequest.create({
    data: {
      listingId,
      seekerId: user.id,
      slotStart,
      slotEnd,
      status: "REQUESTED",
    },
  });

  return NextResponse.json({ visit }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body?.id ?? "").trim();
  const status = String(body?.status ?? "").toUpperCase();

  if (!id || !["ACCEPTED", "RESCHEDULED", "CANCELLED"].includes(status)) {
    return NextResponse.json({ error: "Valid visit id and status required." }, { status: 400 });
  }

  const existing = await prisma.visitRequest.findUnique({
    where: { id },
    include: { listing: { select: { ownerId: true } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Visit request not found." }, { status: 404 });
  }

  const isOwner = existing.listing.ownerId === user.id;
  const isSeeker = existing.seekerId === user.id;

  if (!isOwner && !(isSeeker && status === "CANCELLED")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const updated = await prisma.visitRequest.update({
    where: { id },
    data: { status },
  });

  return NextResponse.json({ visit: updated });
}
