"use client";

import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaArrowLeft, FaCheck, FaRegCommentDots, FaRegCopy, FaShareNodes } from "react-icons/fa6";

import { getShareUrl, trackEvent } from "@/lib/analytics";
import { getQuoteShareLinks, getQuoteUrl } from "@/lib/quote";
import { cn } from "@/lib/utils";
import { COMMENTS_ID } from "@/components/comments";

type Quote = { text: string; range: Range };

// Waits for a selection made by keyboard or touch handles to settle.
const SETTLE_DELAY = 250;
const VIEWPORT_PADDING = 8;
// The fixed site header and the sticky title under it.
const HEADER_HEIGHT = 120;
const OFFSET = 10;
// Clears the selection handles on touch screens.
const TOUCH_OFFSET = 32;

const itemClassName =
  "inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:outline-none";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** The text selected inside `content`, if any. */
function readQuote(content: HTMLElement): Quote | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  // Triple-clicking the last paragraph ends the range at the very start of
  // whatever follows the content.
  const endsInside = content.contains(range.endContainer) || range.endOffset === 0;
  if (!content.contains(range.startContainer) || !endsInside) return null;
  const text = selection.toString();
  return text.trim() ? { text, range: range.cloneRange() } : null;
}

/** Places the toolbar above the selection, or below it on touch screens and when there is no room. */
function placeToolbar(toolbar: HTMLElement, container: HTMLElement, range: Range) {
  const target = range.getBoundingClientRect();
  const origin = container.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = toolbar;
  // The browser shows its own menu above a selection made by touch.
  const isTouch = window.matchMedia("(pointer: coarse)").matches;

  const above = target.top - height - OFFSET;
  const below = target.bottom + (isTouch ? TOUCH_OFFSET : OFFSET);
  const fitsAbove = above >= HEADER_HEIGHT && above + height <= window.innerHeight;
  const fitsBelow = below >= HEADER_HEIGHT && below + height <= window.innerHeight;
  const [first, second] = isTouch
    ? [fitsBelow && below, fitsAbove && above]
    : [fitsAbove && above, fitsBelow && below];
  const top = first || second || HEADER_HEIGHT;

  const maxLeft = document.documentElement.clientWidth - VIEWPORT_PADDING - width;
  const centred = target.left + target.width / 2 - width / 2;
  const left = Math.max(VIEWPORT_PADDING, Math.min(centred, maxLeft));

  toolbar.style.top = `${top - origin.top}px`;
  toolbar.style.left = `${left - origin.left}px`;
}

