import Breadcrumbs, { type BreadcrumbItem } from "@/components/breadcrumbs";

type GuidedStepHeaderProps = {
  backLabel: string;
  backHref: string;
  breadcrumbs: BreadcrumbItem[];
  /** Current step number (1-indexed), or "done" on the final papers list. */
  step: number | "done";
  /** Total steps in the current scope (5 without teacher/section, 6 with). */
  totalSteps: number;
  question: string;
  context?: string;
  id?: string;
};

export const GUIDED_LIST_CLASS =
  "divide-y divide-rule border border-rule bg-surface";

export const GUIDED_ROW_LINK_CLASS =
  "flex min-h-14 w-full min-w-0 items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-surface-subtle sm:min-h-12 sm:py-2.5";

/**
 * Shared header for the one-question-at-a-time guided archive flow.
 * Renders destination-labelled Back, breadcrumb trail, progress indicator,
 * short heading question, and compact context line.
 */
export default function GuidedStepHeader({
  backLabel,
  backHref,
  breadcrumbs,
  step,
  totalSteps,
  question,
  context,
  id = "guided-step-heading",
}: GuidedStepHeaderProps) {
  const isDone = step === "done";
  const safeTotal = Math.max(totalSteps, 1);
  const progressPercent = isDone
    ? 100
    : Math.min(100, Math.round((step / safeTotal) * 100));
  const progressLabel = isDone ? "Papers" : `Step ${step} of ${safeTotal}`;

  return (
    <>
      <Breadcrumbs
        backLabel={backLabel}
        backHref={backHref}
        items={breadcrumbs}
      />

      <section
        aria-labelledby={id}
        className="flex flex-col gap-2.5 border-b border-rule pb-4"
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-highlight-text tabular-nums">
              {progressLabel}
            </p>
          </div>
          <div
            aria-hidden="true"
            className="h-1 w-full overflow-hidden rounded-full bg-rule"
          >
            <div
              className="h-full bg-highlight transition-[width] duration-200 ease-out motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <h1
          id={id}
          className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink break-words"
        >
          {question}
        </h1>

        {context && (
          <p className="max-w-2xl text-sm text-ink-secondary break-words">
            {context}
          </p>
        )}
      </section>
    </>
  );
}
