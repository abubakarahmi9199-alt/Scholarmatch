import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { getStripeClient, isStripeEnabled } from "@/lib/stripe";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isStripeEnabled()) {
    return NextResponse.json(
      {
        error:
          "Stripe checkout is disabled in this environment (STRIPE_ENABLED=false).",
      },
      { status: 400 }
    );
  }

  const stripe = getStripeClient();
  const priceId = process.env.STRIPE_PRO_PRICE_ID?.trim();
  if (!stripe || !priceId) {
    return NextResponse.json(
      { error: "Stripe test keys or STRIPE_PRO_PRICE_ID are not configured." },
      { status: 400 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "checkout_started",
      properties: { provider: "STRIPE" },
    });

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: user.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId: user.id,
        organizationId: user.organizationId,
      },
      success_url: `${appUrl}/pricing?checkout=success`,
      cancel_url: `${appUrl}/pricing?checkout=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[Stripe Checkout Error]", error);
    return NextResponse.json(
      { error: "Failed to start Stripe checkout session" },
      { status: 500 }
    );
  }
}
