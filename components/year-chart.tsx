import { cn } from "@/lib/utils";

/** The shortest bar, as a percentage, so that a year with a single post can still be seen. */
const MIN_BAR_HEIGHT = 6;

/**
 * A bar per year that filters by that year when pressed. The faint bar is
 * everything from that year; the solid one is what matches the other filters.
 */
export function YearChart({
  totals,
  matches,
  selected,
  noun,
  onSelect,
}: {
  totals: Map<number, number>;
  matches: Map<number, number>;
  selected: number | null;
  /** What is being counted, in the plural. */
  noun: string;
  onSelect: (year: number | null) => void;
}) {
  const first = Math.min(...totals.keys());
  const last = Math.max(...totals.keys());
  const years = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const max = Math.max(...totals.values());
  const toHeight = (count: number) =>
    count === 0 ? "0%" : `${Math.max(MIN_BAR_HEIGHT, (count / max) * 100)}%`;

  return (
    <div role="group" aria-label={`Filter ${noun} by year`} className="flex gap-1 md:gap-2">
      {years.map((year) => {
        const total = totals.get(year) ?? 0;
        const count = matches.get(year) ?? 0;
        const active = selected === year;
        return (
          <button
            key={year}
            type="button"
            disabled={total === 0}
            aria-pressed={active}
            aria-label={`${year}: ${count} of ${total} ${noun}`}
            onClick={() => onSelect(active ? null : year)}
            className={cn(
              "group/bar min-w-0 flex-1 cursor-pointer rounded-md pt-1 text-center text-xs text-gray-600 tabular-nums transition-colors disabled:cursor-default dark:text-gray-400",
              "focus-visible:ring-4 focus-visible:ring-pink-500/30 focus-visible:outline-none enabled:hover:text-accent dark:enabled:hover:text-pink-400",
              active && "font-bold text-accent dark:text-pink-400",
            )}
          >
            <span
              className={cn(
                "block transition-opacity",
                !active &&
                  "opacity-0 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100",
                total === 0 && "invisible",
              )}
            >
              {count}
            </span>
            <span className="relative mt-2 block h-16 origin-bottom transition-transform duration-300 ease-spring group-enabled/bar:group-hover/bar:scale-y-110 motion-reduce:transform-none">
              <span
                className="absolute inset-x-0 bottom-0 rounded-t-sm bg-gray-200 dark:bg-gray-700"
                style={{ height: toHeight(total) }}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 rounded-t-sm bg-linear-to-t from-pink-600 to-violet-400 transition-[height,opacity] duration-500 ease-out motion-reduce:transition-none",
                  selected !== null && !active && "opacity-30",
                )}
                style={{ height: toHeight(count) }}
              />
            </span>
            <span className="mt-1 block border-t border-gray-300 pt-1 dark:border-gray-600">
              <span className="hidden sm:inline">{year}</span>
              <span className="sm:hidden">&rsquo;{String(year).slice(2)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
