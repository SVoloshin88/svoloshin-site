import { db } from "@/db";
import { media, siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { imageSize } from "image-size";
import { site } from "./site";

export type Fact = { label: string; year: string };
export type Social = { label: string; href: string; note: string };
export type BibliographyItem = { year: string; title: string; note: string };
const DEFAULT_BIBLIOGRAPHY: BibliographyItem[] = [
  {
    year: "2026",
    title: "Текстологический сдвиг и сквозной монтаж: деконструкция «неуместного» образа в поэме С. А. Есенина «Чёрный человек»",
    note: "научная литературоведческая статья",
  },
  { year: "2016", title: "«Стихокардия»", note: "поэтический сборник" },
  { year: "2015", title: "«Мелафория»", note: "поэтический сборник" },
  { year: "2006", title: "«Fatum»", note: "первый поэтический сборник" },
];

export type SiteContent = {
  author: string;
  role: string;
  tagline: string;
  monogram: string;
  email: string;
  city: string;
  booksCount: string;
  description: string;
  longDescription: string;
  bio: string[];
  facts: Fact[];
  publications: string[];
  socials: Social[];
  bibliography: BibliographyItem[];
  heroImage: string;
  heroCaption: string;
  aboutImage: string;
  navImage: string;
  navLink: string;
  dailyWorkId: string;
  banner: string;
};

const DEMO_FACTS: Fact[] = [
  { label: "Fatum — первый поэтический сборник", year: "2006" },
  { label: "Мелафория — поэтический сборник", year: "2015" },
  { label: "Стихокардия — поэтический сборник", year: "2016" },
  { label: "Текстологический сдвиг и сквозной монтаж: деконструкция «неуместного» образа в поэме С. А. Есенина «Чёрный человек» — научная литературоведческая статья", year: "2026" },
];

/**
 * Neutral starter profile. Contains no invented biographical facts —
 * the author fills everything in from /admin/profile.
 */
export const defaultSiteContent: SiteContent = {
  author: site.author,
  role: site.role,
  tagline: site.tagline,
  monogram: site.monogram,
  email: "",
  city: "",
  booksCount: "",
  description:
    "Официальный сайт поэта Сергея Волошина, члена Союза писателей России: стихотворения, книги, эссе и избранное по годам.",
  longDescription:
    "Сергей Волошин — поэт, член Союза писателей России. На сайте собраны стихи, поэмы и эссе разных лет — по книгам, по годам и по темам.",
  bio: [
    "Сергей Волошин — поэт, член Союза писателей России. В стихах — дом и дорога, память и утрата, живое слово.",
    "Пишет стихи, поэмы и эссе о литературе, выступает с чтениями. Публиковался в литературных журналах и коллективных сборниках.",
    "На этом сайте собраны тексты разных лет: по книгам, по годам и по темам. Здесь можно искать стихи по строке, читать подряд и возвращаться к избранному.",
  ],
  facts: DEMO_FACTS,
  publications: [],
  socials: [],
  bibliography: DEFAULT_BIBLIOGRAPHY,
  heroImage: "/images/hero.jpg",
  heroCaption: "",
  aboutImage: "/images/desk.jpg",
  navImage: "/images/desk.jpg",
  navLink: "",
  dailyWorkId: "",
  banner: "",
};

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.filter((item): item is string => typeof item === "string");
}

function asFacts(value: unknown, fallback: Fact[]): Fact[] {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      label: asString(item.label, ""),
      year: asString(item.year, ""),
    }))
    .filter((item) => item.label.length > 0);
}

function asSocials(value: unknown, fallback: Social[]): Social[] {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      label: asString(item.label, ""),
      href: asString(item.href, ""),
      note: asString(item.note, ""),
    }))
    .filter((item) => item.label.length > 0 && item.href.length > 0);
}

