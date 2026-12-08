import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getApplicationById, slugifyFilenamePart } from "@/lib/db";
import { TailoredCVSchema } from "@/types/cv";
import { renderGuaranteedSinglePagePdf } from "@/lib/pdf-document";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid application ID." },
        { status: 400 }
      );
    }

    const app = getApplicationById(id);
    if (!app) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const companySlug = slugifyFilenamePart(app.company_name, 28);
    const titleSlug = slugifyFilenamePart(app.job_title, 28);
    const downloadName = `Muhammad_Abdul_Moiz_${companySlug}_${titleSlug}.pdf`;

    // Serve exact saved PDF file from disk if present
    const absPath = path.isAbsolute(app.pdf_path)
      ? app.pdf_path
      : path.join(process.cwd(), app.pdf_path);

    let pdfBuffer: Buffer;
    if (app.pdf_path && fs.existsSync(absPath)) {
      pdfBuffer = fs.readFileSync(absPath);
    } else {
      // Resilience fallback: regenerate identically from saved tailored_cv_json snapshot
      const parsedCv = TailoredCVSchema.parse(JSON.parse(app.tailored_cv_json));
      const rendered = await renderGuaranteedSinglePagePdf(parsedCv);
      pdfBuffer = rendered.buffer;
    }

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to download saved PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
