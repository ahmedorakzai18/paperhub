export type ExamType = "Midterm" | "Final";
export type PaperStatus = "Sample";

export type Department = {
  slug: string;
  name: string;
  aliases: string[];
};

export type SemesterDefinition = {
  slug: string;
  label: string;
  shortLabel: string;
  number: number;
  aliases: string[];
};

export type PaperProvenance = {
  source: string;
  recordedDate: string;
  verification: string;
};

export type SamplePaper = {
  /** Stable flat ID (numeric string) used in URLs and local storage. */
  id: string;
  /** Former descriptive ID kept for seamless legacy migration/redirects. */
  legacyId: string;
  /** Human-readable URL slug paired after the flat ID: /papers/{id}-{slug}. */
  slug: string;
  institute: string;
  title: string;
  /** Department slug matching DEPARTMENTS[].slug. */
  department: string;
  /** Official course code if recorded; null when unknown (never guessed). */
  courseCode: string | null;
  /** Normalized alphanumeric uppercase course code for matching (CS-201 == CS201). */
  normalizedCourseCode: string | null;
  /** Course title. */
  course: string;
  /** Stable URL slug for course route (/departments/{dept}/courses/{courseSlug}). */
  courseSlug: string;
  /** Known short names or abbreviations for search matching. */
  courseAliases: string[];
  /** Semester label (e.g. "Semester III"); null when unknown ("Not recorded"). */
  semester: string | null;
  year: number;
  /** Academic term/session label only if recorded (e.g. "Fall 2025"); null otherwise. */
  academicTerm: string | null;
  examType: ExamType;
  /** Teacher/instructor name only if printed/recorded; null otherwise (per-paper record). */
  teacher: string | null;
  /** Section or group only if printed/recorded (e.g. "Section A"); null otherwise. */
  section: string | null;
  status: PaperStatus;
  provenance: PaperProvenance;
  /** Deterministic insertion index for honest "Recently added" sorting. */
  addedOrder: number;
  topics: string[];
  fileStatus: string;
  sourceStatus: string;
  solutionsStatus: string;
  updatedStatus: string;
};

export type CourseSummary = {
  courseSlug: string;
  course: string;
  courseCode: string | null;
  normalizedCourseCode: string | null;
  courseAliases: string[];
  department: string;
  count: number;
  midtermCount: number;
  finalCount: number;
  years: number[];
  semesters: string[];
};

export type CoverageCounts = {
  total: number;
  midterm: number;
  final: number;
  courses: number;
  years: number[];
};

export const SITE_NAME = "Purana Parcha";
export const SITE_TAGLINE = "University past papers, department by department.";
export const INDEPENDENCE_NOTICE =
  "Purana Parcha is a student-built archive. Not officially affiliated with any institute.";
export const CONTACT_EMAIL = "puranaparcha@gmail.com";
export const LIVE_URL = "https://puranaparcha.vercel.app";
export const GITHUB_REPO_URL = "https://github.com/ahmedorakzai18/puranaparcha";
export const LAST_UPDATED_DATE = "23 December 2026";
export const LAST_UPDATED_ISO = "2026-12-23";

export const PREVIEW_INSTITUTE = "IMSciences Peshawar";
export const PREVIEW_DEPARTMENT_SLUG = "software-engineering";
export const PREVIEW_SEMESTER = "Semester III";
export const PREVIEW_SEMESTER_SLUG = "semester-3";
export const UNKNOWN_SEMESTER_LABEL = "Not recorded";

export const EXAM_TYPES: ExamType[] = ["Midterm", "Final"];

/** Standard 8-semester structure for future department/semester coverage. */
export const STANDARD_SEMESTERS: SemesterDefinition[] = [
  {
    slug: "semester-1",
    label: "Semester I",
    shortLabel: "Sem I",
    number: 1,
    aliases: ["sem 1", "sem i", "1st semester", "first semester", "semester 1", "s1"],
  },
  {
    slug: "semester-2",
    label: "Semester II",
    shortLabel: "Sem II",
    number: 2,
    aliases: ["sem 2", "sem ii", "2nd semester", "second semester", "semester 2", "s2"],
  },
  {
    slug: "semester-3",
    label: "Semester III",
    shortLabel: "Sem III",
    number: 3,
    aliases: ["sem 3", "sem iii", "3rd semester", "third semester", "semester 3", "s3"],
  },
  {
    slug: "semester-4",
    label: "Semester IV",
    shortLabel: "Sem IV",
    number: 4,
    aliases: ["sem 4", "sem iv", "4th semester", "fourth semester", "semester 4", "s4"],
  },
  {
    slug: "semester-5",
    label: "Semester V",
    shortLabel: "Sem V",
    number: 5,
    aliases: ["sem 5", "sem v", "5th semester", "fifth semester", "semester 5", "s5"],
  },
  {
    slug: "semester-6",
    label: "Semester VI",
    shortLabel: "Sem VI",
    number: 6,
    aliases: ["sem 6", "sem vi", "6th semester", "sixth semester", "semester 6", "s6"],
  },
  {
    slug: "semester-7",
    label: "Semester VII",
    shortLabel: "Sem VII",
    number: 7,
    aliases: ["sem 7", "sem vii", "7th semester", "seventh semester", "semester 7", "s7"],
  },
  {
    slug: "semester-8",
    label: "Semester VIII",
    shortLabel: "Sem VIII",
    number: 8,
    aliases: ["sem 8", "sem viii", "8th semester", "eighth semester", "semester 8", "s8"],
  },
];

