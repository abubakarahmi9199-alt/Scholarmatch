import { AppShell } from "@/components/AppShell";
import { PricingClient } from "@/components/PricingClient";
import { getCurrentUser } from "@/lib/auth";
import { isStripeEnabled } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const user = await getCurrentUser();
  const stripeEnabled = isStripeEnabled();

  return (
    <AppShell user={user}>
      <PricingClient
        isLoggedIn={Boolean(user)}
        currentPlan={user?.plan ?? null}
        stripeEnabled={stripeEnabled}
      />
    </AppShell>
  );
}
