import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getPageSlugs, getPublishedPostSlugs, getCountries } from "@/lib/content";

/* Built per request, not at build time. The build host cannot reach the database, so the three
   lookups below all fell back to their empty catch and the deployed sitemap listed no URLs at
   all. Crawlers hit this rarely, so there is nothing to save by caching it. */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [pages, posts, countries] = await Promise.all([
    getPageSlugs().catch(() => []),
    getPublishedPostSlugs().catch(() => []),
    getCountries().catch(() => []),
  ]);
  /* Each destination page's last edit date, so crawlers know which country pages changed. */
  const stamps = await db.country.findMany({ select: { slug: true, updatedAt: true } }).catch(() => []);
  const stamp = new Map(stamps.map((x) => [x.slug, x.updatedAt]));
  return [
    ...pages.map((p) => ({
      url: p.slug === "home" ? `${base}/` : `${base}/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: p.slug === "home" ? 1 : 0.8,
    })),
    // The destination pages are the commercial landing pages ("study in canada from india"),
    // so they get the highest non-home priority.
    ...countries.map((c) => ({
      url: `${base}/destinations/${c.slug}`,
      lastModified: stamp.get(c.slug),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
