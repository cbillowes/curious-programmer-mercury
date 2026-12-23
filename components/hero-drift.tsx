"use client";

import { ReactNode, useState } from "react";

import { cn } from "@/lib/utils";
import { PauseButton } from "@/components/pause-button";

/**
 * Slowly zooms and pans its content, like a documentary still, with a pause button above
 * the credit. It fills the nearest positioned element, which should hide what overflows.
 */
export function HeroDrift({ children, credit }: { children: ReactNode; credit?: ReactNode }) {
  const [paused, setPaused] = useState(false);

  return (
    <>
      <div
        className={cn(
          "absolute inset-0 animate-drift motion-reduce:animate-none",
          paused && "[animation-play-state:paused]",
        )}
      >
        {children}
      </div>
      <div className="absolute right-2 bottom-2 z-10 flex flex-col items-end gap-2">
        <PauseButton
          paused={paused}
          onToggle={() => setPaused(!paused)}
          label="hero image animation"
        />
        {credit}
      </div>
    </>
  );
}
