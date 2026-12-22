"use client";

import { ReactNode, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type Placement = "top" | "bottom";

// Gap between the trigger and the tooltip, and the closest it may sit to the
// viewport's edge.
const OFFSET = 8;
const VIEWPORT_PADDING = 8;

/**
 * Shows `content` above (or below) `children` on hover and keyboard focus. It
 * flips to the other side when there is no room, and shifts sideways to stay
 * inside the viewport.
 */
export function Tooltip({
  content,
  placement = "top",
  className,
  children,
}: {
  content?: ReactNode;
  placement?: Placement;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const targetRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ side: placement, shift: 0 });

  if (!content) return <>{children}</>;

  function show() {
    const target = targetRef.current?.getBoundingClientRect();
    const tooltip = tooltipRef.current;
    if (target && tooltip) {
      const { offsetWidth: width, offsetHeight: height } = tooltip;
      const fitsAbove = target.top - height - OFFSET >= 0;
      const fitsBelow = target.bottom + height + OFFSET <= window.innerHeight;
      const side =
        placement === "top"
          ? fitsAbove || !fitsBelow
            ? "top"
            : "bottom"
          : fitsBelow || !fitsAbove
            ? "bottom"
            : "top";
      const left = target.left + target.width / 2 - width / 2;
      const maxLeft = document.documentElement.clientWidth - VIEWPORT_PADDING - width;
      const clampedLeft = Math.max(VIEWPORT_PADDING, Math.min(left, maxLeft));
      setPosition({ side, shift: clampedLeft - left });
    }
    setOpen(true);
  }

  const hide = () => setOpen(false);
  const isTop = position.side === "top";

  return (
    <span
      ref={targetRef}
      className="relative block w-fit"
      aria-describedby={open ? id : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event) => event.key === "Escape" && hide()}
    >
      {children}
      <span
        ref={tooltipRef}
        id={id}
        role="tooltip"
        style={{ transform: `translateX(calc(-50% + ${position.shift}px))` }}
        className={cn(
          "absolute left-1/2 z-10 inline-block w-max max-w-[calc(100vw-16px)] rounded-lg px-3 py-2 text-sm font-medium shadow-sm",
          // Reset type styles the tooltip would otherwise inherit from its
          // trigger, such as a heading's tight tracking.
          "text-left leading-normal tracking-normal whitespace-normal normal-case not-italic",
          "bg-gray-900 text-white transition-opacity duration-300 dark:bg-gray-700",
          isTop ? "bottom-full mb-2" : "top-full mt-2",
          !open && "invisible opacity-0",
          className,
        )}
      >
        <span className="relative z-20 block">{content}</span>
        <span
          aria-hidden="true"
          style={{ left: `calc(50% - ${position.shift}px)` }}
          className={cn(
            "absolute z-10 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900 dark:bg-gray-700",
            isTop ? "-bottom-1" : "-top-1",
          )}
        />
      </span>
    </span>
  );
}
