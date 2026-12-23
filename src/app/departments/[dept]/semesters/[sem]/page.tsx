import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
  GUIDED_ROW_LINK_CLASS,
} from "@/components/guided-step-shell";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/json-ld";
import TrackedLink from "@/components/tracked-link";
import {
  DEPARTMENTS,
  SITE_NAME,
  STANDARD_SEMESTERS,
  formatCourseHeading,
  getCoursePath,
  getCoursesForDepartmentAndSemester,
  getDepartmentBySlug,
  getDepartmentPath,
  getPapersForDepartmentAndSemester,
  getSemesterBySlug,
  getSemesterPath,
  hasAnyTeacherOrSection,
} from "@/lib/catalog";

export function generateStaticParams() {
  const params: Array<{ dept: string; sem: string }> = [];
  for (const dept of DEPARTMENTS) {
    for (const sem of STANDARD_SEMESTERS) {
      params.push({ dept: dept.slug, sem: sem.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: PageProps<"/departments/[dept]/semesters/[sem]">): Promise<Metadata> {
  const { dept, sem } = await params;
  const department = getDepartmentBySlug(dept);
  const semester = getSemesterBySlug(sem);
  if (!department || !semester) {
    return { title: `Semester not found | ${SITE_NAME}` };
  }

  const papers = getPapersForDepartmentAndSemester(
    department.slug,
    semester.label,
  );
  const path = getSemesterPath(department.slug, semester.slug);

  return {
    title: `${department.name} — ${semester.label} | ${SITE_NAME}`,
    description:
      papers.length > 0
        ? `Choose a subject for ${department.name}, ${semester.label}: ${papers.length} sample listings.`
        : `No past papers listed yet for ${department.name}, ${semester.label}. Request a paper on ${SITE_NAME}.`,
    alternates: { canonical: path },
    robots: { index: papers.length > 0, follow: true },
  };
}

export default async function DepartmentSemesterPage({
  params,
}: PageProps<"/departments/[dept]/semesters/[sem]">) {
  const { dept, sem } = await params;
  const department = getDepartmentBySlug(dept);
  const semester = getSemesterBySlug(sem);
  if (!department || !semester) {
    notFound();
  }

  const canonicalPath = getSemesterPath(department.slug, semester.slug);
  if (dept !== department.slug || sem !== semester.slug) {
    redirect(canonicalPath);
  }

  const papers = getPapersForDepartmentAndSemester(
    department.slug,
    semester.label,
  );
  const courses = getCoursesForDepartmentAndSemester(
    department.slug,
    semester.label,
  );
  const totalSteps = hasAnyTeacherOrSection(papers) ? 6 : 5;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: department.name, path: getDepartmentPath(department.slug) },
    { name: semester.label, path: canonicalPath },
  ]);

  return (
    <div className="flex flex-col gap-5">
      <JsonLd data={breadcrumbJsonLd} />

      <GuidedStepHeader
        backLabel={`Back to ${department.name}`}
        backHref={getDepartmentPath(department.slug)}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Departments", href: "/papers" },
          { label: department.name, href: getDepartmentPath(department.slug) },
          { label: semester.label },
        ]}
        step={3}
        totalSteps={totalSteps}
        question="Which subject?"
        context={`${department.name} · ${semester.label}`}
      />

      {courses.length === 0 ? (
        <section className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-base font-semibold text-ink">
              No subjects yet for {semester.label}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-ink-secondary">
              No papers are recorded for {department.name}, {semester.label}{" "}
              yet. We only list subjects once real or sample entries exist.
            </p>
          </div>
          <TrackedLink
            href={`/request?dept=${encodeURIComponent(department.slug)}&semester=${encodeURIComponent(semester.label)}`}
            event="request_click"
            eventPayload={{
              source: "empty_semester",
              dept: department.slug,
              semester: semester.slug,
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover sm:min-h-10"
          >
            Request a paper
          </TrackedLink>
        </section>
      ) : (
        <ul
          aria-label={`${department.name} ${semester.label} subjects`}
          className={GUIDED_LIST_CLASS}
        >
          {courses.map((course) => (
            <li key={course.courseSlug} className="min-w-0">
              <Link
                href={`${getCoursePath(department.slug, course.courseSlug)}?semester=${encodeURIComponent(semester.slug)}`}
                className={GUIDED_ROW_LINK_CLASS}
              >
                <span className="min-w-0 text-sm leading-snug font-medium text-ink break-words">
                  {formatCourseHeading(course)}
                </span>
                <span className="flex shrink-0 items-center gap-3 text-xs">
                  <span className="font-medium tabular-nums text-highlight-text">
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
          ))}
        </ul>
      )}
    </div>
  );
}
