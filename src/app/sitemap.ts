import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/format";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${siteUrl()}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl()}/resume`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];
}
