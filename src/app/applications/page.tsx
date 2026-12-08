import React from "react";
import { getApplicationCounts, listApplications } from "@/lib/db";
import { ApplicationsPageClient } from "@/components/ApplicationsPageClient";

export const dynamic = "force-dynamic";

export default function ApplicationsPage() {
  const applications = listApplications();
  const counts = getApplicationCounts();

  return (
    <ApplicationsPageClient
      initialApplications={applications}
      initialCounts={counts}
    />
  );
}
