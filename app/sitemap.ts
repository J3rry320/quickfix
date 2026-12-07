import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/seo";
import { LOCALITIES_CATALOG } from "@/config/catalogue-data";
import {
  getDbBrands,
  getDbServices,
  getAllDbModels,
} from "@/lib/db/catalogue";
import { getStaticBlogEntries } from "@/lib/db/blogs";

const STATIC_LAST_MODIFIED = new Date("2026-12-01T00:00:00.000Z");

function toAbsoluteUrl(siteUrl: string, pathOrUrl?: string): string | undefined {
  if (!pathOrUrl || !pathOrUrl.trim()) return undefined;
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function buildLanguageAlternates(siteUrl: string, routePath: string) {
  return {
    languages: {
      en: `${siteUrl}/en${routePath}`,
      hi: `${siteUrl}/hi${routePath}`,
      mr: `${siteUrl}/mr${routePath}`,
      "x-default": `${siteUrl}/en${routePath}`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("sitemap", "brands", "services", "models", "blogs");

  const siteUrl = siteConfig.url.replace(/\/$/, "");
  const locales = siteConfig.supportedLocales;

  // Static Hub and Core Pages
  const staticRoutes = [
    { path: "", changeFrequency: "daily" as const, priority: 1.0 },
    { path: "/services", changeFrequency: "daily" as const, priority: 0.95 },
    { path: "/brands", changeFrequency: "daily" as const, priority: 0.95 },
    { path: "/locations", changeFrequency: "daily" as const, priority: 0.9 },
    { path: "/estimate", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/diagnostics", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/faq", changeFrequency: "weekly" as const, priority: 0.85 },
    { path: "/book-repair", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/blogs", changeFrequency: "daily" as const, priority: 0.9 },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly" as const, priority: 0.85 },
    { path: "/reviews", changeFrequency: "daily" as const, priority: 0.9 },
    { path: "/track", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
  ];

  // Dynamic MongoDB Collections
  const [brands, services, models, blogEntries] = await Promise.all([
    getDbBrands(),
    getDbServices(),
    getAllDbModels(),
    getStaticBlogEntries(),
  ]);

  const localizedMultiRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
    lastModified: Date;
    images?: string[];
  }> = [
    ...staticRoutes.map((r) => ({
      ...r,
      lastModified: STATIC_LAST_MODIFIED,
    })),
    ...services.map((srv) => {
      const img = toAbsoluteUrl(siteUrl, srv.image);
      return {
        path: `/services/${srv.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.85,
        lastModified: srv.updatedAt ? new Date(srv.updatedAt) : STATIC_LAST_MODIFIED,
        ...(img ? { images: [img] } : {}),
      };
    }),
    ...brands.map((brand) => {
      const img = toAbsoluteUrl(siteUrl, brand.logoUrl);
      return {
        path: `/brands/${brand.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.85,
        lastModified: brand.updatedAt ? new Date(brand.updatedAt) : STATIC_LAST_MODIFIED,
        ...(img ? { images: [img] } : {}),
      };
    }),
    ...models
      .filter((m) => m.brand && typeof m.brand === "object" && (m.brand as { slug?: string }).slug)
      .map((m) => {
        const img = toAbsoluteUrl(siteUrl, m.imageUrl);
        return {
          path: `/brands/${(m.brand as { slug: string }).slug}/${m.slug}`,
          changeFrequency: "weekly" as const,
          priority: 0.8,
          lastModified: m.updatedAt ? new Date(m.updatedAt) : STATIC_LAST_MODIFIED,
          ...(img ? { images: [img] } : {}),
        };
      }),
    ...LOCALITIES_CATALOG.map((loc) => ({
      path: `/locations/${loc.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.75,
      lastModified: STATIC_LAST_MODIFIED,
    })),
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [];

  for (const route of localizedMultiRoutes) {
    for (const locale of locales) {
      sitemapEntries.push({
        url: `${siteUrl}/${locale}${route.path}`,
        lastModified: route.lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: buildLanguageAlternates(siteUrl, route.path),
        ...(route.images ? { images: route.images } : {}),
      });
    }
  }

  // Blog posts are single-language documents: emit only under their actual post.language
  // to prevent duplicate-content canonical conflicts across /en, /hi, /mr.
  for (const post of blogEntries) {
    const img = toAbsoluteUrl(siteUrl, post.coverImage);
    const lastMod = post.updatedAt
      ? new Date(post.updatedAt)
      : post.publishedAt
        ? new Date(post.publishedAt)
        : STATIC_LAST_MODIFIED;

    sitemapEntries.push({
      url: `${siteUrl}/${post.language}/blogs/${post.slug}`,
      lastModified: lastMod,
      changeFrequency: "weekly",
      priority: 0.8,
      ...(img ? { images: [img] } : {}),
    });
  }

  return sitemapEntries;
}
