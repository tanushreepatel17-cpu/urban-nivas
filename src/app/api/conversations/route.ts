import { NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ conversations: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const memberships = await prisma.conversationMember.findMany({
    where: { userId: user.id },
    include: {
      conversation: {
        include: {
          listing: { select: { id: true, title: true } },
          members: {
            include: { user: { select: { id: true, name: true } } },
          },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      },
    },
    orderBy: { conversation: { updatedAt: "desc" } },
  });

  return NextResponse.json({
    conversations: memberships.map((m) => ({
      id: m.conversation.id,
      listingId: m.conversation.listing?.id ?? null,
      listingTitle: m.conversation.listing?.title ?? "Direct conversation",
      participants: m.conversation.members
        .filter((mem) => mem.userId !== user.id)
        .map((mem) => mem.user.name),
      lastMessage: m.conversation.messages[0]?.body ?? null,
      updatedAt: m.conversation.updatedAt,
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
  if (!listingId) {
    return NextResponse.json({ error: "listingId is required." }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== ListingStatus.ACTIVE) {
    return NextResponse.json({ error: "Active listing not found." }, { status: 404 });
  }
  if (listing.ownerId === user.id) {
    return NextResponse.json(
      { error: "Cannot start a conversation with yourself." },
      { status: 400 }
    );
  }

  const existing = await prisma.conversation.findFirst({
    where: {
      listingId,
      AND: [
        { members: { some: { userId: user.id } } },
        { members: { some: { userId: listing.ownerId } } },
      ],
    },
  });

  if (existing) {
    return NextResponse.json({ conversationId: existing.id });
  }

  const created = await prisma.conversation.create({
    data: {
      listingId,
      members: {
        create: [{ userId: user.id }, { userId: listing.ownerId }],
      },
    },
  });

  return NextResponse.json({ conversationId: created.id }, { status: 201 });
}
