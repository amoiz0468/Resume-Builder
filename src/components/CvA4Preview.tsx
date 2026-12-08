"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  Minimize2,
  Maximize2,
  PencilLine,
  Columns3,
  AlignLeft,
} from "lucide-react";
import type { TailoredCV } from "@/types/cv";
import { getCvLabels } from "@/lib/i18n";
import { EditableText } from "./EditableText";

// Exact 96 DPI A4 dimensions: 210mm x 297mm
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

interface CvA4PreviewProps {
  cv: TailoredCV;
  onChange: (next: TailoredCV) => void;
}

export function CvA4Preview({ cv, onChange }: CvA4PreviewProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [contentHeight, setContentHeight] = useState<number>(1020);
  const [zoom, setZoom] = useState<number>(0.84);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const update = () => setContentHeight(el.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cv]);

  const fillPct = Math.round((contentHeight / A4_HEIGHT_PX) * 100);
  const isOverflowing = contentHeight > A4_HEIGHT_PX + 6;
  const isCompact = cv.density === "compact";
  const isThreeCol = cv.footer_style === "three-column";
  const highlights = cv.highlight_terms ?? [];
  const labels = getCvLabels(cv.language);

  const updateHeader = (field: keyof TailoredCV["header"], val: string) => {
    onChange({ ...cv, header: { ...cv.header, [field]: val } });
  };

  const updateExpBullet = (expIdx: number, bulletIdx: number, val: string) => {
    const nextExp = cv.experience.map((exp, i) =>
      i !== expIdx
        ? exp
        : {
            ...exp,
            bullets: exp.bullets.map((b, j) => (j === bulletIdx ? val : b)),
          }
    );
    onChange({ ...cv, experience: nextExp });
  };

  const addExpBullet = (expIdx: number) => {
    const nextExp = cv.experience.map((exp, i) =>
      i !== expIdx
        ? exp
        : {
            ...exp,
            bullets: [
              ...exp.bullets,
              "Describe a verified technical achievement from your master profile.",
            ],
          }
    );
    onChange({ ...cv, experience: nextExp });
  };

  const removeExpBullet = (expIdx: number, bulletIdx: number) => {
    const nextExp = cv.experience.map((exp, i) =>
      i !== expIdx
        ? exp
        : {
            ...exp,
            bullets:
              exp.bullets.length > 1
                ? exp.bullets.filter((_, j) => j !== bulletIdx)
                : exp.bullets,
          }
    );
    onChange({ ...cv, experience: nextExp });
  };

  const updateProject = (
    projIdx: number,
    patch: Partial<TailoredCV["projects"][number]>
  ) => {
    const nextProjects = cv.projects.map((p, i) =>
      i === projIdx ? { ...p, ...patch } : p
    );
    onChange({ ...cv, projects: nextProjects });
  };

  const updateProjectBullet = (
    projIdx: number,
    bulletIdx: number,
    val: string
  ) => {
    const nextProjects = cv.projects.map((p, i) =>
      i !== projIdx
        ? p
        : {
            ...p,
            bullets: p.bullets.map((b, j) => (j === bulletIdx ? val : b)),
          }
    );
    onChange({ ...cv, projects: nextProjects });
  };

  const updateSkill = (idx: number, field: "category" | "items", val: string) => {
    const nextSkills = cv.skills.map((s, i) =>
      i === idx ? { ...s, [field]: val } : s
    );
    onChange({ ...cv, skills: nextSkills });
  };

  const toggleDensity = () => {
    onChange({
      ...cv,
      density: cv.density === "compact" ? "standard" : "compact",
    });
  };

  const toggleFooterStyle = () => {
    onChange({
      ...cv,
      footer_style: isThreeCol ? "ats-linear" : "three-column",
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Polished Studio Canvas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-4 py-2.5 backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-100">
            <PencilLine className="h-3 w-3" />
            Click any line to edit
          </span>

          {isOverflowing ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Tall ({fillPct}%) · PDF auto-scales to 1 page
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>1 A4 Page</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-700/90">
                <span className="h-1.5 w-10 overflow-hidden rounded-full bg-emerald-200/80">
                  <span
                    className="block h-full rounded-full bg-emerald-600"
                    style={{ width: `${Math.min(100, fillPct)}%` }}
                  />
                </span>
                {fillPct}%
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Segmented Footer Style Toggle */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => isThreeCol && toggleFooterStyle()}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-all ${
                !isThreeCol
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="100% single-column linear reading order for ATS"
            >
              <AlignLeft className="h-3 w-3 text-emerald-600" />
              ATS Linear
            </button>
            <button
              type="button"
              onClick={() => !isThreeCol && toggleFooterStyle()}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-all ${
                isThreeCol
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Classic 3-column bottom footer"
            >
              <Columns3 className="h-3 w-3" />
              3-Col
            </button>
          </div>

          <button
            type="button"
            onClick={toggleDensity}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            title="Toggle typography density"
          >
            {isCompact ? (
              <>
                <Maximize2 className="h-3 w-3 text-indigo-600" /> Compact
              </>
            ) : (
              <>
                <Minimize2 className="h-3 w-3 text-slate-500" /> Standard
              </>
            )}
          </button>

          <div className="flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.max(0.55, Number((z - 0.08).toFixed(2))))
              }
              className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(0.84)}
              className="min-w-[42px] text-center text-[11px] font-semibold text-slate-700 hover:text-indigo-600"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => Math.min(1.1, Number((z + 0.08).toFixed(2))))
              }
              className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Architectural Dot-Grid A4 Canvas */}
      <div className="studio-canvas-grid flex-1 overflow-auto p-6 lg:p-8">
        <div
          className="mx-auto transition-all duration-150 origin-top"
          style={{
            width: `${A4_WIDTH_PX * zoom}px`,
            minHeight: `${A4_HEIGHT_PX * zoom}px`,
          }}
        >
          <div
            id="cv-a4-sheet"
            ref={contentRef}
            className="cv-paper cv-paper-shadow relative origin-top-left rounded-[2px]"
            style={{
              width: `${A4_WIDTH_PX}px`,
              minHeight: `${A4_HEIGHT_PX}px`,
              transform: `scale(${zoom})`,
              padding: isCompact ? "24px 34px" : "32px 42px",
              fontSize: isCompact ? "11.8px" : "12.6px",
              lineHeight: isCompact ? "1.30" : "1.36",
            }}
          >
            {/* Visual A4 single-page cut line if overflowing */}
            {isOverflowing && (
              <div
                className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-amber-500/80"
                style={{ top: `${A4_HEIGHT_PX}px` }}
              >
                <span className="absolute right-2 -top-5 rounded bg-amber-500 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-white">
                  A4 Page 1 Boundary
                </span>
              </div>
            )}

            {/* Header */}
            <header className="text-center mb-3">
              <h1
                className="font-bold uppercase tracking-wider text-slate-950 leading-tight"
                style={{
                  fontSize: isCompact ? "23px" : "25.5px",
                  letterSpacing: "0.07em",
                }}
              >
                {cv.header.full_name}
              </h1>
              <div
                className="font-bold text-slate-900 mt-1 leading-snug"
                style={{ fontSize: isCompact ? "13px" : "13.8px" }}
              >
                <EditableText
                  value={cv.header.headline}
                  onChange={(v) => updateHeader("headline", v)}
                  ariaLabel="CV Headline"
                />
              </div>
              <div className="text-slate-700 text-[12px] mt-0.5">
                <EditableText
                  value={cv.header.location}
                  onChange={(v) => updateHeader("location", v)}
                  ariaLabel="Location"
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-2 text-[11.8px] text-slate-800 mt-0.5">
                <span>{cv.header.phone}</span>
                <span className="text-slate-400">|</span>
                <span>{cv.header.email}</span>
                <span className="text-slate-400">|</span>
                <span>{cv.header.linkedin_display}</span>
                <span className="text-slate-400">|</span>
                <span>{cv.header.github_display}</span>
              </div>
            </header>

            {/* Summary */}
            <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
              <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                {labels.summary}
              </h2>
              <p className="mt-1.5 text-left text-slate-900">
                <EditableText
                  as="span"
                  multiline
                  value={cv.summary}
                  highlightTerms={highlights}
                  onChange={(v) => onChange({ ...cv, summary: v })}
                  ariaLabel="Professional Summary"
                />
              </p>
            </section>

            {/* Education */}
            <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
              <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                {labels.education}
              </h2>
              <div className="mt-1.5 space-y-1.5">
                {cv.education.map((edu, idx) => (
                  <div key={idx}>
                    <div className="flex items-baseline justify-between font-bold text-slate-950">
                      <span>{edu.degree}</span>
                      <span>{edu.dates}</span>
                    </div>
                    <div className="flex items-baseline justify-between italic text-slate-700">
                      <span>{edu.institution}</span>
                      <span>{edu.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Experience */}
            <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
              <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                {labels.experience}
              </h2>
              <div className="mt-1.5 space-y-2">
                {cv.experience.map((exp, expIdx) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between font-bold text-slate-950">
                      <EditableText
                        value={exp.role}
                        onChange={(v) => {
                          const next = cv.experience.map((e, i) =>
                            i === expIdx ? { ...e, role: v } : e
                          );
                          onChange({ ...cv, experience: next });
                        }}
                      />
                      <span>{exp.dates}</span>
                    </div>
                    <div className="flex items-baseline justify-between italic text-slate-700 mb-1">
                      <span>{exp.company}</span>
                      <span>{exp.location}</span>
                    </div>
                    <ul className="space-y-1 pl-4">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="group relative list-disc text-left pr-5"
                        >
                          <EditableText
                            multiline
                            value={bullet}
                            highlightTerms={highlights}
                            onChange={(v) => updateExpBullet(expIdx, bIdx, v)}
                            ariaLabel={`Experience bullet ${bIdx + 1}`}
                          />
                          {exp.bullets.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeExpBullet(expIdx, bIdx)}
                              className="no-print absolute right-0 top-0.5 hidden rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600 group-hover:inline-flex"
                              title="Remove bullet"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                    {exp.bullets.length < 6 && (
                      <button
                        type="button"
                        onClick={() => addExpBullet(expIdx)}
                        className="mt-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-sans text-[10px] font-medium text-indigo-600 opacity-50 hover:bg-indigo-50 hover:opacity-100"
                      >
                        <Plus className="h-3 w-3" /> Add bullet
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Projects */}
            <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
              <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                <EditableText
                  value={cv.projects_section_title}
                  onChange={(v) =>
                    onChange({ ...cv, projects_section_title: v })
                  }
                />
              </h2>
              <div
                className={isCompact ? "mt-1.5 space-y-1.5" : "mt-1.5 space-y-2"}
              >
                {cv.projects.map((proj, pIdx) => (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-950">
                          {proj.name} –{" "}
                          <EditableText
                            value={proj.subtitle}
                            onChange={(v) => updateProject(pIdx, { subtitle: v })}
                          />
                        </span>
                        <span className="mx-1 text-slate-500">|</span>
                        <span className="font-bold italic text-slate-800">
                          <EditableText
                            value={proj.technologies}
                            onChange={(v) =>
                              updateProject(pIdx, { technologies: v })
                            }
                          />
                        </span>
                      </div>
                      {proj.dates && (
                        <span className="shrink-0 italic text-slate-700 text-[11.6px]">
                          {proj.dates}
                        </span>
                      )}
                    </div>
                    <ul className="mt-0.5 space-y-0.5 pl-4">
                      {proj.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="list-disc text-left">
                          <EditableText
                            multiline
                            value={bullet}
                            highlightTerms={highlights}
                            onChange={(v) => updateProjectBullet(pIdx, bIdx, v)}
                            ariaLabel={`${proj.name} bullet ${bIdx + 1}`}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Technical Skills */}
            <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
              <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                <EditableText
                  value={cv.skills_section_title}
                  onChange={(v) => onChange({ ...cv, skills_section_title: v })}
                />
              </h2>
              <ul className="mt-1.5 space-y-1 pl-4">
                {cv.skills.map((group, sIdx) => (
                  <li key={sIdx} className="list-disc text-left">
                    <span className="font-bold text-slate-950">
                      <EditableText
                        value={group.category}
                        onChange={(v) => updateSkill(sIdx, "category", v)}
                      />
                      :{" "}
                    </span>
                    <EditableText
                      value={group.items}
                      onChange={(v) => updateSkill(sIdx, "items", v)}
                    />
                  </li>
                ))}
              </ul>
            </section>

            {/* Footer: ATS Linear Single-Column OR Classic 3-Column */}
            {isThreeCol ? (
              <section
                className={`grid grid-cols-3 gap-5 ${isCompact ? "mt-2.5" : "mt-3.5"}`}
              >
                <div>
                  <h2 className="border-b border-slate-950 pb-0.5 text-[12px] font-bold uppercase tracking-wide text-slate-950">
                    {labels.qualities}
                  </h2>
                  <ul className="mt-1 space-y-0.5 text-[11.6px]">
                    {cv.qualities.map((q, idx) => (
                      <li key={idx}>
                        •{" "}
                        <EditableText
                          value={q}
                          onChange={(v) =>
                            onChange({
                              ...cv,
                              qualities: cv.qualities.map((item, i) =>
                                i === idx ? v : item
                              ),
                            })
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="border-b border-slate-950 pb-0.5 text-[12px] font-bold uppercase tracking-wide text-slate-950">
                    {labels.languages}
                  </h2>
                  <ul className="mt-1 space-y-0.5 text-[11.6px]">
                    {cv.languages_spoken.map((lang, idx) => (
                      <li key={idx}>{lang}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="border-b border-slate-950 pb-0.5 text-[12px] font-bold uppercase tracking-wide text-slate-950">
                    {labels.hobbies}
                  </h2>
                  <ul className="mt-1 space-y-0.5 text-[11.6px]">
                    {cv.hobbies.map((hobby, idx) => (
                      <li key={idx}>
                        <EditableText
                          value={hobby}
                          onChange={(v) =>
                            onChange({
                              ...cv,
                              hobbies: cv.hobbies.map((item, i) =>
                                i === idx ? v : item
                              ),
                            })
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : (
              <section className={isCompact ? "mt-2.5" : "mt-3.5"}>
                <h2 className="border-b border-slate-950 pb-0.5 text-[13px] font-bold uppercase tracking-wide text-slate-950">
                  {labels.additional}
                </h2>
                <ul className="mt-1.5 space-y-1 pl-4 text-left">
                  <li className="list-disc">
                    <span className="font-bold text-slate-950">
                      {labels.languagesLabel}:{" "}
                    </span>
                    {cv.languages_spoken.join("  |  ")}
                  </li>
                  <li className="list-disc">
                    <span className="font-bold text-slate-950">
                      {labels.strengthsLabel}:{" "}
                    </span>
                    {cv.qualities.join("  •  ")}
                  </li>
                  <li className="list-disc">
                    <span className="font-bold text-slate-950">
                      {labels.hobbiesLabel}:{" "}
                    </span>
                    {cv.hobbies.join("  •  ")}
                  </li>
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
