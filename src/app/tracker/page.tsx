import { AppShell } from "@/components/AppShell";
import { TrackerBoard } from "@/components/TrackerBoard";
import { requireUserPage } from "@/lib/auth";
import { PLAN_LIMITS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TrackerPage() {
  const user = await requireUserPage();

  const [savedScholarships, reminderCount] = await Promise.all([
    prisma.userScholarship.findMany({
      where: { userId: user.id, organizationId: user.organizationId },
      include: { scholarship: true },
      orderBy: { scholarship: { deadline: "asc" } },
    }),
    prisma.reminderLog.count({
      where: { userId: user.id, organizationId: user.organizationId },
    }),
  ]);

  const serialized = savedScholarships.map((item) => ({
    id: item.id,
    status: item.status,
    notes: item.notes,
    scholarship: {
      id: item.scholarship.id,
      title: item.scholarship.title,
      provider: item.scholarship.provider,
      amount: item.scholarship.amount,
      deadline: item.scholarship.deadline.toISOString(),
      city: item.scholarship.city,
      applicationUrl: item.scholarship.applicationUrl,
      isSample: item.scholarship.isSample,
    },
  }));

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Application Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Update statuses (Saved, In Progress, Applied, Submitted), keep
            private notes, and receive automated 7/3/1-day alerts.
          </p>
        </div>

        <TrackerBoard
          initialItems={serialized}
          plan={user.plan}
          reminderCount={reminderCount}
          maxReminders={
            user.plan === "PRO" ? null : PLAN_LIMITS.FREE.maxActiveReminders
          }
        />
      </div>
    </AppShell>
  );
}
