import { AdminConsole } from "@/components/AdminConsole";
import { AppShell } from "@/components/AppShell";
import { getAnalyticsSummary } from "@/lib/analytics";
import { requireAdminOrSponsorPage } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getManageableScholarshipsWhere } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdminOrSponsorPage();
  const isAdmin = user.role === "ADMIN";

  const [scholarships, users, runs, analytics] = await Promise.all([
    prisma.scholarship.findMany({
      where: getManageableScholarshipsWhere(user, true),
      include: {
        organization: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: isAdmin ? undefined : { organizationId: user.organizationId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        emailVerified: true,
        createdAt: true,
        organization: {
          select: { id: true, name: true, slug: true, type: true },
        },
        profile: {
          select: {
            degree: true,
            gpa: true,
            city: true,
            incomeBracket: true,
          },
        },
        _count: {
          select: {
            savedScholarships: true,
            reminderLogs: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.ingestionRun.findMany({
      where: isAdmin ? undefined : { organizationId: user.organizationId },
      include: {
        organization: { select: { name: true, slug: true } },
      },
      orderBy: { startedAt: "desc" },
      take: 20,
    }),
    getAnalyticsSummary(isAdmin ? undefined : user.organizationId),
  ]);

  const serializedScholarships = scholarships.map((s) => ({
    ...s,
    deadline: s.deadline.toISOString(),
    deletedAt: s.deletedAt ? s.deletedAt.toISOString() : null,
  }));

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  const serializedRuns = runs.map((r) => ({
    ...r,
    startedAt: r.startedAt.toISOString(),
    finishedAt: r.finishedAt ? r.finishedAt.toISOString() : null,
  }));

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {isAdmin ? "Admin & Multi-Tenant Console" : "Sponsor Workspace Console"}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage scholarships with soft-delete &amp; restore, trigger
            deduplicated catalog ingestion, and inspect conversion analytics.
          </p>
        </div>

        <AdminConsole
          currentUserRole={user.role}
          workspaceName={user.organization.name}
          initialScholarships={serializedScholarships}
          initialUsers={serializedUsers}
          initialRuns={serializedRuns}
          initialAnalytics={analytics}
        />
      </div>
    </AppShell>
  );
}
