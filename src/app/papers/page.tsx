import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_NAME } from "@/lib/catalog";
import PapersBrowser from "./papers-browser";

export const metadata: Metadata = {
  title: `Departments | ${SITE_NAME}`,
  description:
    "Browse Purana Parcha step by step: department, semester, subject, exam type, year, and teacher.",
  alternates: { canonical: "/papers" },
};

function BrowserFallback() {
  return (
    <div className="border border-rule bg-surface px-4 py-6 text-sm text-ink-muted">
      Loading departments...
    </div>
  );
}

export default function PapersPage() {
  return (
    <Suspense fallback={<BrowserFallback />}>
      <PapersBrowser />
    </Suspense>
  );
}
