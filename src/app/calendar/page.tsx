import { AppShell } from "@/components/AppShell";
import {
  DeadlineCalendar,
  type CalendarDeadlineEvent,
} from "@/components/DeadlineCalendar";
import { requireUserPage } from "@/lib/auth";
import { evaluateMatch } from "@/lib/matching";
import { prisma } from "@/lib/prisma";
import { getVisibleScholarshipsWhere } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = await requireUserPage();

  const [savedScholarships, allScholarships] = await Promise.all([
    prisma.userScholarship.findMany({
      where: { userId: user.id, organizationId: user.organizationId },
      include: { scholarship: true },
    }),
    prisma.scholarship.findMany({
      where: getVisibleScholarshipsWhere(user),
    }),
  ]);

  const savedById = new Map(
    savedScholarships.map((s) => [s.scholarshipId, s])
  );

  const events: CalendarDeadlineEvent[] = [];
  for (const s of allScholarships) {
    const saved = savedById.get(s.id);
    const isEligible = user.profile
      ? evaluateMatch(user.profile, s).eligible
      : false;

    if (saved || isEligible) {
      events.push({
        id: s.id,
        title: s.title,
        provider: s.provider,
        amount: s.amount,
        deadline: s.deadline.toISOString(),
        applicationUrl: s.applicationUrl,
        isSaved: Boolean(saved),
        status: saved?.status ?? null,
      });
    }
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Deadline Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track upcoming deadlines for your saved applications and eligible
            scholarship matches.
          </p>
        </div>

        <DeadlineCalendar events={events} />
      </div>
    </AppShell>
  );
}
