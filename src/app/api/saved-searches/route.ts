import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ savedSearches: [] });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const savedSearches = await prisma.savedSearch.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return NextResponse.json({ savedSearches });
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in with Mobile OTP to save search alerts." },
      { status: 401 }
    );
  }

  const body = await request.json();
  const label = String(body?.label ?? "").trim().slice(0, 120);
  const filters = body?.filters ?? {};

  if (!label) {
    return NextResponse.json({ error: "Search label is required." }, { status: 400 });
  }

  const created = await prisma.savedSearch.create({
    data: {
      userId: user.id,
      label,
      filters,
      alertOn: Boolean(body?.alertOn ?? true),
    },
  });

  return NextResponse.json({ savedSearch: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body?.id ?? "").trim();
  const alertOn = Boolean(body?.alertOn);

  const existing = await prisma.savedSearch.findUnique({ where: { id } });
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "Saved search not found." }, { status: 404 });
  }

  const updated = await prisma.savedSearch.update({
    where: { id },
    data: { alertOn },
  });

  return NextResponse.json({ savedSearch: updated });
}

export async function DELETE(request: Request) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";

  const existing = await prisma.savedSearch.findUnique({ where: { id } });
  if (!existing || existing.userId !== user.id) {
    return NextResponse.json({ error: "Saved search not found." }, { status: 404 });
  }

  await prisma.savedSearch.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
