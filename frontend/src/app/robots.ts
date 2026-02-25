import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://archfolio.net";

/**
 * robots.txt for crawlers (Google, Bing, AdSense).
 * Allows all public pages; disallows dashboard/auth; points to sitemap.
 * @see https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/auth/", "/api/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
