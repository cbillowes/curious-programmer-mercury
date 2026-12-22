/**
 * The drawing behind components/curious-field.tsx: a grid of code glyphs that
 * lean towards whatever has their attention, and light up as they do.
 *
 * Attention follows the visitor's pointer. Without one it wanders by itself.
 * A press sends out a ripple.
 */

const GLYPHS = ["{", "}", "(", ")", "=>", "λ", "?", ";", "[", "]", "</", "&&", "#", "*", "::", "!"];

const SPACING = 46;
const FONT_SIZE = 17;
/** How far attention reaches, in pixels. */
const REACH = 210;
/** How far a glyph moves towards the point of attention, in pixels. */
const LEAN = 14;
/** Space kept clear around the text, in pixels. */
const CLEARANCE = 14;
/** How long the pointer's position holds attention after it last moved. */
const POINTER_HOLD_MS = 2500;
const RIPPLE_SPEED = 0.6;
const RIPPLE_WIDTH = 90;
const RIPPLE_MS = 2200;

const THEMES = {
  light: { rest: "#6b7280", restAlpha: 0.2, lit: ["#d61f69", "#7e3af2", "#1c64f2", "#057a55"] },
  dark: { rest: "#9ca3af", restAlpha: 0.16, lit: ["#f17eb8", "#ac94fa", "#76a9fa", "#31c48d"] },
};

type Theme = keyof typeof THEMES;
type Point = { x: number; y: number };
type Glyph = Point & { text: string; colour: number; energy: number };
type Ripple = Point & { start: number };

export type GlyphField = {
  setTheme: (theme: Theme) => void;
  setPaused: (paused: boolean) => void;
  destroy: () => void;
};

