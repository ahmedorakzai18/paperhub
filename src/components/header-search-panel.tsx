"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  DEPARTMENTS,
  SAMPLE_COURSES,
  SAMPLE_PAPERS,
  countPapersForDepartment,
  getDepartmentBySlug,
} from "@/lib/catalog";

type SuggestionItem = {
  id: string;
  label: string;
  meta: string;
  badge?: string;
  href: string;
};

type SuggestionGroup = {
  key: string;
  heading: string;
  items: SuggestionItem[];
};

const QUICK_CHOICE_NAMES = [
  "Software Engineering",
  "Computer Science",
  "Data Structures",
  "Operating Systems",
  "Digital Logic Design",
  "Multivariable Calculus",
];

function buildQuickChoices(): SuggestionItem[] {
  const choices: SuggestionItem[] = [];

  for (const name of QUICK_CHOICE_NAMES) {
    const department = DEPARTMENTS.find(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    );
    if (department) {
      const count = countPapersForDepartment(department.slug);
      choices.push({
        id: `search-opt-quick-dept-${department.slug}`,
        label: department.name,
        meta: count > 0 ? `${count} sample` : "0 papers",
        badge: "Department",
        href: `/papers?dept=${department.slug}`,
      });
      continue;
    }

    const course = SAMPLE_COURSES.find(
      (item) => item.toLowerCase() === name.toLowerCase(),
    );
    if (course) {
      const count = SAMPLE_PAPERS.filter(
        (paper) => paper.course === course,
      ).length;
      choices.push({
        id: `search-opt-quick-course-${course.toLowerCase().replace(/\s+/g, "-")}`,
        label: course,
        meta: `${count} sample`,
        badge: "Course",
        href: `/papers?q=${encodeURIComponent(course)}`,
      });
    }
  }

  return choices;
}

const QUICK_CHOICES = buildQuickChoices();
const MAX_PAPER_SUGGESTIONS = 6;

type HeaderSearchPanelProps = {
  id: string;
  onClose: (returnFocus: boolean) => void;
  autoFocusInput?: boolean;
  className?: string;
};

