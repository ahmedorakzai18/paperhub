import Link from "next/link";
import SaveButton from "@/components/save-button";
import {
  formatAcademicTerm,
  formatSection,
  formatSemester,
  formatTeacher,
  getDepartmentBySlug,
  getPaperPath,
  type SamplePaper,
} from "@/lib/catalog";
import { splitForHighlight } from "@/lib/search";

type PaperRowProps = {
  paper: SamplePaper;
  showDepartment?: boolean;
  showExamAndYear?: boolean;
  highlightQuery?: string;
  exactCodeMatch?: boolean;
};

function HighlightedText({ text, query }: { text: string; query?: string }) {
  if (!query) {
    return <>{text}</>;
  }
  const parts = splitForHighlight(text, query);
  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="rounded-[2px] bg-highlight-soft px-0.5 text-ink"
          >
            {part.text}
          </mark>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </>
  );
}

export default function PaperRow({
  paper,
  showDepartment = false,
  showExamAndYear = true,
  highlightQuery,
  exactCodeMatch = false,
}: PaperRowProps) {
  const href = getPaperPath(paper);
  const departmentName =
    getDepartmentBySlug(paper.department)?.name ?? paper.department;

  const metaParts: string[] = [];
  if (showDepartment) metaParts.push(departmentName);
  if (paper.courseCode) metaParts.push(paper.courseCode);
  if (showExamAndYear) {
    metaParts.push(
      `${paper.examType} · ${formatAcademicTerm(paper.year, paper.academicTerm)}`,
    );
  }
  metaParts.push(formatSemester(paper.semester));
  if (paper.teacher) metaParts.push(`Teacher: ${formatTeacher(paper.teacher)}`);
  if (paper.section) metaParts.push(`Section: ${formatSection(paper.section)}`);
  metaParts.push(`ID #${paper.id}`);

  return (
    <li className="flex flex-col sm:flex-row sm:items-stretch">
      <Link
        href={href}
        className="flex min-h-14 w-full min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-ink break-words">
            <HighlightedText text={paper.title} query={highlightQuery} />
          </span>
          <span className="rounded-full bg-highlight-soft px-2 py-0.5 text-[11px] font-semibold tracking-wide text-highlight-text">
            SAMPLE
          </span>
          {exactCodeMatch && (
            <span className="rounded-full border border-rule-strong bg-background px-2 py-0.5 text-[11px] font-medium text-ink">
              Exact match
            </span>
          )}
        </div>
        <p className="text-xs text-ink-muted break-words">
          {metaParts.join(" · ")}
        </p>
        <p className="text-xs text-ink-secondary">
          No file attached &middot; No source recorded &middot; No solutions
        </p>
      </Link>

      <div className="flex shrink-0 items-center border-t border-rule px-4 py-2 sm:border-t-0 sm:border-l sm:px-3">
        <SaveButton paperId={paper.id} paperTitle={paper.title} />
      </div>
    </li>
  );
}
