import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { publicListingInclude, toPublicMarketplaceItem } from "@/lib/listing-mapper";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ favorites: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const favs = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { listing: { include: publicListingInclude } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    favorites: favs.map((f) => toPublicMarketplaceItem(f.listing)),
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
  if (!listingId) {
    return NextResponse.json({ error: "listingId is required." }, { status: 400 });
  }

  const listingExists = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { id: true },
  });
  if (!listingExists) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_listingId: { userId: user.id, listingId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorited: false });
  }

  await prisma.favorite.create({
    data: { userId: user.id, listingId },
  });
  return NextResponse.json({ favorited: true }, { status: 201 });
}
