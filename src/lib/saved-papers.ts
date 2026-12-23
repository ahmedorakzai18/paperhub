"use client";

import { useSyncExternalStore } from "react";
import { SAMPLE_PAPERS } from "./catalog";

export const SAVED_STORAGE_KEY = "purana-parcha-saved";

const VALID_PAPER_IDS = new Set(SAMPLE_PAPERS.map((paper) => paper.id));
const EMPTY_IDS: string[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined = undefined;
let cachedIds: string[] = EMPTY_IDS;

function parseIds(raw: string | null): string[] {
  if (!raw) {
    return EMPTY_IDS;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return EMPTY_IDS;
    }

    const valid: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed) {
      if (typeof item === "string" && VALID_PAPER_IDS.has(item) && !seen.has(item)) {
        seen.add(item);
        valid.push(item);
      }
    }
    return valid.length > 0 ? valid : EMPTY_IDS;
  } catch {
    return EMPTY_IDS;
  }
}

function getSnapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVED_STORAGE_KEY);
  } catch {
    return EMPTY_IDS;
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedIds = parseIds(raw);
  }
  return cachedIds;
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

function getHydratedSnapshot(): boolean {
  return true;
}

function getHydratedServerSnapshot(): boolean {
  return false;
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key === SAVED_STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeIds(nextIds: string[]) {
  const raw = nextIds.length > 0 ? JSON.stringify(nextIds) : null;
  try {
    if (raw === null) {
      localStorage.removeItem(SAVED_STORAGE_KEY);
    } else {
      localStorage.setItem(SAVED_STORAGE_KEY, raw);
    }
  } catch {
    // Ignore storage errors (e.g. restricted browsing contexts).
  }

  cachedRaw = raw;
  cachedIds = nextIds.length > 0 ? nextIds : EMPTY_IDS;
  for (const listener of listeners) {
    listener();
  }
}

export function toggleSavedPaper(paperId: string) {
  if (!VALID_PAPER_IDS.has(paperId)) {
    return;
  }
  const current = getSnapshot();
  if (current.includes(paperId)) {
    writeIds(current.filter((id) => id !== paperId));
  } else {
    writeIds([...current, paperId]);
  }
}

export function removeSavedPaper(paperId: string) {
  const current = getSnapshot();
  if (!current.includes(paperId)) {
    return;
  }
  writeIds(current.filter((id) => id !== paperId));
}

export function clearSavedPapers() {
  writeIds([]);
}

export function useSavedPaperIds() {
  const savedIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isHydrated = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getHydratedServerSnapshot,
  );

  return {
    savedIds,
    isHydrated,
    isSaved: (id: string) => savedIds.includes(id),
    toggleSaved: toggleSavedPaper,
    removeSaved: removeSavedPaper,
    clearSaved: clearSavedPapers,
  };
}
