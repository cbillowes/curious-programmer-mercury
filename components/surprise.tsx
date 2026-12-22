"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { FaArrowRight, FaDice, FaXmark } from "react-icons/fa6";

import type { ContentListItem } from "@/lib/content-list";
import { cn } from "@/lib/utils";
import { Link } from "@/components/link";

/** How many titles flick past before the roll settles, and how long each one stays, in ms. */
const ROLL_STEPS = 14;
const toDelay = (step: number) => 40 + step ** 2 * 1.4;

function pickFrom(items: ContentListItem[], current?: ContentListItem) {
  const others = items.filter(({ slug }) => slug !== current?.slug);
  const pool = others.length > 0 ? others : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Picks a random post for the reader who can't decide, slowing to a stop like a slot machine. */
export function Surprise({ items }: { items: ContentListItem[] }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pick, setPick] = useState<ContentListItem | null>(null);
  const [rolling, setRolling] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  function roll() {
    clearTimeout(timer.current);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const step = (index: number, current?: ContentListItem) => {
      const next = pickFrom(items, current);
      const settled = index >= ROLL_STEPS;
      setPick(next);
      setRolling(!settled);
      if (!settled) timer.current = setTimeout(() => step(index + 1, next), toDelay(index));
    };
    step(calm ? ROLL_STEPS : 0, pick ?? undefined);
  }

  function close() {
    clearTimeout(timer.current);
    setRolling(false);
    setPick(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={roll}
        disabled={rolling || items.length === 0}
        className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-r from-violet-600 to-pink-600 px-5 py-2.5 font-medium text-white shadow-md transition-shadow hover:shadow-xl focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none disabled:cursor-default disabled:opacity-60 sm:w-auto"
      >
        <FaDice
          aria-hidden="true"
          className={cn(
            "size-5 transition-transform duration-500 ease-spring group-enabled:group-hover:rotate-180 motion-reduce:transform-none",
            rolling && "animate-spin motion-reduce:animate-none",
          )}
        />
        {pick && !rolling ? "Roll again" : "Surprise me"}
      </button>

      <p className="sr-only" aria-live="polite">
        {pick && !rolling && `Your surprise is ${pick.title}`}
      </p>

      {pick && (
        <div className="relative flex w-full animate-rise items-center gap-4 overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 pr-12 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <div className="relative flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-linear-to-br from-violet-600 to-pink-600 text-white md:h-24 md:w-40">
            {rolling ? (
              <FaDice aria-hidden="true" className="size-8 animate-spin" />
            ) : (
              <Image src={pick.cover} alt="" fill sizes="160px" className="object-cover" />
            )}
          </div>
          <div className="min-w-0" aria-hidden={rolling}>
            <p className="text-sm text-gray-600 tabular-nums dark:text-gray-400">
              #{pick.number} &middot; {pick.day} {pick.year} &middot; {pick.timeToRead} min read
            </p>
            <p
              className={cn(
                "line-clamp-2 min-h-[2lh] leading-snug font-bold text-gray-900 md:text-xl dark:text-white",
                rolling && "opacity-60",
              )}
            >
              {pick.title}
            </p>
            <div className={cn(rolling && "invisible")}>
              <Link
                href={pick.slug}
                className="group inline-flex items-center gap-2 font-medium text-accent hover:text-accent/75 dark:text-pink-400"
              >
                Read it
                <FaArrowRight
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close the surprise"
            className="absolute top-3 right-3 cursor-pointer rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <FaXmark aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
