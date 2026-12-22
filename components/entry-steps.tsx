"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import NProgress from "nprogress";

import type { ResumeEntry } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { Link } from "@/components/link";
import { getCategoryStyle } from "@/components/resume-category";

/** Places where the arrow keys already mean something. */
const USES_ARROWS =
  "input, textarea, select, [contenteditable], [role=dialog], [role=slider], .overflow-x-auto, pre";

/** A dot per entry of the category, newest first. The left and right arrow keys step through them. */
export function EntrySteps({
  entries,
  current,
  label,
}: {
  entries: ResumeEntry[];
  /** The slug of the entry being shown. */
  current: string;
  label: string;
}) {
  const router = useRouter();
  const index = entries.findIndex(({ slug }) => slug === current);
  const newer = entries[index - 1]?.slug;
  const older = entries[index + 1]?.slug;

  useEffect(() => {
    function step(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(USES_ARROWS)) return;
      const slug = { ArrowLeft: newer, ArrowRight: older }[event.key];
      if (!slug) return;
      NProgress.start();
      router.push(slug);
    }
    window.addEventListener("keydown", step);
    return () => window.removeEventListener("keydown", step);
  }, [router, newer, older]);

  if (entries.length < 2) return null;

  return (
    <ol aria-label={`${label} entries, newest first`} className="flex">
      {entries.map(({ slug, category, title, subtitle }) => {
        const active = slug === current;
        return (
          <li key={slug}>
            <Link
              href={slug}
              title={[title, subtitle].filter(Boolean).join(" · ")}
              aria-current={active ? "page" : undefined}
              className="group/step flex h-6 min-w-6 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:outline-none"
            >
              <span
                className={cn(
                  "h-2.5 rounded-full transition duration-300 ease-spring group-hover/step:scale-150 motion-reduce:transform-none",
                  active
                    ? cn("w-6", getCategoryStyle(category).dot)
                    : "w-2.5 bg-gray-400 dark:bg-gray-600",
                )}
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
