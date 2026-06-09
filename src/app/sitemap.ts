import { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.bloodjunction.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    { url: "/", priority: 1.0, changeFrequency: "daily" as const },
    { url: "/find-blood", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/blood-bank", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/donate-blood", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/request-blood", priority: 0.9, changeFrequency: "daily" as const },
    { url: "/event", priority: 0.7, changeFrequency: "daily" as const },
    { url: "/news", priority: 0.6, changeFrequency: "weekly" as const },
    { url: "/blogs", priority: 0.6, changeFrequency: "weekly" as const },
    { url: "/about", priority: 0.5, changeFrequency: "monthly" as const },
    { url: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
    { url: "/add-bloodbank", priority: 0.6, changeFrequency: "monthly" as const },
    { url: "/login", priority: 0.4, changeFrequency: "monthly" as const },
    { url: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/term-of-service", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return staticRoutes.map((route) => ({
    url: `${siteUrl}${route.url}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
