"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type {
  CvLanguage,
  RoleFocus,
  TailoredCV,
  TailorResponse,
} from "@/types/cv";
import type {
  ApplicationRecord,
  ApplicationSummaryCounts,
} from "@/types/application";

interface ProviderInfo {
  provider: "gemini" | "openai" | "local-grounded";
  model: string;
  hasApiKey: boolean;
}

interface StudioContextValue {
  providerInfo: ProviderInfo;
  appCounts: ApplicationSummaryCounts;
  refreshAppCounts: () => Promise<void>;
  setAppCounts: React.Dispatch<React.SetStateAction<ApplicationSummaryCounts>>;

  // Shared active tailoring session (persists smoothly across / and /match)
  jobTitle: string;
  setJobTitle: React.Dispatch<React.SetStateAction<string>>;
  companyName: string;
  setCompanyName: React.Dispatch<React.SetStateAction<string>>;
  jobUrl: string;
  setJobUrl: React.Dispatch<React.SetStateAction<string>>;
  jdText: string;
  setJdText: React.Dispatch<React.SetStateAction<string>>;
  roleFocus: RoleFocus;
  setRoleFocus: React.Dispatch<React.SetStateAction<RoleFocus>>;
  language: CvLanguage;
  setLanguage: React.Dispatch<React.SetStateAction<CvLanguage>>;
  result: TailorResponse;
  setResult: React.Dispatch<React.SetStateAction<TailorResponse>>;
  editableCv: TailoredCV;
  setEditableCv: React.Dispatch<React.SetStateAction<TailoredCV>>;
  justSavedAppId: number | null;
  setJustSavedAppId: React.Dispatch<React.SetStateAction<number | null>>;

  loadApplicationIntoStudio: (app: ApplicationRecord, cv: TailoredCV) => void;
  resetForNewApplication: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({
  children,
  initialProviderInfo,
  initialResult,
  initialJdText,
  initialCounts,
}: {
  children: React.ReactNode;
  initialProviderInfo: ProviderInfo;
  initialResult: TailorResponse;
  initialJdText: string;
  initialCounts: ApplicationSummaryCounts;
}) {
  const [appCounts, setAppCounts] =
    useState<ApplicationSummaryCounts>(initialCounts);
  const [jobTitle, setJobTitle] = useState<string>(
    initialResult.jd_analysis.target_title ?? ""
  );
  const [companyName, setCompanyName] = useState<string>("");
  const [jobUrl, setJobUrl] = useState<string>("");
  const [jdText, setJdText] = useState<string>(initialJdText);
  const [roleFocus, setRoleFocus] = useState<RoleFocus>("auto");
  const [language, setLanguage] = useState<CvLanguage>("en");
  const [result, setResult] = useState<TailorResponse>(initialResult);
  const [editableCv, setEditableCv] = useState<TailoredCV>(
    initialResult.tailored_cv
  );
  const [justSavedAppId, setJustSavedAppId] = useState<number | null>(null);

  const refreshAppCounts = useCallback(async () => {
    try {
      const res = await fetch("/api/applications");
      if (!res.ok) return;
      const data = await res.json();
      if (data.counts) {
        setAppCounts(data.counts as ApplicationSummaryCounts);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  useEffect(() => {
    setAppCounts(initialCounts);
  }, [initialCounts]);

  const loadApplicationIntoStudio = useCallback(
    (app: ApplicationRecord, cv: TailoredCV) => {
      setJobTitle(app.job_title);
      setCompanyName(app.company_name);
      setJobUrl(app.job_url);
      setJdText(app.job_description);
      setLanguage(cv.language);
      setEditableCv(cv);
      setJustSavedAppId(app.id);
    },
    []
  );

  const resetForNewApplication = useCallback(() => {
    setCompanyName("");
    setJobTitle("");
    setJobUrl("");
    setJustSavedAppId(null);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        providerInfo: initialProviderInfo,
        appCounts,
        refreshAppCounts,
        setAppCounts,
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
        loadApplicationIntoStudio,
        resetForNewApplication,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside StudioProvider");
  }
  return ctx;
}
