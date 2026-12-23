import Link from "next/link";
import {
  DEPARTMENTS,
  PREVIEW_COURSE_COUNT,
  PREVIEW_DEPARTMENT_SLUG,
  PREVIEW_SEMESTER,
  PREVIEW_YEAR_RANGE,
  SAMPLE_PAPERS,
  SITE_NAME,
  SITE_TAGLINE,
  countPapersForDepartment,
  getDepartmentBySlug,
  getDepartmentPath,
} from "@/lib/catalog";

export default function Home() {
  const previewDepartmentName =
    getDepartmentBySlug(PREVIEW_DEPARTMENT_SLUG)?.name ??
    "Software Engineering";
  const populatedDepartments = DEPARTMENTS.filter(
    (department) => countPapersForDepartment(department.slug) > 0,
  ).length;
  const emptyDepartments = DEPARTMENTS.length - populatedDepartments;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <section
        aria-labelledby="purana-parcha-title"
        className="flex flex-col items-center gap-3 border-b border-rule pt-2 pb-5 text-center sm:gap-3.5 sm:pt-3 sm:pb-6"
      >
        <h1
          id="purana-parcha-title"
          className="text-[clamp(2.125rem,5vw,3.5rem)] leading-none font-semibold tracking-tight text-ink"
        >
          {SITE_NAME}
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
          {SITE_TAGLINE}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link
            href="/papers"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-highlight px-5 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
          >
            Browse archive
          </Link>
          <a
            href="#departments-heading"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10"
          >
            Browse departments
          </a>
        </div>
      </section>

      <section
        aria-label="Current preview coverage"
        className="border border-rule bg-surface px-4 py-3 sm:px-5"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-highlight-text">
                Current preview
              </span>
              <span className="text-sm font-semibold text-ink break-words sm:text-base">
                {previewDepartmentName} &mdash; {PREVIEW_SEMESTER}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              {SAMPLE_PAPERS.length} sample listings across{" "}
              {PREVIEW_COURSE_COUNT} courses ({PREVIEW_YEAR_RANGE}, Midterm and
              Final). No PDF files, sources, or solutions are attached yet.
            </p>
          </div>
          <Link
            href={getDepartmentPath(PREVIEW_DEPARTMENT_SLUG)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-rule-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-9 sm:py-1.5"
          >
            Open preview &rarr;
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="departments-heading"
        className="flex flex-col gap-2.5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id="departments-heading"
            className="text-base font-semibold tracking-tight text-ink sm:text-lg"
          >
            Departments
          </h2>
          <p className="text-xs tabular-nums text-ink-muted">
            {DEPARTMENTS.length} listed &middot; {populatedDepartments} with
            sample listings &middot; {emptyDepartments} empty
          </p>
        </div>

        <ul className="divide-y divide-rule border border-rule bg-surface">
          {DEPARTMENTS.map((department) => {
            const count = countPapersForDepartment(department.slug);
            const hasSamples = count > 0;

            return (
              <li key={department.slug} className="min-w-0">
                <Link
                  href={getDepartmentPath(department.slug)}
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
      </section>
    </div>
  );
}
