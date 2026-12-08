import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { z } from "zod";
import {
  JDAnalysisSchema,
  MatchSummarySchema,
  TailoredCVSchema,
  type CvLanguage,
  type MasterProfile,
  type RoleFocus,
  type TailorResponse,
} from "@/types/cv";
import { enforceAndAuditGrounding } from "./grounding-guard";
import { tailorCVLocally } from "./tailor-local";
import { getCvLabels, getLanguageMeta } from "./i18n";

const LLMPayloadSchema = z.object({
  jd_analysis: JDAnalysisSchema,
  tailored_cv: TailoredCVSchema,
  match_summary: MatchSummarySchema,
});

function buildAntiHallucinationSystemPrompt(
  language: CvLanguage,
  roleFocus: RoleFocus
): string {
  const langMeta = getLanguageMeta(language);
  const labels = getCvLabels(language);

  return `You are an executive ATS Resume Strategist & Technical Editor.
Your job is to tailor a candidate's single-page A4 CV to a specific Job Description using ONLY factual data from the provided master_profile.json.

CRITICAL ANTI-HALLUCINATION & AUTHENTICITY RULES (NEVER VIOLATE):
1. ZERO FABRICATION: Every company, school, degree, date, project name, technology, framework, certification, and quantitative metric MUST exist explicitly in master_profile.json.
2. HONEST GAPS: If the Job Description asks for a skill not present in master_profile.json (e.g. Rust, GraphQL, Kafka, Java), DO NOT add it to the CV. Instead, list it transparently in match_summary.missing_keywords_honest_gaps.
3. NO EXAGGERATION: Never inflate numbers (keep "70%", "90%+", "C1", "B1.1", "basics", "learning" accurate to master_profile.json).
4. EXPERIENCE FILTERING: Include only technical, engineering, and academic experience. Prioritize projects and bullets most relevant to the target JD.
5. STRICT SINGLE-PAGE A4 & ATS RULES:
   - Use these exact ATS-standard section titles for ${langMeta.promptName}: projects_section_title="${labels.projects}", skills_section_title="${labels.skills}".
   - For each project's "technologies" string, list the 5–6 most JD-relevant technologies from that project in master_profile.json FIRST.
   - Start every experience and project bullet with a strong action verb in ${langMeta.promptName}.
   - Summary: 3–4 concise lines (~55–70 words max) echoing exact JD role title and verified core stack.
   - Experience: 4–5 crisp, high-impact bullets (each 1–2 lines, ~18–26 words).
   - Projects: Exactly 4 most relevant projects, each with 1 crisp bullet (~20–30 words).
   - Technical Skills: 5 concise categorized lines, prioritizing JD-matched verified skills first.
   - Qualities (4 items), Languages (exact from master_profile localized to ${langMeta.promptName}), Hobbies (3 items).
6. 3-STEP TAILORING PIPELINE:
   - Step 1: Extract hard skills, soft skills, and core responsibilities from the JD into jd_analysis.
   - Step 2: Score and rank all projects in master_profile.json (explain inclusion/omission in match_summary.project_decisions).
   - Step 3: Rewrite selected bullets using strong action verbs and exact ATS terminology from the JD ONLY where factually true for the candidate's real work. Record original vs tailored in match_summary.bullet_changes.
7. OUTPUT LANGUAGE: Write ALL CV content (headline, summary, experience bullets, project subtitles & bullets, skill categories, qualities, hobbies) naturally and idiomatically in ${langMeta.promptName}. Keep proper nouns (company names, project names, school names) and standard technology names (Python, Docker, FastAPI, GitLab CI, etc.) unchanged.
8. ROLE FOCUS PREFERENCE: ${
    roleFocus === "auto"
      ? "Auto-detect the best role focus from the JD."
      : `Target role focus requested by user: ${roleFocus.toUpperCase()}.`
  }

Return ONLY a valid JSON object matching the exact requested schema — no markdown fences, no commentary outside JSON.`;
}

