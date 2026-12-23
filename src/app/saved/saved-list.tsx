"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  SAMPLE_PAPERS,
  formatCourseHeading,
  formatSemester,
  getAllCourses,
  getCoursePath,
  getDepartmentBySlug,
  getPaperPath,
} from "@/lib/catalog";
import { useSavedPaperIds } from "@/lib/saved-papers";

type SavedSort = "recent" | "year" | "course" | "dept";

type UndoState =
  | { kind: "single"; paperId: string; title: string; index: number }
  | { kind: "all"; ids: string[] }
  | null;

const POPULAR_COURSES = getAllCourses();

export default function SavedList() {
  const {
    savedIds,
    isHydrated,
    removeSaved,
    restoreSaved,
    clearSaved,
    replaceSaved,
  } = useSavedPaperIds();
  const [confirmClear, setConfirmClear] = useState(false);
  const [sortBy, setSortBy] = useState<SavedSort>("recent");
  const [undoState, setUndoState] = useState<UndoState>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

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

  const sortedPapers = [...savedPapers].sort((a, b) => {
    if (sortBy === "year") {
      return b.year - a.year || a.course.localeCompare(b.course);
    }
    if (sortBy === "course") {
      return a.course.localeCompare(b.course) || b.year - a.year;
    }
    if (sortBy === "dept") {
      const deptA = getDepartmentBySlug(a.department)?.name ?? a.department;
      const deptB = getDepartmentBySlug(b.department)?.name ?? b.department;
      return deptA.localeCompare(deptB) || a.course.localeCompare(b.course);
    }
    // "recent": preserve savedIds order (newest saved first)
    return 0;
  });

  function handleRemove(paperId: string, title: string) {
    const index = savedIds.indexOf(paperId);
    removeSaved(paperId);
    setUndoState({ kind: "single", paperId, title, index });
  }

  function handleConfirmClear() {
    const previousIds = [...savedIds];
    clearSaved();
    setConfirmClear(false);
    setUndoState({ kind: "all", ids: previousIds });
  }

  function handleUndo() {
    if (!undoState) return;
    if (undoState.kind === "single") {
      restoreSaved(undoState.paperId, undoState.index);
    } else {
      replaceSaved(undoState.ids);
    }
    setUndoState(null);
  }

  return (
    <div className="flex flex-col gap-5">
      {isOffline && (
        <div
          role="status"
          className="border border-rule bg-highlight-soft px-4 py-2.5 text-xs font-medium text-ink"
        >
          Offline mode: your saved listings are stored locally in this browser
          and stay readable without internet.
        </div>
      )}

      {undoState && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 border border-rule-strong bg-surface-subtle px-4 py-2.5 text-xs text-ink"
        >
          <span>
            {undoState.kind === "single"
              ? `Removed "${undoState.title}".`
              : `Cleared ${undoState.ids.length} saved listings.`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex min-h-9 items-center rounded-control bg-highlight px-3 font-semibold text-highlight-ink hover:bg-highlight-hover"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => setUndoState(null)}
              className="inline-flex min-h-9 items-center rounded-control border border-rule-strong bg-surface px-2.5 font-medium text-ink-secondary hover:text-ink"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {savedPapers.length === 0 ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-ink">
                No saved papers on this device yet
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                Click Save on any sample listing to bookmark it here for quick
                re-opening &mdash; even offline. Saved items stay in this
                browser&apos;s local storage only, no account required.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/papers"
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
              >
                Browse departments
              </Link>
              <Link
                href="/search"
                className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
              >
                Search papers
              </Link>
            </div>
          </div>

          {POPULAR_COURSES.length > 0 && (
            <section
              aria-labelledby="saved-sample-subjects-heading"
              className="flex flex-col gap-2.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="saved-sample-subjects-heading"
                  className="text-base font-semibold text-ink"
                >
                  Popular sample subjects
                </h2>
                <span className="text-xs text-ink-muted">
                  Start with one of the current preview subjects
                </span>
              </div>
              <ul className="divide-y divide-rule border border-rule bg-surface">
                {POPULAR_COURSES.map((course) => {
                  const deptName =
                    getDepartmentBySlug(course.department)?.name ??
                    course.department;
                  return (
                    <li key={`${course.department}-${course.courseSlug}`}>
                      <Link
                        href={getCoursePath(course.department, course.courseSlug)}
                        className="flex min-h-14 w-full flex-col justify-center gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:min-h-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-2.5"
                      >
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-ink break-words">
                            {formatCourseHeading(course)}
                          </span>
                          <p className="text-xs text-ink-muted">
                            {deptName} &middot; {course.semesters.join(", ")}
                          </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-3 text-xs">
                          <span className="font-medium tabular-nums text-ink-secondary">
                            {course.count} sample
                          </span>
                          <span
                            aria-hidden="true"
                            className="hidden text-ink-muted sm:inline"
                          >
                            &rarr;
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-secondary">
              <span className="font-semibold tabular-nums text-ink">
                {savedPapers.length}
              </span>{" "}
              {savedPapers.length === 1 ? "saved listing" : "saved listings"} on
              this device.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="saved-sort" className="text-xs text-ink-secondary">
                Sort
              </label>
              <select
                id="saved-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SavedSort)}
                className="min-h-10 rounded-control border border-rule-strong bg-surface px-2.5 text-xs font-medium text-ink"
              >
                <option value="recent">Recently saved</option>
                <option value="year">Year (newest first)</option>
                <option value="course">Course (A–Z)</option>
                <option value="dept">Department (A–Z)</option>
              </select>

              {confirmClear ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-ink-secondary">Remove all?</span>
                  <button
                    type="button"
                    onClick={handleConfirmClear}
                    className="inline-flex min-h-10 items-center justify-center rounded-control bg-highlight px-3 text-xs font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover"
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="inline-flex min-h-10 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex min-h-10 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
                >
                  Clear all saved
                </button>
              )}
            </div>
          </div>

          <ul className="divide-y divide-rule border border-rule bg-surface">
            {sortedPapers.map((paper) => {
              const departmentName =
                getDepartmentBySlug(paper.department)?.name ?? paper.department;
              const paperHref = getPaperPath(paper);

              return (
                <li
                  key={paper.id}
                  className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={paperHref}
                        className="text-sm font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink break-words"
                      >
                        {paper.title}
                      </Link>
                      <span className="rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-highlight-text">
                        SAMPLE
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted break-words">
                      ID #{paper.id} &middot; {departmentName} &middot;{" "}
                      {paper.course} &middot; {formatSemester(paper.semester)}{" "}
                      &middot; {paper.examType} &middot; {paper.year}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={paperHref}
                      className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(paper.id, paper.title)}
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
        </>
      )}
    </div>
  );
}
