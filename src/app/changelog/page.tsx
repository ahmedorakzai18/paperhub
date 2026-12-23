import type { Metadata } from "next";
import InfoPageHeader from "@/components/info-page-header";
import { LAST_UPDATED_DATE, SITE_NAME } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Changelog | ${SITE_NAME}`,
  description: `Recent updates and changes to ${SITE_NAME}.`,
};

const CHANGELOG_ENTRIES = [
  {
    date: LAST_UPDATED_DATE,
    title: "Batch A frontend shell, info pages, and local saved list",
    items: [
      "Added shared sticky header with working archive search, theme toggle on every page, and labelled Menu button on mobile/tablet.",
      "Added shared footer with Explore, Contribute, Help, and Trust links plus independence notice.",
      "Added About, Contact, Privacy, Terms, Accessibility, Copyright/Takedown, Help/FAQ, Saved, Contribute, and Changelog pages.",
      "Added local Save/Remove buttons on sample listings stored in browser local storage.",
      "Updated archive search to match both sample listings and department names, with destination-labelled Back navigation and real URL links.",
    ],
  },
  {
    date: "23 December 2026",
    title: "Purana Parcha rename and department archive redesign",
    items: [
      "Renamed the project from PaperHub to Purana Parcha with updated tagline and live URL (puranaparcha.vercel.app).",
      "Redesigned the archive as a department-by-department browser with 13 alphabetical IMSciences departments.",
      "Added step-by-step Department -> Exam type -> Year browsing (latest year first) with 12 clearly labelled Software Engineering Semester III sample listings.",
      "Added light and dark mode theme toggle with local storage persistence.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Changelog"
        description={`A public record of important website changes and updates to ${SITE_NAME}, newest first.`}
      />

      <div className="flex max-w-3xl flex-col divide-y divide-rule border-y border-rule">
        {CHANGELOG_ENTRIES.map((entry) => (
          <section key={entry.title} className="flex flex-col gap-2 py-5">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h2 className="text-base font-semibold text-ink">
                {entry.title}
              </h2>
              <time className="shrink-0 font-mono text-xs text-ink-muted">
                {entry.date}
              </time>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-secondary">
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
