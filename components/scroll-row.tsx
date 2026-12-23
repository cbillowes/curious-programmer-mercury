"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";

import { cn } from "@/lib/utils";

/** How much of the visible width an arrow scrolls by, so some of what was shown stays in view. */
const STEP = 0.7;

function scrollRow(row: HTMLElement, left: number) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollTo({ left, behavior: calm ? "auto" : "smooth" });
}

function Arrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  // Not `disabled`, which would drop the keyboard focus on reaching the end.
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-gray-200 bg-white text-sm text-gray-700 transition-colors focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
        disabled
          ? "cursor-default opacity-40"
          : "cursor-pointer hover:border-accent hover:text-accent dark:hover:text-pink-400",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Keeps its buttons on one line that scrolls sideways, with arrows when they don't all fit.
 * The pressed button is scrolled into view whenever `active` changes.
 */
export function ScrollRow({
  label,
  active,
  children,
}: {
  /** What the buttons are for, read out by screen readers. */
  label: string;
  active: string;
  children: ReactNode;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  function measure() {
    const row = rowRef.current;
    if (!row) return;
    const left = row.scrollLeft > 1;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setCanScroll((now) => (now.left === left && now.right === right ? now : { left, right }));
  }

  useEffect(() => {
    if (!rowRef.current || !contentRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(rowRef.current);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    const pressed = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !pressed) return;
    const offset = pressed.getBoundingClientRect().left - row.getBoundingClientRect().left;
    scrollRow(row, row.scrollLeft + offset - (row.clientWidth - pressed.offsetWidth) / 2);
  }, [active]);

  function step(direction: 1 | -1) {
    const row = rowRef.current;
    if (row) scrollRow(row, row.scrollLeft + direction * row.clientWidth * STEP);
  }

  return (
    <div className="flex items-center gap-2 print:hidden">
      {/* The padding, cancelled by the margin, leaves room for the focus rings. */}
      <div
        ref={rowRef}
        role="group"
        aria-label={label}
        onScroll={measure}
        className={cn(
          "-m-1 min-w-0 flex-1 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          canScroll.left && "mask-l-from-[calc(100%-2rem)]",
          canScroll.right && "mask-r-from-[calc(100%-2rem)]",
        )}
      >
        <div ref={contentRef} className="flex w-max gap-2">
          {children}
        </div>
      </div>
      {(canScroll.left || canScroll.right) && (
        <div className="flex shrink-0 gap-1">
          <Arrow label="Scroll left" disabled={!canScroll.left} onClick={() => step(-1)}>
            <FaChevronLeft aria-hidden="true" />
          </Arrow>
          <Arrow label="Scroll right" disabled={!canScroll.right} onClick={() => step(1)}>
            <FaChevronRight aria-hidden="true" />
          </Arrow>
        </div>
      )}
    </div>
  );
}
