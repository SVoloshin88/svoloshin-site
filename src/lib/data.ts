import { db } from "@/db";
import {
  collections,
  galleryAlbums,
  galleryPhotos,
  media,
  messages,
  works,
  type Collection,
  type GalleryAlbum,
  type GalleryPhoto,
  type Work,
} from "@/db/schema";
import { and, asc, desc, eq, ilike, isNotNull, lt, ne, or, sql, type SQL } from "drizzle-orm";
import { ensureSeeded } from "./seed";

export type WorkListItem = Work & {
  collectionTitle: string | null;
  collectionSlug: string | null;
};

export type WorkFilters = {
  search?: string;
  kind?: string;
  year?: number;
  collection?: string;
  tag?: string;
  featured?: boolean;
  includeDrafts?: boolean;
};

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    console.error("[db] query failed", error);
    return fallback;
  }
}

const listColumns = {
  id: works.id,
  slug: works.slug,
  title: works.title,
  kind: works.kind,
  body: works.body,
  annotation: works.annotation,
  epigraph: works.epigraph,
  dedication: works.dedication,
  year: works.year,
  writtenOn: works.writtenOn,
  collectionId: works.collectionId,
  tags: works.tags,
  publishedIn: works.publishedIn,
  status: works.status,
  featured: works.featured,
  sortOrder: works.sortOrder,
  views: works.views,
  seoTitle: works.seoTitle,
  seoDescription: works.seoDescription,
  createdAt: works.createdAt,
  updatedAt: works.updatedAt,
  collectionTitle: collections.title,
  collectionSlug: collections.slug,
};

function buildConditions(filters: WorkFilters): SQL[] {
  const conditions: SQL[] = [];
  if (!filters.includeDrafts) conditions.push(eq(works.status, "published"));
  if (filters.kind) conditions.push(eq(works.kind, filters.kind));
  if (filters.year) conditions.push(eq(works.year, filters.year));
  if (filters.collection) conditions.push(eq(collections.slug, filters.collection));
  if (filters.tag) conditions.push(sql`${works.tags} @> ARRAY[${filters.tag}]::text[]`);
  if (filters.featured) conditions.push(eq(works.featured, true));
  if (filters.search) {
    const term = `%${filters.search.trim()}%`;
    const searchClause = or(
      ilike(works.title, term),
      ilike(works.body, term),
      ilike(works.annotation, term),
      sql`array_to_string(${works.tags}, ' ') ilike ${term}`,
    );
    if (searchClause) conditions.push(searchClause);
  }
  return conditions;
}

export async function getWorks(
  filters: WorkFilters = {},
  options: { limit?: number; offset?: number } = {},
): Promise<WorkListItem[]> {
  await ensureSeeded();
  const conditions = buildConditions(filters);
  return safe(
    db
      .select(listColumns)
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(works.year), asc(works.sortOrder), desc(works.id))
      .limit(options.limit ?? 50)
      .offset(options.offset ?? 0),
    [],
  );
}

export async function countWorks(filters: WorkFilters = {}): Promise<number> {
  await ensureSeeded();
  const conditions = buildConditions(filters);
  const rows = await safe(
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(conditions.length ? and(...conditions) : undefined),
    [{ count: 0 }],
  );
  return rows[0]?.count ?? 0;
}

export async function getWorkBySlug(
  slug: string,
  includeDrafts = false,
): Promise<WorkListItem | null> {
  await ensureSeeded();
  const rows = await safe(
    db
      .select(listColumns)
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(includeDrafts ? eq(works.slug, slug) : and(eq(works.slug, slug), eq(works.status, "published")))
      .limit(1),
    [],
  );
  return rows[0] ?? null;
}

export async function getWorkById(id: number): Promise<WorkListItem | null> {
  await ensureSeeded();
  const rows = await safe(
    db
      .select(listColumns)
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(eq(works.id, id))
      .limit(1),
    [],
  );
  return rows[0] ?? null;
}

