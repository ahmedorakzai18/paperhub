/**
 * Vendor-neutral analytics wrapper.
 * Logs structured, PII-free events to the console in development.
 * No-op in production unless NEXT_PUBLIC_ANALYTICS_ENABLED === "true".
 */

export type AnalyticsEventName =
  | "guided_step"
  | "search_submit"
  | "search_zero"
  | "facet_change"
  | "paper_view"
  | "save_toggle"
  | "share_click"
  | "report_click"
  | "request_click"
  | "contribute_click"
  | "error_view"
  | "theme_toggle"
  | "menu_toggle";

export type AnalyticsPayload = Record<
  string,
  string | number | boolean | null | undefined
>;

const ALLOWED_PROD =
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";

const IS_DEV =
  typeof process !== "undefined" && process.env.NODE_ENV !== "production";

export function track(
  event: AnalyticsEventName,
  payload: AnalyticsPayload = {},
): void {
  if (typeof window === "undefined") {
    return;
  }
  if (!IS_DEV && !ALLOWED_PROD) {
    return;
  }

  // Never forward email-like or overly long free-form strings.
  const safePayload: AnalyticsPayload = {};
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      if (value.includes("@") || value.length > 80) {
        continue;
      }
    }
    safePayload[key] = value;
  }

  if (IS_DEV) {
    console.debug("[purana-parcha:track]", event, safePayload);
  }
  // Future vendor adapter hook can be wired here when Ahmed chooses a vendor.
}
