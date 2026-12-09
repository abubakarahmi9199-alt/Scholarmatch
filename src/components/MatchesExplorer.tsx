"use client";

import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  Crown,
  ExternalLink,
  Filter,
  Loader2,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  DEGREES,
  SAMPLE_CITIES,
  SAMPLE_FIELDS_OF_STUDY,
} from "@/lib/constants";

interface MatchItem {
  id: string;
  title: string;
  provider: string;
  description: string;
  amount: number;
  deadline: string;
  minGpa: number;
  eligibleDegrees: string;
  eligibleFields: string;
  city: string;
  maxIncome: number | null;
  visibility: string;
  applicationUrl: string;
  isSample: boolean;
  savedId: string | null;
  savedStatus: string | null;
  match: {
    eligible: boolean;
    statusLabel: "Eligible" | "Not Eligible";
    score: number;
    matchedReasons: string[];
    unmetConditions: string[];
  };
}

interface MatchesResponse {
  hasProfile: boolean;
  plan: string;
  items: MatchItem[];
  totalCount: number;
  eligibleCount: number;
  truncatedForFreePlan: boolean;
  maxFreeMatches: number;
}

export function MatchesExplorer() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("all");
  const [degree, setDegree] = useState("all");
  const [field, setField] = useState("all");
  const [minAmount, setMinAmount] = useState("");
  const [deadlineBefore, setDeadlineBefore] = useState("");
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const [data, setData] = useState<MatchesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (city !== "all") params.set("city", city);
      if (degree !== "all") params.set("degree", degree);
      if (field !== "all") params.set("field", field);
      if (minAmount) params.set("minAmount", minAmount);
      if (deadlineBefore) params.set("deadlineBefore", deadlineBefore);
      if (eligibleOnly) params.set("eligibleOnly", "true");

      const res = await fetch(`/api/matches?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to load scholarships");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading matches");
    } finally {
      setLoading(false);
    }
  }, [q, city, degree, field, minAmount, deadlineBefore, eligibleOnly]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMatches();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchMatches]);

  const handleSave = async (scholarshipId: string) => {
    setSavingId(scholarshipId);
    setSaveFeedback(null);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scholarshipId, status: "SAVED" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSaveFeedback(json.error || "Could not save scholarship");
        return;
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) =>
                item.id === scholarshipId
                  ? {
                      ...item,
                      savedId: json.item.id,
                      savedStatus: json.item.status,
                    }
                  : item
              ),
            }
          : prev
      );
    } catch {
      setSaveFeedback("Network error while saving scholarship");
    } finally {
      setSavingId(null);
    }
  };

  const resetFilters = () => {
    setQ("");
    setCity("all");
    setDegree("all");
    setField("all");
    setMinAmount("");
    setDeadlineBefore("");
    setEligibleOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Filter className="h-4 w-4 text-blue-600" />
            Search &amp; Multi-Facet Eligibility Filters
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
          >
            Reset filters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, provider, or keywords..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All Cities</option>
            {SAMPLE_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by degree"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All Degrees</option>
            {DEGREES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by field of study"
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All Fields</option>
            {SAMPLE_FIELDS_OF_STUDY.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            step="500"
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
            placeholder="Min amount ($)"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <label
              htmlFor="deadlineBefore"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Deadline before:
            </label>
            <input
              id="deadlineBefore"
              type="date"
              value={deadlineBefore}
              onChange={(e) => setDeadlineBefore(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => setEligibleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Show Eligible Only
          </label>
        </div>
      </div>

      {saveFeedback && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <span>{saveFeedback}</span>
          <Link href="/pricing" className="font-semibold underline">
            Upgrade to Pro
          </Link>
        </div>
      )}

      {/* Skeleton Loaders */}
      {loading && (
        <div className="grid gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div className="flex-1 space-y-3">
                  <div className="flex gap-2">
                    <div className="h-5 w-20 rounded-full animate-shimmer" />
                    <div className="h-5 w-24 rounded-full animate-shimmer" />
                  </div>
                  <div className="h-6 w-2/3 rounded-lg animate-shimmer" />
                  <div className="h-4 w-full rounded animate-shimmer" />
                  <div className="h-4 w-4/5 rounded animate-shimmer" />
                </div>
                <div className="w-full space-y-2 lg:w-48">
                  <div className="h-8 w-24 rounded-lg animate-shimmer lg:ml-auto" />
                  <div className="h-10 w-full rounded-xl animate-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {!loading && data && !data.hasProfile && (
        <div className="animate-fade-up rounded-2xl border border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-800/60 dark:bg-amber-950/30">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            Profile required for matching
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Add your degree, GPA, city, income bracket, and field of study first
            so our rule engine can compute your match scores and gaps.
          </p>
          <Link
            href="/profile"
            className="mt-4 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Complete Profile
          </Link>
        </div>
      )}

      {!loading && data && data.hasProfile && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
            <p>
              Showing{" "}
              <strong className="text-slate-900 dark:text-white">
                {data.items.length}
              </strong>{" "}
              of{" "}
              <strong className="text-slate-900 dark:text-white">
                {data.totalCount}
              </strong>{" "}
              results ({data.eligibleCount} fully eligible)
            </p>
            <span className="text-xs font-medium">
              Plan:{" "}
              <strong className="text-slate-900 dark:text-white">
                {data.plan}
              </strong>
            </span>
          </div>

          {data.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No scholarships matched your current filter criteria.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {data.items.map((item) => {
                const deadlineDate = new Date(item.deadline);
                const isSaved = Boolean(item.savedId);

                return (
                  <article
                    key={item.id}
                    className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row">
                      <div className="flex-1 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              item.match.eligible
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                            }`}
                          >
                            {item.match.eligible ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {item.match.statusLabel}
                          </span>
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            {item.match.score}% Match
                          </span>
                          {item.visibility === "TENANT" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                              <Building2 className="h-3 w-3" />
                              Workspace Exclusive
                            </span>
                          )}
                          {item.isSample && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                              SAMPLE
                            </span>
                          )}
                        </div>

                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </h2>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {item.provider} &middot; {item.city} &middot; Degrees:{" "}
                          {item.eligibleDegrees} &middot; Fields:{" "}
                          {item.eligibleFields} &middot; Min GPA:{" "}
                          {item.minGpa.toFixed(2)} &middot; Income Cap:{" "}
                          {item.maxIncome !== null
                            ? `$${item.maxIncome.toLocaleString()}`
                            : "None"}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          {item.description}
                        </p>

                        {/* Animated Match Progress Bar */}
                        <div className="pt-1">
                          <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className={`h-full rounded-full transition-all duration-700 ease-out ${
                                item.match.eligible
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${item.match.score}%` }}
                            />
                          </div>
                        </div>

                        {/* Why Matched */}
                        {item.match.matchedReasons.length > 0 && (
                          <div className="pt-1">
                            <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                              <Sparkles className="h-3 w-3" />
                              Why You Matched
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {item.match.matchedReasons.map((reason) => (
                                <span
                                  key={reason}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                                >
                                  ✓ {reason}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing Criteria / Gap Breakdown */}
                        {item.match.unmetConditions.length > 0 && (
                          <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                              What Is Missing (Eligibility Gaps):
                            </p>
                            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-amber-700 dark:text-amber-200">
                              {item.match.unmetConditions.map((cond) => (
                                <li key={cond}>{cond}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-start justify-between gap-4 border-t border-slate-100 pt-4 lg:w-52 lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 dark:border-slate-800">
                        <div className="lg:text-right">
                          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                            ${item.amount.toLocaleString()}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Deadline:{" "}
                            {deadlineDate.toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            })}
                          </p>
                        </div>

                        <div className="flex w-full flex-col gap-2">
                          <button
                            type="button"
                            disabled={isSaved || savingId === item.id}
                            onClick={() => handleSave(item.id)}
                            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                              isSaved
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                            }`}
                          >
                            {savingId === item.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : isSaved ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                            {isSaved ? "Saved in Tracker" : "Save to Tracker"}
                          </button>

                          <a
                            href={item.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            External Link
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {data.truncatedForFreePlan && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-blue-600/40 bg-blue-50 p-6 sm:flex-row sm:items-center dark:border-blue-800 dark:bg-blue-950/40">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Crown className="h-5 w-5 text-blue-600" />
                  Free Plan Limit Reached ({data.maxFreeMatches} of{" "}
                  {data.totalCount} matches shown)
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Upgrade to Pro to unlock all {data.totalCount} matching
                  scholarships and unlimited deadline reminders.
                </p>
              </div>
              <Link
                href="/pricing"
                className="shrink-0 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Upgrade to Pro
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
