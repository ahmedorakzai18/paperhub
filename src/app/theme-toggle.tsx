"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "purana-parcha-theme";
const LEGACY_STORAGE_KEY = "paperhub-theme";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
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

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        theme === null
          ? "Toggle color theme"
          : theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
      }
      className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-control border border-rule-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
    >
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full bg-highlight"
      />
      <span>
        {theme === null ? "Theme" : theme === "dark" ? "Light mode" : "Dark mode"}
      </span>
    </button>
  );
}
