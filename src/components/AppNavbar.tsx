"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Wand2,
  BarChart3,
  Briefcase,
  Database,
} from "lucide-react";
import { useStudio } from "./StudioProvider";

export function AppNavbar() {
  const pathname = usePathname();
  const { providerInfo, appCounts, result } = useStudio();

  const navItems = [
    {
      href: "/",
      label: "CV Studio",
      icon: Wand2,
      active: pathname === "/",
      accent: "text-indigo-600",
    },
    {
      href: "/match",
      label: "ATS Match",
      icon: BarChart3,
      active: pathname === "/match",
      accent: "text-indigo-600",
      badge: `${result.match_summary.match_score}%`,
      badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
    },
    {
      href: "/applications",
      label: "Applied Jobs",
      icon: Briefcase,
      active: pathname.startsWith("/applications"),
      accent: "text-emerald-600",
      badge: String(appCounts.total),
      badgeClass: pathname.startsWith("/applications")
        ? "bg-indigo-600 text-white"
        : "bg-slate-900 text-white",
    },
    {
      href: "/profile",
      label: "Master Profile",
      icon: Database,
      active: pathname === "/profile",
      accent: "text-sky-600",
    },
  ];

  return (
    <header className="sticky top-0 z-40 flex h-15 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 lg:px-6 backdrop-blur-xs">
      <div className="flex items-center gap-4 lg:gap-6 min-w-0">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-slate-900 text-white shadow-sm group-hover:scale-[1.02] transition-transform">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-bold tracking-tight text-slate-900">
              CV Tailor Studio
            </div>
            <div className="text-[11px] text-slate-500">
              ATS Resume Builder & Tracker
            </div>
          </div>
        </Link>

        {/* Multi-Page Navigation */}
        <nav className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  item.active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${item.accent}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${item.badgeClass}`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Live AI Provider Status */}
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold border ${
            providerInfo.hasApiKey
              ? "bg-emerald-50/80 text-emerald-800 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
          title={
            providerInfo.hasApiKey
              ? `Connected to ${providerInfo.provider} (${providerInfo.model})`
              : "Running local grounded engine. Add GEMINI_API_KEY in .env.local to enable LLM rewriting."
          }
        >
          <span
            className={`h-2 w-2 rounded-full ${
              providerInfo.hasApiKey
                ? "bg-emerald-500 animate-pulse"
                : "bg-slate-400"
            }`}
          />
          {providerInfo.hasApiKey
            ? `${providerInfo.provider.toUpperCase()} · ${providerInfo.model}`
            : "Grounded Local"}
        </span>
      </div>
    </header>
  );
}
