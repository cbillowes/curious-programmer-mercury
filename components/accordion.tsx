"use client";

import { ReactNode, useId, useState } from "react";

import { cn } from "@/lib/utils";

type AccordionItem = {
  key: string;
  title: ReactNode;
  content: ReactNode;
};

function AccordionPanel({ item, initiallyOpen }: { item: AccordionItem; initiallyOpen: boolean }) {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const contentId = useId();

  // A fragment, not a wrapper: the accordion's dividers and rounded corners
  // apply to the titles and contents as direct children.
  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center justify-between p-5 text-left font-bold first:rounded-t-lg last:rounded-b-lg",
          "hover:bg-gray-100 focus:ring-4 focus:ring-gray-200 dark:hover:bg-gray-800 dark:focus:ring-gray-800",
          isOpen
            ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
            : "text-gray-500 dark:text-gray-400",
        )}
      >
        <h2>{item.title}</h2>
        <svg
          aria-hidden="true"
          className={cn("h-6 w-6 shrink-0", isOpen && "rotate-180")}
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 0 1 1.414 0L10 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 0 1 0-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <div
        id={contentId}
        hidden={!isOpen}
        className="p-5 first:rounded-t-lg last:rounded-b-lg dark:bg-gray-900"
      >
        {item.content}
      </div>
    </>
  );
}

/** Panels open and close independently; the first starts open. */
export function Accordion({ items }: { items: AccordionItem[] }) {
  return (
    <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
      {items.map((item, index) => (
        <AccordionPanel key={item.key} item={item} initiallyOpen={index === 0} />
      ))}
    </div>
  );
}
