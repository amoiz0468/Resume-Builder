import type { Metadata } from "next";
import "./globals.css";
import { getMasterProfile } from "@/lib/profile";
import { getActiveProviderInfo } from "@/lib/tailor-llm";
import { tailorCVLocally } from "@/lib/tailor-local";
import { SAMPLE_JDS } from "@/lib/sample-jds";
import { getApplicationCounts } from "@/lib/db";
import { StudioProvider } from "@/components/StudioProvider";
import { AppNavbar } from "@/components/AppNavbar";

export const metadata: Metadata = {
  title: "CV Tailor Studio — ATS Single-Page Resume Builder & Tracker",
  description:
    "Ground-truth, zero-hallucination AI resume tailoring studio generating single-page A4 ATS-friendly CVs with built-in SQLite job application tracking.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = getMasterProfile();
  const providerInfo = getActiveProviderInfo();
  const initialJdText = SAMPLE_JDS[0].text;
  const initialResult = tailorCVLocally(initialJdText, profile, "devops", "en");
  const initialCounts = getApplicationCounts();

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f8fb] text-slate-900 antialiased">
        <StudioProvider
          initialProviderInfo={providerInfo}
          initialResult={initialResult}
          initialJdText={initialJdText}
          initialCounts={initialCounts}
        >
          <div className="flex min-h-screen flex-col">
            <AppNavbar />
            <div className="flex flex-1 flex-col">{children}</div>
          </div>
        </StudioProvider>
      </body>
    </html>
  );
}
