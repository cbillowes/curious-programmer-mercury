"use client";

import { useState } from "react";
import { FaArrowRight, FaPrint } from "react-icons/fa6";

import type { ResumeEntry, ResumeGroup } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { ALL, getCategoryStyle, getOs } from "@/components/resume-category";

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
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-2 pl-3 text-sm font-medium transition-colors",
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

function Entry({ entry }: { entry: ResumeEntry }) {
  const { slug, category, title, subtitle, logo, dates, duration, details, os, tech, summary } =
    entry;
  const { icon: Icon, dot, text, hoverText, border } = getCategoryStyle(category);
  const Os = getOs(os);
  const isTestimonial = category === "Testimonial";

  return (
    <li className="relative pb-8 pl-12 last:pb-0 print:pb-3 print:pl-0">
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-5 left-0 flex size-8 items-center justify-center rounded-full text-sm text-white ring-4 ring-gray-50 dark:ring-gray-900 print:hidden",
          dot,
        )}
      >
        <Icon />
      </span>
      <article className="rounded-xl border border-gray-200 bg-white p-5 md:p-6 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0">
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
              <li
                key={t}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200 print:bg-transparent print:p-0"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
        <Link
          href={slug}
          className={cn(
            "mt-4 inline-flex items-center gap-2 text-sm font-medium hover:opacity-75 print:hidden",
            text,
          )}
        >
          Read more <span className="sr-only">about {title}</span>
          <FaArrowRight aria-hidden="true" />
        </Link>
      </article>
    </li>
  );
}

function Group({ group }: { group: ResumeGroup }) {
  const id = `resume-${group.key.toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="mx-auto mt-12 max-w-3xl print:mt-4">
      <h2
        id={id}
        className="mb-6 text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white print:mb-2 print:text-base"
      >
        {group.title}
      </h2>
      <ol className="relative before:absolute before:top-0 before:bottom-0 before:left-4 before:w-px before:bg-gray-200 dark:before:bg-gray-700 print:before:hidden">
        {group.entries.map((entry) => (
          <Entry key={entry.slug} entry={entry} />
        ))}
      </ol>
    </section>
  );
}

export function Timeline({ groups }: { groups: ResumeGroup[] }) {
  const [selected, setSelected] = useState(groups[0]?.key ?? ALL);
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
  const visible = groups.filter(
    (group) => group.entries.length > 0 && (selected === ALL || group.key === selected),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
        <div
          role="group"
          aria-label="Filter the resume"
          className="flex flex-wrap justify-center gap-2"
        >
          <FilterButton
            category={ALL}
            label="All"
            count={total}
            active={selected === ALL}
            onClick={() => setSelected(ALL)}
          />
          {groups.map((group) => (
            <FilterButton
              key={group.key}
              category={group.key}
              label={group.title}
              count={group.entries.length}
              active={selected === group.key}
              onClick={() => setSelected(group.key)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          aria-label="Print resume"
          title="Print resume"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 transition-colors hover:border-accent hover:text-accent focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
        >
          <FaPrint aria-hidden="true" />
        </button>
      </div>
      {visible.map((group) => (
        // Printing everything prints only the career and qualifications.
        <div key={group.key} className={cn(selected === ALL && !group.printable && "print:hidden")}>
          <Group group={group} />
        </div>
      ))}
    </div>
  );
}
