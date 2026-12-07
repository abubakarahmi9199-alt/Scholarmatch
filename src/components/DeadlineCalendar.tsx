"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface CalendarDeadlineEvent {
  id: string;
  title: string;
  provider: string;
  amount: number;
  deadline: string; // ISO
  applicationUrl: string;
  isSaved: boolean;
  status: string | null;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DeadlineCalendar({
  events,
}: {
  events: CalendarDeadlineEvent[];
}) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(now.getUTCMonth()); // 0-11
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarDeadlineEvent[]>();
    for (const ev of events) {
      const d = new Date(ev.deadline);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getUTCDate()).padStart(2, "0")}`;
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
  const startWeekday = firstDayOfMonth.getUTCDay();
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

  const cells: Array<{ day: number | null; dateKey: string | null }> = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ day: null, dateKey: null });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;
    cells.push({ day, dateKey });
  }

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const monthTitle = new Date(
    Date.UTC(viewYear, viewMonth, 1)
  ).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  const todayKey = `${now.getUTCFullYear()}-${String(
    now.getUTCMonth() + 1
  ).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;

  const selectedEvents = selectedDateKey
    ? eventsByDate.get(selectedDateKey) ?? []
    : [];

  return (
    <div className="space-y-6">
      {events.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No upcoming scholarship deadlines to display yet.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Complete your{" "}
            <Link
              href="/profile"
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              student profile
            </Link>{" "}
            or save scholarships in{" "}
            <Link
              href="/matches"
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Matches
            </Link>{" "}
            to populate your calendar.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {monthTitle}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewYear(now.getUTCFullYear());
                setViewMonth(now.getUTCMonth());
                setSelectedDateKey(todayKey);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mb-2 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            Saved / Tracked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Eligible Match
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell.day || !cell.dateKey) {
              return <div key={`empty-${idx}`} className="h-14 rounded-xl sm:h-20" />;
            }

            const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
            const isSelected = selectedDateKey === cell.dateKey;
            const isToday = todayKey === cell.dateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`flex h-14 flex-col items-start justify-between rounded-xl border p-1 text-left transition sm:h-20 sm:p-1.5 ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40"
                    : isToday
                      ? "border-blue-300 bg-slate-50 dark:border-blue-800 dark:bg-slate-800/60"
                      : "border-slate-100 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <span
                  className={`text-[11px] font-semibold sm:text-xs ${
                    isToday
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {cell.day}
                </span>

                {dayEvents.length > 0 && (
                  <div className="flex flex-wrap gap-1 sm:hidden">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          ev.isSaved ? "bg-blue-600" : "bg-emerald-600"
                        }`}
                      />
                    ))}
                  </div>
                )}

                <div className="hidden w-full space-y-0.5 overflow-hidden sm:block">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium text-white ${
                        ev.isSaved ? "bg-blue-600" : "bg-emerald-600"
                      }`}
                    >
                      {ev.title.replace("[SAMPLE] ", "")}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      +{dayEvents.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          {selectedDateKey ? `Deadlines on ${selectedDateKey}` : "Select a date"}
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {selectedDateKey
            ? "Click any scholarship link to inspect or apply."
            : "Click any highlighted calendar day to inspect its scholarship deadlines."}
        </p>

        <div className="mt-4 space-y-3">
          {selectedDateKey && selectedEvents.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No deadlines scheduled on this date.
            </p>
          )}

          {selectedEvents.map((ev) => (
            <div
              key={ev.id}
              className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                    ev.isSaved ? "bg-blue-600" : "bg-emerald-600"
                  }`}
                >
                  {ev.isSaved ? "Saved" : "Eligible"}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  ${ev.amount.toLocaleString()}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {ev.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {ev.provider}
              </p>
              <div className="mt-3 flex items-center gap-3 text-xs font-semibold">
                <a
                  href={ev.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                >
                  Apply <ExternalLink className="h-3 w-3" />
                </a>
                <Link
                  href={ev.isSaved ? "/tracker" : "/matches"}
                  className="text-slate-600 hover:underline dark:text-slate-300"
                >
                  {ev.isSaved ? "Open Tracker" : "View in Matches"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
