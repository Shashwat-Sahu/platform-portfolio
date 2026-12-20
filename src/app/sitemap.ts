import type { MetadataRoute } from "next";
import { CASE_STUDIES, ENGINEERING_NOTES } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/notes`, lastModified: new Date(), priority: 0.8 },
    ...CASE_STUDIES.map((cs) => ({
      url: `${baseUrl}/work/${cs.slug}`,
      lastModified: new Date(),
      priority: 0.9,
    })),
    ...ENGINEERING_NOTES.map((n) => ({
      url: `${baseUrl}/notes/${n.slug}`,
      lastModified: new Date(),
      priority: 0.7,
    })),
  ];
}
