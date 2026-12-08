import { z } from "zod";

export const RoleFocusSchema = z.enum([
  "auto",
  "backend",
  "fullstack",
  "frontend",
  "devops",
  "ai",
]);
export type RoleFocus = z.infer<typeof RoleFocusSchema>;

export const CvLanguageSchema = z.enum([
  "en",
  "fr",
  "de",
  "es",
  "it",
  "pt",
  "nl",
]);
export type CvLanguage = z.infer<typeof CvLanguageSchema>;

export const DensityModeSchema = z.enum(["standard", "compact"]);
export type DensityMode = z.infer<typeof DensityModeSchema>;

export const FooterStyleSchema = z.enum(["ats-linear", "three-column"]);
export type FooterStyle = z.infer<typeof FooterStyleSchema>;

export const TailoredExperienceSchema = z.object({
  id: z.string(),
  role: z.string(),
  company: z.string(),
  location: z.string(),
  dates: z.string(),
  bullets: z.array(z.string()).min(1).max(6),
});

export const TailoredProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  subtitle: z.string(),
  technologies: z.string(),
  dates: z.string().optional().default(""),
  bullets: z.array(z.string()).min(1).max(2),
});

export const TailoredSkillGroupSchema = z.object({
  category: z.string(),
  items: z.string(),
});

export const TailoredEducationSchema = z.object({
  degree: z.string(),
  institution: z.string(),
  location: z.string(),
  dates: z.string(),
});

export const TailoredCVSchema = z.object({
  language: CvLanguageSchema.default("en"),
  density: DensityModeSchema.default("standard"),
  footer_style: FooterStyleSchema.optional().default("ats-linear"),
  highlight_terms: z.array(z.string()).optional().default([]),
  header: z.object({
    full_name: z.string(),
    headline: z.string(),
    location: z.string(),
    phone: z.string(),
    email: z.string(),
    linkedin_display: z.string(),
    github_display: z.string(),
  }),
  summary: z.string(),
  education: z.array(TailoredEducationSchema),
  experience: z.array(TailoredExperienceSchema),
  projects_section_title: z.string(),
  projects: z.array(TailoredProjectSchema).min(2).max(5),
  skills_section_title: z.string(),
  skills: z.array(TailoredSkillGroupSchema).min(3).max(6),
  qualities: z.array(z.string()).min(3).max(5),
  languages_spoken: z.array(z.string()).min(1).max(4),
  hobbies: z.array(z.string()).min(2).max(4),
});

export type TailoredCV = z.infer<typeof TailoredCVSchema>;

export const JDAnalysisSchema = z.object({
  detected_role_focus: z.enum(["backend", "fullstack", "frontend", "devops", "ai"]),
  target_title: z.string(),
  hard_skills: z.array(z.string()),
  soft_skills: z.array(z.string()),
  core_responsibilities: z.array(z.string()),
});
export type JDAnalysis = z.infer<typeof JDAnalysisSchema>;

export const ProjectDecisionSchema = z.object({
  project_name: z.string(),
  included: z.boolean(),
  relevance_score: z.number().min(0).max(100),
  reason: z.string(),
});

export const BulletChangeSchema = z.object({
  section: z.string(),
  original: z.string(),
  tailored: z.string(),
  highlighted_keywords: z.array(z.string()),
});

export const GroundingCheckSchema = z.object({
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  verified_entities: z.array(z.string()),
  warnings: z.array(z.string()),
  sanitized_fields: z.array(z.string()),
});
export type GroundingCheck = z.infer<typeof GroundingCheckSchema>;

export const MatchSummarySchema = z.object({
  match_score: z.number().min(0).max(100),
  matched_keywords: z.array(z.string()),
  missing_keywords_honest_gaps: z.array(z.string()),
  project_decisions: z.array(ProjectDecisionSchema),
  bullet_changes: z.array(BulletChangeSchema),
  strategy_notes: z.array(z.string()),
});
export type MatchSummary = z.infer<typeof MatchSummarySchema>;

export const TailorResponseSchema = z.object({
  provider: z.enum(["gemini", "openai", "local-grounded"]),
  model: z.string(),
  jd_analysis: JDAnalysisSchema,
  tailored_cv: TailoredCVSchema,
  match_summary: MatchSummarySchema,
  grounding: GroundingCheckSchema,
});
export type TailorResponse = z.infer<typeof TailorResponseSchema>;

export interface MasterBullet {
  id: string;
  domains: string[];
  tags: string[];
  text: string;
  metrics?: string[];
}

export interface MasterExperience {
  id: string;
  role: string;
  role_variants: string[];
  company: string;
  location: string;
  dates: string;
  technical: boolean;
  bullets: MasterBullet[];
}

export interface MasterProject {
  id: string;
  name: string;
  subtitle_variants: Record<string, string>;
  dates: string;
  role: string;
  domains: string[];
  technologies: string[];
  bullets: MasterBullet[];
}

export interface MasterProfile {
  schema_version: string;
  source_documents: string[];
  personal: {
    full_name: string;
    location: string;
    mobility: string;
    phone: string;
    email: string;
    linkedin: string;
    linkedin_display: string;
    github: string;
    github_display: string;
    availability: string;
  };
  summary_angles: Record<string, string>;
  education: Array<{
    id: string;
    degree: string;
    institution: string;
    location: string;
    dates: string;
  }>;
  experience: MasterExperience[];
  projects: MasterProject[];
  skills: Record<string, string[]>;
  qualities: Record<string, string[]>;
  languages_spoken: Record<string, string[]>;
  hobbies: Record<string, string[]>;
}
