import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  // Private HTML pages expose noindex metadata. Crawlers must be able to read it.
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" } };
}
