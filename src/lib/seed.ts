import { db } from "@/db";
import { collections, works } from "@/db/schema";
import { sql } from "drizzle-orm";
import { seedCollections, seedWorks } from "./seed-data";

let seedPromise: Promise<void> | null = null;

/**
 * Idempotent demo-content bootstrap. Runs once per process, on first page hit,
 * so a freshly created database is never empty.
 */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error("[seed] failed", error);
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const rows = await db.select({ count: sql<number>`count(*)::int` }).from(works);
  if ((rows[0]?.count ?? 0) > 0) return;

  await db
    .insert(collections)
    .values(
      seedCollections.map((collection) => ({
        slug: collection.slug,
        title: collection.title,
        kind: collection.kind,
        subtitle: collection.subtitle,
        description: collection.description,
        year: collection.year,
        accent: collection.accent,
        sortOrder: collection.sortOrder,
        status: "published",
      })),
    )
    .onConflictDoNothing();

  const stored = await db
    .select({ id: collections.id, slug: collections.slug })
    .from(collections);
  const collectionIds = new Map(stored.map((row) => [row.slug, row.id]));

  await db
    .insert(works)
    .values(
      seedWorks.map((work, index) => ({
        slug: work.slug,
        title: work.title,
        kind: work.kind,
        body: work.body,
        annotation: work.annotation ?? null,
        epigraph: work.epigraph ?? null,
        dedication: work.dedication ?? null,
        year: work.year,
        writtenOn: work.writtenOn ?? null,
        collectionId: collectionIds.get(work.collection) ?? null,
        tags: work.tags,
        publishedIn: work.publishedIn ?? null,
        status: "published",
        featured: work.featured ?? false,
        sortOrder: work.sortOrder ?? index * 10,
      })),
    )
    .onConflictDoNothing();
}
