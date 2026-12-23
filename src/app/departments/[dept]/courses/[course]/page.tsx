import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import GuidedStepHeader from "@/components/guided-step-shell";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/json-ld";
import {
  SITE_NAME,
  formatCourseHeading,
  getAllCourses,
  getCourseBySlug,
  getCoursePath,
  getDepartmentBySlug,
  getDepartmentPath,
  hasAnyTeacherOrSection,
} from "@/lib/catalog";
import CourseFilters from "./course-filters";

export function generateStaticParams() {
  return getAllCourses().map((course) => ({
    dept: course.department,
    course: course.courseSlug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/departments/[dept]/courses/[course]">): Promise<Metadata> {
  const { dept, course } = await params;
  const department = getDepartmentBySlug(dept);
  if (!department) {
    return { title: `Not found | ${SITE_NAME}` };
  }
  const found = getCourseBySlug(department.slug, course);
  if (!found) {
    return { title: `Not found | ${SITE_NAME}` };
  }

  const heading = formatCourseHeading(found.summary);
  const path = getCoursePath(department.slug, found.summary.courseSlug);

  return {
    title: `${heading} — ${department.name} | ${SITE_NAME}`,
    description: `${found.summary.count} sample past paper listings for ${heading} (${department.name}): ${found.summary.midtermCount} Midterm, ${found.summary.finalCount} Final.`,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
  };
}

export default async function CoursePage({
  params,
}: PageProps<"/departments/[dept]/courses/[course]">) {
  const { dept, course } = await params;
  const department = getDepartmentBySlug(dept);
  if (!department) {
    notFound();
  }
  const found = getCourseBySlug(department.slug, course);
  if (!found) {
    notFound();
  }

  const canonicalPath = getCoursePath(department.slug, found.summary.courseSlug);
  if (dept !== department.slug || course !== found.summary.courseSlug) {
    redirect(canonicalPath);
  }

  const heading = formatCourseHeading(found.summary);
  const totalSteps = hasAnyTeacherOrSection(found.papers) ? 6 : 5;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Departments", path: "/papers" },
    { name: department.name, path: getDepartmentPath(department.slug) },
    { name: heading, path: canonicalPath },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <Suspense
        fallback={
          <div className="flex flex-col gap-5">
            <GuidedStepHeader
              backLabel={`Back to ${department.name}`}
              backHref={getDepartmentPath(department.slug)}
              breadcrumbs={[
                { label: "Home", href: "/" },
                { label: "Departments", href: "/papers" },
                { label: department.name, href: getDepartmentPath(department.slug) },
                { label: heading },
              ]}
              step={4}
              totalSteps={totalSteps}
              question="Midterm or Final?"
              context={`${department.name} · ${heading}`}
            />
            <div className="border border-rule bg-surface px-4 py-6 text-sm text-ink-muted">
              Loading options...
            </div>
          </div>
        }
      >
        <CourseFilters
          departmentSlug={department.slug}
          departmentName={department.name}
          courseSlug={found.summary.courseSlug}
          courseName={found.summary.course}
          courseHeading={heading}
          papers={found.papers}
        />
      </Suspense>
    </>
  );
}
