import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
  GUIDED_ROW_LINK_CLASS,
} from "@/components/guided-step-shell";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/json-ld";
import {
  DEPARTMENTS,
  SITE_NAME,
  STANDARD_SEMESTERS,
  computeCoverageCounts,
  countPapersForDepartmentAndSemester,
  getDepartmentBySlug,
  getDepartmentPath,
  getPapersForDepartment,
  getSemesterPath,
  hasAnyTeacherOrSection,
} from "@/lib/catalog";

export function generateStaticParams() {
  return DEPARTMENTS.map((department) => ({ dept: department.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/departments/[dept]">): Promise<Metadata> {
  const { dept } = await params;
  const department = getDepartmentBySlug(dept);
  if (!department) {
    return { title: `Department not found | ${SITE_NAME}` };
  }

  const papers = getPapersForDepartment(department.slug);
  const coverage = computeCoverageCounts(papers);
  const path = getDepartmentPath(department.slug);

  return {
    title: `${department.name} Past Papers | ${SITE_NAME}`,
    description:
      coverage.total > 0
        ? `Choose a semester for ${department.name} past papers: ${coverage.total} sample listings across ${coverage.courses} courses.`
        : `${department.name} past papers on ${SITE_NAME}. Choose a semester to check availability or request a paper.`,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
  };
}

export default async function DepartmentPage({
  params,
}: PageProps<"/departments/[dept]">) {
  const { dept } = await params;
  const department = getDepartmentBySlug(dept);
  if (!department) {
    notFound();
  }
  if (dept !== department.slug) {
    redirect(getDepartmentPath(department.slug));
  }

  const papers = getPapersForDepartment(department.slug);
  const deptPath = getDepartmentPath(department.slug);
  const totalSteps = hasAnyTeacherOrSection(papers) ? 6 : 5;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: department.name, path: deptPath },
  ]);

  return (
    <div className="flex flex-col gap-5">
      <JsonLd data={breadcrumbJsonLd} />

      <GuidedStepHeader
        backLabel="Back to Departments"
        backHref="/papers"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Departments", href: "/papers" },
          { label: department.name },
        ]}
        step={2}
        totalSteps={totalSteps}
        question="Which semester?"
        context={
          papers.length > 0
            ? department.name
            : `${department.name} · No papers recorded yet — choose a semester to request one.`
        }
      />

      <ul aria-label={`${department.name} semesters`} className={GUIDED_LIST_CLASS}>
        {STANDARD_SEMESTERS.map((semester) => {
          const count = countPapersForDepartmentAndSemester(
            department.slug,
            semester.label,
          );
          const hasSamples = count > 0;

          return (
            <li key={semester.slug} className="min-w-0">
              <Link
                href={getSemesterPath(department.slug, semester.slug)}
                className={GUIDED_ROW_LINK_CLASS}
              >
                <span className="text-sm font-medium text-ink">
                  {semester.label}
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