export function mailtoHref(subject: string, body?: string): string {
  const query = [
    `subject=${encodeURIComponent(subject)}`,
    body ? `body=${encodeURIComponent(body)}` : "",
  ]
    .filter(Boolean)
    .join("&");
  return `mailto:${CONTACT_EMAIL}?${query}`;
}

export function gmailComposeHref(subject: string, body?: string): string {
  const query = [
    "view=cm",
    "fs=1",
    `to=${encodeURIComponent(CONTACT_EMAIL)}`,
    `su=${encodeURIComponent(subject)}`,
    body ? `body=${encodeURIComponent(body)}` : "",
  ]
    .filter(Boolean)
    .join("&");
  return `https://mail.google.com/mail/?${query}`;
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Normalizes a course code so formats like "CS-201", "cs 201", and "CS201"
 * compare equal. Returns null for empty strings.
 */
export function normalizeCourseCode(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const cleaned = value.replace(/[^a-z0-9]/gi, "").toUpperCase();
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Builds the canonical course slug. Uses code + title when a code is recorded;
 * otherwise uses the title slug so unknown codes are never invented.
 */
export function buildCourseSlug(course: string, courseCode: string | null): string {
  return courseCode ? slugify(`${courseCode}-${course}`) : slugify(course);
}

/** 13 departments listed strictly alphabetically. */
export const DEPARTMENTS: Department[] = [
  {
    slug: "accounting-finance",
    name: "Accounting & Finance",
    aliases: ["accounting", "finance", "af", "acc", "accounting and finance"],
  },
  {
    slug: "artificial-intelligence",
    name: "Artificial Intelligence",
    aliases: ["ai", "bsai", "machine learning"],
  },
  {
    slug: "business-administration",
    name: "Business Administration (BBA)",
    aliases: ["bba", "business", "business administration"],
  },
  {
    slug: "business-analytics",
    name: "Business Analytics",
    aliases: ["ba", "analytics", "bsba"],
  },
  {
    slug: "computer-science",
    name: "Computer Science",
    aliases: ["cs", "bscs", "computing"],
  },
  {
    slug: "cyber-security",
    name: "Cyber Security",
    aliases: ["cyber", "cybersecurity", "cys", "bscys", "infosec"],
  },
  {
    slug: "data-science",
    name: "Data Science",
    aliases: ["ds", "bsds"],
  },
  {
    slug: "economics",
    name: "Economics",
    aliases: ["econ", "eco"],
  },
  {
    slug: "english",
    name: "English",
    aliases: ["eng", "literature", "linguistics"],
  },
  {
    slug: "hospitality-tourism",
    name: "Hospitality & Tourism",
    aliases: ["hospitality", "tourism", "htm", "hospitality and tourism"],
  },
  {
    slug: "psychology",
    name: "Psychology",
    aliases: ["psych", "psy"],
  },
  {
    slug: "social-sciences",
    name: "Social Sciences",
    aliases: ["social science", "sociology", "ss"],
  },
  {
    slug: "software-engineering",
    name: "Software Engineering",
    aliases: ["se", "bsse", "software"],
  },
];

const LEGACY_DEPARTMENT_SLUGS: Record<string, string> = {
  accounting: "accounting-finance",
  "accounting-and-finance": "accounting-finance",
  bba: "business-administration",
  "hospitality-and-tourism": "hospitality-tourism",
};

const NO_FILE = "No file attached yet";
const NO_SOURCE = "No source recorded (sample entry)";
const NO_SOLUTIONS = "No solutions";
const NO_DATE = "Not recorded (preview sample)";

const BASE_PROVENANCE: PaperProvenance = {
  source: NO_SOURCE,
  recordedDate: NO_DATE,
  verification: "Unverified sample placeholder",
};

function makeSamplePaper(input: {
  id: string;
  legacyId: string;
  title: string;
  course: string;
  courseAliases: string[];
  year: number;
  examType: ExamType;
  addedOrder: number;
  topics: string[];
  courseCode?: string | null;
  teacher?: string | null;
  section?: string | null;
  academicTerm?: string | null;
  department?: string;
  semester?: string | null;
  institute?: string;
}): SamplePaper {
  const courseCode = input.courseCode ?? null;
  return {
    id: input.id,
    legacyId: input.legacyId,
    slug: slugify(`${input.course}-${input.examType}-${input.year}`),
    institute: input.institute ?? PREVIEW_INSTITUTE,
    title: input.title,
    department: input.department ?? PREVIEW_DEPARTMENT_SLUG,
    courseCode,
    normalizedCourseCode: normalizeCourseCode(courseCode),
    course: input.course,
    courseSlug: buildCourseSlug(input.course, courseCode),
    courseAliases: input.courseAliases,
    semester: input.semester === undefined ? PREVIEW_SEMESTER : input.semester,
    year: input.year,
    academicTerm: input.academicTerm ?? null,
    examType: input.examType,
    teacher: input.teacher ?? null,
    section: input.section ?? null,
    status: "Sample",
    provenance: BASE_PROVENANCE,
    addedOrder: input.addedOrder,
    topics: input.topics,
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  };
}

/**
 * 12 clearly labelled sample listings.
 * Course codes and teachers are intentionally null ("Not recorded") because no
 * verified course codes or instructor names exist in the repository yet.
 */
export const SAMPLE_PAPERS: SamplePaper[] = [
  makeSamplePaper({
    id: "1001",
    legacyId: "discrete-midterm-2025",
    title: "Discrete Structures Midterm Sample",
    course: "Discrete Structures",
    courseAliases: ["discrete", "discrete math", "dm"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 1,
    topics: ["logic", "propositions", "proofs", "sets", "relations"],
  }),
  makeSamplePaper({
    id: "1002",
    legacyId: "discrete-final-2025",
    title: "Discrete Structures Final Sample",
    course: "Discrete Structures",
    courseAliases: ["discrete", "discrete math", "dm"],
    year: 2025,
    examType: "Final",
    addedOrder: 2,
    topics: ["induction", "combinatorics", "graphs", "trees", "counting"],
  }),
  makeSamplePaper({
    id: "1003",
    legacyId: "ds-midterm-2025",
    title: "Data Structures Midterm Sample",
    course: "Data Structures",
    courseAliases: ["dsa", "ds", "data structures and algorithms"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 3,
    topics: ["arrays", "linked lists", "stacks", "queues", "complexity"],
  }),
  makeSamplePaper({
    id: "1004",
    legacyId: "ds-final-2024",
    title: "Data Structures Final Sample",
    course: "Data Structures",
    courseAliases: ["dsa", "ds", "data structures and algorithms"],
    year: 2024,
    examType: "Final",
    addedOrder: 4,
    topics: ["trees", "bst", "heaps", "hashing", "sorting", "graphs"],
  }),
  makeSamplePaper({
    id: "1005",
    legacyId: "os-midterm-2025",
    title: "Operating Systems Midterm Sample",
    course: "Operating Systems",
    courseAliases: ["os"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 5,
    topics: ["processes", "threads", "cpu scheduling", "synchronization"],
  }),
  makeSamplePaper({
    id: "1006",
    legacyId: "os-final-2025",
    title: "Operating Systems Final Sample",
    course: "Operating Systems",
    courseAliases: ["os"],
    year: 2025,
    examType: "Final",
    addedOrder: 6,
    topics: ["deadlocks", "memory", "paging", "virtual memory", "files"],
  }),
  makeSamplePaper({
    id: "1007",
    legacyId: "dld-midterm-2025",
    title: "Digital Logic Design Midterm Sample",
    course: "Digital Logic Design",
    courseAliases: ["dld", "logic design"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 7,
    topics: ["boolean algebra", "logic gates", "k-map", "number systems"],
  }),
  makeSamplePaper({
    id: "1008",
    legacyId: "dld-final-2024",
    title: "Digital Logic Design Final Sample",
    course: "Digital Logic Design",
    courseAliases: ["dld", "logic design"],
    year: 2024,
    examType: "Final",
    addedOrder: 8,
    topics: ["flip-flops", "counters", "registers", "multiplexers"],
  }),
  makeSamplePaper({
    id: "1009",
    legacyId: "mvc-midterm-2025",
    title: "Multivariable Calculus Midterm Sample",
    course: "Multivariable Calculus",
    courseAliases: ["mvc", "calculus", "calc 3", "cal 3"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 9,
    topics: ["vectors", "partial derivatives", "gradients", "limits"],
  }),
  makeSamplePaper({
    id: "1010",
    legacyId: "mvc-final-2025",
    title: "Multivariable Calculus Final Sample",
    course: "Multivariable Calculus",
    courseAliases: ["mvc", "calculus", "calc 3", "cal 3"],
    year: 2025,
    examType: "Final",
    addedOrder: 10,
    topics: ["multiple integrals", "jacobian", "vector fields", "divergence"],
  }),
  makeSamplePaper({
    id: "1011",
    legacyId: "civics-midterm-2025",
    title: "Civics and Community Engagement Midterm Sample",
    course: "Civics and Community Engagement",
    courseAliases: ["civics", "cce", "community engagement"],
    year: 2025,
    examType: "Midterm",
    addedOrder: 11,
    topics: ["citizenship", "ethics", "constitution", "rights", "community"],
  }),
  makeSamplePaper({
    id: "1012",
    legacyId: "civics-final-2025",
    title: "Civics and Community Engagement Final Sample",
    course: "Civics and Community Engagement",
    courseAliases: ["civics", "cce", "community engagement"],
    year: 2025,
    examType: "Final",
    addedOrder: 12,
    topics: ["civic duty", "governance", "sustainability", "responsibility"],
  }),
];

const LEGACY_PAPER_ID_MAP = new Map<string, string>(
  SAMPLE_PAPERS.map((paper) => [paper.legacyId, paper.id]),
);

const PAPER_BY_ID_MAP = new Map<string, SamplePaper>(
  SAMPLE_PAPERS.map((paper) => [paper.id, paper]),
);

export function resolvePaperId(rawId: string): string | null {
  if (PAPER_BY_ID_MAP.has(rawId)) {
    return rawId;
  }
  return LEGACY_PAPER_ID_MAP.get(rawId) ?? null;
}

export function getPaperById(id: string): SamplePaper | undefined {
  return PAPER_BY_ID_MAP.get(id);
}

export function getPaperByRouteParam(param: string): SamplePaper | undefined {
  const trimmed = param.trim().toLowerCase();
  const idMatch = trimmed.match(/^(\d+)(?:-(.*))?$/);
  if (idMatch) {
    return PAPER_BY_ID_MAP.get(idMatch[1]);
  }
  const legacyResolved = LEGACY_PAPER_ID_MAP.get(trimmed);
  if (legacyResolved) {
    return PAPER_BY_ID_MAP.get(legacyResolved);
  }
  return undefined;
}

export function getPaperRouteSegment(paper: SamplePaper): string {
  return `${paper.id}-${paper.slug}`;
}

export function getPaperPath(paper: SamplePaper): string {
  return `/papers/${getPaperRouteSegment(paper)}`;
}

export function getDepartmentPath(departmentSlug: string): string {
  return `/departments/${departmentSlug}`;
}

export function getDepartmentExamPath(
  departmentSlug: string,
  examType: ExamType,
): string {
  return `/departments/${departmentSlug}/${examType.toLowerCase()}`;
}

export function getDepartmentExamYearPath(
  departmentSlug: string,
  examType: ExamType,
  year: number,
): string {
  return `/departments/${departmentSlug}/${examType.toLowerCase()}/${year}`;
}

export function getCoursePath(departmentSlug: string, courseSlug: string): string {
  return `/departments/${departmentSlug}/courses/${courseSlug}`;
}

export function getSemesterPath(departmentSlug: string, semesterSlug: string): string {
  return `/departments/${departmentSlug}/semesters/${semesterSlug}`;
}

export function formatSemester(semester: string | null | undefined): string {
  return semester && semester.trim() ? semester.trim() : UNKNOWN_SEMESTER_LABEL;
}

export function getSemesterBySlug(slug: string): SemesterDefinition | undefined {
  const normalized = slug.trim().toLowerCase();
  return STANDARD_SEMESTERS.find((sem) => sem.slug === normalized);
}

export function getSemesterByValue(raw: string): SemesterDefinition | undefined {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return undefined;
  return STANDARD_SEMESTERS.find(
    (sem) =>
      sem.slug === normalized ||
      sem.label.toLowerCase() === normalized ||
      sem.shortLabel.toLowerCase() === normalized ||
      String(sem.number) === normalized ||
      sem.aliases.includes(normalized),
  );
}

export function getSemesterSlug(semester: string | null | undefined): string | null {
  if (!semester || !semester.trim()) return null;
  return getSemesterByValue(semester)?.slug ?? null;
}

export function formatCourseHeading(paperOrCourse: {
  courseCode: string | null;
  course: string;
}): string {
  return paperOrCourse.courseCode
    ? `${paperOrCourse.courseCode} — ${paperOrCourse.course}`
    : paperOrCourse.course;
}

export function formatTeacher(teacher: string | null): string {
  return teacher && teacher.trim() ? teacher.trim() : "Not recorded";
}

export function formatSection(section: string | null): string {
  return section && section.trim() ? section.trim() : "Not recorded";
}

export function formatAcademicTerm(
  year: number,
  academicTerm: string | null,
): string {
  return academicTerm && academicTerm.trim()
    ? `${academicTerm.trim()} (${year})`
    : String(year);
}

export function parseExamSegment(segment: string): ExamType | null {
  const normalized = segment.trim().toLowerCase();
  if (normalized === "midterm" || normalized === "mid") {
    return "Midterm";
  }
  if (normalized === "final") {
    return "Final";
  }
  return null;
}

export function getPapersForDepartment(departmentSlug: string): SamplePaper[] {
  return SAMPLE_PAPERS.filter((paper) => paper.department === departmentSlug);
}

export function countPapersForDepartment(departmentSlug: string): number {
  return getPapersForDepartment(departmentSlug).length;
}

export function getDepartmentBySlug(slug: string): Department | undefined {
  const normalized = slug.trim().toLowerCase();
  const resolvedSlug = LEGACY_DEPARTMENT_SLUGS[normalized] ?? normalized;
  return DEPARTMENTS.find((department) => department.slug === resolvedSlug);
}

export function computeCoverageCounts(papers: SamplePaper[]): CoverageCounts {
  let midterm = 0;
  let final = 0;
  const courseSet = new Set<string>();
  const yearSet = new Set<number>();

  for (const paper of papers) {
    if (paper.examType === "Midterm") {
      midterm += 1;
    } else {
      final += 1;
    }
    courseSet.add(paper.courseSlug);
    yearSet.add(paper.year);
  }

  return {
    total: papers.length,
    midterm,
    final,
    courses: courseSet.size,
    years: Array.from(yearSet).sort((a, b) => b - a),
  };
}

export function getPapersForDepartmentAndSemester(
  departmentSlug: string,
  semesterLabel: string,
): SamplePaper[] {
  return getPapersForDepartment(departmentSlug).filter(
    (paper) => formatSemester(paper.semester) === semesterLabel,
  );
}

export function countPapersForDepartmentAndSemester(
  departmentSlug: string,
  semesterLabel: string,
): number {
  return getPapersForDepartmentAndSemester(departmentSlug, semesterLabel).length;
}

export function getCoursesForDepartment(departmentSlug: string): CourseSummary[] {
  const deptPapers = getPapersForDepartment(departmentSlug);
  const byCourse = new Map<string, SamplePaper[]>();

  for (const paper of deptPapers) {
    const existing = byCourse.get(paper.courseSlug);
    if (existing) {
      existing.push(paper);
    } else {
      byCourse.set(paper.courseSlug, [paper]);
    }
  }

  return Array.from(byCourse.values())
    .map((items) => {
      const first = items[0];
      const midtermCount = items.filter((p) => p.examType === "Midterm").length;
      const finalCount = items.filter((p) => p.examType === "Final").length;
      const years = Array.from(new Set(items.map((p) => p.year))).sort((a, b) => b - a);
      const semesters = Array.from(
        new Set(items.map((p) => formatSemester(p.semester))),
      ).sort();
      return {
        courseSlug: first.courseSlug,
        course: first.course,
        courseCode: first.courseCode,
        normalizedCourseCode: first.normalizedCourseCode,
        courseAliases: first.courseAliases,
        department: first.department,
        count: items.length,
        midtermCount,
        finalCount,
        years,
        semesters,
      };
    })
    .sort((a, b) => a.course.localeCompare(b.course));
}

export function getCoursesForDepartmentAndSemester(
  departmentSlug: string,
  semesterLabel: string,
): CourseSummary[] {
  const papers = getPapersForDepartmentAndSemester(departmentSlug, semesterLabel);
  const byCourse = new Map<string, SamplePaper[]>();
  for (const paper of papers) {
    const existing = byCourse.get(paper.courseSlug);
    if (existing) existing.push(paper);
    else byCourse.set(paper.courseSlug, [paper]);
  }
  return Array.from(byCourse.values())
    .map((items) => {
      const first = items[0];
      return {
        courseSlug: first.courseSlug,
        course: first.course,
        courseCode: first.courseCode,
        normalizedCourseCode: first.normalizedCourseCode,
        courseAliases: first.courseAliases,
        department: first.department,
        count: items.length,
        midtermCount: items.filter((p) => p.examType === "Midterm").length,
        finalCount: items.filter((p) => p.examType === "Final").length,
        years: Array.from(new Set(items.map((p) => p.year))).sort((a, b) => b - a),
        semesters: [semesterLabel],
      };
    })
    .sort((a, b) => a.course.localeCompare(b.course));
}

export function groupCoursesBySemester(
  courses: CourseSummary[],
): Array<{ semester: string; semesterSlug: string | null; courses: CourseSummary[] }> {
  const groups = new Map<string, CourseSummary[]>();
  for (const course of courses) {
    const labels =
      course.semesters.length > 0 ? course.semesters : [UNKNOWN_SEMESTER_LABEL];
    for (const label of labels) {
      const existing = groups.get(label);
      if (existing) existing.push(course);
      else groups.set(label, [course]);
    }
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => {
      if (a === UNKNOWN_SEMESTER_LABEL) return 1;
      if (b === UNKNOWN_SEMESTER_LABEL) return -1;
      const semA = getSemesterByValue(a)?.number ?? 99;
      const semB = getSemesterByValue(b)?.number ?? 99;
      return semA !== semB ? semA - semB : a.localeCompare(b);
    })
    .map(([semester, list]) => ({
      semester,
      semesterSlug: getSemesterSlug(semester),
      courses: list.sort((a, b) => a.course.localeCompare(b.course)),
    }));
}

export function getAllCourses(): CourseSummary[] {
  const slugs = Array.from(new Set(SAMPLE_PAPERS.map((p) => p.department)));
  return slugs
    .flatMap((slug) => getCoursesForDepartment(slug))
    .sort((a, b) => a.course.localeCompare(b.course));
}

export function getCourseBySlug(
  departmentSlug: string,
  courseSlug: string,
): { summary: CourseSummary; papers: SamplePaper[] } | undefined {
  const normalized = courseSlug.trim().toLowerCase();
  const courses = getCoursesForDepartment(departmentSlug);
  const summary = courses.find((c) => c.courseSlug === normalized);
  if (!summary) {
    return undefined;
  }
  const papers = SAMPLE_PAPERS.filter(
    (p) => p.department === departmentSlug && p.courseSlug === summary.courseSlug,
  ).sort((a, b) => {
    if (b.year !== a.year) {
      return b.year - a.year;
    }
    return a.examType.localeCompare(b.examType);
  });
  return { summary, papers };
}

export function groupPapersByCourse(
  papers: SamplePaper[],
): Array<{ course: string; courseSlug: string; department: string; items: SamplePaper[] }> {
  const groups = new Map<
    string,
    { course: string; courseSlug: string; department: string; items: SamplePaper[] }
  >();

  for (const paper of papers) {
    const key = `${paper.department}:${paper.courseSlug}`;
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(paper);
    } else {
      groups.set(key, {
        course: paper.course,
        courseSlug: paper.courseSlug,
        department: paper.department,
        items: [paper],
      });
    }
  }

  return Array.from(groups.values());
}

export function groupPapersByYear(
  papers: SamplePaper[],
): Array<{ year: number; items: SamplePaper[] }> {
  const byYear = new Map<number, SamplePaper[]>();
  for (const paper of papers) {
    const existing = byYear.get(paper.year);
    if (existing) {
      existing.push(paper);
    } else {
      byYear.set(paper.year, [paper]);
    }
  }
  return Array.from(byYear.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({
      year,
      items: [...items].sort((a, b) => a.examType.localeCompare(b.examType)),
    }));
}

export function getRelatedCoursesInDepartment(
  departmentSlug: string,
  excludeCourseSlug: string,
  limit = 5,
): CourseSummary[] {
  return getCoursesForDepartment(departmentSlug)
    .filter((course) => course.courseSlug !== excludeCourseSlug)
    .slice(0, limit);
}

export function getAllSemesters(): string[] {
  return Array.from(
    new Set(SAMPLE_PAPERS.map((paper) => formatSemester(paper.semester))),
  ).sort((a, b) => {
    if (a === UNKNOWN_SEMESTER_LABEL) return 1;
    if (b === UNKNOWN_SEMESTER_LABEL) return -1;
    const semA = getSemesterByValue(a)?.number ?? 99;
    const semB = getSemesterByValue(b)?.number ?? 99;
    return semA !== semB ? semA - semB : a.localeCompare(b);
  });
}

export function getAllRecordedTeachers(): string[] {
  const teachers = new Set<string>();
  for (const paper of SAMPLE_PAPERS) {
    if (paper.teacher && paper.teacher.trim()) {
      teachers.add(paper.teacher.trim());
    }
  }
  return Array.from(teachers).sort((a, b) => a.localeCompare(b));
}

export function getAllRecordedSections(): string[] {
  const sections = new Set<string>();
  for (const paper of SAMPLE_PAPERS) {
    if (paper.section && paper.section.trim()) {
      sections.add(paper.section.trim());
    }
  }
  return Array.from(sections).sort((a, b) => a.localeCompare(b));
}

export type TeacherSectionOption = {
  /** Stable selection key used in query params ("all", "none", or normalized value). */
  key: string;
  label: string;
  teacher: string | null;
  section: string | null;
  count: number;
};

export type TeacherSectionOptionsResult = {
  hasOptions: boolean;
  hasTeachers: boolean;
  hasSections: boolean;
  question: string;
  allLabel: string;
  options: TeacherSectionOption[];
};

export function hasAnyTeacherOrSection(papers: SamplePaper[]): boolean {
  return papers.some(
    (paper) =>
      Boolean(paper.teacher && paper.teacher.trim()) ||
      Boolean(paper.section && paper.section.trim()),
  );
}

/**
 * Computes recorded teacher/section choices for a list of papers.
 * Returns hasOptions: false when no paper has a recorded teacher or section,
 * so the guided flow can skip the teacher step automatically.
 */
export function getTeacherSectionOptions(
  papers: SamplePaper[],
): TeacherSectionOptionsResult {
  const hasTeachers = papers.some((p) => Boolean(p.teacher && p.teacher.trim()));
  const hasSections = papers.some((p) => Boolean(p.section && p.section.trim()));

  if (!hasTeachers && !hasSections) {
    return {
      hasOptions: false,
      hasTeachers: false,
      hasSections: false,
      question: "Which teacher?",
      allLabel: "All teachers",
      options: [],
    };
  }

  const byKey = new Map<string, TeacherSectionOption>();
  let unrecordedCount = 0;

  for (const paper of papers) {
    const teacher = paper.teacher && paper.teacher.trim() ? paper.teacher.trim() : null;
    const section = paper.section && paper.section.trim() ? paper.section.trim() : null;

    if (!teacher && !section) {
      unrecordedCount += 1;
      continue;
    }

    const key = `${teacher ?? ""}::${section ?? ""}`;
    const label =
      teacher && section
        ? `${teacher} (${section})`
        : teacher
          ? teacher
          : section!;

    const existing = byKey.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      byKey.set(key, { key, label, teacher, section, count: 1 });
    }
  }

  const options = Array.from(byKey.values()).sort((a, b) =>
    a.label.localeCompare(b.label),
  );

  if (unrecordedCount > 0) {
    options.push({
      key: "none",
      label: hasTeachers ? "Teacher not recorded" : "Section not recorded",
      teacher: null,
      section: null,
      count: unrecordedCount,
    });
  }

  const question =
    hasTeachers && hasSections
      ? "Which teacher or section?"
      : hasTeachers
        ? "Which teacher?"
        : "Which section?";

  const allLabel =
    hasTeachers && hasSections
      ? "All teachers & sections"
      : hasTeachers
        ? "All teachers"
        : "All sections";

  return {
    hasOptions: true,
    hasTeachers,
    hasSections,
    question,
    allLabel,
    options,
  };
}

export function getAllYears(): number[] {
  return Array.from(new Set(SAMPLE_PAPERS.map((paper) => paper.year))).sort(
    (a, b) => b - a,
  );
}

export function getAllStatuses(): PaperStatus[] {
  return Array.from(new Set(SAMPLE_PAPERS.map((paper) => paper.status)));
}

export const SAMPLE_COURSES: string[] = Array.from(
  new Set(SAMPLE_PAPERS.map((paper) => paper.course)),
).sort((a, b) => a.localeCompare(b));

export const PREVIEW_COURSE_COUNT = SAMPLE_COURSES.length;

const previewYears = SAMPLE_PAPERS.map((paper) => paper.year);
export const PREVIEW_YEAR_RANGE =
  Math.min(...previewYears) === Math.max(...previewYears)
    ? String(previewYears[0])
    : `${Math.min(...previewYears)}–${Math.max(...previewYears)}`;

/** Simple deterministic edit distance for "did you mean" and 404 suggestions. */
export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[n];
}

export type ClosestMatch = {
  kind: "department" | "course" | "paper";
  label: string;
  meta: string;
  href: string;
  score: number;
};

export function findClosestMatches(rawQuery: string, limit = 5): ClosestMatch[] {
  const query = rawQuery.trim().toLowerCase().replace(/[-_/]+/g, " ");
  if (!query) {
    return [];
  }
  const tokens = query.split(/\s+/).filter(Boolean);
  const normalizedCodeQuery = normalizeCourseCode(rawQuery);
  const candidates: ClosestMatch[] = [];

  for (const dept of DEPARTMENTS) {
    const terms = [dept.name.toLowerCase(), dept.slug.replace(/-/g, " "), ...dept.aliases];
    let best = Infinity;
    for (const term of terms) {
      if (term === query) best = Math.min(best, 0);
      else if (term.includes(query) || query.includes(term)) best = Math.min(best, 1);
      else {
        best = Math.min(best, editDistance(query, term));
        for (const token of tokens) {
          if (token.length >= 3) {
            for (const word of term.split(/\s+/)) {
              if (word.length >= 3) {
                best = Math.min(best, editDistance(token, word) + 0.5);
              }
            }
          }
        }
      }
    }
    const maxAllowed = Math.max(3, Math.floor(query.length * 0.45));
    if (best <= maxAllowed) {
      const count = countPapersForDepartment(dept.slug);
      candidates.push({
        kind: "department",
        label: dept.name,
        meta: count > 0 ? `${count} sample` : "0 papers",
        href: getDepartmentPath(dept.slug),
        score: best,
      });
    }
  }

  for (const course of getAllCourses()) {
    const terms = [
      course.course.toLowerCase(),
      course.courseSlug.replace(/-/g, " "),
      ...course.courseAliases,
    ];
    let best = Infinity;
    if (
      normalizedCodeQuery &&
      course.normalizedCourseCode &&
      normalizedCodeQuery === course.normalizedCourseCode
    ) {
      best = 0;
    }
    for (const term of terms) {
      if (term === query) best = Math.min(best, 0);
      else if (term.includes(query) || query.includes(term)) best = Math.min(best, 1);
      else {
        best = Math.min(best, editDistance(query, term));
        for (const token of tokens) {
          if (token.length >= 3) {
            for (const word of term.split(/\s+/)) {
              if (word.length >= 3) {
                best = Math.min(best, editDistance(token, word) + 0.5);
              }
            }
          }
        }
      }
    }
    const maxAllowed = Math.max(3, Math.floor(query.length * 0.45));
    if (best <= maxAllowed) {
      candidates.push({
        kind: "course",
        label: course.course,
        meta: `${course.count} sample`,
        href: getCoursePath(course.department, course.courseSlug),
        score: best,
      });
    }
  }

  for (const paper of SAMPLE_PAPERS) {
    const title = paper.title.toLowerCase();
    const matchedTopic = paper.topics.some(
      (topic) => topic.includes(query) || editDistance(query, topic) <= 2,
    );
    const score =
      paper.id === rawQuery.trim()
        ? 0
        : title.includes(query)
          ? 1.5
          : matchedTopic
            ? 2
            : Infinity;
    if (score < Infinity) {
      candidates.push({
        kind: "paper",
        label: paper.title,
        meta: `${paper.examType} · ${paper.year}`,
        href: getPaperPath(paper),
        score,
      });
    }
  }

  const seen = new Set<string>();
  return candidates
    .sort((a, b) => a.score - b.score || a.label.localeCompare(b.label))
    .filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    })
    .slice(0, limit);
}

/** Suggests spelling corrections for zero-result search queries. */
export function getDidYouMeanSuggestions(rawQuery: string, limit = 4): string[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query || query.length < 2) {
    return [];
  }

  const vocabulary = new Set<string>();
  for (const dept of DEPARTMENTS) {
    vocabulary.add(dept.name);
  }
  for (const course of SAMPLE_COURSES) {
    vocabulary.add(course);
  }
  for (const paper of SAMPLE_PAPERS) {
    for (const topic of paper.topics) {
      vocabulary.add(topic);
    }
  }

  const scored: Array<{ term: string; dist: number }> = [];
  for (const term of vocabulary) {
    const lower = term.toLowerCase();
    if (lower === query) continue;
    const words = lower.split(/\s+/);
    let best = editDistance(query, lower);
    for (const word of words) {
      if (word.length >= 3) {
        best = Math.min(best, editDistance(query, word));
      }
    }
    const threshold = Math.max(2, Math.floor(Math.min(query.length, 8) * 0.45));
    if (best <= threshold) {
      scored.push({ term, dist: best });
    }
  }

  return scored
    .sort((a, b) => a.dist - b.dist || a.term.localeCompare(b.term))
    .slice(0, limit)
    .map((entry) => entry.term);
}
