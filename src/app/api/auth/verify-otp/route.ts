import crypto from "crypto";
import { NextResponse } from "next/server";
import { RoleType } from "@prisma/client";
import {
  hashOtp,
  normalizeIndianPhone,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_VERIFY_ATTEMPTS = 5;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = normalizeIndianPhone(String(body?.phone ?? ""));
    const code = String(body?.code ?? "").trim();
    const nameInput = String(body?.name ?? "").trim();

    if (!phone || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Valid mobile number and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "DATABASE_URL is not configured yet." },
        { status: 503 }
      );
    }

    const challenge = await prisma.otpChallenge.findFirst({
      where: {
        phone,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "OTP expired or not found. Request a new OTP." },
        { status: 400 }
      );
    }

    if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new OTP." },
        { status: 429 }
      );
    }

    const expectedHash = hashOtp(phone, code);
    const providedBuf = Buffer.from(expectedHash, "hex");
    const storedBuf = Buffer.from(challenge.codeHash, "hex");
    const matches =
      providedBuf.length === storedBuf.length &&
      crypto.timingSafeEqual(providedBuf, storedBuf);

    if (!matches) {
      await prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Invalid OTP code." }, { status: 401 });
    }

    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: new Date() },
    });

    // Single account model: one account can offer and seek properties/services
    let user = await prisma.user.findUnique({
      where: { phone },
      include: { roles: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          name: nameInput || `Urban Nivas User`,
          mobileVerified: true,
          roles: {
            create: { role: RoleType.USER },
          },
        },
        include: { roles: true },
      });
    } else if (!user.mobileVerified || (nameInput && user.name === "Urban Nivas User")) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          mobileVerified: true,
          ...(nameInput ? { name: nameInput } : {}),
        },
        include: { roles: true },
      });
    }

    if (user.isSuspended) {
      return NextResponse.json(
        { error: "Account is suspended. Contact support." },
        { status: 403 }
      );
    }

    const roles = user.roles.map((r) => r.role);
    await setSessionCookie(user.id, roles);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        mobileVerified: user.mobileVerified,
        roles,
      },
    });
  } catch (err) {
    console.error("verify-otp error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}
