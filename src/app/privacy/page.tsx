import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import {
  CONTACT_EMAIL,
  LAST_UPDATED_DATE,
  SITE_NAME,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Privacy | ${SITE_NAME}`,
  description: `Plain summary of what ${SITE_NAME} stores on your device and how contact emails are handled.`,
};

export default function PrivacyPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Privacy"
        description={`Only what is currently true for the ${SITE_NAME} preview. Last updated ${LAST_UPDATED_DATE}.`}
      />

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            No account system yet
          </h2>
          <p>
            {SITE_NAME} does not currently have user accounts, sign-in, profiles,
            or public uploads. You can browse and search the sample archive
            without entering personal details.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Browser local storage on your device
          </h2>
          <p>
            The site stores two small preferences directly in your browser&apos;s
            local storage on this device. They are not sent to a user database:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <code className="font-mono text-xs text-ink">
                purana-parcha-theme
              </code>
              : remembers whether you chose light or dark mode (also migrates
              and removes an older{" "}
              <code className="font-mono text-xs text-ink">paperhub-theme</code>{" "}
              key if found from a previous preview).
            </li>
            <li>
              <code className="font-mono text-xs text-ink">
                purana-parcha-saved
              </code>
              : stores the IDs of sample listings you save to{" "}
              <span className="text-ink">Saved on this device</span>.
            </li>
          </ul>
          <p>
            Clearing your browser&apos;s site data removes both values from your
            device.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            No analytics or ad cookies
          </h2>
          <p>
            This preview does not load third-party analytics scripts, advertising
            trackers, or tracking cookies. Fonts are bundled through Next.js
            rather than loaded from a third-party font endpoint at visit time.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Emails you send to us
          </h2>
          <p>
            The{" "}
            <Link
              href="/feedback"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Feedback
            </Link>
            ,{" "}
            <Link
              href="/report"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Report
            </Link>
            , and{" "}
            <Link
              href="/request"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Request
            </Link>{" "}
            pages only format text in your browser so you can open it in Gmail,
            open it in your mail app, or copy it. They do not save submissions
            to a backend database.
          </p>
          <p>
            If you choose to send an email to{" "}
            <span className="font-mono text-xs font-semibold text-ink">
              {CONTACT_EMAIL}
            </span>
            , your message and email address are received and stored in Gmail so
            we can read and reply to it. Please do not email passwords, ID card
            numbers, or private personal documents.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Hosting logs</h2>
          <p>
            The live site is hosted on Vercel. Like most web hosts, Vercel may
            process standard technical request logs (such as IP address,
            requested URL, browser user agent, and timestamp) to deliver the
            site and maintain reliability and security.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            No sale of personal data
          </h2>
          <p>
            {SITE_NAME} does not sell, rent, or trade personal information.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Future updates</h2>
          <p>
            If accounts, database storage, or file uploads are added in a later
            version, this privacy page will be updated before those features go
            live to explain exactly what data is collected and how it is stored.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Privacy questions
          </h2>
          <p>
            If you have a question about this page or want an email you sent
            deleted, see{" "}
            <Link
              href="/contact"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Contact
            </Link>{" "}
            or email{" "}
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