export async function getAllWorks(includeDrafts = true): Promise<WorkListItem[]> {
  await ensureSeeded();
  return safe(
    db
      .select(listColumns)
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(includeDrafts ? undefined : eq(works.status, "published"))
      .orderBy(desc(works.updatedAt))
      .limit(500),
    [],
  );
}

export async function getFeaturedWorks(limit = 4): Promise<WorkListItem[]> {
  return getWorks({ featured: true }, { limit });
}

/** Deterministic "poem of the day" so the landing page feels alive but stays cacheable. */
export async function getWorkOfTheDay(): Promise<WorkListItem | null> {
  const featured = await getFeaturedWorks(12);
  const pool = featured.length > 0 ? featured : await getWorks({ kind: "poem" }, { limit: 12 });
  if (pool.length === 0) return null;
  const now = new Date();
  const dayIndex = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86_400_000,
  );
  return pool[dayIndex % pool.length];
}

export async function getCollections(includeDrafts = false): Promise<
  (Collection & { workCount: number })[]
> {
  await ensureSeeded();
  const conditions: SQL[] = [];
  if (!includeDrafts) conditions.push(eq(collections.status, "published"));

  return safe(
    db
      .select({
        id: collections.id,
        slug: collections.slug,
        title: collections.title,
        kind: collections.kind,
        subtitle: collections.subtitle,
        description: collections.description,
        year: collections.year,
        accent: collections.accent,
        status: collections.status,
        sortOrder: collections.sortOrder,
        createdAt: collections.createdAt,
        updatedAt: collections.updatedAt,
        workCount: sql<number>`count(${works.id})::int`,
      })
      .from(collections)
      .leftJoin(
        works,
        and(eq(works.collectionId, collections.id), eq(works.status, "published")),
      )
      .where(conditions.length ? and(...conditions) : undefined)
      .groupBy(collections.id)
      .orderBy(asc(collections.sortOrder), desc(collections.year)),
    [],
  );
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  await ensureSeeded();
  const rows = await safe(
    db.select().from(collections).where(eq(collections.slug, slug)).limit(1),
    [],
  );
  return rows[0] ?? null;
}

export async function getCollectionById(id: number): Promise<Collection | null> {
  const rows = await safe(db.select().from(collections).where(eq(collections.id, id)).limit(1), []);
  return rows[0] ?? null;
}

export async function getYears(): Promise<{ year: number; count: number }[]> {
  await ensureSeeded();
  const rows = await safe(
    db
      .select({ year: works.year, count: sql<number>`count(*)::int` })
      .from(works)
      .where(and(eq(works.status, "published"), isNotNull(works.year)))
      .groupBy(works.year)
      .orderBy(desc(works.year)),
    [] as { year: number | null; count: number }[],
  );
  return rows
    .filter((row): row is { year: number; count: number } => row.year !== null)
    .map((row) => ({ year: row.year, count: row.count }));
}

export async function getTagCounts(limit = 18): Promise<{ tag: string; count: number }[]> {
  await ensureSeeded();
  const result = await safe(
    db.execute(sql`
      select tag, count(*)::int as count
      from ${works}, unnest(${works.tags}) as tag
      where ${works.status} = 'published'
      group by tag
      order by count(*) desc, tag asc
      limit ${limit}
    `),
    null,
  );
  if (!result) return [];
  const rows = result.rows as { tag: string; count: number }[];
  return rows.map((row) => ({ tag: row.tag, count: Number(row.count) }));
}

export async function getSiteStats(): Promise<{
  works: number;
  collections: number;
  years: number[];
}> {
  await ensureSeeded();
  const [worksCount, collectionsCount, years] = await Promise.all([
    countWorks(),
    safe(
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(collections)
        .where(eq(collections.status, "published")),
      [{ count: 0 }],
    ),
    getYears(),
  ]);
  return {
    works: worksCount,
    collections: collectionsCount[0]?.count ?? 0,
    years: years.map((row) => row.year),
  };
}

