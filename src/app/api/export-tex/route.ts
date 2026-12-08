import { NextResponse } from "next/server";
import { TailoredCVSchema } from "@/types/cv";
import { generateLatexSource } from "@/lib/latex-export";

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

    const tex = generateLatexSource(parsed.data);
    const safeSlug = parsed.data.header.full_name
      .replace(/[^a-z0-9]+/gi, "_")
      .replace(/^_|_$/g, "");
    const fileName = `${safeSlug}_Tailored_CV.tex`;

    return new NextResponse(tex, {
      status: 200,
      headers: {
        "Content-Type": "application/x-tex; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate LaTeX";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
