"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { collections, galleryAlbums, galleryPhotos, messages, works } from "@/db/schema";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { parseTags, slugify } from "@/lib/utils";
import {
  defaultSiteContent,
  getSiteContent,
  parseFacts,
  parseBibliography,
  parseSocials,
  saveImage,
  saveImageRecord,
  saveSiteContent,
} from "@/lib/site-content";
import { deleteDemoContent, hideDemoContent } from "@/lib/demo";

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function num(formData: FormData, key: string): number | null {
  const raw = str(formData, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.trunc(value) : null;
}

function formatCalendarDate(raw: string): string | null {
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split("-").map(Number);
    const months = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
    return `${d} ${months[m - 1]} ${y}`;
  }
  return raw;
}

function parseYear(value: string): number | null {
  if (!/^\d{4}$/.test(value)) return null;
  const year = Number(value);
  return year >= 1900 && year <= 2100 ? year : null;
}

function revalidatePublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/poems");
  revalidatePath("/years");
  revalidatePath("/collections");
  if (slug) revalidatePath(`/poems/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
}

async function uniqueWorkSlug(base: string, excludeId?: number): Promise<string> {
  const clean = slugify(base) || `tekst-${Date.now()}`;
  let candidate = clean;
  let counter = 2;
  for (;;) {
    const rows = await db
      .select({ id: works.id })
      .from(works)
      .where(
        excludeId
          ? and(eq(works.slug, candidate), ne(works.id, excludeId))
          : eq(works.slug, candidate),
      )
      .limit(1);
    if (rows.length === 0) return candidate;
    candidate = `${clean}-${counter}`;
    counter += 1;
  }
}

async function uniqueCollectionSlug(base: string, excludeId?: number): Promise<string> {
  const clean = slugify(base) || `sbornik-${Date.now()}`;
  let candidate = clean;
  let counter = 2;
  for (;;) {
    const rows = await db
      .select({ id: collections.id })
      .from(collections)
      .where(
        excludeId
          ? and(eq(collections.slug, candidate), ne(collections.id, excludeId))
          : eq(collections.slug, candidate),
      )
      .limit(1);
    if (rows.length === 0) return candidate;
    candidate = `${clean}-${counter}`;
    counter += 1;
  }
}

export async function loginAction(formData: FormData): Promise<void> {
  const password = str(formData, "password");
  const ok = await createSession(password);
  if (!ok) redirect("/admin/login?error=1");
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

export async function saveWork(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = num(formData, "id");
  const title = str(formData, "title");
  const body = String(formData.get("body") ?? "").trim();
  if (!title || !body) {
    redirect(
      id ? `/admin/works/${id}?error=required` : "/admin/works/new?error=required",
    );
  }

  const kind = str(formData, "kind") || "poem";
  const requestedSlug = str(formData, "slug");
  const slug = await uniqueWorkSlug(requestedSlug || title, id ?? undefined);
  const status = str(formData, "status") === "draft" ? "draft" : "published";

  const payload = {
    title,
    slug,
    kind,
    body,
    annotation: str(formData, "annotation") || null,
    epigraph: str(formData, "epigraph") || null,
    dedication: str(formData, "dedication") || null,
    year: parseYear(str(formData, "year")) ?? (/^\d{4}-/.test(str(formData, "writtenOn")) ? Number(str(formData, "writtenOn").slice(0, 4)) : null),
    writtenOn: str(formData, "writtenOn") || null,
    collectionId: num(formData, "collectionId"),
    tags: parseTags(str(formData, "tags")),
    publishedIn: str(formData, "publishedIn") || null,
    status,
    featured: formData.get("featured") === "on",
    sortOrder: num(formData, "sortOrder") ?? 0,
    seoTitle: str(formData, "seoTitle") || null,
    seoDescription: str(formData, "seoDescription") || null,
    updatedAt: new Date(),
  };

  let savedId = id;
  if (id) {
    await db.update(works).set(payload).where(eq(works.id, id));
  } else {
    const inserted = await db.insert(works).values(payload).returning({ id: works.id });
    savedId = inserted[0]?.id ?? null;
  }

  revalidatePublic(slug);
  redirect(`/admin/works?saved=${savedId ?? ""}`);
}

export async function deleteWork(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/works");
  const rows = await db.delete(works).where(eq(works.id, id)).returning({ slug: works.slug });
  revalidatePublic(rows[0]?.slug);
  redirect("/admin/works?deleted=1");
}

export async function toggleWorkStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/works");
  const rows = await db.select({ status: works.status, slug: works.slug }).from(works).where(eq(works.id, id)).limit(1);
  const current = rows[0];
  if (!current) redirect("/admin/works");
  const nextStatus = current.status === "published" ? "draft" : "published";
  await db
    .update(works)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(eq(works.id, id));
  revalidatePublic(current.slug);
  redirect("/admin/works");
}

export async function toggleWorkFeatured(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/works");
  const rows = await db.select({ featured: works.featured }).from(works).where(eq(works.id, id)).limit(1);
  const current = rows[0];
  if (!current) redirect("/admin/works");
  await db
    .update(works)
    .set({ featured: !current.featured, updatedAt: new Date() })
    .where(eq(works.id, id));
  revalidatePublic();
  redirect("/admin/works");
}

export async function saveCollection(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = num(formData, "id");
  const title = str(formData, "title");
  if (!title) {
    redirect(id ? `/admin/collections/${id}?error=required` : "/admin/collections?error=required");
  }

  const slug = await uniqueCollectionSlug(str(formData, "slug") || title, id ?? undefined);
  const payload = {
    title,
    slug,
    kind: str(formData, "kind") || "book",
    subtitle: str(formData, "subtitle") || null,
    description: str(formData, "description") || null,
    year: parseYear(str(formData, "year")),
    accent: str(formData, "accent") || "clay",
    status: str(formData, "status") === "draft" ? "draft" : "published",
    sortOrder: num(formData, "sortOrder") ?? 0,
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(collections).set(payload).where(eq(collections.id, id));
  } else {
    await db.insert(collections).values(payload);
  }

  revalidatePublic();
  revalidatePath("/admin/collections");
  redirect("/admin/collections?saved=1");
}

export async function deleteCollection(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/collections");
  await db.delete(collections).where(eq(collections.id, id));
  revalidatePublic();
  revalidatePath("/admin/collections");
  redirect("/admin/collections?deleted=1");
}

export async function markMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  const read = str(formData, "read") === "1";
  if (!id) redirect("/admin/messages");
  await db.update(messages).set({ isRead: read }).where(eq(messages.id, id));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}

export async function deleteMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/messages");
  await db.delete(messages).where(eq(messages.id, id));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}

type ParsedEntry = {
  title: string;
  year: number | null;
  tags: string[];
  collection: string;
  body: string;
};

function parseBulkInput(input: string): ParsedEntry[] {
  const blocks = input
    .split(/^\s*###\s+/m)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split("\n");
      const title = (lines.shift() ?? "").replace(/^###\s*/, "").trim();
      let year: number | null = null;
      let tags: string[] = [];
      let collection = "";
      let bodyStart = 0;

      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        if (!line.trim()) {
          bodyStart = index + 1;
          break;
        }
        const match = line.match(/^(Год|Год написания|Теги|Сборник|Книга)\s*:\s*(.+)$/i);
        if (!match) {
          bodyStart = index;
          break;
        }
        const [, keyRaw, value] = match;
        const key = keyRaw.toLowerCase();
        if (key.startsWith("год")) year = parseYear(value.trim());
        if (key.startsWith("тег")) tags = parseTags(value);
        if (key.startsWith("сборник") || key.startsWith("книга")) collection = value.trim();
        bodyStart = index + 1;
      }

      const body = lines.slice(bodyStart).join("\n").trim();
      return { title, year, tags, collection, body };
    })
    .filter((entry) => entry.title && entry.body);
}

export async function bulkImport(formData: FormData): Promise<void> {
  await requireAdmin();
  const raw = String(formData.get("content") ?? "");
  const status = str(formData, "status") === "published" ? "published" : "draft";
  const kind = str(formData, "kind") || "poem";
  const entries = parseBulkInput(raw);

  if (entries.length === 0) redirect("/admin/import?error=format");

  const collectionRows = await db
    .select({ id: collections.id, title: collections.title, slug: collections.slug })
    .from(collections);

  let created = 0;
  let sortIndex = 0;
  for (const entry of entries) {
    const matched = collectionRows.find(
      (row) =>
        row.slug === entry.collection ||
        row.title.toLowerCase() === entry.collection.toLowerCase(),
    );
    const slug = await uniqueWorkSlug(entry.title);
    await db.insert(works).values({
      title: entry.title,
      slug,
      body: entry.body,
      kind,
      year: entry.year,
      tags: entry.tags,
      collectionId: matched?.id ?? null,
      status,
      sortOrder: sortIndex,
    });
    sortIndex += 1;
    created += 1;
  }

  revalidatePublic();
  redirect(`/admin/import?created=${created}`);
}

export async function saveProfileAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const current = await getSiteContent();
  const text = (key: string, fallback: string) => {
    const value = String(formData.get(key) ?? "").trim();
    return value || fallback;
  };
  const optional = (key: string) => String(formData.get(key) ?? "").trim();

  let heroImage = formData.get("resetHero") === "on" ? defaultSiteContent.heroImage : current.heroImage;
  let aboutImage =
    formData.get("resetAbout") === "on" ? defaultSiteContent.aboutImage : current.aboutImage;
  let navImage =
    formData.get("resetNav") === "on" ? defaultSiteContent.navImage : current.navImage;

  try {
    const heroFile = formData.get("heroFile");
    if (heroFile instanceof File && heroFile.size > 0) {
      heroImage = await saveImage(heroFile);
    }
    const aboutFile = formData.get("aboutFile");
    if (aboutFile instanceof File && aboutFile.size > 0) {
      aboutImage = await saveImage(aboutFile);
    }
    const navFile = formData.get("navFile");
    if (navFile instanceof File && navFile.size > 0) {
      navImage = await saveImage(navFile);
    }
  } catch (error) {
    console.error("[profile] upload failed", error);
    redirect("/admin/profile?error=upload");
  }

  const nextContent = {
    author: text("author", current.author),
    role: text("role", current.role),
    tagline: text("tagline", current.tagline),
    monogram: text("monogram", current.monogram).slice(0, 4),
    email: optional("email"),
    city: optional("city"),
    booksCount: optional("booksCount"),
    description: text("description", current.description),
    longDescription: text("longDescription", current.longDescription),
    bio: String(formData.get("bio") ?? "")
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    facts: parseFacts(String(formData.get("facts") ?? "")),
    publications: String(formData.get("publications") ?? "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    socials: parseSocials(String(formData.get("socials") ?? "")),
    bibliography: parseBibliography(String(formData.get("bibliography") ?? "")),
    heroImage,
    heroCaption: optional("heroCaption"),
    aboutImage,
    navImage,
    navLink: optional("navLink"),
    dailyWorkId: current.dailyWorkId,
    banner: optional("banner"),
  };

  await saveSiteContent(nextContent);

  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/contacts");
  revalidatePath("/poems");
  redirect("/admin/profile?saved=1");
}

export async function removeDemoContent(formData: FormData): Promise<void> {
  await requireAdmin();
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "УДАЛИТЬ") {
    redirect("/admin?demo=confirm");
  }
  const result = await deleteDemoContent();
  revalidatePublic();
  revalidatePath("/admin");
  redirect(`/admin?demo=deleted&works=${result.works}&collections=${result.collections}`);
}

export async function hideDemoContentAction(): Promise<void> {
  await requireAdmin();
  const count = await hideDemoContent();
  revalidatePublic();
  redirect(`/admin?demo=hidden&works=${count}`);
}

/* ------------------------------- Gallery -------------------------------- */

async function uniqueAlbumSlug(base: string, excludeId?: number): Promise<string> {
  const clean = slugify(base) || `album-${Date.now()}`;
  let candidate = clean;
  let counter = 2;
  for (;;) {
    const rows = await db
      .select({ id: galleryAlbums.id })
      .from(galleryAlbums)
      .where(
        excludeId
          ? and(eq(galleryAlbums.slug, candidate), ne(galleryAlbums.id, excludeId))
          : eq(galleryAlbums.slug, candidate),
      )
      .limit(1);
    if (rows.length === 0) return candidate;
    candidate = `${clean}-${counter}`;
    counter += 1;
  }
}

function revalidateGallery(slug?: string) {
  revalidatePath("/");
  revalidatePath("/gallery");
  if (slug) revalidatePath(`/gallery/${slug}`);
  revalidatePath("/sitemap.xml");
}

export async function saveAlbum(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  const title = str(formData, "title");
  if (!title) redirect(id ? `/admin/gallery/${id}?error=required` : "/admin/gallery?error=required");

  const slug = await uniqueAlbumSlug(str(formData, "slug") || title, id ?? undefined);
  let coverMediaId = num(formData, "coverMediaId");
  const coverFile = formData.get("coverFile");
  try {
    if (coverFile instanceof File && coverFile.size > 0) {
      const saved = await saveImageRecord(coverFile);
      coverMediaId = saved.mediaId;
    }
  } catch (error) {
    console.error("[gallery] cover upload failed", error);
    redirect(id ? `/admin/gallery/${id}?error=upload` : "/admin/gallery?error=upload");
  }
  if (formData.get("removeCover") === "on") coverMediaId = null;

  const payload = {
    title,
    slug,
    description: str(formData, "description") || null,
    year: parseYear(str(formData, "year")),
    coverMediaId,
    status: str(formData, "status") === "draft" ? "draft" : "published",
    sortOrder: num(formData, "sortOrder") ?? 0,
    updatedAt: new Date(),
  };

  let albumId = id;
  if (id) {
    await db.update(galleryAlbums).set(payload).where(eq(galleryAlbums.id, id));
  } else {
    const inserted = await db.insert(galleryAlbums).values(payload).returning({ id: galleryAlbums.id });
    albumId = inserted[0]?.id ?? null;
  }

  revalidateGallery(slug);
  redirect(albumId ? `/admin/gallery/${albumId}?saved=1` : "/admin/gallery?saved=1");
}

export async function deleteAlbum(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  if (!id) redirect("/admin/gallery");
  await db.delete(galleryAlbums).where(eq(galleryAlbums.id, id));
  revalidateGallery();
  revalidatePath("/admin/gallery");
  redirect("/admin/gallery?deleted=1");
}

export async function addPhotos(formData: FormData): Promise<void> {
  await requireAdmin();
  const albumId = num(formData, "albumId");
  if (!albumId) redirect("/admin/gallery");

  const files = formData.getAll("photos").filter((item): item is File => item instanceof File);
  const usable = files.filter((file) => file.size > 0);

  if (usable.length === 0) {
    redirect(`/admin/gallery/${albumId}?error=nofiles`);
  }

  const existing = await db
    .select({ maxOrder: sql<number>`coalesce(max(${galleryPhotos.sortOrder}), 0)::int` })
    .from(galleryPhotos)
    .where(eq(galleryPhotos.albumId, albumId));
  let order = (existing[0]?.maxOrder ?? 0) + 10;

  let created = 0;
  try {
    for (const file of usable) {
      const saved = await saveImageRecord(file);
      await db.insert(galleryPhotos).values({
        albumId,
        mediaId: saved.mediaId,
        caption: "",
        sortOrder: order,
      });
      order += 10;
      created += 1;
    }
  } catch (error) {
    console.error("[gallery] upload failed", error);
    redirect(`/admin/gallery/${albumId}?error=upload&created=${created}`);
  }

  const album = await db
    .select({ slug: galleryAlbums.slug })
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, albumId))
    .limit(1);

  revalidateGallery(album[0]?.slug);
  redirect(`/admin/gallery/${albumId}?added=${created}`);
}

export async function updatePhoto(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  const albumId = num(formData, "albumId");
  if (!id || !albumId) redirect("/admin/gallery");
  await db
    .update(galleryPhotos)
    .set({
      caption: str(formData, "caption") || null,
      sortOrder: num(formData, "sortOrder") ?? 0,
    })
    .where(eq(galleryPhotos.id, id));
  const album = await db
    .select({ slug: galleryAlbums.slug })
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, albumId))
    .limit(1);
  revalidateGallery(album[0]?.slug);
  redirect(`/admin/gallery/${albumId}?updated=1`);
}

export async function deletePhoto(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = num(formData, "id");
  const albumId = num(formData, "albumId");
  if (!id || !albumId) redirect("/admin/gallery");
  await db.delete(galleryPhotos).where(eq(galleryPhotos.id, id));
  const album = await db
    .select({ slug: galleryAlbums.slug })
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, albumId))
    .limit(1);
  revalidateGallery(album[0]?.slug);
  redirect(`/admin/gallery/${albumId}?deleted=1`);
}

export async function makeCover(formData: FormData): Promise<void> {
  await requireAdmin();
  const albumId = num(formData, "albumId");
  const mediaId = num(formData, "mediaId");
  if (!albumId || !mediaId) redirect("/admin/gallery");
  await db
    .update(galleryAlbums)
    .set({ coverMediaId: mediaId, updatedAt: new Date() })
    .where(eq(galleryAlbums.id, albumId));
  const album = await db
    .select({ slug: galleryAlbums.slug })
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, albumId))
    .limit(1);
  revalidateGallery(album[0]?.slug);
  redirect(`/admin/gallery/${albumId}?cover=1`);
}

export async function setDailyWork(formData: FormData): Promise<void> {
  await requireAdmin();
  const rawId = str(formData, "id");
  const current = await getSiteContent();
  await saveSiteContent({ ...current, dailyWorkId: rawId });
  revalidatePublic();
  revalidatePath("/admin/works");
  redirect(rawId ? `/admin/works/${rawId}?daily=1` : "/admin/works");
}
