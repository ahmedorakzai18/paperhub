"use client";

import { useState, type MouseEvent } from "react";
import {
  CONTACT_EMAIL,
  gmailComposeHref,
  mailtoHref,
} from "@/lib/catalog";

async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyEmailButton({
  className = "",
}: {
  className?: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function handleCopy() {
    const ok = await copyText(CONTACT_EMAIL);
    setStatus(ok ? "copied" : "failed");
    window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-control border border-rule-strong bg-background px-3.5 py-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle ${className}`}
      >
        {status === "copied" ? "Email copied" : "Copy email"}
      </button>
      <span
        role="status"
        aria-live="polite"
        className="text-xs font-medium text-ink-secondary"
      >
        {status === "copied"
          ? `Copied ${CONTACT_EMAIL}.`
          : status === "failed"
            ? "Could not copy automatically. Select the email manually."
            : ""}
      </span>
    </span>
  );
}

export function MonitoredEmailBox() {
  return (
    <div className="flex flex-col gap-3 border border-rule bg-surface px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Monitored email
        </span>
        <span className="font-mono text-sm font-semibold break-all text-ink">
          {CONTACT_EMAIL}
        </span>
      </div>
      <CopyEmailButton />
    </div>
  );
}

type MessageActionsProps = {
  subject: string;
  body: string;
  onBeforeAction?: () => boolean;
  helperText?: string;
  showPreview?: boolean;
};

export function MessageActions({
  subject,
  body,
  onBeforeAction,
  helperText = "No backend form yet. These buttons open Gmail in a new tab, open your mail app, or copy the message so you can send it yourself.",
  showPreview = false,
}: MessageActionsProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  const gmailUrl = gmailComposeHref(subject, body);
  const mailtoUrl = mailtoHref(subject, body);
  const clipboardText = `To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`;

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>) {
    if (onBeforeAction && !onBeforeAction()) {
      event.preventDefault();
    }
  }

  async function handleCopyMessage() {
    if (onBeforeAction && !onBeforeAction()) {
      return;
    }
    const ok = await copyText(clipboardText);
    setCopyStatus(ok ? "copied" : "failed");
    window.setTimeout(() => setCopyStatus("idle"), 3000);
  }

  return (
    <div className="flex flex-col gap-3 border-t border-rule pt-4">
      <p className="text-xs leading-relaxed text-ink-muted">{helperText}</p>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={gmailUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleLinkClick}
          className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-4 py-2 text-sm font-semibold whitespace-nowrap text-highlight-ink transition-colors hover:bg-highlight-hover"
        >
          Open in Gmail
          <span className="sr-only"> (opens in a new tab)</span>
        </a>

        <a
          href={mailtoUrl}
          onClick={handleLinkClick}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
        >
          Open in mail app
        </a>

        <button
          type="button"
          onClick={handleCopyMessage}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
        >
          {copyStatus === "copied" ? "Message copied" : "Copy message"}
        </button>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="min-h-4 text-xs font-medium text-ink-secondary"
      >
        {copyStatus === "copied"
          ? `Message copied to clipboard. Paste it into your email app and send it to ${CONTACT_EMAIL}.`
          : copyStatus === "failed"
            ? "Could not copy automatically. Use Open in Gmail or copy the message preview below."
            : ""}
      </p>

      {showPreview && (
        <details className="border border-rule bg-surface px-3.5 py-2.5 text-xs">
          <summary className="cursor-pointer py-1.5 font-medium text-ink">
            Preview prepared email
          </summary>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words border-t border-rule pt-2 font-mono text-xs leading-relaxed text-ink-secondary">
            {clipboardText}
          </pre>
        </details>
      )}
    </div>
  );
}
