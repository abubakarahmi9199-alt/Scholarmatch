import {
  ArrowRight,
  BellRing,
  Calendar,
  CheckCircle2,
  Compass,
  Filter,
  ListChecks,
  ShieldCheck,
  Sparkles,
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
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Eligibility Matching + Deadline Alerts
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Stop missing scholarships you{" "}
                <span className="text-blue-600 dark:text-blue-400">
                  actually qualify for.
                </span>
              </h1>
              <p className="max-w-xl text-lg text-slate-600 dark:text-slate-300">
                ScholarMatch turns scattered eligibility rules into a clear
                match score, explains any unmet requirements upfront, and sends
                reminders 7, 3, and 1 day before deadlines.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  {user ? "Go to Dashboard" : "Create Free Account"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Try Demo Student
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  GPA, degree, city &amp; income checks
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Automated 7 / 3 / 1 day reminders
                </span>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Live Match Preview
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
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        ELIGIBLE &middot; DUE IN 3 DAYS
                      </span>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        [SAMPLE] Future Innovators STEM Grant
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Horizon Tech Foundation &middot; $5,000 &middot;
                        Nationwide
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-300">
                      100%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        NOT ELIGIBLE &middot; 75% MATCH
                      </span>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        [SAMPLE] Honors Academic Excellence Award
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        Unmet: Minimum GPA 3.90 required (yours: 3.65)
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-amber-700 shadow-xs dark:bg-slate-900 dark:text-amber-300">
                      75%
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
                Every feature focuses on clarity: know where you qualify, track
                every step, and submit before the deadline.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Compass,
                  title: "Transparent Matching Engine",
                  desc: "Checks min GPA, degree level, city, and household income ceiling. Returns an exact score % and lists any unmet rules.",
                },
                {
                  icon: Filter,
                  title: "Fast Search & Filters",
                  desc: "Filter opportunities by keyword, city, degree level, award amount, and upcoming deadline.",
                },
                {
                  icon: ListChecks,
                  title: "Application Status Tracker",
                  desc: "Save scholarships and move them through Not Started, In Progress, Applied, Selected, or Rejected with private notes.",
                },
                {
                  icon: BellRing,
                  title: "7, 3 & 1 Day Email Reminders",
                  desc: "Daily cron job sends timely reminders with strict duplicate protection so you never get spammed twice.",
                },
                {
                  icon: Calendar,
                  title: "Interactive Deadline Calendar",
                  desc: "Visualize your saved and matched deadlines across the month so busy weeks never catch you off guard.",
                },
                {
                  icon: ShieldCheck,
                  title: "Admin Catalog & User Isolation",
                  desc: "Every query is scoped to the authenticated session user, with a dedicated admin panel for scholarship management.",
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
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
                How ScholarMatch works
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                Go from scattered bookmarks to submitted applications in three
                simple steps.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Set Up Your Student Profile",
                  desc: "Enter your degree level, GPA, city, and household income bracket once.",
                },
                {
                  step: "02",
                  title: "Review Eligibility & Unmet Rules",
                  desc: "See Eligible scholarships first, inspect match percentages, and filter by amount or deadline.",
                },
                {
                  step: "03",
                  title: "Track Progress & Receive Alerts",
                  desc: "Save targets to your tracker, watch them on the calendar, and receive reminders 7, 3, and 1 day out.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
                Simple plans for every student
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                Start free to explore matches, or upgrade to Pro for unlimited
                matches and reminders.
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
                      1 automated deadline email reminder
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Application status tracker &amp; calendar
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
                    Full access for serious scholarship hunters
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
                      Unlimited 7, 3 &amp; 1 day email reminders
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      Unlimited saved scholarships &amp; notes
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
      </main>

      <Footer />
    </div>
  );
}
