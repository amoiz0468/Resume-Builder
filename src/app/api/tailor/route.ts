import { NextResponse } from "next/server";
import { z } from "zod";
import { CvLanguageSchema, RoleFocusSchema } from "@/types/cv";
import { getMasterProfile } from "@/lib/profile";
import { tailorCVWithPipeline } from "@/lib/tailor-llm";

const TailorRequestSchema = z.object({
  jdText: z.string().min(20, "Please provide a Job Description of at least 20 characters."),
  roleFocus: RoleFocusSchema.default("auto"),
  language: CvLanguageSchema.default("en"),
  forceLocal: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = TailorRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid request payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const profile = getMasterProfile();
    const result = await tailorCVWithPipeline({
      jdText: parsed.data.jdText,
      profile,
      roleFocus: parsed.data.roleFocus,
      language: parsed.data.language,
      forceLocal: parsed.data.forceLocal,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to tailor CV";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
