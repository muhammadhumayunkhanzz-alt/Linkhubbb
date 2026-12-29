import type { MetadataRoute } from "next";
import { absoluteUrl, profilePath } from "@/lib/site";
import { listSitemapProfiles } from "@/lib/users";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/pricing"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: absoluteUrl("/refund-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const profiles = await listSitemapProfiles();
    return [
      ...staticPages,
      ...profiles.map((profile) => ({
        url: absoluteUrl(profilePath(profile.username)),
        lastModified: new Date(profile.updatedAt),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error("[linkhub:sitemap]", error);
    return staticPages;
  }
}
