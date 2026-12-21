import type { MetadataRoute } from "next";
import { getArtigos } from "@/lib/artigos";
import { LEGAL_UPDATED_AT, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const artigos = getArtigos();
  const latest = artigos.reduce((max, a) => (a.date > max ? a.date : max), "2026-12-20");
  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/artigos`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/sobre`, lastModified: "2026-12-20", changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/privacidade`, lastModified: LEGAL_UPDATED_AT, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/termos`, lastModified: LEGAL_UPDATED_AT, changeFrequency: "yearly", priority: 0.3 },
    ...artigos.map((a) => ({
      url: `${SITE_URL}/artigos/${a.slug}`,
      lastModified: a.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
