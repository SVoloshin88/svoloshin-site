import Link from "next/link";
import type { Metadata } from "next";
import { WorkRow } from "@/components/work-card";
import { countWorks, getCollections, getTagCounts, getWorks, getYears } from "@/lib/data";
import { WORK_KINDS, kindLabel } from "@/lib/kinds";
import { pluralRu } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = ["search", "kind", "year", "collection", "tag"].some((key) =>
    Boolean(single(sp[key])),
  );
  const title = "Стихи и проза — архив текстов Сергея Волошина";
  return {
    title,
    description:
      "Полный архив стихотворений, поэм, циклов и эссе Сергея Волошина: поиск по строкам, фильтры по книгам, годам и темам. Читайте стихи онлайн.",
    alternates: { canonical: "/poems" },
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title,
      description:
        "Полный архив стихотворений и эссе Сергея Волошина с поиском по строкам и фильтрами.",
      url: `${site.url}/poems`,
      type: "website",
    },
  };
}

function buildHref(
  base: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  const merged = { ...base, ...overrides };
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/poems?${query}` : "/poems";
}

export default async function PoemsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const search = single(sp.search).trim();
  const kind = single(sp.kind);
  const yearRaw = single(sp.year);
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : undefined;
  const collection = single(sp.collection);
  const tag = single(sp.tag);
  const requestedPage = Math.max(1, Number(single(sp.page)) || 1);
  const pageSize = 9;

  const filters = { search, kind, year, collection, tag };
  const total = await countWorks(filters);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const [items, collections, years, tags] = await Promise.all([
    getWorks(filters, { limit: pageSize, offset: (page - 1) * pageSize }),
    getCollections(),
    getYears(),
    getTagCounts(14),
  ]);

  const activeBase = {
    search: search || undefined,
    kind: kind || undefined,
    year: yearRaw || undefined,
    collection: collection || undefined,
    tag: tag || undefined,
  };
  const hasFilters = Boolean(search || kind || year || collection || tag);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "Стихи", href: "/poems" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Архив текстов Сергея Волошина",
            url: `${site.url}/poems`,
            inLanguage: "ru-RU",
            about: { "@id": `${site.url}/#person` },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: total,
              itemListElement: items.map((work, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: `${site.url}/poems/${work.slug}`,
                name: work.title,
              })),
            },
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
            <span className="text-ink-2">Стихи и проза</span>
          </nav>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Архив</p>
              <h1 className="mt-3 font-display text-[2.8rem] leading-[0.98] text-ink md:text-[3.6rem]">
                Стихи и проза
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {total} {pluralRu(total, ["текст", "текста", "текстов"])} в архиве. Ищите по
                названию или строке, фильтруйте по книге, году и теме — адрес страницы с
                фильтрами можно сохранить в закладки.
              </p>
            </div>
            <Link
              href="/collections"
              className="link-quiet self-start text-sm text-clay md:self-end"
            >
              Смотреть по книгам →
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        {/* Filters */}
        <form method="get" action="/poems" className="leather-panel p-5 md:p-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label htmlFor="search" className="field-label">
                  Поиск по строкам
                </label>
                <input
                  id="search"
                  name="search"
                  type="search"
                  defaultValue={search}
                  placeholder="Например: туман, мать, дорога…"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="kind" className="field-label">
                  Жанр
                </label>
                <select id="kind" name="kind" defaultValue={kind} className="field">
                  <option value="">Все жанры</option>
                  {WORK_KINDS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="year" className="field-label">
                  Год
                </label>
                <select id="year" name="year" defaultValue={yearRaw} className="field">
                  <option value="">Все годы</option>
                  {years.map((row) => (
                    <option key={row.year} value={row.year}>
                      {row.year} · {row.count}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="collection" className="field-label">
                  Книга или сборник
                </label>
                <select
                  id="collection"
                  name="collection"
                  defaultValue={collection}
                  className="field"
                >
                  <option value="">Все сборники</option>
                  {collections.map((item) => (
                    <option key={item.id} value={item.slug}>
                      {item.title} {item.year ? `(${item.year})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-end gap-2">
              {tag ? <input type="hidden" name="tag" value={tag} /> : null}
              <button
                type="submit"
                className="h-[46px] bg-ink px-6 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
              >
                Найти
              </button>
              {hasFilters ? (
                <Link
                  href="/poems"
                  className="flex h-[46px] items-center border border-line px-4 text-[0.75rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
                >
                  Сбросить
                </Link>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <span className="mr-1 text-[0.65rem] uppercase tracking-[0.2em] text-muted">Темы</span>
            {tags.map((item) => {
              const active = item.tag === tag;
              return (
                <Link
                  key={item.tag}
                  href={buildHref(activeBase, {
                    tag: active ? undefined : item.tag,
                    page: undefined,
                  })}
                  className={`border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-clay bg-clay text-paper"
                      : "border-line text-ink-2 hover:border-clay hover:text-clay"
                  }`}
                >
                  {item.tag}
                </Link>
              );
            })}
          </div>
        </form>

        {/* Quick genre tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Link
            href={buildHref(activeBase, { kind: undefined, page: undefined })}
            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
              kind ? "text-muted hover:text-clay" : "bg-ink text-paper"
            }`}
          >
            Всё
          </Link>
          {WORK_KINDS.map((item) => (
            <Link
              key={item.value}
              href={buildHref(activeBase, {
                kind: kind === item.value ? undefined : item.value,
                page: undefined,
              })}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                kind === item.value
                  ? "border-clay bg-clay text-paper"
                  : "border-line text-ink-2 hover:border-clay hover:text-clay"
              }`}
            >
              {item.plural}
            </Link>
          ))}
        </div>

        {/* Results */}
        <div className="mt-8">
          {items.length === 0 ? (
            <div className="border border-dashed border-line bg-white/[0.025] px-6 py-16 text-center">
              <p className="font-display text-2xl text-ink">Ничего не нашлось</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                Попробуйте другое слово или сбросьте фильтры. Возможно, это стихотворение ещё не
                опубликовано на сайте.
              </p>
              <Link
                href="/poems"
                className="mt-6 inline-block border border-clay/40 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-clay transition-colors hover:bg-clay hover:text-paper"
              >
                Показать все тексты
              </Link>
            </div>
          ) : (
            <div className="border-t border-line">
              {items.map((work) => (
                <WorkRow key={work.id} work={work} />
              ))}
            </div>
          )}
        </div>

        {total > 0 ? (
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center">
            <p>
              {kind ? `${kindLabel(kind)}: ` : ""}
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} из {total}
            </p>
            {totalPages > 1 ? (
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link
                    href={buildHref(activeBase, { page: String(page - 1) })}
                    className="border border-line px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    ← Назад
                  </Link>
                ) : null}
                <span className="px-2 text-xs text-muted">
                  {page} / {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    href={buildHref(activeBase, { page: String(page + 1) })}
                    className="border border-line px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    Вперёд →
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
}
