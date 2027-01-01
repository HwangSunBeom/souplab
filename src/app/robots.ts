import type { MetadataRoute } from "next";
import { resolveSite } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const { url, preview } = resolveSite();
  if (preview) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/library", "/play/local-"] },
    sitemap: new URL("/sitemap.xml", url).href,
  };
}
