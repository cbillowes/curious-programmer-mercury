"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaArrowRight, FaFilter, FaXmark } from "react-icons/fa6";

import type { ResumeEntry, ResumeGroup } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { ALL, getCategoryStyle, getOs } from "@/components/resume-category";
import { ScrollRow } from "@/components/scroll-row";

/** A skill is offered as a filter once this many entries use it. */
const MIN_SKILL_ENTRIES = 3;

/** The skills used by the most entries, most used first. */
function getTopSkills(entries: ResumeEntry[]) {
  const counts = new Map<string, number>();
  for (const { tech } of entries) {
    for (const skill of tech) counts.set(skill, (counts.get(skill) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count >= MIN_SKILL_ENTRIES)
    .sort(([, a], [, b]) => b - a)
    .map(([skill]) => skill);
}

function scrollTo(element: HTMLElement | null) {
  if (!element) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
}

function SkillButton({
  skill,
  active,
  onClick,
  className,
}: {
  skill: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition duration-200 active:scale-95 motion-reduce:transform-none",
        "focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none",
        active
          ? "bg-pink-600 text-white"
          : "bg-gray-100 text-gray-700 hover:bg-pink-100 hover:text-pink-800 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-pink-900 dark:hover:text-pink-100",
        className,
      )}
    >
      {skill}
    </button>
  );
}

function FilterButton({
  category,
  label,
  count,
  active,
  onClick,
}: {
  category: string;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  const style = getCategoryStyle(category);
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={count === 0}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-2 pl-3 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-50",
        "focus-visible:ring-4 focus-visible:outline-none",
        active
          ? style.active
          : cn(
              "border-gray-200 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
              style.idle,
            ),
      )}
    >
      {label}
      <span
        className={cn(
          "rounded-full px-1.5 text-xs",
          active ? "bg-black/15" : "bg-gray-100 dark:bg-gray-700",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function Entry({
  entry,
  skill,
  onSkill,
}: {
  entry: ResumeEntry;
  /** The skill the resume is filtered by. */
  skill: string | null;
  onSkill: (skill: string) => void;
}) {
  const { slug, category, title, subtitle, logo, dates, duration, details, os, tech, summary } =
    entry;
  const { icon: Icon, dot, text, hoverText, border, hoverBorder } = getCategoryStyle(category);
  const Os = getOs(os);
  const isTestimonial = category === "Testimonial";

  return (
    <li className="group/entry relative pb-8 pl-12 last:pb-0 print:pb-3 print:pl-0">
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-5 left-0 z-10 flex size-8 items-center justify-center rounded-full text-sm text-white ring-4 ring-gray-50 transition-transform duration-500 ease-spring group-hover/entry:scale-115 group-hover/entry:-rotate-12 motion-reduce:transform-none dark:ring-gray-900 print:hidden",
          dot,
        )}
      >
        <Icon />
      </span>
      <article
        className={cn(
          "reveal rounded-xl border border-gray-200 bg-white p-5 transition duration-300 hover:shadow-xl md:p-6 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0",
          hoverBorder,
        )}
      >
        <header className="flex items-start gap-4">
          {logo && (
            <ImageContainer
              width={56}
              height={56}
              src={`/logos/${logo}`}
              alt=""
              className={cn("object-contain", isTestimonial && "rounded-full")}
              containerClassName={cn(
                "flex size-14 shrink-0 items-center justify-center bg-white p-1 print:hidden",
                isTestimonial ? "rounded-full" : "rounded-lg",
              )}
              fill={false}
            />
          )}
          <div className="min-w-0 flex-1">
            {dates && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {dates}
                {duration && <> &middot; {duration}</>}
              </p>
            )}
            <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
              <Link href={slug} className={cn("transition-colors", hoverText)}>
                {title}
              </Link>
            </h3>
            {subtitle && <p className="font-medium text-gray-700 dark:text-gray-300">{subtitle}</p>}
            {(details.length > 0 || Os) && (
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-gray-600 dark:text-gray-400">
                {details.join(" · ")}
                {Os && (
                  <Os.icon
                    role="img"
                    aria-label={`Worked on ${Os.name}`}
                    title={`Worked on ${Os.name}`}
                    className="print:hidden"
                  />
                )}
              </p>
            )}
          </div>
        </header>
        {summary &&
          (isTestimonial ? (
            <blockquote
              className={cn(
                "mt-4 border-l-4 pl-4 leading-relaxed text-gray-700 italic dark:text-gray-300",
                border,
              )}
            >
              {summary}
            </blockquote>
          ) : (
            <p className="mt-4 leading-relaxed text-gray-700 dark:text-gray-300">{summary}</p>
          ))}
        {tech.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech">
            {tech.map((t) => (
              <li key={t}>
                <SkillButton
                  skill={t}
                  active={t === skill}
                  onClick={() => onSkill(t)}
                  className="print:bg-transparent print:p-0 print:text-black print:transition-none"
                />
              </li>
            ))}
          </ul>
        )}
        <Link
          href={slug}
          className={cn(
            "group/more mt-4 inline-flex items-center gap-2 text-sm font-medium hover:opacity-75 print:hidden",
            text,
          )}
        >
          Read more <span className="sr-only">about {title}</span>
          <FaArrowRight
            aria-hidden="true"
            className="transition-transform duration-300 group-hover/more:translate-x-1 motion-reduce:transform-none"
          />
        </Link>
      </article>
    </li>
  );
}

