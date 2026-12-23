"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics";
import {
  DEPARTMENTS,
  countPapersForDepartment,
  findClosestMatches,
  getDepartmentPath,
} from "@/lib/catalog";

function extractQueryFromPath(pathname: string): string {
  const cleaned = pathname
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter(
      (segment) =>
        segment &&
        !["papers", "departments", "courses", "search"].includes(
          segment.toLowerCase(),
        ),
    )
    .join(" ")
    .replace(/[-_]+/g, " ")
    .trim();
  return cleaned;
}

export default function NotFoundClient() {
  const pathname = usePathname() ?? "";
  const suggestedQuery = extractQueryFromPath(pathname);
  const closestMatches = suggestedQuery
    ? findClosestMatches(suggestedQuery, 5)
    : [];

  useEffect(() => {
    track("error_view", { code: 404 });
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2 border-b border-rule pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-highlight-text">
          404 &mdash; Page not found
        </p>
        <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink">
          We couldn&apos;t find that page
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary">
          The link may be outdated or misspelled. Your saved listings on this
          device are unaffected.
        </p>
      </section>

      <form
        action="/search"
        method="get"
        role="search"
        aria-label="Search archive"
        className="flex flex-col gap-2.5 border border-rule bg-surface p-4 sm:flex-row sm:items-end"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label
            htmlFor="not-found-search"
            className="text-xs font-semibold text-ink-secondary"
          >
            Search the archive
          </label>
          <input
            id="not-found-search"
            name="q"
            type="search"
            defaultValue={suggestedQuery}
            placeholder="Course, department, topic, or paper ID"
            className="min-h-11 w-full rounded-control border border-rule-strong bg-background px-3 text-sm text-ink placeholder:text-ink-muted sm:min-h-10"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control bg-highlight px-5 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
        >
          Search
        </button>
      </form>

      {closestMatches.length > 0 && (
        <section
          aria-labelledby="closest-matches-heading"
          className="flex flex-col gap-2.5"
        >
          <h2
            id="closest-matches-heading"
            className="text-base font-semibold text-ink"
          >
            Closest matches
          </h2>
          <ul className="divide-y divide-rule border border-rule bg-surface">
            {closestMatches.map((match) => (
              <li key={match.href}>
                <Link
                  href={match.href}
                  className="flex min-h-12 items-center justify-between gap-4 px-4 py-2.5 text-sm text-ink hover:bg-surface-subtle"
                >
                  <span className="min-w-0 font-medium break-words">
                    {match.label}
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-ink-secondary">
                    <span className="capitalize text-ink-muted">
                      {match.kind}
                    </span>
                    <span className="tabular-nums">{match.meta}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2.5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
        >
          Back to Home
        </Link>
        <Link
          href="/papers"
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
        >
          Browse Papers
        </Link>
        <Link
          href={`/report?url=${encodeURIComponent(pathname || "/")}`}
          onClick={() => track("report_click", { source: "404" })}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
        >
          Report broken link
        </Link>
      </div>

      <section
        aria-labelledby="not-found-depts-heading"
        className="flex flex-col gap-2.5 border-t border-rule pt-5"
      >
        <h2
          id="not-found-depts-heading"
          className="text-base font-semibold text-ink"
        >
          Departments
        </h2>
        <ul className="grid grid-cols-1 gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept) => {
            const count = countPapersForDepartment(dept.slug);
            return (
              <li key={dept.slug} className="bg-surface">
                <Link
                  href={getDepartmentPath(dept.slug)}
                  className="flex min-h-12 items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-ink hover:bg-surface-subtle"
                >
                  <span className="min-w-0 truncate">{dept.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                    {count > 0 ? `${count} sample` : "0"}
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