export async function getAdjacentWorks(work: WorkListItem): Promise<{
  previous: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}> {
  const year = work.year ?? 0;
  const [previousRows, nextRows] = await Promise.all([
    safe(
      db
        .select({ slug: works.slug, title: works.title })
        .from(works)
        .where(
          and(
            eq(works.status, "published"),
            ne(works.id, work.id),
            or(
              lt(works.year, year),
              and(eq(works.year, year), lt(works.id, work.id)),
            ),
          ),
        )
        .orderBy(desc(works.year), desc(works.id))
        .limit(1),
      [],
    ),
    safe(
      db
        .select({ slug: works.slug, title: works.title })
        .from(works)
        .where(
          and(
            eq(works.status, "published"),
            ne(works.id, work.id),
            or(
              sql`${works.year} > ${year}`,
              and(eq(works.year, year), sql`${works.id} > ${work.id}`),
            ),
          ),
        )
        .orderBy(asc(works.year), asc(works.id))
        .limit(1),
      [],
    ),
  ]);
  return { previous: previousRows[0] ?? null, next: nextRows[0] ?? null };
}

export async function getRelatedWorks(work: WorkListItem, limit = 3): Promise<WorkListItem[]> {
  const conditions: SQL[] = [eq(works.status, "published"), ne(works.id, work.id)];
  if (work.collectionId) conditions.push(eq(works.collectionId, work.collectionId));
  const sameCollection = await safe(
    db
      .select(listColumns)
      .from(works)
      .leftJoin(collections, eq(works.collectionId, collections.id))
      .where(and(...conditions))
      .orderBy(desc(works.year), asc(works.sortOrder))
      .limit(limit),
    [],
  );
  if (sameCollection.length >= limit) return sameCollection;
  const fallback = await getWorks({ kind: work.kind }, { limit: limit + 1 });
  const merged = [...sameCollection];
  for (const item of fallback) {
    if (merged.length >= limit) break;
    if (!merged.some((entry) => entry.id === item.id)) merged.push(item);
  }
  return merged;
}

export async function incrementViews(id: number): Promise<void> {
  try {
    await db
      .update(works)
      .set({ views: sql`${works.views} + 1` })
      .where(eq(works.id, id));
  } catch (error) {
    console.error("[db] increment views failed", error);
  }
}

export async function getSitemapEntries(): Promise<{
  works: { slug: string; updatedAt: Date }[];
  collections: { slug: string; updatedAt: Date }[];
}> {
  await ensureSeeded();
  const [workRows, collectionRows] = await Promise.all([
    safe(
      db
        .select({ slug: works.slug, updatedAt: works.updatedAt })
        .from(works)
        .where(eq(works.status, "published"))
        .orderBy(desc(works.updatedAt))
        .limit(2000),
      [],
    ),
    safe(
      db
        .select({ slug: collections.slug, updatedAt: collections.updatedAt })
        .from(collections)
        .where(eq(collections.status, "published"))
        .limit(200),
      [],
    ),
  ]);
  return { works: workRows, collections: collectionRows };
}

export async function getMessages(limit = 50) {
  return safe(
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(limit),
    [],
  );
}

export async function getMessageStats(): Promise<{ total: number; unread: number }> {
  const rows = await safe(
    db
      .select({
        total: sql<number>`count(*)::int`,
        unread: sql<number>`count(*) filter (where ${messages.isRead} = false)::int`,
      })
      .from(messages),
    [{ total: 0, unread: 0 }],
  );
  return rows[0] ?? { total: 0, unread: 0 };
}

/* ------------------------------- Gallery -------------------------------- */

export type AlbumWithCount = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  year: number | null;
  coverMediaId: number | null;
  status: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  photoCount: number;
};

export type PhotoDimensions = { width: number | null; height: number | null };

export type PhotoWithMedia = GalleryPhoto & PhotoDimensions;

export type PhotoWithAlbum = {
  id: number;
  albumId: number;
  mediaId: number;
  caption: string | null;
  sortOrder: number;
  width: number | null;
  height: number | null;
  albumTitle?: string;
  albumSlug?: string;
  albumCoverMediaId?: number | null;
};

