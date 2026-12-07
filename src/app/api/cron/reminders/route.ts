import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { runDailyReminders } from "@/lib/reminders";

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAuthorizedCronRequest(request: Request): {
  ok: boolean;
  reason?: string;
  status?: number;
} {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return {
      ok: false,
      reason: "CRON_SECRET is not configured on the server",
      status: 500,
    };
  }

  const authHeader = request.headers.get("authorization") || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerToken = request.headers.get("x-cron-secret")?.trim() || "";
  const provided = bearerToken || headerToken;

  if (!provided || !timingSafeEquals(provided, expectedSecret)) {
    return { ok: false, reason: "Unauthorized", status: 401 };
  }

  return { ok: true };
}

async function handleCron(request: Request) {
  const auth = isAuthorizedCronRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.reason },
      { status: auth.status ?? 401 }
    );
  }

  try {
    const summary = await runDailyReminders(new Date());
    return NextResponse.json({
      ok: true,
      ranAt: new Date().toISOString(),
      summary,
    });
  } catch (error) {
    console.error("[Cron Reminders Error]", error);
    return NextResponse.json(
      { error: "Failed to run daily reminders" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
