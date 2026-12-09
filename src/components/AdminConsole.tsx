"use client";

import {
  ArchiveRestore,
  BarChart3,
  Building2,
  CheckCircle2,
  DatabaseZap,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import type { AnalyticsSummary } from "@/lib/analytics";
import { ReminderTriggerButton } from "./ReminderTriggerButton";

export interface AdminScholarship {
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
  eligibilityRules: string | null;
  applicationUrl: string;
  isSample: boolean;
  status: string;
  deletedAt: string | null;
  externalSource: string | null;
  organization: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  emailVerified: boolean;
  createdAt: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    type: string;
  };
  profile: {
    degree: string;
    gpa: number;
    city: string;
    incomeBracket: string;
  } | null;
  _count: {
    savedScholarships: number;
    reminderLogs: number;
  };
}

export interface IngestionRunRow {
  id: string;
  sourceName: string;
  status: string;
  fetchedCount: number;
  createdCount: number;
  updatedCount: number;
  skippedDuplicateCount: number;
  errorMessage: string | null;
  startedAt: string;
  finishedAt: string | null;
  organization: {
    name: string;
    slug: string;
  };
}

interface FormState {
  title: string;
  provider: string;
  description: string;
  amount: string;
  deadline: string;
  minGpa: string;
  eligibleDegrees: string;
  eligibleFields: string;
  city: string;
  maxIncome: string;
  visibility: "PUBLIC" | "TENANT";
  eligibilityRules: string;
  applicationUrl: string;
  isSample: boolean;
}

const emptyForm: FormState = {
  title: "",
  provider: "",
  description: "",
  amount: "5000",
  deadline: "",
  minGpa: "3.0",
  eligibleDegrees: "Bachelors,Masters",
  eligibleFields: "All",
  city: "Nationwide",
  maxIncome: "",
  visibility: "PUBLIC",
  eligibilityRules: "",
  applicationUrl: "https://example.org/apply",
  isSample: false,
};

