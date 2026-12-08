import { NextResponse } from "next/server";
import { getMasterProfile } from "@/lib/profile";
import { getActiveProviderInfo } from "@/lib/tailor-llm";
import { tailorCVLocally } from "@/lib/tailor-local";
import { SAMPLE_JDS } from "@/lib/sample-jds";

export async function GET() {
  try {
    const profile = getMasterProfile();
    const providerInfo = getActiveProviderInfo();
    const initialTailored = tailorCVLocally(
      SAMPLE_JDS[0].text,
      profile,
      "devops",
      "en"
    );

    return NextResponse.json({
      profile,
      providerInfo,
      sampleJds: SAMPLE_JDS,
      initialResult: initialTailored,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
