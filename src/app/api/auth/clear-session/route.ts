import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

export function GET(request: NextRequest) {
  const reason = request.nextUrl.searchParams.get("reason");
  const target = new URL("/login", request.url);
  if (reason === "expired") {
    target.searchParams.set("reason", "expired");
  }

  const response = NextResponse.redirect(target);
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
