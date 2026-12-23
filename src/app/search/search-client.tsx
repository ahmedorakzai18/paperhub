"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import PaperRow from "@/components/paper-row";
import { track } from "@/lib/analytics";
import {
  DEPARTMENTS,
  countPapersForDepartment,
  getDepartmentBySlug,
  getDepartmentPath,
  getDidYouMeanSuggestions,
} from "@/lib/catalog";
import {
  PAGE_SIZE,
  buildSearchHref,
  getAutocompleteSuggestions,
  hasActiveFilters,
  parseSearchFilters,
  runSearch,
  type AutocompleteItem,
  type SearchFilters,
  type SearchSort,
} from "@/lib/search";

function toggleListValue<T extends string | number>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export default function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = parseSearchFilters(searchParams);
  const result = runSearch(filters);

  const [inputValue, setInputValue] = useState(filters.q);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setInputValue(filters.q);
  }, [filters.q]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchBoxRef.current &&
        event.target instanceof Node &&
        !searchBoxRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (result.total === 0 && hasActiveFilters(filters)) {
      track("search_zero", {
        has_query: Boolean(filters.q),
        dept_count: filters.dept.length,
        exam_count: filters.exam.length,
        year_count: filters.year.length,
      });
    }
  }, [
    filters.dept.length,
    filters.exam.length,
    filters.q,
    filters.year.length,
    result.total,
  ]);

  const autocomplete = getAutocompleteSuggestions(inputValue, {
    idPrefix: "search-ac",
    maxPapers: 5,
  });
  const activeSuggestion =
    activeIndex >= 0 && activeIndex < autocomplete.flatItems.length
      ? autocomplete.flatItems[activeIndex]
      : undefined;
  const showAutocomplete =
    dropdownOpen &&
    inputValue.trim().length > 0 &&
    autocomplete.flatItems.length > 0;

  useEffect(() => {
    if (!activeSuggestion) return;
    document.getElementById(activeSuggestion.id)?.scrollIntoView({
      block: "nearest",
    });
  }, [activeSuggestion]);

  function navigateWith(patch: Partial<SearchFilters>) {
    const next: SearchFilters = {
      ...filters,
      ...patch,
      page: patch.page ?? 1,
    };
    router.push(buildSearchHref(next));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = inputValue.trim();
    setDropdownOpen(false);
    setActiveIndex(-1);
    track("search_submit", {
      source: "search_page",
      has_query: Boolean(trimmed),
      query_length: trimmed.length,
    });
    navigateWith({ q: trimmed, page: 1 });
  }

  function handleSelectSuggestion(item: AutocompleteItem) {
    setDropdownOpen(false);
    setActiveIndex(-1);
    router.push(item.href);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" && autocomplete.flatItems.length > 0) {
      event.preventDefault();
      setDropdownOpen(true);
      setActiveIndex((prev) => (prev + 1) % autocomplete.flatItems.length);
      return;
    }

    if (event.key === "ArrowUp" && autocomplete.flatItems.length > 0) {
      event.preventDefault();
      setDropdownOpen(true);
      setActiveIndex((prev) =>
        prev <= 0 ? autocomplete.flatItems.length - 1 : prev - 1,
      );
      return;
    }

    if (event.key === "Enter" && showAutocomplete && activeSuggestion) {
      event.preventDefault();
      handleSelectSuggestion(activeSuggestion);
    }
  }

  function handleSortChange(nextSort: SearchSort) {
    track("facet_change", {
      source: "search_page",
      facet: "sort",
      value: nextSort,
    });
    navigateWith({ sort: nextSort, page: 1 });
  }

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (filters.q) {
    activeChips.push({
      key: `q-${filters.q}`,
      label: `Query: "${filters.q}"`,
      onRemove: () => navigateWith({ q: "", page: 1 }),
    });
  }
  for (const slug of filters.dept) {
    const name = getDepartmentBySlug(slug)?.name ?? slug;
    activeChips.push({
      key: `dept-${slug}`,
      label: `Department: ${name}`,
      onRemove: () =>
        navigateWith({ dept: filters.dept.filter((item) => item !== slug) }),
    });
  }
  for (const exam of filters.exam) {
    activeChips.push({
      key: `exam-${exam}`,
      label: `Exam: ${exam}`,
      onRemove: () =>
        navigateWith({ exam: filters.exam.filter((item) => item !== exam) }),
    });
  }
  for (const year of filters.year) {
    activeChips.push({
      key: `year-${year}`,
      label: `Year: ${year}`,
      onRemove: () =>
        navigateWith({ year: filters.year.filter((item) => item !== year) }),
    });
  }
  for (const course of filters.course) {
    activeChips.push({
      key: `course-${course}`,
      label: `Course: ${course}`,
      onRemove: () =>
        navigateWith({
          course: filters.course.filter((item) => item !== course),
        }),
    });
  }
  for (const semester of filters.semester) {
    activeChips.push({
      key: `semester-${semester}`,
      label: `Semester: ${semester}`,
      onRemove: () =>
        navigateWith({
          semester: filters.semester.filter((item) => item !== semester),
        }),
    });
  }
  for (const teacher of filters.teacher) {
    activeChips.push({
      key: `teacher-${teacher}`,
      label: `Teacher: ${teacher}`,
      onRemove: () =>
        navigateWith({
          teacher: filters.teacher.filter((item) => item !== teacher),
        }),
    });
  }
  for (const section of filters.section) {
    activeChips.push({
      key: `section-${section}`,
      label: `Section: ${section}`,
      onRemove: () =>
        navigateWith({
          section: filters.section.filter((item) => item !== section),
        }),
    });
  }
  for (const status of filters.status) {
    activeChips.push({
      key: `status-${status}`,
      label: `Status: ${status}`,
      onRemove: () =>
        navigateWith({
          status: filters.status.filter((item) => item !== status),
        }),
    });
  }

  const didYouMean =
    result.total === 0 && filters.q
      ? getDidYouMeanSuggestions(filters.q, 4)
      : [];

  const highlightTerm = result.appliedCorrection ?? filters.q;

  const requestPrefillParams = new URLSearchParams();
  if (filters.dept[0]) requestPrefillParams.set("dept", filters.dept[0]);
  if (filters.q) requestPrefillParams.set("course", filters.q);
  if (filters.exam[0]) requestPrefillParams.set("exam", filters.exam[0]);
  if (filters.year[0]) requestPrefillParams.set("year", String(filters.year[0]));
  if (filters.semester[0]) requestPrefillParams.set("semester", filters.semester[0]);
  const requestHref = requestPrefillParams.toString()
    ? `/request?${requestPrefillParams.toString()}`
    : "/request";

  const startItem = result.total === 0 ? 0 : (result.page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(result.page * PAGE_SIZE, result.total);

  return (
    <div className="flex flex-col gap-5">
      {/* Search input with keyboard-navigable autocomplete */}
      <div ref={searchBoxRef} className="relative">
        <form
          action="/search"
          method="get"
          role="search"
          aria-label="Search past papers archive"
          onSubmit={handleSubmit}
          className="flex flex-col gap-2.5 border border-rule bg-surface p-3.5 sm:flex-row sm:items-end sm:p-4"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label
              htmlFor="search-page-input"
              className="text-xs font-semibold text-ink-secondary"
            >
              Search query (department, semester, course, code, exam, topic, or year)
            </label>
            <input
              id="search-page-input"
              name="q"
              type="search"
              autoComplete="off"
              value={inputValue}
              onFocus={() => setDropdownOpen(true)}
              onChange={(event) => {
                setInputValue(event.target.value);
                setDropdownOpen(true);
                setActiveIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showAutocomplete}
              aria-controls={showAutocomplete ? "search-ac-listbox" : undefined}
              aria-activedescendant={showAutocomplete ? activeSuggestion?.id : undefined}
              placeholder="e.g. Data Structures, sem 3, calculas, midterm, 2025"
              className="min-h-11 w-full min-w-0 rounded-control border border-rule-strong bg-background px-3 text-sm text-ink placeholder:text-ink-muted sm:min-h-10"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-highlight px-5 text-sm font-semibold whitespace-nowrap text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
          >
            Search
          </button>
        </form>

        {showAutocomplete && (
          <div
            id="search-ac-listbox"
            role="listbox"
            aria-label="Autocomplete suggestions"
            className="absolute right-0 left-0 z-30 mt-1 max-h-80 overflow-y-auto border border-rule-strong bg-surface shadow-sm"
          >
            {autocomplete.correctedQuery && (
              <div className="border-b border-rule bg-highlight-soft px-3 py-2 text-xs text-ink">
                No exact suggestion for &ldquo;{inputValue.trim()}&rdquo;.
                Showing suggestions for{" "}
                <span className="font-semibold">
                  &ldquo;{autocomplete.correctedQuery}&rdquo;
                </span>
                .
              </div>
            )}
            {autocomplete.groups.map((group, groupIndex) => (
              <div
                key={group.key}
                role="group"
                aria-labelledby={`search-ac-group-${group.key}`}
                className={groupIndex > 0 ? "border-t border-rule" : ""}
              >
                <div
                  id={`search-ac-group-${group.key}`}
                  className="bg-surface-subtle px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                >
                  {group.heading}
                </div>
                <div className="divide-y divide-rule">
                  {group.items.map((item) => {
                    const isActive = activeSuggestion?.id === item.id;
                    return (
                      <Link
                        key={item.id}
                        id={item.id}
                        href={item.href}
                        role="option"
                        aria-selected={isActive}
                        tabIndex={-1}
                        onClick={() => {
                          setDropdownOpen(false);
                          setActiveIndex(-1);
                        }}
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
                            <span className="text-ink-muted">{item.badge}</span>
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
          </div>
        )}
      </div>

      {/* Explicit notice when spelling tolerance showed results — never silently changes query */}
      {result.appliedCorrection && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 border border-rule bg-highlight-soft px-4 py-3 text-xs text-ink sm:text-sm"
        >
          <span>
            No exact matches for{" "}
            <span className="font-semibold">&ldquo;{filters.q}&rdquo;</span>.
            Showing results for{" "}
            <span className="font-semibold">
              &ldquo;{result.appliedCorrection}&rdquo;
            </span>
            .
          </span>
          <Link
            href={buildSearchHref({
              ...filters,
              q: result.appliedCorrection,
              page: 1,
            })}
            className="inline-flex min-h-9 items-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink hover:border-ink hover:bg-surface-subtle"
          >
            Search for &ldquo;{result.appliedCorrection}&rdquo; instead
          </Link>
        </div>
      )}

      {/* Interpreted filter chips */}
      {activeChips.length > 0 && (
        <div
          aria-label="Active search filters"
          className="flex flex-wrap items-center gap-2"
        >
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove ${chip.label}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-rule-strong bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true" className="text-ink-muted">
                &times;
              </span>
            </button>
          ))}
          <Link
            href="/search"
            onClick={() =>
              track("facet_change", { source: "search_page", action: "clear_all" })
            }
            className="inline-flex min-h-9 items-center px-2 text-xs font-semibold text-highlight-text underline underline-offset-2"
          >
            Clear all
          </Link>
        </div>
      )}

      {/* Main layout: facet sidebar + results */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <aside
          aria-label="Search filters"
          className="flex flex-col gap-4 border border-rule bg-surface p-4"
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Filters
          </h2>

          {/* Department */}
          <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
            <legend className="text-xs font-semibold text-ink">Department</legend>
            <div className="flex max-h-52 flex-col gap-0.5 overflow-y-auto pr-1">
              {result.facets.department.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={option.active}
                      onChange={() => {
                        track("facet_change", {
                          source: "search_page",
                          facet: "dept",
                          value: option.value,
                        });
                        navigateWith({
                          dept: toggleListValue(filters.dept, option.value),
                        });
                      }}
                      className="h-4 w-4 accent-[var(--highlight)]"
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-muted">
                    {option.count}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Semester */}
          <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
            <legend className="text-xs font-semibold text-ink">Semester</legend>
            {result.facets.semester.map((option) => (
              <label
                key={option.value}
                className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={option.active}
                    onChange={() => {
                      track("facet_change", {
                        source: "search_page",
                        facet: "semester",
                        value: option.value,
                      });
                      navigateWith({
                        semester: toggleListValue(filters.semester, option.value),
                      });
                    }}
                    className="h-4 w-4 accent-[var(--highlight)]"
                  />
                  <span>{option.label}</span>
                </span>
                <span className="tabular-nums text-ink-muted">{option.count}</span>
              </label>
            ))}
          </fieldset>

          {/* Exam */}
          <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
            <legend className="text-xs font-semibold text-ink">Exam type</legend>
            {result.facets.exam.map((option) => (
              <label
                key={option.value}
                className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={option.active}
                    onChange={() => {
                      track("facet_change", {
                        source: "search_page",
                        facet: "exam",
                        value: option.value,
                      });
                      navigateWith({
                        exam: toggleListValue(filters.exam, option.value),
                      });
                    }}
                    className="h-4 w-4 accent-[var(--highlight)]"
                  />
                  <span>{option.label}</span>
                </span>
                <span className="tabular-nums text-ink-muted">{option.count}</span>
              </label>
            ))}
          </fieldset>

          {/* Year */}
          <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
            <legend className="text-xs font-semibold text-ink">Year</legend>
            {result.facets.year.map((option) => {
              const yearNum = Number(option.value);
              return (
                <label
                  key={option.value}
                  className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={option.active}
                      onChange={() => {
                        track("facet_change", {
                          source: "search_page",
                          facet: "year",
                          value: option.value,
                        });
                        navigateWith({
                          year: toggleListValue(filters.year, yearNum),
                        });
                      }}
                      className="h-4 w-4 accent-[var(--highlight)]"
                    />
                    <span className="tabular-nums">{option.label}</span>
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    {option.count}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {/* Teacher facet — only shown when recorded values exist */}
          {result.facets.teacher.length > 0 && (
            <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
              <legend className="text-xs font-semibold text-ink">Teacher</legend>
              {result.facets.teacher.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={option.active}
                      onChange={() =>
                        navigateWith({
                          teacher: toggleListValue(filters.teacher, option.value),
                        })
                      }
                      className="h-4 w-4 accent-[var(--highlight)]"
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    {option.count}
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          {/* Section facet — only shown when recorded values exist */}
          {result.facets.section.length > 0 && (
            <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
              <legend className="text-xs font-semibold text-ink">
                Section / group
              </legend>
              {result.facets.section.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={option.active}
                      onChange={() =>
                        navigateWith({
                          section: toggleListValue(filters.section, option.value),
                        })
                      }
                      className="h-4 w-4 accent-[var(--highlight)]"
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    {option.count}
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          {/* Status */}
          <fieldset className="flex flex-col gap-1.5 border-t border-rule pt-3">
            <legend className="text-xs font-semibold text-ink">Status</legend>
            {result.facets.status.map((option) => (
              <label
                key={option.value}
                className="flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-control px-1.5 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={option.active}
                    onChange={() => {
                      track("facet_change", {
                        source: "search_page",
                        facet: "status",
                        value: option.value,
                      });
                      navigateWith({
                        status: toggleListValue(filters.status, option.value),
                      });
                    }}
                    className="h-4 w-4 accent-[var(--highlight)]"
                  />
                  <span>{option.label}</span>
                </span>
                <span className="tabular-nums text-ink-muted">{option.count}</span>
              </label>
            ))}
          </fieldset>
        </aside>

        {/* Results area */}
        <section aria-label="Search results" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-ink-secondary"
            >
              {result.total === 0
                ? "0 matching sample listings"
                : `Showing ${startItem}–${endItem} of ${result.total} ${
                    result.total === 1 ? "sample listing" : "sample listings"
                  }`}
              {highlightTerm ? ` for "${highlightTerm}"` : ""}
            </p>

            <div className="flex items-center gap-2">
              <label
                htmlFor="search-sort-select"
                className="text-xs font-medium text-ink-secondary"
              >
                Sort
              </label>
              <select
                id="search-sort-select"
                value={filters.sort}
                onChange={(event) =>
                  handleSortChange(event.target.value as SearchSort)
                }
                className="min-h-10 rounded-control border border-rule-strong bg-surface px-2.5 text-xs font-medium text-ink"
              >
                <option value="best">Best match</option>
                <option value="year">Year (newest first)</option>
                <option value="course">Course (A–Z)</option>
                <option value="recent">Recently added</option>
              </select>
            </div>
          </div>

          {result.matchingDepartments.length > 0 && (
            <section
              aria-labelledby="search-dept-matches-heading"
              className="flex flex-col gap-2"
            >
              <h2
                id="search-dept-matches-heading"
                className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Matching departments
              </h2>
              <ul className="divide-y divide-rule border border-rule bg-surface">
                {result.matchingDepartments.map((dept) => {
                  const count = countPapersForDepartment(dept.slug);
                  return (
                    <li key={dept.slug}>
                      <Link
                        href={getDepartmentPath(dept.slug)}
                        className="flex min-h-12 items-center justify-between gap-4 px-4 py-2.5 text-sm text-ink hover:bg-surface-subtle"
                      >
                        <span className="font-medium break-words">
                          {dept.name}
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-ink-secondary">
                          {count > 0 ? `${count} sample` : "0 papers"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {result.total === 0 ? (
            <div className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-base font-semibold text-ink">
                  No matching sample listings
                </h2>
                <p className="max-w-xl text-sm text-ink-secondary">
                  Only 12 Software Engineering Semester III sample listings are
                  indexed right now. No real PDFs are uploaded yet.
                </p>
              </div>

              {didYouMean.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-semibold text-ink-secondary">
                    Did you mean:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {didYouMean.map((suggestion) => (
                      <Link
                        key={suggestion}
                        href={buildSearchHref({
                          ...filters,
                          q: suggestion,
                          page: 1,
                        })}
                        className="inline-flex min-h-9 items-center rounded-control border border-rule-strong bg-background px-3 text-xs font-medium text-ink hover:border-ink hover:bg-surface-subtle"
                      >
                        {suggestion}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {result.blockingSuggestions.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-semibold text-ink-secondary">
                    Remove a blocking filter to see results:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.blockingSuggestions.map((blocking) => (
                      <button
                        key={blocking.facet}
                        type="button"
                        onClick={() => {
                          if (blocking.facet === "q") navigateWith({ q: "" });
                          else if (blocking.facet === "dept")
                            navigateWith({ dept: [] });
                          else if (blocking.facet === "exam")
                            navigateWith({ exam: [] });
                          else if (blocking.facet === "year")
                            navigateWith({ year: [] });
                          else if (blocking.facet === "course")
                            navigateWith({ course: [] });
                          else if (blocking.facet === "semester")
                            navigateWith({ semester: [] });
                          else if (blocking.facet === "teacher")
                            navigateWith({ teacher: [] });
                          else if (blocking.facet === "section")
                            navigateWith({ section: [] });
                        }}
                        className="inline-flex min-h-9 items-center rounded-control border border-rule-strong bg-background px-3 text-xs font-medium text-ink hover:border-ink hover:bg-surface-subtle"
                      >
                        Remove {blocking.label} ({blocking.resultCount}{" "}
                        {blocking.resultCount === 1 ? "result" : "results"})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  href={requestHref}
                  onClick={() =>
                    track("request_click", { source: "search_zero" })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
                >
                  Request this paper
                </Link>
                <Link
                  href="/papers"
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
                >
                  Browse {DEPARTMENTS.length} departments
                </Link>
                <Link
                  href="/search"
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
                >
                  Clear all filters
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-rule border border-rule bg-surface">
              {result.items.map((paper) => (
                <PaperRow
                  key={paper.id}
                  paper={paper}
                  showDepartment
                  showExamAndYear
                  highlightQuery={highlightTerm}
                  exactCodeMatch={result.exactCodeMatchIds.has(paper.id)}
                />
              ))}
            </ul>
          )}

          {/* Numbered pagination (20 per page) */}
          {result.totalPages > 1 && (
            <nav
              aria-label="Search results pagination"
              className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
            >
              {result.page > 1 && (
                <Link
                  href={buildSearchHref({ ...filters, page: result.page - 1 })}
                  className="inline-flex min-h-10 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-subtle"
                >
                  &larr; Prev
                </Link>
              )}
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (pageNumber) => {
                  const isCurrent = pageNumber === result.page;
                  return (
                    <Link
                      key={pageNumber}
                      href={buildSearchHref({ ...filters, page: pageNumber })}
                      aria-current={isCurrent ? "page" : undefined}
                      className={
                        isCurrent
                          ? "inline-flex min-h-10 min-w-10 items-center justify-center rounded-control bg-highlight px-3 text-xs font-semibold tabular-nums text-highlight-ink"
                          : "inline-flex min-h-10 min-w-10 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium tabular-nums text-ink hover:bg-surface-subtle"
                      }
                    >
                      {pageNumber}
                    </Link>
                  );
                },
              )}
              {result.page < result.totalPages && (
                <Link
                  href={buildSearchHref({ ...filters, page: result.page + 1 })}
                  className="inline-flex min-h-10 items-center justify-center rounded-control border border-rule-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-subtle"
                >
                  Next &rarr;
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
