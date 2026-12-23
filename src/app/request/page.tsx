import type { Metadata } from "next";
import { Suspense } from "react";
import InfoPageHeader from "@/components/info-page-header";
import { MonitoredEmailBox } from "@/components/message-actions";
import { SITE_NAME } from "@/lib/catalog";
import RequestForm from "./request-form";

export const metadata: Metadata = {
  title: `Request a paper | ${SITE_NAME}`,
  description: `Request a past paper or department to be considered for ${SITE_NAME}.`,
};

export default function RequestPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Request a paper"
        description={`Tell us which past paper or department you are looking for. Requests help guide what gets added once real uploads open.`}
      />

      <div className="flex max-w-3xl flex-col gap-5">
        <MonitoredEmailBox />
        <Suspense
          fallback={
            <div className="border border-rule bg-surface px-4 py-6 text-sm text-ink-muted">
              Loading request form...
            </div>
          }
        >
          <RequestForm />
        </Suspense>
      </div>
    </article>
  );
}
