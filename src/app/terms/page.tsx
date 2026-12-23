import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import {
  CONTACT_EMAIL,
  INDEPENDENCE_NOTICE,
  LAST_UPDATED_DATE,
  SITE_NAME,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Terms | ${SITE_NAME}`,
  description: `Basic terms of use for the ${SITE_NAME} student-built past paper archive preview.`,
};

export default function TermsPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Terms of use"
        description={`Plain terms for using ${SITE_NAME}. Last updated ${LAST_UPDATED_DATE}.`}
      />

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Independence</h2>
          <p>
            {INDEPENDENCE_NOTICE} Department and course names are listed for
            academic navigation only.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Sample status and accuracy
          </h2>
          <p>
            All listings currently shown in the archive are placeholder sample
            entries with no attached exam PDFs, official sources, or solutions.
            While we try to keep department names, labels, and course details
            accurate, content is provided as-is for study reference and may
            contain mistakes or incomplete details. Do not rely on this site as
            an official university record.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Acceptable use</h2>
          <p>Use {SITE_NAME} for normal browsing and personal study only. Do not:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Attempt to break, scrape aggressively, or overload the site.</li>
            <li>
              Use the site or its contact email to distribute malware, spam, or
              harassing messages.
            </li>
            <li>
              Submit or request confidential exams, private student data, or
              material shared without permission.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Contribution rules summary
          </h2>
          <p>
            Public uploads are not active yet. Once contributions open, anyone
            submitting material must only share legitimate past papers or study
            material they have permission to share, follow the{" "}
            <Link
              href="/contribute#guidelines"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              contribution guidelines
            </Link>
            , and accept the contributor declaration.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Removal and misuse
          </h2>
          <p>
            Listings may be edited, temporarily hidden, or removed at any time,
            including in response to accuracy issues, privacy concerns, policy
            violations, or copyright takedown notices. See{" "}
            <Link
              href="/copyright"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Copyright / Takedown
            </Link>{" "}
            for the removal process. Repeated misuse may result in blocking
            future submissions from the sender.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Availability</h2>
          <p>
            Because {SITE_NAME} is a student-maintained project running on free
            hosting, there is no guarantee of uninterrupted uptime, permanent
            storage, or support for any specific feature. Features may change as
            the archive develops.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Contact</h2>
          <p>
            Questions about these terms can be sent through{" "}
            <Link
              href="/contact"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Contact
            </Link>{" "}
            or to{" "}
            <span className="font-mono text-xs font-semibold text-ink">
              {CONTACT_EMAIL}
            </span>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
