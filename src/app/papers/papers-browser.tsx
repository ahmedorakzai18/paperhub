"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  DEPARTMENTS,
  EXAM_TYPES,
  PREVIEW_DEPARTMENT_SLUG,
  PREVIEW_SEMESTER,
  SAMPLE_PAPERS,
  countPapersForDepartment,
  getDepartmentBySlug,
  groupPapersByCourse,
  mailtoHref,
  type ExamType,
  type SamplePaper,
} from "@/lib/catalog";
import { useSavedPaperIds } from "@/lib/saved-papers";

function parseExamParam(value: string | null): ExamType | null {
  if (!value) {
    return null;
  }
  const normalized = value.toLowerCase();
  if (normalized === "midterm" || normalized === "mid") {
    return "Midterm";
  }
  if (normalized === "final") {
    return "Final";
  }
  return null;
}

function parseYearParam(value: string | null): number | null {
  if (!value || !/^\d{4}$/.test(value)) {
    return null;
  }
  return Number(value);
}

type UrlPatch = {
  dept?: string | null;
  exam?: ExamType | null;
  year?: number | null;
  q?: string | null;
};

function buildArchiveHref(patch: UrlPatch): string {
  const params = new URLSearchParams();
  if (patch.dept) {
    params.set("dept", patch.dept);
  }
  if (patch.exam) {
    params.set("exam", patch.exam);
  }
  if (patch.year) {
    params.set("year", String(patch.year));
  }
  if (patch.q && patch.q.trim() !== "") {
    params.set("q", patch.q);
  }
  const queryString = params.toString();
  return queryString ? `/papers?${queryString}` : "/papers";
}

function updateUrl(patch: UrlPatch, mode: "push" | "replace") {
  const nextUrl = buildArchiveHref(patch);
  if (mode === "push") {
    window.history.pushState(null, "", nextUrl);
  } else {
    window.history.replaceState(null, "", nextUrl);
  }
}

function getArchiveState(searchParams: ReturnType<typeof useSearchParams>) {
  const rawDept = searchParams.get("dept");
  const selectedDepartment = rawDept ? getDepartmentBySlug(rawDept) : undefined;
  const hasUnknownDept = Boolean(rawDept && !selectedDepartment);

  const departmentPapers = selectedDepartment
    ? SAMPLE_PAPERS.filter(
        (paper) => paper.department === selectedDepartment.slug,
      )
    : [];

  const selectedExam =
    selectedDepartment && departmentPapers.length > 0
      ? parseExamParam(searchParams.get("exam"))
      : null;
  const selectedYear =
    selectedDepartment && selectedExam
      ? parseYearParam(searchParams.get("year"))
      : null;

  const searchValue = searchParams.get("q") ?? "";
  const query = searchValue.trim().toLowerCase();
  const isSearching = query !== "";

  return {
    rawDept,
    selectedDepartment,
    hasUnknownDept,
    departmentPapers,
    selectedExam,
    selectedYear,
    searchValue,
    query,
    isSearching,
  };
}

