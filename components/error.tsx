"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FaArrowRotateRight, FaHouse } from "react-icons/fa6";

import { trackEvent } from "@/lib/analytics";
import {
  Highlight,
  primaryActionClasses,
  secondaryActionClasses,
  StatusMessage,
  TerminalLine,
} from "@/components/status";

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

/** What an error boundary shows: what happened, a way to recover and a way out. */
export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    if (IS_DEVELOPMENT) console.error(error);
    trackEvent("exception", {
      // Google Analytics cuts values off at 100 characters.
      description: String(error).slice(0, 100),
      fatal: true,
    });
  }, [error]);

  // A value thrown in a client component need not be an Error.
  const details = error instanceof Error ? error : undefined;
  const digest =
    details && "digest" in details && typeof details.digest === "string"
      ? details.digest
      : undefined;

  // Messages can hold internals, so production only shows that something failed.
  const terminal: TerminalLine[] = [
    { text: `open ${pathname}`, command: true },
    {
      text: `✖ ${(IS_DEVELOPMENT && details?.message) || "Uncaught error while rendering the page"}`,
      tone: "error",
    },
    ...(digest ? [{ text: `  reference: ${digest}`, tone: "muted" as const }] : []),
  ];

  return (
    <StatusMessage
      id="error-heading"
      code="500"
      label="Something went wrong"
      title={
        <>
          A bug <Highlight>slipped through</Highlight>.
        </>
      }
      description={
        <>
          Something stopped this page from loading. Trying again often sorts it out. If it
          doesn&rsquo;t, head back home while I squash it.
        </>
      }
      actions={
        <>
          <button type="button" onClick={() => retry()} className={primaryActionClasses}>
            <FaArrowRotateRight aria-hidden="true" /> Try again
          </button>
          {/* A full page load, so a broken layout is rebuilt rather than reused. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={secondaryActionClasses}>
            <FaHouse aria-hidden="true" /> Go home
          </a>
        </>
      }
      terminal={terminal}
    >
      {IS_DEVELOPMENT && details?.stack && (
        <details className="mt-6 rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-800">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            Stack trace (development only)
          </summary>
          <pre className="overflow-x-auto border-t border-gray-200 px-4 py-3 font-mono text-xs whitespace-pre-wrap text-red-700 dark:border-gray-700 dark:text-red-400">
            {details.stack}
          </pre>
        </details>
      )}
    </StatusMessage>
  );
}
