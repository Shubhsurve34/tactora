import type { MetadataRoute } from "next";
import { LEGAL_LINKS, SITE_URL } from "@/lib/site";
import { SPORT_IDS } from "@/lib/sports";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/board`, changeFrequency: "weekly", priority: 0.9 },
    ...SPORT_IDS.map((id) => ({ url: `${SITE_URL}/tactics-board/${id}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...LEGAL_LINKS.map(([href]) => ({ url: `${SITE_URL}${href}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
