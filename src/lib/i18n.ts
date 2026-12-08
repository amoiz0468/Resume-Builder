export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", promptName: "English" },
  { code: "fr", name: "French", nativeName: "Français", promptName: "French (Français)" },
  { code: "de", name: "German", nativeName: "Deutsch", promptName: "German (Deutsch)" },
  { code: "es", name: "Spanish", nativeName: "Español", promptName: "Spanish (Español)" },
  { code: "it", name: "Italian", nativeName: "Italiano", promptName: "Italian (Italiano)" },
  { code: "pt", name: "Portuguese", nativeName: "Português", promptName: "Portuguese (Português)" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", promptName: "Dutch (Nederlands)" },
] as const;

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export interface CvLabels {
  summary: string;
  education: string;
  experience: string;
  projects: string;
  skills: string;
  additional: string;
  qualities: string;
  languages: string;
  hobbies: string;
  languagesLabel: string;
  strengthsLabel: string;
  hobbiesLabel: string;
}

export const CV_LABELS: Record<SupportedLanguageCode, CvLabels> = {
  en: {
    summary: "SUMMARY",
    education: "EDUCATION",
    experience: "PROFESSIONAL EXPERIENCE",
    projects: "PROJECTS",
    skills: "TECHNICAL SKILLS",
    additional: "LANGUAGES & ADDITIONAL INFORMATION",
    qualities: "QUALITIES",
    languages: "LANGUAGES",
    hobbies: "HOBBIES",
    languagesLabel: "Languages",
    strengthsLabel: "Core Strengths",
    hobbiesLabel: "Interests",
  },
  fr: {
    summary: "PROFIL",
    education: "FORMATION",
    experience: "EXPÉRIENCE PROFESSIONNELLE",
    projects: "PROJETS TECHNIQUES",
    skills: "COMPÉTENCES TECHNIQUES",
    additional: "LANGUES & INFORMATIONS COMPLÉMENTAIRES",
    qualities: "QUALITÉS",
    languages: "LANGUES",
    hobbies: "LOISIRS",
    languagesLabel: "Langues",
    strengthsLabel: "Qualités Clés",
    hobbiesLabel: "Centres d'intérêt",
  },
  de: {
    summary: "PROFIL",
    education: "AUSBILDUNG",
    experience: "BERUFSERFAHRUNG",
    projects: "PROJEKTE",
    skills: "TECHNISCHE KENNTNISSE",
    additional: "SPRACHEN & WEITERE ANGABEN",
    qualities: "STÄRKEN",
    languages: "SPRACHEN",
    hobbies: "INTERESSEN",
    languagesLabel: "Sprachen",
    strengthsLabel: "Kernkompetenzen",
    hobbiesLabel: "Interessen",
  },
  es: {
    summary: "PERFIL PROFESIONAL",
    education: "FORMACIÓN ACADÉMICA",
    experience: "EXPERIENCIA PROFESIONAL",
    projects: "PROYECTOS",
    skills: "HABILIDADES TÉCNICAS",
    additional: "IDIOMAS E INFORMACIÓN ADICIONAL",
    qualities: "CUALIDADES",
    languages: "IDIOMAS",
    hobbies: "INTERESES",
    languagesLabel: "Idiomas",
    strengthsLabel: "Fortalezas Clave",
    hobbiesLabel: "Intereses",
  },
  it: {
    summary: "PROFILO",
    education: "ISTRUZIONE",
    experience: "ESPERIENZA PROFESSIONALE",
    projects: "PROGETTI",
    skills: "COMPETENZE TECNICHE",
    additional: "LINGUE E INFORMAZIONI AGGIUNTIVE",
    qualities: "QUALITÀ",
    languages: "LINGUE",
    hobbies: "INTERESSI",
    languagesLabel: "Lingue",
    strengthsLabel: "Punti di Forza",
    hobbiesLabel: "Interessi",
  },
  pt: {
    summary: "RESUMO PROFISSIONAL",
    education: "FORMAÇÃO ACADÉMICA",
    experience: "EXPERIÊNCIA PROFISSIONAL",
    projects: "PROJETOS",
    skills: "COMPETÊNCIAS TÉCNICAS",
    additional: "IDIOMAS E INFORMAÇÕES ADICIONAIS",
    qualities: "QUALIDADES",
    languages: "IDIOMAS",
    hobbies: "INTERESSES",
    languagesLabel: "Idiomas",
    strengthsLabel: "Pontos Fortes",
    hobbiesLabel: "Interesses",
  },
  nl: {
    summary: "PROFIEL",
    education: "OPLEIDING",
    experience: "WERKERVARING",
    projects: "PROJECTEN",
    skills: "TECHNISCHE VAARDIGHEDEN",
    additional: "TALEN & AANVULLENDE INFORMATIE",
    qualities: "KWALITEITEN",
    languages: "TALEN",
    hobbies: "INTERESSES",
    languagesLabel: "Talen",
    strengthsLabel: "Kernkwaliteiten",
    hobbiesLabel: "Interesses",
  },
};

