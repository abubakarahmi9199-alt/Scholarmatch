import crypto from "node:crypto";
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

export function signLocalBillingWebhook(payload: string): string {
  const secret =
    process.env.BILLING_WEBHOOK_SECRET?.trim() ||
    "meritpulse-local-webhook-hmac-secret-32chars";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifyLocalBillingWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const expected = signLocalBillingWebhook(payload);
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.trim());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
