"use client";

import { useState } from "react";
import type { AboutClaim } from "@/data/about";
import { FaArrowRight, FaCheck, FaRotateRight, FaXmark } from "react-icons/fa6";

import { cn } from "@/lib/utils";
import { Link } from "@/components/link";

const buttonClassName =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-2.5 font-medium transition duration-300 ease-spring hover:-translate-y-0.5 hover:shadow-lg active:scale-95 focus-visible:ring-4 focus-visible:ring-pink-500/40 focus-visible:outline-none motion-reduce:transform-none";

function getVerdict(score: number, total: number) {
  if (score === total) return "Have we met? You know me suspiciously well.";
  if (score >= total / 2) return "Not bad for someone who only just got here.";
  return "I’m harder to read than I thought. Good to meet you properly.";
}

/** A guessing game: is each statement a fact or a fib? Every answer links to the story behind it. */
export function FactOrFib({ claims }: { claims: AboutClaim[] }) {
  /** Whether each guess so far was right. */
  const [results, setResults] = useState<boolean[]>([]);
  const [index, setIndex] = useState(0);
  // The pressed button is replaced by the next one, which takes over the focus
  // it would otherwise lose. Nothing takes focus until the visitor plays.
  const [played, setPlayed] = useState(false);

  const claim = claims.at(index);
  const answered = results.length > index;
  const score = results.filter(Boolean).length;

  function guess(isFact: boolean) {
    if (!claim) return;
    setPlayed(true);
    setResults([...results, isFact === claim.isFact]);
  }

  function restart() {
    setResults([]);
    setIndex(0);
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg md:p-10 dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-6 flex items-center justify-between gap-4 text-sm text-gray-600 dark:text-gray-300">
        <p>{claim ? `${index + 1} of ${claims.length}` : "All done"}</p>
        <div className="flex gap-1.5" aria-hidden="true">
          {claims.map(({ statement }, position) => (
            <span
              key={statement}
              className={cn(
                "size-2.5 rounded-full bg-gray-200 transition-colors dark:bg-gray-600",
                position === index &&
                  "ring-2 ring-pink-500 ring-offset-2 dark:ring-offset-gray-800",
                results[position] === true && "bg-green-500 dark:bg-green-400",
                results[position] === false && "bg-orange-400 dark:bg-orange-400",
              )}
            />
          ))}
        </div>
      </div>

      <div aria-live="polite" className="min-h-64 md:min-h-52">
        {claim ? (
          <div key={index} className={cn(played && "animate-rise")}>
            <p className="text-2xl leading-snug font-extrabold tracking-tighter text-balance text-gray-900 md:text-3xl dark:text-white">
              {claim.statement}
            </p>
            {answered && (
              <div className="mt-5 flex flex-col items-start gap-4 md:flex-row md:gap-6">
                <p
                  className={cn(
                    "shrink-0 -rotate-6 animate-stamp rounded-md border-4 px-3 py-1 text-xl font-extrabold tracking-widest uppercase",
                    claim.isFact
                      ? "border-green-600 text-green-600 dark:border-green-400 dark:text-green-400"
                      : "border-pink-600 text-pink-600 dark:border-pink-400 dark:text-pink-400",
                  )}
                >
                  {claim.isFact ? "Fact" : "Fib"}
                </p>
                <div className="text-gray-700 dark:text-gray-300">
                  <p className="md:text-lg">
                    <strong>{results[index] ? "You got it." : "I got you."}</strong> {claim.truth}
                  </p>
                  <Link
                    href={claim.href}
                    className="mt-2 inline-block font-medium text-accent underline-offset-4 hover:underline dark:text-pink-400"
                  >
                    Read: {claim.post}
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-rise">
            <p className="text-2xl font-extrabold tracking-tighter text-gray-900 md:text-3xl dark:text-white">
              You got {score} out of {claims.length}.
            </p>
            <p className="mt-3 text-gray-700 md:text-lg dark:text-gray-300">
              {getVerdict(score, claims.length)}
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {!claim && (
          <button
            type="button"
            autoFocus
            onClick={restart}
            className={cn(buttonClassName, "bg-pink-600 text-white")}
          >
            <FaRotateRight aria-hidden="true" /> Play again
          </button>
        )}
        {claim && answered && (
          <button
            key="next"
            type="button"
            autoFocus
            onClick={() => setIndex(index + 1)}
            className={cn(buttonClassName, "bg-pink-600 text-white")}
          >
            {index + 1 < claims.length ? "Next one" : "How did I do?"}
            <FaArrowRight aria-hidden="true" />
          </button>
        )}
        {claim && !answered && (
          <>
            <button
              key="fact"
              type="button"
              autoFocus={played}
              onClick={() => guess(true)}
              className={cn(buttonClassName, "bg-green-700 text-white")}
            >
              <FaCheck aria-hidden="true" /> Fact
            </button>
            <button
              key="fib"
              type="button"
              onClick={() => guess(false)}
              className={cn(buttonClassName, "bg-pink-600 text-white")}
            >
              <FaXmark aria-hidden="true" /> Fib
            </button>
          </>
        )}
      </div>
    </div>
  );
}
