import { FaArrowLeft, FaArrowRight, FaGlobe } from "react-icons/fa6";

import type { ResumeEntry, ResumeEntryDetail } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { PageTitle } from "@/components/content";
import { EntrySteps } from "@/components/entry-steps";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Markdown } from "@/components/markdown";
import { getCategoryStyle, getOs } from "@/components/resume-category";
import { ScrollProgress } from "@/components/scroll-progress";
import { SkillTrail } from "@/components/skill-trail";
import { StickyHeader } from "@/components/sticky-header";
import { Tilt } from "@/components/tilt";

function toHostname(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

function Logo({ entry, size }: { entry: ResumeEntry; size: number }) {
  if (!entry.logo) return null;
  const isPerson = entry.category === "Testimonial";
  return (
    <ImageContainer
      width={size}
      height={size}
      src={`/logos/${entry.logo}`}
      alt=""
      className={cn("object-contain", isPerson && "rounded-full")}
      containerClassName={cn(
        "flex shrink-0 items-center justify-center bg-white",
        isPerson ? "rounded-full" : "rounded-xl p-1.5",
      )}
      fill={false}
    />
  );
}

function Facts({ detail }: { detail: ResumeEntryDetail }) {
  const { entry, facts } = detail;
  const { hoverBorder } = getCategoryStyle(entry.category);
  const Os = getOs(entry.os);
  const items = [...facts, ...(Os ? [{ label: "Worked on", value: Os.name, icon: Os.icon }] : [])];
  if (items.length === 0) return null;

  return (
    <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] print:mt-4 print:flex print:flex-wrap print:gap-x-6">
      {items.map(({ label, value, ...rest }) => {
        const Icon = "icon" in rest ? rest.icon : undefined;
        return (
          <div
            key={label}
            className={cn(
              "group/fact rounded-xl border border-gray-200 bg-white px-4 py-3 transition duration-300 ease-spring hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0",
              hoverBorder,
            )}
          >
            <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
              {label}
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 font-semibold text-gray-900 dark:text-white">
              {Icon && (
                <Icon
                  aria-hidden="true"
                  className="transition-transform duration-500 ease-spring group-hover/fact:scale-125 group-hover/fact:-rotate-12 motion-reduce:transform-none"
                />
              )}
              {value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** A key to press, which leans the way it leads when its link is hovered. */
function ArrowKey({ direction }: { direction: "newer" | "older" }) {
  const isOlder = direction === "older";
  const Arrow = isOlder ? FaArrowRight : FaArrowLeft;
  return (
    <kbd
      aria-hidden="true"
      className={cn(
        "inline-flex size-5 items-center justify-center rounded-sm border border-b-2 border-gray-300 transition-transform duration-300 ease-spring motion-reduce:transform-none dark:border-gray-600",
        isOlder ? "group-hover:translate-x-1" : "group-hover:-translate-x-1",
      )}
    >
      <Arrow className="size-2.5" />
    </kbd>
  );
}

function NeighbourLink({
  entry,
  direction,
}: {
  entry?: ResumeEntry;
  direction: "newer" | "older";
}) {
  if (!entry) return <div className="hidden md:block" />;
  const isOlder = direction === "older";
  const { hoverBorder, groupHoverText } = getCategoryStyle(entry.category);
  return (
    <Link
      href={entry.slug}
      aria-keyshortcuts={isOlder ? "ArrowRight" : "ArrowLeft"}
      className={cn(
        "group flex h-full w-full items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition duration-300 hover:shadow-xl dark:border-gray-800 dark:bg-gray-800",
        hoverBorder,
        isOlder && "md:flex-row-reverse md:text-right",
      )}
    >
      <Logo entry={entry} size={48} />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400",
            isOlder && "md:justify-end",
          )}
        >
          {isOlder ? (
            <>
              Older <ArrowKey direction="older" />
            </>
          ) : (
            <>
              <ArrowKey direction="newer" /> Newer
            </>
          )}
        </span>
        <span
          className={cn(
            "block truncate font-bold text-gray-900 transition-colors dark:text-white",
            groupHoverText,
          )}
        >
          {entry.title}
        </span>
        {entry.subtitle && (
          <span className="block truncate text-sm text-gray-600 dark:text-gray-400">
            {entry.subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}

export function ResumeEntryPage({ detail }: { detail: ResumeEntryDetail }) {
  const { entry, lead, website, content, tagLinks, siblings, trails, newer, older } = detail;
  const { category, title, subtitle, dates, tech } = entry;
  const { icon: CategoryIcon, label, dot, text, hoverText, border } = getCategoryStyle(category);
  const isTestimonial = category === "Testimonial";

  return (
    <article className="mx-auto w-full">
      <ScrollProgress />
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-3 print:hidden"
      >
        <Link
          href="/resume"
          className={cn(
            "group inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors dark:text-gray-400",
            hoverText,
          )}
        >
          <FaArrowLeft
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transform-none"
          />
          Back to resume
        </Link>
        <EntrySteps entries={siblings} current={entry.slug} label={label} />
      </nav>

      <header className="mt-6 mb-2 lg:mb-4">
        {entry.logo && (
          <Tilt className="mx-auto w-fit animate-rise print:hidden">
            <div
              className={cn(
                "shadow-lg ring-1 ring-gray-200 transition-shadow duration-300 hover:shadow-2xl dark:ring-gray-700",
                isTestimonial ? "rounded-full" : "rounded-xl",
              )}
            >
              <Logo entry={entry} size={112} />
            </div>
          </Tilt>
        )}
        <p
          className={cn(
            "my-4 flex items-center justify-center gap-2 text-sm font-semibold tracking-widest uppercase",
            text,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-full text-xs text-white print:hidden",
              dot,
            )}
          >
            <CategoryIcon />
          </span>
          {label}
        </p>
        <PageTitle>{title}</PageTitle>
        {subtitle && (
          <p className="text-center text-xl font-semibold text-gray-800 md:text-2xl dark:text-gray-200">
            {subtitle}
          </p>
        )}
        {(dates || website) && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-gray-600 dark:text-gray-400">
            {dates && (
              <span>
                {dates}
                {entry.duration && <> &middot; {entry.duration}</>}
              </span>
            )}
            {website && (
              <Link
                href={website}
                title={`Visit ${toHostname(website)}`}
                hideExternal={true}
                showTooltip={false}
                className={cn("font-medium hover:opacity-75", text)}
              >
                <FaGlobe aria-hidden="true" /> {toHostname(website)}
              </Link>
            )}
          </div>
        )}
        {tech.length > 0 && <SkillTrail tech={tech} trails={trails} category={category} />}
      </header>

      <StickyHeader>
        <div className="flex items-center gap-2 py-2">
          <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold", text)}>
            <CategoryIcon aria-hidden="true" />
            {label}
          </span>
          <span aria-hidden="true" className="text-gray-400">
            &middot;
          </span>
          <p className="truncate text-sm font-extrabold tracking-tighter dark:text-white">
            {title}
            {subtitle && <span className="font-medium text-gray-500"> &middot; {subtitle}</span>}
          </p>
        </div>
      </StickyHeader>

      <Facts detail={detail} />

      {isTestimonial ? (
        <section aria-label="Testimonial" className="mx-auto mt-12 mb-8 max-w-3xl print:mt-4">
          <figure className="group/quote relative reveal rounded-2xl border border-gray-200 bg-white p-8 md:p-10 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0">
            <span
              aria-hidden="true"
              className={cn(
                "absolute -top-5 left-8 flex size-10 items-center justify-center rounded-full text-white transition-transform duration-500 ease-spring group-hover/quote:scale-125 group-hover/quote:-rotate-12 motion-reduce:transform-none print:hidden",
                dot,
              )}
            >
              <CategoryIcon />
            </span>
            <blockquote className="text-lg leading-relaxed text-gray-800 italic md:text-xl dark:text-gray-200 [&_p+p]:mt-4">
              <Markdown content={content} tagLinks={tagLinks} />
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <Logo entry={entry} size={48} />
              <span>
                <span className="block font-bold text-gray-900 dark:text-white">{title}</span>
                {subtitle && (
                  <span className="block text-sm text-gray-600 dark:text-gray-400">{subtitle}</span>
                )}
              </span>
            </figcaption>
          </figure>
        </section>
      ) : (
        <section
          id="article"
          aria-label="Details"
          className={cn(
            "mx-auto mt-10 mb-8 max-w-3xl print:mt-4 [&_li]:reveal",
            // Groups of tags that follow each other sit close together.
            "[&_.paragraph:has(>ul)+.paragraph:has(>ul)]:-mt-5",
          )}
        >
          {lead && (
            <p
              className={cn(
                "reveal border-l-4 pl-5 text-lg! leading-relaxed! text-gray-800 md:text-xl! dark:text-gray-200",
                border,
              )}
            >
              {lead}
            </p>
          )}
          <Markdown content={content} tagLinks={tagLinks} />
        </section>
      )}

      {(newer || older) && (
        <nav
          aria-label={`More ${label.toLowerCase()} entries`}
          className="mx-auto mt-12 grid max-w-3xl gap-4 md:grid-cols-2 print:hidden"
        >
          <NeighbourLink entry={newer} direction="newer" />
          <NeighbourLink entry={older} direction="older" />
        </nav>
      )}

      <div className="mx-auto mt-8 max-w-3xl text-center print:hidden">
        <Link
          href="/resume"
          className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-pink-600 to-violet-700 px-5 py-3 font-medium text-white shadow-lg hover:from-pink-700 hover:to-violet-800 focus:ring-4 focus:ring-pink-500/40 focus:outline-none"
        >
          See the full resume <FaArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
