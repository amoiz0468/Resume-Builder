"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  Upload,
  FileDown,
  FileCode2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Globe,
  BookmarkCheck,
  Briefcase,
  Building2,
  Link2,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import type { CvLanguage, RoleFocus, TailoredCV, TailorResponse } from "@/types/cv";
import type { ApplicationRecord, ApplicationSummaryCounts } from "@/types/application";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import type { SampleJD } from "@/lib/sample-jds";
import { CvA4Preview } from "./CvA4Preview";
import { useStudio } from "./StudioProvider";

const ROLE_OPTIONS: Array<{ value: RoleFocus; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: "devops", label: "DevOps" },
  { value: "backend", label: "Backend" },
  { value: "fullstack", label: "Full-Stack" },
  { value: "ai", label: "AI Eng" },
  { value: "frontend", label: "Front-End" },
];

export function CvStudioWorkspace({ sampleJds }: { sampleJds: SampleJD[] }) {
  const searchParams = useSearchParams();
  const {
    jobTitle,
    setJobTitle,
    companyName,
    setCompanyName,
    jobUrl,
    setJobUrl,
    jdText,
    setJdText,
    roleFocus,
    setRoleFocus,
    language,
    setLanguage,
    result,
    setResult,
    editableCv,
    setEditableCv,
    justSavedAppId,
    setJustSavedAppId,
    setAppCounts,
    loadApplicationIntoStudio,
  } = useStudio();

  const [isTailoring, setIsTailoring] = useState(false);
  const [tailorStepIdx, setTailorStepIdx] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingTex, setIsExportingTex] = useState(false);
  const [isSavingApplied, setIsSavingApplied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const companyInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  // Support deep-linking from /applications/[id] via /?loadApp=<id>
  useEffect(() => {
    const loadId = searchParams.get("loadApp");
    if (!loadId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/applications/${loadId}`);
        if (!res.ok) return;
        const data = await res.json();
        const app = data.application as ApplicationRecord;
        const parsedCv = JSON.parse(app.tailored_cv_json) as TailoredCV;
        if (!cancelled) {
          loadApplicationIntoStudio(app, parsedCv);
          showToast(`Loaded saved CV for ${app.company_name}`);
        }
      } catch {
        // ignore invalid id
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, loadApplicationIntoStudio]);

  const handleTailor = async () => {
    if (jdText.trim().length < 20) {
      setErrorMsg("Please paste a Job Description (at least 20 characters).");
      return;
    }

    setErrorMsg(null);
    setJustSavedAppId(null);
    setIsTailoring(true);
    setTailorStepIdx(1);

    const t1 = setTimeout(() => setTailorStepIdx(2), 650);
    const t2 = setTimeout(() => setTailorStepIdx(3), 1400);

    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jdText, roleFocus, language }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Tailoring request failed.");
      }

      const typed = data as TailorResponse;
      setResult(typed);
      setEditableCv(typed.tailored_cv);
      if (!jobTitle.trim() && typed.jd_analysis.target_title) {
        setJobTitle(typed.jd_analysis.target_title);
      }
      showToast(
        `Tailored CV ready — ${typed.match_summary.match_score}% match · ${typed.grounding.score}% grounded`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsTailoring(false);
      setTailorStepIdx(0);
    }
  };

  const uploadJdFile = async (file: File) => {
    setErrorMsg(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-jd", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to parse file.");
      }
      setJdText(data.text);
      setJustSavedAppId(null);
      showToast(`Loaded "${data.fileName}" (${data.charCount} chars)`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleExportPdf = async () => {
    setErrorMsg(null);
    setIsExportingPdf(true);
    try {
      const res = await fetch("/api/export-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv: editableCv }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "PDF generation failed.");
      }

      const pageCount = res.headers.get("X-CV-Page-Count") ?? "1";
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const langTag = editableCv.language.toUpperCase();
      a.download = `${editableCv.header.full_name.replace(/\s+/g, "_")}_CV_${langTag}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(
        `Exported ATS PDF (${pageCount} page${pageCount === "1" ? "" : "s"}, A4)`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "PDF export failed.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportTex = async () => {
    setErrorMsg(null);
    setIsExportingTex(true);
    try {
      const res = await fetch("/api/export-tex", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv: editableCv }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "LaTeX generation failed.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const langTag = editableCv.language.toUpperCase();
      a.download = `${editableCv.header.full_name.replace(/\s+/g, "_")}_CV_${langTag}.tex`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Exported LaTeX (.tex) source file");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "LaTeX export failed.");
    } finally {
      setIsExportingTex(false);
    }
  };

  const handleMarkJobApplied = async () => {
    const resolvedTitle = jobTitle.trim() || editableCv.header.headline.trim();
    const resolvedCompany = companyName.trim();

    if (!resolvedCompany) {
      setErrorMsg(
        "Enter the Company Name on the left before marking this job as applied."
      );
      setTimeout(() => companyInputRef.current?.focus(), 60);
      return;
    }

    if (!resolvedTitle) {
      setErrorMsg("Enter the Job Title before saving this application.");
      return;
    }

    if (jdText.trim().length < 10) {
      setErrorMsg("Include the Job Description before saving.");
      return;
    }

    setErrorMsg(null);
    setIsSavingApplied(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_title: resolvedTitle,
          company_name: resolvedCompany,
          job_url: jobUrl.trim(),
          job_description: jdText.trim(),
          tailored_cv: editableCv,
          status: "Applied",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save job application.");
      }

      const savedApp = data.application as ApplicationRecord;
      setAppCounts(data.counts as ApplicationSummaryCounts);
      setJustSavedAppId(savedApp.id);
      showToast(
        `Saved ${savedApp.company_name} (${savedApp.job_title}) with PDF!`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save application."
      );
    } finally {
      setIsSavingApplied(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Studio Sub-Toolbar: Quick Match Link & Export / Job Applied Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 lg:px-6 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/match"
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100/80 transition-colors"
          >
            <BarChart3 className="h-3.5 w-3.5 text-indigo-600" />
            <span>
              ATS Match: <strong>{result.match_summary.match_score}%</strong>
            </span>
            <span className="text-indigo-400">·</span>
            <span>{result.grounding.score}% Grounded</span>
            <ArrowRight className="h-3.5 w-3.5 text-indigo-500" />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportTex}
            disabled={isExportingTex}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            title="Download LaTeX (.tex) source"
          >
            {isExportingTex ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileCode2 className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span>.tex</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors shadow-xs"
          >
            {isExportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileDown className="h-3.5 w-3.5" />
            )}
            Export PDF
          </button>

          <button
            type="button"
            onClick={handleMarkJobApplied}
            disabled={isSavingApplied}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-60 transition-all shadow-xs ${
              justSavedAppId
                ? "bg-emerald-700 hover:bg-emerald-800"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
            title="Save this tailored CV PDF, JD, company, title, and URL to Applied Jobs"
          >
            {isSavingApplied ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <BookmarkCheck className="h-3.5 w-3.5" />
            )}
            {justSavedAppId ? "Saved to Tracker!" : "Job Applied"}
          </button>
        </div>
      </div>

      {/* Floating Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl bg-slate-900/95 px-4 py-3 text-xs font-medium text-white shadow-xl ring-1 ring-white/10 backdrop-blur-xs">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
          {justSavedAppId && (
            <Link
              href={`/applications/${justSavedAppId}`}
              className="rounded-lg bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-300 hover:bg-emerald-500/30 transition-colors"
            >
              View Record →
            </Link>
          )}
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div className="flex items-center justify-between bg-rose-50 border-b border-rose-200 px-5 py-2.5 text-xs text-rose-800">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="rounded-md px-2 py-0.5 font-semibold hover:bg-rose-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Split-Screen Generator + Live A4 Preview */}
      <main className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left Sidebar: Job Details, JD Input, Tailoring Preferences */}
        <aside className="flex w-full lg:w-[445px] xl:w-[485px] shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-[#f6f8fb] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Card 1: Target Position */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                  Target Position
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Saved on &quot;Job Applied&quot;
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="company-name-input"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      ref={companyInputRef}
                      id="company-name-input"
                      type="text"
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        setJustSavedAppId(null);
                      }}
                      placeholder="e.g. Datadog, Mistral AI"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="job-title-input"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    Job Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="job-title-input"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => {
                      setJobTitle(e.target.value);
                      setJustSavedAppId(null);
                    }}
                    placeholder="e.g. DevOps Engineer"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="job-url-input"
                  className="block text-[11px] font-semibold text-slate-600 mb-1"
                >
                  Job Posting URL
                </label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="job-url-input"
                    type="url"
                    value={jobUrl}
                    onChange={(e) => {
                      setJobUrl(e.target.value);
                      setJustSavedAppId(null);
                    }}
                    placeholder="https://careers.company.com/jobs/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Job Description */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={async (e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                const file = e.dataTransfer.files?.[0];
                if (file) await uploadJdFile(file);
              }}
              className={`rounded-2xl border bg-white p-4 shadow-2xs space-y-2.5 transition-all ${
                isDraggingFile
                  ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/30"
                  : "border-slate-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="jd-input"
                  className="text-xs font-bold text-slate-800"
                >
                  Job Description
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                >
                  {isUploading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  Upload .pdf / .txt
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) await uploadJdFile(file);
                  }}
                  className="hidden"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {sampleJds.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setJdText(sample.text);
                      setJobTitle(sample.label);
                      setRoleFocus(sample.roleFocus);
                      setLanguage(sample.language);
                      setJustSavedAppId(null);
                    }}
                    className="rounded-lg border border-slate-200/90 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <textarea
                id="jd-input"
                rows={9}
                value={jdText}
                onChange={(e) => {
                  setJdText(e.target.value);
                  setJustSavedAppId(null);
                }}
                placeholder="Paste the full Job Description here — or drop a .pdf / .txt file onto this card..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Zero hallucination · Strictly grounded</span>
                <span>{jdText.length} chars</span>
              </div>
            </div>

            {/* Card 3: Tailoring Preferences */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs space-y-3.5">
              <div>
                <span className="block text-xs font-bold text-slate-800 mb-2">
                  Target Role Focus
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRoleFocus(opt.value)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                        roleFocus === opt.value
                          ? "bg-slate-900 text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Globe className="h-3.5 w-3.5 text-indigo-600" />
                    CV Output Language
                  </span>
                  <select
                    aria-label="CV Output Language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as CvLanguage)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName} ({lang.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setLanguage(lang.code as CvLanguage)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        language === lang.code
                          ? "bg-indigo-600 text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {lang.nativeName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Bottom Generate Action */}
          <div className="shrink-0 border-t border-slate-200/80 bg-white/95 p-3.5 backdrop-blur-xs">
            {isTailoring && (
              <div className="mb-2.5 flex items-center justify-between gap-1 text-[10.5px] font-semibold">
                {[
                  { idx: 1, label: "1. Parse JD" },
                  { idx: 2, label: "2. Rank Profile" },
                  { idx: 3, label: "3. Audit Grounding" },
                ].map((s) => (
                  <span
                    key={s.idx}
                    className={`flex-1 rounded-md px-2 py-1 text-center transition-colors ${
                      tailorStepIdx >= s.idx
                        ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {s.label}
                  </span>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleTailor}
              disabled={isTailoring}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-60 transition-all"
            >
              {isTailoring ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Tailoring Single-Page CV...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Tailored CV
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Right Canvas: Live A4 Preview + Inline Editor */}
        <section className="flex-1 overflow-hidden">
          <CvA4Preview cv={editableCv} onChange={setEditableCv} />
        </section>
      </main>
    </div>
  );
}
