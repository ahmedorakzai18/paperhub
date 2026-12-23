import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import {
  MessageActions,
  MonitoredEmailBox,
} from "@/components/message-actions";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/catalog";

const CONTRIBUTE_TEMPLATE_BODY = [
  "Contribution inquiry for Purana Parcha",
  "",
  "Institute:",
  "Department:",
  "Course / subject:",
  "Semester:",
  "Exam type (Midterm / Final / Quiz / Assignment / Other):",
  "Year:",
  "",
  "Confirmation: I have permission to share this material and have removed personal student data.",
].join("\n");

export const metadata: Metadata = {
  title: `Contribute | ${SITE_NAME}`,
  description: `How past paper contributions will work on ${SITE_NAME}, plus guidelines and contributor declaration summary.`,
};

export default function ContributePage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Contribute a paper"
        description={`Public uploads are not open yet. This page explains how submissions will work on ${SITE_NAME}.`}
      />

      <div className="border border-rule bg-highlight-soft px-4 py-3 text-sm leading-relaxed text-ink">
        <span className="font-semibold">No upload form yet:</span> the archive is
        currently a sample preview. Real papers and public uploads will only
        open after the review and{" "}
        <Link
          href="/copyright"
          className="font-medium underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
        >
          Copyright / Takedown
        </Link>{" "}
        process is active.
      </div>

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            How contribution will work
          </h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <span className="font-medium text-ink">Prepare details:</span>{" "}
              note the department, course name, semester, exam type (Midterm or
              Final), and year of the paper.
            </li>
            <li>
              <span className="font-medium text-ink">Check permission:</span>{" "}
              make sure you are allowed to share the paper and remove any
              private student information (names, roll numbers, signatures, or
              phone numbers).
            </li>
            <li>
              <span className="font-medium text-ink">Send by email first:</span>{" "}
              during the preview stage, prepare an email to{" "}
              <span className="font-mono text-xs font-semibold text-ink">
                {CONTACT_EMAIL}
              </span>{" "}
              with the subject{" "}
              <span className="font-mono text-xs text-ink">[Contribute]</span>{" "}
              using the options below to tell us which department or courses you
              can help with.
            </li>
            <li>
              <span className="font-medium text-ink">Review before listing:</span>{" "}
              submitted details and future files will be checked for legibility,
              labeling, privacy, and policy compliance before appearing in the
              archive.
            </li>
          </ol>
        </section>

        <section
          id="guidelines"
          className="flex flex-col gap-2 border-t border-rule pt-5"
        >
          <h2 className="text-base font-semibold text-ink">Guidelines</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Only share completed, past exam papers or study material you have
              permission to share &mdash; never active or leaked exams.
            </li>
            <li>
              Do not include personal student data such as full names, roll
              numbers, email addresses, ID numbers, or grades.
            </li>
            <li>
              Label the department, exact course title, semester, Midterm/Final,
              and year clearly so students can find it easily.
            </li>
            <li>
              Make sure scans or photos are readable, upright, and not cut off.
            </li>
            <li>
              Do not send answer keys or paid/private material shared without
              permission.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2 border border-rule bg-surface p-4">
          <h2 className="text-base font-semibold text-ink">
            Contributor declaration summary
          </h2>
          <p>
            When public submissions launch, contributors will be asked to
            confirm that:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>They have the right or permission to submit the material.</li>
            <li>
              The file is not confidential, stolen, or restricted from sharing.
            </li>
            <li>Personal student information has been removed.</li>
            <li>
              They understand the listing may be removed immediately under the{" "}
              <Link
                href="/copyright"
                className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                Copyright / Takedown
              </Link>{" "}
              process.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 border border-rule bg-surface p-4 sm:p-5">
          <h2 className="text-base font-semibold text-ink">
            Reach us about contributing
          </h2>
          <MonitoredEmailBox />
          <MessageActions
            subject="[Contribute] Past paper contribution"
            body={CONTRIBUTE_TEMPLATE_BODY}
            showPreview
          />
          <div className="pt-1">
            <Link
              href="/papers"
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-background px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10"
            >
              Browse current preview
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
