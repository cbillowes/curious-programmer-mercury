"use client";

import { useEffect, useId, useState } from "react";
import { useThemeMode } from "@/hooks/use-theme-mode";
import mermaid, { type MermaidConfig } from "mermaid";

// Colours from the palette in `app/globals.css`, so diagrams sit in the page
// like the site's tables and code blocks. Diagrams set only what they must
// highlight, such as start and stop nodes, with a `classDef`.
const THEMES: Record<"light" | "dark", MermaidConfig["themeVariables"]> = {
  light: {
    background: "transparent",
    primaryColor: "#ffffff",
    primaryBorderColor: "#9ca3af", // gray-400
    primaryTextColor: "#111827", // gray-900
    lineColor: "#6b7280", // gray-500
    edgeLabelBackground: "#f9fafb", // gray-50, the article background
    clusterBkg: "#f3f4f6", // gray-100
    clusterBorder: "#d1d5db", // gray-300
  },
  dark: {
    background: "transparent",
    primaryColor: "#1f2937", // gray-800
    primaryBorderColor: "#4b5563", // gray-600
    primaryTextColor: "#f3f4f6", // gray-100
    lineColor: "#9ca3af", // gray-400
    edgeLabelBackground: "#111827", // gray-900, the article background
    clusterBkg: "#1f2937", // gray-800
    clusterBorder: "#374151", // gray-700
  },
};

/** Renders a Mermaid diagram, redrawn in the colours of the current mode. */
export function Mermaid({ content }: { content: string }) {
  const { computedMode } = useThemeMode();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [svg, setSvg] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      darkMode: computedMode === "dark",
      // SVG text rather than HTML, so the article's paragraph styles can't resize labels.
      htmlLabels: false,
      themeVariables: {
        ...THEMES[computedMode],
        // next/font gives Open Sans a generated family name; read it from its variable.
        fontFamily:
          getComputedStyle(document.body).getPropertyValue("--font-open-sans") || "sans-serif",
        fontSize: "14px",
      },
      flowchart: {
        nodeSpacing: 40,
        rankSpacing: 30,
        padding: 12,
        curve: "linear",
      },
    });

    mermaid
      .render(id, content)
      .then(({ svg }) => {
        if (cancelled) return;
        setSvg(svg);
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [content, computedMode, id]);

  if (failed) {
    return <pre className="overflow-x-auto">{content}</pre>;
  }

  return (
    <figure
      // Not "mermaid": Mermaid redraws elements with that class on page load,
      // which would change the server-rendered HTML before React hydrates it.
      className="diagram flex justify-center overflow-x-auto rounded-xl border border-gray-200 p-6 dark:border-gray-700"
      aria-busy={!svg}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