function Group({
  group,
  skill,
  onSkill,
}: {
  group: ResumeGroup;
  skill: string | null;
  onSkill: (skill: string) => void;
}) {
  const id = `resume-${group.key.toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="mt-12 print:mt-4">
      <h2
        id={id}
        className="mb-6 text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white print:mb-2 print:text-base"
      >
        {group.title}
      </h2>
      <ol
        className={cn(
          "relative before:absolute before:inset-y-0 before:left-4 before:w-px before:bg-gray-300 dark:before:bg-gray-700 print:before:hidden",
          // Drawn over the grey line as far as has been read.
          "after:absolute after:inset-y-0 after:left-[calc(1rem-1px)] after:w-[3px] after:origin-top after:animate-draw-down after:rounded-full after:bg-linear-to-b after:from-violet-400 after:to-pink-600 print:after:hidden",
        )}
      >
        {group.entries.map((entry) => (
          <Entry key={entry.slug} entry={entry} skill={skill} onSkill={onSkill} />
        ))}
      </ol>
    </section>
  );
}

/** The resume as a list of entries, narrowed down by category and skill. */
export function Timeline({ groups }: { groups: ResumeGroup[] }) {
  const statusRef = useRef<HTMLParagraphElement>(null);
  const [selected, setSelected] = useState(groups[0]?.key ?? ALL);
  const [skill, setSkill] = useState<string | null>(null);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const skillsId = useId();

  const all = groups.flatMap(({ entries }) => entries);
  const matchesSkill = ({ tech }: ResumeEntry) => skill === null || tech.includes(skill);
  const isShown = (entry: ResumeEntry) =>
    matchesSkill(entry) && (selected === ALL || entry.category === selected);

  const matches = all.filter(matchesSkill);
  const shown = all.filter(isShown);
  const visible = groups
    .map((group) => ({ ...group, entries: group.entries.filter(isShown) }))
    .filter(({ entries }) => entries.length > 0);

  /** Filters by a skill across every category, or stops when it is already the filter. */
  function toggleSkill(name: string) {
    if (skill === name) {
      setSkill(null);
      return;
    }
    setSkill(name);
    setSelected(ALL);
  }

  /** A skill pressed inside an entry leads back up to the start of its results. */
  function handleEntrySkill(name: string) {
    flushSync(() => toggleSkill(name));
    scrollTo(statusRef.current);
  }

  return (
    <div>
      <ScrollRow label="Filter the resume" active={selected}>
        <FilterButton
          category={ALL}
          label="All"
          count={matches.length}
          active={selected === ALL}
          onClick={() => setSelected(ALL)}
        />
        {groups.map(({ key, title }) => (
          <FilterButton
            key={key}
            category={key}
            label={title}
            count={matches.filter(({ category }) => category === key).length}
            active={selected === key}
            onClick={() => setSelected(key)}
          />
        ))}
      </ScrollRow>

      <div className="mt-4 flex min-h-8 flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400 print:hidden">
        <button
          type="button"
          aria-expanded={skillsOpen}
          aria-controls={skillsId}
          onClick={() => setSkillsOpen(!skillsOpen)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 font-medium transition-colors focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none",
            skillsOpen
              ? "border-pink-600 bg-pink-600 text-white"
              : "border-gray-200 bg-white text-gray-700 hover:border-accent hover:text-accent dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-pink-400",
          )}
        >
          <FaFilter aria-hidden="true" className="size-3" /> Filter by skill
        </button>
        <p ref={statusRef} tabIndex={-1} aria-live="polite" className="scroll-mt-24 outline-none">
          Showing {shown.length} of {all.length} entries
          {skill && (
            <>
              {" "}
              using <strong className="text-gray-900 dark:text-white">{skill}</strong>
            </>
          )}
        </p>
        {skill && (
          <button
            type="button"
            onClick={() => setSkill(null)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-medium text-accent hover:underline focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none dark:text-pink-400"
          >
            <FaXmark aria-hidden="true" /> Clear skill
          </button>
        )}
      </div>

      <div
        id={skillsId}
        hidden={!skillsOpen}
        role="group"
        aria-label="Filter the resume by skill"
        className="mt-4 flex animate-rise flex-wrap gap-2 print:hidden [&[hidden]]:hidden"
      >
        {getTopSkills(all).map((name) => (
          <SkillButton
            key={name}
            skill={name}
            active={skill === name}
            onClick={() => toggleSkill(name)}
          />
        ))}
      </div>

      {visible.map((group) => (
        // Printing everything prints only the career and qualifications.
        <div key={group.key} className={cn(selected === ALL && !group.printable && "print:hidden")}>
          <Group group={group} skill={skill} onSkill={handleEntrySkill} />
        </div>
      ))}
    </div>
  );
}
