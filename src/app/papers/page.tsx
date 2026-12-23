import type { Metadata } from "next";
import { Suspense } from "react";
import PapersBrowser from "./papers-browser";
import { PREVIEW_SEMESTER, SAMPLE_PAPERS } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Past Paper Archive | Purana Parcha",
  description:
    "Browse the Purana Parcha archive index by department, exam type, and year, or search the current Software Engineering Semester III sample listings.",
};

function BrowserFallback() {
  return (
    <div className="border-y border-rule bg-surface px-4 py-6 text-sm text-ink-muted">
      Loading archive index...
    </div>
  );
}

export default function PapersPage() {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col items-start gap-1.5">
        <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink">
          Past paper archive
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary sm:text-[15px]">
          Pick a department, exam type, and year &mdash; or search the current
          sample listings and departments directly.
        </p>
      </section>

      <div
        role="note"
        className="border border-rule bg-highlight-soft px-4 py-2.5 text-xs leading-relaxed text-ink sm:text-sm"
      >
        <span className="font-semibold">Sample preview notice:</span>{" "}
        {SAMPLE_PAPERS.length} entries currently listed are placeholder samples
        for Software Engineering, {PREVIEW_SEMESTER}. No real PDFs, sources, or
        solutions are attached yet.
      </div>

      <Suspense fallback={<BrowserFallback />}>
        <PapersBrowser />
      </Suspense>
    </div>
  );
}
