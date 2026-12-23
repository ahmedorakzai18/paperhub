import type { MetadataRoute } from "next";
import {
  DEPARTMENTS,
  EXAM_TYPES,
  LAST_UPDATED_ISO,
  LIVE_URL,
  STANDARD_SEMESTERS,
  countPapersForDepartmentAndSemester,
  getAllCourses,
  getCoursePath,
  getDepartmentExamPath,
  getDepartmentExamYearPath,
  getDepartmentPath,
  getPapersForDepartment,
  getSemesterPath,
} from "@/lib/catalog";

/**
 * Only includes real, indexable URLs:
 * - Static shell & trust pages
 * - All 13 department index pages
 * - Populated exam & exam/year pages
 * - Populated course pages
 * Excludes: noindex sample paper detail pages, /search, /saved, /offline.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/papers",
    "/contribute",
    "/about",
    "/help",
    "/contact",
    "/feedback",
    "/request",
    "/report",
    "/privacy",
    "/terms",
    "/copyright",
    "/accessibility",
    "/changelog",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${LIVE_URL}${path}`,
    lastModified: LAST_UPDATED_ISO,
  }));

  for (const dept of DEPARTMENTS) {
    entries.push({
      url: `${LIVE_URL}${getDepartmentPath(dept.slug)}`,
      lastModified: LAST_UPDATED_ISO,
    });

    const deptPapers = getPapersForDepartment(dept.slug);
    for (const exam of EXAM_TYPES) {
      const examPapers = deptPapers.filter((paper) => paper.examType === exam);
      if (examPapers.length === 0) continue;

      entries.push({
        url: `${LIVE_URL}${getDepartmentExamPath(dept.slug, exam)}`,
        lastModified: LAST_UPDATED_ISO,
      });

      const years = Array.from(new Set(examPapers.map((p) => p.year)));
      for (const year of years) {
        entries.push({
          url: `${LIVE_URL}${getDepartmentExamYearPath(dept.slug, exam, year)}`,
          lastModified: LAST_UPDATED_ISO,
        });
      }
    }

    for (const sem of STANDARD_SEMESTERS) {
      if (countPapersForDepartmentAndSemester(dept.slug, sem.label) > 0) {
        entries.push({
          url: `${LIVE_URL}${getSemesterPath(dept.slug, sem.slug)}`,
          lastModified: LAST_UPDATED_ISO,
        });
      }
    }
  }

  for (const course of getAllCourses()) {
    entries.push({
      url: `${LIVE_URL}${getCoursePath(course.department, course.courseSlug)}`,
      lastModified: LAST_UPDATED_ISO,
    });
  }

  return entries;
}
