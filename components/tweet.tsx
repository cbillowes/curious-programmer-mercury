import { Fragment } from "react";
import { FaXTwitter } from "react-icons/fa6";
import type { ExtraProps } from "react-markdown";

import { Link } from "@/components/link";

type HastElement = NonNullable<ExtraProps["node"]>;
type HastNode = HastElement["children"][number];

type Segment = { text: string; href?: string };

type TweetProps = {
  /** The tweet's text, with its links. */
  segments: Segment[];
  name: string;
  handle: string;
  url: string;
  date: string;
};

/** The script Twitter's embed code loads to turn the quote into a widget; the card replaces it. */
export function isTweetScript(node: HastElement | undefined) {
  const src = node?.properties.src;
  return typeof src === "string" && src.includes("platform.twitter.com/widgets.js");
}

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

/** A link without Twitter's `ref_src` tracking, which also keeps Link's own query valid. */
function withoutTracking(href: string) {
  try {
    const url = new URL(href);
    url.searchParams.delete("ref_src");
    return url.toString();
  } catch {
    return href;
  }
}

function toSegments(nodes: HastNode[]): Segment[] {
  const segments = nodes.flatMap((node): Segment[] => {
    if (node.type === "text") return [{ text: node.value }];
    if (node.type !== "element") return [];
    const href = node.properties.href;
    if (node.tagName === "a" && typeof href === "string") {
      return [{ text: textOf(node).trim(), href: withoutTracking(href) }];
    }
    return toSegments(node.children);
  });
  // Embed code is often wrapped over several indented lines.
  return segments
    .map((segment) => ({ ...segment, text: segment.text.replace(/\s+/g, " ") }))
    .filter((segment) => segment.text !== "")
    .flatMap((segment, index, all) =>
      // Twitter drops the line break between links on their own lines, which runs them together.
      segment.href && all[index - 1]?.href ? [{ text: " " }, segment] : [segment],
    );
}

function trimEnds(segments: Segment[]) {
  const trimmed = [...segments];
  const last = trimmed.length - 1;
  if (last < 0) return trimmed;
  trimmed[0] = { ...trimmed[0], text: trimmed[0].text.trimStart() };
  trimmed[last] = { ...trimmed[last], text: trimmed[last].text.trimEnd() };
  return trimmed;
}

/**
 * Reads the parts of Twitter's embed code:
 * `<blockquote class="twitter-tweet"><p>text</p>— Name (@handle) <a href="url">date</a></blockquote>`.
 * Returns null for any other blockquote.
 */
export function parseTweet(node: HastElement | undefined): TweetProps | null {
  const className = node?.properties.className;
  if (!node || !Array.isArray(className) || !className.includes("twitter-tweet")) return null;

  const elements = node.children.filter((child) => child.type === "element");
  const text = elements.find((child) => child.tagName === "p");
  const link = elements.findLast((child) => child.tagName === "a");
  const href = link?.properties.href;
  const byline = node.children
    .filter((child) => child.type === "text")
    .map(textOf)
    .join(" ")
    .match(/—\s*(.+?)\s*\((@\w+)\)/);
  if (!text || !link || typeof href !== "string" || !byline) return null;

  return {
    segments: trimEnds(toSegments(text.children)),
    name: byline[1],
    handle: byline[2],
    url: withoutTracking(href),
    date: textOf(link).trim(),
  };
}

/** The date as YYYY-MM-DD for `<time>`, read the same way on the server and in the browser. */
function toDateTime(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * A tweet as a card, drawn from its embed code. Nothing is loaded from Twitter,
 * so the card shows without its script, cookies or a network request.
 */
export function Tweet({ segments, name, handle, url, date }: TweetProps) {
  return (
    <figure className="mx-auto mb-8 max-w-xl rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      <figcaption className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-pink-500 to-purple-600 text-sm font-bold text-white"
        >
          {initials(name)}
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate font-bold text-gray-900 dark:text-white">{name}</span>
          <span className="truncate text-sm text-gray-500 dark:text-gray-400">{handle}</span>
        </span>
        <FaXTwitter
          aria-hidden="true"
          className="ml-auto size-5 shrink-0 text-gray-900 dark:text-white"
        />
      </figcaption>
      <blockquote
        cite={url}
        className="tweet my-4 text-lg leading-8 wrap-break-word whitespace-normal text-gray-900 dark:text-gray-100"
      >
        {segments.map((segment, index) => (
          <Fragment key={index}>
            {segment.href ? (
              <Link href={segment.href} hideExternal showTooltip={false}>
                {segment.text}
              </Link>
            ) : (
              segment.text
            )}
          </Fragment>
        ))}
      </blockquote>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        <time dateTime={toDateTime(date)}>{date}</time>
        <Link href={url} showTooltip={false} className="text-sm!">
          View on X
        </Link>
      </div>
    </figure>
  );
}
