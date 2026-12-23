"use client";

import { useEffect, useState } from "react";

/**
 * Registers the minimal service worker ONLY in production so local development
 * never suffers from stale HTML or HMR interference. Also shows a gentle online
 * reload prompt if the user reconnects after being offline.
 */
export default function ServiceWorkerRegister() {
  const [wasOffline, setWasOffline] = useState(false);
  const [showBackOnline, setShowBackOnline] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Ignore registration errors in restricted contexts.
      });
    }

    function handleOffline() {
      setWasOffline(true);
      setShowBackOnline(false);
    }

    function handleOnline() {
      setWasOffline((prev) => {
        if (prev) {
          setShowBackOnline(true);
        }
        return false;
      });
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (wasOffline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-b border-rule bg-highlight-soft px-4 py-2 text-center text-xs font-medium text-ink"
      >
        You appear to be offline. Your saved listings stay available on this
        device.
      </div>
    );
  }

  if (showBackOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-center gap-3 border-b border-rule bg-surface px-4 py-2 text-xs text-ink"
      >
        <span>You&apos;re back online.</span>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-8 items-center justify-center rounded-control bg-highlight px-3 font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover"
        >
          Reload page
        </button>
        <button
          type="button"
          onClick={() => setShowBackOnline(false)}
          className="inline-flex min-h-8 items-center justify-center rounded-control border border-rule-strong bg-surface px-2.5 font-medium text-ink-secondary hover:text-ink"
        >
          Dismiss
        </button>
      </div>
    );
  }

  return null;
}
