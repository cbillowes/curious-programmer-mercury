"use client";

import { useEffect } from "react";
import { useThemeMode } from "@/hooks/use-theme-mode";

import { fontVariables } from "@/lib/fonts";
import { ErrorMessage } from "@/components/error";

import "./globals.css";

/**
 * Replaces the root layout when it fails, so it brings its own document, styles,
 * fonts and theme, and leaves out the header and footer in case they are what broke.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const { computedMode } = useThemeMode();

  // Rendered on the client, where an inline theme script would never run.
  // React clears <html>'s attributes when it hands the document back to the
  // root layout after a retry, so the cleanup puts the class back too.
  useEffect(() => {
    const apply = () => {
      document.documentElement.classList.toggle("dark", computedMode === "dark");
    };
    apply();
    return apply;
  }, [computedMode]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Something went wrong | Curious Programmer</title>
      </head>
      <body className={`${fontVariables} antialiased`}>
        <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
          <ErrorMessage error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
