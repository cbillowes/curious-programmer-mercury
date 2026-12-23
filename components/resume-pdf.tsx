import path from "node:path";
import { ReactNode } from "react";
import {
  Defs,
  Document,
  Font,
  LinearGradient,
  Link,
  Page,
  Rect,
  Stop,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";

import { getProfileSummary, PROFILE_CONTACTS, PROFILE_HEADLINE, PROFILE_NAME } from "@/lib/profile";
import type { ResumeEntry } from "@/lib/resume";

/** How many of the latest roles are described; the others are only listed. */
const DESCRIBED_ROLES = 3;

/** The width between the page's margins, in points: A4 is 595 wide. */
const CONTENT_WIDTH = 515;

const colors = {
  text: "#111827",
  body: "#1f2937",
  muted: "#4b5563",
  line: "#d1d5db",
  pink: "#bf125d",
  violet: "#6c2bd9",
};

// PDFs embed their own fonts, and can't read the variable ones next/font loads.
const fontDirectory = path.join(process.cwd(), "node_modules/@fontsource/open-sans/files");
Font.register({
  family: "Open Sans",
  fonts: [400, 600, 700, 800].map((fontWeight) => ({
    src: path.join(fontDirectory, `open-sans-latin-${fontWeight}-normal.woff`),
    fontWeight,
  })),
});
// Never split a word over two lines.
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingTop: 38,
    paddingBottom: 38,
    paddingHorizontal: 40,
    fontFamily: "Open Sans",
    fontSize: 9.25,
    lineHeight: 1.5,
    color: colors.body,
  },
  name: { fontSize: 32, fontWeight: 800, letterSpacing: -1.4, lineHeight: 1.1, color: colors.text },
  headline: { marginTop: 7, fontSize: 11, color: colors.muted },
  contacts: { marginTop: 5, marginBottom: 12, flexDirection: "row", gap: 18 },
  contact: { fontWeight: 600, color: colors.pink, textDecoration: "none" },
  section: { marginTop: 17 },
  sectionHeading: { marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: -0.3,
    lineHeight: 1,
    color: colors.pink,
  },
  sectionLine: { marginTop: 3, flexGrow: 1, height: 0.75, backgroundColor: colors.line },
  paragraph: { marginBottom: 5 },
  entry: { flexDirection: "row", gap: 11 },
  dates: { width: 92, paddingTop: 1, fontSize: 8.25, color: colors.muted },
  date: { fontWeight: 600, color: colors.body },
  details: { flex: 1 },
  title: { fontSize: 10.5, fontWeight: 700, lineHeight: 1.35, color: colors.text },
  describedTitle: { fontSize: 12 },
  subtitle: { color: colors.muted },
  company: { fontWeight: 600, color: colors.violet },
  description: { marginTop: 5 },
  tech: { marginTop: 5, fontSize: 8.25, fontWeight: 600, color: colors.muted },
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionLine} />
      </View>
      {children}
    </View>
  );
}

/** Entries with their dates in the margin, and their descriptions when asked for. */
function Entries({ entries, described = false }: { entries: ResumeEntry[]; described?: boolean }) {
  return (
    <View style={{ gap: described ? 14 : 11 }}>
      {entries.map(({ slug, title, subtitle, dates, duration, details, tech, summary }) => (
        <View key={slug} style={styles.entry} wrap={false}>
          <View style={styles.dates}>
            <Text style={styles.date}>{dates}</Text>
            <Text>{duration}</Text>
          </View>
          <View style={styles.details}>
            <Text style={described ? [styles.title, styles.describedTitle] : styles.title}>
              {title}
            </Text>
            <Text style={styles.subtitle}>
              <Text style={styles.company}>{subtitle}</Text>
              {details.map((detail) => ` · ${detail}`).join("")}
            </Text>
            {described && summary && <Text style={styles.description}>{summary}</Text>}
            {described && tech.length > 0 && <Text style={styles.tech}>{tech.join(" · ")}</Text>}
          </View>
        </View>
      ))}
    </View>
  );
}

/**
 * The resume as a two-page PDF: the profile and latest roles, then everything
 * before them. Rendered by app/resume/clarice-bouwer-resume.pdf, never in a browser.
 */
export function ResumePdf({
  career,
  education,
}: {
  career: ResumeEntry[];
  education: ResumeEntry[];
}) {
  return (
    <Document title={`${PROFILE_NAME} - Resume`} author={PROFILE_NAME} language="en">
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{PROFILE_NAME}</Text>
        <Text style={styles.headline}>{PROFILE_HEADLINE}</Text>
        <View style={styles.contacts}>
          {PROFILE_CONTACTS.map(({ href, label }) => (
            <Link key={href} src={href} style={styles.contact}>
              {label}
            </Link>
          ))}
        </View>
        <Svg width={CONTENT_WIDTH} height={3}>
          <Defs>
            <LinearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={colors.pink} />
              <Stop offset="1" stopColor={colors.violet} />
            </LinearGradient>
          </Defs>
          <Rect width={CONTENT_WIDTH} height={3} rx={1.5} fill="url(#rule)" />
        </Svg>
        <Section title="Profile">
          {getProfileSummary().map((paragraph) => (
            <Text key={paragraph} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </Section>
        <Section title="Experience">
          <Entries entries={career.slice(0, DESCRIBED_ROLES)} described />
        </Section>
      </Page>
      <Page size="A4" style={styles.page}>
        <Section title="Earlier experience">
          <Entries entries={career.slice(DESCRIBED_ROLES)} />
        </Section>
        <Section title="Qualifications">
          <Entries entries={education} />
        </Section>
      </Page>
    </Document>
  );
}
