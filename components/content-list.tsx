"use client";

import { ReactNode, useDeferredValue, useRef, useState } from "react";
import Image from "next/image";
import { FaArrowRight, FaMagnifyingGlass, FaStar, FaXmark } from "react-icons/fa6";

import { getTopTags, type ContentListItem } from "@/lib/content-list";
import { cn } from "@/lib/utils";
import { FeaturedBadge } from "@/components/articles";
import { Link } from "@/components/link";
import { Surprise } from "@/components/surprise";
import { YearChart } from "@/components/year-chart";

/** How many of the most used tags are offered as filters. */
const MAX_TAGS = 8;

function countByYear(items: ContentListItem[]) {
  const counts = new Map<number, number>();
  for (const { year } of items) counts.set(year, (counts.get(year) ?? 0) + 1);
  return counts;
}

/** Whether every word of the query appears in the title, a tag or the number. */
function matchesQuery({ title, tags, number }: ContentListItem, query: string) {
  const text = [title, ...tags, `#${number}`].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

function FilterButton({
  icon,
  active,
  onClick,
  children,
}: {
  icon?: ReactNode;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition duration-200 active:scale-95 motion-reduce:transform-none",
        "focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none",
        active
          ? "border-pink-600 bg-pink-600 text-white"
          : "border-gray-200 bg-white text-gray-700 hover:border-pink-500 hover:text-pink-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-pink-400",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Row({
  item,
  onPeek,
}: {
  item: ContentListItem;
  /** Called with the row when it is hovered or focused. */
  onPeek: (item: ContentListItem, row: HTMLElement) => void;
}) {
  const { slug, title, number, day, timeToRead, featured } = item;
  return (
    <li
      onPointerEnter={(event) => event.pointerType === "mouse" && onPeek(item, event.currentTarget)}
      onFocus={(event) => onPeek(item, event.currentTarget)}
      className={cn(
        "group relative isolate flex reveal items-center gap-3 border-b border-dashed border-gray-300 px-4 py-4 transition-colors duration-300 md:gap-4 dark:border-gray-700",
        "focus-within:text-white hover:text-white",
        // A pink wash that sweeps in from the left.
        "before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:rounded-lg before:bg-linear-to-r before:from-pink-600 before:to-violet-600 before:transition-transform before:duration-300 before:ease-out motion-reduce:before:transition-none",
        "focus-within:before:scale-x-100 hover:before:scale-x-100",
      )}
    >
      <span className="w-10 shrink-0 font-mono text-sm text-gray-500 tabular-nums transition-colors group-focus-within:text-white group-hover:text-white dark:text-gray-400">
        #{number}
      </span>
      <span className="min-w-0 flex-1 transition-[padding] duration-300 ease-out group-focus-within:pl-1 group-hover:pl-1 motion-reduce:transition-none">
        {/* The link's overlay makes the whole row clickable. */}
        <Link href={slug} className="font-medium outline-none after:absolute after:inset-0">
          {title}
        </Link>
      </span>
      <span className="relative z-10 empty:hidden">
        <FeaturedBadge featured={featured} />
      </span>
      <span className="hidden shrink-0 text-right text-sm text-gray-500 tabular-nums transition-colors group-focus-within:text-white group-hover:text-white md:block dark:text-gray-400">
        {day} &middot; {timeToRead} min
      </span>
      <FaArrowRight
        aria-hidden="true"
        className="hidden shrink-0 -translate-x-2 opacity-0 transition duration-300 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 md:block"
      />
    </li>
  );
}

/** Posts grouped by year. On wide screens, the cover of the active row springs along beside it. */
function Rows({ items }: { items: ContentListItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState<{ item: ContentListItem; top: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const years = [...new Set(items.map(({ year }) => year))];

  function handlePeek(item: ContentListItem, row: HTMLElement) {
    if (!ref.current) return;
    const { top, height } = row.getBoundingClientRect();
    setPeek({ item, top: top + height / 2 - ref.current.getBoundingClientRect().top });
    setVisible(true);
  }

  return (
    <div
      ref={ref}
      className="relative"
      onPointerLeave={() => setVisible(false)}
      onBlur={() => setVisible(false)}
    >
      {years.map((year) => {
        const posts = items.filter((item) => item.year === year);
        return (
          <section key={year} aria-labelledby={`year-${year}`} className="mb-10">
            <h2
              id={`year-${year}`}
              className="sticky top-16 z-10 flex items-baseline gap-3 bg-gray-50 px-4 py-3 text-3xl font-extrabold tracking-tighter text-gray-900 dark:bg-gray-900 dark:text-white"
            >
              {year}
              <span className="text-sm font-normal tracking-normal text-gray-600 dark:text-gray-400">
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </span>
            </h2>
            <ul>
              {posts.map((item) => (
                <Row key={item.slug} item={item} onPeek={handlePeek} />
              ))}
            </ul>
          </section>
        );
      })}

      {peek && (
        <div
          aria-hidden="true"
          style={{ top: peek.top }}
          className={cn(
            "pointer-events-none absolute left-full z-20 ml-2 hidden h-36 w-56 -translate-y-1/2 rotate-3 overflow-hidden rounded-xl border-4 border-white bg-gray-200 shadow-2xl transition-[top,opacity,scale] duration-500 ease-spring motion-reduce:transition-none xl:block dark:border-gray-700 dark:bg-gray-800 print:hidden",
            !visible && "scale-75 opacity-0",
          )}
        >
          <Image
            key={peek.item.slug}
            src={peek.item.cover}
            alt=""
            fill
            sizes="224px"
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}

/**
 * A list of posts to play with: narrow it by text, year, tag or featured, or
 * let chance pick one.
 */
export function ContentList({ items, noun }: { items: ContentListItem[]; noun: string }) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const deferredQuery = useDeferredValue(query.trim());

  const matches = items.filter(
    (item) =>
      (!onlyFeatured || item.featured) &&
      (!tag || item.tags.includes(tag)) &&
      matchesQuery(item, deferredQuery),
  );
  const shown = year === null ? matches : matches.filter((item) => item.year === year);
  const isFiltered = query !== "" || year !== null || tag !== null || onlyFeatured;

  function clear() {
    setQuery("");
    setYear(null);
    setTag(null);
    setOnlyFeatured(false);
  }

  return (
    <>
      <div className="mb-8 space-y-6 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Filter {noun} by title or tag</span>
            <FaMagnifyingGlass
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500 dark:text-gray-400"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Escape" && setQuery("")}
              placeholder="What are you curious about?"
              autoComplete="off"
              className="w-full rounded-full border border-gray-300 bg-white py-2.5 pr-4 pl-11 text-gray-900 transition-colors placeholder:text-gray-500 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/30 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
            />
          </label>
          <Surprise items={shown} />
        </div>

        <YearChart
          totals={countByYear(items)}
          matches={countByYear(matches)}
          selected={year}
          noun={noun}
          onSelect={setYear}
        />

        <div role="group" aria-label={`Filter ${noun}`} className="flex flex-wrap gap-2">
          {items.some((item) => item.featured) && (
            <FilterButton
              icon={<FaStar aria-hidden="true" />}
              active={onlyFeatured}
              onClick={() => setOnlyFeatured(!onlyFeatured)}
            >
              Featured
            </FilterButton>
          )}
          {getTopTags(items, MAX_TAGS).map((name) => (
            <FilterButton
              key={name}
              active={tag === name}
              onClick={() => setTag(tag === name ? null : name)}
            >
              #{name}
            </FilterButton>
          ))}
        </div>

        <div className="flex min-h-8 items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
          <p aria-live="polite">
            Showing {shown.length} of {items.length} {noun}
          </p>
          {isFiltered && (
            <button
              type="button"
              onClick={clear}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-medium text-accent hover:underline focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none dark:text-pink-400"
            >
              <FaXmark aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {shown.length > 0 ? (
        <Rows items={shown} />
      ) : (
        <div className="animate-rise py-16 text-center">
          <p aria-hidden="true" className="mb-4 font-mono text-4xl text-accent dark:text-pink-400">
            {"{ ¯\\_(ツ)_/¯ }"}
          </p>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Nothing here yet. Try another word, or clear the filters.
          </p>
        </div>
      )}
    </>
  );
}
