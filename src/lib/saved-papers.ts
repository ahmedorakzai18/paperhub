"use client";

import { useSyncExternalStore } from "react";
import { track } from "./analytics";
import { SAMPLE_PAPERS, resolvePaperId } from "./catalog";

export const SAVED_STORAGE_KEY = "purana-parcha-saved";
export const SAVED_STORAGE_VERSION = 2;

type StoredSavedV2 = {
  version: typeof SAVED_STORAGE_VERSION;
  ids: string[];
};

const VALID_PAPER_IDS = new Set(SAMPLE_PAPERS.map((paper) => paper.id));
const EMPTY_IDS: string[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined = undefined;
let cachedIds: string[] = EMPTY_IDS;

function normalizeIds(rawList: unknown[]): string[] {
  const valid: string[] = [];
  const seen = new Set<string>();
  for (const item of rawList) {
    if (typeof item !== "string") continue;
    const resolved = resolvePaperId(item);
    if (resolved && VALID_PAPER_IDS.has(resolved) && !seen.has(resolved)) {
      seen.add(resolved);
      valid.push(resolved);
    }
  }
  return valid.length > 0 ? valid : EMPTY_IDS;
}

function parseStoredIds(raw: string | null): {
  ids: string[];
  needsMigration: boolean;
} {
  if (!raw) {
    return { ids: EMPTY_IDS, needsMigration: false };
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    // Legacy v1 array format: ["discrete-midterm-2025", ...]
    if (Array.isArray(parsed)) {
      return { ids: normalizeIds(parsed), needsMigration: true };
    }

    // Current v2 versioned format: { version: 2, ids: ["1001", ...] }
    if (
      parsed &&
      typeof parsed === "object" &&
      "version" in parsed &&
      "ids" in parsed &&
      (parsed as StoredSavedV2).version === SAVED_STORAGE_VERSION &&
      Array.isArray((parsed as StoredSavedV2).ids)
    ) {
      const normalized = normalizeIds((parsed as StoredSavedV2).ids);
      const rawIds = (parsed as StoredSavedV2).ids;
      const needsMigration = normalized.length !== rawIds.length;
      return { ids: normalized, needsMigration };
    }

    // Unknown or corrupted schema: reset safely
    return { ids: EMPTY_IDS, needsMigration: true };
  } catch {
    // Corrupted JSON: ignore safely and clear on next write
    return { ids: EMPTY_IDS, needsMigration: true };
  }
}

function serializeIds(ids: string[]): string | null {
  if (ids.length === 0) {
    return null;
  }
  const payload: StoredSavedV2 = {
    version: SAVED_STORAGE_VERSION,
    ids,
  };
  return JSON.stringify(payload);
}

function getSnapshot(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVED_STORAGE_KEY);
  } catch {
    return EMPTY_IDS;
  }

  if (raw !== cachedRaw) {
    const { ids, needsMigration } = parseStoredIds(raw);
    if (needsMigration) {
      const migratedRaw = serializeIds(ids);
      try {
        if (migratedRaw === null) {
          localStorage.removeItem(SAVED_STORAGE_KEY);
        } else {
          localStorage.setItem(SAVED_STORAGE_KEY, migratedRaw);
        }
        cachedRaw = migratedRaw;
      } catch {
        cachedRaw = raw;
      }
    } else {
      cachedRaw = raw;
    }
    cachedIds = ids;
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
  const deduped = normalizeIds(nextIds);
  const raw = serializeIds(deduped);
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
  cachedIds = deduped;
  for (const listener of listeners) {
    listener();
  }
}

export function toggleSavedPaper(paperId: string): boolean {
  const resolved = resolvePaperId(paperId);
  if (!resolved || !VALID_PAPER_IDS.has(resolved)) {
    return false;
  }
  const current = getSnapshot();
  const isAlreadySaved = current.includes(resolved);
  if (isAlreadySaved) {
    writeIds(current.filter((id) => id !== resolved));
    track("save_toggle", { paper_id: resolved, action: "remove" });
    return false;
  }
  writeIds([resolved, ...current]);
  track("save_toggle", { paper_id: resolved, action: "save" });
  return true;
}

export function removeSavedPaper(paperId: string) {
  const resolved = resolvePaperId(paperId);
  if (!resolved) return;
  const current = getSnapshot();
  if (!current.includes(resolved)) {
    return;
  }
  writeIds(current.filter((id) => id !== resolved));
  track("save_toggle", { paper_id: resolved, action: "remove" });
}

export function restoreSavedPaper(paperId: string, index = 0) {
  const resolved = resolvePaperId(paperId);
  if (!resolved || !VALID_PAPER_IDS.has(resolved)) {
    return;
  }
  const current = getSnapshot();
  if (current.includes(resolved)) {
    return;
  }
  const next = [...current];
  const insertAt = Math.min(Math.max(0, index), next.length);
  next.splice(insertAt, 0, resolved);
  writeIds(next);
  track("save_toggle", { paper_id: resolved, action: "undo_restore" });
}

export function clearSavedPapers() {
  writeIds([]);
  track("save_toggle", { action: "clear_all" });
}

export function replaceSavedPapers(ids: string[]) {
  writeIds(ids);
  track("save_toggle", { action: "undo_clear_all", count: ids.length });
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
    isSaved: (id: string) => {
      const resolved = resolvePaperId(id);
      return resolved !== null && savedIds.includes(resolved);
    },
    toggleSaved: toggleSavedPaper,
    removeSaved: removeSavedPaper,
    restoreSaved: restoreSavedPaper,
    clearSaved: clearSavedPapers,
    replaceSaved: replaceSavedPapers,
  };
}