export const LOCALIZED_LANGUAGES_SPOKEN: Record<SupportedLanguageCode, string[]> = {
  en: [
    "English (C1 – Fluent / Technical)",
    "French (B1.1 – Intermediate)",
    "Urdu (Native)",
  ],
  fr: [
    "Anglais (C1 – Courant / Technique)",
    "Français (B1.1 – Intermédiaire)",
    "Ourdou (Langue maternelle)",
  ],
  de: [
    "Englisch (C1 – Fließend / Technisch)",
    "Französisch (B1.1 – Mittelstufe)",
    "Urdu (Muttersprache)",
  ],
  es: [
    "Inglés (C1 – Fluido / Técnico)",
    "Francés (B1.1 – Intermedio)",
    "Urdu (Nativo)",
  ],
  it: [
    "Inglese (C1 – Fluente / Tecnico)",
    "Francese (B1.1 – Intermedio)",
    "Urdu (Madrelingua)",
  ],
  pt: [
    "Inglês (C1 – Fluente / Técnico)",
    "Francês (B1.1 – Intermédio)",
    "Urdu (Nativo)",
  ],
  nl: [
    "Engels (C1 – Vloeiend / Technisch)",
    "Frans (B1.1 – Gemiddeld)",
    "Urdu (Moedertaal)",
  ],
};

export const LOCALIZED_QUALITIES: Record<SupportedLanguageCode, string[]> = {
  en: [
    "Autonomy & Proactive Initiative",
    "Technical Rigor & Detail",
    "Ownership & Fast Learner",
    "Teamwork & Communication",
  ],
  fr: [
    "Autonomie & Initiative",
    "Rigueur & Curiosité Technique",
    "Force de Proposition",
    "Travail en Équipe & Communication",
  ],
  de: [
    "Eigenständigkeit & Eigeninitiative",
    "Technische Sorgfalt & Detailgenauigkeit",
    "Verantwortungsbewusstsein & Schnelle Auffassungsgabe",
    "Teamfähigkeit & Kommunikation",
  ],
  es: [
    "Autonomía e Iniciativa Proactiva",
    "Rigor Técnico y Atención al Detalle",
    "Responsabilidad y Aprendizaje Rápido",
    "Trabajo en Equipo y Comunicación",
  ],
  it: [
    "Autonomia e Iniziativa Proattiva",
    "Rigore Tecnico e Cura dei Dettagli",
    "Responsabilità e Rapido Apprendimento",
    "Lavoro di Squadra e Comunicazione",
  ],
  pt: [
    "Autonomia e Iniciativa Proativa",
    "Rigor Técnico e Atenção ao Detalhe",
    "Responsabilidade e Aprendizagem Rápida",
    "Trabalho em Equipa e Comunicação",
  ],
  nl: [
    "Zelfstandigheid & Proactief Initiatief",
    "Technische Nauwkeurigheid",
    "Eigenaarschap & Snelle Leerling",
    "Teamwerk & Communicatie",
  ],
};

export const LOCALIZED_HOBBIES: Record<SupportedLanguageCode, string[]> = {
  en: ["Poetry", "Photography", "Fitness & Gym"],
  fr: ["Poésie", "Photographie", "Sport & Fitness"],
  de: ["Poesie", "Fotografie", "Fitness & Kraftsport"],
  es: ["Poesía", "Fotografía", "Fitness y Deporte"],
  it: ["Poesia", "Fotografia", "Fitness e Palestra"],
  pt: ["Poesia", "Fotografia", "Fitness e Ginásio"],
  nl: ["Poëzie", "Fotografie", "Fitness & Sport"],
};

export function getLanguageMeta(code: string) {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0]
  );
}

export function getCvLabels(code: string): CvLabels {
  return CV_LABELS[(code as SupportedLanguageCode) in CV_LABELS ? (code as SupportedLanguageCode) : "en"];
}

export function getLocalizedLanguagesSpoken(code: string): string[] {
  return LOCALIZED_LANGUAGES_SPOKEN[
    (code as SupportedLanguageCode) in LOCALIZED_LANGUAGES_SPOKEN
      ? (code as SupportedLanguageCode)
      : "en"
  ];
}

export function getLocalizedQualities(code: string): string[] {
  return LOCALIZED_QUALITIES[
    (code as SupportedLanguageCode) in LOCALIZED_QUALITIES
      ? (code as SupportedLanguageCode)
      : "en"
  ];
}

export function getLocalizedHobbies(code: string): string[] {
  return LOCALIZED_HOBBIES[
    (code as SupportedLanguageCode) in LOCALIZED_HOBBIES
      ? (code as SupportedLanguageCode)
      : "en"
  ];
}
