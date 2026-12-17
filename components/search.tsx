"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { liteClient as algoliasearch } from "algoliasearch/lite";
import { FaSearch } from "react-icons/fa";
import { FaAlgolia } from "react-icons/fa6";
import { FiCommand } from "react-icons/fi";
import {
  InstantSearch,
  useInstantSearch,
  useSearchBox,
  UseSearchBoxProps,
} from "react-instantsearch";

import { ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY } from "@/lib/config";
import { cn } from "@/lib/utils";
import { ImageContainer } from "@/components/image-container";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/modal";
import { Spinner } from "@/components/spinner";

const searchClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY);

const alertColors = {
  red: "border-red-500 bg-red-100 text-red-700 dark:bg-red-200 dark:text-red-800",
  yellow: "border-yellow-500 bg-yellow-100 text-yellow-700 dark:bg-yellow-200 dark:text-yellow-800",
};

function SearchAlert({
  color,
  children,
}: {
  color: keyof typeof alertColors;
  children: ReactNode;
}) {
  return (
    <div
      role="alert"
      className={cn("flex flex-col gap-2 rounded-lg p-4 text-sm", alertColors[color])}
    >
      <div className="flex items-center">
        <div>{children}</div>
      </div>
    </div>
  );
}

function Hit({
  hit,
  onNavigate,
}: {
  hit: {
    slug: string;
    title: string;
    abstract?: string;
    imageUrl?: string;
    excerpt?: string;
    tags?: string[];
  };
  onNavigate: () => void;
}) {
  const { slug, imageUrl, title, abstract, excerpt, tags } = hit;
  return (
    <div>
      <Link href={slug} onClick={onNavigate}>
        <div className="mb-2 flex cursor-pointer items-center gap-4 rounded-lg py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
          {imageUrl && (
            <ImageContainer
              width={200}
              height={80}
              className="hidden rounded-md md:block"
              src={imageUrl}
              alt={title}
              priority={true}
              fill={true}
            />
          )}
          <div>
            <h2 className="text-lg font-bold text-pink-600">{title}</h2>
            <p className="text-gray-700 dark:text-gray-300">
              {(abstract ?? excerpt)?.substring(0, 250)}
            </p>
            <div>
              {tags?.map((tag) => (
                <span key={tag} className="mr-2 text-sm text-gray-500 dark:text-gray-400">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

function CustomSearchBox(props: UseSearchBoxProps & { onNavigate: () => void }) {
  const { onNavigate } = props;
  const { query, refine } = useSearchBox(props);
  const { status, error, results } = useInstantSearch();
  const [inputValue, setInputValue] = useState(query);

  return (
    <div className="w-full">
      <div role="search" className="relative mb-4 flex w-full items-center gap-2">
        <div className="flex w-full items-center gap-2">
          <div className="flex w-full">
            <div className="relative w-full">
              <input
                aria-label="Search"
                autoComplete="off"
                autoCorrect="on"
                autoCapitalize="off"
                placeholder="Search for something…"
                spellCheck={false}
                maxLength={512}
                type="search"
                className={cn(
                  "block w-full rounded-lg border p-2.5 text-sm",
                  "border-gray-300 bg-gray-50 text-gray-900 placeholder-gray-500",
                  "dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400",
                  "focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none",
                  "dark:focus:border-primary-500 dark:focus:ring-primary-500",
                )}
                value={inputValue}
                onChange={(event) => {
                  setInputValue(event.currentTarget.value);
                  refine(event.currentTarget.value);
                }}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    refine(inputValue);
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
      {["loading", "stalled"].includes(status) ? (
        <Spinner aria-label="Loading..." className="flex w-full items-center justify-center" />
      ) : (
        <div>
          {error && <SearchAlert color="red">Error: {error.message}</SearchAlert>}
          {results && results.hits.length === 0 && (
            <SearchAlert color="yellow">No results found.</SearchAlert>
          )}
          {results && results.hits.length > 0 && (
            <div className="mb-8 max-h-80 overflow-scroll">
              {results.hits.map((hit) => (
                <Hit key={hit.objectID} hit={hit} onNavigate={onNavigate} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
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
      <Modal show={isOpen} onClose={() => setIsOpen(false)} className="text-black dark:text-white">
        <ModalHeader className="border-gray-200 pb-0 dark:border-gray-800">
          Search for something
        </ModalHeader>
        <ModalBody className="max-h-[400px] overflow-hidden px-4 py-2 pb-8">
          <CustomSearchBox onNavigate={() => setIsOpen(false)} />
        </ModalBody>
        <ModalFooter className="px-4 py-4">
          <p className="text-md flex w-full items-center justify-end gap-1 text-gray-500 dark:text-gray-400">
            Powered by <FaAlgolia /> AlgoliaSearch
          </p>
        </ModalFooter>
      </Modal>
    </InstantSearch>
  );
}
