import Link from "next/link";
import { INDEPENDENCE_NOTICE, LAST_UPDATED_DATE } from "@/lib/catalog";

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

const FOOTER_GROUPS: Array<{ heading: string; links: FooterLink[] }> = [
  {
    heading: "Explore",
    links: [
      { label: "Papers", href: "/papers" },
      { label: "Departments", href: "/#departments-heading" },
      { label: "Search", href: "/papers#archive-search" },
      { label: "Saved on this device", href: "/saved" },
    ],
  },
  {
    heading: "Contribute",
    links: [
      { label: "Contribute a paper", href: "/contribute" },
      { label: "Guidelines", href: "/contribute#guidelines" },
      {
        label: "Request a paper",
        href: "/request",
      },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Help / FAQ", href: "/help" },
      { label: "Contact", href: "/contact" },
      { label: "Feedback", href: "/feedback" },
      {
        label: "Report a problem",
        href: "/report",
      },
    ],
  },
  {
    heading: "Trust",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Copyright / Takedown", href: "/copyright" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule bg-surface">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          {FOOTER_GROUPS.map((group) => (
            <div key={group.heading} className="flex flex-col gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
                {group.heading}
              </h2>
              <ul className="flex flex-col">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-sm text-ink-secondary transition-colors hover:text-ink hover:underline sm:min-h-8 sm:text-xs"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-sm text-ink-secondary transition-colors hover:text-ink hover:underline sm:min-h-8 sm:text-xs"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-rule pt-4 text-xs leading-relaxed text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{INDEPENDENCE_NOTICE}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 shrink-0">
            <span>Last updated: {LAST_UPDATED_DATE}</span>
            <span aria-hidden="true">&middot;</span>
            <Link
              href="/changelog"
              className="inline-flex min-h-11 items-center font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 transition-colors hover:text-ink hover:decoration-ink sm:min-h-0"
            >
              Changelog
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
