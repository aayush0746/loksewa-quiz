import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/quiz/",
        disallow: ["/quiz/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: "https://www.saloniyadav.com.np",
  };
}
