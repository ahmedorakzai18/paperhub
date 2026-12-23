import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import { CopyEmailButton } from "@/components/message-actions";
import {
  CONTACT_EMAIL,
  DEPARTMENTS,
  GITHUB_REPO_URL,
  INDEPENDENCE_NOTICE,
  LIVE_URL,
  PREVIEW_COURSE_COUNT,
  PREVIEW_SEMESTER,
  PREVIEW_YEAR_RANGE,
  SAMPLE_PAPERS,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: `About | ${SITE_NAME}`,
  description: `About ${SITE_NAME}: ${SITE_TAGLINE}`,
};

export default function AboutPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title={`About ${SITE_NAME}`}
        description={SITE_TAGLINE}
      />

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            What {SITE_NAME} is
          </h2>
          <p>
            {SITE_NAME} is a student-built archive organized to help university
            students find past papers department by department, starting with{" "}
            {DEPARTMENTS.length} departments at IMSciences Peshawar. Instead of
            hunting through chat threads and scattered folders, students can
            pick their department, exam type (Midterm or Final), and year in
            order.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Current status: sample preview only
          </h2>
          <p>
            The archive currently contains {SAMPLE_PAPERS.length} placeholder
            sample listings across {PREVIEW_COURSE_COUNT} courses in Software
            Engineering, {PREVIEW_SEMESTER} ({PREVIEW_YEAR_RANGE}). No real exam
            PDFs, scanned papers, sources, or solutions are attached yet. The
            other {DEPARTMENTS.length - 1} departments are listed so the full
            structure is ready before real contributions launch.
          </p>
          <p>
            You can browse the index at{" "}
            <Link
              href="/papers"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Papers
            </Link>{" "}
            or read how future submissions will work on{" "}
            <Link
              href="/contribute"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Contribute
            </Link>
            .
          </p>
        </section>

        <section className="flex flex-col gap-2 border border-rule bg-surface p-4">
          <h2 className="text-base font-semibold text-ink">
            Independence disclaimer
          </h2>
          <p>{INDEPENDENCE_NOTICE}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Links and contact</h2>
          <ul className="flex flex-col gap-2">
            <li className="flex flex-wrap items-center gap-2">
              <span>
                Email:{" "}
                <span className="font-mono text-xs font-semibold text-ink">
                  {CONTACT_EMAIL}
                </span>
              </span>
              <CopyEmailButton />
              <span>
                (or pick a category on{" "}
                <Link
                  href="/contact"
                  className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
                >
                  Contact
                </Link>
                )
              </span>
            </li>
            <li>
              Live site:{" "}
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {LIVE_URL}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              Source code:{" "}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              >
                {GITHUB_REPO_URL}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </article>
  );
}
