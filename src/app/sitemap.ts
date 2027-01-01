import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { resolveSite } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { url, preview } = resolveSite();
  if (preview) return [];
  const puzzles = await catalog.list();
  return ["/", "/about", "/submit", "/privacy", "/terms", ...puzzles.map((p) => "/play/" + p.id)].map(
    (path) => ({ url: new URL(path, url).href }),
  );
}
