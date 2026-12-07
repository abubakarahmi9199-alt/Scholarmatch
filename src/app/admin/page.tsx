import { AdminConsole } from "@/components/AdminConsole";
import { AppShell } from "@/components/AppShell";
import { requireAdminPage } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireAdminPage();

  const [scholarships, users] = await Promise.all([
    prisma.scholarship.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        createdAt: true,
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
  ]);

  const serializedScholarships = scholarships.map((s) => ({
    ...s,
    deadline: s.deadline.toISOString(),
  }));

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage the scholarship catalog, inspect registered users, and run
            global reminder checks.
          </p>
        </div>

        <AdminConsole
          initialScholarships={serializedScholarships}
          initialUsers={serializedUsers}
        />
      </div>
    </AppShell>
  );
}
