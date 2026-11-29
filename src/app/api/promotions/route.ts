import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { PROPOSED_LAUNCH_PLANS } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      source: "preview-fallback",
      plans: PROPOSED_LAUNCH_PLANS,
      orders: [],
    });
  }

  const user = await getSessionUser();
  const orders = user
    ? await prisma.promotionOrder.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      })
    : [];

  return NextResponse.json({
    source: "postgresql",
    plans: PROPOSED_LAUNCH_PLANS,
    orders,
  });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in with Mobile OTP to start a promotion order." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const planCode = String(body?.planCode ?? "").trim();
  const listingId = body?.listingId ? String(body.listingId).trim() : null;
  const idempotencyKey = String(body?.idempotencyKey ?? "").trim();

  const plan = PROPOSED_LAUNCH_PLANS.find((p) => p.code === planCode);
  if (!plan || !plan.amountInr || plan.amountInr <= 0 || !idempotencyKey) {
    return NextResponse.json(
      { error: "Valid paid promotion planCode and idempotencyKey are required." },
      { status: 400 }
    );
  }

  const existing = await prisma.promotionOrder.findUnique({
    where: { idempotencyKey },
  });
  if (existing) {
    return NextResponse.json({ order: existing, idempotentHit: true });
  }

  const order = await prisma.promotionOrder.create({
    data: {
      userId: user.id,
      listingId,
      planCode: plan.code,
      amountInr: plan.amountInr,
      idempotencyKey,
      status: "PENDING_PAYMENT",
    },
  });

  return NextResponse.json({ order }, { status: 201 });
}
