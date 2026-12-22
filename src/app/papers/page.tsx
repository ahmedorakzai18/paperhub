import type { Metadata } from "next";
import Link from "next/link";
import PapersBrowser from "./papers-browser";

export const metadata: Metadata = {
  title: "Browse Sample Papers | PaperHub",
  description:
    "Browse and filter sample Semester III past-paper listings on PaperHub.",
};

export default function PapersPage() {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 font-sans text-zinc-900 sm:px-6 lg:px-8 dark:bg-black dark:text-zinc-50">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-4">
          <Link
            href="/"
            className="w-fit rounded-md text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffa31a] dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            &larr; Back to PaperHub
          </Link>

          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-tight text-black sm:text-4xl dark:text-zinc-50">
              Browse sample papers
            </h1>
            <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
              Search by course, title, or topic keyword, and filter by course,
              semester, or exam type.
            </p>
          </div>

          <div
            role="note"
            className="rounded-xl border border-[#ffa31a]/40 bg-[#ffa31a]/10 px-4 py-3 text-sm text-zinc-800 dark:border-[#ffa31a]/30 dark:bg-[#ffa31a]/10 dark:text-zinc-200"
          >
            <span className="font-semibold text-zinc-950 dark:text-[#ffa31a]">
              Sample data notice:
            </span>{" "}
            These are sample listings for preview only, not real downloadable
            past papers. No files are attached yet.
          </div>
        </header>

        <PapersBrowser />
      </main>
    </div>
  );
}
