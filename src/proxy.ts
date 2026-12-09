import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  REFRESH_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifyRefreshToken,
  verifySessionToken,
} from "./lib/auth";

const PROTECTED_PATHS = [
  "/dashboard",
  "/profile",
  "/matches",
  "/tracker",
  "/calendar",
  "/admin",
  "/verify-email",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

  const accessSession = accessToken
    ? await verifySessionToken(accessToken)
    : null;
  const refreshSession =
    !accessSession && refreshToken
      ? await verifyRefreshToken(refreshToken)
      : null;

  const session = accessSession ?? refreshSession;
  const hasInvalidTokens = Boolean(
    (accessToken || refreshToken) && !session
  );

  const isProtected = PROTECTED_PATHS.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    if (hasInvalidTokens) {
      loginUrl.searchParams.set("reason", "expired");
    }
    const response = NextResponse.redirect(loginUrl);
    if (hasInvalidTokens) {
      response.cookies.delete(SESSION_COOKIE_NAME);
      response.cookies.delete(REFRESH_COOKIE_NAME);
    }
    return response;
  }

  if (
    pathname.startsWith("/admin") &&
    session &&
    session.role !== "ADMIN" &&
    session.role !== "SPONSOR"
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const response = NextResponse.next();
  if (hasInvalidTokens) {
    response.cookies.delete(SESSION_COOKIE_NAME);
    response.cookies.delete(REFRESH_COOKIE_NAME);
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/matches/:path*",
    "/tracker/:path*",
    "/calendar/:path*",
    "/admin/:path*",
    "/verify-email",
    "/login",
    "/signup",
  ],
};
