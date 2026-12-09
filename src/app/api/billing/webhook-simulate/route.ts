import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { verifyLocalBillingWebhookSignature } from "@/lib/stripe";

/**
 * Signature-verified HMAC-SHA256 webhook handler for local/external billing events
 * when Stripe test keys are not configured.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("x-meritpulse-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing x-meritpulse-signature header" },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  if (!verifyLocalBillingWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook HMAC signature" },
      { status: 401 }
    );
  }

  let event: {
    eventId?: string;
    eventType?: string;
    userId?: string;
    organizationId?: string;
    plan?: "FREE" | "PRO";
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!event.eventId || !event.userId || !event.plan) {
    return NextResponse.json(
      { error: "Missing eventId, userId, or plan" },
      { status: 400 }
    );
  }

  const existing = await prisma.billingEvent.findUnique({
    where: { externalEventId: event.eventId },
  });
  if (existing) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  await prisma.$transaction([
    prisma.billingEvent.create({
      data: {
        userId: event.userId,
        organizationId: event.organizationId ?? null,
        provider: "LOCAL_HMAC",
        externalEventId: event.eventId,
        eventType: event.eventType || "subscription.updated",
        status: "PROCESSED",
        payload: rawBody,
      },
    }),
    prisma.user.update({
      where: { id: event.userId },
      data: { plan: event.plan },
    }),
  ]);

  await trackEvent({
    userId: event.userId,
    organizationId: event.organizationId ?? null,
    eventName: "plan_upgraded",
    properties: { plan: event.plan, provider: "LOCAL_HMAC" },
  });

  return NextResponse.json({ received: true, processed: true });
}
