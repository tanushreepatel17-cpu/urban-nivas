import { NextResponse } from "next/server";
import {
  generateOtpCode,
  hashOtp,
  normalizeIndianPhone,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const OTP_EXPIRY_MINUTES = 5;
const MAX_REQUESTS_PER_10_MIN = 3;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = normalizeIndianPhone(String(body?.phone ?? ""));

    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "DATABASE_URL is not configured yet. Configure .env and run Prisma migrations." },
        { status: 503 }
      );
    }

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentCount = await prisma.otpChallenge.count({
      where: {
        phone,
        createdAt: { gte: tenMinutesAgo },
      },
    });

    if (recentCount >= MAX_REQUESTS_PER_10_MIN) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please wait a few minutes before retrying." },
        { status: 429 }
      );
    }

    const code = generateOtpCode();
    const codeHash = hashOtp(phone, code);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.otpChallenge.create({
      data: {
        phone,
        codeHash,
        expiresAt,
      },
    });

    const isMockDev =
      process.env.NODE_ENV !== "production" &&
      (process.env.SMS_OTP_PROVIDER ?? "mock") === "mock";

    return NextResponse.json({
      message: `OTP sent to ${phone.slice(0, 6)}****${phone.slice(-2)}.`,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      ...(isMockDev ? { devMockOtp: code } : {}),
    });
  } catch (err) {
    console.error("request-otp error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Unable to initiate OTP request." }, { status: 500 });
  }
}
