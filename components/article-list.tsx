"use client";

import { ReactNode, useState } from "react";
import { FaStar } from "react-icons/fa6";

import { cn } from "@/lib/utils";
import { FeaturedBadge } from "@/components/articles";
import { Link } from "@/components/link";

export type ArticleListItem = {
  slug: string;
  title: string;
  number: number;
  featured?: boolean | null;
};

const filters = {
  all: { label: "All", icon: null },
  featured: { label: "Featured", icon: <FaStar aria-hidden="true" /> },
} satisfies Record<string, { label: string; icon: ReactNode }>;

type Filter = keyof typeof filters;

function FilterButton({
  label,
  icon,
  count,
  active,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-2 pl-3 text-sm font-medium transition-colors",
        "focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none",
        active
          ? "border-pink-600 bg-pink-600 text-white"
          : "border-gray-200 bg-white text-gray-700 hover:border-pink-500 hover:text-pink-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-pink-400",
      )}
    >
      {icon}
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

/** A numbered list of articles, newest first, that can be narrowed to the featured ones. */
export function ArticleList({ items }: { items: ArticleListItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const featured = items.filter((item) => item.featured);
  const counts: Record<Filter, number> = { all: items.length, featured: featured.length };
  const shown = filter === "featured" ? featured : items;

  return (
    <>
      <div role="group" aria-label="Filter articles" className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(filters) as Filter[]).map((key) => (
          <FilterButton
            key={key}
            {...filters[key]}
            count={counts[key]}
            active={filter === key}
            onClick={() => setFilter(key)}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {shown.length} {filter === "featured" ? "featured " : ""}
        {shown.length === 1 ? "article" : "articles"}
      </p>
      <ul>
        {shown.map(({ slug, title, number, featured }) => (
          <li
            key={slug}
            className="flex items-center justify-between border-b border-dashed px-4 hover:bg-pink-600 hover:text-white"
          >
            <Link href={slug} className="block w-full py-4">
              #{number}. {title}
            </Link>
            <div className="flex items-center gap-2">
              <FeaturedBadge featured={featured} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
