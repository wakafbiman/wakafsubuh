import type { MetadataRoute } from "next";
import { getActivePrograms, getPublishedArticles } from "@/lib/data";
import { SITE_CONFIG } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/program",
    "/pengingat-subuh",
    "/kabar",
    "/laporan",
    "/hubungi-kami",
    "/kebijakan-privasi",
    "/syarat-ketentuan",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  const [programs, articles] = await Promise.all([
    getActivePrograms(),
    getPublishedArticles(50),
  ]);

  const programRoutes: MetadataRoute.Sitemap = programs.map((p) => ({
    url: `${baseUrl}/program/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${baseUrl}/kabar/${a.slug}`,
    lastModified: a.published_at ? new Date(a.published_at) : new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...programRoutes, ...articleRoutes];
}
