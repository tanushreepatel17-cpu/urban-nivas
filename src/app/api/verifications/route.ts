import { NextResponse } from "next/server";
import { VerificationStatus, VerificationType } from "@prisma/client";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_TYPES: VerificationType[] = [
  VerificationType.IDENTITY,
  VerificationType.OWNERSHIP_EVIDENCE,
  VerificationType.BUSINESS_CREDENTIALS,
];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const requests = await prisma.verificationRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const type = body?.type as VerificationType;
    const evidenceRef = String(body?.evidenceRef ?? "").trim().slice(0, 240);
    const notes = String(body?.notes ?? "").trim().slice(0, 500) || null;

    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Verification type must be IDENTITY, OWNERSHIP_EVIDENCE, or BUSINESS_CREDENTIALS." },
        { status: 400 }
      );
    }

    if (evidenceRef.length < 4) {
      return NextResponse.json(
        { error: "Provide a concise document summary or reference (at least 4 characters)." },
        { status: 400 }
      );
    }

    const existing = await prisma.verificationRequest.findFirst({
      where: {
        userId: user.id,
        type,
        status: { in: [VerificationStatus.PENDING, VerificationStatus.APPROVED] },
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.status === VerificationStatus.APPROVED
              ? "This verification badge is already approved on your account."
              : "A pending review already exists for this verification type.",
        },
        { status: 409 }
      );
    }

    const created = await prisma.verificationRequest.create({
      data: {
        userId: user.id,
        type,
        status: VerificationStatus.PENDING,
        evidenceRef,
        notes,
      },
    });

    return NextResponse.json({ request: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/verifications error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Unable to submit verification request." }, { status: 500 });
  }
}
