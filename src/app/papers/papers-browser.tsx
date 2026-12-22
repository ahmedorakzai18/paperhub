"use client";

import { useState } from "react";

type ExamType = "Midterm" | "Final" | "Quiz" | "Sessional";

type SamplePaper = {
  id: string;
  title: string;
  course: string;
  semester: string;
  year: number;
  examType: ExamType;
  keywords: string[];
};

const EXAM_TYPES: ExamType[] = ["Midterm", "Final", "Quiz", "Sessional"];

const SAMPLE_PAPERS: SamplePaper[] = [
  {
    id: "discrete-midterm-2025",
    title: "Discrete Structures Midterm Sample",
    course: "Discrete Structures",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["logic", "propositions", "proofs", "sets", "relations"],
  },
  {
    id: "discrete-final-2025",
    title: "Discrete Structures Final Sample",
    course: "Discrete Structures",
    semester: "Semester III",
    year: 2025,
    examType: "Final",
    keywords: ["induction", "combinatorics", "graphs", "trees", "counting"],
  },
  {
    id: "ds-midterm-2025",
    title: "Data Structures Midterm Sample",
    course: "Data Structures",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["arrays", "linked lists", "stacks", "queues", "complexity"],
  },
  {
    id: "ds-final-2024",
    title: "Data Structures Final Sample",
    course: "Data Structures",
    semester: "Semester III",
    year: 2024,
    examType: "Final",
    keywords: ["trees", "bst", "heaps", "hashing", "sorting", "graphs"],
  },
  {
    id: "os-midterm-2025",
    title: "Operating Systems Midterm Sample",
    course: "Operating Systems",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["processes", "threads", "cpu scheduling", "synchronization"],
  },
  {
    id: "os-final-2025",
    title: "Operating Systems Final Sample",
    course: "Operating Systems",
    semester: "Semester III",
    year: 2025,
    examType: "Final",
    keywords: ["deadlocks", "memory", "paging", "virtual memory", "files"],
  },
  {
    id: "dld-midterm-2025",
    title: "Digital Logic Design Midterm Sample",
    course: "Digital Logic Design",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["boolean algebra", "logic gates", "k-map", "number systems"],
  },
  {
    id: "dld-final-2024",
    title: "Digital Logic Design Final Sample",
    course: "Digital Logic Design",
    semester: "Semester III",
    year: 2024,
    examType: "Final",
    keywords: ["flip-flops", "counters", "registers", "multiplexers"],
  },
  {
    id: "mvc-midterm-2025",
    title: "Multivariable Calculus Midterm Sample",
    course: "Multivariable Calculus",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["vectors", "partial derivatives", "gradients", "limits"],
  },
  {
    id: "mvc-final-2025",
    title: "Multivariable Calculus Final Sample",
    course: "Multivariable Calculus",
    semester: "Semester III",
    year: 2025,
    examType: "Final",
    keywords: ["multiple integrals", "jacobian", "vector fields", "divergence"],
  },
  {
    id: "civics-midterm-2025",
    title: "Civics and Community Engagement Midterm Sample",
    course: "Civics and Community Engagement",
    semester: "Semester III",
    year: 2025,
    examType: "Midterm",
    keywords: ["citizenship", "ethics", "constitution", "rights", "community"],
  },
  {
    id: "civics-final-2025",
    title: "Civics and Community Engagement Final Sample",
    course: "Civics and Community Engagement",
    semester: "Semester III",
    year: 2025,
    examType: "Final",
    keywords: ["civic duty", "governance", "sustainability", "responsibility"],
  },
];

const COURSES = Array.from(new Set(SAMPLE_PAPERS.map((paper) => paper.course)));
const SEMESTERS = Array.from(
  new Set(SAMPLE_PAPERS.map((paper) => paper.semester)),
);

const controlClassName =
  "w-full rounded-lg border border-black/[.12] bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffa31a] dark:border-white/[.16] dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500";

