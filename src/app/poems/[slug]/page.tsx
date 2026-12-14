import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/copy-link";
import { WorkCard } from "@/components/work-card";
import {
  getAdjacentWorks,
  getRelatedWorks,
  getWorkBySlug,
  incrementViews,
} from "@/lib/data";
import { kindLabel } from "@/lib/kinds";
import { firstLines, readingTime } from "@/lib/utils";
import { breadcrumbJsonLd, JsonLd, workJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";
import { DEMO_WORK_SLUGS } from "@/lib/demo";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [work, content] = await Promise.all([getWorkBySlug(slug), getSiteContent()]);
  if (!work) {
    return { title: "Текст не найден" };
  }

  const label =
    work.kind === "poem"
      ? "стихотворение"
      : work.kind === "essay"
        ? "эссе"
        : work.kind === "prose"
          ? "проза"
          : "текст";
  const title = work.seoTitle ?? `${work.title} — ${label} · ${content.author}`;
  const description =
    work.seoDescription ??
    work.annotation ??
    `${firstLines(work.body, 2)}${work.year ? ` · ${work.year}` : ""}. Читать текст ${content.author} онлайн.`;

  return {
    title,
    description: description.slice(0, 300),
    alternates: { canonical: `/poems/${work.slug}` },
    openGraph: {
      type: "article",
      title,
      description: description.slice(0, 300),
      url: `${site.url}/poems/${work.slug}`,
      publishedTime: work.createdAt?.toISOString(),
      modifiedTime: work.updatedAt?.toISOString(),
      authors: [content.author],
      tags: work.tags,
      images: [{ url: "/images/hero.jpg", width: 2048, height: 2048, alt: work.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 200),
    },
    other: {
      "article:published_time": work.createdAt?.toISOString() ?? "",
      "article:author": content.author,
    },
  };
}

function splitStanzas(raw: string): string[][] {
  const lines = raw.split(String.fromCharCode(13)).join("").split(String.fromCharCode(10));
  const out: string[][] = [];
  let cur: string[] = [];
  for (const line of lines) {
    if (line.trim() === "") {
      if (cur.length > 0) { out.push(cur); cur = []; }
    } else {
      cur.push(line);
    }
  }
  if (cur.length > 0) out.push(cur);
  return out;
}
export default async function WorkPage({ params }: { params: Params }) {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);
  if (!work) notFound();

  const [adjacent, related, content] = await Promise.all([
    getAdjacentWorks(work),
    getRelatedWorks(work, 3),
    getSiteContent(),
  ]);
  const isDemo = DEMO_WORK_SLUGS.includes(work.slug);
  const isProse = ["prose", "essay", "article"].includes(work.kind);
  const paragraphs = work.body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\n/g, " ").trim())
    .filter(Boolean);
  await incrementViews(work.id);

  const lines = work.body.split("\n");

  return (
    <>
      <JsonLd
        data={[
          workJsonLd(work),
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "Стихи", href: "/poems" },
            { name: work.title, href: `/poems/${work.slug}` },
          ]),
        ]}
      />

      <article className="container-page py-10 lg:py-14">
        <nav aria-label="Хлебные крошки" className="text-xs text-muted">
          <Link href="/" className="transition-colors hover:text-clay">
            Главная
          </Link>
          <span aria-hidden="true" className="mx-2 text-line">
            /
          </span>
          <Link href="/poems" className="transition-colors hover:text-clay">
            Стихи
          </Link>
          <span aria-hidden="true" className="mx-2 text-line">
            /
          </span>
          <span className="text-ink-2">{work.title}</span>
        </nav>

        <div className="mt-8 w-full">
          {/* Reader column */}
          <div className="lg:col-span-8">
            <header className="w-full px-6 py-6 md:px-10 md:py-8 text-center">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] uppercase tracking-[0.18em] text-muted leading-relaxed justify-end text-right">
                <span className="text-clay">{kindLabel(work.kind)}</span>
                {work.year ? (
                  <>
                    <span aria-hidden="true" className="text-line">
                      /
                    </span>
                    <span>{work.year}</span>
                  </>
                ) : null}
                {work.collectionTitle && work.collectionSlug ? (
                  <>
                    <span aria-hidden="true" className="text-line">
                      /
                    </span>
                    <Link
                      href={`/collections/${work.collectionSlug}`}
                      className="normal-case tracking-normal text-clay/85 hover:text-clay"
                    >
                      {work.collectionTitle}
                    </Link>
                  </>
                ) : null}
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,3.6rem)] leading-[1.38] text-ink">
                {work.title}
              </h1>
              {isDemo ? (
                <p className="mt-3 inline-block border border-clay/30 bg-clay/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-clay">
                  Демонстрационный текст — замените своим в кабинете автора
                </p>
              ) : null}

              {work.dedication ? (
                <p className="mt-4 font-display text-lg italic text-clay/85">
                  {work.dedication}
                </p>
              ) : null}
            </header>

            <div className="reading-surface mt-10 p-6 md:p-10">
              {work.epigraph ? (
                <blockquote className="mb-8 border-b border-line/80 pb-6 font-display text-lg italic leading-[1.38] text-ink-2/80">
                  {work.epigraph}
                </blockquote>
              ) : null}

              {isProse ? (
                <div className="prose-literary max-w-[64ch]">
                  {paragraphs.map((paragraph, index) => (
                    <p key={`para-${index}`}>{paragraph}</p>
                  ))}
                </div>
              ) : (
                <div className="poem-text mx-auto w-fit max-w-full text-left">
                  {splitStanzas(work.body).map((stanza, sIdx) => (
                    <p key={sIdx} className="mb-7 last:mb-0 leading-[1.35]">
                      {stanza.map((line, lIdx) => (
                        <span key={lIdx} className="block">
                          {line}
                        </span>
                      ))}
                    </p>
                  ))}
                </div>
              )}

              <p className="mt-8 border-t border-line pt-5 text-xs leading-[1.38] text-muted">
                При цитировании указывайте автора и ссылку на эту страницу. Коммерческая
                перепечатка — только с письменного разрешения.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t border-line pt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[2rem] leading-tight text-ink">Читайте также</h2>
              <Link href="/poems" className="link-quiet text-sm text-clay">
                Все тексты →
              </Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <WorkCard key={item.id} work={item} compact />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}
