import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/sarr", "/api/admin"] }],
    sitemap: "https://saer-digital.vercel.app/sitemap.xml",
  };
}
