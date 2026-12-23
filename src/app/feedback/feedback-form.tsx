"use client";

import { useRef, useState } from "react";
import { MessageActions } from "@/components/message-actions";

const PAGE_AREAS = [
  "General / Whole site",
  "Home page",
  "Papers / Archive",
  "Search",
  "Saved on this device",
  "Mobile / Tablet view",
  "Light / Dark mode",
  "Contact / Info pages",
  "Other",
];

type Errors = {
  replyEmail?: string;
  message?: string;
};

export default function FeedbackForm() {
  const [name, setName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [area, setArea] = useState(PAGE_AREAS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const replyEmailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  const subject = `[Feedback] ${area}`;
  const body = [
    "Feedback for Purana Parcha",
    "",
    `Page / area: ${area}`,
    `Name: ${name.trim() || "Not provided"}`,
    `Reply email: ${replyEmail.trim() || "Not provided"}`,
    "",
    "Message:",
    message.trim(),
  ].join("\n");

  function validate(): boolean {
    const nextErrors: Errors = {};
    const trimmedEmail = replyEmail.trim();

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.replyEmail = "Enter a valid email address or leave this blank.";
    }
    if (!message.trim()) {
      nextErrors.message = "Please write your feedback message.";
    }

    setErrors(nextErrors);

    if (nextErrors.replyEmail) {
      replyEmailRef.current?.focus();
      return false;
    }
    if (nextErrors.message) {
      messageRef.current?.focus();
      return false;
    }
    return true;
  }

  return (
    <form
      noValidate
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-5 border border-rule bg-surface p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="feedback-name"
            className="text-sm font-medium text-ink"
          >
            Name <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input
            id="feedback-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="feedback-email"
            className="text-sm font-medium text-ink"
          >
            Reply email{" "}
            <span className="font-normal text-ink-muted">(optional)</span>
          </label>
          <input
            ref={replyEmailRef}
            id="feedback-email"
            type="email"
            autoComplete="email"
            value={replyEmail}
            onChange={(event) => {
              setReplyEmail(event.target.value);
              if (errors.replyEmail) {
                setErrors((prev) => ({ ...prev, replyEmail: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.replyEmail)}
            aria-describedby={
              errors.replyEmail ? "feedback-email-error" : undefined
            }
            placeholder="you@example.com"
            className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
          />
          {errors.replyEmail && (
            <p
              id="feedback-email-error"
              role="alert"
              className="text-xs font-medium text-highlight-text"
            >
              {errors.replyEmail}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="feedback-area" className="text-sm font-medium text-ink">
          Page / area
        </label>
        <select
          id="feedback-area"
          value={area}
          onChange={(event) => setArea(event.target.value)}
          className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
        >
          {PAGE_AREAS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="feedback-message"
          className="text-sm font-medium text-ink"
        >
          Message <span className="text-highlight-text">*</span>
        </label>
        <textarea
          ref={messageRef}
          id="feedback-message"
          required
          aria-required="true"
          rows={5}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "feedback-message-error" : "feedback-message-hint"
          }
          placeholder="Tell us what worked well, what was confusing, or what should improve."
          className="min-h-28 rounded-control border border-rule-strong bg-background px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted"
        />
        {errors.message ? (
          <p
            id="feedback-message-error"
            role="alert"
            className="text-xs font-medium text-highlight-text"
          >
            {errors.message}
          </p>
        ) : (
          <p id="feedback-message-hint" className="text-xs text-ink-muted">
            Avoid including passwords, phone numbers, or private ID numbers.
          </p>
        )}
      </div>

      <MessageActions
        subject={subject}
        body={body}
        onBeforeAction={validate}
        showPreview
      />
    </form>
  );
}
