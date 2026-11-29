import { NextResponse } from "next/server";
import { ListingKind, ListingStatus, ReportStatus, RoleType } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ADMIN_STAFF_ROLES: RoleType[] = [
  RoleType.ADMIN,
  RoleType.MODERATOR,
  RoleType.SUPPORT,
];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", metrics: null });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(user, ADMIN_STAFF_ROLES)) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }

  const [
    activeListings,
    pendingModeration,
    expiredListings,
    verifiedAccounts,
    activeRequirements,
    openReports,
    recentAuditLogs,
  ] = await Promise.all([
    prisma.listing.count({ where: { status: ListingStatus.ACTIVE } }),
    prisma.listing.count({ where: { status: ListingStatus.PENDING_MODERATION } }),
    prisma.listing.count({ where: { status: ListingStatus.EXPIRED } }),
    prisma.user.count({ where: { mobileVerified: true } }),
    prisma.listing.count({
      where: {
        status: ListingStatus.ACTIVE,
        kind: {
          in: [ListingKind.PROPERTY_REQUIREMENT, ListingKind.SERVICE_REQUIREMENT],
        },
      },
    }),
    prisma.report.count({
      where: { status: { in: [ReportStatus.OPEN, ReportStatus.UNDER_REVIEW] } },
    }),
    prisma.auditLog.findMany({
      include: { actor: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  return NextResponse.json({
    source: "postgresql",
    metrics: {
      activeListings,
      pendingModeration,
      expiredListings,
      verifiedAccounts,
      activeRequirements,
      openReports,
    },
    recentAuditLogs,
  });
}
