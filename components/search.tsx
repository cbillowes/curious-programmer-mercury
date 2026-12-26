"use client";

import {
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { liteClient as algoliasearch } from "algoliasearch/lite";
import NProgress from "nprogress";
import { FaSearch } from "react-icons/fa";
import { FaAlgolia, FaArrowRight } from "react-icons/fa6";
import { FiCommand } from "react-icons/fi";
import {
  Highlight,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch";

import { trackEvent } from "@/lib/analytics";
import { ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY } from "@/lib/config";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Modal, ModalHeader } from "@/components/modal";
import { Spinner } from "@/components/spinner";

const searchClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY);

/** Topics offered as one-click searches before anything is typed. */
const SUGGESTIONS = ["Clojure", "React", "Next.js", "Git", "Productivity", "Mindset"];

/** What a page is, from the start of its slug. */
const TYPES = [
  { prefix: "/blog/", label: "Article" },
  { prefix: "/scribbles/", label: "Scribble" },
  { prefix: "/courses/", label: "Course" },
];

/** The fields of a page in the search index that the results show. */
type SearchFields = {
  slug: string;
  title: string;
  abstract?: string;
  excerpt?: string;
  imageUrl?: string;
};

type SearchHit = ReturnType<typeof useHits<SearchFields>>["items"][number];

function getType(slug: string) {
  return TYPES.find(({ prefix }) => slug.startsWith(prefix))?.label;
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-5 items-center justify-center rounded border border-gray-200 bg-gray-50 px-1 font-sans text-[0.7rem] text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300">
      {children}
    </kbd>
  );
}

