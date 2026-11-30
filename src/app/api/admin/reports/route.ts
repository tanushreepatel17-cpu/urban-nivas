import { NextResponse } from "next/server";
import { ReportStatus, RoleType } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MODERATOR_ROLES: RoleType[] = [RoleType.ADMIN, RoleType.MODERATOR];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", reports: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(user, MODERATOR_ROLES)) {
    return NextResponse.json({ error: "Moderator or Admin access required." }, { status: 403 });
  }

  const reports = await prisma.report.findMany({
    include: {
      listing: { select: { id: true, title: true, status: true } },
      reporter: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ source: "postgresql", reports });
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
  const reportId = String(body?.reportId ?? "").trim();
  const status = body?.status as ReportStatus;
  const note = String(body?.note ?? "").trim();

  const allowedStatuses: ReportStatus[] = [
    ReportStatus.UNDER_REVIEW,
    ReportStatus.RESOLVED,
    ReportStatus.DISMISSED,
  ];

  if (!reportId || !allowedStatuses.includes(status)) {
    return NextResponse.json({ error: "Valid reportId and status required." }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const report = await tx.report.update({
      where: { id: reportId },
      data: { status },
    });

    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: `REPORT_${status}`,
        entity: "Report",
        entityId: reportId,
        metadata: { note: note || null },
      },
    });

    return report;
  }, { maxWait: 10000, timeout: 15000 });

  return NextResponse.json({ report: updated });
}
