import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/business-jsonld";

const BASE = SITE_ORIGIN;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/panel/", "/panel"],
    },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
