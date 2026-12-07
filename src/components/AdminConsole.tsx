"use client";

import {
  Edit3,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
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
  city: string;
  maxIncome: number | null;
  applicationUrl: string;
  isSample: boolean;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  createdAt: string;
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

interface FormState {
  title: string;
  provider: string;
  description: string;
  amount: string;
  deadline: string;
  minGpa: string;
  eligibleDegrees: string;
  city: string;
  maxIncome: string;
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
  city: "Nationwide",
  maxIncome: "",
  applicationUrl: "https://example.org/apply",
  isSample: false,
};

export function AdminConsole({
  initialScholarships,
  initialUsers,
}: {
  initialScholarships: AdminScholarship[];
  initialUsers: AdminUserRow[];
}) {
  const [tab, setTab] = useState<"scholarships" | "users">("scholarships");
  const [scholarships, setScholarships] =
    useState<AdminScholarship[]>(initialScholarships);
  const [users] = useState<AdminUserRow[]>(initialUsers);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      city: s.city,
      maxIncome: s.maxIncome !== null ? String(s.maxIncome) : "",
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
      city: form.city,
      maxIncome: form.maxIncome.trim() === "" ? null : Number(form.maxIncome),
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

      const saved = {
        ...data.scholarship,
        deadline: new Date(data.scholarship.deadline).toISOString(),
      };

      if (editingId) {
        setScholarships((prev) =>
          prev.map((s) => (s.id === editingId ? saved : s))
        );
      } else {
        setScholarships((prev) => [saved, ...prev]);
      }
      setModalOpen(false);
    } catch {
      setError("Network error while saving scholarship");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/admin/scholarships/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to delete scholarship");
        return;
      }
      setScholarships((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError("Network error while deleting scholarship");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTab("scholarships")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === "scholarships"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Scholarships ({scholarships.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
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

      {tab === "scholarships" ? (
        scholarships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No scholarships in the catalog yet. Click &ldquo;Add Scholarship&rdquo; to create one.
            </p>
          </div>
        ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Title &amp; Provider</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Criteria</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scholarships.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {s.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.provider}
                    </p>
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
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        aria-label={`Delete ${s.title}`}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No registered users found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Student / Admin</th>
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
                      {u.email}
                    </p>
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
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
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
                    Eligible Degrees (comma-sep)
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
                    City (or Nationwide)
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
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
