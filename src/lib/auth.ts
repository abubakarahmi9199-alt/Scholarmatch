import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "meritpulse_access";
export const REFRESH_COOKIE_NAME = "meritpulse_refresh";
const ACCESS_DURATION_SECONDS = 60 * 15; // 15 minutes
const REFRESH_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  organizationId: string;
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable must be set in production");
    }
    return new TextEncoder().encode("meritpulse-local-dev-fallback-secret-key");
  }
  return new TextEncoder().encode(secret);
}

function getRefreshSecretKey(): Uint8Array {
  const secret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "JWT_REFRESH_SECRET environment variable must be set in production"
      );
    }
    return new TextEncoder().encode(
      "meritpulse-local-dev-fallback-refresh-secret"
    );
  }
  return new TextEncoder().encode(`${secret}:refresh`);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    organizationId: payload.organizationId,
    type: "access",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_DURATION_SECONDS}s`)
    .sign(getJwtSecretKey());
}

export async function createRefreshToken(
  payload: SessionPayload
): Promise<string> {
  const jti = crypto.randomUUID();
  const token = await new SignJWT({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    organizationId: payload.organizationId,
    jti,
    type: "refresh",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_DURATION_SECONDS}s`)
    .sign(getRefreshSecretKey());

  await prisma.refreshToken.create({
    data: {
      userId: payload.userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + REFRESH_DURATION_SECONDS * 1000),
    },
  });

  return token;
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.organizationId !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      organizationId: payload.organizationId,
    };
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.organizationId !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      organizationId: payload.organizationId,
    };
  } catch {
    return null;
  }
}

export async function setAuthCookies(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  const cookieStore = await cookies();
  const isHttpsProd =
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));

  cookieStore.set(SESSION_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsProd,
    path: "/",
    maxAge: ACCESS_DURATION_SECONDS,
  });

  cookieStore.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsProd,
    path: "/",
    maxAge: REFRESH_DURATION_SECONDS,
  });
}

export async function issueSessionForUser(
  payload: SessionPayload
): Promise<{ accessToken: string; refreshToken: string }> {
  const [accessToken, refreshToken] = await Promise.all([
    createSessionToken(payload),
    createRefreshToken(payload),
  ]);
  await setAuthCookies(accessToken, refreshToken);
  return { accessToken, refreshToken };
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const refresh = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (refresh) {
    await prisma.refreshToken
      .updateMany({
        where: { tokenHash: hashToken(refresh), revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(REFRESH_COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (accessToken) {
    const verified = await verifySessionToken(accessToken);
    if (verified) {
      return verified;
    }
  }

  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) {
    return null;
  }

  const refreshPayload = await verifyRefreshToken(refreshToken);
  if (!refreshPayload) {
    return null;
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    select: { revokedAt: true, expiresAt: true },
  });

  if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
    return null;
  }

  return refreshPayload;
}

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  plan: true,
  organizationId: true,
  emailVerified: true,
  emailVerifiedAt: true,
  createdAt: true,
  organization: {
    select: {
      id: true,
      name: true,
      slug: true,
      type: true,
      plan: true,
    },
  },
  profile: true,
} as const;

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: USER_SELECT,
  });
}

export async function requireUserPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: USER_SELECT,
  });

  if (!user) {
    redirect("/api/auth/clear-session?reason=expired");
  }

  return user;
}

export async function requireAdminOrSponsorPage() {
  const user = await requireUserPage();
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    redirect("/dashboard");
  }
  return user;
}

export async function requireAdminPage() {
  const user = await requireUserPage();
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }
  return user;
}
