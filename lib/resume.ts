import { allResumes, Resume } from "content-collections";

import { getTagLinks } from "./tags";

/** The year my professional career started, used to count years of experience. */
export const CAREER_START_YEAR = 2005;

/** Resume categories in the order the resume page lists them. */
export const resumeCategories = [
  { key: "Career", title: "Career", printable: true },
  { key: "Education", title: "Qualifications", printable: true },
  { key: "Project", title: "Projects", printable: false },
  { key: "Talk", title: "Talks", printable: false },
  { key: "Podcast", title: "Podcasts", printable: false },
  { key: "Publication", title: "Publications", printable: false },
  { key: "Testimonial", title: "Testimonials", printable: false },
] as const;

/** Categories that mark a single moment rather than a span of time. */
const EVENT_CATEGORIES = ["Podcast", "Talk", "Publication", "Testimonial"];

/** A resume entry with only what the timeline shows, ready to send to the client. */
export type ResumeEntry = {
  slug: string;
  category: string;
  title: string;
  subtitle?: string;
  logo?: string;
  dates?: string;
  duration?: string;
  details: string[];
  os?: string;
  tech: string[];
  summary?: string;
};

export type ResumeGroup = {
  key: string;
  title: string;
  printable: boolean;
  entries: ResumeEntry[];
};

export function getResume() {
  return allResumes.sort((a, b) => {
    if (a.date && b.date) {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    return 0;
  });
}

export function getResumeBySlug(slug: string) {
  return allResumes.find((resume) => `/resume/${slug}` === resume.slug);
}

/** The slug of every resume entry, without the `/resume/` prefix. */
export function getResumeSlugs() {
  return allResumes.map((resume) => resume.slug.replace(/^\/resume\//, ""));
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions) {
  return date.toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
}

function plural(count: number, unit: string) {
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

function toDuration(start: Date, end: Date) {
  let months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth());
  if (end.getUTCDate() < start.getUTCDate()) months -= 1;
  if (months < 1) return "Less than a month";

  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return [years && plural(years, "year"), remainder && plural(remainder, "month")]
    .filter(Boolean)
    .join(", ");
}

function toEntry({ slug, resume }: Resume): ResumeEntry {
  const category = resume.category ?? "Career";
  const start = resume.start ? new Date(resume.start) : undefined;
  const end = resume.end ? new Date(resume.end) : undefined;
  const isEvent = EVENT_CATEGORIES.includes(category);

  let dates: string | undefined;
  let duration: string | undefined;
  if (start && isEvent) {
    dates = formatDate(start, { day: "numeric", month: "long", year: "numeric" });
  } else if (start) {
    const month: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };
    const from = formatDate(start, month);
    const to = end ? formatDate(end, month) : "Present";
    dates = from === to ? from : `${from} – ${to}`;
    duration = toDuration(start, end ?? new Date());
  }

  // Roles and courses are titled by what I did and where; podcasts, talks,
  // publications and testimonials by their own name.
  const title = resume.company ? resume.jobTitle : resume.name;
  const subtitle = resume.company
    ? resume.company
    : [resume.jobTitle, resume.description].filter(Boolean).join(" · ");

  return {
    slug,
    category,
    title: title ?? resume.company ?? resume.name ?? "Untitled",
    subtitle: subtitle || undefined,
    logo: resume.logo,
    dates,
    duration,
    details: [resume.location, resume.type, resume.arrangement].filter((detail): detail is string =>
      Boolean(detail),
    ),
    os: resume.os,
    tech: resume.tech ?? [],
    summary: resume.summary?.trim(),
  };
}

/** Resume entries grouped by category, newest first, for the resume timeline. */
export function getResumeGroups(): ResumeGroup[] {
  const entries = getResume().map(toEntry);
  return resumeCategories.map((category) => ({
    ...category,
    entries: entries.filter((entry) => entry.category === category.key),
  }));
}

/** A labelled detail about an entry, such as where or how the work was done. */
export type ResumeFact = { label: string; value: string };

/** Everything a resume entry's own page shows. */
export type ResumeEntryDetail = {
  entry: ResumeEntry;
  /** The summary, when the page should lead with it. */
  lead?: string;
  facts: ResumeFact[];
  website?: string;
  /** The image used when the page is shared. */
  share: string;
  content: string;
  /** Links to the blog's tag pages for the content's tags that are also blog tags. */
  tagLinks: Record<string, string>;
  /** Every entry in the same category, this one included, newest first. */
  siblings: ResumeEntry[];
  /** The other entries that use each of this entry's skills. */
  trails: Record<string, ResumeEntry[]>;
  /** The next more recent entry in the same category. */
  newer?: ResumeEntry;
  /** The next older entry in the same category. */
  older?: ResumeEntry;
};

function normalise(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

/** The tags listed by the content's `tags:` directives. */
function getContentTags(content: string) {
  return [...content.matchAll(/`tags:([^`]*)`/g)].flatMap(([, list]) =>
    list.split(",").map((tag) => tag.trim()),
  );
}

/** A resume entry with its content and neighbours, for its own page. */
export function getResumeEntry(slug: string): ResumeEntryDetail | undefined {
  const resume = getResumeBySlug(slug);
  if (!resume) return undefined;

  const entry = toEntry(resume);
  const entries = getResume().map(toEntry);
  const siblings = entries.filter(({ category }) => category === entry.category);
  const others = entries.filter((other) => other.slug !== entry.slug);
  const trails = Object.fromEntries(
    entry.tech.map((skill) => [skill, others.filter(({ tech }) => tech.includes(skill))]),
  );
  const index = siblings.findIndex((sibling) => sibling.slug === entry.slug);

  const { location, type, arrangement, website } = resume.resume;
  const facts = [
    { label: "Location", value: location },
    { label: "Type", value: type },
    { label: "Arrangement", value: arrangement },
  ].filter((fact): fact is ResumeFact => Boolean(fact.value));

  // A testimonial's content is the quote itself, and some entries open with
  // their summary word for word: leading with it then only repeats it.
  const { summary } = entry;
  const repeatsContent = summary && normalise(resume.content).includes(normalise(summary));
  const lead = entry.category === "Testimonial" || repeatsContent ? undefined : summary;

  return {
    entry,
    lead,
    facts,
    website,
    share: resume.share,
    content: resume.content,
    tagLinks: getTagLinks(getContentTags(resume.content)),
    siblings,
    trails,
    newer: index > 0 ? siblings[index - 1] : undefined,
    older: index >= 0 ? siblings[index + 1] : undefined,
  };
}
