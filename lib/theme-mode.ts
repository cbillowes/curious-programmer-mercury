export type ThemeMode = "light" | "dark" | "auto";

// The key flowbite-react stored the preference under. Kept so returning
// visitors keep the light or dark mode they chose.
export const THEME_MODE_KEY = "flowbite-theme-mode";

export const DEFAULT_THEME_MODE: ThemeMode = "auto";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "auto";
}

export function getStoredThemeMode(): ThemeMode {
  const stored = localStorage.getItem(THEME_MODE_KEY);
  return isThemeMode(stored) ? stored : DEFAULT_THEME_MODE;
}

/** Resolves "auto" to the operating system's colour scheme. */
export function resolveThemeMode(mode: ThemeMode): "light" | "dark" {
  if (mode !== "auto") return mode;
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

export function subscribeToSystemThemeMode(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Runs in <head> before the page paints, so the `dark` class is in place on
 * the first frame. It also follows OS and other-tab changes while the mode is
 * "auto" or changed elsewhere.
 */
export const THEME_MODE_SCRIPT = `(() => {
  try {
    const key = ${JSON.stringify(THEME_MODE_KEY)};
    const query = window.matchMedia(${JSON.stringify(DARK_QUERY)});
    const read = () => {
      const mode = localStorage.getItem(key);
      return mode === "light" || mode === "dark" || mode === "auto" ? mode : ${JSON.stringify(DEFAULT_THEME_MODE)};
    };
    const apply = (mode) => {
      const isDark = mode === "dark" || (mode === "auto" && query.matches);
      document.documentElement.classList.toggle("dark", isDark);
    };
    const mode = read();
    apply(mode);
    localStorage.setItem(key, mode);
    query.addEventListener("change", () => apply(read()));
    window.addEventListener("storage", (event) => {
      if (event.key === key) apply(read());
    });
  } catch {}
})();`;
