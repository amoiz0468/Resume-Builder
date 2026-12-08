import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
  Font,
  renderToBuffer,
} from "@react-pdf/renderer";
import { PDFDocument } from "pdf-lib";
import type { TailoredCV } from "@/types/cv";
import { tokenizeBoldSegments } from "./text-format";
import { getCvLabels } from "./i18n";

// Disable automatic mid-word hyphenation so ATS parsers never split words (e.g. "auto- mated")
Font.registerHyphenationCallback((word) => [word]);

interface ScalePreset {
  pagePaddingV: number;
  pagePaddingH: number;
  nameSize: number;
  headlineSize: number;
  contactSize: number;
  sectionTitleSize: number;
  bodySize: number;
  lineHeight: number;
  sectionGap: number;
  bulletGap: number;
  projectGap: number;
}

const SCALE_PRESETS: ScalePreset[] = [
  // Preset 0: Rich Executive A4 — fills ~90–95% of A4 cleanly with zero wasted bottom space
  {
    pagePaddingV: 26,
    pagePaddingH: 34,
    nameSize: 19.5,
    headlineSize: 10.6,
    contactSize: 9.2,
    sectionTitleSize: 10.4,
    bodySize: 9.7,
    lineHeight: 1.33,
    sectionGap: 8.5,
    bulletGap: 3.0,
    projectGap: 5.5,
  },
  // Preset 1: Balanced A4
  {
    pagePaddingV: 23,
    pagePaddingH: 31,
    nameSize: 18.5,
    headlineSize: 10.2,
    contactSize: 8.9,
    sectionTitleSize: 10.0,
    bodySize: 9.3,
    lineHeight: 1.29,
    sectionGap: 7.0,
    bulletGap: 2.4,
    projectGap: 4.5,
  },
  // Preset 2: Compact A4
  {
    pagePaddingV: 19,
    pagePaddingH: 28,
    nameSize: 17.5,
    headlineSize: 9.7,
    contactSize: 8.6,
    sectionTitleSize: 9.5,
    bodySize: 8.8,
    lineHeight: 1.24,
    sectionGap: 5.5,
    bulletGap: 1.8,
    projectGap: 3.6,
  },
  // Preset 3: Dense fail-safe (still strictly 1 page even if user adds extra bullets)
  {
    pagePaddingV: 15,
    pagePaddingH: 24,
    nameSize: 16.0,
    headlineSize: 9.1,
    contactSize: 8.1,
    sectionTitleSize: 8.9,
    bodySize: 8.2,
    lineHeight: 1.18,
    sectionGap: 4.0,
    bulletGap: 1.2,
    projectGap: 2.6,
  },
];

function createStyles(s: ScalePreset) {
  return StyleSheet.create({
    page: {
      fontFamily: "Times-Roman",
      fontSize: s.bodySize,
      lineHeight: s.lineHeight,
      color: "#111827",
      paddingTop: s.pagePaddingV,
      paddingBottom: s.pagePaddingV,
      paddingHorizontal: s.pagePaddingH,
      backgroundColor: "#ffffff",
    },
    header: {
      alignItems: "center",
      marginBottom: s.sectionGap * 0.65,
    },
    name: {
      fontFamily: "Times-Bold",
      fontSize: s.nameSize,
      lineHeight: 1.18,
      letterSpacing: 1.3,
      textTransform: "uppercase",
      color: "#0f172a",
      marginBottom: 4,
    },
    headline: {
      fontFamily: "Times-Bold",
      fontSize: s.headlineSize,
      lineHeight: 1.25,
      color: "#1e293b",
      marginBottom: 2.5,
      textAlign: "center",
    },
    location: {
      fontSize: s.contactSize,
      lineHeight: 1.25,
      color: "#334155",
      marginBottom: 2.5,
    },
    contactRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      alignItems: "center",
      fontSize: s.contactSize,
      lineHeight: 1.25,
      color: "#1f2937",
    },
    contactLink: {
      color: "#1f2937",
      textDecoration: "none",
    },
    contactSep: {
      marginHorizontal: 6,
      color: "#64748b",
    },
    section: {
      marginTop: s.sectionGap,
    },
    sectionHeading: {
      fontFamily: "Times-Bold",
      fontSize: s.sectionTitleSize,
      lineHeight: 1.2,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      color: "#0f172a",
      borderBottomWidth: 0.9,
      borderBottomColor: "#0f172a",
      paddingBottom: 2,
      marginBottom: 4.5,
    },
    summaryText: {
      textAlign: "left",
    },
    rowBetween: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
    },
    boldText: {
      fontFamily: "Times-Bold",
      color: "#0f172a",
    },
    italicText: {
      fontFamily: "Times-Italic",
      color: "#334155",
    },
    boldItalicText: {
      fontFamily: "Times-BoldItalic",
      color: "#1e293b",
    },
    eduItem: {
      marginBottom: 3.5,
    },
    expItem: {
      marginBottom: 3,
    },
    expSubRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: 2.5,
    },
    bulletList: {
      marginTop: 1.5,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: s.bulletGap,
      paddingLeft: 5,
    },
    bulletGlyph: {
      width: 10,
      fontFamily: "Times-Bold",
      color: "#111827",
    },
    bulletBody: {
      flex: 1,
      textAlign: "left",
    },
    projectItem: {
      marginBottom: s.projectGap,
    },
    projectHeaderLine: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: 1.5,
    },
    projectTitleWrap: {
      flex: 1,
      paddingRight: 8,
    },
    projectDates: {
      fontFamily: "Times-Italic",
      color: "#334155",
      fontSize: s.bodySize - 0.3,
    },
    skillRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: s.bulletGap,
      paddingLeft: 5,
    },
    // ATS Single-Column Additional Info section (100% linear reading order)
    additionalRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: s.bulletGap * 0.9,
      paddingLeft: 5,
    },
    // Optional classic 3-column bottom grid
    bottomGrid: {
      flexDirection: "row",
      marginTop: s.sectionGap,
      gap: 16,
    },
    bottomCol: {
      flex: 1,
    },
    bottomColHeading: {
      fontFamily: "Times-Bold",
      fontSize: s.sectionTitleSize - 0.5,
      lineHeight: 1.2,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      color: "#0f172a",
      borderBottomWidth: 0.9,
      borderBottomColor: "#0f172a",
      paddingBottom: 2,
      marginBottom: 3.5,
    },
    bottomItem: {
      marginBottom: 1.5,
      fontSize: s.bodySize - 0.3,
    },
  });
}

