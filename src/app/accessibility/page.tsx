import type { Metadata } from "next";
import Link from "next/link";
import InfoPageHeader from "@/components/info-page-header";
import { LAST_UPDATED_DATE, SITE_NAME } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `Accessibility | ${SITE_NAME}`,
  description: `Accessibility commitment and features currently implemented in ${SITE_NAME}.`,
};

export default function AccessibilityPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Accessibility"
        description={`Our commitment to making ${SITE_NAME} practical to use across devices, keyboards, and themes. Last updated ${LAST_UPDATED_DATE}.`}
      />

      <div className="flex max-w-3xl flex-col gap-6 text-sm leading-relaxed text-ink-secondary">
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">Commitment</h2>
          <p>
            {SITE_NAME} aims to be straightforward, readable, and usable without
            relying on mouse hover or complex gestures. We only list features
            below that are actually implemented in the current build.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Features currently implemented
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <span className="font-medium text-ink">Skip link:</span> a
              keyboard-accessible &ldquo;Skip to main content&rdquo; link jumps
              past the sticky header directly to the main content area.
            </li>
            <li>
              <span className="font-medium text-ink">Keyboard navigation:</span>{" "}
              all links, navigation menus, theme toggles, search forms, archive
              steps, detail toggles, and save buttons are native links or
              buttons operable with Tab, Enter, and Space. Pressing{" "}
              <kbd className="rounded-control border border-rule-strong bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
                Esc
              </kbd>{" "}
              closes the mobile Menu or mobile Search bar and returns focus to
              the button that opened it.
            </li>
            <li>
              <span className="font-medium text-ink">Visible focus rings:</span>{" "}
              interactive controls show a clear 2px focus outline when navigated
              by keyboard.
            </li>
            <li>
              <span className="font-medium text-ink">
                Labels and state announcements:
              </span>{" "}
              search inputs have explicit labels, the current page link uses{" "}
              <code className="font-mono text-xs text-ink">aria-current</code>,
              expandable panels use{" "}
              <code className="font-mono text-xs text-ink">aria-expanded</code>,
              save buttons use{" "}
              <code className="font-mono text-xs text-ink">aria-pressed</code>,
              and search match counts and copy-link updates use live regions.
            </li>
            <li>
              <span className="font-medium text-ink">
                Light and dark mode contrast:
              </span>{" "}
              both themes use separate high-contrast foreground, muted text,
              border, and highlight tokens in CSS, and the theme toggle is
              available in the header on every page.
            </li>
            <li>
              <span className="font-medium text-ink">
                Responsive layout and touch targets:
              </span>{" "}
              pages reflow across phone, tablet, laptop, and desktop widths
              without horizontal overflow and support standard browser zoom.
              Mobile navigation and action buttons use at least 44px minimum
              height, and no controls require hovering.
            </li>
            <li>
              <span className="font-medium text-ink">Reduced motion:</span> a{" "}
              <code className="font-mono text-xs text-ink">
                prefers-reduced-motion: reduce
              </code>{" "}
              stylesheet rule disables non-essential animations and transitions
              when requested by your operating system.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Known limitations
          </h2>
          <p>
            The site has not yet been formally audited with external screen
            reader software across every platform (such as NVDA, VoiceOver, or
            TalkBack). Real PDF papers are not attached yet; when they launch,
            scanned documents may have PDF accessibility limitations depending
            on the original source.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-ink">
            Report an accessibility problem
          </h2>
          <p>
            If something is hard to read, reach by keyboard, or use with
            assistive technology, use the{" "}
            <Link
              href="/report"
              className="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
            >
              Report a problem
            </Link>{" "}
            page, choose <span className="font-medium text-ink">Accessibility</span>,
            and tell us the page, device, and problem. You can open the message
            in Gmail, in a mail app, or copy it.
          </p>
        </section>
      </div>
    </article>
  );
}
