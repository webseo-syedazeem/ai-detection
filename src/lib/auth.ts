import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import crypto from "crypto";
import { findUserById, toPublicUser } from "./db";
import type { PublicUser } from "./types";

const SESSION_COOKIE = "tr_session";
const GUEST_COOKIE = "tr_guest_sid";

function getJwtSecret(): Uint8Array {
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret.length >= 16) {
    return new TextEncoder().encode(envSecret);
  }
  // Ephemeral deterministic secret for local dev before JWT_SECRET is set
  const fallback =
    process.env.MONGODB_URI || "textrank-local-dev-secret-configure-jwt-secret";
  return new TextEncoder().encode(fallback);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = await verifySessionToken(token);
  if (!userId) return null;

  const user = await findUserById(userId);
  return user ? toPublicUser(user) : null;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getGuestSessionId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(GUEST_COOKIE)?.value || null;
}

export async function getOrCreateGuestSessionId(): Promise<{
  sessionId: string;
  isNew: boolean;
}> {
  const existing = await getGuestSessionId();
  if (existing) return { sessionId: existing, isNew: false };
  return {
    sessionId: `sid_${crypto.randomBytes(10).toString("hex")}`,
    isNew: true,
  };
}

export function attachGuestCookie(
  headers: Headers,
  sessionId: string
): void {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  headers.append(
    "Set-Cookie",
    `${GUEST_COOKIE}=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${
      60 * 60 * 24 * 30
    }${secure}`
  );
}
