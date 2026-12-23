"use client";

import { ReactNode, useId, useState } from "react";

/** One story told at several lengths; the visitor picks how much of it they have time for. */
export function StoryLength({
  legend,
  versions,
}: {
  legend: string;
  versions: { label: string; content: ReactNode }[];
}) {
  const name = useId();
  const [selected, setSelected] = useState(0);

  return (
    <>
      <fieldset className="print:hidden">
        <legend className="mb-4 text-3xl leading-tight font-extrabold tracking-tighter text-gray-900 md:text-4xl dark:text-white">
          {legend}
        </legend>
        <div className="inline-flex flex-wrap gap-1 rounded-3xl border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-800">
          {versions.map(({ label }, index) => (
            <label
              key={label}
              className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:text-accent has-checked:bg-pink-600 has-checked:text-white has-focus-visible:ring-4 has-focus-visible:ring-pink-500/40 md:text-base dark:text-gray-300 dark:hover:text-pink-400 dark:has-checked:text-white"
            >
              <input
                type="radio"
                name={name}
                checked={selected === index}
                onChange={() => setSelected(index)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {/* Every version is in the page, so search engines can read the ones that are hidden. */}
      <div aria-live="polite" className="mt-6">
        {versions.map(({ label, content }, index) => (
          <div
            key={label}
            hidden={selected !== index}
            className="animate-rise space-y-4 text-lg leading-relaxed text-gray-700 md:text-xl md:leading-relaxed dark:text-gray-300"
          >
            {content}
          </div>
        ))}
      </div>
    </>
  );
}
