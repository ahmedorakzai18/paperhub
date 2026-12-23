"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "purana-parcha-theme";
const LEGACY_STORAGE_KEY = "paperhub-theme";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);

  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) {
      const saved = (() => {
        try {
          return localStorage.getItem(STORAGE_KEY);
        } catch {
          return null;
        }
      })();
      if (saved === "dark" || saved === "light") {
        document.documentElement.classList.toggle("dark", saved === "dark");
      }
      callback();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): "light" | "dark" {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): null {
  return null;
}

function setTheme(next: "light" | "dark") {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem(STORAGE_KEY, next);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g. restricted browsing contexts).
  }
  for (const listener of listeners) {
    listener();
  }
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleToggle() {
    const current = getSnapshot();
    setTheme(current === "dark" ? "light" : "dark");
  }

  const isDark = theme === "dark";
  const label =
    theme === null
      ? "Toggle color theme"
      : isDark
        ? "Switch to light mode"
        : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      aria-pressed={theme === null ? undefined : isDark}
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