function RichPdfText({
  text,
  highlights,
  boldStyle,
}: {
  text: string;
  highlights: string[];
  boldStyle: { fontFamily: string; color?: string };
}) {
  const segments = tokenizeBoldSegments(text, highlights);
  return (
    <>
      {segments.map((seg, i) =>
        seg.bold ? (
          <Text key={i} style={boldStyle}>
            {seg.text}
          </Text>
        ) : (
          <Text key={i}>{seg.text}</Text>
        )
      )}
    </>
  );
}

function CvPdfDocument({
  cv,
  preset,
}: {
  cv: TailoredCV;
  preset: ScalePreset;
}) {
  const styles = createStyles(preset);
  const highlights = cv.highlight_terms ?? [];
  const labels = getCvLabels(cv.language);

  const linkedinHref = cv.header.linkedin_display.startsWith("http")
    ? cv.header.linkedin_display
    : `https://${cv.header.linkedin_display}`;
  const githubHref = cv.header.github_display.startsWith("http")
    ? cv.header.github_display
    : `https://${cv.header.github_display}`;

  const useThreeColumns = cv.footer_style === "three-column";

  return (
    <Document
      title={`${cv.header.full_name} - CV`}
      author={cv.header.full_name}
      subject={cv.header.headline}
    >
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{cv.header.full_name}</Text>
          <Text style={styles.headline}>{cv.header.headline}</Text>
          <Text style={styles.location}>{cv.header.location}</Text>
          <View style={styles.contactRow}>
            <Text>{cv.header.phone}</Text>
            <Text style={styles.contactSep}>|</Text>
            <Link src={`mailto:${cv.header.email}`} style={styles.contactLink}>
              {cv.header.email}
            </Link>
            <Text style={styles.contactSep}>|</Text>
            <Link src={linkedinHref} style={styles.contactLink}>
              {cv.header.linkedin_display}
            </Link>
            <Text style={styles.contactSep}>|</Text>
            <Link src={githubHref} style={styles.contactLink}>
              {cv.header.github_display}
            </Link>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>{labels.summary}</Text>
          <Text style={styles.summaryText}>
            <RichPdfText
              text={cv.summary}
              highlights={highlights}
              boldStyle={styles.boldText}
            />
          </Text>
        </View>

        {/* Education */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>{labels.education}</Text>
          {cv.education.map((edu, idx) => (
            <View
              key={idx}
              style={idx === cv.education.length - 1 ? undefined : styles.eduItem}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.boldText}>{edu.degree}</Text>
                <Text style={styles.boldText}>{edu.dates}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.italicText}>{edu.institution}</Text>
                <Text style={styles.italicText}>{edu.location}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Professional Experience */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>{labels.experience}</Text>
          {cv.experience.map((exp) => (
            <View key={exp.id} style={styles.expItem}>
              <View style={styles.rowBetween}>
                <Text style={styles.boldText}>{exp.role}</Text>
                <Text style={styles.boldText}>{exp.dates}</Text>
              </View>
              <View style={styles.expSubRow}>
                <Text style={styles.italicText}>{exp.company}</Text>
                <Text style={styles.italicText}>{exp.location}</Text>
              </View>
              <View style={styles.bulletList}>
                {exp.bullets.map((b, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletGlyph}>•</Text>
                    <Text style={styles.bulletBody}>
                      <RichPdfText
                        text={b}
                        highlights={highlights}
                        boldStyle={styles.boldText}
                      />
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Projects */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>{cv.projects_section_title}</Text>
          {cv.projects.map((proj, pIdx) => (
            <View
              key={proj.id}
              style={pIdx === cv.projects.length - 1 ? undefined : styles.projectItem}
            >
              <View style={styles.projectHeaderLine}>
                <Text style={styles.projectTitleWrap}>
                  <Text style={styles.boldText}>
                    {proj.name} – {proj.subtitle}
                  </Text>
                  <Text> | </Text>
                  <Text style={styles.boldItalicText}>{proj.technologies}</Text>
                </Text>
                {proj.dates ? (
                  <Text style={styles.projectDates}>{proj.dates}</Text>
                ) : null}
              </View>
              <View style={styles.bulletList}>
                {proj.bullets.map((b, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletGlyph}>•</Text>
                    <Text style={styles.bulletBody}>
                      <RichPdfText
                        text={b}
                        highlights={highlights}
                        boldStyle={styles.boldText}
                      />
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Technical Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>{cv.skills_section_title}</Text>
          {cv.skills.map((group, idx) => (
            <View key={idx} style={styles.skillRow}>
              <Text style={styles.bulletGlyph}>•</Text>
              <Text style={styles.bulletBody}>
                <Text style={styles.boldText}>{group.category}: </Text>
                {group.items}
              </Text>
            </View>
          ))}
        </View>

        {/* Footer: ATS Linear Single-Column (default) OR Classic 3-Column */}
        {useThreeColumns ? (
          <View style={styles.bottomGrid}>
            <View style={styles.bottomCol}>
              <Text style={styles.bottomColHeading}>{labels.qualities}</Text>
              {cv.qualities.map((q, idx) => (
                <Text key={idx} style={styles.bottomItem}>
                  • {q}
                </Text>
              ))}
            </View>
            <View style={styles.bottomCol}>
              <Text style={styles.bottomColHeading}>{labels.languages}</Text>
              {cv.languages_spoken.map((l, idx) => (
                <Text key={idx} style={styles.bottomItem}>
                  {l}
                </Text>
              ))}
            </View>
            <View style={styles.bottomCol}>
              <Text style={styles.bottomColHeading}>{labels.hobbies}</Text>
              {cv.hobbies.map((h, idx) => (
                <Text key={idx} style={styles.bottomItem}>
                  {h}
                </Text>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>{labels.additional}</Text>
            <View style={styles.additionalRow}>
              <Text style={styles.bulletGlyph}>•</Text>
              <Text style={styles.bulletBody}>
                <Text style={styles.boldText}>{labels.languagesLabel}: </Text>
                {cv.languages_spoken.join("  |  ")}
              </Text>
            </View>
            <View style={styles.additionalRow}>
              <Text style={styles.bulletGlyph}>•</Text>
              <Text style={styles.bulletBody}>
                <Text style={styles.boldText}>{labels.strengthsLabel}: </Text>
                {cv.qualities.join("  •  ")}
              </Text>
            </View>
            <View style={styles.additionalRow}>
              <Text style={styles.bulletGlyph}>•</Text>
              <Text style={styles.bulletBody}>
                <Text style={styles.boldText}>{labels.hobbiesLabel}: </Text>
                {cv.hobbies.join("  •  ")}
              </Text>
            </View>
          </View>
        )}
      </Page>
    </Document>
  );
}

/**
 * Renders the CV to an A4 PDF buffer and verifies with pdf-lib that the output
 * fits strictly on 1 page — choosing the richest executive preset that fits on 1 page.
 */
export async function renderGuaranteedSinglePagePdf(cv: TailoredCV): Promise<{
  buffer: Buffer;
  pageCount: number;
  presetUsed: number;
}> {
  const startIdx = cv.density === "compact" ? 2 : 0;
  let lastBuffer: Buffer | null = null;
  let lastPageCount = 1;
  let presetUsed = startIdx;

  for (let i = startIdx; i < SCALE_PRESETS.length; i++) {
    const buffer = await renderToBuffer(
      <CvPdfDocument cv={cv} preset={SCALE_PRESETS[i]} />
    );
    const pdfDoc = await PDFDocument.load(buffer);
    const pageCount = pdfDoc.getPageCount();
    lastBuffer = buffer;
    lastPageCount = pageCount;
    presetUsed = i;

    if (pageCount === 1) {
      return { buffer, pageCount, presetUsed };
    }
  }

  return {
    buffer: lastBuffer!,
    pageCount: lastPageCount,
    presetUsed,
  };
}
