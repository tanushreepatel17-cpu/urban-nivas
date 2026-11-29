import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetId = searchParams.get("targetId")?.trim();

  if (!targetId) {
    return NextResponse.json({ error: "targetId query param required." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", reviews: [] });
  }

  const reviews = await prisma.review.findMany({
    where: { targetId },
    include: {
      author: { select: { id: true, name: true, mobileVerified: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({
    source: "postgresql",
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      isVerified: r.isVerified,
      authorName: r.author.name,
      authorMobileVerified: r.author.mobileVerified,
      createdAt: r.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in with Mobile OTP to leave interaction feedback." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const targetId = String(body?.targetId ?? "").trim();
  const rating = Number(body?.rating ?? 0);
  const comment = String(body?.comment ?? "").trim().slice(0, 600);

  if (!targetId || Number.isNaN(rating) || rating < 1 || rating > 5 || !comment) {
    return NextResponse.json(
      { error: "targetId, rating (1-5), and comment are required." },
      { status: 400 }
    );
  }

  if (targetId === user.id) {
    return NextResponse.json(
      { error: "Cannot submit a review for your own account." },
      { status: 400 }
    );
  }

  // Tie interaction feedback to eligible genuine interactions where possible
  const hasInteraction = await prisma.contactRequest.findFirst({
    where: {
      OR: [
        { requesterId: user.id, listing: { ownerId: targetId } },
        { requesterId: targetId, listing: { ownerId: user.id } },
      ],
    },
  });

  const created = await prisma.review.create({
    data: {
      authorId: user.id,
      targetId,
      rating: Math.round(rating),
      comment,
      isVerified: Boolean(hasInteraction),
    },
  });

  return NextResponse.json({ review: created }, { status: 201 });
}
