import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { VerifyEmailClient } from "@/components/VerifyEmailClient";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function VerifyEmailPage() {
  const user = await requireUserPage();

  return (
    <AppShell user={user}>
      <div className="py-8">
        <Suspense
          fallback={
            <div className="mx-auto h-72 max-w-md rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-6 w-40 rounded animate-shimmer" />
            </div>
          }
        >
          <VerifyEmailClient
            email={user.email}
            emailVerified={user.emailVerified}
            role={user.role}
          />
        </Suspense>
      </div>
    </AppShell>
  );
}
