"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  ArrowUpRight,
  FileDown,
  RotateCcw,
  Trash2,
  FileText,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  APPLICATION_STATUSES,
  type ApplicationRecord,
  type ApplicationStatus,
  type ApplicationSummaryCounts,
} from "@/types/application";
import type { TailoredCV } from "@/types/cv";
import { useStudio } from "./StudioProvider";

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  Applied: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Interview: "bg-amber-50 text-amber-800 border-amber-200",
  Offer: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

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

export function ApplicationDetailClient({
  initialApplication,
  parsedCv,
}: {
  initialApplication: ApplicationRecord;
  parsedCv: TailoredCV | null;
}) {
  const router = useRouter();
  const { setAppCounts } = useStudio();

  const [app, setApp] = useState<ApplicationRecord>(initialApplication);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleStatusChange = async (nextStatus: ApplicationStatus) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setApp(data.application as ApplicationRecord);
      setAppCounts(data.counts as ApplicationSummaryCounts);
      setToastMsg(`Status updated to ${nextStatus}`);
      setTimeout(() => setToastMsg(null), 3000);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/applications/${app.id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      const data = await res.json();
      setAppCounts(data.counts as ApplicationSummaryCounts);
      router.push("/applications");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#f6f8fb] px-4 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Breadcrumb + Top Card */}
        <div>
          <Link
            href="/applications"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Applied Jobs
          </Link>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                <Building2 className="h-3.5 w-3.5" />
                {app.company_name}
              </div>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                {app.job_title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Applied on {formatAppliedDate(app.applied_at)}
                </span>
                {app.job_url && (
                  <a
                    href={app.job_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    Open Original Job Posting
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                aria-label="Application status"
                value={app.status}
                disabled={isUpdating}
                onChange={(e) =>
                  handleStatusChange(e.target.value as ApplicationStatus)
                }
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold focus:outline-none ${STATUS_STYLES[app.status]}`}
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

              <Link
                href={`/?loadApp=${app.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Load in CV Studio
              </Link>

              <a
                href={`/api/applications/${app.id}/pdf`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shadow-xs transition-colors"
              >
                <FileDown className="h-3.5 w-3.5" />
                Download Saved PDF
              </a>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition-colors"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column Content: Saved JD vs Tailored CV Snapshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Saved Job Description */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Saved Job Description
            </h2>
            <div className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 flex-1 overflow-y-auto max-h-[680px] pr-2">
              {app.job_description}
            </div>
          </section>

          {/* Saved Tailored CV Snapshot */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-indigo-600" />
                Tailored CV Snapshot Used
              </h2>
              {parsedCv && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                  {parsedCv.language} ·{" "}
                  {parsedCv.footer_style === "three-column"
                    ? "3-Col"
                    : "ATS Linear"}
                </span>
              )}
            </div>

            {parsedCv ? (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                  <div className="font-bold text-slate-900 text-sm">
                    {parsedCv.header.headline}
                  </div>
                  <p className="mt-1.5 text-slate-600 leading-relaxed">
                    {parsedCv.summary}
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800 mb-2">
                    Experience Bullets Used
                  </h3>
                  <ul className="space-y-1.5 list-disc pl-4 text-slate-600 leading-relaxed">
                    {parsedCv.experience.flatMap((exp) =>
                      exp.bullets.map((b, i) => <li key={`${exp.id}-${i}`}>{b}</li>)
                    )}
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800 mb-2">
                    Prioritized Projects ({parsedCv.projects.length})
                  </h3>
                  <div className="space-y-2">
                    {parsedCv.projects.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                      >
                        <div className="font-bold text-slate-900">
                          {p.name} — {p.subtitle}
                        </div>
                        <div className="text-[11px] italic text-indigo-700 mt-0.5">
                          {p.technologies}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
                          {p.bullets[0]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                CV snapshot JSON could not be parsed.
              </p>
            )}
          </section>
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
