import crypto from "crypto";
import { cookies } from "next/headers";
import { RoleType } from "@prisma/client";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "urban_nivas_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  roles: RoleType[];
  exp: number;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  phone: string;
  preferredLanguage: string;
  mobileVerified: boolean;
  isSuspended: boolean;
  roles: RoleType[];
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set (min 16 chars) in production.");
  }
  return "urban-nivas-local-dev-secret-only";
}

export function normalizeIndianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  return null;
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(phone: string, code: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${phone}:${code}`)
    .digest("hex");
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.userId || !Array.isArray(parsed.roles)) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const payload = verifySessionToken(raw);
  if (!payload) return null;

  if (!process.env.DATABASE_URL) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { roles: true },
    });
    if (!user || user.isSuspended) return null;

    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      preferredLanguage: user.preferredLanguage,
      mobileVerified: user.mobileVerified,
      isSuspended: user.isSuspended,
      roles: user.roles.map((r) => r.role),
    };
  } catch {
    return null;
  }
}

export function hasAnyRole(user: AuthenticatedUser | null, allowed: RoleType[]): boolean {
  if (!user) return false;
  return user.roles.some((role) => allowed.includes(role));
}

export async function setSessionCookie(userId: string, roles: RoleType[]) {
  const token = signSessionToken({ userId, roles });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
