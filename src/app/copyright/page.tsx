import type { Metadata } from "next";
import InfoPageHeader from "@/components/info-page-header";
import {
  MessageActions,
  MonitoredEmailBox,
} from "@/components/message-actions";
import {
  CONTACT_EMAIL,
  LAST_UPDATED_DATE,
  SITE_NAME,
} from "@/lib/catalog";

const TAKEDOWN_TEMPLATE_BODY = [
  "Copyright / Takedown notice for Purana Parcha",
  "",
  "Your name:",
  "Reply email:",
  "Relationship to the material (author, instructor, institution, etc.):",
  "Exact URL or title:",
  "Department / course / exam type / year:",
  "",
  "Reason for removal request:",
].join("\n");

export const metadata: Metadata = {
  title: `Copyright & Takedown | ${SITE_NAME}`,
  description: `Ownership, contributor declaration, and takedown notice process for ${SITE_NAME}.`,
};

export default function CopyrightPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Copyright / Takedown"
        description={`How ${SITE_NAME} handles rights, contributor permission, and removal requests. Last updated ${LAST_UPDATED_DATE}.`}
      />

      <div className="border border-rule bg-highlight-soft px-4 py-3 text-sm leading-relaxed text-ink">
        <span className="font-semibold">Launch rule:</span> real exam papers and
        public contributions will not launch until this takedown process is active
        and monitored at{" "}
        <span className="font-mono text-xs font-semibold">{CONTACT_EMAIL}</span>
        . Right now, the archive holds sample placeholder listings only.
      </div>

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Ownership</h2>
          <p>
            {SITE_NAME} does not claim ownership over university exam papers,
            course outlines, or third-party academic material. Any original
            rights remain with their respective owners (such as instructors,
            institutions, or authors).
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Contributor permission declaration
          </h2>
          <p>
            When real contributions open, contributors will be required to
            declare that they have the right or permission to share the material
            and that it is not a confidential live exam, answer key shared
            without permission, or file containing private personal data (such
            as student names, roll numbers, or signatures).
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            How to submit a takedown notice
          </h2>
          <p>
            If you believe a listing or file infringes your rights or was shared
            without permission, send a notice to{" "}
            <span className="font-mono text-xs font-semibold text-ink">
              {CONTACT_EMAIL}
            </span>{" "}
            with the subject{" "}
            <span className="font-mono text-xs text-ink">[Takedown]</span> using
            the options below.
          </p>
          <p>Please include:</p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Your name and a working email address for follow-up.</li>
            <li>
              The exact URL, title, department, course, exam type, and year of
              the material.
            </li>
            <li>
              Your relationship to the material (for example, author, course
              instructor, or university representative).
            </li>
            <li>
              A short explanation of why you believe the material should be
              removed.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Removal, review, and restore process
          </h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <span className="font-medium text-ink">Temporary removal:</span>{" "}
              upon receiving a clear notice, we will hide or remove the
              identified listing temporarily while checking it.
            </li>
            <li>
              <span className="font-medium text-ink">Review:</span> we review
              the complaint details and, if the item came from a contributor,
              contact the contributor when appropriate.
            </li>
            <li>
              <span className="font-medium text-ink">
                Restore / counter-notice:
              </span>{" "}
              if a contributor believes an item was removed by mistake or that
              they hold permission to share it, they may reply to{" "}
              <span className="font-mono text-xs font-semibold text-ink">
                {CONTACT_EMAIL}
              </span>{" "}
              with evidence or an explanation so the decision can be reviewed
              before deciding whether to restore the listing.
            </li>
          </ol>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Repeat-infringer restriction
          </h2>
          <p>
            Once submissions and accounts exist, contributors who repeatedly
            submit unauthorized, confidential, or infringing material may have
            their submission privileges permanently restricted.
          </p>
        </section>

        <section className="flex flex-col gap-4 border border-rule bg-surface p-4 sm:p-5">
          <h2 className="text-base font-semibold text-ink">
            Send a takedown notice
          </h2>
          <MonitoredEmailBox />
          <MessageActions
            subject="[Takedown] Removal request"
            body={TAKEDOWN_TEMPLATE_BODY}
            showPreview
          />
        </section>
      </div>
    </article>
  );
}
