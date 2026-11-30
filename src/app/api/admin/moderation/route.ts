import { NextResponse } from "next/server";
import { ListingStatus, RoleType } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MODERATOR_ROLES: RoleType[] = [RoleType.ADMIN, RoleType.MODERATOR];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", queue: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(user, MODERATOR_ROLES)) {
    return NextResponse.json({ error: "Moderator or Admin access required." }, { status: 403 });
  }

  const pending = await prisma.listing.findMany({
    where: { status: ListingStatus.PENDING_MODERATION },
    include: {
      city: { select: { name: true } },
      owner: { select: { id: true, name: true, mobileVerified: true } },
    },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  return NextResponse.json({
    source: "postgresql",
    queue: pending.map((item) => ({
      id: item.id,
      title: item.title,
      city: item.city.name,
      kind: item.kind,
      submittedBy: `${item.owner.name} (${
        item.owner.mobileVerified ? "Mobile OTP Verified" : "Unverified"
      })`,
      status: item.status,
      createdAt: item.createdAt,
    })),
  });
}

export async function PATCH(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(user, MODERATOR_ROLES)) {
    return NextResponse.json({ error: "Moderator or Admin access required." }, { status: 403 });
  }

  const body = await request.json();
  const listingId = String(body?.listingId ?? "").trim();
  const decision = body?.decision as "APPROVE" | "REJECT";
  const reason = String(body?.reason ?? "").trim();

  if (!listingId || (decision !== "APPROVE" && decision !== "REJECT")) {
    return NextResponse.json({ error: "listingId and decision required." }, { status: 400 });
  }
  if (decision === "REJECT" && !reason) {
    return NextResponse.json(
      { error: "Rejection requires a clear reason for the user." },
      { status: 400 }
    );
  }

  const existing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!existing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  const nextStatus =
    decision === "APPROVE" ? ListingStatus.ACTIVE : ListingStatus.REJECTED;

  const updated = await prisma.$transaction(async (tx) => {
    const item = await tx.listing.update({
      where: { id: listingId },
      data: {
        status: nextStatus,
        rejectionReason: decision === "REJECT" ? reason : null,
      },
    });

    await tx.listingStatusHistory.create({
      data: {
        listingId,
        fromStatus: existing.status,
        toStatus: nextStatus,
        actorId: user.id,
        reason: reason || "Approved by moderator",
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: decision === "APPROVE" ? "LISTING_APPROVED" : "LISTING_REJECTED",
        entity: "Listing",
        entityId: listingId,
        metadata: { reason: reason || null },
      },
    });

    return item;
  }, { maxWait: 10000, timeout: 15000 });

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    rejectionReason: updated.rejectionReason,
  });
}
