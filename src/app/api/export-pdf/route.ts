import { NextResponse } from "next/server";
import { TailoredCVSchema } from "@/types/cv";
import { renderGuaranteedSinglePagePdf } from "@/lib/pdf-document";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = TailoredCVSchema.safeParse(body.cv ?? body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid CV structure.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { buffer, pageCount, presetUsed } =
      await renderGuaranteedSinglePagePdf(parsed.data);

    const safeSlug = parsed.data.header.full_name
      .replace(/[^a-z0-9]+/gi, "_")
      .replace(/^_|_$/g, "");
    const fileName = `${safeSlug}_Tailored_CV.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "X-CV-Page-Count": String(pageCount),
        "X-CV-Scale-Preset": String(presetUsed),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
