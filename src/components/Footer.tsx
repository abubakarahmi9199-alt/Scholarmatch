import { Activity } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Activity className="h-5 w-5 text-blue-600" />
              <span>MeritPulse</span>
            </div>
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
              Multi-tenant Scholarship Finder &amp; Deadline Tracker built with
              Next.js, Prisma, BullMQ, and Tailwind CSS. Seeded listings are
              marked <span className="font-semibold">[SAMPLE]</span> or{" "}
              <span className="font-semibold">[PARTNER SYNC]</span>.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-slate-600 dark:text-slate-400">
            <Link href="/#features" className="hover:text-slate-900 dark:hover:text-white">
              Features
            </Link>
            <Link href="/#how-it-works" className="hover:text-slate-900 dark:hover:text-white">
              How It Works
            </Link>
            <Link href="/pricing" className="hover:text-slate-900 dark:hover:text-white">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-slate-900 dark:hover:text-white">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-slate-900 dark:hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
          &copy; {new Date().getFullYear()} MeritPulse. Multi-Tenant Scholarship
          Intelligence SaaS.
        </div>
      </div>
    </footer>
  );
}
