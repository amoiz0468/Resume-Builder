import type { GroundingCheck, MasterProfile, TailoredCV } from "@/types/cv";
import { getVerifiedSkillCatalog } from "./profile";
import { getLocalizedLanguagesSpoken } from "./i18n";

/**
 * Deterministic Post-Generation Anti-Hallucination Guardrail.
 * Ensures that immutable factual anchors (personal info, education, companies,
 * dates, project names, and verified skills) match master_profile.json strictly.
 */
export function enforceAndAuditGrounding(
  cv: TailoredCV,
  profile: MasterProfile
): { sanitizedCV: TailoredCV; report: GroundingCheck } {
  const warnings: string[] = [];
  const sanitizedFields: string[] = [];
  const verifiedEntities = new Set<string>();

  const cloned: TailoredCV = structuredClone(cv);

  // 1. Lock immutable personal identity fields
  if (cloned.header.full_name !== profile.personal.full_name) {
    cloned.header.full_name = profile.personal.full_name;
    sanitizedFields.push("header.full_name");
  }
  if (cloned.header.email !== profile.personal.email) {
    cloned.header.email = profile.personal.email;
    sanitizedFields.push("header.email");
  }
  if (cloned.header.phone !== profile.personal.phone) {
    cloned.header.phone = profile.personal.phone;
    sanitizedFields.push("header.phone");
  }
  if (cloned.header.linkedin_display !== profile.personal.linkedin_display) {
    cloned.header.linkedin_display = profile.personal.linkedin_display;
    sanitizedFields.push("header.linkedin_display");
  }
  if (cloned.header.github_display !== profile.personal.github_display) {
    cloned.header.github_display = profile.personal.github_display;
    sanitizedFields.push("header.github_display");
  }
  verifiedEntities.add(profile.personal.full_name);

  // 2. Lock immutable education entries from master profile
  cloned.education = profile.education.map((edu) => {
    verifiedEntities.add(`${edu.institution} (${edu.dates})`);
    return {
      degree: edu.degree,
      institution: edu.institution,
      location: edu.location,
      dates: edu.dates,
    };
  });

  // 3. Verify every experience entry maps to a real technical role in master_profile.json
  const validExpMap = new Map(
    profile.experience
      .filter((e) => e.technical)
      .map((e) => [e.company.toLowerCase(), e])
  );

  const verifiedExperience = [];
  for (const exp of cloned.experience) {
    const masterExp =
      validExpMap.get(exp.company.toLowerCase()) ??
      profile.experience.find((e) => e.id === exp.id && e.technical);

    if (!masterExp) {
      warnings.push(
        `Removed unverified experience entry "${exp.company}" not found in master_profile.json.`
      );
      sanitizedFields.push(`experience:${exp.company}`);
      continue;
    }

    // Lock exact company, dates, location, and allowed role title
    const roleAllowed = masterExp.role_variants.some(
      (rv) => rv.toLowerCase() === exp.role.toLowerCase()
    );
    const lockedRole = roleAllowed ? exp.role : masterExp.role;
    if (!roleAllowed) {
      sanitizedFields.push(`experience.${masterExp.id}.role`);
    }

    verifiedEntities.add(`${masterExp.company} (${masterExp.dates})`);
    verifiedExperience.push({
      id: masterExp.id,
      role: lockedRole,
      company: masterExp.company,
      location: masterExp.location,
      dates: masterExp.dates,
      bullets: exp.bullets.slice(0, 5),
    });
  }

  if (verifiedExperience.length === 0 && profile.experience.length > 0) {
    const fallbackExp = profile.experience[0];
    verifiedExperience.push({
      id: fallbackExp.id,
      role: fallbackExp.role,
      company: fallbackExp.company,
      location: fallbackExp.location,
      dates: fallbackExp.dates,
      bullets: fallbackExp.bullets.slice(0, 4).map((b) => b.text),
    });
    sanitizedFields.push("experience.fallback");
  }
  cloned.experience = verifiedExperience;

  // 4. Verify every project maps to a real project in master_profile.json
  const verifiedProjects = [];
  for (const proj of cloned.projects) {
    const masterProj = profile.projects.find(
      (p) =>
        p.id === proj.id ||
        p.name.toLowerCase() === proj.name.toLowerCase() ||
        proj.name.toLowerCase().includes(p.name.toLowerCase())
    );
    if (!masterProj) {
      warnings.push(
        `Removed unverified project "${proj.name}" not found in master_profile.json.`
      );
      sanitizedFields.push(`project:${proj.name}`);
      continue;
    }
    verifiedEntities.add(masterProj.name);
    verifiedProjects.push({
      id: masterProj.id,
      name: masterProj.name,
      subtitle: proj.subtitle,
      technologies: proj.technologies,
      dates: masterProj.dates,
      bullets: proj.bullets.slice(0, 2),
    });
  }
  cloned.projects = verifiedProjects;

  // 5. Audit listed technical skills against master_profile.json catalog
  const skillCatalog = getVerifiedSkillCatalog(profile).map((s) => s.toLowerCase());
  const fullProfileBlob = JSON.stringify(profile).toLowerCase();

  for (const group of cloned.skills) {
    const items = group.items
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const keptItems: string[] = [];
    for (const item of items) {
      const normalized = item.toLowerCase().replace(/\s*\([^)]*\)\s*/g, "").trim();
      const isGrounded =
        skillCatalog.some(
          (cat) => cat.includes(normalized) || normalized.includes(cat)
        ) || fullProfileBlob.includes(normalized);

      if (isGrounded) {
        keptItems.push(item);
      } else {
        warnings.push(
          `Stripped unverified skill "${item}" from "${group.category}" (not present in master_profile.json).`
        );
        sanitizedFields.push(`skills:${item}`);
      }
    }
    group.items = keptItems.join(", ");
  }
  cloned.skills = cloned.skills.filter((g) => g.items.trim().length > 0);

  // 6. Verify spoken languages strictly match master profile (localized to chosen output language)
  cloned.languages_spoken = getLocalizedLanguagesSpoken(cloned.language);

  const penalty = warnings.length * 10;
  const score = Math.max(0, 100 - penalty);

  return {
    sanitizedCV: cloned,
    report: {
      passed: warnings.length === 0,
      score,
      verified_entities: Array.from(verifiedEntities),
      warnings,
      sanitized_fields: sanitizedFields,
    },
  };
}
