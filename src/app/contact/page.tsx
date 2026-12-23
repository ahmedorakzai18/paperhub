import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import {
  MessageActions,
  MonitoredEmailBox,
} from "@/components/message-actions";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Contact | ${SITE_NAME}`,
  description: `Choose the right contact category for ${SITE_NAME}: feedback, problem reports, paper requests, contributions, copyright takedowns, accessibility help, or security reports.`,
};

const CONTACT_DOORS = [
  {
    title: "Feedback",
    href: "/feedback",
    buttonLabel: "Open Feedback",
    description:
      "Share what feels helpful, confusing, or missing in the site layout, navigation, search, or mobile view.",
    include:
      "Include the page or area you were using and a short note about what worked or could be clearer.",
  },
  {
    title: "Report a problem",
    href: "/report",
    buttonLabel: "Open Report form",
    description:
      "Tell us about wrong paper details, broken links, duplicate listings, copyright concerns, or other bugs.",
    include:
      "Include the problem type, the page or paper URL, what went wrong, and your device or browser if helpful.",
  },
  {
    title: "Request a paper",
    href: "/request",
    buttonLabel: "Open Request form",
    description:
      "Ask for a specific past paper or department to be considered once real uploads open.",
    include:
      "Include the institute, department, course or subject, semester, exam type, and year.",
  },
  {
    title: "Contribute a paper",
    href: "/contribute",
    buttonLabel: "View Contribute",
    description:
      "Read how future paper submissions will work and check the sharing rules. There is no upload form yet.",
    include:
      "Include the department, course, semester, exam type, and year before sharing any permitted material.",
  },
  {
    title: "Copyright / Takedown",
    href: "/copyright",
    buttonLabel: "View Copyright",
    description:
      "Ask for material to be reviewed or removed if you own the rights or believe it was shared without permission.",
    include:
      "Include the exact listing URL or title, your relationship to the material, why it should be removed, and a reply email.",
  },
  {
    title: "Accessibility help",
    href: "/report",
    buttonLabel: "Report accessibility issue",
    description:
      "Let us know if any part of the site is hard to read, zoom, navigate by keyboard, or use with assistive technology.",
    include:
      "Choose Accessibility as the problem type and include the page URL, device, browser, and assistive tool if used.",
    extraLink: { href: "/accessibility", label: "Accessibility page" },
  },
  {
    title: "Security report",
    href: "#security-report",
    buttonLabel: "Go to Security report",
    description:
      "Report a security bug or vulnerability responsibly so it can be investigated and fixed.",
    include:
      "Include the page URL, steps to reproduce, and potential impact. Do not access other users' data.",
  },
];

const SECURITY_TEMPLATE_BODY = [
  "Security report for Purana Parcha",
  "",
  "Page / affected URL:",
  "Steps to reproduce:",
  "Potential impact:",
  "Reply email (optional):",
  "",
  "Note: I did not access, modify, or delete other users' data.",
].join("\n");

export default function ContactPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Contact"
        description={`Pick the category that matches your message to ${SITE_NAME}. Each link opens a dedicated page or template.`}
      />

      <div className="flex max-w-3xl flex-col gap-4">
        <p className="border border-rule bg-surface px-4 py-3 text-sm leading-relaxed text-ink-secondary">
          <span className="font-semibold text-ink">Common questions first:</span>{" "}
          check{" "}
          <Link
            href="/help"
            className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
          >
            Help / FAQ
          </Link>{" "}
          for quick answers about sample listings, saved items, browsing, and
          contributions.
        </p>

        <MonitoredEmailBox />

        <p className="text-xs leading-relaxed text-ink-muted">
          {SITE_NAME} is student-run. Replies are not instant, and there is no
          guaranteed response time yet. Do not send passwords, ID numbers, or
          private personal documents to {CONTACT_EMAIL}.
        </p>
      </div>

      <section aria-labelledby="contact-categories-heading" className="flex flex-col gap-3">
        <h2
          id="contact-categories-heading"
          className="text-base font-semibold text-ink"
        >
          Contact categories
        </h2>

        <ul className="divide-y divide-rule border border-rule bg-surface">
          {CONTACT_DOORS.map((door) => (
            <li
              key={door.title}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-5"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="text-base font-semibold text-ink">
                  {door.title}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
                  {door.description}
                </p>
                <p className="max-w-2xl text-xs leading-relaxed text-ink-muted">
                  <span className="font-medium text-ink-secondary">
                    What to include:
                  </span>{" "}
                  {door.include}
                </p>
                {door.extraLink && (
                  <p className="pt-0.5 text-xs">
                    <Link
                      href={door.extraLink.href}
                      className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
                    >
                      {door.extraLink.label}
                    </Link>
                  </p>
                )}
              </div>

              <Link
                href={door.href}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-rule-strong bg-background px-4 py-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle sm:min-h-10"
              >
                {door.buttonLabel}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="security-report"
        className="flex max-w-3xl flex-col gap-3 border border-rule bg-surface p-4 sm:p-5"
      >
        <h2 className="text-base font-semibold text-ink">Security report</h2>
        <p className="text-sm leading-relaxed text-ink-secondary">
          If you find a security issue on {SITE_NAME}, email{" "}
          <span className="font-mono text-xs font-semibold text-ink">
            {CONTACT_EMAIL}
          </span>{" "}
          with the subject{" "}
          <span className="font-mono text-xs text-ink">[Security]</span>.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-secondary">
          <li>Include the affected page URL.</li>
          <li>Include clear steps to reproduce the issue.</li>
          <li>Explain the potential impact.</li>
          <li>
            Do not access, download, modify, or delete other users&apos; data.
          </li>
        </ul>
        <p className="text-xs text-ink-muted">
          Machine-readable contact file:{" "}
          <a
            href="/.well-known/security.txt"
            className="font-mono text-ink-secondary underline decoration-rule-strong underline-offset-2 hover:text-ink"
          >
            /.well-known/security.txt
          </a>
        </p>

        <MessageActions
          subject="[Security] Vulnerability report"
          body={SECURITY_TEMPLATE_BODY}
          showPreview
        />
      </section>
    </article>
  );
}
