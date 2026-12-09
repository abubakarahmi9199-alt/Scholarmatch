import {
  ArrowRight,
  Award,
  BellRing,
  BookmarkCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Crown,
  MailWarning,
  Send,
  UserCircle,
} from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ReminderTriggerButton } from "@/components/ReminderTriggerButton";
import { requireUserPage } from "@/lib/auth";
import { PLAN_LIMITS, TRACKER_STATUSES } from "@/lib/constants";
import { evaluateScholarshipsForProfile } from "@/lib/matching";
import { prisma } from "@/lib/prisma";
import { getDaysUntilDeadline } from "@/lib/reminders";
import { getVisibleScholarshipsWhere } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUserPage();

  const [allScholarships, savedScholarships, reminderCount] = await Promise.all(
    [
      prisma.scholarship.findMany({
        where: getVisibleScholarshipsWhere(user),
        orderBy: { deadline: "asc" },
      }),
      prisma.userScholarship.findMany({
        where: { userId: user.id, organizationId: user.organizationId },
        include: { scholarship: true },
        orderBy: { scholarship: { deadline: "asc" } },
      }),
      prisma.reminderLog.count({
        where: { userId: user.id, organizationId: user.organizationId },
      }),
    ]
  );

  const evaluated = user.profile
    ? evaluateScholarshipsForProfile(user.profile, allScholarships)
    : [];
  const eligibleMatches = evaluated.filter((s) => s.match.eligible);

  const appliedCount = savedScholarships.filter(
    (s) =>
      s.status === "APPLIED" ||
      s.status === "SUBMITTED" ||
      s.status === "SELECTED"
  ).length;

  const upcomingSaved = savedScholarships.filter((s) => {
    const days = getDaysUntilDeadline(s.scholarship.deadline);
    return days >= 0 && days <= 14;
  });

  const statusLabelMap = new Map<string, string>(
    TRACKER_STATUSES.map((s) => [s.value, s.label])
  );

  return (
    <AppShell user={user}>
      <div className="animate-fade-up space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <Building2 className="h-3.5 w-3.5 text-blue-600" />
              <span>{user.organization.name}</span>
              <span className="text-slate-400">&middot;</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {user.role}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Welcome back, {user.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Here is your scholarship eligibility &amp; deadline overview.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Compass className="h-4 w-4" />
              Browse Matches
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <UserCircle className="h-4 w-4" />
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Email verification prompt */}
        {!user.emailVerified && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-300 bg-blue-50 p-5 sm:flex-row sm:items-center dark:border-blue-800/60 dark:bg-blue-950/30">
            <div className="flex items-start gap-3">
              <MailWarning className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Verify your email address
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Confirm your 6-digit OTP code so deadline alerts deliver
                  reliably to {user.email}.
                </p>
              </div>
            </div>
            <Link
              href="/verify-email"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Verify Email
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Missing profile banner */}
        {!user.profile && user.role === "STUDENT" && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-6 sm:flex-row sm:items-center dark:border-amber-800/60 dark:bg-amber-950/30">
            <div>
              <h2 className="text-base font-bold text-amber-900 dark:text-amber-200">
                Complete your student profile to unlock eligibility matching
              </h2>
              <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
                Add your degree, GPA, city, income bracket, and field of study
                so MeritPulse can calculate your match scores and gaps.
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              Set Up Profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Eligible Matches",
              value: user.profile ? eligibleMatches.length : "—",
              sub: user.profile
                ? `Out of ${allScholarships.length} active scholarships`
                : "Profile required",
              icon: Award,
              color:
                "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
            },
            {
              label: "Saved Scholarships",
              value: savedScholarships.length,
              sub:
                user.plan === "PRO"
                  ? "Unlimited tracking"
                  : `${savedScholarships.length} / ${PLAN_LIMITS.FREE.maxSavedScholarships} Free limit`,
              icon: BookmarkCheck,
              color:
                "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
            },
            {
              label: "Applied / Submitted",
              value: appliedCount,
              sub: "Completed submissions",
              icon: Send,
              color:
                "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
            },
            {
              label: "Upcoming Deadlines",
              value: upcomingSaved.length,
              sub: "Due within 14 days",
              icon: CalendarClock,
              color:
                "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {stat.label}
                  </span>
                  <span className={`rounded-xl p-2 ${stat.color}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {stat.sub}
                </p>
              </div>
            );
          })}
        </div>

        {/* Plan & Reminders Bar */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Upcoming Saved Deadlines
              </h2>
              <Link
                href="/tracker"
                className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Open Tracker &rarr;
              </Link>
            </div>

            {savedScholarships.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  You have not saved any scholarships yet.
                </p>
                <Link
                  href="/matches"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Find matching scholarships <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {savedScholarships.slice(0, 5).map((item) => {
                  const days = getDaysUntilDeadline(item.scholarship.deadline);
                  const isUrgent = days >= 0 && days <= 3;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {item.scholarship.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.scholarship.provider} &middot; $
                          {item.scholarship.amount.toLocaleString()} &middot;
                          Due{" "}
                          {item.scholarship.deadline.toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            }
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isUrgent
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                              : days <= 7
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {isUrgent && (
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600" />
                            </span>
                          )}
                          {days < 0
                            ? "Past due"
                            : days === 0
                              ? "Due today"
                              : `${days}d left`}
                        </span>
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                          {statusLabelMap.get(item.status) || item.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Plan & Reminder Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <BellRing className="h-4 w-4 text-blue-600" />
                  Reminders &amp; Plan
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    user.plan === "PRO"
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {user.plan}
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Alerts sent at 7, 3 &amp; 1 day before deadlines
                </p>
                <p>
                  Reminders sent:{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {reminderCount}
                  </strong>{" "}
                  {user.plan === "PRO"
                    ? "(Unlimited on Pro)"
                    : `/ ${PLAN_LIMITS.FREE.maxActiveReminders} (Free plan)`}
                </p>
              </div>

              <ReminderTriggerButton />
            </div>

            {user.plan !== "PRO" && (
              <Link
                href="/pricing"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Crown className="h-4 w-4" />
                Upgrade to Pro
              </Link>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
