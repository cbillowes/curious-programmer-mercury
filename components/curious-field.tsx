"use client";

import { useEffect, useRef, useState } from "react";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { FaPause, FaPlay } from "react-icons/fa6";

import { createGlyphField, type GlyphField } from "@/lib/glyph-field";

/**
 * A decorative field of code glyphs that lean towards the pointer, filling the
 * nearest `<section>`, which must be positioned. Mark the text it should stay
 * clear of with `data-field-avoid`. Visitors can pause it, and it holds still
 * for those who prefer reduced motion.
 */
export function CuriousField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<GlyphField>(null);
  const [paused, setPaused] = useState(false);
  const { computedMode } = useThemeMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const field = createGlyphField(canvas, host);
    fieldRef.current = field;
    return () => field.destroy();
  }, []);

  useEffect(() => fieldRef.current?.setTheme(computedMode), [computedMode]);
  useEffect(() => fieldRef.current?.setPaused(paused), [paused]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full mask-b-from-70% font-mono print:hidden"
      />
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        className="absolute right-4 bottom-4 z-10 cursor-pointer rounded-full border border-gray-300 bg-white/70 p-2.5 text-xs text-gray-600 backdrop-blur transition-colors hover:border-accent hover:text-accent focus-visible:ring-4 focus-visible:ring-accent/30 focus-visible:outline-none motion-reduce:hidden dark:border-gray-700 dark:bg-gray-800/70 dark:text-gray-300 print:hidden"
      >
        <span className="sr-only">
          {paused ? "Play background animation" : "Pause background animation"}
        </span>
        {paused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
      </button>
    </>
  );
}
