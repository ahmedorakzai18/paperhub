import type { Metadata } from "next";
import InfoPageHeader from "@/components/info-page-header";
import { SITE_NAME } from "@/lib/catalog";
import SavedList from "./saved-list";

export const metadata: Metadata = {
  title: `Saved on this device | ${SITE_NAME}`,
  description: `Sample listings saved locally in this browser on ${SITE_NAME}.`,
};

export default function SavedPage() {
  return (
    <div className="flex flex-col gap-5">
      <InfoPageHeader
        title="Saved on this device"
        description="Listings you save are stored only in this browser's local storage. No account is required, and clearing browser site data removes them."
      />

      <SavedList />
    </div>
  );
}
