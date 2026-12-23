import type { MetadataRoute } from "next";
import { api } from "./lib/api";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/events`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/activity`,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  const events = await api.events().catch(() => []);

  return [
    ...staticPages,
    ...events.map((event) => ({
      url: `${siteUrl}/events/${event.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
