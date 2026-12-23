import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/catalog";
import OfflineClient from "./offline-client";

export const metadata: Metadata = {
  title: `Offline | ${SITE_NAME}`,
  description: `You are currently offline. Saved listings on ${SITE_NAME} remain available on this device.`,
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineClient />;
}
