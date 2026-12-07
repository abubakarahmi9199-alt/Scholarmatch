import { AppShell } from "@/components/AppShell";
import { MatchesExplorer } from "@/components/MatchesExplorer";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const user = await requireUserPage();

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Scholarship Matches
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ranked by eligibility against your profile. Inspect unmet
            conditions and save top opportunities to your tracker.
          </p>
        </div>

        <MatchesExplorer />
      </div>
    </AppShell>
  );
}
