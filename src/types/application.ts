import { z } from "zod";
import { TailoredCVSchema } from "./cv";

export const APPLICATION_STATUSES = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
] as const;

export const ApplicationStatusSchema = z.enum(APPLICATION_STATUSES);
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;

export const CreateApplicationInputSchema = z.object({
  job_title: z.string().trim().min(1, "Job Title is required.").max(200),
  company_name: z.string().trim().min(1, "Company Name is required.").max(160),
  job_url: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .default("")
    .refine(
      (val) =>
        val === "" ||
        /^https?:\/\/.+/i.test(val),
      "Job Posting URL must start with http:// or https://"
    ),
  job_description: z
    .string()
    .trim()
    .min(10, "Job Description is required.")
    .max(50000),
  tailored_cv: TailoredCVSchema,
  status: ApplicationStatusSchema.optional().default("Applied"),
});

export type CreateApplicationInput = z.infer<typeof CreateApplicationInputSchema>;

export const UpdateApplicationSchema = z.object({
  status: ApplicationStatusSchema.optional(),
  job_title: z.string().trim().min(1).max(200).optional(),
  company_name: z.string().trim().min(1).max(160).optional(),
  job_url: z
    .string()
    .trim()
    .max(2000)
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Job Posting URL must start with http:// or https://"
    )
    .optional(),
});

export interface ApplicationRecord {
  id: number;
  job_title: string;
  company_name: string;
  job_url: string;
  job_description: string;
  tailored_cv_json: string;
  pdf_path: string;
  status: ApplicationStatus;
  applied_at: string;
}

export interface ApplicationSummaryCounts {
  total: number;
  Applied: number;
  Interview: number;
  Offer: number;
  Rejected: number;
}
