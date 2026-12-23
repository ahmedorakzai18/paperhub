"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function OfflineClient() {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return (
    <div className="flex flex-col gap-5 py-4">
      <section className="flex flex-col gap-2 border-b border-rule pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-highlight-text">
          Offline
        </p>
        <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink">
          You&apos;re currently offline
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Purana Parcha couldn&apos;t reach the network to load this page. Any
          sample listings you saved remain available on this device.
        </p>
      </section>

      {isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 border border-rule-strong bg-highlight-soft px-4 py-3 text-sm text-ink"
        >
          <span>Your connection looks back online.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-10 items-center justify-center rounded-control bg-highlight px-4 text-xs font-semibold text-highlight-ink hover:bg-highlight-hover"
          >
            Reload page
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-5 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
        >
          Retry connection
        </button>
        <Link
          href="/saved"
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
        >
          Open Saved on this device
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
        >
          Try Home
        </Link>
      </div>
    </div>
  );
}
