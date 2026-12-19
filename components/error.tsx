"use client";

import { useEffect } from "react";
import { FaArrowRotateRight, FaBug, FaHouse } from "react-icons/fa6";

import { cn } from "@/lib/utils";

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

const actionClasses = cn(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3 font-medium transition-colors",
  "focus-visible:ring-4 focus-visible:outline-none",
);

/** What an error boundary shows: what happened, a way to recover and a way out. */
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    if (IS_DEVELOPMENT) console.error(error);
  }, [error]);

  // A value thrown in a client component need not be an Error.
  const details = error instanceof Error ? error : undefined;
  const digest =
    details && "digest" in details && typeof details.digest === "string"
      ? details.digest
      : undefined;

  return (
    <section
      aria-labelledby="error-heading"
      className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center md:py-24"
    >
      <span
        aria-hidden="true"
        className="flex size-20 items-center justify-center rounded-full bg-linear-to-br from-pink-600 to-violet-700 text-3xl text-white shadow-lg"
      >
        <FaBug />
      </span>
      <p className="mt-6 text-sm font-semibold tracking-widest text-pink-700 uppercase dark:text-pink-400">
        Error
      </p>
      <h1
        id="error-heading"
        className="mt-2 text-4xl font-extrabold tracking-tighter text-balance text-gray-900 md:text-6xl dark:text-white"
      >
        Something went wrong
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-gray-300">
        A bug slipped through and stopped this page from loading. Trying again often sorts it out.
        If it doesn&rsquo;t, head back home while I squash it.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className={cn(
            actionClasses,
            "bg-linear-to-r from-pink-600 to-violet-700 text-white shadow-lg hover:from-pink-700 hover:to-violet-800 focus-visible:ring-pink-500/40",
          )}
        >
          <FaArrowRotateRight aria-hidden="true" /> Try again
        </button>
        {/* A full page load, so a broken layout is rebuilt rather than reused. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className={cn(
            actionClasses,
            "border border-gray-300 bg-white text-gray-800 hover:border-accent hover:text-accent focus-visible:ring-accent/30",
            "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
          )}
        >
          <FaHouse aria-hidden="true" /> Go home
        </a>
      </div>

      {digest && (
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          Error reference: <code className="font-mono">{digest}</code>
        </p>
      )}

      {IS_DEVELOPMENT && details && (
        <details className="mt-8 w-full rounded-xl border border-gray-200 bg-white text-left dark:border-gray-800 dark:bg-gray-800">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            Details (development only)
          </summary>
          <pre className="overflow-x-auto border-t border-gray-200 px-4 py-3 font-mono text-xs whitespace-pre-wrap text-red-700 dark:border-gray-700 dark:text-red-400">
            {details.stack ?? details.message}
          </pre>
        </details>
      )}
    </section>
  );
}
