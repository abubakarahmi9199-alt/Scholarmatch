import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Navbar, type NavUser } from "./Navbar";

export function AppShell({
  user,
  children,
}: {
  user: NavUser | null;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}
