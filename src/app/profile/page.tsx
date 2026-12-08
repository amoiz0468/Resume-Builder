import React from "react";
import { getMasterProfile } from "@/lib/profile";
import { MasterProfilePageClient } from "@/components/MasterProfilePageClient";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  const profile = getMasterProfile();
  return <MasterProfilePageClient profile={profile} />;
}
