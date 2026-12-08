"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Wand2, FileDown, ShieldCheck } from "lucide-react";
import { useStudio } from "@/components/StudioProvider";
import { MatchSummaryPanel } from "@/components/MatchSummaryPanel";

export default function MatchAuditPage() {
  const { result, editableCv, companyName, jobTitle } = useStudio();

  return (
    <main className="flex-1 bg-[#f6f8fb] px-4 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to CV Studio
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              ATS Match & Zero-Hallucination Audit
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              {companyName || jobTitle
                ? `Active target: ${[companyName, jobTitle].filter(Boolean).join(" — ")}`
                : `Active target: ${result.jd_analysis.target_title}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs transition-colors"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Edit CV in Studio
            </Link>
          </div>
        </div>

        {/* Full-Width Structured Analytics */}
        <MatchSummaryPanel result={result} currentCv={editableCv} />

        {/* Bottom CTA */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="text-xs text-slate-600">
            Ready to apply? Return to <strong>CV Studio</strong> to make any
            final inline edits, export your 1-page PDF, or mark the job as{" "}
            <strong>Applied</strong>.
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shrink-0"
          >
            <FileDown className="h-3.5 w-3.5" />
            Open CV Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
