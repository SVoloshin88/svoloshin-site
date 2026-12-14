import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkRow } from "@/components/work-card";
import { getCollectionBySlug, getWorks } from "@/lib/data";
import { collectionKindLabel } from "@/lib/kinds";
import { pluralRu } from "@/lib/utils";
import { breadcrumbJsonLd, collectionJsonLd, JsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Сборник не найден" };

  const description =
    collection.description ??
    `${collection.title} — ${collectionKindLabel(collection.kind).toLowerCase()} Сергея Волошина. Читать тексты онлайн.`;

  return {
    title: `${collection.title}${collection.year ? ` (${collection.year})` : ""} — Сергей Волошин`,
    description: description.slice(0, 300),
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      type: "book",
      title: `${collection.title} — Сергей Волошин`,
      description: description.slice(0, 300),
      url: `${site.url}/collections/${collection.slug}`,
      images: [{ url: "/images/steppe.jpg", width: 2720, height: 1530, alt: collection.title }],
    },
  };
}

export default async function CollectionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const [works, content] = await Promise.all([
    getWorks({ collection: collection.slug }, { limit: 200 }),
    getSiteContent(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          collectionJsonLd(collection),
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "Сборники", href: "/collections" },
            { name: collection.title, href: `/collections/${collection.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: collection.title,
            numberOfItems: works.length,
            itemListElement: works.map((work, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${site.url}/poems/${work.slug}`,
              name: work.title,
            })),
          },
        ]}
      />

      <section className="relative overflow-hidden border-b border-line bg-paper-2 text-ink">
        <div className="absolute inset-0 opacity-25">
          <div className="h-full w-full bg-[radial-gradient(circle_at_20%_10%,rgba(196,113,74,0.55),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(92,106,78,0.5),transparent_50%)]" />
        </div>
        <div className="container-page relative py-12 lg:py-16">
          <nav aria-label="Хлебные крошки" className="text-xs text-ink/45">
            <Link href="/" className="transition-colors hover:text-ink">
              Главная
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <Link href="/collections" className="transition-colors hover:text-ink">
              Сборники
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span className="text-ink/80">{collection.title}</span>
          </nav>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 text-[0.65rem] uppercase tracking-[0.22em] text-ink/55">
                <span>{collectionKindLabel(collection.kind)}</span>
                {collection.year ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{collection.year}</span>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span>
                  {works.length} {pluralRu(works.length, ["текст", "текста", "текстов"])}
                </span>
              </div>
              <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,4.4rem)] leading-[0.95] text-ink">
                {collection.title}
              </h1>
              {collection.subtitle ? (
                <p className="mt-3 text-sm uppercase tracking-[0.18em] text-ink/50">
                  {collection.subtitle}
                </p>
              ) : null}
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink/65">
                {collection.description}
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="border border-line p-6">
                <p className="text-[0.65rem] uppercase tracking-[0.2em] text-ink/45">Автор</p>
                <p className="mt-2 font-display text-2xl text-ink">{content.author}</p>
                <p className="mt-1 text-xs text-ink/45">{content.role}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href="/collections"
                    className="border border-ink/25 px-3 py-2 text-[0.68rem] uppercase tracking-[0.14em] text-ink/80 transition-colors hover:border-clay-2 hover:text-clay-2"
                  >
                    Все сборники
                  </Link>
                  <Link
                    href="/poems"
                    className="border border-ink/25 px-3 py-2 text-[0.68rem] uppercase tracking-[0.14em] text-ink/80 transition-colors hover:border-clay-2 hover:text-clay-2"
                  >
                    Архив
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <h2 className="font-display text-[2rem] leading-tight text-ink">
            Тексты в этом сборнике
          </h2>
          <Link href="/poems" className="link-quiet text-sm text-clay">
            Искать по всему архиву →
          </Link>
        </div>

        {works.length === 0 ? (
          <p className="mt-8 border border-dashed border-line bg-white/[0.025] px-6 py-12 text-center text-sm text-muted">
            Тексты этого сборника скоро появятся. Следите за обновлениями в{" "}
            <a href="/rss.xml" className="text-clay hover:underline">
              RSS-ленте
            </a>
            .
          </p>
        ) : (
          <div>
            {works.map((work) => (
              <WorkRow key={work.id} work={work} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
