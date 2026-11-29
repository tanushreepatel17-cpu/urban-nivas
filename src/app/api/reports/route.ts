import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_REASON_CODES = new Set([
  "FAKE_OR_SCAM",
  "DUPLICATE",
  "STALE_OR_UNAVAILABLE",
  "MISLEADING_PRICING",
  "ABUSIVE_CONTENT",
  "OTHER",
]);

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in via Mobile OTP to report a listing." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const listingId = body?.listingId ? String(body.listingId).trim() : null;
  const reasonCode = String(body?.reasonCode ?? "OTHER").toUpperCase();
  const details = String(body?.details ?? "").trim().slice(0, 500);

  if (!listingId || !ALLOWED_REASON_CODES.has(reasonCode)) {
    return NextResponse.json(
      { error: "Valid listingId and reasonCode are required." },
      { status: 400 }
    );
  }

  const report = await prisma.report.create({
    data: {
      listingId,
      reporterId: user.id,
      reasonCode,
      details: details || null,
    },
  });

  return NextResponse.json({ reportId: report.id, status: report.status }, { status: 201 });
}