export default function HeaderSearchPanel({
  id,
  onClose,
  autoFocusInput = true,
  className = "",
}: HeaderSearchPanelProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedQuery = query.trim();
  const lowerQuery = trimmedQuery.toLowerCase();
  const isEmpty = trimmedQuery === "";

  const departmentItems: SuggestionItem[] = isEmpty
    ? []
    : DEPARTMENTS.filter((department) =>
        `${department.name} ${department.slug}`
          .toLowerCase()
          .includes(lowerQuery),
      ).map((department) => {
        const count = countPapersForDepartment(department.slug);
        return {
          id: `search-opt-dept-${department.slug}`,
          label: department.name,
          meta: count > 0 ? `${count} sample` : "0 papers",
          badge: "Department",
          href: `/papers?dept=${department.slug}`,
        };
      });

  const courseItems: SuggestionItem[] = isEmpty
    ? []
    : SAMPLE_COURSES.filter((course) =>
        course.toLowerCase().includes(lowerQuery),
      ).map((course) => {
        const count = SAMPLE_PAPERS.filter(
          (paper) => paper.course === course,
        ).length;
        return {
          id: `search-opt-course-${course.toLowerCase().replace(/\s+/g, "-")}`,
          label: course,
          meta: `${count} sample`,
          badge: "Course",
          href: `/papers?q=${encodeURIComponent(course)}`,
        };
      });

  const allMatchingPapers = isEmpty
    ? []
    : SAMPLE_PAPERS.filter((paper) => {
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
        return searchable.includes(lowerQuery);
      });

  const paperItems: SuggestionItem[] = allMatchingPapers
    .slice(0, MAX_PAPER_SUGGESTIONS)
    .map((paper) => ({
      id: `search-opt-paper-${paper.id}`,
      label: paper.title,
      meta: `${paper.examType} · ${paper.year}`,
      badge: "Sample",
      href: `/papers?q=${encodeURIComponent(paper.title)}`,
    }));

  const groups: SuggestionGroup[] = isEmpty
    ? [
        {
          key: "quick",
          heading: "Popular choices",
          items: QUICK_CHOICES,
        },
      ]
    : [
        ...(departmentItems.length > 0
          ? [
              {
                key: "departments",
                heading: "Departments",
                items: departmentItems,
              },
            ]
          : []),
        ...(courseItems.length > 0
          ? [
              {
                key: "courses",
                heading: "Courses",
                items: courseItems,
              },
            ]
          : []),
        ...(paperItems.length > 0
          ? [
              {
                key: "papers",
                heading: "Sample papers",
                items: paperItems,
              },
            ]
          : []),
      ];

  const flatItems = groups.flatMap((group) => group.items);
  const hasSuggestions = flatItems.length > 0;
  const activeItem =
    activeIndex >= 0 && activeIndex < flatItems.length
      ? flatItems[activeIndex]
      : undefined;
  const listboxId = `${id}-listbox`;

  useEffect(() => {
    if (autoFocusInput) {
      inputRef.current?.focus();
    }
  }, [autoFocusInput]);

  useEffect(() => {
    if (!activeItem) {
      return;
    }
    const element = document.getElementById(activeItem.id);
    element?.scrollIntoView({ block: "nearest" });
  }, [activeItem]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetHref = trimmedQuery
      ? `/papers?q=${encodeURIComponent(trimmedQuery)}`
      : "/papers";
    onClose(false);
    router.push(targetHref);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
      return;
    }

    if (event.key === "ArrowDown" && hasSuggestions) {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
      return;
    }

    if (event.key === "ArrowUp" && hasSuggestions) {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? flatItems.length - 1 : prev - 1,
      );
      return;
    }

    if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      onClose(false);
      router.push(activeItem.href);
    }
  }

  const totalMatches =
    departmentItems.length + courseItems.length + allMatchingPapers.length;
  const statusText = isEmpty
    ? `${QUICK_CHOICES.length} popular choices shown. Type to search.`
    : totalMatches === 0
      ? `No results found for ${trimmedQuery}.`
      : `${totalMatches} ${totalMatches === 1 ? "match" : "matches"} found.`;

  return (
    <div
      id={id}
      className={`border-t border-rule bg-surface px-3 py-3 sm:px-6 lg:px-8 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3">
        <form
          action="/papers"
          method="get"
          role="search"
          aria-label="Search departments, courses, and sample papers"
          onSubmit={handleSubmit}
          className="flex flex-wrap items-stretch gap-2 sm:flex-nowrap"
        >
          <label htmlFor={`${id}-input`} className="sr-only">
            Search departments, courses, and sample papers
          </label>
          <input
            ref={inputRef}
            id={`${id}-input`}
            name="q"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(-1);
            }}
            onKeyDown={handleInputKeyDown}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={hasSuggestions}
            aria-controls={hasSuggestions ? listboxId : undefined}
            aria-activedescendant={activeItem?.id}
            placeholder="Search department, course, topic, or paper"
            className="min-h-11 min-w-0 flex-1 basis-56 rounded-control border border-rule-strong bg-background px-3 text-sm text-ink placeholder:text-ink-muted"
          />
          <div className="flex shrink-0 items-stretch gap-1.5">
            <button
              type="submit"
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold whitespace-nowrap text-highlight-ink transition-colors hover:bg-highlight-hover"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => onClose(true)}
              aria-label="Close search"
              title="Close search (Esc)"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              >
                <path d="M4 4l8 8" />
                <path d="M12 4l-8 8" />
              </svg>
            </button>
          </div>
        </form>

        <p role="status" aria-live="polite" className="sr-only">
          {statusText}
        </p>

        {hasSuggestions ? (
          <div
            id={listboxId}
            role="listbox"
            aria-label={isEmpty ? "Popular choices" : "Search suggestions"}
            className="max-h-80 overflow-y-auto border border-rule bg-background"
          >
            {groups.map((group, groupIndex) => (
              <div
                key={group.key}
                role="group"
                aria-labelledby={`${id}-group-${group.key}`}
                className={groupIndex > 0 ? "border-t border-rule" : ""}
              >
                <div
                  id={`${id}-group-${group.key}`}
                  className="bg-surface-subtle px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                >
                  {group.heading}
                </div>
                <div className="divide-y divide-rule">
                  {group.items.map((item) => {
                    const isActive = activeItem?.id === item.id;
                    return (
                      <Link
                        key={item.id}
                        id={item.id}
                        href={item.href}
                        role="option"
                        aria-selected={isActive}
                        tabIndex={-1}
                        onClick={() => onClose(false)}
                        className={
                          isActive
                            ? "flex min-h-11 items-center justify-between gap-3 bg-highlight-soft px-3 py-2 text-sm text-ink"
                            : "flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm text-ink transition-colors hover:bg-surface-subtle"
                        }
                      >
                        <span className="min-w-0 font-medium break-words">
                          {item.label}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-xs">
                          {item.badge && (
                            <span
                              className={
                                item.badge === "Sample"
                                  ? "rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold text-highlight-text"
                                  : "text-ink-muted"
                              }
                            >
                              {item.badge}
                            </span>
                          )}
                          <span className="tabular-nums text-ink-secondary">
                            {item.meta}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            {!isEmpty && (
              <div className="border-t border-rule bg-surface px-3 py-2">
                <Link
                  href={`/papers?q=${encodeURIComponent(trimmedQuery)}`}
                  onClick={() => onClose(false)}
                  className="flex min-h-11 items-center justify-between gap-2 text-sm font-medium text-highlight-text transition-colors hover:underline"
                >
                  <span>
                    View all results for &ldquo;{trimmedQuery}&rdquo;
                    {allMatchingPapers.length > MAX_PAPER_SUGGESTIONS
                      ? ` (${allMatchingPapers.length} sample papers)`
                      : ""}
                  </span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 border border-rule bg-background p-4">
            <p className="text-sm text-ink">
              No departments, courses, or sample papers match{" "}
              <span className="font-semibold">&ldquo;{trimmedQuery}&rdquo;</span>
              .
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link
                href="/request"
                onClick={() => onClose(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold whitespace-nowrap text-highlight-ink transition-colors hover:bg-highlight-hover"
              >
                Request a paper
              </Link>
              <Link
                href="/#departments-heading"
                onClick={() => onClose(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
              >
                Browse departments
              </Link>
            </div>
          </div>
        )}

        <p className="hidden text-xs text-ink-muted sm:block">
          Use Arrow keys to move through suggestions, Enter to open, or Esc to
          close.
        </p>
      </div>
    </div>
  );
}
