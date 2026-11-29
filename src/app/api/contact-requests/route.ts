import { NextResponse } from "next/server";
import { ContactRequestStatus, ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ incoming: [], outgoing: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const [incoming, outgoing] = await Promise.all([
    prisma.contactRequest.findMany({
      where: { listing: { ownerId: user.id } },
      include: {
        listing: { select: { id: true, title: true } },
        requester: { select: { id: true, name: true, mobileVerified: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactRequest.findMany({
      where: { requesterId: user.id },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            allowCall: true,
            allowWhatsApp: true,
            owner: { select: { id: true, name: true, phone: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Only reveal owner phone if request is ACCEPTED and owner enabled call/WhatsApp
  const safeOutgoing = outgoing.map((req) => {
    const canRevealPhone =
      req.status === ContactRequestStatus.ACCEPTED &&
      (req.listing.allowCall || req.listing.allowWhatsApp);

    return {
      id: req.id,
      status: req.status,
      message: req.message,
      createdAt: req.createdAt,
      listingId: req.listing.id,
      listingTitle: req.listing.title,
      ownerName: req.listing.owner.name,
      ownerPhone: canRevealPhone ? req.listing.owner.phone : null,
    };
  });

  return NextResponse.json({ incoming, outgoing: safeOutgoing });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Verify your mobile number via OTP to send a contact request." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const listingId = String(body?.listingId ?? "").trim();
  const message = String(body?.message ?? "").trim().slice(0, 500);

  if (!listingId) {
    return NextResponse.json({ error: "listingId is required." }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== ListingStatus.ACTIVE) {
    return NextResponse.json({ error: "Active listing not found." }, { status: 404 });
  }
  if (listing.ownerId === user.id) {
    return NextResponse.json(
      { error: "You cannot send a contact request to your own listing." },
      { status: 400 }
    );
  }

  const created = await prisma.contactRequest.upsert({
    where: {
      listingId_requesterId: {
        listingId,
        requesterId: user.id,
      },
    },
    update: { message },
    create: {
      listingId,
      requesterId: user.id,
      message,
    },
  });

  return NextResponse.json({ request: created }, { status: 201 });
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
  const requestId = String(body?.id ?? "");
  const status = body?.status as ContactRequestStatus;

  if (
    !requestId ||
    (status !== ContactRequestStatus.ACCEPTED &&
      status !== ContactRequestStatus.DECLINED)
  ) {
    return NextResponse.json({ error: "Valid id and status required." }, { status: 400 });
  }

  const existing = await prisma.contactRequest.findUnique({
    where: { id: requestId },
    include: { listing: { select: { ownerId: true } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Contact request not found." }, { status: 404 });
  }
  if (existing.listing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const updated = await prisma.contactRequest.update({
    where: { id: requestId },
    data: { status },
  });

  return NextResponse.json({ request: updated });
}
