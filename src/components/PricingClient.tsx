"use client";

import { CheckCircle2, Crown, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PricingClient({
  isLoggedIn,
  currentPlan,
  stripeEnabled,
}: {
  isLoggedIn: boolean;
  currentPlan: string | null;
  stripeEnabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleStripeCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to start checkout");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Network error while starting checkout");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSwitch = async (targetPlan: "FREE" | "PRO") => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/billing/demo-switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: targetPlan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to switch plan");
        return;
      }
      setNotice(
        `Plan updated to ${targetPlan}! BillingEvent recorded (HMAC sig: ${data.webhookSignaturePreview}...).`
      );
      router.refresh();
    } catch {
      setError("Network error while updating plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-5xl space-y-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          Feature Gating &amp; Quota Billing
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Invest in your MeritPulse pipeline
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
          Quotas are strictly enforced on the server via{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
            checkQuota()
          </code>
          .{" "}
          {stripeEnabled
            ? "Stripe Test Mode is active."
            : "Running in Local Sandbox mode (STRIPE_ENABLED=false) with verified BillingEvent audit logs."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        {/* Free Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Free
              </h2>
              {currentPlan === "FREE" && (
                <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Current Plan
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Explore eligibility matching and track your starter pipeline.
            </p>
            <p className="mt-6 text-4xl font-extrabold text-slate-900 dark:text-white">
              $0
              <span className="text-base font-normal text-slate-500">
                /month
              </span>
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Up to 5 scholarship matches visible
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                1 automated deadline email &amp; in-app reminder
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Up to 5 saved scholarships in Tracker
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Up to 3 active Sponsor listings
              </li>
            </ul>
          </div>

          <div className="mt-8">
            {!isLoggedIn ? (
              <Link
                href="/signup"
                className="block w-full rounded-xl border border-slate-300 py-3 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Get Started Free
              </Link>
            ) : currentPlan === "PRO" && !stripeEnabled ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoSwitch("FREE")}
                className="w-full rounded-xl border border-slate-300 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Switch to Free (Local Sandbox)
              </button>
            ) : (
              <div className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {currentPlan === "FREE" ? "Active Plan" : "Included"}
              </div>
            )}
          </div>
        </div>

        {/* Pro Card */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-blue-600 bg-white p-8 shadow-lg dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
                <Crown className="h-5 w-5 text-amber-500" />
                Pro
              </h2>
              {currentPlan === "PRO" ? (
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Current Plan
                </span>
              ) : (
                <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  Unlimited
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Unlimited matching, tracking, ingestion sync, and deadline alerts.
            </p>
            <p className="mt-6 text-4xl font-extrabold text-slate-900 dark:text-white">
              $9
              <span className="text-base font-normal text-slate-500">
                /month
              </span>
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Unlimited scholarship matches &amp; multi-facet search
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Unlimited 7, 3 &amp; 1 day email &amp; in-app reminders
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Unlimited saved scholarships &amp; notes
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Unlimited Sponsor listings &amp; partner feed ingestion
              </li>
            </ul>
          </div>

          <div className="mt-8">
            {!isLoggedIn ? (
              <Link
                href="/signup"
                className="block w-full rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Sign up to Upgrade
              </Link>
            ) : currentPlan === "PRO" ? (
              <div className="rounded-xl bg-emerald-50 py-3 text-center text-sm font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                Pro Plan Active
              </div>
            ) : stripeEnabled ? (
              <button
                type="button"
                disabled={loading}
                onClick={handleStripeCheckout}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Upgrade with Stripe (Test Mode)
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoSwitch("PRO")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Activate Pro (Local Sandbox)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
