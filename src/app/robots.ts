import { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.bloodjunction.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/bloodbank-panel", "/profile", "/login/resetPassword"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
