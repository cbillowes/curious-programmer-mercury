"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { IconType } from "react-icons";
import { BiCodeCurly } from "react-icons/bi";
import { FaArrowRight, FaDice, FaHashtag, FaMagnifyingGlass, FaPeopleGroup } from "react-icons/fa6";
import { TbTools } from "react-icons/tb";

import type { TaxonomyCategory, TaxonomyTag } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";
import { Link } from "@/components/link";
import { ScrollRow } from "@/components/scroll-row";

const ALL = "All";

type CategoryStyle = {
  icon: IconType;
  /** The category's icon and its tile. */
  tile: string;
  /** A tag's or filter's hover colours. */
  hover: string;
  /** A pressed tag or filter. */
  active: string;
  /** The line beside an open tag's posts. */
  border: string;
};

/** Icons and colours per category, matching the topics on the home page. */
const categoryStyles: Record<string, CategoryStyle> = {
  "Soft Skills": {
    icon: FaPeopleGroup,
    tile: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
    hover:
      "hover:border-yellow-500 hover:text-yellow-700 dark:hover:border-yellow-400 dark:hover:text-yellow-300",
    active: "border-yellow-300 bg-yellow-300 text-yellow-900",
    border: "border-yellow-400",
  },
  "Software Engineering": {
    icon: BiCodeCurly,
    tile: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    hover:
      "hover:border-green-500 hover:text-green-700 dark:hover:border-green-400 dark:hover:text-green-300",
    active: "border-green-700 bg-green-700 text-white",
    border: "border-green-500",
  },
  "Engineering Toolkit": {
    icon: TbTools,
    tile: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
    hover:
      "hover:border-purple-500 hover:text-purple-700 dark:hover:border-purple-400 dark:hover:text-purple-300",
    active: "border-purple-600 bg-purple-600 text-white",
    border: "border-purple-500",
  },
};

const defaultCategoryStyle: CategoryStyle = {
  icon: FaHashtag,
  tile: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  hover:
    "hover:border-blue-500 hover:text-blue-700 dark:hover:border-blue-400 dark:hover:text-blue-300",
  active: "border-blue-600 bg-blue-600 text-white",
  border: "border-blue-500",
};

function getCategoryStyle(category: string) {
  return categoryStyles[category] ?? defaultCategoryStyle;
}

/** The more posts a tag has, the bigger it is. */
function getTagSize(count: number) {
  if (count >= 15) return "px-5 py-2 text-xl font-bold";
  if (count >= 8) return "px-4 py-1.5 text-lg font-semibold";
  if (count >= 3) return "px-3.5 py-1.5 text-base font-medium";
  return "px-3 py-1 text-sm";
}

const pill =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border transition duration-300 ease-spring active:scale-95 focus-visible:ring-4 focus-visible:ring-pink-500/40 focus-visible:outline-none motion-reduce:transform-none";
const idle =
  "border-gray-200 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300";

function countTags(categories: TaxonomyCategory[]) {
  return categories.flatMap(({ groups }) => groups.flatMap(({ tags }) => tags)).length;
}

/** The categories narrowed down to the tags that match, by their own name or their group's. */
function search(categories: TaxonomyCategory[], query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return categories;
  return categories
    .map((category) => ({
      ...category,
      groups: category.groups
        .map((group) => ({
          ...group,
          tags: group.name.toLowerCase().includes(text)
            ? group.tags
            : group.tags.filter(({ tag }) => tag.toLowerCase().includes(text)),
        }))
        .filter(({ tags }) => tags.length > 0),
    }))
    .filter(({ groups }) => groups.length > 0);
}

