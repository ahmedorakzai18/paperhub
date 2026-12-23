import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import { SITE_NAME } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Help & FAQ | ${SITE_NAME}`,
  description: `Frequently asked questions about finding papers, sample listings, saved items, requests, reports, and contributions on ${SITE_NAME}.`,
};

export default function HelpPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Help / FAQ"
        description={`Quick answers for using ${SITE_NAME} during the sample preview.`}
      />

      <div className="flex max-w-3xl flex-col divide-y divide-rule border-y border-rule">
        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            How do I find a paper?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Open{" "}
            <Link
              href="/papers"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Papers
            </Link>{" "}
            and follow the steps in order: department, exam type (Midterm or
            Final), and year (latest year first). You can also use the search
            icon in the header or the filter box on the archive page to search
            by course name, topic, department, exam type, or year.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            Why are listings marked SAMPLE with no PDFs?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            This version is a frontend preview showing how the department
            archive works before real uploads open. All 12 listings under
            Software Engineering, Semester III are placeholder entries with no
            files, sources, or solutions attached yet.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            How does &ldquo;Saved on this device&rdquo; work?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Click <strong className="font-medium text-ink">Save</strong> next to
            any sample listing in the archive to bookmark it on{" "}
            <Link
              href="/saved"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Saved
            </Link>
            . Saved items are stored only in your browser&apos;s local storage
            on this device &mdash; no account is required, and clearing browser
            data removes them. They do not sync across phones or laptops.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            How do I request a paper or department?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Open{" "}
            <Link
              href="/request"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Request a paper
            </Link>{" "}
            and fill in the institute, department, course name, semester, exam
            type, and year. The page prepares a message you can open in Gmail,
            open in a mail app, or copy.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            How do I report a problem?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Open{" "}
            <Link
              href="/report"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Report a problem
            </Link>{" "}
            to describe the issue and page URL. You can open the prepared
            message in Gmail, open it in a mail app, or copy it.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            How can I contribute papers?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Public uploads are not open yet. Read how contribution will work and
            review the guidelines on the{" "}
            <Link
              href="/contribute"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Contribute
            </Link>{" "}
            page before emailing.
          </p>
        </section>

        <section className="flex flex-col gap-1.5 py-4">
          <h2 className="text-base font-semibold text-ink">
            Where can I contact you for anything else?
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Visit the{" "}
            <Link
              href="/contact"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Contact
            </Link>{" "}
            page for all contact categories, including feedback, problem
            reports, paper requests, contributions, copyright/takedown notices,
            accessibility help, and security reports.
          </p>
        </section>
      </div>
    </article>
  );
}