function buildUserPrompt(jdText: string, profile: MasterProfile): string {
  return `### MASTER PROFILE (SINGLE SOURCE OF TRUTH)
${JSON.stringify(profile, null, 2)}

### TARGET JOB DESCRIPTION
${jdText}

### REQUIRED JSON OUTPUT STRUCTURE
Return a single JSON object with keys: "jd_analysis", "tailored_cv", and "match_summary":
{
  "jd_analysis": {
    "detected_role_focus": "backend" | "fullstack" | "frontend" | "devops" | "ai",
    "target_title": "Concise CV headline tailored to the role (e.g. DevOps & DevSecOps Engineer – Alternance Sept. 2026)",
    "hard_skills": ["..."],
    "soft_skills": ["..."],
    "core_responsibilities": ["..."]
  },
  "tailored_cv": {
    "language": "en" | "fr" | "de" | "es" | "it" | "pt" | "nl",
    "density": "standard",
    "header": {
      "full_name": "Muhammad Abdul Moiz",
      "headline": "...",
      "location": "Paris, France",
      "phone": "07 59 24 79 11",
      "email": "amoiz0468@gmail.com",
      "linkedin_display": "linkedin.com/in/moizghauri",
      "github_display": "github.com/amoiz0468"
    },
    "summary": "...",
    "education": [
      { "degree": "...", "institution": "...", "location": "...", "dates": "..." }
    ],
    "experience": [
      {
        "id": "exp-brackets",
        "role": "Associate Software Engineer",
        "company": "Brackets Private Limited",
        "location": "International",
        "dates": "July 2024 – Aug 2025",
        "bullets": ["...", "...", "...", "..."]
      }
    ],
    "projects_section_title": "PROJECTS",
    "projects": [
      {
        "id": "proj-vif",
        "name": "VIF",
        "subtitle": "...",
        "technologies": "FastAPI, Docker, PostgreSQL, GitLab CI, AWS",
        "dates": "Jan 2026 – Present",
        "bullets": ["..."]
      }
    ],
    "skills_section_title": "TECHNICAL SKILLS",
    "skills": [
      { "category": "...", "items": "Comma-separated verified skills only" }
    ],
    "qualities": ["...", "...", "...", "..."],
    "languages_spoken": ["..."],
    "hobbies": ["...", "...", "..."]
  },
  "match_summary": {
    "match_score": 85,
    "matched_keywords": ["..."],
    "missing_keywords_honest_gaps": ["..."],
    "project_decisions": [
      { "project_name": "...", "included": true, "relevance_score": 92, "reason": "..." }
    ],
    "bullet_changes": [
      { "section": "...", "original": "...", "tailored": "...", "highlighted_keywords": ["..."] }
    ],
    "strategy_notes": ["..."]
  }
}`;
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export function getActiveProviderInfo(): {
  provider: "gemini" | "openai" | "local-grounded";
  model: string;
  hasApiKey: boolean;
} {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0) {
    return {
      provider: "gemini",
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      hasApiKey: true,
    };
  }
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0) {
    return {
      provider: "openai",
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      hasApiKey: true,
    };
  }
  return {
    provider: "local-grounded",
    model: "deterministic-keyword-matcher-v1",
    hasApiKey: false,
  };
}

export async function tailorCVWithPipeline(options: {
  jdText: string;
  profile: MasterProfile;
  roleFocus: RoleFocus;
  language: CvLanguage;
  forceLocal?: boolean;
}): Promise<TailorResponse> {
  const { jdText, profile, roleFocus, language, forceLocal } = options;

  if (forceLocal) {
    return tailorCVLocally(jdText, profile, roleFocus, language);
  }

  const providerInfo = getActiveProviderInfo();
  if (!providerInfo.hasApiKey) {
    return tailorCVLocally(jdText, profile, roleFocus, language);
  }

  const systemPrompt = buildAntiHallucinationSystemPrompt(language, roleFocus);
  const userPrompt = buildUserPrompt(jdText, profile);

  try {
    let rawJsonText = "";

    if (providerInfo.provider === "gemini") {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: providerInfo.model,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });
      rawJsonText = response.text ?? "";
    } else if (providerInfo.provider === "openai") {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const completion = await client.chat.completions.create({
        model: providerInfo.model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
      rawJsonText = completion.choices[0]?.message?.content ?? "";
    }

    const parsed = LLMPayloadSchema.parse(extractJsonObject(rawJsonText));
    parsed.tailored_cv.language = language;
    parsed.tailored_cv.footer_style = parsed.tailored_cv.footer_style ?? "ats-linear";
    parsed.tailored_cv.highlight_terms =
      parsed.tailored_cv.highlight_terms && parsed.tailored_cv.highlight_terms.length > 0
        ? parsed.tailored_cv.highlight_terms
        : parsed.match_summary.matched_keywords;

    const { sanitizedCV, report } = enforceAndAuditGrounding(
      parsed.tailored_cv,
      profile
    );

    return {
      provider: providerInfo.provider,
      model: providerInfo.model,
      jd_analysis: parsed.jd_analysis,
      tailored_cv: sanitizedCV,
      match_summary: parsed.match_summary,
      grounding: report,
    };
  } catch (err) {
    // Graceful fallback with diagnostic strategy note so the user is never blocked
    const fallback = tailorCVLocally(jdText, profile, roleFocus, language);
    const errMsg = err instanceof Error ? err.message : String(err);
    fallback.match_summary.strategy_notes.unshift(
      `LLM provider (${providerInfo.provider}) encountered an error and fell back to Local Grounded Engine: ${errMsg}`
    );
    return fallback;
  }
}
