import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyEmailSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = verifyEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification input" },
      { status: 400 }
    );
  }

  const { code, token, email } = parsed.data;
  if (!code && !token) {
    return NextResponse.json(
      { error: "Provide either a 6-digit OTP code or verification token" },
      { status: 400 }
    );
  }

  const now = new Date();
  let record = null;

  if (token) {
    record = await prisma.verificationToken.findUnique({
      where: { token },
      include: { user: true },
    });
  } else if (code) {
    const currentUser = await getCurrentUser();
    const targetEmail = email || currentUser?.email;
    if (!targetEmail) {
      return NextResponse.json(
        { error: "Email or active session required for OTP verification" },
        { status: 400 }
      );
    }

    record = await prisma.verificationToken.findFirst({
      where: {
        email: targetEmail,
        code,
        usedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: "desc" },
      include: { user: true },
    });
  }

  if (!record || record.usedAt || record.expiresAt <= now) {
    return NextResponse.json(
      { error: "Invalid or expired verification code/link" },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    }),
    prisma.user.update({
      where: { id: record.userId },
      data: {
        emailVerified: true,
        emailVerifiedAt: now,
      },
    }),
  ]);

  await trackEvent({
    userId: record.userId,
    organizationId: record.user.organizationId,
    eventName: "email_verified",
    properties: { method: token ? "link" : "otp" },
  });

  return NextResponse.json({
    ok: true,
    email: record.email,
    emailVerified: true,
  });
}
