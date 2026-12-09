import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { createInAppNotification } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { isStripeEnabled, signLocalBillingWebhook } from "@/lib/stripe";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isStripeEnabled()) {
    return NextResponse.json(
      { error: "Use Stripe Checkout when STRIPE_ENABLED is true" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const targetPlan = body?.plan === "PRO" ? "PRO" : "FREE";

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { plan: targetPlan },
      select: { id: true, plan: true, organizationId: true },
    });

    if (user.role === "SPONSOR" || user.role === "ADMIN") {
      await prisma.organization.update({
        where: { id: user.organizationId },
        data: { plan: targetPlan },
      });
    }

    const eventId = `sandbox_${crypto.randomUUID()}`;
    const payload = JSON.stringify({
      eventId,
      userId: user.id,
      organizationId: user.organizationId,
      plan: targetPlan,
    });
    const hmacSignature = signLocalBillingWebhook(payload);

    await prisma.billingEvent.create({
      data: {
        userId: user.id,
        organizationId: user.organizationId,
        provider: "SANDBOX",
        externalEventId: eventId,
        eventType:
          targetPlan === "PRO"
            ? "subscription.activated"
            : "subscription.downgraded",
        status: "PROCESSED",
        payload,
      },
    });

    await createInAppNotification({
      userId: user.id,
      organizationId: user.organizationId,
      type: "BILLING",
      title: `Plan updated to ${targetPlan}`,
      message:
        targetPlan === "PRO"
          ? "Unlimited matches, saved scholarships, and automated 7/3/1-day reminders unlocked."
          : "Switched to Free tier quota limits.",
      link: "/pricing",
      channel: "IN_APP",
    });

    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "plan_upgraded",
      properties: { plan: targetPlan, mode: "SANDBOX", verifiedHmac: true },
    });

    return NextResponse.json({
      user: updated,
      webhookSignaturePreview: hmacSignature.slice(0, 16),
    });
  } catch (error) {
    console.error("[Demo Plan Switch Error]", error);
    return NextResponse.json(
      { error: "Failed to switch plan" },
      { status: 500 }
    );
  }
}
