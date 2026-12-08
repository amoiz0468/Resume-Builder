"use client";

import React from "react";
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Sparkles,
  FolderKanban,
  ArrowRight,
  Info,
  BadgeCheck,
} from "lucide-react";
import type { TailoredCV, TailorResponse } from "@/types/cv";
import { runAtsReadinessAudit } from "@/lib/ats-audit";

interface MatchSummaryPanelProps {
  result: TailorResponse;
  currentCv: TailoredCV;
}

function ScoreRing({
  value,
  colorClass,
  trackClass = "text-slate-100",
}: {
  value: number;
  colorClass: string;
  trackClass?: string;
}) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

  return (
    <div className="relative flex h-14 w-14 items-center justify-center shrink-0">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          className={trackClass}
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${colorClass} transition-all duration-500`}
        />
      </svg>
      <span className="absolute text-xs font-bold text-slate-900">
        {value}%
      </span>
    </div>
  );
}

export function MatchSummaryPanel({
  result,
  currentCv,
}: MatchSummaryPanelProps) {
  const { match_summary, jd_analysis, grounding, provider, model } = result;
  const atsAudit = runAtsReadinessAudit(currentCv, match_summary, grounding);

  return (
    <div className="space-y-4 pb-6">
      {/* Executive Score Header Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
          <ScoreRing
            value={match_summary.match_score}
            colorClass="text-indigo-600"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500">
              JD Keyword Match
            </div>
            <div className="mt-0.5 inline-flex items-center rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
              {jd_analysis.detected_role_focus}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 truncate">
              {match_summary.matched_keywords.length} verified terms
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
          <ScoreRing
            value={grounding.score}
            colorClass={
              grounding.passed ? "text-emerald-600" : "text-amber-500"
            }
          />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500">
              Fact Grounding
            </div>
            <div
              className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold ${
                grounding.passed ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              {grounding.passed ? "0 Hallucinations" : "Auto-Sanitized"}
            </div>
            <div
              className="mt-0.5 truncate text-[10px] text-slate-400"
              title={`${provider} / ${model}`}
            >
              {provider}
            </div>
          </div>
        </div>
      </div>

      {/* Grounding Warnings (if any were stripped) */}
      {grounding.warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900">
          <div className="font-semibold flex items-center gap-1.5 mb-1">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            Grounding Guardrail Sanitized Unverified Items
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
            {grounding.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* ATS Readiness Checklist */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            ATS Readiness Scorecard
          </h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              atsAudit.score >= 85
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            {atsAudit.score}% Ready
          </span>
        </div>

        {/* Mini progress bar */}
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              atsAudit.score >= 85 ? "bg-emerald-500" : "bg-amber-500"
            }`}
            style={{ width: `${atsAudit.score}%` }}
          />
        </div>

        <div className="space-y-1.5">
          {atsAudit.checks.map((chk) => (
            <div
              key={chk.id}
              className="flex items-start gap-2.5 rounded-xl bg-slate-50/90 px-3 py-2 text-xs transition-colors hover:bg-slate-100/80"
            >
              {chk.passed ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              )}
              <div>
                <div className="font-semibold text-slate-800">{chk.label}</div>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  {chk.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keywords: Matched vs Honest Gaps */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3.5">
        <div>
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Verified JD Keywords ({match_summary.matched_keywords.length})
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {match_summary.matched_keywords.length > 0 ? (
              match_summary.matched_keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200/80"
                >
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">
                Paste a technical JD to highlight exact matches.
              </span>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5 text-slate-400" />
            Honest Gaps — Intentionally Omitted (
            {match_summary.missing_keywords_honest_gaps.length})
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            In the JD, absent from master_profile.json — never invented.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {match_summary.missing_keywords_honest_gaps.length > 0 ? (
              match_summary.missing_keywords_honest_gaps.map((gap) => (
                <span
                  key={gap}
                  className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200"
                >
                  {gap}
                </span>
              ))
            ) : (
              <span className="text-xs font-medium text-emerald-700">
                All recognized JD skills are backed by your profile.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Prioritized Projects */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-3">
          <FolderKanban className="h-4 w-4 text-indigo-600" />
          Project Ranking & Selection
        </h3>
        <div className="space-y-2">
          {match_summary.project_decisions.map((proj) => (
            <div
              key={proj.project_name}
              className={`rounded-xl border p-3 text-xs transition-all ${
                proj.included
                  ? "border-indigo-100 bg-indigo-50/35"
                  : "border-slate-100 bg-slate-50/70 opacity-70"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      proj.included ? "bg-indigo-600" : "bg-slate-300"
                    }`}
                  />
                  {proj.project_name}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    {proj.relevance_score}%
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      proj.included
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {proj.included ? "Included" : "Omitted"}
                  </span>
                </div>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className={`h-full rounded-full ${
                    proj.included ? "bg-indigo-500" : "bg-slate-400"
                  }`}
                  style={{ width: `${proj.relevance_score}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 leading-relaxed">
                {proj.reason}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Strategy Notes */}
      {match_summary.strategy_notes.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2.5">
            <Info className="h-4 w-4 text-slate-500" />
            Tailoring Rationale
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600">
            {match_summary.strategy_notes.map((note, i) => (
              <li key={i} className="flex items-start gap-2">
                <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-indigo-500" />
                <span className="leading-relaxed">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bullet Tailoring Highlights */}
      {match_summary.bullet_changes.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-3">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Selected & Tailored Bullets ({match_summary.bullet_changes.length})
          </h3>
          <div className="space-y-2.5">
            {match_summary.bullet_changes.map((chg, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50/90 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                  <span className="font-semibold text-slate-800">
                    {chg.section}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {chg.highlighted_keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-100"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {chg.tailored}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
