export type ExamType = "Midterm" | "Final";

export type Department = {
  slug: string;
  name: string;
};

export type SamplePaper = {
  id: string;
  title: string;
  department: string;
  course: string;
  semester: string;
  year: number;
  examType: ExamType;
  topics: string[];
  fileStatus: string;
  sourceStatus: string;
  solutionsStatus: string;
  updatedStatus: string;
};

export const SITE_NAME = "Purana Parcha";
export const SITE_TAGLINE = "University past papers, department by department.";
export const INDEPENDENCE_NOTICE =
  "Purana Parcha is a student-built archive. Not officially affiliated with any institute.";
export const CONTACT_EMAIL = "puranaparcha@gmail.com";
export const LIVE_URL = "https://puranaparcha.vercel.app";
export const GITHUB_REPO_URL = "https://github.com/ahmedorakzai18/puranaparcha";
export const LAST_UPDATED_DATE = "23 December 2026";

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

export const PREVIEW_DEPARTMENT_SLUG = "software-engineering";
export const PREVIEW_SEMESTER = "Semester III";

export const EXAM_TYPES: ExamType[] = ["Midterm", "Final"];

export const DEPARTMENTS: Department[] = [
  { slug: "accounting-finance", name: "Accounting & Finance" },
  { slug: "artificial-intelligence", name: "Artificial Intelligence" },
  { slug: "business-administration", name: "Business Administration (BBA)" },
  { slug: "business-analytics", name: "Business Analytics" },
  { slug: "computer-science", name: "Computer Science" },
  { slug: "cyber-security", name: "Cyber Security" },
  { slug: "data-science", name: "Data Science" },
  { slug: "economics", name: "Economics" },
  { slug: "english", name: "English" },
  { slug: "hospitality-tourism", name: "Hospitality & Tourism" },
  { slug: "psychology", name: "Psychology" },
  { slug: "social-sciences", name: "Social Sciences" },
  { slug: "software-engineering", name: "Software Engineering" },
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

export const SAMPLE_PAPERS: SamplePaper[] = [
  {
    id: "discrete-midterm-2025",
    title: "Discrete Structures Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Discrete Structures",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["logic", "propositions", "proofs", "sets", "relations"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "discrete-final-2025",
    title: "Discrete Structures Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Discrete Structures",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Final",
    topics: ["induction", "combinatorics", "graphs", "trees", "counting"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "ds-midterm-2025",
    title: "Data Structures Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Data Structures",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["arrays", "linked lists", "stacks", "queues", "complexity"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "ds-final-2024",
    title: "Data Structures Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Data Structures",
    semester: PREVIEW_SEMESTER,
    year: 2024,
    examType: "Final",
    topics: ["trees", "bst", "heaps", "hashing", "sorting", "graphs"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "os-midterm-2025",
    title: "Operating Systems Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Operating Systems",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["processes", "threads", "cpu scheduling", "synchronization"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "os-final-2025",
    title: "Operating Systems Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Operating Systems",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Final",
    topics: ["deadlocks", "memory", "paging", "virtual memory", "files"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "dld-midterm-2025",
    title: "Digital Logic Design Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Digital Logic Design",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["boolean algebra", "logic gates", "k-map", "number systems"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "dld-final-2024",
    title: "Digital Logic Design Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Digital Logic Design",
    semester: PREVIEW_SEMESTER,
    year: 2024,
    examType: "Final",
    topics: ["flip-flops", "counters", "registers", "multiplexers"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "mvc-midterm-2025",
    title: "Multivariable Calculus Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Multivariable Calculus",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["vectors", "partial derivatives", "gradients", "limits"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "mvc-final-2025",
    title: "Multivariable Calculus Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Multivariable Calculus",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Final",
    topics: ["multiple integrals", "jacobian", "vector fields", "divergence"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "civics-midterm-2025",
    title: "Civics and Community Engagement Midterm Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Civics and Community Engagement",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Midterm",
    topics: ["citizenship", "ethics", "constitution", "rights", "community"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
  {
    id: "civics-final-2025",
    title: "Civics and Community Engagement Final Sample",
    department: PREVIEW_DEPARTMENT_SLUG,
    course: "Civics and Community Engagement",
    semester: PREVIEW_SEMESTER,
    year: 2025,
    examType: "Final",
    topics: ["civic duty", "governance", "sustainability", "responsibility"],
    fileStatus: NO_FILE,
    sourceStatus: NO_SOURCE,
    solutionsStatus: NO_SOLUTIONS,
    updatedStatus: NO_DATE,
  },
];

export function countPapersForDepartment(departmentSlug: string): number {
  return SAMPLE_PAPERS.filter((paper) => paper.department === departmentSlug)
    .length;
}

export function getDepartmentBySlug(slug: string): Department | undefined {
  const normalized = slug.trim().toLowerCase();
  const resolvedSlug = LEGACY_DEPARTMENT_SLUGS[normalized] ?? normalized;
  return DEPARTMENTS.find((department) => department.slug === resolvedSlug);
}

export function groupPapersByCourse(
  papers: SamplePaper[],
): Array<{ course: string; items: SamplePaper[] }> {
  const groups = new Map<string, SamplePaper[]>();

  for (const paper of papers) {
    const existing = groups.get(paper.course);
    if (existing) {
      existing.push(paper);
    } else {
      groups.set(paper.course, [paper]);
    }
  }

  return Array.from(groups.entries()).map(([course, items]) => ({
    course,
    items,
  }));
}

export const SAMPLE_COURSES: string[] = Array.from(
  new Set(SAMPLE_PAPERS.map((paper) => paper.course)),
);

export const PREVIEW_COURSE_COUNT = SAMPLE_COURSES.length;

const previewYears = SAMPLE_PAPERS.map((paper) => paper.year);
export const PREVIEW_YEAR_RANGE =
  Math.min(...previewYears) === Math.max(...previewYears)
    ? String(previewYears[0])
    : `${Math.min(...previewYears)}–${Math.max(...previewYears)}`;
