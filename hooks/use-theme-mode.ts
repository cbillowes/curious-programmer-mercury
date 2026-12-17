"use client";

import { useSyncExternalStore } from "react";

import {
  getStoredThemeMode,
  resolveThemeMode,
  subscribeToSystemThemeMode,
  THEME_MODE_KEY,
  type ThemeMode,
} from "@/lib/theme-mode";

// Tells every component using the hook in this tab that the mode changed.
const CHANGE_EVENT = "theme-mode-change";

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_MODE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  document.addEventListener(CHANGE_EVENT, onChange);
  const unsubscribeSystem = subscribeToSystemThemeMode(onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    document.removeEventListener(CHANGE_EVENT, onChange);
    unsubscribeSystem();
  };
}

const getComputedMode = () => resolveThemeMode(getStoredThemeMode());

/**
 * The visitor's theme mode. `mode` is the saved choice, which may be "auto";
 * `computedMode` resolves "auto" to the OS preference and matches the
 * `dark` class on <html>.
 */
export function useThemeMode() {
  const mode = useSyncExternalStore<ThemeMode>(subscribe, getStoredThemeMode, () => "auto");
  const computedMode = useSyncExternalStore(subscribe, getComputedMode, () => "light" as const);

  function setMode(newMode: ThemeMode) {
    localStorage.setItem(THEME_MODE_KEY, newMode);
    document.documentElement.classList.toggle("dark", resolveThemeMode(newMode) === "dark");
    document.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function toggleMode() {
    setMode(computedMode === "dark" ? "light" : "dark");
  }

  return { mode, computedMode, setMode, toggleMode };
}
