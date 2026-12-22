"use client";

import { useId, useState } from "react";

import type { ResumeEntry } from "@/lib/resume";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Link } from "@/components/link";
import { getCategoryStyle } from "@/components/resume-category";

/** An entry's tech. Pressing a skill shows where else on the resume it was used. */
export function SkillTrail({
  tech,
  trails,
  category,
}: {
  tech: string[];
  /** The other entries that use each skill; a skill used nowhere else has none. */
  trails: Record<string, ResumeEntry[]>;
  category: string;
}) {
  const id = useId();
  const [skill, setSkill] = useState<string | null>(null);
  const { dot, text } = getCategoryStyle(category);
  const trail = skill ? (trails[skill] ?? []) : [];
  const badge = cn(
    "flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-semibold text-white",
    dot,
    "print:bg-transparent print:p-0 print:text-black",
  );

  return (
    <div className="mx-auto mt-6 max-w-3xl">
      <ul className="flex flex-wrap justify-center gap-2" aria-label="Tech">
        {tech.map((name) => {
          const count = trails[name]?.length ?? 0;
          const open = skill === name;
          if (count === 0) {
            return (
              <li key={name} className={badge}>
                {name}
              </li>
            );
          }
          return (
            <li key={name}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onClick={() => setSkill(open ? null : name)}
                className={cn(
                  badge,
                  "cursor-pointer transition duration-300 ease-spring hover:-translate-y-0.5 hover:shadow-lg active:scale-95 motion-reduce:transform-none print:transition-none",
                  "outline-offset-2 outline-gray-900 focus-visible:outline-2 dark:outline-white",
                  open && "outline-2",
                )}
              >
                {name}
                <span className="rounded-full bg-black/20 px-1.5 print:hidden">
                  <span aria-hidden="true">+{count}</span>
                  <span className="sr-only">used in {count} more</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {skill && (
        <div id={id} key={skill} className="mt-4 animate-rise print:hidden">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            I also used <strong className={text}>{skill}</strong> here
          </p>
          {/* A single row that scrolls sideways, however far the trail goes. */}
          <ul className="mt-2 flex gap-2 overflow-x-auto p-1 before:m-auto after:m-auto">
            {trail.map((entry) => (
              <li key={entry.slug} className="shrink-0">
                <Link
                  href={entry.slug}
                  className={cn(
                    "flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pr-4 pl-1.5 text-sm font-medium text-gray-900 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-white",
                    getCategoryStyle(entry.category).hoverBorder,
                  )}
                >
                  {entry.logo && (
                    <ImageContainer
                      width={28}
                      height={28}
                      src={`/logos/${entry.logo}`}
                      alt=""
                      containerClassName="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5"
                      fill={false}
                    />
                  )}
                  <span className="max-w-48 truncate">
                    {entry.category === "Career" ? entry.subtitle : entry.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
