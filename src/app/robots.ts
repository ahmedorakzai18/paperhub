import type { MetadataRoute } from "next";
import { LIVE_URL } from "@/lib/catalog";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/search", "/offline"],
    },
    sitemap: `${LIVE_URL}/sitemap.xml`,
  };
}
