import type { MetadataRoute } from "next";

import { casos } from "@/data/casos";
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
    ...casos.map((caso) => ({
      url: `${siteUrl}/casos/${caso.slug}`,
      lastModified: ahora,
      changeFrequency: "monthly" as const,
      priority: 0.9
    })),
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
