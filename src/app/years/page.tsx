import Link from "next/link";
import type { Metadata } from "next";
import { WorkRow } from "@/components/work-card";
import { getWorks, getYears } from "@/lib/data";
import { pluralRu } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Стихи по годам — хронология творчества Сергея Волошина",
  description:
    "Все стихи и эссе Сергея Волошина, упорядоченные по годам написания: от первых опытов до текстов последних лет. Удобная хронология для чтения и поиска.",
  alternates: { canonical: "/years" },
  openGraph: {
    title: "Стихи по годам — Сергей Волошин",
    description:
      "Хронология творчества: стихи и эссе по годам написания, с указанием сборников и первых публикаций.",
    url: `${site.url}/years`,
  },
};

export default async function YearsPage() {
  const [years, works] = await Promise.all([
    getYears(),
    getWorks({}, { limit: 300 }),
  ]);

  const grouped = new Map<number, typeof works>();
  for (const work of works) {
    if (!work.year) continue;
    const list = grouped.get(work.year) ?? [];
    list.push(work);
    grouped.set(work.year, list);
  }

  const sortedYears = Array.from(grouped.keys()).sort((a, b) => b - a);
  const totalWorks = works.length;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "По годам", href: "/years" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Хронология текстов Сергея Волошина",
            url: `${site.url}/years`,
            inLanguage: "ru-RU",
            about: { "@id": `${site.url}/#person` },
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
            <span className="text-ink-2">По годам</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Хронология</p>
              <h1 className="mt-3 font-display text-[2.8rem] leading-[0.98] text-ink md:text-[3.6rem]">
                Читать по годам
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                {totalWorks} {pluralRu(totalWorks, ["текст", "текста", "текстов"])} в{" "}
                {sortedYears.length} {pluralRu(sortedYears.length, ["году", "годах", "годах"])}.
                Выберите год, чтобы увидеть всё, что было написано в это время.
              </p>
            </div>
            <div className="lg:col-span-4">
              <div className="flex flex-wrap gap-2">
                {years.map((row) => (
                  <a
                    key={row.year}
                    href={`#${row.year}`}
                    className="border border-line bg-white/[0.035] px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    {row.year}
                    <span className="ml-1.5 text-muted">{row.count}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        <div className="space-y-16">
          {sortedYears.map((year) => {
            const items = grouped.get(year) ?? [];
            return (
              <section key={year} id={String(year)} className="scroll-mt-28">
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
                  <h2 className="font-display text-[2.4rem] leading-none text-ink">{year}</h2>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">
                    {items.length} {pluralRu(items.length, ["текст", "текста", "текстов"])}
                  </p>
                </div>
                <div>
                  {items.map((work) => (
                    <WorkRow key={work.id} work={work} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <div className="leather-panel mt-16 p-8">
          <p className="eyebrow">Другие способы навигации</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/collections"
              className="border border-line px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
            >
              По книгам
            </Link>
            <Link
              href="/poems?kind=poem"
              className="border border-line px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
            >
              Только стихи
            </Link>
            <Link
              href="/poems?kind=essay"
              className="border border-line px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
            >
              Эссе и статьи
            </Link>
            <Link
              href="/poems"
              className="bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
            >
              Полный архив
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