function Toolbar({
  quote,
  title,
  slug,
  onComment,
  onMessage,
}: {
  quote: Quote;
  title: string;
  slug: string;
  onComment: () => void;
  onMessage: (message: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const { range } = quote;
  const text = quote.text.trim();

  useLayoutEffect(() => {
    const toolbar = ref.current;
    const container = toolbar?.parentElement;
    if (!toolbar || !container) return;
    const place = () => placeToolbar(toolbar, container, range);
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [range, isSharing]);

  // The pressed button is replaced along with the rest of the row, so hand its focus on.
  function toggleSharing() {
    flushSync(() => setIsSharing(!isSharing));
    ref.current?.querySelector("button")?.focus({ preventScroll: true });
  }

  async function handleCopy() {
    const isCopied = await copyText(text);
    setCopied(isCopied);
    onMessage(isCopied ? "Copied to clipboard" : "Your browser blocked copying");
  }

  async function handleNativeShare(url: string) {
    try {
      await navigator.share({ title, text: `“${text}”`, url: getShareUrl(url, "share_sheet") });
      trackEvent("share", { method: "Share sheet", content_type: "quote" });
    } catch {
      // The visitor closed the share sheet, which needs no response.
    }
  }

  function renderShareItems() {
    const url = getQuoteUrl(slug, quote.text, range);
    return (
      <>
        <button type="button" aria-label="Back" onClick={toggleSharing} className={itemClassName}>
          <FaArrowLeft aria-hidden="true" />
        </button>
        {getQuoteShareLinks(title, text, url).map(({ name, href }) => (
          <a
            key={name}
            href={href}
            onClick={() => trackEvent("share", { method: name, content_type: "quote" })}
            aria-label={`Share on ${name}`.replace("on Email", "by Email")}
            className={itemClassName}
            {...(!href.startsWith("mailto:") && {
              target: "_blank",
              rel: "nofollow noopener noreferrer",
            })}
          >
            {name}
          </a>
        ))}
        {"share" in navigator && (
          <button type="button" onClick={() => handleNativeShare(url)} className={itemClassName}>
            More…
          </button>
        )}
      </>
    );
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label={isSharing ? "Share selected text" : "Selected text"}
      data-selection-toolbar
      // Pressing a button would otherwise clear the selection.
      onMouseDown={(event) => event.preventDefault()}
      className="absolute z-50 flex w-max max-w-[calc(100vw-1rem)] flex-wrap items-center justify-center rounded-3xl border border-gray-700 bg-gray-900 p-1 text-white shadow-xl transition duration-200 select-none motion-reduce:transition-none dark:bg-gray-800 starting:translate-y-1 starting:opacity-0 print:hidden"
    >
      {isSharing ? (
        renderShareItems()
      ) : (
        <>
          <button type="button" onClick={handleCopy} className={itemClassName}>
            {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button type="button" onClick={toggleSharing} className={itemClassName}>
            <FaShareNodes aria-hidden="true" />
            Share
          </button>
          <button type="button" onClick={onComment} className={itemClassName}>
            <FaRegCommentDots aria-hidden="true" />
            Comment
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Offers to copy, share or comment on text selected inside `children`. Tab
 * moves from the selection into the toolbar and Escape dismisses it.
 */
export function SelectionToolbar({
  title,
  slug,
  children,
}: {
  title: string;
  slug: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [message, setMessage] = useState({ text: "", isVisible: false });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isPointerDown = false;
    let isUsingToolbar = false;

    const getToolbar = () =>
      containerRef.current?.querySelector<HTMLElement>("[data-selection-toolbar]");

    function readSoon(delay: number) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (contentRef.current && !isPointerDown) setQuote(readQuote(contentRef.current));
      }, delay);
    }

    function handleSelectionChange() {
      // Tapping the toolbar clears the selection on some touch screens.
      if (isUsingToolbar) return;
      if (window.getSelection()?.isCollapsed) {
        clearTimeout(timer);
        setQuote(null);
      } else {
        readSoon(SETTLE_DELAY);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      isUsingToolbar = Boolean(getToolbar()?.contains(event.target as Node));
      if (isUsingToolbar || event.button !== 0) return;
      isPointerDown = true;
      setQuote(null);
    }

    function handlePointerEnd() {
      if (!isPointerDown) return;
      isPointerDown = false;
      // The browser clears a clicked selection just after the pointer is released.
      readSoon(10);
    }

    function handleKeyDown(event: KeyboardEvent) {
      // Keys pressed from here on may change the selection again.
      isUsingToolbar = false;
      const toolbar = getToolbar();
      if (!toolbar) return;
      if (event.key === "Escape") {
        setQuote(null);
      } else if (
        event.key === "Tab" &&
        !event.shiftKey &&
        !toolbar.contains(document.activeElement)
      ) {
        event.preventDefault();
        toolbar.querySelector("button")?.focus({ preventScroll: true });
      }
    }

    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("pointerup", handlePointerEnd);
    document.addEventListener("pointercancel", handlePointerEnd);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerup", handlePointerEnd);
      document.removeEventListener("pointercancel", handlePointerEnd);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!message.text) return;
    const timer = setTimeout(() => setMessage({ text: "", isVisible: false }), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  // The comment box belongs to another site (utterances), so the quote can't be
  // filled in; it is copied for the visitor to paste.
  async function handleComment() {
    if (!quote) return;
    const markdown = quote.text.trim().replace(/^/gm, "> ");
    const isCopied = await copyText(`${markdown}\n\n`);
    window.getSelection()?.removeAllRanges();
    setQuote(null);
    setMessage({
      text: isCopied
        ? "Quote copied. Paste it into your comment."
        : "Your browser blocked copying the quote, but you can still comment.",
      isVisible: true,
    });
    const comments = document.getElementById(COMMENTS_ID);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    comments?.focus({ preventScroll: true });
    comments?.scrollIntoView({ behavior: isReduced ? "auto" : "smooth" });
  }

  return (
    <div ref={containerRef} className="relative">
      <div ref={contentRef}>{children}</div>
      {quote && (
        <Toolbar
          key={quote.text}
          quote={quote}
          title={title}
          slug={slug}
          onComment={handleComment}
          onMessage={(text) => setMessage({ text, isVisible: false })}
        />
      )}
      <p
        role="status"
        className={cn(
          message.isVisible
            ? "fixed bottom-16 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-3xl border border-gray-700 bg-gray-900 px-5 py-3 text-center text-sm font-medium text-white shadow-xl dark:bg-gray-800 print:hidden"
            : "sr-only",
        )}
      >
        {message.text}
      </p>
    </div>
  );
}
