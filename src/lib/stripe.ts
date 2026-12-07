import Stripe from "stripe";

export function isStripeEnabled(): boolean {
  return (
    process.env.STRIPE_ENABLED === "true" &&
    Boolean(process.env.STRIPE_SECRET_KEY?.trim())
  );
}

export function getStripeClient(): Stripe | null {
  if (!isStripeEnabled()) {
    return null;
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY!.trim());
}
