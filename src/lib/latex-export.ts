import type { TailoredCV } from "@/types/cv";
import { tokenizeBoldSegments } from "./text-format";
import { getCvLabels } from "./i18n";

function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

function formatRichLatex(text: string, highlights: string[]): string {
  return tokenizeBoldSegments(text, highlights)
    .map((seg) =>
      seg.bold ? `\\textbf{${escapeLatex(seg.text)}}` : escapeLatex(seg.text)
    )
    .join("");
}

export function generateLatexSource(cv: TailoredCV): string {
  const highlights = cv.highlight_terms ?? [];
  const rawLabels = getCvLabels(cv.language);

  const labels = {
    summary: escapeLatex(rawLabels.summary),
    education: escapeLatex(rawLabels.education),
    experience: escapeLatex(rawLabels.experience),
    additional: escapeLatex(rawLabels.additional),
    qualities: escapeLatex(rawLabels.qualities),
    languages: escapeLatex(rawLabels.languages),
    hobbies: escapeLatex(rawLabels.hobbies),
    strengthsLabel: escapeLatex(rawLabels.strengthsLabel),
    languagesLabel: escapeLatex(rawLabels.languagesLabel),
    hobbiesLabel: escapeLatex(rawLabels.hobbiesLabel),
  };

  const eduBlock = cv.education
    .map(
      (e) =>
        `\\textbf{${escapeLatex(e.degree)}} \\hfill \\textbf{${escapeLatex(e.dates)}} \\\\\n\\textit{${escapeLatex(e.institution)}} \\hfill \\textit{${escapeLatex(e.location)}}`
    )
    .join(" \\\\[2pt]\n");

  const expBlock = cv.experience
    .map((exp) => {
      const bullets = exp.bullets
        .map((b) => `  \\item ${formatRichLatex(b, highlights)}`)
        .join("\n");
      return `\\textbf{${escapeLatex(exp.role)}} \\hfill \\textbf{${escapeLatex(exp.dates)}} \\\\\n\\textit{${escapeLatex(exp.company)}} \\hfill \\textit{${escapeLatex(exp.location)}}\n\\begin{itemize}[leftmargin=1.2em, itemsep=1.5pt, topsep=2pt, parsep=0pt]\n${bullets}\n\\end{itemize}`;
    })
    .join("\n\\vspace{4pt}\n");

  const projBlock = cv.projects
    .map((p) => {
      const bullets = p.bullets
        .map((b) => `  \\item ${formatRichLatex(b, highlights)}`)
        .join("\n");
      const dateStr = p.dates ? ` \\hfill \\textit{${escapeLatex(p.dates)}}` : "";
      return `\\textbf{${escapeLatex(p.name)} -- ${escapeLatex(p.subtitle)}} $|$ \\textit{\\textbf{${escapeLatex(p.technologies)}}}${dateStr}\n\\begin{itemize}[leftmargin=1.2em, itemsep=1pt, topsep=1.5pt, parsep=0pt]\n${bullets}\n\\end{itemize}`;
    })
    .join("\n\\vspace{2pt}\n");

  const skillsBlock = cv.skills
    .map(
      (s) =>
        `  \\item \\textbf{${escapeLatex(s.category)}:} ${escapeLatex(s.items)}`
    )
    .join("\n");

  const footerBlock =
    cv.footer_style === "three-column"
      ? `\\vspace{4pt}
\\noindent
\\begin{tabularx}{\\textwidth}{@{} X X X @{}}
  \\textbf{${labels.qualities}} & \\textbf{${labels.languages}} & \\textbf{${labels.hobbies}} \\\\
  \\hline \\\\[-8pt]
  \\parbox[t]{\\linewidth}{${cv.qualities.map((q) => `$\\bullet$ ${escapeLatex(q)}`).join(" \\\\\n")}} &
  \\parbox[t]{\\linewidth}{${cv.languages_spoken.map((l) => escapeLatex(l)).join(" \\\\\n")}} &
  \\parbox[t]{\\linewidth}{${cv.hobbies.map((h) => escapeLatex(h)).join(" \\\\\n")}}
\\end{tabularx}`
      : `\\section{${labels.additional}}
\\begin{itemize}[leftmargin=1.2em, itemsep=1.5pt, topsep=2pt, parsep=0pt]
  \\item \\textbf{${labels.languagesLabel}:} ${cv.languages_spoken.map(escapeLatex).join(" $|$ ")}
  \\item \\textbf{${labels.strengthsLabel}:} ${cv.qualities.map(escapeLatex).join(" $\\cdot$ ")}
  \\item \\textbf{${labels.hobbiesLabel}:} ${cv.hobbies.map(escapeLatex).join(" $\\cdot$ ")}
\\end{itemize}`;

  return `\\documentclass[a4paper,10pt]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{lmodern}
\\usepackage[left=1.2cm, right=1.2cm, top=1.0cm, bottom=1.0cm]{geometry}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage[hidelinks]{hyperref}
\\usepackage{tabularx}
\\usepackage[none]{hyphenat}

\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\raggedright

\\titleformat{\\section}{\\bfseries\\normalsize\\uppercase}{}{0em}{}[\\titlerule]
\\titlespacing{\\section}{0pt}{7pt}{3pt}

\\begin{document}

\\begin{center}
  {\\LARGE\\scshape\\bfseries ${escapeLatex(cv.header.full_name)}} \\\\[4pt]
  \\textbf{${escapeLatex(cv.header.headline)}} \\\\[2pt]
  ${escapeLatex(cv.header.location)} \\\\[2pt]
  ${escapeLatex(cv.header.phone)} \\quad $|$ \\quad
  \\href{mailto:${escapeLatex(cv.header.email)}}{${escapeLatex(cv.header.email)}} \\quad $|$ \\quad
  \\href{https://${escapeLatex(cv.header.linkedin_display)}}{${escapeLatex(cv.header.linkedin_display)}} \\quad $|$ \\quad
  \\href{https://${escapeLatex(cv.header.github_display)}}{${escapeLatex(cv.header.github_display)}}
\\end{center}

\\section{${labels.summary}}
${formatRichLatex(cv.summary, highlights)}

\\section{${labels.education}}
${eduBlock}

\\section{${labels.experience}}
${expBlock}

\\section{${escapeLatex(cv.projects_section_title)}}
${projBlock}

\\section{${escapeLatex(cv.skills_section_title)}}
\\begin{itemize}[leftmargin=1.2em, itemsep=1.5pt, topsep=2pt, parsep=0pt]
${skillsBlock}
\\end{itemize}

${footerBlock}

\\end{document}
`;
}
