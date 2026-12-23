import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import GuidedStepHeader, {
  GUIDED_LIST_CLASS,
  GUIDED_ROW_LINK_CLASS,
} from "@/components/guided-step-shell";
import {
  JsonLd,
  buildBreadcrumbJsonLd,
  buildItemListJsonLd,
} from "@/components/json-ld";
import TrackedLink from "@/components/tracked-link";
import {
  DEPARTMENTS,
  EXAM_TYPES,
  SITE_NAME,
  getDepartmentBySlug,
  getDepartmentExamPath,
  getDepartmentExamYearPath,
  getDepartmentPath,
  getPapersForDepartment,
  parseExamSegment,
} from "@/lib/catalog";

export function generateStaticParams() {
  const params: Array<{ dept: string; exam: string }> = [];
  for (const dept of DEPARTMENTS) {
    for (const exam of EXAM_TYPES) {
      params.push({ dept: dept.slug, exam: exam.toLowerCase() });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: PageProps<"/departments/[dept]/[exam]">): Promise<Metadata> {
  const { dept, exam } = await params;
  const department = getDepartmentBySlug(dept);
  const examType = parseExamSegment(exam);
  if (!department || !examType) {
    return { title: `Not found | ${SITE_NAME}` };
  }

  const path = getDepartmentExamPath(department.slug, examType);
  const count = getPapersForDepartment(department.slug).filter(
    (p) => p.examType === examType,
  ).length;

  return {
    title: `${department.name} ${examType} Papers | ${SITE_NAME}`,
    description:
      count > 0
        ? `Browse ${count} ${examType.toLowerCase()} sample listings in ${department.name} by year.`
        : `No ${examType.toLowerCase()} papers listed yet for ${department.name}.`,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
  };
}

export default async function DepartmentExamPage({
  params,
}: PageProps<"/departments/[dept]/[exam]">) {
  const { dept, exam } = await params;
  const department = getDepartmentBySlug(dept);
  const examType = parseExamSegment(exam);

  if (!department || !examType) {
    notFound();
  }

  const canonicalPath = getDepartmentExamPath(department.slug, examType);
  if (dept !== department.slug || exam !== examType.toLowerCase()) {
    redirect(canonicalPath);
  }

  const examPapers = getPapersForDepartment(department.slug).filter(
    (paper) => paper.examType === examType,
  );
  const years = Array.from(new Set(examPapers.map((p) => p.year))).sort(
    (a, b) => b - a,
  );

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: department.name, path: getDepartmentPath(department.slug) },
    { name: examType, path: canonicalPath },
  ]);

  const itemListJsonLd =
    years.length > 0
      ? buildItemListJsonLd(
          `${department.name} ${examType} years`,
          years.map((year) => ({
            name: `${examType} ${year}`,
            path: getDepartmentExamYearPath(department.slug, examType, year),
          })),
        )
      : null;

  return (
    <div className="flex flex-col gap-5">
      <JsonLd data={breadcrumbJsonLd} />
      {itemListJsonLd && <JsonLd data={itemListJsonLd} />}

      <GuidedStepHeader
        backLabel={`Back to ${department.name}`}
        backHref={getDepartmentPath(department.slug)}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Departments", href: "/papers" },
          { label: department.name, href: getDepartmentPath(department.slug) },
          { label: examType },
        ]}
        step={2}
        totalSteps={2}
        question="Which year?"
        context={`${department.name} · ${examType}`}
      />

      {years.length === 0 ? (
        <section className="flex flex-col items-start gap-4 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5 sm:py-7">
          <p className="text-sm text-ink-secondary">
            No {examType.toLowerCase()} papers are listed for {department.name}{" "}
            yet.
          </p>
          <TrackedLink
            href={`/request?dept=${encodeURIComponent(department.slug)}&exam=${encodeURIComponent(examType)}`}
            event="request_click"
            eventPayload={{ source: "empty_exam", dept: department.slug }}
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
          >
            Request a paper
          </TrackedLink>
        </section>
      ) : (
        <ul aria-label={`${examType} years`} className={GUIDED_LIST_CLASS}>
          {years.map((year) => {
            const count = examPapers.filter((p) => p.year === year).length;
            return (
              <li key={year} className="min-w-0">
                <Link
                  href={getDepartmentExamYearPath(
                    department.slug,
                    examType,
                    year,
                  )}
                  className={GUIDED_ROW_LINK_CLASS}
                >
                  <span className="text-sm font-medium tabular-nums text-ink">
                    {year}
                  </span>
                  <span className="flex shrink-0 items-center gap-3 text-xs">
                    <span className="font-medium tabular-nums text-highlight-text">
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
      )}
    </div>
  );
}
