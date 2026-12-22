"use client";

import { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Matches the header, so the page lines up with the menu and theme icons. */
export const STATUS_CONTENT_WIDTH = "mx-auto w-full max-w-sm md:max-w-3xl";

export const statusActionClasses = cn(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3 font-medium transition-colors",
  "focus-visible:ring-4 focus-visible:outline-none",
);

export const primaryActionClasses = cn(
  statusActionClasses,
  "bg-linear-to-r from-pink-600 to-violet-700 text-white shadow-lg hover:from-pink-700 hover:to-violet-800 focus-visible:ring-pink-500/40",
);

export const secondaryActionClasses = cn(
  statusActionClasses,
  "border border-gray-300 bg-white text-gray-800 hover:border-accent hover:text-accent focus-visible:ring-accent/30",
  "dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
);

export type TerminalLine = {
  text: string;
  /** A command typed at the prompt, rather than its output. */
  command?: boolean;
  tone?: "error" | "muted";
};

/** A small terminal window that tells what happened the way a shell would. */
function Terminal({ lines }: { lines: TerminalLine[] }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-gray-800 bg-gray-950 text-left shadow-xl">
      <div
        className="flex items-center gap-2 border-b border-white/10 px-4 py-3"
        aria-hidden="true"
      >
        <span className="size-3 rounded-full bg-red-500" />
        <span className="size-3 rounded-full bg-yellow-400" />
        <span className="size-3 rounded-full bg-green-500" />
        <span className="ml-2 font-mono text-xs text-gray-500">~/curious-programmer</span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-sm leading-relaxed text-gray-200">
        {lines.map(({ text, command, tone }, index) => (
          <span
            key={index}
            className={cn(
              "block",
              tone === "error" && "text-pink-400",
              tone === "muted" && "text-gray-500",
            )}
          >
            {command && (
              <span className="text-green-400 select-none" aria-hidden="true">
                ${" "}
              </span>
            )}
            {text}
          </span>
        ))}
        <span className="block" aria-hidden="true">
          <span className="text-green-400">$ </span>
          <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-gray-300 motion-reduce:animate-none" />
        </span>
      </pre>
    </figure>
  );
}

/**
 * The shared layout of the 404 and error pages: a status pill, a headline,
 * what happened, ways forward and a terminal that shows it as a shell would.
 */
export function StatusMessage({
  id,
  code,
  label,
  title,
  description,
  actions,
  terminal,
  children,
}: {
  id: string;
  /** A short status, such as 404, shown in the pill. */
  code: string;
  label: string;
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
  terminal: TerminalLine[];
  /** Anything after the terminal, such as development-only details. */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="relative z-30 px-4 pt-10 pb-16">
      <div className={STATUS_CONTENT_WIDTH}>
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/70 py-1 pr-3 pl-1 text-xs font-medium text-gray-700 backdrop-blur dark:border-gray-700 dark:bg-gray-800/70 dark:text-gray-300">
          <span className="rounded-full bg-pink-600 px-2 py-0.5 font-mono text-white">{code}</span>
          {label}
        </p>
        <h1
          id={id}
          className="text-4xl font-extrabold tracking-tighter text-balance text-gray-900 md:text-5xl lg:leading-tight dark:text-white"
        >
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        <div className="mt-10">
          <Terminal lines={terminal} />
        </div>
        {children}
      </div>
    </section>
  );
}

/** A word or two in the headline, in the site's pink-to-violet gradient. */
export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="bg-linear-to-r from-violet-400 to-pink-600 bg-clip-text text-transparent">
      {children}
    </span>
  );
}
