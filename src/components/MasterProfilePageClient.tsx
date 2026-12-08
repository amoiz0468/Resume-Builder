"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Database,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Code2,
  FileJson,
  Mail,
  Phone,
  MapPin,
  Wand2,
} from "lucide-react";
import type { MasterProfile } from "@/types/cv";

export function MasterProfilePageClient({
  profile,
}: {
  profile: MasterProfile;
}) {
  const [tab, setTab] = useState<"overview" | "json">("overview");
  const totalSkills = Object.values(profile.skills).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  return (
    <main className="flex-1 bg-[#f6f8fb] px-4 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Master Profile — Single Source of Truth
              </h1>
              <p className="text-xs text-slate-500">
                data/master_profile.json · Consolidated from{" "}
                {profile.source_documents.length} source CVs ·{" "}
                {profile.projects.length} projects · {totalSkills} verified skills
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setTab("overview")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  tab === "overview"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setTab("json")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  tab === "json"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileJson className="h-3.5 w-3.5" />
                Raw JSON
              </button>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs"
            >
              <Wand2 className="h-3.5 w-3.5" />
              CV Studio
            </Link>
          </div>
        </div>

        {/* Zero-Hallucination Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-xs text-emerald-950 flex items-start gap-3">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Strict Zero-Hallucination Guarantee:</strong> Every CV
            tailored by Gemini or the local engine is deterministically audited
            against this profile. No unverified employer, degree, date, project,
            metric, or skill can pass the grounding guardrail.
          </div>
        </div>

        {tab === "overview" ? (
          <div className="space-y-6 text-xs">
            {/* Identity & Education */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                <div className="text-base font-bold text-slate-900">
                  {profile.personal.full_name}
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {profile.personal.availability}
                </p>
                <div className="space-y-1.5 pt-1 text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {profile.personal.location} ({profile.personal.mobility})
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {profile.personal.email}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {profile.personal.phone}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
                <h2 className="font-bold text-slate-800 flex items-center gap-1.5 text-sm">
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  Education
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {profile.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5"
                    >
                      <div className="font-bold text-slate-900">
                        {edu.degree}
                      </div>
                      <div className="text-slate-600 mt-1">
                        {edu.institution} · {edu.location}
                      </div>
                      <div className="text-[11px] font-semibold text-indigo-700 mt-1">
                        {edu.dates}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Verified Professional Experience */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                Verified Professional Experience
              </h2>
              {profile.experience.map((exp) => (
                <div key={exp.id} className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">
                        {exp.role}
                      </span>{" "}
                      <span className="text-slate-500">· {exp.company}</span>
                    </div>
                    <span className="text-xs font-semibold text-indigo-700">
                      {exp.dates}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {exp.bullets.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 space-y-1.5"
                      >
                        <p className="text-slate-700 leading-relaxed">
                          {b.text}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {b.domains.map((d) => (
                            <span
                              key={d}
                              className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Verified Projects */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <FolderGit2 className="h-4 w-4 text-indigo-600" />
                Verified Projects ({profile.projects.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {profile.projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {p.name}
                      </span>
                      {p.dates && (
                        <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {p.dates}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {p.bullets[0]?.text}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {p.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-medium text-slate-700 ring-1 ring-slate-200/80"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Full Skill Inventory */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Code2 className="h-4 w-4 text-indigo-600" />
                Verified Skill Inventory ({totalSkills})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(profile.skills).map(([group, items]) => (
                  <div
                    key={group}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                      {group.replace(/_/g, " ")}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <pre className="overflow-auto rounded-2xl bg-slate-950 p-5 text-xs leading-relaxed text-slate-100 shadow-sm">
            {JSON.stringify(profile, null, 2)}
          </pre>
        )}
      </div>
    </main>
  );
}
