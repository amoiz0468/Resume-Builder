"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ExternalLink,
  FileDown,
  Trash2,
  Briefcase,
  CheckCircle2,
  Clock,
  Award,
  XCircle,
  Loader2,
  Plus,
  ArrowRight,
} from "lucide-react";
import {
  APPLICATION_STATUSES,
  type ApplicationRecord,
  type ApplicationStatus,
  type ApplicationSummaryCounts,
} from "@/types/application";
import { useStudio } from "./StudioProvider";

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Applied: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Interview: "bg-amber-50 text-amber-800 border-amber-200",
  Offer: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

const AVATAR_PALETTE = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
];

function getCompanyMonogram(name: string): { initials: string; color: string } {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase() || "JB";
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_PALETTE.length;
  }
  return { initials, color: AVATAR_PALETTE[Math.abs(hash)] };
}

function formatAppliedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ApplicationsPageClient({
  initialApplications,
  initialCounts,
}: {
  initialApplications: ApplicationRecord[];
  initialCounts: ApplicationSummaryCounts;
}) {
  const router = useRouter();
  const { setAppCounts, resetForNewApplication } = useStudio();

  const [applications, setApplications] =
    useState<ApplicationRecord[]>(initialApplications);
  const [counts, setCounts] = useState<ApplicationSummaryCounts>(initialCounts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ApplicationStatus>(
    "All"
  );
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setAppCounts(initialCounts);
  }, [initialCounts, setAppCounts]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== "All" && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.company_name.toLowerCase().includes(q) ||
        app.job_title.toLowerCase().includes(q) ||
        app.job_description.toLowerCase().includes(q)
      );
    });
  }, [applications, searchQuery, statusFilter]);

  const handleStatusUpdate = async (
    id: number,
    nextStatus: ApplicationStatus
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setApplications((prev) =>
        prev.map((a) =>
          a.id === id ? (data.application as ApplicationRecord) : a
        )
      );
      setCounts(data.counts as ApplicationSummaryCounts);
      setAppCounts(data.counts as ApplicationSummaryCounts);
      showToast(`Status updated to ${nextStatus}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      const data = await res.json();
      setApplications((prev) => prev.filter((a) => a.id !== id));
      setCounts(data.counts as ApplicationSummaryCounts);
      setAppCounts(data.counts as ApplicationSummaryCounts);
      showToast("Application deleted");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="flex-1 bg-[#f6f8fb] px-4 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Applied Jobs Tracker
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Permanent SQLite archive of every tailored CV PDF, job description,
              and application status. Click any row to open its full detail page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetForNewApplication();
              router.push("/");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Tailored Application
          </button>
        </div>

        {/* Pipeline Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(
            [
              {
                key: "All",
                label: "Total Saved",
                count: counts.total,
                icon: Briefcase,
                iconBg: "text-slate-700 bg-slate-100",
                topBorder: "border-t-slate-400",
              },
              {
                key: "Applied",
                label: "Applied",
                count: counts.Applied,
                icon: CheckCircle2,
                iconBg: "text-indigo-700 bg-indigo-50",
                topBorder: "border-t-indigo-500",
              },
              {
                key: "Interview",
                label: "Interview",
                count: counts.Interview,
                icon: Clock,
                iconBg: "text-amber-700 bg-amber-50",
                topBorder: "border-t-amber-500",
              },
              {
                key: "Offer",
                label: "Offer",
                count: counts.Offer,
                icon: Award,
                iconBg: "text-emerald-700 bg-emerald-50",
                topBorder: "border-t-emerald-500",
              },
              {
                key: "Rejected",
                label: "Rejected",
                count: counts.Rejected,
                icon: XCircle,
                iconBg: "text-rose-700 bg-rose-50",
                topBorder: "border-t-rose-500",
              },
            ] as const
          ).map((stat) => {
            const Icon = stat.icon;
            const active = statusFilter === stat.key;
            return (
              <button
                key={stat.key}
                type="button"
                onClick={() => setStatusFilter(stat.key)}
                className={`flex items-center justify-between rounded-2xl border border-t-2 ${stat.topBorder} p-4 text-left transition-all ${
                  active
                    ? "border-indigo-300 bg-white ring-2 ring-indigo-500/15 shadow-sm"
                    : "border-slate-200/80 bg-white hover:border-slate-300 shadow-2xs"
                }`}
              >
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    {stat.label}
                  </div>
                  <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                    {stat.count}
                  </div>
                </div>
                <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company, job title, or JD keywords..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="status-filter"
              className="text-xs font-semibold text-slate-600"
            >
              Filter:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "All" | ApplicationStatus)
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Statuses ({counts.total})</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500 ring-1 ring-indigo-100 mb-4">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {applications.length === 0
                  ? "No job applications tracked yet"
                  : "No matching applications found"}
              </h3>
              <p className="mt-1.5 max-w-md text-xs text-slate-500 leading-relaxed">
                {applications.length === 0
                  ? 'Generate a tailored CV in CV Studio, enter Company Name, Job Title, and Posting URL, then click "Job Applied" to save your exact PDF and JD here.'
                  : "Try clearing your search filter or switching the status dropdown."}
              </p>
              {applications.length === 0 && (
                <Link
                  href="/"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Go to CV Studio
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Company</th>
                    <th className="px-4 py-3.5">Job Title</th>
                    <th className="px-4 py-3.5">Date Applied</th>
                    <th className="px-4 py-3.5">Job Link</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((app) => {
                    const mono = getCompanyMonogram(app.company_name);
                    return (
                      <tr
                        key={app.id}
                        onClick={() => router.push(`/applications/${app.id}`)}
                        className="group cursor-pointer transition-colors hover:bg-indigo-50/35"
                      >
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold ${mono.color}`}
                            >
                              {mono.initials}
                            </span>
                            <span className="truncate max-w-[180px]">
                              {app.company_name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 max-w-[260px] truncate">
                          {app.job_title}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                          {formatAppliedDate(app.applied_at)}
                        </td>
                        <td
                          className="px-4 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {app.job_url ? (
                            <a
                              href={app.job_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td
                          className="px-4 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            aria-label={`Status for ${app.company_name}`}
                            value={app.status}
                            disabled={updatingId === app.id}
                            onChange={(e) =>
                              handleStatusUpdate(
                                app.id,
                                e.target.value as ApplicationStatus
                              )
                            }
                            className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold focus:outline-none ${STATUS_STYLES[app.status]}`}
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-white text-slate-900"
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td
                          className="px-5 py-3.5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`/api/applications/${app.id}/pdf`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                            >
                              <FileDown className="h-3.5 w-3.5 text-indigo-600" />
                              PDF
                            </a>
                            <Link
                              href={`/applications/${app.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                              Open
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                            <button
                              type="button"
                              disabled={deletingId === app.id}
                              onClick={() => handleDelete(app.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 transition-colors"
                              title="Delete application"
                            >
                              {deletingId === app.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-slate-900/95 px-4 py-3 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}
    </main>
  );
}
