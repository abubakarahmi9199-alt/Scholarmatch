import {
  Activity,
  ArrowRight,
  BellRing,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Filter,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar user={user} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-blue-50/70 via-white to-white py-20 sm:py-28 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="animate-fade-up space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Multi-Tenant Scholarship Intelligence &amp; Deadline Pulse
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Find scholarships you{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
                  actually qualify for.
                </span>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                MeritPulse replaces scattered spreadsheets with a deterministic
                AND/OR eligibility engine, instant why-matched &amp; gap
                breakdowns, partner catalog sync, and automated 7, 3, and 1-day
                deadline reminders.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  {user ? "Open Dashboard" : "Start Matching Free"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Explore Demo Roles
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Student, Sponsor &amp; Admin workspaces
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Zero-duplicate 7 / 3 / 1 day alerts
                </span>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 transition hover:shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    <Activity className="h-3.5 w-3.5" />
                    MeritPulse Match Breakdown
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Maya Lin &middot; Bachelors &middot; 3.65 GPA
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                  100% Match
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 transition hover:-translate-y-0.5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                        </span>
                        ELIGIBLE &middot; REMINDER QUEUED (3 DAYS LEFT)
                      </span>
                      <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                        [SAMPLE] Future Innovators STEM Grant
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Horizon Tech Foundation &middot; $5,000 &middot;
                        Computer Science
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-slate-800 dark:text-emerald-300">
                          ✓ GPA 3.65 ≥ 3.20
                        </span>
                        <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-slate-800 dark:text-emerald-300">
                          ✓ Field: CS / STEM
                        </span>
                      </div>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-300">
                      100%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        NOT ELIGIBLE &middot; 80% MATCH
                      </span>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        [SAMPLE] Honors Academic Excellence Award
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        Missing gap: Minimum GPA 3.90 required (yours: 3.65,
                        gap: -0.25)
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-amber-700 shadow-xs dark:bg-slate-900 dark:text-amber-300">
                      80%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mx-auto mt-16 grid max-w-7xl grid-cols-2 gap-4 px-4 sm:grid-cols-4 sm:px-6 lg:px-8">
            {[
              { value: "AND / OR", label: "Deterministic rule engine & gaps" },
              { value: "7 / 3 / 1d", label: "BullMQ / Cron deadline reminders" },
              { value: "Multi-Tenant", label: "Organization-isolated workspaces" },
              { value: "Deduplicated", label: "Automated partner feed sync" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              >
                <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Built to eliminate scholarship guesswork
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                Every workflow is engineered for clarity: know why you match,
                what criteria is missing, and submit before deadlines close.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Compass,
                  title: "Explainable AND/OR Rule Engine",
                  desc: "Evaluates GPA, degree_level, city, income_bracket, and field_of_study. Outputs exact match %, why-matched chips, and numeric missing gaps.",
                },
                {
                  icon: Filter,
                  title: "Catalog Sync & Soft-Delete CRUD",
                  desc: "Search and filter opportunities across feeds. Admins & Sponsors can create, edit, soft-delete, restore, and sync partner feeds with deduplication.",
                },
                {
                  icon: ListChecks,
                  title: "Application Status Pipeline",
                  desc: "Save scholarships into user_scholarships and move them through Saved, In Progress, Applied, Submitted, Selected, or Rejected.",
                },
                {
                  icon: BellRing,
                  title: "7, 3 & 1 Day Multi-Channel Alerts",
                  desc: "BullMQ / cron scheduler dispatches reminders via Resend, Nodemailer SMTP, or in-app alerts with database duplicate protection.",
                },
                {
                  icon: Calendar,
                  title: "Interactive Deadline Calendar",
                  desc: "Inspect saved and eligible deadlines across the month with urgency indicators so exam weeks never catch you off guard.",
                },
                {
                  icon: Building2,
                  title: "Multi-Tenant Isolation & Analytics",
                  desc: "Access + refresh JWTs, OTP email verification, tenant-scoped Sponsor workspaces, quota middleware, and conversion analytics.",
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
                  >
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                How MeritPulse works
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                From verified onboarding to submitted scholarship applications
                in three focused steps.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Verify & Build Your Profile",
                  desc: "Verify via 6-digit OTP and enter your degree level, GPA, city, income bracket, and field of study.",
                },
                {
                  step: "02",
                  title: "Inspect Matches & Missing Gaps",
                  desc: "See Eligible scholarships ranked first with matched criteria chips and exact gap calculations for partial matches.",
                },
                {
                  step: "03",
                  title: "Track & Receive Automated Alerts",
                  desc: "Save applications to your tracker, monitor the deadline calendar, and get 7, 3, and 1-day notifications.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section id="pricing" className="py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Simple plans for students &amp; sponsors
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                Server-enforced quota middleware with instant Stripe or sandbox
                plan upgrades.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Free
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Essential matching for getting started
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
                  </ul>
                </div>
                <Link
                  href="/signup"
                  className="mt-8 block rounded-xl border border-slate-300 py-3 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Start Free
                </Link>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border-2 border-blue-600 bg-white p-8 shadow-lg dark:bg-slate-900">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Pro
                    </h3>
                    <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      Most Popular
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Full power for serious applicants &amp; sponsors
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
                      Unlimited scholarship matches &amp; filters
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      Unlimited 7, 3 &amp; 1 day email &amp; in-app reminders
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      Unlimited sponsor catalog &amp; partner feed sync
                    </li>
                  </ul>
                </div>
                <Link
                  href="/pricing"
                  className="mt-8 block rounded-xl bg-blue-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Pro Plan
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="border-t border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-white dark:border-slate-800">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
            <div>
              <h2 className="flex items-center justify-center gap-2 text-2xl font-bold sm:text-3xl md:justify-start">
                <ShieldCheck className="h-6 w-6 text-emerald-300" />
                Ready to see which scholarships fit your profile?
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                Create an account in seconds or explore Student, Sponsor, and
                Admin demo workspaces.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={user ? "/matches" : "/signup"}
                className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                {user ? "View Matches" : "Create Free Account"}
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Try Demo Roles
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