/** A repeatable pseudo-random number from 0 to 1 for a cell of the grid. */
function noise(column: number, row: number) {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Draws the field on `canvas`, filling `host` and following the pointer over it.
 * Glyphs stay clear of the elements in `host` marked with `data-field-avoid`.
 */
export function createGlyphField(canvas: HTMLCanvasElement, host: HTMLElement): GlyphField {
  const context = canvas.getContext("2d");
  if (!context) return { setTheme() {}, setPaused() {}, destroy() {} };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const avoided = Array.from(host.querySelectorAll<HTMLElement>("[data-field-avoid]"));
  const fontFamily = getComputedStyle(canvas).fontFamily;

  let theme: Theme = "light";
  let paused = false;
  let visible = true;
  let frame = 0;
  let width = 0;
  let height = 0;
  let glyphs: Glyph[] = [];
  let ripples: Ripple[] = [];
  let pointer: (Point & { time: number }) | null = null;
  const attention: Point = { x: 0, y: 0 };

  function layOut() {
    const bounds = host.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context!.setTransform(scale, 0, 0, scale, 0, 0);

    const clear = avoided.map((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return {
        left: left - bounds.left - CLEARANCE,
        right: right - bounds.left + CLEARANCE,
        top: top - bounds.top - CLEARANCE,
        bottom: bottom - bounds.top + CLEARANCE,
      };
    });

    glyphs = [];
    for (let row = 0; row * SPACING < height; row++) {
      for (let column = 0; column * SPACING < width; column++) {
        const x = (column + 0.5) * SPACING + (noise(column, row) - 0.5) * 16;
        const y = (row + 0.5) * SPACING + (noise(row, column + 50) - 0.5) * 16;
        const covered = clear.some(
          (box) => x > box.left && x < box.right && y > box.top && y < box.bottom,
        );
        if (covered) continue;
        glyphs.push({
          x,
          y,
          text: GLYPHS[Math.floor(noise(column + 9, row + 4) * GLYPHS.length)],
          colour: Math.floor(noise(column + 21, row + 13) * THEMES.light.lit.length),
          energy: 0,
        });
      }
    }
  }

  function moveAttention(now: number) {
    const held = pointer && now - pointer.time < POINTER_HOLD_MS;
    const target = held
      ? pointer!
      : {
          x: width * (0.62 + 0.32 * Math.sin(now / 2900)),
          y: height * (0.5 + 0.38 * Math.sin(now / 1900 + 1)),
        };
    const ease = held ? 0.16 : 0.03;
    attention.x += (target.x - attention.x) * ease;
    attention.y += (target.y - attention.y) * ease;
  }

  function rippleEnergy(glyph: Glyph, now: number) {
    return ripples.reduce((strongest, ripple) => {
      const age = now - ripple.start;
      const distance = Math.hypot(glyph.x - ripple.x, glyph.y - ripple.y);
      const fromCrest = Math.abs(distance - age * RIPPLE_SPEED);
      const strength = (1 - fromCrest / RIPPLE_WIDTH) * (1 - age / RIPPLE_MS);
      return Math.max(strongest, strength);
    }, 0);
  }

  function draw(now: number, still: boolean) {
    const { rest, restAlpha, lit } = THEMES[theme];
    context!.clearRect(0, 0, width, height);
    context!.font = `600 ${FONT_SIZE}px ${fontFamily}`;
    context!.textAlign = "center";
    context!.textBaseline = "middle";

    for (const glyph of glyphs) {
      const dx = attention.x - glyph.x;
      const dy = attention.y - glyph.y;
      const distance = Math.hypot(dx, dy) || 1;

      if (!still) {
        const near = Math.max(0, 1 - distance / REACH);
        const target = Math.max(near, rippleEnergy(glyph, now));
        // Quick to take an interest, slow to lose it.
        glyph.energy += (target - glyph.energy) * (target > glyph.energy ? 0.2 : 0.05);
      }

      const { energy } = glyph;
      const lean = energy * Math.min(LEAN, distance);
      context!.save();
      context!.translate(glyph.x + (dx / distance) * lean, glyph.y + (dy / distance) * lean);
      context!.rotate((dx / Math.max(distance, 60)) * energy * 0.6);
      context!.scale(1 + energy * 0.7, 1 + energy * 0.7);
      context!.globalAlpha = restAlpha * (1 - energy);
      context!.fillStyle = rest;
      context!.fillText(glyph.text, 0, 0);
      if (energy > 0.01) {
        context!.globalAlpha = Math.min(1, energy * 1.2);
        context!.fillStyle = lit[glyph.colour];
        context!.fillText(glyph.text, 0, 0);
      }
      context!.restore();
    }
  }

  function tick(now: number) {
    ripples = ripples.filter((ripple) => now - ripple.start < RIPPLE_MS);
    moveAttention(now);
    draw(now, false);
    frame = requestAnimationFrame(tick);
  }

  /** Runs the animation only while it can be seen and is wanted. */
  function update() {
    cancelAnimationFrame(frame);
    if (paused || reducedMotion.matches) {
      draw(performance.now(), true);
    } else if (visible) {
      frame = requestAnimationFrame(tick);
    }
  }

  function onPointerMove(event: PointerEvent) {
    const bounds = host.getBoundingClientRect();
    pointer = {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      time: performance.now(),
    };
  }

  function onPointerDown(event: PointerEvent) {
    onPointerMove(event);
    ripples.push({ x: pointer!.x, y: pointer!.y, start: performance.now() });
  }

  function onPointerLeave() {
    pointer = null;
  }

  function onReducedMotionChange() {
    // Settle, so the still picture isn't caught mid-gesture.
    for (const glyph of glyphs) glyph.energy = 0;
    update();
  }

  const resizeObserver = new ResizeObserver(() => {
    layOut();
    update();
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });

  layOut();
  attention.x = width * 0.75;
  attention.y = height * 0.4;
  // Say hello: one ripple spreads from the right as the page opens.
  ripples.push({ ...attention, start: performance.now() + 200 });

  resizeObserver.observe(host);
  avoided.forEach((element) => resizeObserver.observe(element));
  visibilityObserver.observe(host);
  reducedMotion.addEventListener("change", onReducedMotionChange);
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  host.addEventListener("pointerdown", onPointerDown, { passive: true });
  host.addEventListener("pointerleave", onPointerLeave);

  return {
    setTheme(next) {
      theme = next;
      update();
    },
    setPaused(next) {
      paused = next;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reducedMotion.removeEventListener("change", onReducedMotionChange);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}
