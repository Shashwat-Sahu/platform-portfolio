import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/work/", "/notes/", "/llms.txt", "/api/profile.json"],
      },
    ],
    sitemap: "/sitemap.xml",
  };
}