/** Reads the editable profile, falling back to defaults for missing keys. */
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    const data = rows[0]?.data ?? {};
    return {
      author: asString(data.author, defaultSiteContent.author),
      role: asString(data.role, defaultSiteContent.role),
      tagline: asString(data.tagline, defaultSiteContent.tagline),
      monogram: asString(data.monogram, defaultSiteContent.monogram),
      email: asString(data.email, defaultSiteContent.email),
      city: asString(data.city, defaultSiteContent.city),
      booksCount: asString(data.booksCount, defaultSiteContent.booksCount),
      description: asString(data.description, defaultSiteContent.description),
      longDescription: asString(data.longDescription, defaultSiteContent.longDescription),
      bio: asStringArray(data.bio, defaultSiteContent.bio),
      facts: asFacts(data.facts, defaultSiteContent.facts),
      publications: asStringArray(data.publications, defaultSiteContent.publications),
      socials: asSocials(data.socials, defaultSiteContent.socials),
      bibliography: Array.isArray(data.bibliography)
        ? data.bibliography
            .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
            .map((item) => ({
              year: asString(item.year, ""),
              title: asString(item.title, ""),
              note: asString(item.note, ""),
            }))
            .filter((item) => item.title)
        : defaultSiteContent.bibliography,
      heroImage: asString(data.heroImage, defaultSiteContent.heroImage),
      heroCaption: asString(data.heroCaption, defaultSiteContent.heroCaption),
      aboutImage: asString(data.aboutImage, defaultSiteContent.aboutImage),
      navImage: asString(data.navImage, asString(data.aboutImage, defaultSiteContent.navImage)),
      navLink: asString(data.navLink, defaultSiteContent.navLink),
      dailyWorkId: asString(data.dailyWorkId, ""),
      banner: asString(data.banner, defaultSiteContent.banner),
    };
  } catch (error) {
    console.error("[settings] read failed", error);
    return defaultSiteContent;
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  await db
    .insert(siteSettings)
    .values({ id: 1, data: content as unknown as Record<string, unknown>, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: { data: content as unknown as Record<string, unknown>, updatedAt: new Date() },
    });
}

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type SavedImage = { url: string; mediaId: number; width: number | null; height: number | null };

export async function saveImage(file: File): Promise<string> {
  const saved = await saveImageRecord(file);
  return saved.url;
}

export async function saveImageRecord(file: File): Promise<SavedImage> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Поддерживаются JPG, PNG, WebP и AVIF.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Файл больше 8 МБ — уменьшите его перед загрузкой.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());

  let width: number | null = null;
  let height: number | null = null;
  try {
    const size = imageSize(buffer);
    width = size.width ?? null;
    height = size.height ?? null;
  } catch {
    // unknown format — the browser will still render it
  }

  const inserted = await db
    .insert(media)
    .values({
      filename: file.name || "photo",
      mimeType: file.type,
      size: file.size,
      width,
      height,
      data: buffer.toString("base64"),
    })
    .returning({ id: media.id });
  const id = inserted[0]?.id;
  if (!id) throw new Error("Не удалось сохранить файл.");
  return { url: `/media/${id}`, mediaId: id, width, height };
}

export function isUploadedImage(src: string): boolean {
  return src.startsWith("/media/") || /^https?:\/\//.test(src);
}

/** Parses "Подпись | 2024" lines into facts. */
export function parseFacts(input: string): Fact[] {
  return input
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, year] = line.split("|");
      return { label: (label ?? "").trim(), year: (year ?? "").trim() };
    })
    .filter((fact) => fact.label.length > 0);
}

export function formatFacts(facts: Fact[]): string {
  return facts.map((fact) => (fact.year ? `${fact.label} | ${fact.year}` : fact.label)).join("\n");
}

/** Parses "Название | https://ссылка | подпись" lines. */
export function parseSocials(input: string): Social[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[|｜¦]/).map((part) => part.trim());
      let label = "";
      let rawHref = "";
      let note = "";
      if (parts.length === 1) {
        rawHref = parts[0];
      } else {
        label = parts[0] ?? "";
        rawHref = parts[1] ?? "";
        note = parts.slice(2).join(" | ");
      }
      const href = rawHref
        ? /^(https?:\/\/|mailto:|tel:|\/)/i.test(rawHref)
          ? rawHref
          : "https://" + rawHref
        : "";
      if (!label && href) {
        label = href.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0] || href;
      }
      return { label, href, note };
    })
    .filter((social) => social.label && social.href);
}

export function formatSocials(socials: Social[]): string {
  return socials
    .map((social) => [social.label, social.href, social.note].filter(Boolean).join(" | "))
    .join("\n");
}

export function parseBibliography(input: string): BibliographyItem[] {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[|｜¦]/).map((part) => part.trim());
      if (parts.length === 1) return { year: "", title: parts[0], note: "" };
      return {
        year: parts[0] ?? "",
        title: parts[1] ?? "",
        note: parts.slice(2).join(" | "),
      };
    })
    .filter((item) => item.title);
}

export function formatBibliography(items: BibliographyItem[]): string {
  return items
    .map((item) => [item.year, item.title, item.note].filter(Boolean).join(" | "))
    .join("\n");
}
