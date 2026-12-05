import type { MetadataRoute } from "next";
import { LEGAL_LINKS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...LEGAL_LINKS.map(([href]) => ({ url: `${SITE_URL}${href}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
