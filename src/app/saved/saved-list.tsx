"use client";

import Link from "next/link";
import { useState } from "react";
import { SAMPLE_PAPERS, getDepartmentBySlug } from "@/lib/catalog";
import { useSavedPaperIds } from "@/lib/saved-papers";

export default function SavedList() {
  const { savedIds, isHydrated, removeSaved, clearSaved } = useSavedPaperIds();
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isHydrated) {
    return (
      <div className="border border-rule bg-surface px-4 py-6 text-sm text-ink-muted">
        Checking saved listings on this device...
      </div>
    );
  }

  const savedPapers = savedIds
    .map((id) => SAMPLE_PAPERS.find((paper) => paper.id === id))
    .filter((paper) => paper !== undefined);

  if (savedPapers.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-ink">
            No saved papers on this device yet
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
            When you click Save on a sample listing in the archive, it appears
            here automatically. Saved items stay in this browser&apos;s local
            storage only.
          </p>
        </div>
        <Link
          href="/papers"
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
        >
          Browse Papers
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-secondary">
          {savedPapers.length}{" "}
          {savedPapers.length === 1 ? "saved listing" : "saved listings"} on
          this device.
        </p>

        {confirmClear ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-secondary">Remove all?</span>
            <button
              type="button"
              onClick={() => {
                clearSaved();
                setConfirmClear(false);
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-3 text-xs font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-9"
            >
              Confirm clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
          >
            Clear all saved
          </button>
        )}
      </div>

      <ul className="divide-y divide-rule border border-rule bg-surface">
        {savedPapers.map((paper) => {
          const departmentName =
            getDepartmentBySlug(paper.department)?.name ?? paper.department;
          const archiveHref = `/papers?dept=${encodeURIComponent(paper.department)}&exam=${encodeURIComponent(paper.examType)}&year=${paper.year}`;

          return (
            <li
              key={paper.id}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={archiveHref}
                    className="text-sm font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink break-words"
                  >
                    {paper.title}
                  </Link>
                  <span className="rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-highlight-text">
                    SAMPLE
                  </span>
                </div>
                <p className="text-xs text-ink-muted break-words">
                  {departmentName} &middot; {paper.course} &middot;{" "}
                  {paper.semester} &middot; {paper.examType} &middot;{" "}
                  {paper.year}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={archiveHref}
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => removeSaved(paper.id)}
                  aria-label={`Remove ${paper.title} from saved papers`}
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