export default function PapersBrowser() {
  const searchParams = useSearchParams();
  const { isSaved, toggleSaved, isHydrated } = useSavedPaperIds();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const {
    rawDept,
    selectedDepartment,
    hasUnknownDept,
    departmentPapers,
    selectedExam,
    selectedYear,
    searchValue,
    query,
    isSearching,
  } = getArchiveState(searchParams);

  useEffect(() => {
    if (selectedDepartment && rawDept && rawDept !== selectedDepartment.slug) {
      updateUrl(
        {
          dept: selectedDepartment.slug,
          exam: selectedExam,
          year: selectedYear,
          q: searchValue,
        },
        "replace",
      );
    }
  }, [rawDept, searchValue, selectedDepartment, selectedExam, selectedYear]);

  function handleSearchChange(nextQuery: string) {
    setExpandedId(null);
    updateUrl(
      {
        dept: selectedDepartment?.slug ?? null,
        exam: selectedExam,
        year: selectedYear,
        q: nextQuery,
      },
      "replace",
    );
  }

  function clearSearch() {
    setExpandedId(null);
    updateUrl(
      {
        dept: selectedDepartment?.slug ?? null,
        exam: selectedExam,
        year: selectedYear,
      },
      "replace",
    );
  }

  async function handleCopyLink() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      copyTimerRef.current = null;
    }, 2500);
  }

  const examPapers =
    selectedDepartment && selectedExam
      ? departmentPapers.filter((paper) => paper.examType === selectedExam)
      : [];

  const availableYears = Array.from(
    new Set(examPapers.map((paper) => paper.year)),
  ).sort((a, b) => b - a);

  const matchingStepPapers =
    selectedDepartment && selectedExam && selectedYear !== null
      ? examPapers.filter((paper) => paper.year === selectedYear)
      : [];

  const departmentMatches = isSearching
    ? DEPARTMENTS.filter((department) => {
        const searchable = `${department.name} ${department.slug}`.toLowerCase();
        return searchable.includes(query);
      })
    : [];

  const searchMatches = isSearching
    ? SAMPLE_PAPERS.filter((paper) => {
        const departmentName = getDepartmentBySlug(paper.department)?.name ?? "";
        const searchable = [
          paper.title,
          paper.course,
          departmentName,
          paper.semester,
          String(paper.year),
          paper.examType,
          ...paper.topics,
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(query);
      })
    : [];

  const backControl = (() => {
    if (isSearching) {
      return {
        type: "button" as const,
        label:
          selectedDepartment && selectedExam && selectedYear !== null
            ? `Back to ${selectedExam} ${selectedYear}`
            : selectedDepartment && selectedExam
              ? `Back to ${selectedExam}`
              : selectedDepartment
                ? `Back to ${selectedDepartment.name}`
                : "Clear search",
      };
    }

    if (
      selectedDepartment &&
      departmentPapers.length > 0 &&
      selectedExam &&
      selectedYear !== null
    ) {
      return {
        type: "link" as const,
        href: buildArchiveHref({
          dept: selectedDepartment.slug,
          exam: selectedExam,
        }),
        label: `Back to ${selectedExam}`,
      };
    }

    if (selectedDepartment && departmentPapers.length > 0 && selectedExam) {
      return {
        type: "link" as const,
        href: buildArchiveHref({ dept: selectedDepartment.slug }),
        label: `Back to ${selectedDepartment.name}`,
      };
    }

    if (selectedDepartment) {
      return {
        type: "link" as const,
        href: "/papers",
        label: "Back to Departments",
      };
    }

    return {
      type: "link" as const,
      href: "/",
      label: "Back to Home",
    };
  })();

  const mobileParentBreadcrumb = (() => {
    if (!selectedDepartment) {
      return null;
    }
    if (selectedExam && selectedYear !== null) {
      return {
        label: selectedExam,
        href: buildArchiveHref({
          dept: selectedDepartment.slug,
          exam: selectedExam,
        }),
      };
    }
    if (selectedExam) {
      return {
        label: selectedDepartment.name,
        href: buildArchiveHref({ dept: selectedDepartment.slug }),
      };
    }
    return {
      label: "Departments",
      href: "/papers",
    };
  })();

  function renderPaperGroups(papers: SamplePaper[], showExamAndYear: boolean) {
    const groups = groupPapersByCourse(papers);

    return (
      <div className="flex flex-col gap-6">
        {groups.map((group) => (
          <section
            key={group.course}
            aria-label={group.course}
            className="flex flex-col gap-0 border-t border-rule-strong"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
              <h3 className="text-base font-semibold text-ink break-words">
                {group.course}
              </h3>
              <span className="text-xs tabular-nums text-ink-muted">
                {group.items.length}{" "}
                {group.items.length === 1 ? "entry" : "entries"}
              </span>
            </div>

            <ul className="divide-y divide-rule border-y border-rule bg-surface">
              {group.items.map((paper) => {
                const isExpanded = expandedId === paper.id;
                const detailId = `detail-${paper.id}`;
                const saved = isHydrated && isSaved(paper.id);

                return (
                  <li key={paper.id} className="min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-stretch">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={isExpanded ? detailId : undefined}
                        onClick={() =>
                          setExpandedId(isExpanded ? null : paper.id)
                        }
                        className="flex min-h-14 w-full min-w-0 flex-1 flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex min-w-0 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-ink break-words">
                              {paper.title}
                            </span>
                            <span className="rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-highlight-text">
                              SAMPLE
                            </span>
                          </div>
                          <p className="text-xs text-ink-muted">
                            {showExamAndYear
                              ? `${paper.examType} · ${paper.year} · `
                              : ""}
                            No file &middot; No source &middot; No solutions
                          </p>
                        </div>

                        <span className="shrink-0 text-xs font-medium text-ink-secondary">
                          {isExpanded ? "Hide details" : "Details"}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center border-t border-rule px-4 py-2 sm:border-t-0 sm:border-l sm:px-3">
                        <button
                          type="button"
                          aria-pressed={saved}
                          aria-label={
                            saved
                              ? `Remove ${paper.title} from saved papers`
                              : `Save ${paper.title} on this device`
                          }
                          onClick={() => toggleSaved(paper.id)}
                          className={
                            saved
                              ? "inline-flex min-h-11 w-full items-center justify-center rounded-control bg-highlight px-3 text-xs font-semibold whitespace-nowrap text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-9 sm:w-auto"
                              : "inline-flex min-h-11 w-full items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9 sm:w-auto"
                          }
                        >
                          {saved ? "Saved" : "Save"}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div
                        id={detailId}
                        className="flex flex-col gap-3 border-t border-rule bg-surface-subtle px-4 py-4 text-xs"
                      >
                        <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="min-w-0">
                            <dt className="text-ink-muted">Course</dt>
                            <dd className="font-medium text-ink break-words">
                              {paper.course}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-ink-muted">Exam type</dt>
                            <dd className="font-medium text-ink">
                              {paper.examType}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-ink-muted">Year</dt>
                            <dd className="font-medium tabular-nums text-ink">
                              {paper.year}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-ink-muted">Semester</dt>
                            <dd className="font-medium text-ink">
                              {paper.semester}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-ink-muted">File / format</dt>
                            <dd className="font-medium text-ink-secondary">
                              {paper.fileStatus}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-ink-muted">Source</dt>
                            <dd className="font-medium text-ink-secondary">
                              {paper.sourceStatus}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-ink-muted">Solutions</dt>
                            <dd className="font-medium text-ink-secondary">
                              {paper.solutionsStatus}
                            </dd>
                          </div>
                          <div className="min-w-0">
                            <dt className="text-ink-muted">Added / updated</dt>
                            <dd className="font-medium text-ink-secondary">
                              {paper.updatedStatus}
                            </dd>
                          </div>
                        </dl>

                        <p className="border-t border-rule pt-2.5 text-ink-muted break-words">
                          Covers: {paper.topics.join(", ")}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-ink-secondary">
                          <p>
                            No PDF preview or download is available for this
                            sample listing yet.
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <Link
                              href="/contribute"
                              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
                            >
                              Contribution guide
                            </Link>
                            <a
                              href={mailtoHref("[Report]")}
                              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
                            >
                              Report a problem
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  const backClassName =
    "inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink sm:min-h-9";

  return (
    <section aria-label="Archive browser" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backControl.type === "link" ? (
          <Link href={backControl.href} className={backClassName}>
            <span aria-hidden="true">&larr;</span>
            <span className="break-words">{backControl.label}</span>
          </Link>
        ) : (
          <button type="button" onClick={clearSearch} className={backClassName}>
            <span aria-hidden="true">&larr;</span>
            <span className="break-words">{backControl.label}</span>
          </button>
        )}

        <Link
          href="/saved"
          className="inline-flex min-h-11 items-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9"
        >
          Saved on this device
        </Link>
      </div>

      <div className="flex flex-col gap-3 border border-rule bg-surface p-3.5 sm:flex-row sm:items-end sm:justify-between sm:p-4">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5 sm:max-w-lg">
          <label
            htmlFor="archive-search"
            className="text-xs font-semibold text-ink-secondary"
          >
            Search sample listings and departments
          </label>
          <input
            id="archive-search"
            type="search"
            value={searchValue}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Course, title, topic, department, exam type, or year"
            className="min-h-11 w-full min-w-0 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted sm:min-h-10"
          />
        </div>

        <div className="flex w-full shrink-0 flex-col items-stretch gap-1 sm:w-auto sm:items-end">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-control border border-rule-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10 sm:w-auto"
          >
            {copyState === "copied"
              ? "Link copied"
              : copyState === "failed"
                ? "Copy failed"
                : "Copy link"}
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {copyState === "copied"
              ? "Current link copied to clipboard."
              : copyState === "failed"
                ? "Could not copy link. Copy the URL from your browser address bar."
                : ""}
          </span>
          {copyState === "failed" && (
            <span className="text-[11px] text-ink-muted">
              Copy the URL from the address bar.
            </span>
          )}
        </div>
      </div>

      {isSearching ? (
        <div className="flex flex-col gap-5">
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-ink-secondary"
          >
            {searchMatches.length}{" "}
            {searchMatches.length === 1 ? "sample match" : "sample matches"} and{" "}
            {departmentMatches.length}{" "}
            {departmentMatches.length === 1
              ? "matching department"
              : "matching departments"}{" "}
            for &ldquo;{searchValue.trim()}&rdquo;
          </p>

          {departmentMatches.length > 0 && (
            <section
              aria-labelledby="matching-departments-heading"
              className="flex flex-col gap-2"
            >
              <h2
                id="matching-departments-heading"
                className="text-sm font-semibold text-ink"
              >
                Matching departments
              </h2>
              <ul className="divide-y divide-rule border border-rule bg-surface">
                {departmentMatches.map((department) => {
                  const count = countPapersForDepartment(department.slug);
                  const hasSamples = count > 0;
                  return (
                    <li key={department.slug} className="min-w-0">
                      <Link
                        href={buildArchiveHref({ dept: department.slug })}
                        onClick={() => setExpandedId(null)}
                        className="flex min-h-12 w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors hover:bg-surface-subtle"
                      >
                        <span className="text-sm font-medium text-ink break-words">
                          {department.name}
                        </span>
                        <span className="shrink-0 text-xs font-medium tabular-nums text-ink-secondary">
                          {hasSamples ? `${count} sample` : "0 papers"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {searchMatches.length === 0 && departmentMatches.length === 0 ? (
            <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
              <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold text-ink">
                  No matching sample listings or departments
                </h2>
                <p className="text-sm text-ink-secondary">
                  Try a department name, course name, topic (like graphs or
                  paging), exam type, or year (2024 or 2025). Only Software
                  Engineering {PREVIEW_SEMESTER} samples are indexed right now.
                </p>
              </div>
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
              >
                Clear search
              </button>
            </div>
          ) : searchMatches.length > 0 ? (
            renderPaperGroups(searchMatches, true)
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {selectedDepartment && (
            <nav aria-label="Archive path" className="text-xs text-ink-muted">
              {mobileParentBreadcrumb && (
                <div className="flex items-center gap-1.5 sm:hidden">
                  <span>In:</span>
                  <Link
                    href={mobileParentBreadcrumb.href}
                    className="inline-flex min-h-11 items-center font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink"
                  >
                    {mobileParentBreadcrumb.label}
                  </Link>
                </div>
              )}

              <div className="hidden flex-wrap items-center gap-x-2 gap-y-1 sm:flex">
                <Link
                  href="/papers"
                  onClick={() => setExpandedId(null)}
                  className="py-1 font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink hover:decoration-ink"
                >
                  Departments
                </Link>
                <span aria-hidden="true">/</span>
                {selectedExam ? (
                  <Link
                    href={buildArchiveHref({ dept: selectedDepartment.slug })}
                    onClick={() => setExpandedId(null)}
                    className="py-1 font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink hover:decoration-ink break-words"
                  >
                    {selectedDepartment.name}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className="py-1 font-semibold text-ink break-words"
                  >
                    {selectedDepartment.name}
                  </span>
                )}

                {selectedExam && (
                  <>
                    <span aria-hidden="true">/</span>
                    {selectedYear !== null ? (
                      <Link
                        href={buildArchiveHref({
                          dept: selectedDepartment.slug,
                          exam: selectedExam,
                        })}
                        onClick={() => setExpandedId(null)}
                        className="py-1 font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink hover:decoration-ink"
                      >
                        {selectedExam}
                      </Link>
                    ) : (
                      <span
                        aria-current="page"
                        className="py-1 font-semibold text-ink"
                      >
                        {selectedExam}
                      </span>
                    )}
                  </>
                )}

                {selectedYear !== null && (
                  <>
                    <span aria-hidden="true">/</span>
                    <span
                      aria-current="page"
                      className="py-1 font-semibold text-ink"
                    >
                      {selectedYear}
                    </span>
                  </>
                )}
              </div>
            </nav>
          )}

          {!selectedDepartment && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-base font-semibold text-ink sm:text-lg">
                  Step 1: Choose a department
                </h2>
                <p className="text-xs tabular-nums text-ink-muted">
                  {DEPARTMENTS.length} departments listed
                </p>
              </div>
              {hasUnknownDept && (
                <p className="text-sm text-highlight-text">
                  That department link wasn&apos;t recognized. Pick a department
                  from the list below.
                </p>
              )}

              <ul className="divide-y divide-rule border border-rule bg-surface">
                {DEPARTMENTS.map((department) => {
                  const count = countPapersForDepartment(department.slug);
                  const hasSamples = count > 0;

                  return (
                    <li key={department.slug} className="min-w-0">
                      <Link
                        href={buildArchiveHref({ dept: department.slug })}
                        onClick={() => setExpandedId(null)}
                        className="flex min-h-14 w-full min-w-0 flex-col justify-center gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:min-h-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-2.5"
                      >
                        <span className="min-w-0 text-sm leading-snug font-medium text-ink break-words">
                          {department.name}
                        </span>
                        <span className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:justify-end">
                          <span
                            className={
                              hasSamples
                                ? "font-medium text-highlight-text"
                                : "text-ink-muted"
                            }
                          >
                            {hasSamples
                              ? `${PREVIEW_SEMESTER} preview`
                              : "No papers yet"}
                          </span>
                          <span className="font-medium tabular-nums text-ink-secondary">
                            {hasSamples ? `${count} sample` : "0 papers"}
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
            </div>
          )}

          {selectedDepartment && departmentPapers.length === 0 && (
            <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg font-semibold text-ink break-words">
                  No papers yet for {selectedDepartment.name}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                  Current preview coverage only includes{" "}
                  {SAMPLE_PAPERS.length} sample listings for Software
                  Engineering, {PREVIEW_SEMESTER}. You can request this
                  department by email or read how contributions will work.
                </p>
              </div>

              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  href={buildArchiveHref({ dept: PREVIEW_DEPARTMENT_SLUG })}
                  className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
                >
                  View Software Engineering preview
                </Link>
                <a
                  href={mailtoHref("[Request]")}
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10"
                >
                  Request a paper (email)
                </a>
                <Link
                  href="/contribute"
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10"
                >
                  Contribute guide
                </Link>
              </div>
            </div>
          )}

          {selectedDepartment &&
            departmentPapers.length > 0 &&
            !selectedExam && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-semibold text-ink sm:text-lg">
                    Step 2: Choose exam type
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {selectedDepartment.name} &middot; {PREVIEW_SEMESTER} preview
                  </p>
                </div>

                <ul className="divide-y divide-rule border border-rule bg-surface">
                  {EXAM_TYPES.map((exam) => {
                    const count = departmentPapers.filter(
                      (paper) => paper.examType === exam,
                    ).length;

                    return (
                      <li key={exam} className="min-w-0">
                        <Link
                          href={buildArchiveHref({
                            dept: selectedDepartment.slug,
                            exam,
                          })}
                          onClick={() => setExpandedId(null)}
                          className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:min-h-12 sm:py-2.5"
                        >
                          <span className="text-sm font-medium text-ink">
                            {exam}
                          </span>
                          <span className="flex shrink-0 items-center gap-3 text-xs">
                            <span className="font-medium tabular-nums text-ink-secondary">
                              {count} sample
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
              </div>
            )}

          {selectedDepartment &&
            departmentPapers.length > 0 &&
            selectedExam &&
            selectedYear === null && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-semibold text-ink sm:text-lg">
                    Step 3: Choose year
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {selectedDepartment.name} &middot; {PREVIEW_SEMESTER} &middot;{" "}
                    {selectedExam}
                  </p>
                </div>

                <ul className="divide-y divide-rule border border-rule bg-surface">
                  {availableYears.map((year) => {
                    const count = examPapers.filter(
                      (paper) => paper.year === year,
                    ).length;

                    return (
                      <li key={year} className="min-w-0">
                        <Link
                          href={buildArchiveHref({
                            dept: selectedDepartment.slug,
                            exam: selectedExam,
                            year,
                          })}
                          onClick={() => setExpandedId(null)}
                          className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:min-h-12 sm:py-2.5"
                        >
                          <span className="text-sm font-medium tabular-nums text-ink">
                            {year}
                          </span>
                          <span className="flex shrink-0 items-center gap-3 text-xs">
                            <span className="font-medium tabular-nums text-ink-secondary">
                              {count} sample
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
              </div>
            )}

          {selectedDepartment &&
            departmentPapers.length > 0 &&
            selectedExam &&
            selectedYear !== null && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-semibold text-ink sm:text-lg">
                    {selectedExam} &middot; {selectedYear}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {selectedDepartment.name} &middot; {PREVIEW_SEMESTER}{" "}
                    &middot; {matchingStepPapers.length}{" "}
                    {matchingStepPapers.length === 1 ? "listing" : "listings"}
                  </p>
                </div>

                {matchingStepPapers.length === 0 ? (
                  <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-semibold text-ink">
                        No {selectedExam.toLowerCase()} listings for{" "}
                        {selectedYear}
                      </h3>
                      <p className="text-sm text-ink-secondary">
                        Available years for {selectedDepartment.name}{" "}
                        {selectedExam.toLowerCase()} samples:{" "}
                        {availableYears.join(", ")}.
                      </p>
                    </div>
                    <Link
                      href={buildArchiveHref({
                        dept: selectedDepartment.slug,
                        exam: selectedExam,
                      })}
                      className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
                    >
                      Choose a different year
                    </Link>
                  </div>
                ) : (
                  renderPaperGroups(matchingStepPapers, false)
                )}
              </div>
            )}
        </div>
      )}
    </section>
  );
}
