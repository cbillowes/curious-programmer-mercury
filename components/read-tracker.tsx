"use client";

import { useEffect, useRef } from "react";

import { trackEvent } from "@/lib/analytics";

// People skim, so a quarter of the estimated reading time is enough, within these limits.
const READ_SHARE = 0.25;
const MIN_SECONDS = 10;
const MAX_SECONDS = 60;

/**
 * Goes right after the text. Reports it as read, once, when this point has been on screen and
 * the page has been visible for long enough, which leaves out bots and quick scrolls.
 */
export function ReadTracker({ type, minutes }: { type: string; minutes: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const secondsNeeded = Math.min(Math.max(minutes * 60 * READ_SHARE, MIN_SECONDS), MAX_SECONDS);
    let seconds = 0;
    let hasReachedEnd = false;

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      hasReachedEnd = true;
      observer.disconnect();
    });
    observer.observe(ref.current);

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") seconds += 1;
      if (!hasReachedEnd || seconds < secondsNeeded) return;
      clearInterval(timer);
      trackEvent("article_read", { content_type: type, reading_minutes: minutes });
    }, 1000);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [type, minutes]);

  return <div ref={ref} aria-hidden="true" className="h-px" />;
}
