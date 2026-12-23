"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { FaXmark } from "react-icons/fa6";

import { cn } from "@/lib/utils";

const sizes = {
  lg: "max-w-lg",
  "2xl": "max-w-2xl",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const TitleIdContext = createContext<string | undefined>(undefined);

function getFocusable(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
}

/** Keeps Tab and Shift+Tab cycling inside the dialog. */
function trapFocus(event: KeyboardEvent, container: HTMLElement) {
  const focusable = getFocusable(container);
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * A dialog over a dimmed backdrop. It closes on Escape and on a click outside
 * it, locks page scroll and holds keyboard focus while open, and returns focus
 * to where it was when it closes.
 */
export function Modal({
  show,
  onClose,
  size = "2xl",
  className,
  children,
}: {
  show: boolean;
  onClose: () => void;
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const content = contentRef.current;
    if (!show || !content) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { body, documentElement } = document;
    const { overflow, paddingRight } = body.style;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = "hidden";
    body.style.paddingRight = `${scrollbarWidth}px`;

    // An element inside with `autoFocus` may already hold focus.
    if (!content.contains(document.activeElement)) {
      (getFocusable(content)[0] ?? content).focus();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      else if (event.key === "Tab" && content) trapFocus(event, content);
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
      previouslyFocused?.focus();
    };
  }, [show]);

  if (!show) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex h-screen items-center justify-center overflow-x-hidden overflow-y-auto md:h-full",
        "bg-gray-900/50 dark:bg-gray-900/80",
        className,
      )}
      onMouseDown={(event) => {
        if (!contentRef.current?.contains(event.target as Node)) onClose();
      }}
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn("relative h-full w-full p-4 outline-none md:h-auto", sizes[size])}
      >
        <div className="relative flex max-h-[90dvh] flex-col rounded-lg bg-white shadow dark:bg-gray-800">
          <TitleIdContext.Provider value={titleId}>{children}</TitleIdContext.Provider>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ModalHeader({
  className,
  onClose,
  children,
}: {
  className?: string;
  /** Adds a close button. */
  onClose?: () => void;
  children: ReactNode;
}) {
  const titleId = useContext(TitleIdContext);
  return (
    <div
      className={cn(
        "flex items-start justify-between rounded-t border-b px-5 pt-5 pb-5 dark:border-gray-600",
        className,
      )}
    >
      <h3 id={titleId} className="text-xl font-medium text-gray-900 dark:text-white">
        {children}
      </h3>
      {onClose && (
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-m-1 cursor-pointer rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:outline-none dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
        >
          <FaXmark aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ModalBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex-1 overflow-auto p-6", className)}>{children}</div>;
}

export function ModalFooter({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-b border-t border-gray-200 p-6 dark:border-gray-600",
        className,
      )}
    >
      {children}
    </div>
  );
}