/** A random tag, other than the one already open where there is a choice. */
function pickFrom(tags: TaxonomyTag[], open: string | null) {
  const others = tags.filter(({ slug }) => slug !== open);
  const pool = others.length > 0 ? others : tags;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** An open tag's newest posts, with a link to the rest. */
function LatestPosts({ id, tag, border }: { id: string; tag: TaxonomyTag; border: string }) {
  return (
    <div id={id} className={cn("mt-4 animate-rise border-l-4 pl-4", border)}>
      <ul className="space-y-1">
        {tag.latest.map(({ slug, title, year, cover }) => (
          <li key={slug} className="[&>div]:w-full">
            <Link
              href={slug}
              className="group flex w-full items-center gap-3 rounded-lg p-1.5 transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-pink-500/40 focus-visible:outline-none dark:hover:bg-gray-800"
            >
              <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-gray-200 dark:bg-gray-700">
                <Image
                  src={cover}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transform-none"
                />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 leading-snug font-medium text-gray-900 dark:text-white">
                  {title}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">{year}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/tag/${tag.slug}`}
        className="group mt-2 inline-flex items-center gap-2 p-1.5 font-medium text-accent hover:underline dark:text-pink-400"
      >
        {tag.count > tag.latest.length
          ? `See all ${tag.count} ${tag.tag} posts`
          : `Open the ${tag.tag} page`}
        <FaArrowRight
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
        />
      </Link>
    </div>
  );
}

/** Every tag, sized by how much is written about it. Pressing one shows its newest posts. */
export function TagExplorer({ taxonomy }: { taxonomy: TaxonomyCategory[] }) {
  const postsId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(ALL);
  /** The slug of the tag whose posts are showing. */
  const [open, setOpen] = useState<string | null>(null);

  const matches = search(taxonomy, query);
  const shown = matches.filter(({ category }) => selected === ALL || category === selected);
  const shownCount = countTags(shown);

  /** Opens a random tag from those showing, and goes to it. */
  function surprise() {
    const tags = shown.flatMap(({ groups }) => groups.flatMap(({ tags }) => tags));
    const pick = pickFrom(tags, open);
    if (!pick) return;
    flushSync(() => setOpen(pick.slug));
    const button = listRef.current?.querySelector<HTMLElement>('[aria-expanded="true"]');
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Find a tag</span>
          <FaMagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500 dark:text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder="Find a tag"
            autoComplete="off"
            className="w-full rounded-full border border-gray-300 bg-white py-2.5 pr-4 pl-11 text-gray-900 transition-colors placeholder:text-gray-500 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/30 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
          />
        </label>
        <button
          type="button"
          onClick={surprise}
          disabled={shownCount === 0}
          className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-violet-600 to-pink-600 px-5 py-2.5 font-medium text-white shadow-md transition-shadow hover:shadow-xl focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none disabled:cursor-default disabled:opacity-60 sm:w-auto"
        >
          <FaDice
            aria-hidden="true"
            className="size-5 transition-transform duration-500 ease-spring group-enabled:group-hover:rotate-180 motion-reduce:transform-none"
          />
          Pick one for me
        </button>
      </div>

      <div className="mt-6">
        <ScrollRow label="Filter tags by category" active={selected}>
          {[ALL, ...taxonomy.map(({ category }) => category)].map((category) => {
            const { icon: Icon, hover, active } = getCategoryStyle(category);
            const count = countTags(
              matches.filter((match) => category === ALL || match.category === category),
            );
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected === category}
                onClick={() => setSelected(category)}
                className={cn(
                  pill,
                  "px-3 py-1.5 text-sm font-medium",
                  selected === category ? active : cn(idle, hover),
                )}
              >
                <Icon aria-hidden="true" />
                {category}
                <span className="text-xs tabular-nums">{count}</span>
              </button>
            );
          })}
        </ScrollRow>
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        Showing {shownCount} of {countTags(taxonomy)} tags
      </p>

      {shownCount === 0 && (
        <div className="animate-rise py-16 text-center">
          <p aria-hidden="true" className="mb-4 font-mono text-4xl text-accent dark:text-pink-400">
            {"{ ¯\\_(ツ)_/¯ }"}
          </p>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            No tags here. Try another word or category.
          </p>
        </div>
      )}

      <div ref={listRef}>
        {shown.map(({ category, id, groups }) => {
          const { icon: Icon, tile, hover, active, border } = getCategoryStyle(category);
          return (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-heading`}
              className="mt-14 scroll-mt-24"
            >
              <div className="group flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transform-none",
                    tile,
                  )}
                >
                  <Icon />
                </span>
                <h2
                  id={`${id}-heading`}
                  className="text-3xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-4xl dark:text-white"
                >
                  {category}
                </h2>
              </div>

              {groups.map(({ name, description, tags }) => {
                const openTag = tags.find(({ slug }) => slug === open);
                return (
                  <div key={name} className="mt-8">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{name}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{description}</p>
                    <ul
                      className="mt-4 flex flex-wrap items-center gap-2"
                      aria-label={`${name} tags`}
                    >
                      {tags.map(({ tag, slug, count }) => (
                        <li key={slug}>
                          <button
                            type="button"
                            aria-expanded={slug === open}
                            aria-controls={slug === open ? postsId : undefined}
                            onClick={() => setOpen(slug === open ? null : slug)}
                            className={cn(
                              pill,
                              "hover:-translate-y-0.5 hover:shadow-lg",
                              getTagSize(count),
                              slug === open ? active : cn(idle, hover),
                            )}
                          >
                            {tag}
                            <span className="text-xs font-normal tabular-nums">
                              {count}
                              <span className="sr-only"> {count === 1 ? "post" : "posts"}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {openTag && (
                      <LatestPosts key={openTag.slug} id={postsId} tag={openTag} border={border} />
                    )}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
