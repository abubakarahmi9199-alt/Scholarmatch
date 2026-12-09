"use client";

import {
  BellRing,
  Check,
  ExternalLink,
  Loader2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TRACKER_STATUSES } from "@/lib/constants";
import { ReminderTriggerButton } from "./ReminderTriggerButton";

export interface TrackedItem {
  id: string;
  status: string;
  notes: string | null;
  scholarship: {
    id: string;
    title: string;
    provider: string;
    amount: number;
    deadline: string;
    city: string;
    applicationUrl: string;
    isSample: boolean;
  };
}

function daysUntilUtc(deadlineIso: string): number {
  const d = new Date(deadlineIso);
  const now = new Date();
  const dMid = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const nMid = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  return Math.round((dMid - nMid) / 86_400_000);
}

export function TrackerBoard({
  initialItems,
  plan,
  reminderCount,
  maxReminders,
}: {
  initialItems: TrackedItem[];
  plan: string;
  reminderCount: number;
  maxReminders: number | null;
}) {
  const [items, setItems] = useState<TrackedItem[]>(initialItems);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/tracker/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update status");
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch {
      setError("Network error while updating status");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/tracker/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notesDraft }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save notes");
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, notes: json.item.notes } : item
        )
      );
      setEditingNotesId(null);
    } catch {
      setError("Network error while saving notes");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/tracker/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        setError(json.error || "Failed to remove scholarship");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Network error while removing scholarship");
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems =
    statusFilter === "ALL"
      ? items
      : items.filter((item) => item.status === statusFilter);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Reminder quota & manual check card */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BellRing className="h-4 w-4 text-blue-600" />
            Automated Deadline Reminders (7, 3 &amp; 1 day before)
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Active on Saved &amp; In Progress items. Reminders sent:{" "}
            <strong>{reminderCount}</strong>{" "}
            {maxReminders === null
              ? "(Unlimited on Pro)"
              : `/ ${maxReminders} (Free Plan)`}
          </p>
        </div>
        <ReminderTriggerButton />
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("ALL")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            statusFilter === "ALL"
              ? "bg-blue-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          }`}
        >
          All ({items.length})
        </button>
        {TRACKER_STATUSES.map((st) => {
          const count = items.filter((i) => i.status === st.value).length;
          return (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === st.value
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {st.label} ({count})
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No tracked scholarships in this view yet.
          </p>
          <Link
            href="/matches"
            className="mt-3 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse Matches
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredItems.map((item) => {
            const days = daysUntilUtc(item.scholarship.deadline);
            const isUrgent = days >= 0 && days <= 3;
            const isEditingNotes = editingNotesId === item.id;
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.scholarship.isSample && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          SAMPLE
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isUrgent
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            : days <= 7
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {isUrgent && (
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600" />
                          </span>
                        )}
                        {days < 0
                          ? "Past due"
                          : days === 0
                            ? "Due today"
                            : `${days} days left`}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {item.scholarship.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.scholarship.provider} &middot; $
                      {item.scholarship.amount.toLocaleString()} &middot;{" "}
                      {item.scholarship.city} &middot; Deadline:{" "}
                      {new Date(item.scholarship.deadline).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        }
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Status for ${item.scholarship.title}`}
                      value={item.status}
                      disabled={isBusy}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value)
                      }
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      {TRACKER_STATUSES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <a
                      href={item.scholarship.applicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Apply <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(item.id)}
                      aria-label="Remove from tracker"
                      className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Notes section */}
                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {isEditingNotes ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add essay draft link, recommender info, or checklist notes..."
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveNotes(item.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNotesId(null)}
                          className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <p className="text-slate-600 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Notes:
                        </span>{" "}
                        {item.notes || "No notes added yet."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNotesId(item.id);
                          setNotesDraft(item.notes || "");
                        }}
                        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {item.notes ? "Edit notes" : "Add notes"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {plan !== "PRO" && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Free plan includes up to 5 tracked scholarships and 1 email reminder.{" "}
          <Link
            href="/pricing"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Upgrade to Pro
          </Link>{" "}
          for unlimited tracking &amp; reminders.
        </p>
      )}
    </div>
  );
}
