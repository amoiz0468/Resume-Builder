# CV Tailor Studio — ATS Single-Page Resume Builder

A full-stack Next.js (TypeScript) application that tailors a single-page A4 ATS-friendly CV to any target Job Description while enforcing **strict grounding (zero hallucination)** against `data/master_profile.json`.

## Key Features
- **Single Source of Truth (`data/master_profile.json`):** Factual experience, education, projects, metrics, and verified skills extracted from your base CVs.
- **3-Step Tailoring Pipeline (`/api/tailor`):**
  1. Extracts hard skills, soft skills, and core responsibilities from the JD.
  2. Ranks and selects the most relevant projects and experience bullets from `master_profile.json`.
  3. Rewrites bullets using exact JD terminology where factually accurate, then audits the output through a deterministic anti-hallucination guardrail (`src/lib/grounding-guard.ts`).
- **Dual Engine Support:**
  - **Google Gemini (`@google/genai`)** when `GEMINI_API_KEY` is configured in `.env.local` (recommended).
  - **OpenAI (`openai`)** when `OPENAI_API_KEY` is configured in `.env.local`.
  - **Built-in Grounded Local Engine** when no API key is configured, so the app works immediately out of the box.
- **Live Split-Screen A4 Preview & Inline Editing:** Click any line, summary, bullet, or skill directly on the A4 sheet to edit before exporting, with live single-page fill monitoring.
- **Guaranteed 1-Page ATS Export:**
  - **PDF (`/api/export-pdf`):** Rendered via `@react-pdf/renderer` with selectable vector text and verified by `pdf-lib` to fit strictly on 1 A4 page (auto-adjusting typography density if needed).
  - **LaTeX (`/api/export-tex`):** Clean, ready-to-compile `.tex` source.
  - **JD Upload (`/api/parse-jd`):** Upload `.pdf`, `.txt`, or `.md` Job Descriptions directly.

## Getting Started

1. Copy `.env.example` to `.env.local` and add your Gemini or OpenAI API key (optional — works offline via Grounded Local Engine without a key):
   ```bash
   cp .env.example .env.local
   ```

2. Install dependencies & run the dev server:
   ```bash
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).
