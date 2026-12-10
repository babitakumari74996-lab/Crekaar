import type { MetadataRoute } from "next";
import { getCategories, getCollections, getPortfolioProjects } from "@/lib/queries";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl("/");
  const staticPaths = [
    "/", "/shop", "/collections", "/custom-designs", "/custom-designs/room-visualizer", "/interior-services",
    "/portfolio", "/about", "/contact", "/consultation", "/faq", "/shipping-policy",
    "/returns-cancellation-policy", "/privacy-policy", "/terms-and-conditions",
  ];
  let dynamicPaths: string[] = [];
  let projectPaths: string[] = [];
  try {
    const [categories, collections, projects] = await Promise.all([getCategories(), getCollections(), getPortfolioProjects()]);
    dynamicPaths = [...categories.map((c: { slug: string }) => `/shop/${c.slug}`), ...collections.map((c: { slug: string }) => `/collections/${c.slug}`)];
    projectPaths = projects.map((p: { slug: string }) => `/portfolio/${p.slug}`);
  } catch {
    dynamicPaths = [];
  }
  const now = new Date();
  return [...staticPaths, ...dynamicPaths, ...projectPaths].map((path) => ({
    url: siteUrl(path),
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/shop") ? 0.8 : 0.6,
  }));
}
