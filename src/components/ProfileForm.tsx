"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DEGREES,
  INCOME_BRACKETS,
  SAMPLE_CITIES,
  SAMPLE_FIELDS_OF_STUDY,
} from "@/lib/constants";

interface InitialProfile {
  degree: string;
  gpa: number;
  city: string;
  incomeBracket: string;
  fieldOfStudy: string | null;
}

export function ProfileForm({
  initialProfile,
}: {
  initialProfile: InitialProfile | null;
}) {
  const router = useRouter();
  const [degree, setDegree] = useState(initialProfile?.degree || "Bachelors");
  const [gpa, setGpa] = useState(
    initialProfile ? String(initialProfile.gpa) : "3.5"
  );
  const [city, setCity] = useState(initialProfile?.city || "Austin");
  const [incomeBracket, setIncomeBracket] = useState(
    initialProfile?.incomeBracket || "30K_60K"
  );
  const [fieldOfStudy, setFieldOfStudy] = useState(
    initialProfile?.fieldOfStudy || ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);

    const parsedGpa = Number(gpa);
    if (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4) {
      setError("GPA must be a number between 0.0 and 4.0");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          degree,
          gpa: parsedGpa,
          city,
          incomeBracket,
          fieldOfStudy,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save profile");
        return;
      }
      setSavedSuccess(true);
      router.refresh();
    } catch {
      setError("Network error while saving profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-up space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900"
    >
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedSuccess && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Profile saved! Your match scores and eligibility gaps have been recalculated.
          </span>
          <Link
            href="/matches"
            className="font-semibold underline hover:text-emerald-900 dark:hover:text-white"
          >
            View Matches &rarr;
          </Link>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="degree"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Degree Level
          </label>
          <select
            id="degree"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {DEGREES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="gpa"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Cumulative GPA (0.00 - 4.00)
          </label>
          <input
            id="gpa"
            type="number"
            step="0.01"
            min="0"
            max="4"
            required
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="city"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            City
          </label>
          <input
            id="city"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Austin"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SAMPLE_CITIES.filter((c) => c !== "Nationwide").map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`rounded-lg px-2 py-0.5 text-xs font-medium transition ${
                  city.toLowerCase() === c.toLowerCase()
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="incomeBracket"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Household Income Bracket
          </label>
          <select
            id="incomeBracket"
            value={incomeBracket}
            onChange={(e) => setIncomeBracket(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {INCOME_BRACKETS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="fieldOfStudy"
          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          Field of Study (used by eligibility rules)
        </label>
        <input
          id="fieldOfStudy"
          type="text"
          value={fieldOfStudy}
          onChange={(e) => setFieldOfStudy(e.target.value)}
          placeholder="e.g. Computer Science, Biomedical & Health, Business & Finance"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SAMPLE_FIELDS_OF_STUDY.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFieldOfStudy(f)}
              className={`rounded-lg px-2 py-0.5 text-xs font-medium transition ${
                fieldOfStudy.toLowerCase() === f.toLowerCase()
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
