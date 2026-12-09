import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { getStripeClient, isStripeEnabled } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!isStripeEnabled()) {
    return NextResponse.json({ received: true, stripeDisabled: true });
  }

  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured" },
      { status: 400 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  try {
    const rawBody = await request.text();
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );

    const existing = await prisma.billingEvent.findUnique({
      where: { externalEventId: event.id },
    });
    if (existing) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      const organizationId = session.metadata?.organizationId;
      if (userId) {
        await prisma.user.update({
          where: { id: userId },
          data: {
            plan: "PRO",
            stripeCustomerId:
              typeof session.customer === "string" ? session.customer : null,
            stripeSubscriptionId:
              typeof session.subscription === "string"
                ? session.subscription
                : null,
          },
        });
        if (organizationId) {
          await prisma.organization
            .update({
              where: { id: organizationId },
              data: { plan: "PRO" },
            })
            .catch(() => {});
        }
        await trackEvent({
          userId,
          organizationId: organizationId ?? null,
          eventName: "plan_upgraded",
          properties: { plan: "PRO", provider: "STRIPE" },
        });
      }
      await prisma.billingEvent.create({
        data: {
          userId: userId ?? null,
          organizationId: organizationId ?? null,
          provider: "STRIPE",
          externalEventId: event.id,
          eventType: event.type,
          status: "PROCESSED",
        },
      });
    } else if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object;
      await prisma.user.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: { plan: "FREE" },
      });
      await prisma.billingEvent.create({
        data: {
          provider: "STRIPE",
          externalEventId: event.id,
          eventType: event.type,
          status: "PROCESSED",
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Stripe Webhook Error]", error);
    return NextResponse.json(
      { error: "Webhook verification failed" },
      { status: 400 }
    );
  }
}
