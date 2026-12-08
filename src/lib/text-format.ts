export interface TextSegment {
  text: string;
  bold: boolean;
}

const ALWAYS_HIGHLIGHT_PATTERNS = [
  "Project Lead:",
  "Chef de projet :",
  "GitLab CI/CD",
  "GitLab CI",
  "GitHub Actions YAML",
  "GitHub Actions",
  "CI/CD pipelines",
  "CI/CD",
  "Docker Compose",
  "Docker",
  "Kubernetes",
  "Terraform",
  "SonarQube",
  "DORA Metrics",
  "gitStream",
  "Shell/Bash",
  "Bash",
  "Python",
  "TypeScript",
  "JavaScript",
  "FastAPI",
  "Django REST",
  "Django",
  "Node.js",
  "React 18",
  "React Native",
  "React",
  "Vue 3",
  "Elixir/Phoenix",
  "Elixir",
  "PostgreSQL/PostGIS",
  "PostgreSQL",
  "DynamoDB",
  "MongoDB",
  "Redis",
  "LangGraph",
  "LangChain",
  "Anthropic API (Claude)",
  "Anthropic",
  "OpenAI API",
  "OpenAI",
  "Gemini Pro",
  "Claude Code",
  "RESTful APIs",
  "REST APIs",
  "WebSockets",
  "JWT/RBAC",
  "JWT",
  "RBAC",
  "AWS (EC2, S3, Lambda)",
  "AWS Lambda",
  "AWS",
  "GCP",
  "Nginx",
  "Linux",
  "Stripe",
  "Celery",
  "pytest",
  "Postman",
  "Dialogflow",
  "RAG",
  "SAST",
  "Software Factory",
  "DevSecOps",
  "Agile/Scrum",
  "EPITECH Paris",
];

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Strips markdown **bold** markers into clean plain text (for inline editing).
 */
export function stripBoldMarkers(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}

/**
 * Splits a CV sentence into plain and bold segments:
 * 1) Respects any explicit **bold** markdown markers.
 * 2) Automatically bolds JD-matched verified technologies, core stack keywords,
 *    and quantitative metrics (e.g. 70%, 90%+, 12-month) for fast recruiter scanning
 *    while preserving linear ATS text extraction.
 */
export function tokenizeBoldSegments(
  rawText: string,
  extraKeywords: string[] = []
): TextSegment[] {
  if (!rawText) return [];

  // Step 1: Parse explicit **bold** spans first
  const explicitParts: TextSegment[] = [];
  const boldRegex = /\*\*([^*]+)\*\*/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = boldRegex.exec(rawText)) !== null) {
    if (match.index > lastIdx) {
      explicitParts.push({ text: rawText.slice(lastIdx, match.index), bold: false });
    }
    explicitParts.push({ text: match[1], bold: true });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < rawText.length) {
    explicitParts.push({ text: rawText.slice(lastIdx), bold: false });
  }

  // Build deduplicated regex of highlight terms sorted longest-first
  const combinedTerms = Array.from(
    new Set(
      [...extraKeywords, ...ALWAYS_HIGHLIGHT_PATTERNS]
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  const termPattern = combinedTerms.map(escapeRegex).join("|");
  // Match either quantitative metrics (e.g. 70%, 70%+, 90%+, 12-month) or exact keyword tokens
  const highlightRegex = new RegExp(
    `(\\b\\d+%\\+?|\\b\\d+-month\\b|(?:(?<![A-Za-z0-9_])(?:${termPattern})(?![A-Za-z0-9_])))`,
    "g"
  );

  const finalSegments: TextSegment[] = [];
  for (const part of explicitParts) {
    if (part.bold) {
      finalSegments.push(part);
      continue;
    }
    let idx = 0;
    let m: RegExpExecArray | null;
    highlightRegex.lastIndex = 0;
    while ((m = highlightRegex.exec(part.text)) !== null) {
      if (m.index > idx) {
        finalSegments.push({ text: part.text.slice(idx, m.index), bold: false });
      }
      finalSegments.push({ text: m[0], bold: true });
      idx = m.index + m[0].length;
    }
    if (idx < part.text.length) {
      finalSegments.push({ text: part.text.slice(idx), bold: false });
    }
  }

  // Merge adjacent segments with same bold flag
  const merged: TextSegment[] = [];
  for (const seg of finalSegments) {
    if (!seg.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.bold === seg.bold) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }

  return merged;
}
