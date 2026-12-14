import type { MetadataRoute } from "next";
import { getGalleryAlbums, getSitemapEntries } from "@/lib/data";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ works, collections }, albums] = await Promise.all([
    getSitemapEntries(),
    getGalleryAlbums(),
  ]);
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/poems`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${site.url}/collections`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${site.url}/years`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/gallery`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.8 },
    { url: `${site.url}/contacts`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];

  const workRoutes: MetadataRoute.Sitemap = works.map((work) => ({
    url: `${site.url}/poems/${work.slug}`,
    lastModified: work.updatedAt ?? now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((collection) => ({
    url: `${site.url}/collections/${collection.slug}`,
    lastModified: collection.updatedAt ?? now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const galleryRoutes: MetadataRoute.Sitemap = albums.map((album) => ({
    url: `${site.url}/gallery/${album.slug}`,
    lastModified: album.updatedAt ?? now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...collectionRoutes, ...galleryRoutes, ...workRoutes];
}
