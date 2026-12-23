import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/catalog";
import NotFoundClient from "./not-found-client";

export const metadata: Metadata = {
  title: `Page not found (404) | ${SITE_NAME}`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundClient />;
}
