"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
  GUIDED_ROW_LINK_CLASS,
} from "@/components/guided-step-shell";
import { track } from "@/lib/analytics";
import {
  DEPARTMENTS,
  SAMPLE_PAPERS,
  countPapersForDepartment,
  getCourseBySlug,
  getCoursePath,
  getCoursesForDepartment,
  getDepartmentBySlug,
  getDepartmentExamPath,
  getDepartmentExamYearPath,
  getDepartmentPath,
  getSemesterByValue,
  getSemesterPath,
  hasAnyTeacherOrSection,
  parseExamSegment,
} from "@/lib/catalog";

function resolveLegacyTarget(
  searchParams: ReturnType<typeof useSearchParams>,
): { redirectTo: string | null; unknownDept: boolean } {
  const rawQuery = searchParams.get("q")?.trim() ?? "";
  const rawDept = searchParams.get("dept")?.trim() ?? "";
  const department = rawDept ? getDepartmentBySlug(rawDept) : undefined;

  // Preserve old /papers?q=... links by sending them to the dedicated search page.
  if (rawQuery) {
    const params = new URLSearchParams();
    params.set("q", rawQuery);
    if (department) {
      params.set("dept", department.slug);
    }
    return { redirectTo: `/search?${params.toString()}`, unknownDept: false };
  }

  if (!rawDept) {
    return { redirectTo: null, unknownDept: false };
  }

  if (!department) {
    return { redirectTo: null, unknownDept: true };
  }

  const rawSemester = searchParams.get("semester")?.trim() ?? "";
  const semester = rawSemester ? getSemesterByValue(rawSemester) : undefined;

  const rawCourse = searchParams.get("course")?.trim() ?? "";
  const courseMatch = rawCourse
    ? getCourseBySlug(department.slug, rawCourse) ??
      (() => {
        const byName = getCoursesForDepartment(department.slug).find(
          (c) => c.course.toLowerCase() === rawCourse.toLowerCase(),
        );
        return byName
          ? getCourseBySlug(department.slug, byName.courseSlug)
          : undefined;
      })()
    : undefined;

  const rawExam = searchParams.get("exam")?.trim() ?? "";
  const exam = rawExam ? parseExamSegment(rawExam) : null;

  const rawYear = searchParams.get("year")?.trim() ?? "";
  const year = /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;

  const rawTeacher = searchParams.get("teacher")?.trim() ?? "";
  const rawSection = searchParams.get("section")?.trim() ?? "";

  if (courseMatch) {
    const params = new URLSearchParams();
    if (semester) params.set("semester", semester.slug);
    if (exam) params.set("exam", exam.toLowerCase());
    if (year !== null) params.set("year", String(year));
    if (rawTeacher) params.set("teacher", rawTeacher);
    if (rawSection) params.set("section", rawSection);
    const qs = params.toString();
    const base = getCoursePath(department.slug, courseMatch.summary.courseSlug);
    return { redirectTo: qs ? `${base}?${qs}` : base, unknownDept: false };
  }

  if (semester && !exam) {
    return {
      redirectTo: getSemesterPath(department.slug, semester.slug),
      unknownDept: false,
    };
  }

  if (exam && year !== null) {
    return {
      redirectTo: getDepartmentExamYearPath(department.slug, exam, year),
      unknownDept: false,
    };
  }

  if (exam) {
    return {
      redirectTo: getDepartmentExamPath(department.slug, exam),
      unknownDept: false,
    };
  }

  return {
    redirectTo: getDepartmentPath(department.slug),
    unknownDept: false,
  };
}

export default function PapersBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { redirectTo, unknownDept } = resolveLegacyTarget(searchParams);
  const totalSteps = hasAnyTeacherOrSection(SAMPLE_PAPERS) ? 6 : 5;

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  if (redirectTo) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-rule bg-surface px-4 py-6 text-sm text-ink-muted"
      >
        Opening selected step...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <GuidedStepHeader
        backLabel="Back to Home"
        backHref="/"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Departments" },
        ]}
        step={1}
        totalSteps={totalSteps}
        question="Which department?"
        context="Choose your department to see semesters."
      />

      {unknownDept && (
        <p role="status" className="text-sm font-medium text-highlight-text">
          That department link wasn&apos;t recognized. Pick a department below.
        </p>
      )}

      <ul aria-label="Departments" className={GUIDED_LIST_CLASS}>
        {DEPARTMENTS.map((department) => {
          const count = countPapersForDepartment(department.slug);
          const hasSamples = count > 0;

          return (
            <li key={department.slug} className="min-w-0">
              <Link
                href={getDepartmentPath(department.slug)}
                onClick={() =>
                  track("guided_step", { step: "department", dept: department.slug })
                }
                className={GUIDED_ROW_LINK_CLASS}
              >
                <span className="min-w-0 text-sm leading-snug font-medium text-ink break-words">
                  {department.name}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs">
                  <span
                    className={
                      hasSamples
                        ? "font-medium tabular-nums text-highlight-text"
                        : "tabular-nums text-ink-muted"
                    }
                  >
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
  );
}
