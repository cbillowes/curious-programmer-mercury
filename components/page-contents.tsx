"use client";

import { useEffect, useRef, useState } from "react";
import * as emoji from "node-emoji";
import { FaListUl } from "react-icons/fa6";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import { getHeadings, rehypeHeadingIds, rehypeOutline, type Heading } from "@/lib/headings";
import { cn } from "@/lib/utils";
import { Button } from "@/components/button";
import { Modal, ModalBody, ModalHeader } from "@/components/modal";

const TITLE = "On this page";
// Fewer headings than this don't need a list.
const MIN_HEADINGS = 2;
// The start of the text: the `#article` section in components/content.tsx.
const BEGINNING = { id: "article", text: "The beginning" };
// Just below where a heading lands when it is jumped to (`scroll-mt-36`).
const READING_LINE = 160;

const indents = ["pl-4", "pl-8", "pl-12"];

/** The id of the last heading scrolled past, which is the section being read, or the beginning. */
function useActiveHeading(headings: Heading[]) {
  const [activeId, setActiveId] = useState(BEGINNING.id);

  useEffect(() => {
    function update() {
      const passed = headings.findLast(({ id }) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= READING_LINE;
      });
      setActiveId(passed?.id ?? BEGINNING.id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  return activeId;
}

function HeadingList({
  headings,
  activeId,
  className,
  onNavigate,
}: {
  headings: Heading[];
  activeId?: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const topLevel = Math.min(...headings.map(({ level }) => level));

  // Keep the current section in view when the list itself scrolls.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !active) return;
    list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
  }, [activeId]);

  return (
    <ol
      ref={listRef}
      className={cn(
        "relative overflow-y-auto border-l-2 border-gray-200 dark:border-gray-700",
        className,
      )}
    >
      {[{ ...BEGINNING, level: topLevel }, ...headings].map(({ id, text, level }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === activeId ? "location" : undefined}
            onClick={onNavigate}
            className={cn(
              "block border-l-4 py-1.5 pr-2 leading-snug wrap-break-word transition-colors focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:outline-none focus-visible:ring-inset",
              indents[level - topLevel],
              id === activeId
                ? "border-pink-600 font-semibold text-gray-900 dark:border-yellow-300 dark:text-white"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            )}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );
}

function Contents({ headings }: { headings: Heading[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const activeId = useActiveHeading(headings);
  const close = () => setIsOpen(false);

  return (
    <>
      <div className="absolute inset-y-0 left-[calc(50%+26rem)] z-10 hidden w-[calc(50vw-29rem)] max-w-72 xl:block print:hidden">
        <nav aria-label={TITLE} className="sticky top-32 text-sm">
          <p className="mb-3 flex items-center gap-2 font-bold text-gray-900 dark:text-white">
            <FaListUl aria-hidden="true" className="text-pink-600 dark:text-yellow-300" />
            {TITLE}
          </p>
          <HeadingList
            headings={headings}
            activeId={activeId}
            className="max-h-[calc(100dvh-14rem)]"
          />
        </nav>
      </div>

      <Button
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="fixed right-4 bottom-4 z-40 h-12 gap-2 rounded-full shadow-lg xl:hidden print:hidden"
      >
        <FaListUl aria-hidden="true" />
        {TITLE}
      </Button>
      <Modal show={isOpen} size="lg" onClose={close} className="z-100">
        <ModalHeader onClose={close}>{TITLE}</ModalHeader>
        <ModalBody>
          <nav aria-label={TITLE}>
            <HeadingList headings={headings} activeId={activeId} onNavigate={close} />
          </nav>
        </ModalBody>
      </Modal>
    </>
  );
}

// Defined once so that the list keeps its state when the page renders again.
const components: Components = {
  nav: ({ node }) => {
    const headings = node ? getHeadings(node) : [];
    return headings.length < MIN_HEADINGS ? null : <Contents headings={headings} />;
  },
};

/**
 * Links to the beginning of the text and the headings in `content`, marking the
 * section being read: a list beside the text on wide screens, and a button that
 * opens it on others. The parent must be `relative` and wrap the text the list
 * should stay beside, in a section with the id `article`.
 */
export function PageContents({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeHeadingIds, rehypeOutline]}
      components={components}
    >
      {emoji.emojify(content)}
    </ReactMarkdown>
  );
}
