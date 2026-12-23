import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import PapersBrowser, { ArchiveBackButton } from "./papers-browser";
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

function BackLinkFallback() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink sm:min-h-9"
    >
      <span aria-hidden="true">&larr;</span>
      <span className="font-semibold text-ink">Back</span>
    </Link>
  );
}

export default function PapersPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
          <Suspense fallback={<BackLinkFallback />}>
            <ArchiveBackButton />
          </Suspense>

          <p className="text-xs font-medium text-ink-muted">
            IMSciences Peshawar &middot; Archive
          </p>
        </header>

        <main className="flex flex-col gap-5">
          <section className="flex flex-col items-start gap-1.5">
            <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink">
              Past paper archive
            </h1>
            <p className="max-w-2xl text-sm text-ink-secondary sm:text-[15px]">
              Pick a department, exam type, and year &mdash; or search the
              current sample listings directly.
            </p>
          </section>

          <div
            role="note"
            className="border border-rule border-l-4 border-l-highlight bg-highlight-soft px-4 py-2.5 text-xs leading-relaxed text-ink sm:text-sm"
          >
            <span className="font-semibold">Sample preview notice:</span>{" "}
            {SAMPLE_PAPERS.length} entries currently listed are placeholder
            samples for Software Engineering, {PREVIEW_SEMESTER}. No real PDFs,
            sources, or solutions are attached yet.
          </div>

          <Suspense fallback={<BrowserFallback />}>
            <PapersBrowser />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
