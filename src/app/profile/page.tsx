import { AppShell } from "@/components/AppShell";
import { ProfileForm } from "@/components/ProfileForm";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUserPage();

  return (
    <AppShell user={user}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Student Eligibility Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Keep your academic and household details accurate so our matching
            engine scores every scholarship cleanly.
          </p>
        </div>

        <ProfileForm initialProfile={user.profile} />
      </div>
    </AppShell>
  );
}