export async function getGalleryAlbums(includeDrafts = false): Promise<AlbumWithCount[]> {
  const conditions = includeDrafts ? undefined : eq(galleryAlbums.status, "published");
  return safe(
    db
      .select({
        id: galleryAlbums.id,
        slug: galleryAlbums.slug,
        title: galleryAlbums.title,
        description: galleryAlbums.description,
        year: galleryAlbums.year,
        coverMediaId: galleryAlbums.coverMediaId,
        status: galleryAlbums.status,
        sortOrder: galleryAlbums.sortOrder,
        createdAt: galleryAlbums.createdAt,
        updatedAt: galleryAlbums.updatedAt,
        photoCount: sql<number>`count(${galleryPhotos.id})::int`,
      })
      .from(galleryAlbums)
      .leftJoin(galleryPhotos, eq(galleryPhotos.albumId, galleryAlbums.id))
      .where(conditions)
      .groupBy(galleryAlbums.id)
      .orderBy(asc(galleryAlbums.sortOrder), desc(galleryAlbums.year), desc(galleryAlbums.id)),
    [],
  );
}

export async function getAlbumBySlug(slug: string): Promise<GalleryAlbum | null> {
  const rows = await safe(
    db.select().from(galleryAlbums).where(eq(galleryAlbums.slug, slug)).limit(1),
    [],
  );
  return rows[0] ?? null;
}

export async function getAlbumById(id: number): Promise<GalleryAlbum | null> {
  const rows = await safe(
    db.select().from(galleryAlbums).where(eq(galleryAlbums.id, id)).limit(1),
    [],
  );
  return rows[0] ?? null;
}

export async function getAlbumPhotos(albumId: number): Promise<PhotoWithMedia[]> {
  return safe(
    db
      .select({
        id: galleryPhotos.id,
        albumId: galleryPhotos.albumId,
        mediaId: galleryPhotos.mediaId,
        caption: galleryPhotos.caption,
        sortOrder: galleryPhotos.sortOrder,
        createdAt: galleryPhotos.createdAt,
        width: media.width,
        height: media.height,
      })
      .from(galleryPhotos)
      .leftJoin(media, eq(galleryPhotos.mediaId, media.id))
      .where(eq(galleryPhotos.albumId, albumId))
      .orderBy(asc(galleryPhotos.sortOrder), asc(galleryPhotos.id))
      .limit(300),
    [],
  );
}

export async function getLatestPhotos(limit = 6): Promise<PhotoWithAlbum[]> {
  return safe(
    db
      .select({
        id: galleryPhotos.id,
        albumId: galleryPhotos.albumId,
        mediaId: galleryPhotos.mediaId,
        caption: galleryPhotos.caption,
        sortOrder: galleryPhotos.sortOrder,
        width: media.width,
        height: media.height,
        albumTitle: galleryAlbums.title,
        albumSlug: galleryAlbums.slug,
        albumCoverMediaId: galleryAlbums.coverMediaId,
      })
      .from(galleryPhotos)
      .innerJoin(galleryAlbums, eq(galleryPhotos.albumId, galleryAlbums.id))
      .leftJoin(media, eq(galleryPhotos.mediaId, media.id))
      .where(eq(galleryAlbums.status, "published"))
      .orderBy(desc(galleryPhotos.id))
      .limit(limit),
    [],
  );
}

export async function getGalleryCounts(): Promise<{ albums: number; photos: number }> {
  const rows = await safe(
    db
      .select({
        albums: sql<number>`count(distinct ${galleryAlbums.id})::int`,
        photos: sql<number>`count(${galleryPhotos.id})::int`,
      })
      .from(galleryAlbums)
      .leftJoin(galleryPhotos, eq(galleryPhotos.albumId, galleryAlbums.id)),
    [{ albums: 0, photos: 0 }],
  );
  return rows[0] ?? { albums: 0, photos: 0 };
}
