"use client";

import { BellRing, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";

interface ReminderSummary {
  checkedCount: number;
  sentCount: number;
  skippedDuplicateCount: number;
  skippedPlanLimitCount: number;
  skippedWindowCount: number;
}

export function ReminderTriggerButton() {
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  const [summary, setSummary] = useState<ReminderSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/reminders/run", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to run reminders");
        return;
      }
      setMode(data.mode || "IN_PROCESS_FALLBACK");
      setSummary(data.summary ?? null);
    } catch {
      setError("Network error while checking reminders");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleRun}
        disabled={running}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
      >
        {running ? (
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        ) : (
          <BellRing className="h-4 w-4 text-blue-600" />
        )}
        {running ? "Dispatching..." : "Check Deadline Reminders Now"}
      </button>

      {error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {mode === "BULLMQ_REDIS" && !summary && (
        <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-slate-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>Reminder job queued via Redis + BullMQ worker.</p>
        </div>
      )}

      {summary && (
        <div className="animate-fade-up flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-slate-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold">
              Checked {summary.checkedCount} active saved scholarships:
            </p>
            <p className="mt-0.5">
              Sent: <strong>{summary.sentCount}</strong> &middot; Skipped
              (duplicate): <strong>{summary.skippedDuplicateCount}</strong>{" "}
              &middot; Skipped (plan limit):{" "}
              <strong>{summary.skippedPlanLimitCount}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
