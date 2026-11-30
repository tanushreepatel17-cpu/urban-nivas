import { NextResponse } from "next/server";
import { RoleType, VerificationStatus } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MODERATOR_ROLES: RoleType[] = [RoleType.ADMIN, RoleType.MODERATOR];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", requests: [] });
  }

  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(actor, MODERATOR_ROLES)) {
    return NextResponse.json({ error: "Moderator or Admin access required." }, { status: 403 });
  }

  const rows = await prisma.verificationRequest.findMany({
    include: {
      user: { select: { id: true, name: true, phone: true, mobileVerified: true } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 50,
  });

  return NextResponse.json({
    source: "postgresql",
    requests: rows.map((row) => ({
      id: row.id,
      type: row.type,
      status: row.status,
      evidenceRef: row.evidenceRef,
      notes: row.notes,
      createdAt: row.createdAt,
      user: {
        id: row.user.id,
        name: row.user.name,
        phoneMasked: `${row.user.phone.slice(0, 6)}****${row.user.phone.slice(-2)}`,
        mobileVerified: row.user.mobileVerified,
      },
    })),
  });
}

export async function PATCH(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(actor, MODERATOR_ROLES)) {
    return NextResponse.json({ error: "Moderator or Admin access required." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const requestId = String(body?.requestId ?? "").trim();
  const decision = String(body?.decision ?? "").toUpperCase();
  const notes = typeof body?.notes === "string" ? body.notes.trim().slice(0, 500) : undefined;

  if (!requestId || (decision !== "APPROVE" && decision !== "REJECT")) {
    return NextResponse.json(
      { error: "Valid requestId and decision (APPROVE or REJECT) required." },
      { status: 400 }
    );
  }

  const existing = await prisma.verificationRequest.findUnique({ where: { id: requestId } });
  if (!existing) {
    return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
  }

  const nextStatus =
    decision === "APPROVE" ? VerificationStatus.APPROVED : VerificationStatus.REJECTED;

  const updated = await prisma.$transaction(
    async (tx) => {
      const req = await tx.verificationRequest.update({
        where: { id: requestId },
        data: {
          status: nextStatus,
          reviewedBy: actor.id,
          reviewedAt: new Date(),
          ...(notes ? { notes } : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: decision === "APPROVE" ? "VERIFICATION_APPROVED" : "VERIFICATION_REJECTED",
          entity: "VerificationRequest",
          entityId: requestId,
          metadata: { type: existing.type, userId: existing.userId },
        },
      });

      return req;
    },
    { maxWait: 10000, timeout: 15000 }
  );

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    notes: updated.notes,
  });
}
