import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base =
    process.env.NEXTAUTH_URL?.replace(/\/$/, "") ??
    "https://app.wusulhub.online";
  return {
    rules: { userAgent: "*", disallow: "/" },
    sitemap: `${base}/sitemap.xml`,
  };
}
