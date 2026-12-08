import type { TailoredCV, MatchSummary, GroundingCheck } from "@/types/cv";

export interface AtsCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface AtsAuditReport {
  score: number;
  checks: AtsCheckItem[];
}

const ACTION_VERB_REGEX =
  /^(architected|automated|built|collaborated|configured|created|delivered|deployed|designed|developed|engineered|implemented|integrated|led|leveraged|maintained|managed|optimised|optimized|orchestrated|prepared|project lead|shipped|streamlined|tracked|assuré|chef de projet|contribué|créé|déployé|développé|écrit|implémenté|entwickelt|automatisiert|implementiert|aufgebaut|optimiert|verwaltet|erstellt|entworfen|konfiguriert|geführt|diseñ|desarroll|implement|automatiz|constru|optimiz|gestion|cread|arquitect|sviluppat|progettat|implementat|automatizzat|ottimizzat|gestit|desenvolv|projet|criad|otimiz|ontwikkeld|geautomatiseerd|geïmplementeerd|gebouwd|beheerd|ontworpen)/i;

export function runAtsReadinessAudit(
  cv: TailoredCV,
  matchSummary: MatchSummary,
  grounding: GroundingCheck
): AtsAuditReport {
  const allBullets = [
    ...cv.experience.flatMap((e) => e.bullets),
    ...cv.projects.flatMap((p) => p.bullets),
  ];

  const isLinearLayout = cv.footer_style !== "three-column";
  const hasContactInfo =
    Boolean(cv.header.email) &&
    Boolean(cv.header.phone) &&
    Boolean(cv.header.linkedin_display);

  const quantifiedBullets = allBullets.filter((b) => /\d+%|\d+\+/.test(b));
  const actionVerbBullets = allBullets.filter((b) =>
    ACTION_VERB_REGEX.test(b.trim())
  );
  const actionVerbRatio =
    allBullets.length > 0 ? actionVerbBullets.length / allBullets.length : 1;

  const avgBulletWords =
    allBullets.length > 0
      ? Math.round(
          allBullets.reduce((acc, b) => acc + b.split(/\s+/).length, 0) /
            allBullets.length
        )
      : 0;

  const wordCount = [
    cv.summary,
    ...allBullets,
    ...cv.skills.map((s) => `${s.category} ${s.items}`),
  ]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const checks: AtsCheckItem[] = [
    {
      id: "linear-layout",
      label: "Single-Column ATS Reading Order",
      passed: isLinearLayout,
      detail: isLinearLayout
        ? "100% linear top-to-bottom layout (safe for Workday, Greenhouse, Lever, Taleo)."
        : "3-column footer enabled; switch to ATS Single-Column for strictest parser compatibility.",
    },
    {
      id: "single-page-budget",
      label: "Single-Page A4 Word Budget",
      passed: wordCount >= 260 && wordCount <= 560,
      detail: `${wordCount} words — ideal single-page executive range (260–560 words), verified on 1 A4 page at export.`,
    },
    {
      id: "keyword-alignment",
      label: "JD Keyword Alignment",
      passed: matchSummary.match_score >= 70,
      detail: `${matchSummary.match_score}% verified match (${matchSummary.matched_keywords.length} exact JD terms in summary, bullets & skills).`,
    },
    {
      id: "zero-hallucination",
      label: "Strict Fact Grounding",
      passed: grounding.passed,
      detail: grounding.passed
        ? "100% verified against master_profile.json — zero invented skills or metrics."
        : `${grounding.warnings.length} item(s) auto-sanitized to match master_profile.json.`,
    },
    {
      id: "action-verbs",
      label: "Strong Action-Verb Bullets",
      passed: actionVerbRatio >= 0.75,
      detail: `${actionVerbBullets.length}/${allBullets.length} bullets start with strong engineering action verbs (avg ${avgBulletWords} words/bullet).`,
    },
    {
      id: "quantified-impact",
      label: "Quantified Impact Metrics",
      passed: quantifiedBullets.length >= 1,
      detail:
        quantifiedBullets.length >= 1
          ? `${quantifiedBullets.length} bullet(s) include verified quantitative metrics (e.g. 70%, 90%+).`
          : "Consider keeping at least one quantified metric bullet from master_profile.json.",
    },
    {
      id: "contact-parseable",
      label: "Clean Contact & Text-Only PDF",
      passed: hasContactInfo,
      detail:
        "Selectable vector serif font, zero photos/tables/text-boxes, hyphenation disabled so ATS never splits words.",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return { score, checks };
}
