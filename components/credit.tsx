"use client";

import { cn } from "@/lib/utils";
import { Link } from "@/components/link";

/** Credits an image, in its bottom right corner unless `className` places it elsewhere. */
export function Credit({
  credit,
  creditSource,
  creditLink,
  className = "absolute right-2 bottom-2 z-50",
}: {
  credit?: string;
  creditSource?: string;
  creditLink?: string;
  className?: string;
}) {
  return (
    creditLink && (
      <div className={cn("rounded bg-black text-sm text-white", className)}>
        <Link
          href={creditLink}
          className="cursor-pointer px-4 py-2"
          title="Open credit source"
          hideExternal={true}
          showTooltip={false}
        >
          {credit} {credit && creditSource && " | "} {creditSource}
        </Link>
      </div>
    )
  );
}
