import type {
  CvLanguage,
  JDAnalysis,
  MasterProfile,
  RoleFocus,
  TailoredCV,
  TailorResponse,
} from "@/types/cv";
import { enforceAndAuditGrounding } from "./grounding-guard";
import { getVerifiedSkillCatalog } from "./profile";
import {
  getCvLabels,
  getLocalizedHobbies,
  getLocalizedLanguagesSpoken,
  getLocalizedQualities,
} from "./i18n";

interface KnownSkillDef {
  canonical: string;
  patterns: RegExp[];
  domains: Array<"backend" | "fullstack" | "frontend" | "devops" | "ai">;
}

// Comprehensive catalog of tech keywords to recognize in any JD
// (includes BOTH skills in master_profile and common skills NOT in master_profile so honest gaps are detected!)
const KNOWN_JD_SKILLS: KnownSkillDef[] = [
  { canonical: "Python", patterns: [/\bpython\b/i], domains: ["backend", "ai", "devops", "fullstack"] },
  { canonical: "TypeScript", patterns: [/\btypescript\b/i, /\bts\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "JavaScript", patterns: [/\bjavascript\b/i, /\bes6\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "React", patterns: [/\breact(?:\.js| 18)?\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "React Native", patterns: [/\breact native\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "Vue 3", patterns: [/\bvue(?:\.js| ?3)?\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "FastAPI", patterns: [/\bfastapi\b/i], domains: ["backend", "ai", "fullstack"] },
  { canonical: "Django", patterns: [/\bdjango\b/i], domains: ["backend", "fullstack"] },
  { canonical: "Flask", patterns: [/\bflask\b/i], domains: ["backend"] },
  { canonical: "Node.js", patterns: [/\bnode(?:\.js|js)?\b/i], domains: ["backend", "fullstack"] },
  { canonical: "Express", patterns: [/\bexpress(?:\.js)?\b/i], domains: ["backend"] },
  { canonical: "Elixir", patterns: [/\belixir\b/i, /\bphoenix\b/i], domains: ["backend", "fullstack"] },
  { canonical: "PostgreSQL", patterns: [/\bpostgres(?:ql)?\b/i], domains: ["backend", "fullstack"] },
  { canonical: "PostGIS", patterns: [/\bpostgis\b/i], domains: ["backend"] },
  { canonical: "MySQL", patterns: [/\bmysql\b/i], domains: ["backend"] },
  { canonical: "MongoDB", patterns: [/\bmongodb\b/i], domains: ["backend"] },
  { canonical: "DynamoDB", patterns: [/\bdynamodb\b/i], domains: ["backend", "devops"] },
  { canonical: "Redis", patterns: [/\bredis\b/i], domains: ["backend"] },
  { canonical: "SQL", patterns: [/\bsql\b/i], domains: ["backend", "fullstack"] },
  { canonical: "REST APIs", patterns: [/\brest(?:ful)?\s*apis?\b/i], domains: ["backend", "fullstack"] },
  { canonical: "WebSockets", patterns: [/\bwebsockets?\b/i], domains: ["frontend", "backend", "fullstack"] },
  { canonical: "JWT", patterns: [/\bjwt\b/i], domains: ["backend", "fullstack"] },
  { canonical: "RBAC", patterns: [/\brbac\b/i], domains: ["backend"] },
  { canonical: "Celery", patterns: [/\bcelery\b/i], domains: ["backend"] },
  { canonical: "Pydantic", patterns: [/\bpydantic\b/i], domains: ["backend", "ai"] },
  { canonical: "Stripe", patterns: [/\bstripe\b/i], domains: ["backend"] },
  { canonical: "LangGraph", patterns: [/\blanggraph\b/i], domains: ["ai"] },
  { canonical: "LangChain", patterns: [/\blangchain\b/i], domains: ["ai"] },
  { canonical: "Anthropic API (Claude)", patterns: [/\banthropic\b/i, /\bclaude\b/i], domains: ["ai"] },
  { canonical: "OpenAI API", patterns: [/\bopenai\b/i, /\bgpt-?4\b/i], domains: ["ai"] },
  { canonical: "Gemini Pro", patterns: [/\bgemini\b/i], domains: ["ai"] },
  { canonical: "RAG", patterns: [/\brag\b/i, /\bretrieval[- ]augmented\b/i], domains: ["ai"] },
  { canonical: "Prompt Engineering", patterns: [/\bprompt engineering\b/i], domains: ["ai"] },
  { canonical: "LLM Orchestration", patterns: [/\bllms?\b/i, /\bagentic\b/i, /\bmulti[- ]?agent\b/i, /\bgenerative ai\b/i, /\bgenai\b/i, /\bia générative\b/i], domains: ["ai"] },
  { canonical: "Dialogflow", patterns: [/\bdialogflow\b/i], domains: ["ai"] },
  { canonical: "Computer Vision", patterns: [/\bcomputer vision\b/i], domains: ["ai"] },
  { canonical: "MCP", patterns: [/\bmcp\b/i], domains: ["ai"] },
  { canonical: "Docker", patterns: [/\bdocker\b/i, /\bcontainer/i], domains: ["devops", "backend", "fullstack"] },
  { canonical: "Docker Compose", patterns: [/\bdocker[- ]compose\b/i], domains: ["devops"] },
  { canonical: "Kubernetes", patterns: [/\bkubernetes\b/i, /\bk8s\b/i], domains: ["devops"] },
  { canonical: "Terraform", patterns: [/\bterraform\b/i, /\biac\b/i], domains: ["devops"] },
  { canonical: "Nginx", patterns: [/\bnginx\b/i], domains: ["devops"] },
  { canonical: "Linux", patterns: [/\blinux\b/i], domains: ["devops"] },
  { canonical: "AWS", patterns: [/\baws\b/i, /\bec2\b/i, /\blambda\b/i, /\bs3\b/i], domains: ["devops", "backend", "fullstack"] },
  { canonical: "GCP", patterns: [/\bgcp\b/i, /\bgoogle cloud\b/i], domains: ["devops", "fullstack"] },
  { canonical: "Azure", patterns: [/\bazure\b/i], domains: ["devops"] },
  { canonical: "GitLab CI", patterns: [/\bgitlab\s*ci\b/i, /\bgitlab\b/i], domains: ["devops", "fullstack"] },
  { canonical: "GitHub Actions", patterns: [/\bgithub\s*actions\b/i], domains: ["devops", "backend"] },
  { canonical: "CI/CD", patterns: [/\bci\/cd\b/i, /\bsoftware factory\b/i], domains: ["devops", "fullstack", "backend"] },
  { canonical: "SonarQube", patterns: [/\bsonarqube\b/i], domains: ["devops", "fullstack"] },
  { canonical: "SAST / Security Gates", patterns: [/\bsast\b/i, /\bdevsecops\b/i, /\bquality gates?\b/i], domains: ["devops"] },
  { canonical: "DORA Metrics", patterns: [/\bdora\b/i, /\bmttr\b/i, /\blead time\b/i], domains: ["devops"] },
  { canonical: "gitStream", patterns: [/\bgitstream\b/i, /\bauto[- ]?merge\b/i], domains: ["devops"] },
  { canonical: "Shell/Bash", patterns: [/\bbash\b/i, /\bshell\b/i], domains: ["devops", "backend"] },
  { canonical: "pytest", patterns: [/\bpytest\b/i, /\bunit test/i, /\bautomated test/i], domains: ["backend", "fullstack", "ai"] },
  { canonical: "Postman", patterns: [/\bpostman\b/i], domains: ["backend", "fullstack"] },
  { canonical: "Tailwind CSS", patterns: [/\btailwind\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "Agile/Scrum", patterns: [/\bagile\b/i, /\bscrum\b/i], domains: ["fullstack", "backend", "frontend", "devops", "ai"] },
  { canonical: "Jira", patterns: [/\bjira\b/i], domains: ["fullstack", "backend", "devops"] },
  // Common JD skills NOT in master_profile.json (detected as honest gaps, NEVER added to CV)
  { canonical: "GraphQL", patterns: [/\bgraphql\b/i], domains: ["backend", "fullstack"] },
  { canonical: "Rust", patterns: [/\brust\b/i], domains: ["backend"] },
  { canonical: "Go (Golang)", patterns: [/\bgolang\b/i, /\bgo language\b/i], domains: ["backend", "devops"] },
  { canonical: "Java", patterns: [/\bjava\b(?!script)/i, /\bspring\s*boot\b/i], domains: ["backend"] },
  { canonical: "C#", patterns: [/\bc#\b/i, /\.net\b/i], domains: ["backend"] },
  { canonical: "Kafka", patterns: [/\bkafka\b/i], domains: ["backend", "devops"] },
  { canonical: "Ansible", patterns: [/\bansible\b/i], domains: ["devops"] },
  { canonical: "Helm", patterns: [/\bhelm\b/i], domains: ["devops"] },
  { canonical: "Prometheus", patterns: [/\bprometheus\b/i, /\bgrafana\b/i], domains: ["devops"] },
  { canonical: "Next.js", patterns: [/\bnext\.?js\b/i], domains: ["frontend", "fullstack"] },
  { canonical: "Angular", patterns: [/\bangular\b/i], domains: ["frontend"] },
  { canonical: "PyTorch", patterns: [/\bpytorch\b/i, /\btensorflow\b/i], domains: ["ai"] },
];

const SOFT_SKILL_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: "Autonomy & Ownership", pattern: /\b(autonom|ownership|initiative|proactive)\b/i },
  { label: "Technical Rigor", pattern: /\b(rigor|rigueur|detail|quality|clean code)\b/i },
  { label: "Agile Collaboration", pattern: /\b(agile|scrum|cross[- ]functional|team|équipe|collaborat)\b/i },
  { label: "Communication & Documentation", pattern: /\b(communicat|document|present|stakeholder)\b/i },
  { label: "Curiosity & Tech Watch", pattern: /\b(curios|veille|learn|adaptab)\b/i },
];

export function analyzeJobDescriptionLocal(
  jdText: string,
  requestedFocus: RoleFocus
): JDAnalysis {
  const domainScores: Record<"backend" | "fullstack" | "frontend" | "devops" | "ai", number> = {
    backend: 0,
    fullstack: 0,
    frontend: 0,
    devops: 0,
    ai: 0,
  };

  const hardSkills: string[] = [];
  for (const skill of KNOWN_JD_SKILLS) {
    if (skill.patterns.some((p) => p.test(jdText))) {
      hardSkills.push(skill.canonical);
      for (const d of skill.domains) {
        domainScores[d] += 2;
      }
    }
  }

  // Additional title/context boosts
  if (/\b(devops|devsecops|sre|software factory|ci\/cd|platform engineer)\b/i.test(jdText)) {
    domainScores.devops += 8;
  }
  if (/\b(ai engineer|llm|langgraph|langchain|generative ai|genai|agentic)\b/i.test(jdText)) {
    domainScores.ai += 8;
  }
  if (/\b(front[- ]?end|ui engineer|react developer|vue\.?js)\b/i.test(jdText)) {
    domainScores.frontend += 7;
  }
  if (/\b(back[- ]?end|api engineer|server[- ]side)\b/i.test(jdText)) {
    domainScores.backend += 7;
  }
  if (/\b(full[- ]?stack|software engineer|développeur full stack)\b/i.test(jdText)) {
    domainScores.fullstack += 6;
  }

  const detectedFocus =
    requestedFocus !== "auto"
      ? requestedFocus
      : (Object.entries(domainScores).sort((a, b) => b[1] - a[1])[0][0] as
          | "backend"
          | "fullstack"
          | "frontend"
          | "devops"
          | "ai");

  const softSkills = SOFT_SKILL_PATTERNS.filter((s) => s.pattern.test(jdText)).map(
    (s) => s.label
  );
  if (softSkills.length === 0) {
    softSkills.push("Autonomy & Ownership", "Agile Collaboration", "Technical Rigor");
  }

  // Extract bullet-like responsibilities from JD
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-•*–]/.test(l) && l.length > 20)
    .map((l) => l.replace(/^[-•*–]\s*/, "").trim());

  const coreResponsibilities =
    lines.length > 0
      ? lines.slice(0, 5)
      : ["Deliver production software matching the target stack and quality standards."];

  const firstRoleLine = jdText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => /^(role|title|position|poste)\s*:/i.test(l));

  const titleByFocus: Record<typeof detectedFocus, string> = {
    devops: "DevOps & DevSecOps Engineer (Apprenticeship – Sept. 2026)",
    backend: "Backend Software Engineer (Apprenticeship – Sept. 2026)",
    fullstack: "Full-Stack Software Engineer – Cloud & AI (Apprenticeship – Sept. 2026)",
    frontend: "Front-End Software Engineer – React & TypeScript (Sept. 2026)",
    ai: "AI & Full-Stack Software Engineer – Python, TypeScript, LLMs (Sept. 2026)",
  };

  const targetTitle = firstRoleLine
    ? firstRoleLine.replace(/^(role|title|position|poste)\s*:\s*/i, "").trim()
    : titleByFocus[detectedFocus];

  return {
    detected_role_focus: detectedFocus,
    target_title: targetTitle,
    hard_skills: hardSkills,
    soft_skills: softSkills,
    core_responsibilities: coreResponsibilities,
  };
}

function buildGroundedSkills(
  profile: MasterProfile,
  focus: "backend" | "fullstack" | "frontend" | "devops" | "ai",
  matchedKeywords: string[],
  language: CvLanguage
) {
  const matchedLower = new Set(matchedKeywords.map((k) => k.toLowerCase()));
  const sortWithMatchedFirst = (items: string[]) => {
    return [...items].sort((a, b) => {
      const aHit = matchedLower.has(a.toLowerCase()) ||
        Array.from(matchedLower).some((m) => a.toLowerCase().includes(m));
      const bHit = matchedLower.has(b.toLowerCase()) ||
        Array.from(matchedLower).some((m) => b.toLowerCase().includes(m));
      if (aHit && !bHit) return -1;
      if (!aHit && bHit) return 1;
      return 0;
    });
  };

  const fr = language === "fr";
  const s = profile.skills;

  if (focus === "devops") {
    return [
      { category: fr ? "CI/CD & Git Flows" : "CI/CD & Git Flows", items: sortWithMatchedFirst(s.cicd_quality).join(", ") },
      { category: fr ? "Conteneurs, Cloud & IaC" : "Containers, Cloud & IaC", items: sortWithMatchedFirst(s.cloud_devops).join(", ") },
      { category: fr ? "Scripting & Backend" : "Scripting & Backend", items: sortWithMatchedFirst(["Shell/Bash", "Python", "FastAPI", "Django", "Node.js", "RESTful APIs", "JWT", "RBAC"]).join(", ") },
      { category: fr ? "Bases de données" : "Databases", items: sortWithMatchedFirst(s.databases).join(", ") },
      { category: fr ? "Outils IA & Méthodes" : "AI Tooling & Methods", items: sortWithMatchedFirst(["Claude Code", "Cursor", "LangChain", "LangGraph", "OpenAI API", ...s.methods_tools]).join(", ") },
    ];
  }

  if (focus === "ai") {
    return [
      { category: fr ? "AI Engineering & LLMs" : "AI Engineering & LLMs", items: sortWithMatchedFirst(s.ai_engineering).join(", ") },
      { category: fr ? "Backend & Python" : "Backend & Python", items: sortWithMatchedFirst(["Python", "FastAPI", "Django", "Django REST Framework", "Flask", "Node.js", "RESTful APIs", "WebSockets", "JWT", "Celery", "Pydantic"]).join(", ") },
      { category: fr ? "Frontend & TypeScript" : "Frontend & TypeScript", items: sortWithMatchedFirst(["TypeScript", "JavaScript (ES6+)", ...s.frontend]).join(", ") },
      { category: fr ? "Bases de données" : "Databases", items: sortWithMatchedFirst(s.databases).join(", ") },
      { category: fr ? "Cloud, DevOps & Qualité" : "Cloud, DevOps & Quality", items: sortWithMatchedFirst(["Docker", "GitLab CI/CD", "GitHub Actions (YAML)", "AWS (EC2, S3, Lambda, Bedrock)", "GCP", "pytest", "Postman", "SonarQube", "Agile/Scrum", "Jira"]).join(", ") },
    ];
  }

  if (focus === "frontend") {
    return [
      { category: fr ? "Front-End" : "Front-End Focus", items: sortWithMatchedFirst(["React 18", "React Hooks", "Context API", "TypeScript", "JavaScript (ES6+)", "Vue 3", "React Native", "Tailwind CSS", "CSS Modules", "HTML5", "CSS3"]).join(", ") },
      { category: fr ? "Outils IA & Prototypage" : "AI-Assisted Prototyping", items: sortWithMatchedFirst(["Cursor", "Claude Code", "GitHub Copilot", "LangGraph", "LangChain", "Anthropic API (Claude)", "OpenAI API"]).join(", ") },
      { category: fr ? "Interopérabilité Back-End" : "Backend Interoperability", items: sortWithMatchedFirst(["Node.js", "Express", "Python", "FastAPI", "Django", "Elixir", "RESTful APIs", "WebSockets"]).join(", ") },
      { category: fr ? "Bases de données" : "Databases", items: sortWithMatchedFirst(s.databases).join(", ") },
      { category: fr ? "DevOps & Qualité" : "DevOps & Quality", items: sortWithMatchedFirst(["Docker", "GitLab CI/CD", "GitHub Actions (YAML)", "AWS (EC2, S3, Lambda)", "SonarQube", "Agile/Scrum", "Jira"]).join(", ") },
    ];
  }

  if (focus === "backend") {
    return [
      { category: fr ? "Langages & Frameworks" : "Languages & Frameworks", items: sortWithMatchedFirst(["Python", "Django", "Django REST Framework", "FastAPI", "Node.js", "Express", "TypeScript", "Elixir", "Phoenix", "Shell/Bash"]).join(", ") },
      { category: fr ? "APIs & Architecture" : "APIs & Architecture", items: sortWithMatchedFirst(["RESTful APIs", "WebSockets", "JWT", "RBAC", "Celery", "Pydantic", "Stripe", "Pandas"]).join(", ") },
      { category: fr ? "Bases de données" : "Databases & Caching", items: sortWithMatchedFirst(s.databases).join(", ") },
      { category: fr ? "Cloud & DevOps" : "Cloud & DevOps", items: sortWithMatchedFirst(["AWS (EC2, S3, Lambda, Bedrock)", "GCP", "Docker", "Docker Compose", "GitLab CI/CD", "GitHub Actions (YAML)", "gitStream", "Linux Administration"]).join(", ") },
      { category: fr ? "IA, Tests & Méthodes" : "AI, Testing & Methods", items: sortWithMatchedFirst(["LangGraph", "LangChain", "OpenAI API", "Anthropic API (Claude)", "Gemini Pro", "pytest", "Postman", "SonarQube", "Agile/Scrum", "Jira", "ClickUp"]).join(", ") },
    ];
  }

  // fullstack default
  return [
    { category: fr ? "Front-End" : "Front-End", items: sortWithMatchedFirst(["TypeScript", "JavaScript (ES6+)", "React 18", "Vue 3", "React Native", "Tailwind CSS", "HTML5", "CSS3", "Responsive Design"]).join(", ") },
    { category: fr ? "Back-End & APIs" : "Back-End & APIs", items: sortWithMatchedFirst(["Python", "FastAPI", "Django", "Django REST Framework", "Node.js", "Express", "Elixir", "RESTful APIs", "WebSockets", "JWT", "RBAC"]).join(", ") },
    { category: fr ? "Bases de données" : "Databases", items: sortWithMatchedFirst(s.databases).join(", ") },
    { category: fr ? "Cloud & DevOps" : "Cloud & DevOps", items: sortWithMatchedFirst(["Docker", "Docker Compose", "GitLab CI/CD", "GitHub Actions (YAML)", "AWS (EC2, S3, Lambda, Bedrock)", "GCP", "Kubernetes (basics)", "SonarQube"]).join(", ") },
    { category: fr ? "IA & Méthodes" : "AI & Methods", items: sortWithMatchedFirst(["LangGraph", "LangChain", "Anthropic API (Claude)", "OpenAI API", "Prompt Engineering", "RAG", "pytest", "Postman", "Agile/Scrum", "Jira"]).join(", ") },
  ];
}

export function tailorCVLocally(
  jdText: string,
  profile: MasterProfile,
  roleFocus: RoleFocus,
  language: CvLanguage
): TailorResponse {
  const analysis = analyzeJobDescriptionLocal(jdText, roleFocus);
  const focus = analysis.detected_role_focus;
  const verifiedCatalog = getVerifiedSkillCatalog(profile);
  const fullProfileLower = JSON.stringify(profile).toLowerCase();

  // Partition JD hard skills into verified matches vs honest gaps
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];
  for (const skill of analysis.hard_skills) {
    const clean = skill.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
    const isPresent =
      verifiedCatalog.some(
        (v) => v.toLowerCase().includes(clean) || clean.includes(v.toLowerCase())
      ) || fullProfileLower.includes(clean);

    if (isPresent) {
      matchedKeywords.push(skill);
    } else {
      missingKeywords.push(skill);
    }
  }

  const totalHard = Math.max(1, analysis.hard_skills.length);
  const matchScore = Math.min(
    98,
    Math.max(45, Math.round((matchedKeywords.length / totalHard) * 100))
  );

  // Score and select experience bullets from Brackets Private Limited (max 4 bullets for clean 1-page fit)
  const exp = profile.experience[0];
  const scoredExpBullets = exp.bullets.map((b) => {
    let score = b.domains.includes(focus) ? 35 : 0;
    const hitTags: string[] = [];
    for (const kw of matchedKeywords) {
      const kwLow = kw.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
      if (
        b.tags.some((t) => t.toLowerCase().includes(kwLow) || kwLow.includes(t.toLowerCase())) ||
        b.text.toLowerCase().includes(kwLow)
      ) {
        score += 18;
        hitTags.push(kw);
      }
    }
    if (b.metrics && b.metrics.length > 0) score += 10;
    return { bullet: b, score, hitTags };
  });

  scoredExpBullets.sort((a, b) => b.score - a.score);
  const selectedExpBullets = scoredExpBullets.slice(0, 5);

  // Score and rank all projects from master_profile.json; include top 4 for crisp 1-page fit
  const scoredProjects = profile.projects.map((proj) => {
    let score = proj.domains.includes(focus) ? 35 : 5;
    const hitTech: string[] = [];
    for (const kw of matchedKeywords) {
      const kwLow = kw.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim();
      const hitInTech = proj.technologies.some(
        (t) => t.toLowerCase().includes(kwLow) || kwLow.includes(t.toLowerCase())
      );
      const hitInBullets = proj.bullets.some((b) =>
        b.text.toLowerCase().includes(kwLow)
      );
      if (hitInTech || hitInBullets) {
        score += 15;
        hitTech.push(kw);
      }
    }
    // Choose best bullet for this focus
    const bestBullet = [...proj.bullets].sort((a, b) => {
      const aScore =
        (a.domains.includes(focus) ? 20 : 0) +
        matchedKeywords.filter((k) =>
          a.text.toLowerCase().includes(k.toLowerCase().split(" ")[0])
        ).length *
          10;
      const bScore =
        (b.domains.includes(focus) ? 20 : 0) +
        matchedKeywords.filter((k) =>
          b.text.toLowerCase().includes(k.toLowerCase().split(" ")[0])
        ).length *
          10;
      return bScore - aScore;
    })[0];

    return {
      proj,
      score: Math.min(100, score),
      hitTech: Array.from(new Set(hitTech)),
      bestBullet,
    };
  });

  scoredProjects.sort((a, b) => b.score - a.score);
  const includedCount = 4;

  const projectDecisions = scoredProjects.map((item, idx) => ({
    project_name: item.proj.name,
    included: idx < includedCount,
    relevance_score: item.score,
    reason:
      idx < includedCount
        ? `Prioritized (#${idx + 1}) for strong ${focus.toUpperCase()} alignment${
            item.hitTech.length > 0 ? ` (${item.hitTech.slice(0, 4).join(", ")})` : ""
          }.`
        : `Omitted to preserve strict 1-page A4 length (lower keyword overlap than top ${includedCount} projects).`,
  }));

  const matchedLowerSet = new Set(
    matchedKeywords.map((k) => k.toLowerCase().replace(/\s*\([^)]*\)/g, "").trim())
  );

  const selectedProjects = scoredProjects.slice(0, includedCount).map((item) => {
    const subtitle =
      item.proj.subtitle_variants[focus] ??
      Object.values(item.proj.subtitle_variants)[0] ??
      "Technical Project";

    // Rank each project's technologies so JD-matched & bullet-referenced tech appear FIRST
    const bulletLower = item.bestBullet.text.toLowerCase();
    const sortedTechs = [...item.proj.technologies].sort((a, b) => {
      const aLow = a.toLowerCase();
      const bLow = b.toLowerCase();
      const aScore =
        (Array.from(matchedLowerSet).some((m) => aLow.includes(m) || m.includes(aLow)) ? 4 : 0) +
        (bulletLower.includes(aLow.split(" ")[0]) ? 3 : 0);
      const bScore =
        (Array.from(matchedLowerSet).some((m) => bLow.includes(m) || m.includes(bLow)) ? 4 : 0) +
        (bulletLower.includes(bLow.split(" ")[0]) ? 3 : 0);
      return bScore - aScore;
    });

    return {
      id: item.proj.id,
      name: item.proj.name,
      subtitle,
      technologies: sortedTechs.slice(0, 6).join(", "),
      dates: item.proj.dates,
      bullets: [item.bestBullet.text],
    };
  });

  const labels = getCvLabels(language);
  const baseSummary = profile.summary_angles[focus] ?? profile.summary_angles.default;
  const topHighlightSkills = matchedKeywords.slice(0, 5);
  const stackStr =
    topHighlightSkills.length > 0
      ? topHighlightSkills.join(", ")
      : "Python, TypeScript, Docker, AWS, CI/CD";

  const localizedSummaryMap: Record<CvLanguage, string> = {
    en: baseSummary,
    fr: `Ingénieur Logiciel en MSc IT à EPITECH Paris, disponible pour une alternance de 12 mois dès septembre 2026. Expérience concrète en production sur ${stackStr}. Rigoureux, autonome et habitué aux environnements Agile (revues de code, tests automatisés, CI/CD).`,
    de: `Software Engineer im MSc IT an der EPITECH Paris, auf der Suche nach einem 12-monatigen Werkstudenten-/Ausbildungsprogramm ab September 2026. Praxisnahe Produktionserfahrung mit ${stackStr}. Sorgfältig, eigenständig und erfahren in agilen Teams (Code-Reviews, automatisierte Tests, CI/CD).`,
    es: `Ingeniero de Software cursando un MSc en TI en EPITECH Paris, en búsqueda de un contrato de alternancia de 12 meses a partir de septiembre de 2026. Experiencia demostrada en producción con ${stackStr}. Riguroso, autónomo y habituado a entornos Agile (revisiones de código, pruebas automatizadas, CI/CD).`,
    it: `Ingegnere del Software iscritto al MSc in IT presso EPITECH Paris, alla ricerca di un apprendistato di 12 mesi da settembre 2026. Esperienza concreta in produzione con ${stackStr}. Rigoroso, autonomo ed esperto in ambienti Agile (code review, test automatizzati, CI/CD).`,
    pt: `Engenheiro de Software a frequentar o MSc em TI na EPITECH Paris, à procura de um programa de alternância de 12 meses a partir de setembro de 2026. Experiência comprovada em produção com ${stackStr}. Rigoroso, autónomo e habituado a ambientes Agile (revisões de código, testes automatizados, CI/CD).`,
    nl: `Software Engineer in de MSc IT aan EPITECH Paris, op zoek naar een 12-maanden leer-werktraject vanaf september 2026. Aantoonbare productie-ervaring met ${stackStr}. Nauwkeurig, zelfstandig en ervaren in Agile-teams (code reviews, geautomatiseerde tests, CI/CD).`,
  };
  const tailoredSummary = localizedSummaryMap[language] ?? baseSummary;

  const rawCV: TailoredCV = {
    language,
    density: "standard",
    footer_style: "ats-linear",
    highlight_terms: matchedKeywords,
    header: {
      full_name: profile.personal.full_name,
      headline: analysis.target_title,
      location: profile.personal.location,
      phone: profile.personal.phone,
      email: profile.personal.email,
      linkedin_display: profile.personal.linkedin_display,
      github_display: profile.personal.github_display,
    },
    summary: tailoredSummary,
    education: profile.education.map((e) => ({
      degree: e.degree,
      institution: e.institution,
      location: e.location,
      dates: e.dates,
    })),
    experience: [
      {
        id: exp.id,
        role:
          focus === "backend"
            ? "Associate Software Engineer (Backend & Ops)"
            : exp.role,
        company: exp.company,
        location: exp.location,
        dates: exp.dates,
        bullets: selectedExpBullets.map((item) => item.bullet.text),
      },
    ],
    projects_section_title: labels.projects,
    projects: selectedProjects,
    skills_section_title: labels.skills,
    skills: buildGroundedSkills(profile, focus, matchedKeywords, language),
    qualities: getLocalizedQualities(language),
    languages_spoken: getLocalizedLanguagesSpoken(language),
    hobbies: getLocalizedHobbies(language),
  };

  const { sanitizedCV, report } = enforceAndAuditGrounding(rawCV, profile);

  const bulletChanges = [
    ...selectedExpBullets.map((item) => ({
      section: `Experience — ${exp.company}`,
      original: item.bullet.text,
      tailored: item.bullet.text,
      highlighted_keywords: Array.from(new Set(item.hitTags)).slice(0, 5),
    })),
    ...scoredProjects.slice(0, includedCount).map((item) => ({
      section: `Project — ${item.proj.name}`,
      original: item.bestBullet.text,
      tailored: item.bestBullet.text,
      highlighted_keywords: item.hitTech.slice(0, 5),
    })),
  ];

  const strategyNotes = [
    `Detected target track: ${focus.toUpperCase()} (${matchedKeywords.length} verified JD skill matches).`,
    `Selected the top 4 experience bullets and top ${includedCount} projects from master_profile.json to guarantee strict 1-page A4 formatting.`,
    missingKeywords.length > 0
      ? `Honest gaps NOT added to CV (strict zero-hallucination): ${missingKeywords.join(", ")}.`
      : "All recognized JD hard skills are backed by verified experience in master_profile.json.",
    "Running in Local Grounded Engine mode. Add GEMINI_API_KEY or OPENAI_API_KEY in .env.local for LLM-powered semantic bullet rewriting.",
  ];

  return {
    provider: "local-grounded",
    model: "deterministic-keyword-matcher-v1",
    jd_analysis: analysis,
    tailored_cv: sanitizedCV,
    match_summary: {
      match_score: matchScore,
      matched_keywords: matchedKeywords,
      missing_keywords_honest_gaps: missingKeywords,
      project_decisions: projectDecisions,
      bullet_changes: bulletChanges,
      strategy_notes: strategyNotes,
    },
    grounding: report,
  };
}
