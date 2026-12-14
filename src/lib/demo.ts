import { db } from "@/db";
import { collections, works } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { seedCollections, seedWorks } from "./seed-data";

export const DEMO_WORK_SLUGS = seedWorks.map((work) => work.slug);
export const DEMO_COLLECTION_SLUGS = seedCollections.map((collection) => collection.slug);

/** Removes the sample poems and sample collections, keeping author-made texts. */
export async function deleteDemoContent(): Promise<{ works: number; collections: number }> {
  const deletedWorks = await db
    .delete(works)
    .where(inArray(works.slug, DEMO_WORK_SLUGS))
    .returning({ id: works.id });

  const deletedCollections = await db
    .delete(collections)
    .where(inArray(collections.slug, DEMO_COLLECTION_SLUGS))
    .returning({ id: collections.id });

  return { works: deletedWorks.length, collections: deletedCollections.length };
}

/** Hides sample poems from visitors without deleting them. */
export async function hideDemoContent(): Promise<number> {
  const updated = await db
    .update(works)
    .set({ status: "draft", featured: false, updatedAt: new Date() })
    .where(inArray(works.slug, DEMO_WORK_SLUGS))
    .returning({ id: works.id });
  return updated.length;
}
