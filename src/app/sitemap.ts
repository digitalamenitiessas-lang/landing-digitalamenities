import type { MetadataRoute } from "next";

import { herramientas } from "@/data/herramientas";
import { siteUrl } from "@/data/site-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  return [
    {
      url: siteUrl,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 1
    },
    {
      url: `${siteUrl}/herramientas`,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.8
    },
    ...herramientas.map((h) => ({
      url: `${siteUrl}/herramientas/${h.slug}`,
      lastModified: ahora,
      changeFrequency: "monthly" as const,
      priority: 0.7
    }))
  ];
}
