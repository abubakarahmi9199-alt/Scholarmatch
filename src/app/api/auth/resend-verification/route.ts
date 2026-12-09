import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dispatchEmail } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.emailVerified) {
    return NextResponse.json({
      ok: true,
      alreadyVerified: true,
    });
  }

  const limit = checkRateLimit(`auth:resend:${user.id}`, {
    windowMs: 10 * 60 * 1000,
    maxRequests: 5,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Please wait ${limit.retryAfterSeconds}s before requesting another code.`,
      },
      { status: 429 }
    );
  }

  const ipLimit = checkRateLimit(`auth:resend-ip:${getClientIp(request)}`, {
    windowMs: 10 * 60 * 1000,
    maxRequests: 20,
  });
  if (!ipLimit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const otpCode = String(crypto.randomInt(100000, 999999));
  const linkToken = crypto.randomBytes(24).toString("hex");
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      email: user.email,
      code: otpCode,
      token: linkToken,
      expiresAt: new Date(Date.now() + 1000 * 60 * 30),
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify-email?token=${linkToken}`;

  const channel = await dispatchEmail({
    to: user.email,
    subject: `[MeritPulse] Your new verification code: ${otpCode}`,
    text: `Hi ${user.name},\n\nYour MeritPulse verification code is ${otpCode}.\nOr click: ${verifyUrl}`,
    html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;"><h2>Verify your MeritPulse account</h2><p>Your 6-digit verification code is <strong>${otpCode}</strong>.</p><p><a href="${verifyUrl}">Verify Email</a></p></div>`,
  });

  const showDevOtpPreview =
    process.env.NODE_ENV !== "production" && channel === "CONSOLE";

  return NextResponse.json({
    ok: true,
    ...(showDevOtpPreview ? { devOtpPreview: otpCode } : {}),
  });
}
