"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SaveButton from "@/components/save-button";
import { track } from "@/lib/analytics";

type PaperActionsProps = {
  paperId: string;
  paperTitle: string;
  departmentSlug: string;
  course: string;
  examType: string;
  year: number;
  canonicalPath: string;
};

export default function PaperActions({
  paperId,
  paperTitle,
  departmentSlug,
  course,
  examType,
  year,
  canonicalPath,
}: PaperActionsProps) {
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    track("paper_view", {
      paper_id: paperId,
      dept: departmentSlug,
      exam: examType,
      year,
      status: "Sample",
    });
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [departmentSlug, examType, paperId, year]);

  async function handleShare() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const url = window.location.href;
    track("share_click", { paper_id: paperId });

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: paperTitle, url });
        return;
      }
    } catch {
      // Fall through to clipboard copy if share sheet dismissed or unsupported.
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch {
      setShareState("failed");
    }

    timerRef.current = window.setTimeout(() => {
      setShareState("idle");
      timerRef.current = null;
    }, 2500);
  }

  const requestHref = `/request?dept=${encodeURIComponent(departmentSlug)}&course=${encodeURIComponent(course)}&exam=${encodeURIComponent(examType)}&year=${year}`;
  const reportHref = `/report?paper=${encodeURIComponent(paperId)}&url=${encodeURIComponent(canonicalPath)}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SaveButton paperId={paperId} paperTitle={paperTitle} variant="default" />

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
      >
        {shareState === "copied"
          ? "Link copied"
          : shareState === "failed"
            ? "Copy failed"
            : "Share link"}
      </button>

      <Link
        href={requestHref}
        onClick={() =>
          track("request_click", { source: "paper_detail", paper_id: paperId })
        }
        className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
      >
        Request real copy
      </Link>

      <Link
        href={reportHref}
        onClick={() =>
          track("report_click", { source: "paper_detail", paper_id: paperId })
        }
        className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
      >
        Report issue
      </Link>

      <span role="status" aria-live="polite" className="sr-only">
        {shareState === "copied"
          ? "Paper link copied to clipboard."
          : shareState === "failed"
            ? "Could not copy link. Copy from address bar."
            : ""}
      </span>
    </div>
  );
}