export function AdminConsole({
  currentUserRole,
  workspaceName,
  initialScholarships,
  initialUsers,
  initialRuns,
  initialAnalytics,
}: {
  currentUserRole: string;
  workspaceName: string;
  initialScholarships: AdminScholarship[];
  initialUsers: AdminUserRow[];
  initialRuns: IngestionRunRow[];
  initialAnalytics: AnalyticsSummary;
}) {
  const [tab, setTab] = useState<
    "scholarships" | "ingestion" | "analytics" | "users"
  >("scholarships");
  const [catalogFilter, setCatalogFilter] = useState<"ACTIVE" | "ARCHIVED">(
    "ACTIVE"
  );
  const [scholarships, setScholarships] =
    useState<AdminScholarship[]>(initialScholarships);
  const [users] = useState<AdminUserRow[]>(initialUsers);
  const [runs, setRuns] = useState<IngestionRunRow[]>(initialRuns);
  const [analytics, setAnalytics] =
    useState<AnalyticsSummary>(initialAnalytics);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedFeed, setSelectedFeed] = useState("partner-grants-feed");
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const refreshAnalytics = async () => {
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data.summary);
      }
    } catch {
      // ignore
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (s: AdminScholarship) => {
    setEditingId(s.id);
    setForm({
      title: s.title,
      provider: s.provider,
      description: s.description,
      amount: String(s.amount),
      deadline: s.deadline.slice(0, 10),
      minGpa: String(s.minGpa),
      eligibleDegrees: s.eligibleDegrees,
      eligibleFields: s.eligibleFields || "All",
      city: s.city,
      maxIncome: s.maxIncome !== null ? String(s.maxIncome) : "",
      visibility: s.visibility === "TENANT" ? "TENANT" : "PUBLIC",
      eligibilityRules: s.eligibilityRules || "",
      applicationUrl: s.applicationUrl,
      isSample: s.isSample,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      title: form.title,
      provider: form.provider,
      description: form.description,
      amount: Number(form.amount),
      deadline: new Date(`${form.deadline}T23:59:59.000Z`).toISOString(),
      minGpa: Number(form.minGpa),
      eligibleDegrees: form.eligibleDegrees,
      eligibleFields: form.eligibleFields,
      city: form.city,
      maxIncome: form.maxIncome.trim() === "" ? null : Number(form.maxIncome),
      visibility: form.visibility,
      eligibilityRules: form.eligibilityRules.trim() || null,
      applicationUrl: form.applicationUrl,
      isSample: form.isSample,
    };

    try {
      const res = await fetch(
        editingId
          ? `/api/admin/scholarships/${editingId}`
          : "/api/admin/scholarships",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save scholarship");
        return;
      }

      const saved: AdminScholarship = {
        ...data.scholarship,
        deadline: new Date(data.scholarship.deadline).toISOString(),
        deletedAt: data.scholarship.deletedAt
          ? new Date(data.scholarship.deletedAt).toISOString()
          : null,
      };

      if (editingId) {
        setScholarships((prev) =>
          prev.map((s) => (s.id === editingId ? saved : s))
        );
      } else {
        setScholarships((prev) => [saved, ...prev]);
      }
      setModalOpen(false);
      refreshAnalytics();
    } catch {
      setError("Network error while saving scholarship");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSoftDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/scholarships/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to archive scholarship");
        return;
      }
      setScholarships((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: "ARCHIVED",
                deletedAt: data.scholarship?.deletedAt || new Date().toISOString(),
              }
            : s
        )
      );
      refreshAnalytics();
    } catch {
      setError("Network error while archiving scholarship");
    }
  };

  const handleRestore = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/scholarships/${id}/restore`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to restore scholarship");
        return;
      }
      setScholarships((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, status: "ACTIVE", deletedAt: null } : s
        )
      );
      refreshAnalytics();
    } catch {
      setError("Network error while restoring scholarship");
    }
  };

  const handleTriggerIngestion = async () => {
    setSyncing(true);
    setError(null);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/admin/ingestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceName: selectedFeed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to run ingestion sync");
        return;
      }

      if (data.summary) {
        setSyncMessage(
          `Sync "${data.summary.sourceName}" completed (${data.mode}): fetched=${data.summary.fetchedCount}, created=${data.summary.createdCount}, updated=${data.summary.updatedCount}, skippedDuplicates=${data.summary.skippedDuplicateCount}.`
        );
      } else {
        setSyncMessage(`Ingestion job queued (${data.mode}, id: ${data.jobId}).`);
      }

      const [runsRes, schRes] = await Promise.all([
        fetch("/api/admin/ingestion"),
        fetch("/api/admin/scholarships"),
      ]);
      if (runsRes.ok) {
        const rj = await runsRes.json();
        setRuns(rj.runs || []);
      }
      if (schRes.ok) {
        const sj = await schRes.json();
        setScholarships(
          (sj.scholarships || []).map((s: AdminScholarship) => ({
            ...s,
            deadline: new Date(s.deadline).toISOString(),
            deletedAt: s.deletedAt ? new Date(s.deletedAt).toISOString() : null,
          }))
        );
      }
      refreshAnalytics();
    } catch {
      setError("Network error during catalog ingestion");
    } finally {
      setSyncing(false);
    }
  };

  const activeScholarships = scholarships.filter(
    (s) => !s.deletedAt && s.status === "ACTIVE"
  );
  const archivedScholarships = scholarships.filter(
    (s) => Boolean(s.deletedAt) || s.status === "ARCHIVED"
  );
  const visibleCatalog =
    catalogFilter === "ACTIVE" ? activeScholarships : archivedScholarships;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Workspace Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-5 py-3 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-300">
        <span className="inline-flex items-center gap-2 font-medium">
          <Building2 className="h-4 w-4 text-blue-600" />
          Workspace Scope:{" "}
          <strong className="text-slate-900 dark:text-white">
            {currentUserRole === "ADMIN"
              ? "Platform Admin (All Tenants)"
              : `${workspaceName} (Tenant Isolated)`}
          </strong>
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-blue-700 shadow-xs dark:bg-slate-900 dark:text-blue-300">
          {currentUserRole}
        </span>
      </div>

      {/* Console Nav */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("scholarships")}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "scholarships"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Catalog ({activeScholarships.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("ingestion")}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "ingestion"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <DatabaseZap className="h-4 w-4" />
            Ingestion ({runs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("analytics")}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "analytics"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </button>
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              tab === "users"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Users className="h-4 w-4" />
            Users ({users.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ReminderTriggerButton />
          {tab === "scholarships" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add Scholarship
            </button>
          )}
        </div>
      </div>

      {error && !modalOpen && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {tab === "scholarships" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCatalogFilter("ACTIVE")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                catalogFilter === "ACTIVE"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              Active ({activeScholarships.length})
            </button>
            <button
              type="button"
              onClick={() => setCatalogFilter("ARCHIVED")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                catalogFilter === "ARCHIVED"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              Soft-Deleted / Archived ({archivedScholarships.length})
            </button>
          </div>

          {visibleCatalog.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No {catalogFilter.toLowerCase()} scholarships found in this
                workspace.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Title &amp; Provider</th>
                    <th className="px-4 py-3">Workspace / Visibility</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Criteria</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleCatalog.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {s.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {s.provider}
                          {s.externalSource ? ` · Synced (${s.externalSource})` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="block font-medium text-slate-700 dark:text-slate-300">
                          {s.organization?.name || "Global"}
                        </span>
                        <span
                          className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            s.visibility === "TENANT"
                              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          }`}
                        >
                          {s.visibility}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        ${s.amount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        GPA {s.minGpa.toFixed(2)} &middot; {s.eligibleDegrees}{" "}
                        &middot; {s.city}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {new Date(s.deadline).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            aria-label={`Edit ${s.title}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          {catalogFilter === "ACTIVE" ? (
                            <button
                              type="button"
                              onClick={() => handleSoftDelete(s.id)}
                              aria-label={`Archive ${s.title}`}
                              title="Soft delete (Archive)"
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRestore(s.id)}
                              aria-label={`Restore ${s.title}`}
                              title="Restore scholarship"
                              className="rounded-lg border border-emerald-200 p-1.5 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900/60 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                            >
                              <ArchiveRestore className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "ingestion" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Partner Catalog Ingestion &amp; Deduplication Pipeline
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Synchronizes external partner feeds via BullMQ / Cron with
              deterministic{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
                (externalSource, externalId)
              </code>{" "}
              and content-hash deduplication.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <select
                value={selectedFeed}
                onChange={(e) => setSelectedFeed(e.target.value)}
                aria-label="Partner feed source"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="partner-grants-feed">
                  Partner Grants Feed (STEM, Health, FinTech)
                </option>
                <option value="civic-regional-feed">
                  Civic &amp; Regional Feed (Chicago, Austin)
                </option>
              </select>

              <button
                type="button"
                onClick={handleTriggerIngestion}
                disabled={syncing}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                />
                {syncing ? "Syncing Feed..." : "Run Partner Feed Sync"}
              </button>
            </div>

            {syncMessage && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{syncMessage}</span>
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Source Feed</th>
                  <th className="px-4 py-3">Workspace</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Fetched / Created / Updated / Skipped</th>
                  <th className="px-4 py-3">Started</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {runs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      No ingestion runs recorded yet. Trigger a partner feed sync
                      above.
                    </td>
                  </tr>
                ) : (
                  runs.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {r.sourceName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                        {r.organization.name}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                        {r.fetchedCount} fetched &middot;{" "}
                        <strong>{r.createdCount}</strong> created &middot;{" "}
                        <strong>{r.updatedCount}</strong> updated &middot;{" "}
                        <strong>{r.skippedDuplicateCount}</strong> deduplicated
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {new Date(r.startedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Workspace Users",
                value: analytics.totalUsers,
                sub: `${analytics.verifiedUsers} email verified`,
              },
              {
                label: "Pro Conversion",
                value: `${analytics.conversionRatePct}%`,
                sub: `${analytics.proUsers} Pro accounts`,
              },
              {
                label: "Active Funding Pool",
                value: `$${analytics.totalFundingPool.toLocaleString()}`,
                sub: `${analytics.activeScholarships} active (${analytics.archivedScholarships} archived)`,
              },
              {
                label: "Applications Funnel",
                value: `${analytics.submittedApplications} / ${analytics.savedApplications}`,
                sub: `${analytics.remindersSent} reminders dispatched`,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {card.sub}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Tracked Event Breakdown
              </h3>
              <div className="mt-4 space-y-2.5">
                {analytics.eventBreakdown.length === 0 ? (
                  <p className="text-xs text-slate-500">No events yet.</p>
                ) : (
                  analytics.eventBreakdown.map((ev) => (
                    <div
                      key={ev.eventName}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs dark:bg-slate-800/60"
                    >
                      <code className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {ev.eventName}
                      </code>
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {ev.count}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Audit &amp; Activity Stream
              </h3>
              <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                {analytics.recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <code className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {ev.eventName}
                      </code>
                      <span className="text-[11px] text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">
                      {ev.userEmail || "System"}
                      {ev.properties ? ` · ${ev.properties}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">User &amp; Verification</th>
                <th className="px-4 py-3">Workspace</th>
                <th className="px-4 py-3">Role &amp; Plan</th>
                <th className="px-4 py-3">Profile</th>
                <th className="px-4 py-3">Saved / Reminders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {u.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {u.email}{" "}
                      <span
                        className={
                          u.emailVerified
                            ? "font-semibold text-emerald-600"
                            : "font-semibold text-amber-600"
                        }
                      >
                        ({u.emailVerified ? "Verified" : "Unverified"})
                      </span>
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                    {u.organization.name}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="mr-1.5 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {u.role}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      {u.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {u.profile
                      ? `${u.profile.degree} · ${u.profile.gpa.toFixed(
                          2
                        )} GPA · ${u.profile.city}`
                      : "Not completed"}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                    {u._count.savedScholarships} saved &middot;{" "}
                    {u._count.reminderLogs} reminders
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="animate-fade-up max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingId ? "Edit Scholarship" : "Add New Scholarship"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Provider
                  </label>
                  <input
                    required
                    value={form.provider}
                    onChange={(e) =>
                      setForm({ ...form, provider: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Deadline
                  </label>
                  <input
                    type="date"
                    required
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Min GPA
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="4"
                    required
                    value={form.minGpa}
                    onChange={(e) =>
                      setForm({ ...form, minGpa: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Eligible Degrees
                  </label>
                  <input
                    required
                    value={form.eligibleDegrees}
                    onChange={(e) =>
                      setForm({ ...form, eligibleDegrees: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Eligible Fields
                  </label>
                  <input
                    required
                    value={form.eligibleFields}
                    onChange={(e) =>
                      setForm({ ...form, eligibleFields: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    City (or Nationwide)
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Max Income ($) (blank = none)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.maxIncome}
                    onChange={(e) =>
                      setForm({ ...form, maxIncome: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tenant Visibility
                  </label>
                  <select
                    value={form.visibility}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        visibility:
                          e.target.value === "TENANT" ? "TENANT" : "PUBLIC",
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="PUBLIC">PUBLIC (All Students)</option>
                    <option value="TENANT">TENANT (Workspace Only)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Application URL
                  </label>
                  <input
                    type="url"
                    required
                    value={form.applicationUrl}
                    onChange={(e) =>
                      setForm({ ...form, applicationUrl: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Optional AND/OR Rule Engine JSON
                </label>
                <textarea
                  rows={2}
                  value={form.eligibilityRules}
                  onChange={(e) =>
                    setForm({ ...form, eligibilityRules: e.target.value })
                  }
                  placeholder='{"operator":"AND","rules":[{"field":"gpa","op":"gte","value":3.2}]}'
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={form.isSample}
                  onChange={(e) =>
                    setForm({ ...form, isSample: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                Mark as [SAMPLE] scholarship
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? "Save Changes" : "Create Scholarship"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
