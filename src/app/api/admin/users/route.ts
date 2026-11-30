import { NextResponse } from "next/server";
import { RoleType } from "@prisma/client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ source: "preview-fallback", users: [] });
  }

  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasAnyRole(actor, [RoleType.ADMIN, RoleType.SUPPORT])) {
    return NextResponse.json({ error: "Admin or Support role required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
          ],
        }
      : {},
    include: { roles: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    source: "postgresql",
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      phoneMasked: `${u.phone.slice(0, 6)}****${u.phone.slice(-2)}`,
      mobileVerified: u.mobileVerified,
      isSuspended: u.isSuspended,
      roles: u.roles.map((r) => r.role),
      createdAt: u.createdAt,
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
  if (!hasAnyRole(actor, [RoleType.ADMIN])) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await request.json();
  const targetUserId = String(body?.userId ?? "").trim();
  const action = String(body?.action ?? "");
  const role = body?.role as RoleType | undefined;

  if (!targetUserId || targetUserId === actor.id) {
    return NextResponse.json(
      { error: "Valid target userId (different from current admin) required." },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (action === "TOGGLE_SUSPEND") {
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: targetUserId },
        data: { isSuspended: !target.isSuspended },
      });
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: u.isSuspended ? "USER_SUSPENDED" : "USER_UNSUSPENDED",
          entity: "User",
          entityId: targetUserId,
        },
      });
      return u;
    }, { maxWait: 10000, timeout: 15000 });
    return NextResponse.json({ id: updated.id, isSuspended: updated.isSuspended });
  }

  if (action === "GRANT_ROLE" && role && Object.values(RoleType).includes(role)) {
    await prisma.$transaction(async (tx) => {
      await tx.userRole.upsert({
        where: { userId_role: { userId: targetUserId, role } },
        update: {},
        create: { userId: targetUserId, role },
      });
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: `ROLE_GRANTED_${role}`,
          entity: "User",
          entityId: targetUserId,
        },
      });
    }, { maxWait: 10000, timeout: 15000 });
    return NextResponse.json({ ok: true, role });
  }

  return NextResponse.json({ error: "Unsupported admin user action." }, { status: 400 });
}
