import { site } from "./site";
import type { Work } from "@/db/schema";
import { firstLines } from "./utils";
import { defaultSiteContent, type SiteContent } from "./site-content";

export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function personJsonLd(content: SiteContent = defaultSiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: content.author,
    alternateName: [content.author, "Волошин Сергей", `поэт ${content.author}`],
    jobTitle: "поэт",
    description: content.longDescription,
    url: site.url,
    email: content.email || undefined,
    image: absoluteUrl("/images/desk.jpg"),
    nationality: { "@type": "Country", name: "Россия" },
    knowsAbout: ["поэзия", "русская литература", "эссеистика"],
    memberOf: {
      "@type": "Organization",
      name: "Союз писателей России",
    },
    sameAs: content.socials.map((social) => social.href),
  };
}

export function websiteJsonLd(content: SiteContent = defaultSiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: `${content.author} — официальный сайт поэта`,
    alternateName: `Стихи ${content.author}`,
    url: site.url,
    inLanguage: "ru-RU",
    publisher: { "@id": `${site.url}/#person` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${site.url}/poems?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function workJsonLd(work: Work & { collectionTitle?: string | null }) {
  return {
    "@context": "https://schema.org",
    "@type":
      work.kind === "poem" ? "Poem" : work.kind === "essay" || work.kind === "article" ? "Article" : "CreativeWork",
    "@id": `${site.url}/poems/${work.slug}#work`,
    mainEntityOfPage: `${site.url}/poems/${work.slug}`,
    name: work.title,
    headline: work.title,
    description: work.annotation ?? firstLines(work.body, 2),
    url: `${site.url}/poems/${work.slug}`,
    inLanguage: "ru-RU",
    genre: work.kind,
    keywords: work.tags.join(", "),
    dateCreated: work.year ? `${work.year}` : undefined,
    datePublished: work.createdAt?.toISOString?.() ?? undefined,
    dateModified: work.updatedAt?.toISOString?.() ?? undefined,
    author: { "@id": `${site.url}/#person`, "@type": "Person", name: defaultSiteContent.author },
    creator: { "@id": `${site.url}/#person` },
    isPartOf: work.collectionTitle
      ? { "@type": "Book", name: work.collectionTitle }
      : undefined,
    publisher: { "@id": `${site.url}/#person` },
    isAccessibleForFree: true,
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function collectionJsonLd(collection: {
  slug: string;
  title: string;
  description: string | null;
  year: number | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${site.url}/collections/${collection.slug}#book`,
    name: collection.title,
    description: collection.description ?? undefined,
    url: `${site.url}/collections/${collection.slug}`,
    inLanguage: "ru-RU",
    datePublished: collection.year ? `${collection.year}` : undefined,
    author: { "@id": `${site.url}/#person`, "@type": "Person", name: defaultSiteContent.author },
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
