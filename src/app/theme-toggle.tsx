"use client";

import { useSyncExternalStore } from "react";
import { track } from "@/lib/analytics";

const STORAGE_KEY = "purana-parcha-theme";
const LEGACY_STORAGE_KEY = "paperhub-theme";
const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export type ThemeMode = "system" | "light" | "dark";
type ResolvedTheme = "light" | "dark";
type ThemeSnapshot = string | null;

const listeners = new Set<() => void>();

function readSavedMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === "light" || legacy === "dark") {
      localStorage.setItem(STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      return legacy;
    }
  } catch {
    // Ignore storage errors (e.g. restricted browsing contexts).
  }
  return "system";
}

function getSystemIsDark(): boolean {
  try {
    return window.matchMedia(COLOR_SCHEME_QUERY).matches;
  } catch {
    return false;
  }
}

function applyThemeToDocument(mode: ThemeMode) {
  const isDark = mode === "dark" || (mode === "system" && getSystemIsDark());
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.dataset.themeMode = mode;
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  // Live-update whenever the PC/browser color scheme changes, ONLY while in System mode.
  let mediaQuery: MediaQueryList | null = null;
  function handleSystemChange() {
    if (readSavedMode() === "system") {
      applyThemeToDocument("system");
      notifyListeners();
    }
  }

  try {
    mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleSystemChange);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleSystemChange);
    }
  } catch {
    mediaQuery = null;
  }

  function handleStorage(event: StorageEvent) {
    if (
      event.key === null ||
      event.key === STORAGE_KEY ||
      event.key === LEGACY_STORAGE_KEY
    ) {
      applyThemeToDocument(readSavedMode());
      callback();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleSystemChange);
      } else if (typeof mediaQuery.removeListener === "function") {
        mediaQuery.removeListener(handleSystemChange);
      }
    }
  };
}

// Encoded string snapshot so useSyncExternalStore gets referentially stable values.
function getSnapshot(): ThemeSnapshot {
  const mode = readSavedMode();
  const resolved: ResolvedTheme = document.documentElement.classList.contains(
    "dark",
  )
    ? "dark"
    : "light";
  return `${mode}:${resolved}`;
}

function getServerSnapshot(): ThemeSnapshot {
  return null;
}

function setManualTheme(next: ResolvedTheme) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g. restricted browsing contexts).
  }
  applyThemeToDocument(next);
  notifyListeners();
}

export default function ThemeToggle() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  let mode: ThemeMode | null = null;
  let resolved: ResolvedTheme | null = null;
  if (snapshot) {
    const [rawMode, rawResolved] = snapshot.split(":");
    mode =
      rawMode === "light" || rawMode === "dark" || rawMode === "system"
        ? rawMode
        : "system";
    resolved = rawResolved === "dark" ? "dark" : "light";
  }

  function handleToggle() {
    const currentlyDark = document.documentElement.classList.contains("dark");
    const next: ResolvedTheme = currentlyDark ? "light" : "dark";
    setManualTheme(next);
    track("theme_toggle", { theme: next, source: "manual" });
  }

  const isDark = resolved === "dark";
  const nextLabel = isDark ? "light" : "dark";
  const label =
    resolved === null || mode === null
      ? "Toggle color theme (follows system preference by default)"
      : mode === "system"
        ? `Theme: System (${resolved}). Switch to ${nextLabel} mode`
        : `Theme: ${mode} (manual). Switch to ${nextLabel} mode`;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      aria-pressed={resolved === null ? undefined : isDark}
      data-theme-mode={mode ?? "system"}
      className="group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control focus-visible:outline-offset-0"
    >
      <span
        aria-hidden="true"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-control border border-rule-strong bg-surface text-ink transition-colors group-hover:border-ink group-hover:bg-surface-subtle"
      >
        {/* Moon icon shown in light mode (click switches to dark mode) */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute scale-100 rotate-0 opacity-100 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:scale-75 dark:-rotate-90 dark:opacity-0"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        {/* Sun icon shown in dark mode (click switches to light mode) */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute scale-75 rotate-90 opacity-0 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:scale-100 dark:rotate-0 dark:opacity-100"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      </span>
    </button>
  );
}
