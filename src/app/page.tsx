import React, { Suspense } from "react";
import { SAMPLE_JDS } from "@/lib/sample-jds";
import { CvStudioWorkspace } from "@/components/CvStudioWorkspace";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className="flex h-[calc(100vh-3.75rem)] flex-col overflow-hidden">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center text-xs text-slate-500">
            Loading CV Studio...
          </div>
        }
      >
        <CvStudioWorkspace sampleJds={SAMPLE_JDS} />
      </Suspense>
    </div>
  );
}
