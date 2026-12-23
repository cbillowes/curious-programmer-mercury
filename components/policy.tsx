import { ComponentProps, ReactNode } from "react";
import type { IconType } from "react-icons";

import { cn } from "@/lib/utils";
import { CuriousField } from "@/components/curious-field";
import { Link } from "@/components/link";

/** Matches the header and the other pages. */
const CONTENT_WIDTH = "mx-auto max-w-sm md:max-w-3xl";

const CARD = "rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800";

const INLINE_LINK =
  "font-medium text-accent underline underline-offset-4 hover:no-underline dark:text-pink-400";

/** An icon with a title and, optionally, a sentence or two about it. */
export type PolicyItem = { icon: IconType; title: string; content?: ReactNode };

function IconTile({ icon: Icon, className }: { icon: IconType; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-lg text-pink-700 dark:bg-pink-900/50 dark:text-pink-300 print:hidden",
        className,
      )}
    >
      <Icon />
    </span>
  );
}

/** The opening of a policy page: its title over the glyph field and when it last changed. */
export function PolicyIntro({
  title,
  tagline,
  updated,
}: {
  title: string;
  tagline: string;
  /** The date of the last change, as YYYY-MM-DD. */
  updated: string;
}) {
  const date = new Date(updated).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      aria-labelledby="policy-heading"
      className="relative isolate px-4 pt-14 pb-20 md:pt-20 md:pb-24 print:p-0"
    >
      <CuriousField />
      <div className={CONTENT_WIDTH}>
        <div data-field-avoid className="w-fit animate-rise">
          <h1
            id="policy-heading"
            className="text-4xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-6xl dark:text-white"
          >
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-gray-600 md:text-lg dark:text-gray-300">{tagline}</p>
          <p className="mt-5 w-fit rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
            Last updated: <time dateTime={updated}>{date}</time>
          </p>
        </div>
      </div>
    </section>
  );
}

/** The column of text and sections below the intro. */
export function PolicyBody({ children }: { children: ReactNode }) {
  return (
    <div className="px-4 pb-20 text-gray-700 md:text-lg dark:text-gray-300">
      <div className={cn(CONTENT_WIDTH, "space-y-16 leading-relaxed md:leading-relaxed")}>
        {children}
      </div>
    </div>
  );
}

/** A titled part of a policy, which can be linked to by its id. */
export function PolicySection({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: IconType;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 space-y-5 print:mt-4"
    >
      <div className="flex items-center gap-3">
        <IconTile icon={icon} />
        <h2
          id={`${id}-heading`}
          className="text-2xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white"
        >
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

export function PolicySubheading({ children }: { children: ReactNode }) {
  return (
    <h3 className="pt-3 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
      {children}
    </h3>
  );
}

/** Links that jump to the sections of a long policy. */
export function PolicyContents({ sections }: { sections: { id: string; title: string }[] }) {
  return (
    <nav aria-label="On this page" className="print:hidden">
      <ul className="flex flex-wrap gap-2">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="block rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-accent hover:text-accent focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-pink-400"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Short points as a grid of cards. */
export function PolicyCards({ items }: { items: PolicyItem[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map(({ icon, title, content }) => (
        <li key={title} className={cn(CARD, "flex items-start gap-4 p-5")}>
          <IconTile icon={icon} />
          <div>
            <p className="font-bold text-gray-900 dark:text-white">{title}</p>
            <div className="text-base text-gray-600 dark:text-gray-300">{content}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Points in one card, a row each, for text that is too long for `PolicyCards`. */
export function PolicyDetails({ items }: { items: PolicyItem[] }) {
  return (
    <dl className={cn(CARD, "divide-y divide-gray-200 dark:divide-gray-700")}>
      {items.map(({ icon: Icon, title, content }) => (
        <div key={title} className="p-5 md:grid md:grid-cols-[12rem_1fr] md:gap-6">
          <dt className="flex items-center gap-2.5 self-start font-bold text-gray-900 dark:text-white">
            <Icon
              aria-hidden="true"
              className="shrink-0 text-pink-700 dark:text-pink-400 print:hidden"
            />
            {title}
          </dt>
          <dd className="mt-1 text-base md:mt-0">{content}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A list whose bullets are icons, in green for what is welcome and pink for what is not. */
export function PolicyList({
  items,
}: {
  items: { icon: IconType; tone?: "good" | "bad"; content: ReactNode }[];
}) {
  return (
    <ul className="space-y-3">
      {items.map(({ icon: Icon, tone = "good", content }, index) => (
        <li key={index} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs print:hidden",
              tone === "good"
                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                : "bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300",
            )}
          >
            <Icon />
          </span>
          <div className="min-w-0">{content}</div>
        </li>
      ))}
    </ul>
  );
}

/** A link inside a policy's text. */
export function PolicyLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn(INLINE_LINK, className)} {...props} />;
}

/** An email address to write to. */
export function PolicyEmail({ address }: { address: string }) {
  return (
    <a href={`mailto:${address}`} className={INLINE_LINK}>
      {address}
    </a>
  );
}