export default function PapersBrowser() {
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [selectedExamType, setSelectedExamType] = useState("All");

  const query = search.trim().toLowerCase();

  const filteredPapers = SAMPLE_PAPERS.filter((paper) => {
    if (selectedCourse !== "All" && paper.course !== selectedCourse) {
      return false;
    }
    if (selectedSemester !== "All" && paper.semester !== selectedSemester) {
      return false;
    }
    if (selectedExamType !== "All" && paper.examType !== selectedExamType) {
      return false;
    }
    if (query === "") {
      return true;
    }

    const searchableText = [
      paper.title,
      paper.course,
      paper.semester,
      String(paper.year),
      paper.examType,
      ...paper.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  const hasActiveFilters =
    query !== "" ||
    selectedCourse !== "All" ||
    selectedSemester !== "All" ||
    selectedExamType !== "All";

  function resetFilters() {
    setSearch("");
    setSelectedCourse("All");
    setSelectedSemester("All");
    setSelectedExamType("All");
  }

  return (
    <section aria-label="Sample paper browser" className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-black/[.08] bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4 dark:border-white/[.145] dark:bg-zinc-950">
        <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
          <label
            htmlFor="paper-search"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Search
          </label>
          <input
            id="paper-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Course, title, or keyword"
            className={controlClassName}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="course-filter"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Course
          </label>
          <select
            id="course-filter"
            value={selectedCourse}
            onChange={(event) => setSelectedCourse(event.target.value)}
            className={controlClassName}
          >
            <option value="All">All courses</option>
            {COURSES.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="semester-filter"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Semester
          </label>
          <select
            id="semester-filter"
            value={selectedSemester}
            onChange={(event) => setSelectedSemester(event.target.value)}
            className={controlClassName}
          >
            <option value="All">All semesters</option>
            {SEMESTERS.map((semester) => (
              <option key={semester} value={semester}>
                {semester}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="exam-type-filter"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Exam type
          </label>
          <select
            id="exam-type-filter"
            value={selectedExamType}
            onChange={(event) => setSelectedExamType(event.target.value)}
            className={controlClassName}
          >
            <option value="All">All exam types</option>
            {EXAM_TYPES.map((examType) => (
              <option key={examType} value={examType}>
                {examType}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-zinc-600 dark:text-zinc-400"
        >
          Showing {filteredPapers.length} of {SAMPLE_PAPERS.length} sample
          listings
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-full border border-black/[.12] px-4 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-[#ffa31a] hover:bg-[#ffa31a] hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffa31a] dark:border-white/[.16] dark:text-zinc-200 dark:hover:border-[#ffa31a] dark:hover:bg-[#ffa31a] dark:hover:text-zinc-900"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredPapers.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-black/[.15] bg-white px-6 py-12 text-center dark:border-white/[.2] dark:bg-zinc-950">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              No matching sample papers
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Try a different keyword or clear your filters to see all{" "}
              {SAMPLE_PAPERS.length} sample listings.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-full bg-[#ffa31a] px-5 py-2 text-sm font-medium text-zinc-900 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffa31a]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPapers.map((paper) => (
            <article
              key={paper.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[.08] bg-white p-5 transition-colors hover:border-[#ffa31a]/60 dark:border-white/[.145] dark:bg-zinc-950 dark:hover:border-[#ffa31a]/60"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#ffa31a]/20 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-zinc-900 dark:bg-[#ffa31a]/20 dark:text-[#ffa31a]">
                    SAMPLE
                  </span>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {paper.year}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                    {paper.title}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {paper.course}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-black/[.06] pt-3 dark:border-white/[.08]">
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">
                      Semester
                    </dt>
                    <dd className="font-medium text-zinc-800 dark:text-zinc-200">
                      {paper.semester}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">
                      Exam type
                    </dt>
                    <dd className="font-medium text-zinc-800 dark:text-zinc-200">
                      {paper.examType}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Keywords: {paper.keywords.join(", ")}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
