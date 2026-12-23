import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
} from "@/components/guided-step-shell";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/json-ld";
import PaperRow from "@/components/paper-row";
import TrackedLink from "@/components/tracked-link";
import {
  SITE_NAME,
  getDepartmentBySlug,
  getDepartmentExamPath,
  getDepartmentExamYearPath,
  getDepartmentPath,
  getPapersForDepartment,
  parseExamSegment,
} from "@/lib/catalog";

export function generateStaticParams() {
  const seen = new Set<string>();
  const params: Array<{ dept: string; exam: string; year: string }> = [];
  for (const dept of getPapersForDepartment("software-engineering")) {
    const key = `${dept.department}:${dept.examType}:${dept.year}`;
    if (!seen.has(key)) {
      seen.add(key);
      params.push({
        dept: dept.department,
        exam: dept.examType.toLowerCase(),
        year: String(dept.year),
      });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: PageProps<"/departments/[dept]/[exam]/[year]">): Promise<Metadata> {
  const { dept, exam, year } = await params;
  const department = getDepartmentBySlug(dept);
  const examType = parseExamSegment(exam);
  if (!department || !examType || !/^\d{4}$/.test(year)) {
    return { title: `Not found | ${SITE_NAME}` };
  }

  const numericYear = Number(year);
  const path = getDepartmentExamYearPath(department.slug, examType, numericYear);

  return {
    title: `${department.name} ${examType} ${numericYear} | ${SITE_NAME}`,
    description: `${examType} ${numericYear} sample listings for ${department.name} on ${SITE_NAME}.`,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
  };
}

export default async function DepartmentExamYearPage({
  params,
}: PageProps<"/departments/[dept]/[exam]/[year]">) {
  const { dept, exam, year } = await params;
  const department = getDepartmentBySlug(dept);
  const examType = parseExamSegment(exam);

  if (!department || !examType || !/^\d{4}$/.test(year)) {
    notFound();
  }

  const numericYear = Number(year);
  const canonicalPath = getDepartmentExamYearPath(
    department.slug,
    examType,
    numericYear,
  );
  if (dept !== department.slug || exam !== examType.toLowerCase()) {
    redirect(canonicalPath);
  }

  const yearPapers = getPapersForDepartment(department.slug)
    .filter((paper) => paper.examType === examType && paper.year === numericYear)
    .sort((a, b) => a.course.localeCompare(b.course));

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: department.name, path: getDepartmentPath(department.slug) },
    {
      name: examType,
      path: getDepartmentExamPath(department.slug, examType),
    },
    { name: String(numericYear), path: canonicalPath },
  ]);

  return (
    <div className="flex flex-col gap-5">
      <JsonLd data={breadcrumbJsonLd} />

      <GuidedStepHeader
        backLabel={`Back to ${examType}`}
        backHref={getDepartmentExamPath(department.slug, examType)}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Departments", href: "/papers" },
          { label: department.name, href: getDepartmentPath(department.slug) },
          {
            label: examType,
            href: getDepartmentExamPath(department.slug, examType),
          },
          { label: String(numericYear) },
        ]}
        step="done"
        totalSteps={2}
        question={`${examType} ${numericYear}`}
        context={`${department.name} · ${yearPapers.length} sample`}
      />

      {yearPapers.length === 0 ? (
        <section className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
          <p className="text-sm text-ink-secondary">
            No {examType.toLowerCase()} listings for {numericYear}.
          </p>
          <TrackedLink
            href={`/request?dept=${encodeURIComponent(department.slug)}&exam=${encodeURIComponent(examType)}&year=${numericYear}`}
            event="request_click"
            eventPayload={{ source: "empty_exam_year", dept: department.slug }}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
          >
            Request a paper
          </TrackedLink>
        </section>
      ) : (
        <ul aria-label={`${examType} ${numericYear} papers`} className={GUIDED_LIST_CLASS}>
          {yearPapers.map((paper) => (
            <PaperRow key={paper.id} paper={paper} showExamAndYear />
          ))}
        </ul>
      )}
    </div>
  );
}
