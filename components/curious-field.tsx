"use client";

import { useEffect, useRef, useState } from "react";
import { useThemeMode } from "@/hooks/use-theme-mode";

import { createGlyphField, type GlyphField } from "@/lib/glyph-field";
import { PauseButton } from "@/components/pause-button";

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
      <PauseButton
        paused={paused}
        onToggle={() => setPaused(!paused)}
        label="background animation"
        className="absolute right-4 bottom-4 z-10"
      />
    </>
  );
}
