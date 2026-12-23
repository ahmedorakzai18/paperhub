"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { MessageActions } from "@/components/message-actions";

const PROBLEM_TYPES = [
  "Wrong paper/details",
  "Broken link",
  "Duplicate",
  "Copyright concern",
  "Accessibility",
  "Other",
];

type Errors = {
  details?: string;
  replyEmail?: string;
};

export default function ReportForm() {
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get("url") ?? "";
  const initialPaper = searchParams.get("paper") ?? "";
  const initialDetails = initialPaper
    ? `Paper ID #${initialPaper}: `
    : "";

  const [problemType, setProblemType] = useState(PROBLEM_TYPES[0]);
  const [pageUrl, setPageUrl] = useState(initialUrl);
  const [details, setDetails] = useState(initialDetails);
  const [replyEmail, setReplyEmail] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const detailsRef = useRef<HTMLTextAreaElement | null>(null);
  const replyEmailRef = useRef<HTMLInputElement | null>(null);

  const subject = `[Report] ${problemType}`;
  const body = [
    "Problem report for Purana Parcha",
    "",
    `Problem type: ${problemType}`,
    `Page / paper URL: ${pageUrl.trim() || "Not provided"}`,
    `Reply email: ${replyEmail.trim() || "Not provided"}`,
    "",
    "What is wrong:",
    details.trim(),
  ].join("\n");

  function validate(): boolean {
    const nextErrors: Errors = {};
    const trimmedEmail = replyEmail.trim();

    if (!details.trim()) {
      nextErrors.details = "Please describe what is wrong.";
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.replyEmail = "Enter a valid email address or leave this blank.";
    }

    setErrors(nextErrors);

    if (nextErrors.details) {
      detailsRef.current?.focus();
      return false;
    }
    if (nextErrors.replyEmail) {
      replyEmailRef.current?.focus();
      return false;
    }
    return true;
  }

  const isCopyright = problemType === "Copyright concern";

  return (
    <form
      noValidate
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-5 border border-rule bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="report-type" className="text-sm font-medium text-ink">
          Problem type
        </label>
        <select
          id="report-type"
          value={problemType}
          onChange={(event) => setProblemType(event.target.value)}
          className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
        >
          {PROBLEM_TYPES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        {isCopyright ? (
          <p className="border border-rule bg-highlight-soft px-3 py-2 text-xs leading-relaxed text-ink">
            For formal removal or takedown notices, please also review{" "}
            <Link
              href="/copyright"
              className="font-semibold underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Copyright / Takedown
            </Link>{" "}
            so you include every detail needed for review.
          </p>
        ) : (
          <p className="text-xs text-ink-muted">
            Reporting a copyright or permission issue? See{" "}
            <Link
              href="/copyright"
              className="font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink"
            >
              Copyright / Takedown
            </Link>
            .
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="report-url" className="text-sm font-medium text-ink">
          Page / paper URL{" "}
          <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <input
          id="report-url"
          type="url"
          value={pageUrl}
          onChange={(event) => setPageUrl(event.target.value)}
          placeholder="https://puranaparcha.vercel.app/papers?..."
          className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="report-details"
          className="text-sm font-medium text-ink"
        >
          What is wrong <span className="text-highlight-text">*</span>
        </label>
        <textarea
          ref={detailsRef}
          id="report-details"
          required
          aria-required="true"
          rows={5}
          value={details}
          onChange={(event) => {
            setDetails(event.target.value);
            if (errors.details) {
              setErrors((prev) => ({ ...prev, details: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.details)}
          aria-describedby={
            errors.details ? "report-details-error" : "report-details-hint"
          }
          placeholder="Describe what happened, what you expected, and your device or browser if helpful."
          className="min-h-28 rounded-control border border-rule-strong bg-background px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted"
        />
        {errors.details ? (
          <p
            id="report-details-error"
            role="alert"
            className="text-xs font-medium text-highlight-text"
          >
            {errors.details}
          </p>
        ) : (
          <p id="report-details-hint" className="text-xs text-ink-muted">
            Do not include passwords, private documents, or other users&apos;
            personal data.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="report-email" className="text-sm font-medium text-ink">
          Reply email{" "}
          <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <input
          ref={replyEmailRef}
          id="report-email"
          type="email"
          autoComplete="email"
          value={replyEmail}
          onChange={(event) => {
            setReplyEmail(event.target.value);
            if (errors.replyEmail) {
              setErrors((prev) => ({ ...prev, replyEmail: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.replyEmail)}
          aria-describedby={
            errors.replyEmail ? "report-email-error" : undefined
          }
          placeholder="you@example.com"
          className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
        />
        {errors.replyEmail && (
          <p
            id="report-email-error"
            role="alert"
            className="text-xs font-medium text-highlight-text"
          >
            {errors.replyEmail}
          </p>
        )}
      </div>

      <MessageActions
        subject={subject}
        body={body}
        onBeforeAction={validate}
        showPreview
      />
    </form>
  );
}
