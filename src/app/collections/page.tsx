import Link from "next/link";
import type { Metadata } from "next";
import { CollectionCard } from "@/components/collection-card";
import { getCollections, getSiteStats } from "@/lib/data";
import { getSiteContent } from "@/lib/site-content";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { pluralRu } from "@/lib/utils";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Книги и сборники — библиография Сергея Волошина",
  description:
    "Книги стихов и сборники Сергея Волошина: «Тихая вода», «Письма к северу», «Дорога в обратную сторону», эссе «Записки на полях» и избранное 2004–2025.",
  alternates: { canonical: "/collections" },
  openGraph: {
    title: "Книги и сборники Сергея Волошина",
    description:
      "Библиография поэта: книги стихов, циклы, эссе и избранное. Все тексты доступны для чтения онлайн.",
    url: `${site.url}/collections`,
  },
};

export default async function CollectionsPage() {
  const [collections, stats, content] = await Promise.all([
    getCollections(),
    getSiteStats(),
    getSiteContent(),
  ]);
  const books = collections.filter((item) => item.kind === "book");
  const sections = collections.filter((item) => item.kind !== "book");

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "Книги и сборники", href: "/collections" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Книги и сборники Сергея Волошина",
            numberOfItems: collections.length,
            itemListElement: collections.map((collection, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${site.url}/collections/${collection.slug}`,
              name: collection.title,
            })),
          },
        ]}
      />

      <section className="border-b border-line bg-paper-2/40">
        <div className="container-page py-12 lg:py-16">
          <nav aria-label="Хлебные крошки" className="text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-clay">
              Главная
            </Link>
            <span aria-hidden="true" className="mx-2 text-line">
              /
            </span>
            <span className="text-ink-2">Книги и сборники</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <p className="eyebrow">Библиография</p>
            <h1 className="mt-3 font-display text-[2.8rem] leading-[0.98] text-ink md:text-[3.6rem]">
              Книги и сборники
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {books.length} {pluralRu(books.length, ["книга", "книги", "книг"])} и{" "}
              {sections.length} {pluralRu(sections.length, ["раздел", "раздела", "разделов"])} —{" "}
              {stats.works} {pluralRu(stats.works, ["текст", "текста", "текстов"])}. Порядок
              соответствует хронологии: от первой книги к последней.
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} authorLabel={content.author} />
          ))}
        </div>

        {sections.length > 0 ? (
          <div className="mt-16">
            <div className="mb-8 border-b border-line pb-5">
              <p className="eyebrow">Тематические разделы</p>
              <h2 className="mt-3 font-display text-[2.1rem] leading-tight text-ink">
                Эссе, статьи и избранное
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} authorLabel={content.author} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-16 flex flex-col items-start justify-between gap-6 leather-panel px-8 py-8 text-ink sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl">Не знаете, с чего начать?</p>
            <p className="mt-2 text-sm text-ink/60">
              Откройте избранные стихи или найдите текст по году написания.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/poems"
              className="border border-ink/20 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink/80 transition-colors hover:border-clay hover:text-clay"
            >
              Архив текстов
            </Link>
            <Link
              href="/years"
              className="bg-clay px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#16120e] transition-colors hover:bg-clay-2"
            >
              По годам
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
