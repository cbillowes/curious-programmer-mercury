"use client";

import { PointerEvent, ReactNode, useRef } from "react";

import { cn } from "@/lib/utils";

/** The furthest it leans, in degrees. */
const MAX_TILT = 7;

/** Leans its content towards the mouse, like a card held in the hand. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  function lean(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - left) / width - 0.5;
    const y = (event.clientY - top) / height - 0.5;
    ref.current?.style.setProperty("--tilt-x", `${-y * 2 * MAX_TILT}deg`);
    ref.current?.style.setProperty("--tilt-y", `${x * 2 * MAX_TILT}deg`);
  }

  function settle() {
    ref.current?.style.removeProperty("--tilt-x");
    ref.current?.style.removeProperty("--tilt-y");
  }

  // The outer element stays flat, so leaning never moves the edge away from the mouse.
  return (
    <div onPointerMove={lean} onPointerLeave={settle} className={className}>
      <div
        ref={ref}
        className={cn(
          "relative transition-transform duration-300 ease-out",
          "transform-[perspective(60rem)_rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] motion-reduce:transform-none",
        )}
      >
        {children}
      </div>
    </div>
  );
}
