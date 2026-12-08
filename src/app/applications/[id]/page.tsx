import React from "react";
import { notFound } from "next/navigation";
import { getApplicationById } from "@/lib/db";
import type { TailoredCV } from "@/types/cv";
import { ApplicationDetailClient } from "@/components/ApplicationDetailClient";

export const dynamic = "force-dynamic";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const application = getApplicationById(id);
  if (!application) {
    notFound();
  }

  let parsedCv: TailoredCV | null = null;
  try {
    parsedCv = JSON.parse(application.tailored_cv_json) as TailoredCV;
  } catch {
    parsedCv = null;
  }

  return (
    <ApplicationDetailClient
      initialApplication={application}
      parsedCv={parsedCv}
    />
  );
}
