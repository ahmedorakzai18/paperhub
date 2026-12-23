"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { BreadcrumbItem } from "@/components/breadcrumbs";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
  GUIDED_ROW_LINK_CLASS,
} from "@/components/guided-step-shell";
import PaperRow from "@/components/paper-row";
import TrackedLink from "@/components/tracked-link";
import {
  EXAM_TYPES,
  formatSemester,
  getCoursePath,
  getDepartmentPath,
  getSemesterByValue,
  getSemesterPath,
  getTeacherSectionOptions,
  hasAnyTeacherOrSection,
  parseExamSegment,
  type ExamType,
  type SamplePaper,
} from "@/lib/catalog";

type CourseGuidedFlowProps = {
  departmentSlug: string;
  departmentName: string;
  courseSlug: string;
  courseName: string;
  courseHeading: string;
  papers: SamplePaper[];
};

function buildCourseHref(
  basePath: string,
  params: {
    semester?: string | null;
    exam?: ExamType | null;
    year?: number | null;
    teacher?: string | null;
    section?: string | null;
  },
): string {
  const qs = new URLSearchParams();
  if (params.semester) qs.set("semester", params.semester);
  if (params.exam) qs.set("exam", params.exam.toLowerCase());
  if (params.year !== null && params.year !== undefined) {
    qs.set("year", String(params.year));
  }
  if (params.teacher) qs.set("teacher", params.teacher);
  if (params.section) qs.set("section", params.section);
  const query = qs.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function formatCount(count: number): string {
  return count > 0 ? `${count} sample` : "0 papers";
}

export default function CourseFilters({
  departmentSlug,
  departmentName,
  courseSlug,
  courseName,
  courseHeading,
  papers,
}: CourseGuidedFlowProps) {
  const searchParams = useSearchParams();
  const basePath = getCoursePath(departmentSlug, courseSlug);
  const deptPath = getDepartmentPath(departmentSlug);

  // Resolve semester from query param, or infer when all papers share one recorded semester.
  const rawSemester = searchParams.get("semester");
  const querySemester = rawSemester ? getSemesterByValue(rawSemester) : undefined;
  const distinctSemesters = Array.from(
    new Set(papers.map((paper) => formatSemester(paper.semester))),
  );
  const inferredSemester =
    !querySemester && distinctSemesters.length === 1
      ? getSemesterByValue(distinctSemesters[0])
      : undefined;

  const activeSemester = querySemester ?? inferredSemester;
  const semesterSlugForUrl = querySemester?.slug ?? null;
  const semesterLabel = activeSemester?.label ?? null;
  const semesterPath = activeSemester
    ? getSemesterPath(departmentSlug, activeSemester.slug)
    : null;

  // Scope papers to the explicitly requested semester only when it matches records.
  const semesterFilteredPapers = querySemester
    ? papers.filter(
        (paper) => formatSemester(paper.semester) === querySemester.label,
      )
    : papers;
  const scopedPapers =
    semesterFilteredPapers.length > 0 ? semesterFilteredPapers : papers;

  const selectedExam = parseExamSegment(searchParams.get("exam") ?? "");
  const rawYear = searchParams.get("year") ?? "";
  const selectedYear =
    selectedExam && /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;

  const examPapers = selectedExam
    ? scopedPapers.filter((paper) => paper.examType === selectedExam)
    : [];

  const availableYears = Array.from(
    new Set(examPapers.map((paper) => paper.year)),
  ).sort((a, b) => b - a);

  const yearPapers =
    selectedExam && selectedYear !== null
      ? examPapers
          .filter((paper) => paper.year === selectedYear)
          .sort((a, b) => a.title.localeCompare(b.title))
      : [];

  const teacherOptions = getTeacherSectionOptions(yearPapers);
  const totalSteps =
    selectedExam && selectedYear !== null
      ? teacherOptions.hasOptions
        ? 6
        : 5
      : selectedExam
        ? hasAnyTeacherOrSection(examPapers)
          ? 6
          : 5
        : hasAnyTeacherOrSection(scopedPapers)
          ? 6
          : 5;

  const rawTeacher = searchParams.get("teacher")?.trim() ?? "";
  const rawSection = searchParams.get("section")?.trim() ?? "";

  // Validate teacher/section selection against recorded options so users are never stuck.
  const selectedTeacherMode:
    | { kind: "unselected" }
    | { kind: "all" }
    | { kind: "option"; label: string; teacher: string | null; section: string | null } =
    (() => {
      if (!teacherOptions.hasOptions) {
        return { kind: "all" };
      }
      if (rawTeacher.toLowerCase() === "all") {
        return { kind: "all" };
      }
      if (rawTeacher.toLowerCase() === "none") {
        const match = teacherOptions.options.find((opt) => opt.key === "none");
        return match
          ? {
              kind: "option",
              label: match.label,
              teacher: null,
              section: null,
            }
          : { kind: "unselected" };
      }
      if (rawTeacher || rawSection) {
        const match = teacherOptions.options.find(
          (opt) =>
            (opt.teacher ?? "").toLowerCase() === rawTeacher.toLowerCase() &&
            (opt.section ?? "").toLowerCase() === rawSection.toLowerCase(),
        );
        if (match) {
          return {
            kind: "option",
            label: match.label,
            teacher: match.teacher,
            section: match.section,
          };
        }
        // Also allow matching by teacher alone when only teacher param is provided.
        if (rawTeacher && !rawSection) {
          const teacherOnlyMatch = teacherOptions.options.find(
            (opt) => (opt.teacher ?? "").toLowerCase() === rawTeacher.toLowerCase(),
          );
          if (teacherOnlyMatch) {
            return {
              kind: "option",
              label: teacherOnlyMatch.label,
              teacher: teacherOnlyMatch.teacher,
              section: teacherOnlyMatch.section,
            };
          }
        }
      }
      return { kind: "unselected" };
    })();

  const baseBreadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: "Departments", href: "/papers" },
    { label: departmentName, href: deptPath },
    ...(semesterPath && semesterLabel
      ? [{ label: semesterLabel, href: semesterPath }]
      : []),
  ];

  const contextPrefix = [departmentName, semesterLabel, courseHeading]
    .filter(Boolean)
    .join(" · ");

  // Step 4: Midterm or Final?
  if (!selectedExam) {
    return (
      <div className="flex flex-col gap-5">
        <GuidedStepHeader
          backLabel={
            semesterLabel ? `Back to ${semesterLabel}` : `Back to ${departmentName}`
          }
          backHref={semesterPath ?? deptPath}
          breadcrumbs={[...baseBreadcrumbs, { label: courseHeading }]}
          step={4}
          totalSteps={totalSteps}
          question="Midterm or Final?"
          context={contextPrefix}
        />

        <ul aria-label="Exam types" className={GUIDED_LIST_CLASS}>
          {EXAM_TYPES.map((exam) => {
            const count = scopedPapers.filter(
              (paper) => paper.examType === exam,
            ).length;
            const hasSamples = count > 0;

            return (
              <li key={exam} className="min-w-0">
                <Link
                  href={buildCourseHref(basePath, {
                    semester: semesterSlugForUrl,
                    exam,
                  })}
                  className={GUIDED_ROW_LINK_CLASS}
                >
                  <span className="text-sm font-medium text-ink">{exam}</span>
                  <span className="flex shrink-0 items-center gap-3 text-xs">
                    <span
                      className={
                        hasSamples
                          ? "font-medium tabular-nums text-highlight-text"
                          : "tabular-nums text-ink-muted"
                      }
                    >
                      {formatCount(count)}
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

  // Step 5: Which year?
  if (selectedYear === null) {
    return (
      <div className="flex flex-col gap-5">
        <GuidedStepHeader
          backLabel={`Back to ${courseName}`}
          backHref={buildCourseHref(basePath, { semester: semesterSlugForUrl })}
          breadcrumbs={[
            ...baseBreadcrumbs,
            {
              label: courseHeading,
              href: buildCourseHref(basePath, { semester: semesterSlugForUrl }),
            },
            { label: selectedExam },
          ]}
          step={5}
          totalSteps={totalSteps}
          question="Which year?"
          context={`${contextPrefix} · ${selectedExam}`}
        />

        {availableYears.length === 0 ? (
          <section className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-base font-semibold text-ink">
                No {selectedExam.toLowerCase()} papers yet
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
                No {selectedExam.toLowerCase()} listings are recorded for{" "}
                {courseHeading} yet.
              </p>
            </div>
            <TrackedLink
              href={`/request?dept=${encodeURIComponent(departmentSlug)}${semesterLabel ? `&semester=${encodeURIComponent(semesterLabel)}` : ""}&course=${encodeURIComponent(courseName)}&exam=${encodeURIComponent(selectedExam)}`}
              event="request_click"
              eventPayload={{
                source: "empty_course_exam",
                dept: departmentSlug,
                course: courseSlug,
                exam: selectedExam,
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
            >
              Request a paper
            </TrackedLink>
          </section>
        ) : (
          <ul aria-label={`${selectedExam} years`} className={GUIDED_LIST_CLASS}>
            {availableYears.map((year) => {
              const count = examPapers.filter((paper) => paper.year === year).length;
              return (
                <li key={year} className="min-w-0">
                  <Link
                    href={buildCourseHref(basePath, {
                      semester: semesterSlugForUrl,
                      exam: selectedExam,
                      year,
                    })}
                    className={GUIDED_ROW_LINK_CLASS}
                  >
                    <span className="text-sm font-medium tabular-nums text-ink">
                      {year}
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-xs">
                      <span className="font-medium tabular-nums text-highlight-text">
                        {formatCount(count)}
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
        )}
      </div>
    );
  }

  // Empty year guard
  if (yearPapers.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <GuidedStepHeader
          backLabel={`Back to ${selectedExam}`}
          backHref={buildCourseHref(basePath, {
            semester: semesterSlugForUrl,
            exam: selectedExam,
          })}
          breadcrumbs={[
            ...baseBreadcrumbs,
            {
              label: courseHeading,
              href: buildCourseHref(basePath, { semester: semesterSlugForUrl }),
            },
            {
              label: selectedExam,
              href: buildCourseHref(basePath, {
                semester: semesterSlugForUrl,
                exam: selectedExam,
              }),
            },
            { label: String(selectedYear) },
          ]}
          step="done"
          totalSteps={totalSteps}
          question={`${selectedExam} ${selectedYear}`}
          context={contextPrefix}
        />

        <section className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-base font-semibold text-ink">
              No {selectedExam.toLowerCase()} listings for {selectedYear}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
              {availableYears.length > 0
                ? `Available years: ${availableYears.join(", ")}.`
                : `No ${selectedExam.toLowerCase()} papers are recorded for ${courseHeading} yet.`}
            </p>
          </div>
          <TrackedLink
            href={`/request?dept=${encodeURIComponent(departmentSlug)}${semesterLabel ? `&semester=${encodeURIComponent(semesterLabel)}` : ""}&course=${encodeURIComponent(courseName)}&exam=${encodeURIComponent(selectedExam)}&year=${selectedYear}`}
            event="request_click"
            eventPayload={{
              source: "empty_course_year",
              dept: departmentSlug,
              course: courseSlug,
              exam: selectedExam,
              year: selectedYear,
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
          >
            Request a paper
          </TrackedLink>
        </section>
      </div>
    );
  }

  // Step 6 (conditional): Teacher / Section step ONLY when recorded values exist.
  if (teacherOptions.hasOptions && selectedTeacherMode.kind === "unselected") {
    return (
      <div className="flex flex-col gap-5">
        <GuidedStepHeader
          backLabel={`Back to ${selectedExam}`}
          backHref={buildCourseHref(basePath, {
            semester: semesterSlugForUrl,
            exam: selectedExam,
          })}
          breadcrumbs={[
            ...baseBreadcrumbs,
            {
              label: courseHeading,
              href: buildCourseHref(basePath, { semester: semesterSlugForUrl }),
            },
            {
              label: selectedExam,
              href: buildCourseHref(basePath, {
                semester: semesterSlugForUrl,
                exam: selectedExam,
              }),
            },
            { label: String(selectedYear) },
          ]}
          step={6}
          totalSteps={6}
          question={teacherOptions.question}
          context={`${contextPrefix} · ${selectedExam} ${selectedYear}`}
        />

        <ul aria-label={teacherOptions.question} className={GUIDED_LIST_CLASS}>
          <li className="min-w-0">
            <Link
              href={buildCourseHref(basePath, {
                semester: semesterSlugForUrl,
                exam: selectedExam,
                year: selectedYear,
                teacher: "all",
              })}
              className={GUIDED_ROW_LINK_CLASS}
            >
              <span className="text-sm font-semibold text-ink">
                {teacherOptions.allLabel}
              </span>
              <span className="flex shrink-0 items-center gap-3 text-xs">
                <span className="font-medium tabular-nums text-highlight-text">
                  {formatCount(yearPapers.length)}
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

          {teacherOptions.options.map((option) => (
            <li key={option.key} className="min-w-0">
              <Link
                href={buildCourseHref(basePath, {
                  semester: semesterSlugForUrl,
                  exam: selectedExam,
                  year: selectedYear,
                  teacher: option.key === "none" ? "none" : option.teacher,
                  section: option.key === "none" ? null : option.section,
                })}
                className={GUIDED_ROW_LINK_CLASS}
              >
                <span className="min-w-0 text-sm font-medium text-ink break-words">
                  {option.label}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs">
                  <span className="font-medium tabular-nums text-highlight-text">
                    {formatCount(option.count)}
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
          ))}
        </ul>
      </div>
    );
  }

  // Final papers list (teacher step automatically skipped when no values recorded).
  const finalPapers =
    selectedTeacherMode.kind === "option"
      ? yearPapers.filter(
          (paper) =>
            (paper.teacher?.trim() ?? null) === selectedTeacherMode.teacher &&
            (paper.section?.trim() ?? null) === selectedTeacherMode.section,
        )
      : yearPapers;

  const backHref = teacherOptions.hasOptions
    ? buildCourseHref(basePath, {
        semester: semesterSlugForUrl,
        exam: selectedExam,
        year: selectedYear,
      })
    : buildCourseHref(basePath, {
        semester: semesterSlugForUrl,
        exam: selectedExam,
      });

  const backLabel = teacherOptions.hasOptions
    ? `Back to ${selectedExam} ${selectedYear}`
    : `Back to ${selectedExam}`;

  const finalBreadcrumbs: BreadcrumbItem[] = [
    ...baseBreadcrumbs,
    {
      label: courseHeading,
      href: buildCourseHref(basePath, { semester: semesterSlugForUrl }),
    },
    {
      label: selectedExam,
      href: buildCourseHref(basePath, {
        semester: semesterSlugForUrl,
        exam: selectedExam,
      }),
    },
    teacherOptions.hasOptions
      ? {
          label: String(selectedYear),
          href: buildCourseHref(basePath, {
            semester: semesterSlugForUrl,
            exam: selectedExam,
            year: selectedYear,
          }),
        }
      : { label: String(selectedYear) },
    ...(teacherOptions.hasOptions
      ? [
          {
            label:
              selectedTeacherMode.kind === "option"
                ? selectedTeacherMode.label
                : teacherOptions.allLabel,
          },
        ]
      : []),
  ];

  const finalHeading =
    selectedTeacherMode.kind === "option"
      ? `${courseHeading} — ${selectedExam} ${selectedYear} (${selectedTeacherMode.label})`
      : `${courseHeading} — ${selectedExam} ${selectedYear}`;

  return (
    <div className="flex flex-col gap-5">
      <GuidedStepHeader
        backLabel={backLabel}
        backHref={backHref}
        breadcrumbs={finalBreadcrumbs}
        step="done"
        totalSteps={totalSteps}
        question={finalHeading}
        context={`${[departmentName, semesterLabel].filter(Boolean).join(" · ")} · ${formatCount(finalPapers.length)}`}
      />

      <ul
        aria-label={`${courseName} ${selectedExam} ${selectedYear} papers`}
        className={GUIDED_LIST_CLASS}
      >
        {finalPapers.map((paper) => (
          <PaperRow key={paper.id} paper={paper} showExamAndYear />
        ))}
      </ul>
    </div>
  );
}
