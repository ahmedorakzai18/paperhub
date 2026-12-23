import type { Metadata } from "next";
import InfoPageHeader from "@/components/info-page-header";
import { MonitoredEmailBox } from "@/components/message-actions";
import { SITE_NAME } from "@/lib/catalog";
import ReportForm from "./report-form";

export const metadata: Metadata = {
  title: `Report a problem | ${SITE_NAME}`,
  description: `Report a wrong detail, broken link, duplicate, copyright concern, or accessibility issue on ${SITE_NAME}.`,
};

export default function ReportPage() {
  return (
    <article className="flex flex-col gap-6">
      <InfoPageHeader
        title="Report a problem"
        description={`Flag something wrong, broken, duplicated, inaccessible, or concerning on ${SITE_NAME}.`}
      />

      <div className="flex max-w-3xl flex-col gap-5">
        <MonitoredEmailBox />
        <ReportForm />
      </div>
    </article>
  );
}
