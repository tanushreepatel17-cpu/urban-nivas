import { NextResponse } from "next/server";
import { ListingKind, ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ quotations: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const listingId = searchParams.get("listingId");

  if (!listingId) {
    return NextResponse.json({ error: "listingId query param required." }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { ownerId: true, kind: true },
  });

  if (!listing || listing.kind !== ListingKind.SERVICE_REQUIREMENT) {
    return NextResponse.json({ error: "Service requirement not found." }, { status: 404 });
  }

  // Competing providers must NEVER see rival quotes; only the requirement owner sees all quotes
  const isRequirementOwner = listing.ownerId === user.id;

  const quotes = await prisma.quotation.findMany({
    where: {
      listingId,
      ...(isRequirementOwner ? {} : { providerId: user.id }),
    },
    include: {
      provider: { select: { id: true, name: true, mobileVerified: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    isRequirementOwner,
    quotations: quotes.map((q) => ({
      id: q.id,
      providerName: q.provider.name,
      providerVerified: q.provider.mobileVerified,
      totalAmount: Number(q.totalAmount),
      timelineText: q.timelineText,
      warrantyText: q.warrantyText,
      terms: q.terms,
      status: q.status,
      createdAt: q.createdAt,
      items: q.items.map((item) => ({
        id: item.id,
        scopeItem: item.scopeItem,
        material: item.material,
        amount: Number(item.amount),
      })),
    })),
  });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json();
  const listingId = String(body?.listingId ?? "").trim();
  const totalAmount = Number(body?.totalAmount ?? 0);
  const timelineText = String(body?.timelineText ?? "").trim();
  const warrantyText = body?.warrantyText ? String(body.warrantyText).trim() : null;
  const terms = body?.terms ? String(body.terms).trim() : null;
  const scopeItems = Array.isArray(body?.items) ? body.items : [];

  if (!listingId || Number.isNaN(totalAmount) || totalAmount <= 0 || !timelineText) {
    return NextResponse.json(
      { error: "listingId, positive totalAmount, and timelineText are required." },
      { status: 400 }
    );
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (
    !listing ||
    listing.kind !== ListingKind.SERVICE_REQUIREMENT ||
    listing.status !== ListingStatus.ACTIVE
  ) {
    return NextResponse.json(
      { error: "Active service requirement not found." },
      { status: 404 }
    );
  }
  if (listing.ownerId === user.id) {
    return NextResponse.json(
      { error: "Cannot submit a quotation on your own service requirement." },
      { status: 400 }
    );
  }

  const created = await prisma.quotation.create({
    data: {
      listingId,
      providerId: user.id,
      totalAmount: BigInt(Math.round(totalAmount)),
      timelineText,
      warrantyText,
      terms,
      items: {
        create: scopeItems
          .filter((i: { scopeItem?: string; amount?: number }) => i?.scopeItem && Number(i?.amount) > 0)
          .map((i: { scopeItem: string; material?: string; amount: number }) => ({
            scopeItem: String(i.scopeItem).trim(),
            material: i.material ? String(i.material).trim() : null,
            amount: BigInt(Math.round(Number(i.amount))),
          })),
      },
    },
  });

  return NextResponse.json({ id: created.id, status: created.status }, { status: 201 });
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
  const quotationId = String(body?.quotationId ?? "").trim();
  const status = String(body?.status ?? "").toUpperCase();

  if (!quotationId || !["SHORTLISTED", "PREFERRED"].includes(status)) {
    return NextResponse.json({ error: "Valid quotationId and status required." }, { status: 400 });
  }

  const quote = await prisma.quotation.findUnique({
    where: { id: quotationId },
    include: { listing: { select: { ownerId: true } } },
  });

  if (!quote) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }
  if (quote.listing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const updated = await prisma.quotation.update({
    where: { id: quotationId },
    data: { status },
  });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
