import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Breadcrumbs from "@/components/breadcrumbs";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/json-ld";
import PaperRow from "@/components/paper-row";
import {
  SAMPLE_PAPERS,
  SITE_NAME,
  formatAcademicTerm,
  formatCourseHeading,
  formatSection,
  formatSemester,
  formatTeacher,
  getCoursePath,
  getDepartmentBySlug,
  getDepartmentExamPath,
  getDepartmentExamYearPath,
  getDepartmentPath,
  getPaperByRouteParam,
  getPaperPath,
  getPaperRouteSegment,
  getSemesterPath,
  getSemesterSlug,
} from "@/lib/catalog";
import PaperActions from "./paper-actions";

export function generateStaticParams() {
  return SAMPLE_PAPERS.map((paper) => ({
    paper: getPaperRouteSegment(paper),
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/papers/[paper]">): Promise<Metadata> {
  const { paper: rawParam } = await params;
  const paper = getPaperByRouteParam(rawParam);
  if (!paper) {
    return { title: `Paper not found | ${SITE_NAME}` };
  }

  const department = getDepartmentBySlug(paper.department);
  const canonicalPath = getPaperPath(paper);

  return {
    title: `${paper.title} (Sample #${paper.id}) | ${SITE_NAME}`,
    description: `Sample placeholder listing #${paper.id} for ${paper.course} ${paper.examType} ${paper.year}${department ? ` (${department.name})` : ""}. No PDF file attached yet.`,
    alternates: { canonical: canonicalPath },
    // Sample listings must be noindex per approved SEO decision.
    robots: { index: false, follow: true },
  };
}

export default async function PaperDetailPage({
  params,
}: PageProps<"/papers/[paper]">) {
  const { paper: rawParam } = await params;
  const paper = getPaperByRouteParam(rawParam);
  if (!paper) {
    notFound();
  }

  const canonicalSegment = getPaperRouteSegment(paper);
  const canonicalPath = getPaperPath(paper);
  if (rawParam !== canonicalSegment) {
    redirect(canonicalPath);
  }

  const department = getDepartmentBySlug(paper.department);
  const departmentName = department?.name ?? paper.department;
  const courseHeading = formatCourseHeading(paper);
  const coursePath = getCoursePath(paper.department, paper.courseSlug);
  const semesterLabel = formatSemester(paper.semester);
  const semesterSlug = getSemesterSlug(paper.semester);

  const otherPapersForCourse = SAMPLE_PAPERS.filter(
    (item) =>
      item.department === paper.department &&
      item.courseSlug === paper.courseSlug &&
      item.id !== paper.id,
  ).sort((a, b) => b.year - a.year || a.examType.localeCompare(b.examType));

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: departmentName, path: getDepartmentPath(paper.department) },
    ...(semesterSlug
      ? [
          {
            name: semesterLabel,
            path: getSemesterPath(paper.department, semesterSlug),
          },
        ]
      : []),
    { name: courseHeading, path: coursePath },
    { name: `${paper.examType} ${paper.year}`, path: canonicalPath },
  ]);

  return (
    <article className="flex flex-col gap-6">
      <JsonLd data={breadcrumbJsonLd} />

      <Breadcrumbs
        backLabel={`Back to ${paper.course}`}
        backHref={coursePath}
        items={[
          { label: "Home", href: "/" },
          { label: "Departments", href: "/papers" },
          { label: departmentName, href: getDepartmentPath(paper.department) },
          ...(semesterSlug
            ? [
                {
                  label: semesterLabel,
                  href: getSemesterPath(paper.department, semesterSlug),
                },
              ]
            : []),
          { label: courseHeading, href: coursePath },
          { label: `#${paper.id}` },
        ]}
      />

      {/* Sample banner */}
      <div
        role="note"
        className="border border-rule bg-highlight-soft px-4 py-3 text-xs leading-relaxed text-ink sm:text-sm"
      >
        <span className="font-semibold">Sample listing — no file attached:</span>{" "}
        This page previews the structure for a future past paper record. There
        is no PDF preview, download, verified source, or solution attached yet.
      </div>

      {/* Heading & actions */}
      <header className="flex flex-col gap-4 border-b border-rule pb-5">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-highlight-soft px-2.5 py-0.5 font-semibold tracking-wide text-highlight-text">
              {paper.status.toUpperCase()}
            </span>
            <span className="font-mono font-medium text-ink-secondary">
              Paper ID #{paper.id}
            </span>
          </div>
          <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink break-words">
            {courseHeading} &mdash; {paper.examType} {paper.year}
          </h1>
          <p className="text-sm text-ink-secondary">
            {paper.institute} &middot; {departmentName} &middot; {semesterLabel}
          </p>
        </div>

        <PaperActions
          paperId={paper.id}
          paperTitle={paper.title}
          departmentSlug={paper.department}
          course={paper.course}
          examType={paper.examType}
          year={paper.year}
          canonicalPath={canonicalPath}
        />
      </header>

      {/* Details list */}
      <section aria-labelledby="paper-details-heading" className="flex flex-col gap-2.5">
        <h2
          id="paper-details-heading"
          className="text-base font-semibold text-ink"
        >
          Details
        </h2>
        <dl className="grid grid-cols-1 gap-px border border-rule bg-rule text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Paper ID</dt>
            <dd className="font-mono font-medium text-ink">#{paper.id}</dd>
            <p className="mt-1 text-[11px] leading-snug text-ink-muted">
              Unique archive number for reporting or sharing this exact paper;
              starts at 1001 so IDs stay stable and aren&apos;t confused with
              course codes or years.
            </p>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Institute</dt>
            <dd className="font-medium text-ink break-words">{paper.institute}</dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Department</dt>
            <dd className="font-medium text-ink break-words">
              <Link
                href={getDepartmentPath(paper.department)}
                className="underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {departmentName}
              </Link>
            </dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Course</dt>
            <dd className="font-medium text-ink break-words">
              <Link
                href={coursePath}
                className="underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {paper.course}
              </Link>
            </dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Course code</dt>
            <dd className="font-medium text-ink-secondary">
              {paper.courseCode ? paper.courseCode : "Not recorded"}
            </dd>
            <p className="mt-1 text-[11px] leading-snug text-ink-muted">
              Official subject code printed on the paper (shown only once
              verified).
            </p>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Semester</dt>
            <dd className="font-medium text-ink">
              {semesterSlug ? (
                <Link
                  href={getSemesterPath(paper.department, semesterSlug)}
                  className="underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
                >
                  {semesterLabel}
                </Link>
              ) : (
                semesterLabel
              )}
            </dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Exam type</dt>
            <dd className="font-medium text-ink">
              <Link
                href={getDepartmentExamPath(paper.department, paper.examType)}
                className="underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {paper.examType}
              </Link>
            </dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Academic year / term</dt>
            <dd className="font-medium tabular-nums text-ink">
              <Link
                href={getDepartmentExamYearPath(
                  paper.department,
                  paper.examType,
                  paper.year,
                )}
                className="underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {formatAcademicTerm(paper.year, paper.academicTerm)}
              </Link>
            </dd>
          </div>
          <div className="bg-surface px-4 py-3">
            <dt className="text-xs text-ink-muted">Teacher</dt>
            <dd className="font-medium text-ink-secondary">
              {formatTeacher(paper.teacher)}
            </dd>
          </div>
          {paper.section && (
            <div className="bg-surface px-4 py-3">
              <dt className="text-xs text-ink-muted">Section / group</dt>
              <dd className="font-medium text-ink">
                {formatSection(paper.section)}
              </dd>
            </div>
          )}
        </dl>

        <p className="text-xs leading-relaxed text-ink-muted break-words">
          <span className="font-medium text-ink-secondary">Topics covered:</span>{" "}
          {paper.topics.join(", ")}
        </p>
      </section>

      {/* Honest preview placeholder — no fake/disabled download */}
      <section
        aria-labelledby="preview-heading"
        className="flex flex-col items-start gap-3 border border-dashed border-rule-strong bg-surface px-4 py-6 sm:px-5"
      >
        <h2 id="preview-heading" className="text-base font-semibold text-ink">
          File preview unavailable
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          No PDF or image scan is attached to this sample listing yet. Real
          files will only appear after student submission and review.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/contribute"
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 text-sm font-semibold text-highlight-ink hover:bg-highlight-hover sm:min-h-10"
          >
            How to contribute a real paper
          </Link>
          <Link
            href={`/request?dept=${encodeURIComponent(paper.department)}&course=${encodeURIComponent(paper.course)}&exam=${encodeURIComponent(paper.examType)}&year=${paper.year}${paper.semester ? `&semester=${encodeURIComponent(paper.semester)}` : ""}`}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-background px-4 text-sm font-medium text-ink hover:border-ink hover:bg-surface-subtle sm:min-h-10"
          >
            Request this paper
          </Link>
        </div>
      </section>

      {/* Provenance box */}
      <section
        aria-labelledby="provenance-heading"
        className="flex flex-col gap-2.5 border border-rule bg-surface-subtle p-4 sm:p-5"
      >
        <h2
          id="provenance-heading"
          className="text-sm font-semibold text-ink"
        >
          Provenance &amp; verification
        </h2>
        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div>
            <dt className="text-ink-muted">Source</dt>
            <dd className="font-medium text-ink-secondary">
              {paper.provenance.source}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Date recorded</dt>
            <dd className="font-medium text-ink-secondary">
              {paper.provenance.recordedDate}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Verification status</dt>
            <dd className="font-medium text-ink-secondary">
              {paper.provenance.verification}
            </dd>
          </div>
        </dl>
        <p className="text-xs text-ink-muted">
          Solutions: {paper.solutionsStatus}. File status: {paper.fileStatus}.
        </p>
      </section>

      {/* Other papers for course */}
      {otherPapersForCourse.length > 0 && (
        <section
          aria-labelledby="other-course-papers-heading"
          className="flex flex-col gap-2.5 border-t border-rule pt-5"
        >
          <h2
            id="other-course-papers-heading"
            className="text-base font-semibold text-ink"
          >
            Other listings for {paper.course}
          </h2>
          <ul className="divide-y divide-rule border border-rule bg-surface">
            {otherPapersForCourse.map((item) => (
              <PaperRow key={item.id} paper={item} showExamAndYear />
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