function Hit({
  hit,
  id,
  active,
  onActivate,
  onNavigate,
}: {
  hit: SearchHit;
  id: string;
  active: boolean;
  onActivate: () => void;
  onNavigate: () => void;
}) {
  const { slug, imageUrl, abstract, excerpt } = hit;
  const type = getType(slug);

  return (
    <li id={id} role="option" aria-selected={active} onMouseMove={onActivate}>
      <NextLink
        href={slug}
        tabIndex={-1}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-4 rounded-lg p-3 transition-colors",
          active && "bg-gray-100 dark:bg-gray-700/60",
        )}
      >
        {imageUrl && (
          <ImageContainer
            width={96}
            height={56}
            src={imageUrl}
            alt=""
            containerClassName="hidden shrink-0 overflow-hidden rounded-md bg-gray-100 sm:block dark:bg-gray-700"
          />
        )}
        <div className="min-w-0 flex-1">
          {type && (
            <p className="text-xs font-semibold tracking-wide text-accent uppercase">{type}</p>
          )}
          <p className="font-semibold text-gray-900 dark:text-white">
            <Highlight
              hit={hit}
              attribute="title"
              classNames={{
                highlighted:
                  "rounded-sm bg-yellow-200 text-inherit dark:bg-yellow-400/30 dark:text-white",
              }}
            />
          </p>
          {(abstract ?? excerpt) && (
            <p className="mt-0.5 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
              {abstract ?? excerpt}
            </p>
          )}
        </div>
        <FaArrowRight
          aria-hidden="true"
          className={cn(
            "hidden shrink-0 text-gray-400 sm:block dark:text-gray-500",
            !active && "invisible",
          )}
        />
      </NextLink>
    </li>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { query, refine } = useSearchBox();
  const { status, error } = useInstantSearch();
  const { items } = useHits<SearchFields>();
  const [inputValue, setInputValue] = useState(query);
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const hasSearchedRef = useRef(false);
  const openedRef = useRef<string>(undefined);
  const optionId = (index: number) => `${listId}-option-${index}`;

  const hasQuery = inputValue.trim().length > 0;
  const hits = hasQuery ? items : [];
  const isLoading = ["loading", "stalled"].includes(status);
  const active = Math.min(activeIndex, Math.max(hits.length - 1, 0));
  const activeId = hits.length > 0 ? optionId(active) : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  // Once, when the panel closes, rather than for every letter typed.
  const reportSearch = useEffectEvent(() => {
    const term = inputValue.trim().toLowerCase();
    // Google Analytics doesn't allow personal data, such as an email address.
    if (!hasSearchedRef.current || term.length < 2 || term.includes("@")) return;
    trackEvent("search", {
      search_term: term.slice(0, 100),
      ...(!isLoading && !error && { result_count: hits.length }),
      ...(openedRef.current && { opened: openedRef.current }),
    });
  });

  useEffect(() => () => reportSearch(), []);

  function search(value: string) {
    hasSearchedRef.current = true;
    setInputValue(value);
    setActiveIndex(0);
    refine(value);
  }

  // On the document, not the input: a click in the panel, such as on a
  // suggestion that then disappears, can take focus away from the input.
  const onArrowKey = useEffectEvent((event: KeyboardEvent) => {
    if (hits.length === 0 || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    setActiveIndex((active + step + hits.length) % hits.length);
    inputRef.current?.focus();
  });

  useEffect(() => {
    document.addEventListener("keydown", onArrowKey);
    return () => document.removeEventListener("keydown", onArrowKey);
  }, []);

  function openHit(slug: string) {
    openedRef.current = slug;
    onClose();
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || hits.length === 0) return;
    event.preventDefault();
    NProgress.start();
    router.push(hits[active].slug);
    openHit(hits[active].slug);
  }

  return (
    <>
      <div
        role="search"
        className="flex items-center gap-3 border-b border-gray-200 px-4 dark:border-gray-700"
      >
        <FaSearch aria-hidden="true" className="shrink-0 text-gray-400" />
        <input
          ref={inputRef}
          role="combobox"
          aria-label="Search the blog"
          aria-expanded={hits.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={512}
          placeholder="Search articles, scribbles and courses…"
          className="min-w-0 flex-1 bg-transparent py-4 text-base text-gray-900 placeholder-gray-400 outline-none dark:text-white dark:placeholder-gray-500"
          value={inputValue}
          onChange={(event) => search(event.currentTarget.value)}
          onKeyDown={onKeyDown}
          autoFocus
        />
        {hasQuery && isLoading && <Spinner aria-label="Searching" className="size-4" />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="rounded focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none"
        >
          <Kbd>Esc</Kbd>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2 md:max-h-[60vh]">
        {!hasQuery && (
          <div className="px-3 py-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Type to search, or try one of these:
            </p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => {
                      search(suggestion);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700 transition-colors hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none dark:border-gray-700 dark:text-gray-300"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasQuery && error && (
          <p role="alert" className="px-3 py-6 text-center text-sm text-red-600 dark:text-red-400">
            Search isn’t working right now: {error.message}
          </p>
        )}

        {hasQuery && !error && !isLoading && hits.length === 0 && (
          <div className="px-3 py-8 text-center">
            <p className="font-medium text-gray-900 dark:text-white">
              No results for “{inputValue.trim()}”
            </p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Try different words, or{" "}
              <NextLink
                href="/tags"
                onClick={onClose}
                className="font-medium text-accent hover:text-accent/75"
              >
                browse by tag
              </NextLink>
              .
            </p>
          </div>
        )}

        {hits.length > 0 && (
          <ul id={listId} role="listbox" aria-label="Search results">
            {hits.map((hit, index) => (
              <Hit
                key={hit.objectID}
                hit={hit}
                id={optionId(index)}
                active={index === active}
                onActivate={() => setActiveIndex(index)}
                onNavigate={() => openHit(hit.slug)}
              />
            ))}
          </ul>
        )}

        <p aria-live="polite" className="sr-only">
          {hasQuery && !isLoading && `${hits.length} ${hits.length === 1 ? "result" : "results"}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-gray-200 px-4 py-2.5 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400">
        <p className="hidden items-center gap-3 sm:flex">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to move
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> to open
          </span>
        </p>
        <p className="ml-auto flex items-center gap-1">
          Search by <FaAlgolia aria-hidden="true" /> Algolia
        </p>
      </div>
    </>
  );
}

export function Search() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((x) => !x);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <InstantSearch indexName="Pages" searchClient={searchClient}>
      <button
        type="button"
        aria-label="Search"
        className="flex items-center gap-2 rounded-lg p-2.5 text-lg text-gray-500 hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 focus:outline-none dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-700"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center text-sm text-gray-400 dark:text-gray-500">
          <FiCommand />
          &nbsp;K
        </div>
        <FaSearch />
      </button>
      <Modal
        show={isOpen}
        onClose={() => setIsOpen(false)}
        className="z-110 items-start md:pt-[12vh]"
      >
        <ModalHeader className="sr-only">Search</ModalHeader>
        <SearchPanel onClose={() => setIsOpen(false)} />
      </Modal>
    </InstantSearch>
  );
}
