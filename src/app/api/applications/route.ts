import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { CreateApplicationInputSchema } from "@/types/application";
import {
  getApplicationCounts,
  getSavedCvsDir,
  insertApplicationRecord,
  listApplications,
  slugifyFilenamePart,
} from "@/lib/db";
import { renderGuaranteedSinglePagePdf } from "@/lib/pdf-document";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const status = searchParams.get("status") ?? undefined;

    const applications = listApplications({ q, status });
    const counts = getApplicationCounts();

    return NextResponse.json({ applications, counts });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load applications";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateApplicationInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid application data.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const {
      job_title,
      company_name,
      job_url,
      job_description,
      tailored_cv,
      status,
    } = parsed.data;

    // 1. Render the exact 1-page A4 ATS PDF snapshot and save to disk
    const { buffer, pageCount } =
      await renderGuaranteedSinglePagePdf(tailored_cv);

    const appliedAt = new Date().toISOString();
    const timestampTag = appliedAt.replace(/[:.]/g, "-").slice(0, 19);
    const companySlug = slugifyFilenamePart(company_name, 28);
    const titleSlug = slugifyFilenamePart(job_title, 28);
    const langTag = tailored_cv.language.toUpperCase();
    const fileName = `${timestampTag}_${companySlug}_${titleSlug}_${langTag}.pdf`;

    const savedDir = getSavedCvsDir();
    const absPdfPath = path.join(savedDir, fileName);
    fs.writeFileSync(absPdfPath, buffer);

    const relativePdfPath = path.relative(process.cwd(), absPdfPath);

    // 2. Persist full record in SQLite
    const application = insertApplicationRecord({
      job_title,
      company_name,
      job_url,
      job_description,
      tailored_cv_json: JSON.stringify(tailored_cv),
      pdf_path: relativePdfPath,
      status,
      applied_at: appliedAt,
    });

    const counts = getApplicationCounts();

    return NextResponse.json(
      {
        application,
        counts,
        pdf_page_count: pageCount,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save application";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
