import { FaArrowLeft, FaArrowRight, FaGlobe } from "react-icons/fa6";

import type { ResumeEntry, ResumeEntryDetail } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/badge";
import { PageTitle } from "@/components/content";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { Markdown } from "@/components/markdown";
import { getCategoryStyle, getOs } from "@/components/resume-category";
import { ScrollProgress } from "@/components/scroll-progress";
import { StickyHeader } from "@/components/sticky-header";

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
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0"
          >
            <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
              {label}
            </dt>
            <dd className="mt-1 flex items-center gap-1.5 font-semibold text-gray-900 dark:text-white">
              {Icon && <Icon aria-hidden="true" />}
              {value}
            </dd>
          </div>
        );
      })}
    </dl>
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
      className={cn(
        "group flex h-full w-full items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors dark:border-gray-800 dark:bg-gray-800",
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
              Older <FaArrowRight aria-hidden="true" />
            </>
          ) : (
            <>
              <FaArrowLeft aria-hidden="true" /> Newer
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
  const { entry, lead, website, content, tagLinks, newer, older } = detail;
  const { category, title, subtitle, dates, tech } = entry;
  const { icon: CategoryIcon, label, dot, text, hoverText, border } = getCategoryStyle(category);
  const isTestimonial = category === "Testimonial";

  return (
    <article className="mx-auto w-full">
      <ScrollProgress />
      <nav aria-label="Breadcrumb" className="mx-auto max-w-3xl print:hidden">
        <Link
          href="/resume"
          className={cn(
            "inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors dark:text-gray-400",
            hoverText,
          )}
        >
          <FaArrowLeft aria-hidden="true" /> Back to resume
        </Link>
      </nav>

      <header className="mt-6 mb-2 lg:mb-4">
        {entry.logo && (
          <div className="mx-auto w-fit rounded-2xl shadow-lg ring-1 ring-gray-200 dark:ring-gray-700 print:hidden">
            <Logo entry={entry} size={112} />
          </div>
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
        {tech.length > 0 && (
          <ul
            className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2"
            aria-label="Tech"
          >
            {tech.map((t) => (
              <li key={t}>
                <Badge
                  color={null}
                  className={cn(
                    "rounded-sm text-white",
                    dot,
                    "print:bg-transparent print:p-0 print:text-black",
                  )}
                >
                  {t}
                </Badge>
              </li>
            ))}
          </ul>
        )}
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
          <figure className="relative rounded-2xl border border-gray-200 bg-white p-8 md:p-10 dark:border-gray-800 dark:bg-gray-800 print:border-0 print:p-0">
            <span
              aria-hidden="true"
              className={cn(
                "absolute -top-5 left-8 flex size-10 items-center justify-center rounded-full text-white print:hidden",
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
          className="mx-auto mt-10 mb-8 max-w-3xl print:mt-4"
        >
          {lead && (
            <p
              className={cn(
                "border-l-4 pl-5 text-lg! leading-relaxed! text-gray-800 md:text-xl! dark:text-gray-200",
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
