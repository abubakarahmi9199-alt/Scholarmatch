import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { hashPassword, issueSessionForUser } from "@/lib/auth";
import { DEFAULT_STUDENT_ORG_SLUG } from "@/lib/constants";
import { createInAppNotification, dispatchEmail } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { slugifyOrganization } from "@/lib/tenant";
import { signupSchema } from "@/lib/validation";

const SIGNUP_RATE_LIMIT = {
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
};

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`auth:signup:${ip}`, SIGNUP_RATE_LIMIT);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many signup attempts. Please try again in ${limit.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid signup details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { name, email, password, role, organizationName } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    let organizationId: string;
    if (role === "SPONSOR" && organizationName) {
      const baseSlug = slugifyOrganization(organizationName);
      const uniqueSlug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
      const org = await prisma.organization.create({
        data: {
          name: organizationName.trim(),
          slug: uniqueSlug,
          type: "SPONSOR",
          plan: "FREE",
        },
      });
      organizationId = org.id;
    } else {
      const defaultOrg = await prisma.organization.upsert({
        where: { slug: DEFAULT_STUDENT_ORG_SLUG },
        update: {},
        create: {
          name: "MeritPulse Global Scholars",
          slug: DEFAULT_STUDENT_ORG_SLUG,
          type: "UNIVERSITY",
          plan: "PRO",
        },
      });
      organizationId = defaultOrg.id;
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        plan: "FREE",
        organizationId,
        emailVerified: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        organizationId: true,
        emailVerified: true,
      },
    });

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
      subject: `[MeritPulse] Verify your email (Code: ${otpCode})`,
      text: `Hi ${user.name},\n\nYour MeritPulse verification code is ${otpCode}.\nOr click to verify: ${verifyUrl}\n\nThis code expires in 30 minutes.`,
      html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;"><h2>Verify your MeritPulse account</h2><p>Hi ${user.name},</p><p>Your 6-digit verification code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:4px;color:#2563eb;">${otpCode}</p><p><a href="${verifyUrl}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;">Verify Email</a></p></div>`,
    });

    await createInAppNotification({
      userId: user.id,
      organizationId: user.organizationId,
      type: "VERIFICATION",
      title: "Verify your email address",
      message: `Enter your 6-digit OTP code to complete account verification.`,
      link: "/verify-email",
      channel,
    });

    await issueSessionForUser({
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });

    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "user_signed_up",
      properties: { role: user.role },
    });

    const showDevOtpPreview =
      process.env.NODE_ENV !== "production" && channel === "CONSOLE";

    return NextResponse.json(
      {
        user,
        verificationRequired: true,
        ...(showDevOtpPreview ? { devOtpPreview: otpCode } : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Signup Error]", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
