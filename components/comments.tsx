"use client";

import { useEffect, useRef } from "react";
import { useThemeMode } from "@/hooks/use-theme-mode";

import { Link } from "./link";

export const COMMENTS_ID = "comments";

const UTTERANCES_ORIGIN = "https://utteranc.es";

export function Comments() {
  // computedMode resolves "auto" to the OS preference, matching the site's `dark` class.
  const { computedMode } = useThemeMode();
  const theme = computedMode === "dark" ? "github-dark" : "github-light";
  const commentsRef = useRef<HTMLDivElement>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    const container = commentsRef.current;
    if (!container) return;

    if (isInitializedRef.current) {
      // The utterances script replaces itself with an iframe once it runs.
      // Until then, update the attribute it reads; afterwards, message the iframe.
      container.querySelector("script")?.setAttribute("theme", theme);
      const iframe = container.querySelector<HTMLIFrameElement>("iframe.utterances-frame");
      if (!iframe) return;
      const setTheme = () =>
        iframe.contentWindow?.postMessage({ type: "set-theme", theme }, UTTERANCES_ORIGIN);
      setTheme();
      // A message sent before the iframe has loaded is lost, so send it again on load.
      iframe.addEventListener("load", setTheme, { once: true });
      return () => iframe.removeEventListener("load", setTheme);
    }
    isInitializedRef.current = true;

    // Inject once and never remove it in a cleanup: utterances inserts its iframe
    // next to its own <script>, so removing the script while it is still loading
    // (e.g. during React Strict Mode's effect re-run) throws "The element has no parent".
    const scriptEl = document.createElement("script");
    scriptEl.src = `${UTTERANCES_ORIGIN}/client.js`;
    scriptEl.async = true;
    scriptEl.crossOrigin = "anonymous";
    scriptEl.setAttribute("repo", "cbillowes/curious-programmer-mercury");
    scriptEl.setAttribute("issue-term", "title");
    scriptEl.setAttribute("theme", theme);
    container.appendChild(scriptEl);
  }, [theme]);

  return (
    <section
      id={COMMENTS_ID}
      aria-label="Comments"
      tabIndex={-1}
      className="scroll-mt-32 focus:outline-none"
    >
      <div className="mt-4" ref={commentsRef} />
      <div className="mt-2 text-center text-xs leading-loose opacity-70">
        By commenting, you automatically agree to the{" "}
        <Link
          href="/community"
          className="border-b"
          target="_blank"
          rel="noopener noreferrer"
          title="Community Guidelines"
        >
          Community Guidelines
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="border-b"
          target="_blank"
          rel="noopener noreferrer"
          title="Privacy Policy"
        >
          Privacy Policy
        </Link>
        .
      </div>
    </section>
  );
}
