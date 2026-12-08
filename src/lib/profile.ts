import fs from "node:fs";
import path from "node:path";
import type { MasterProfile } from "@/types/cv";

let cachedProfile: MasterProfile | null = null;

export function getMasterProfile(): MasterProfile {
  if (cachedProfile) return cachedProfile;
  const profilePath = path.join(process.cwd(), "data", "master_profile.json");
  const raw = fs.readFileSync(profilePath, "utf-8");
  cachedProfile = JSON.parse(raw) as MasterProfile;
  return cachedProfile;
}

/**
 * Flatten every verified technical skill token from master_profile.json
 * (including individual sub-items inside parentheses like "AWS (EC2, S3, Lambda)").
 */
export function getVerifiedSkillCatalog(profile: MasterProfile): string[] {
  const tokens = new Set<string>();

  const addSkillString = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    tokens.add(trimmed);
    // Also extract parenthesized parts and base name
    const parenMatch = trimmed.match(/^([^(]+)\(([^)]+)\)$/);
    if (parenMatch) {
      const base = parenMatch[1].trim();
      if (base) tokens.add(base);
      for (const inner of parenMatch[2].split(",")) {
        const cleaned = inner.trim();
        if (cleaned && !/^(basics|learning|early hands-on|awareness)$/i.test(cleaned)) {
          tokens.add(cleaned);
        }
      }
    }
    if (trimmed.includes("/")) {
      for (const part of trimmed.split("/")) {
        if (part.trim().length >= 2) tokens.add(part.trim());
      }
    }
  };

  for (const list of Object.values(profile.skills)) {
    for (const s of list) addSkillString(s);
  }
  for (const proj of profile.projects) {
    for (const t of proj.technologies) addSkillString(t);
    for (const b of proj.bullets) {
      for (const tag of b.tags) addSkillString(tag);
    }
  }
  for (const exp of profile.experience) {
    for (const b of exp.bullets) {
      for (const tag of b.tags) addSkillString(tag);
    }
  }

  return Array.from(tokens);
}
