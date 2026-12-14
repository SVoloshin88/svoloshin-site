import Link from "next/link";
import type { Metadata } from "next";
import { CollectionCard } from "@/components/collection-card";
import { WorkCard } from "@/components/work-card";
import {
  getCollections,
  getLatestPhotos,
  getSiteStats,
  getTagCounts,
  getWorkOfTheDay,
  getWorks,
  getYears,
} from "@/lib/data";
import { kindLabel } from "@/lib/kinds";
import { sortWorksByWrittenDate } from "@/lib/date-sort";
import { pluralRu, poemPreview } from "@/lib/utils";
import { getSiteContent } from "@/lib/site-content";
import { SiteImage } from "@/components/site-image";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    title: `${content.author} — ${content.tagline.toLowerCase()} | ${content.role}`,
    description: content.description,
    alternates: { canonical: "/" },
  };
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-10 flex flex-col gap-6 border-b border-clay/20 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-ink md:text-[3rem]">
          {title}
        </h2>
        {description ? (
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="link-quiet shrink-0 self-start text-sm text-clay md:self-end"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const content = await getSiteContent();
  const [latestWorks, collections, stats, daily, tags, years, photos] = await Promise.all([
    getWorks({}, { limit: 200 }),
    getCollections(),
    getSiteStats(),
    getWorkOfTheDay(),
    getTagCounts(10),
    getYears(),
    getLatestPhotos(6),
  ]);

  const yearMin = years.length ? Math.min(...years.map((row) => row.year)) : 2004;
  const yearMax = years.length ? Math.max(...years.map((row) => row.year)) : 2025;
  const dailyLines = "";
  const poemCount = stats.works;
  const sortedAll = sortWorksByWrittenDate(latestWorks);
  const pickSix = <T extends { id: number; featured?: boolean | null }>(list: T[]) => {
    const featured = list.filter((w) => w.featured);
    const featuredIds = new Set(featured.map((w) => w.id));
    const recentlyAdded = [...list]
      .filter((w) => !featuredIds.has(w.id))
      .sort((a, b) => b.id - a.id);
    return [...featured, ...recentlyAdded].slice(0, 6);
  };
  const allPoems = sortedAll.filter((w) => w.kind === "poem");
  const allProse = sortedAll.filter((w) => w.kind !== "poem");
  const homePoems = pickSix(allPoems);
  const homeProse = pickSix(allProse);
  const pinnedDaily = content.dailyWorkId
    ? latestWorks.find((w) => String(w.id) === content.dailyWorkId)
    : undefined;
  const activeDaily = pinnedDaily ?? daily;
  const activeDailyLines = activeDaily ? poemPreview(activeDaily.body, 9) : "";

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", href: "/" },
          { name: "Сергей Волошин", href: "/" },
        ])}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="fade-up lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-clay" />
              <p className="eyebrow text-clay">Союз писателей России</p>
            </div>

            <h1 className="mt-6 font-display text-[clamp(3rem,8vw,5.4rem)] leading-[0.92] tracking-[-0.02em] text-ink">
              Сергей
              <br />
              <span className="text-clay">Волошин</span>
            </h1>

            <p className="mt-6 max-w-xl font-display text-[1.45rem] leading-snug text-ink-2/85 md:text-[1.65rem]">
              Поэт, писатель, литературовед.
            </p>

            <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-muted">
              {content.banner ||
                "Здесь собраны стихи, книги и эссе разных лет — по сборникам, по годам и по темам."}
            </p>

            <div className="ornament-rule mt-8 max-w-xs"><span /></div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/poems"
                className="inline-flex items-center gap-3 bg-ink px-6 py-3.5 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
              >
                Читать стихи
                <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden="true">
                  <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" strokeWidth="1.1" />
                </svg>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-3 border border-ink/20 px-6 py-3.5 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-clay hover:text-clay"
              >
                О поэте
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Текстов</dt>
                <dd className="mt-1 font-display text-3xl text-ink">{poemCount}</dd>
              </div>
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Книг</dt>
                <dd className="mt-1 font-display text-3xl text-ink">{stats.collections}</dd>
              </div>
              <div>
                <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Лет письма</dt>
                <dd className="mt-1 font-display text-3xl text-ink">
                  {yearMax - yearMin + 1}
                </dd>
              </div>
            </dl>
          </div>

          <div className="fade-up-2 relative lg:col-span-5">
            <div className="absolute -left-3 -top-3 hidden h-full w-full border border-clay/30 md:block" />
            <div className="frame-ornate relative overflow-hidden p-2">
              <SiteImage
                src={content.heroImage}
                zoomable
                alt={`${content.author} — авторская фотография`}
                priority
                className="h-[22rem] w-full object-cover md:h-[30rem]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
        
            </div>
            <p className="mt-3 text-right text-[0.65rem] uppercase tracking-[0.18em] text-muted">
              {content.city || content.author}
            </p>
          </div>
        </div>
      </section>

      {/* Credentials strip */}
      <section className="leather border-y border-clay/20">
        <div className="container-page flex items-center justify-between py-4 text-[0.72rem] uppercase tracking-[0.06em] text-muted flex lg:flex-nowrap items-center justify-between text-[0.65rem] tracking-[0.06em] whitespace-nowrap flex lg:flex-nowrap items-center justify-between text-[0.65rem] tracking-[0.06em] whitespace-nowrap flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-1 text-[0.65rem] tracking-[0.06em] whitespace-nowrap">
          {content.facts.slice(0, 4).map((fact, index) => (
            <span key={fact.label} className="flex items-center flex lg:flex-nowrap items-center justify-between text-[0.65rem] tracking-[0.06em] whitespace-nowrap flex lg:flex-nowrap items-center justify-between text-[0.65rem] tracking-[0.06em] whitespace-nowrap flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-1 text-[0.65rem] tracking-[0.06em] whitespace-nowrap">
              {index > 0 ? (
                <span aria-hidden="true" className="text-line">
                  ·
                </span>
              ) : null}
              <span>{fact.label}</span>
            </span>
          ))}
        </div>
      </section>

      {/* Poem of the day */}
      {activeDaily ? (
        <section className="border-b border-line bg-paper-2/40">
          <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <p className="eyebrow">{kindLabel(activeDaily.kind)} дня</p>
              <h2 className="mt-4 font-display text-[2.6rem] leading-[1.02] text-ink md:text-[3.4rem]">
                <Link href={`/poems/${activeDaily.slug}`} className="transition-colors hover:text-clay">
                  {activeDaily.title}
                </Link>
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.14em] text-muted">
                {activeDaily.year ? <span>{activeDaily.year}</span> : null}
                {activeDaily.collectionTitle ? (
                  <>
                    <span aria-hidden="true" className="text-line">
                      /
                    </span>
                    <span className="normal-case tracking-normal text-clay/80">
                      {activeDaily.collectionTitle}
                    </span>
                  </>
                ) : null}
              </div>

              <div className="poem-text mt-8 max-w-xl">{activeDailyLines}</div>

              <Link
                href={`/poems/${activeDaily.slug}`}
                className="link-quiet mt-8 inline-block text-sm text-clay"
              >
                Читать полностью →
              </Link>
            </div>

            <div className="lg:col-span-5 lg:pl-8">
              <div className="leather-panel p-8">
                <p className="eyebrow">Навигатор по архиву</p>
                <p className="mt-4 font-display text-2xl leading-snug text-ink">
                  «Стихи не спорят с тишиной — они её продолжают».
                </p>
                <p className="mt-3 text-xs uppercase tracking-[0.16em] text-muted">
                  из записных книжек
                </p>
                <div className="mt-7 flex flex-col gap-3">
                  <Link
                    href="/collections"
                    className="flex items-center justify-between border border-line px-4 py-3 text-sm text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    Книги и сборники
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/years"
                    className="flex items-center justify-between border border-line px-4 py-3 text-sm text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    Читать по годам
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={`/poems?kind=${activeDaily.kind}`}
                    className="flex items-center justify-between border border-line px-4 py-3 text-sm text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    Все тексты этого жанра
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <div className="frame-ornate mt-6 hidden p-2 lg:block">
                {content.navLink ? (
                    <a href={content.navLink} target="_blank" rel="noopener noreferrer" className="block transition-opacity hover:opacity-90">
                      <SiteImage
                  src={content.navImage}
                      hoverZoom
                  alt="Рабочий стол поэта: тетрадь, перо и старые книги"
                  className="h-40 w-full border border-line object-cover"
                  sizes="(max-width: 1024px) 100vw, 30vw"
                />
                    </a>
                  ) : (
                    <SiteImage
                  src={content.navImage}
                  alt="Рабочий стол поэта: тетрадь, перо и старые книги"
                  className="h-40 w-full border border-line object-cover"
                  sizes="(max-width: 1024px) 100vw, 30vw"
                />
                  )}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Latest works */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow="Из последнего"
          title="Стихи"
          description="Новые тексты и то, что возвращается к читателю чаще всего. Каждое стихотворение можно открыть отдельной страницей — с датой, книгой и историей создания."
          action={{ href: "/poems", label: "Все тексты архива →" }}
        />
        {latestWorks.length === 0 ? (
          <div className="border border-dashed border-line bg-white/[0.025] px-6 py-14 text-center">
            <p className="font-display text-2xl text-ink">Архив пополняется</p>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted">
              Первые стихи появятся здесь после публикации. Тем временем можно посмотреть
              биографию или написать автору.
            </p>
            <Link
              href="/contacts"
              className="mt-5 inline-block border border-clay/40 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-clay transition-colors hover:bg-clay hover:text-paper"
            >
              Написать автору
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {homePoems.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}

        {homeProse.length > 0 ? (
          <div className="mt-16 border-t border-line pt-12">
            <SectionHeading
              eyebrow="Прозаический раздел"
              title="Проза, эссе и статьи"
              action={{ href: "/poems?kind=essay", label: "Вся проза и эссе →" }}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {homeProse.map((work) => (
                <WorkCard key={work.id} work={work} />
              ))}
            </div>
          </div>
        ) : null}

        {tags.length > 0 ? (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
            <span className="mr-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
              Темы
            </span>
            {tags.map((tag) => (
              <Link
                key={tag.tag}
                href={`/poems?tag=${encodeURIComponent(tag.tag)}`}
                className="border border-line px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-clay hover:text-clay"
              >
                {tag.tag}
                <span className="ml-1.5 text-muted">{tag.count}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* Collections */}
      <section className="border-y border-line bg-paper-2/40">
        <div className="container-page py-16 lg:py-24">
          <SectionHeading
            eyebrow="Архив по книгам"
            title="Книги и сборники"
            description="Тексты сгруппированы так же, как они выходили в книгах. Внутри каждого сборника — стихи, эссе и циклы, объединённые временем и темой."
            action={{ href: "/collections", label: "Все сборники →" }}
          />
          {collections.length === 0 ? (
            <p className="border border-dashed border-line bg-white/[0.025] px-6 py-12 text-center text-sm text-muted">
              Сборники появятся, когда автор объединит тексты в книгу, цикл или раздел.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {collections.slice(0, 3).map((collection) => (
                <CollectionCard key={collection.id} collection={collection} authorLabel={content.author} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Years timeline */}
      <section className="container-page py-16 lg:py-24">
        <SectionHeading
          eyebrow="Хронология"
          title="Читать по годам"
          description="Если вы знаете, когда стихотворение было написано, — этот способ самый быстрый. Годы собраны в один маршрут от первых опытов до последних текстов."
          action={{ href: "/years", label: "Открыть хронологию →" }}
        />
        {years.length === 0 ? (
          <p className="border border-dashed border-line bg-white/[0.025] px-6 py-10 text-center text-sm text-muted">
            Хронология появится вместе с первыми опубликованными текстами.
          </p>
        ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {years.slice(0, 8).map((row) => (
            <Link
              key={row.year}
              href={`/years#${row.year}`}
              className="card-lift group flex items-baseline justify-between border border-line bg-white/[0.03] px-5 py-4"
            >
              <span className="font-display text-2xl text-ink transition-colors group-hover:text-clay">
                {row.year}
              </span>
              <span className="text-xs text-muted">
                {row.count} {pluralRu(row.count, ["текст", "текста", "текстов"])}
              </span>
            </Link>
          ))}
        </div>
        )}
      </section>

      {/* Gallery teaser */}
      {photos.length > 0 ? (
        <section className="border-y border-line bg-paper-2/40">
          <div className="container-page py-16 lg:py-24">
            <SectionHeading
              eyebrow="Фотоархив"
              title="Галерея"
              description="Книги, встречи с читателями, дороги и лица — снимки с подписями."
              action={{ href: "/gallery", label: "Все альбомы →" }}
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
              {photos.map((photo) => (
                <Link
                  key={photo.id}
                  href={photo.albumSlug ? `/gallery/${photo.albumSlug}` : "/gallery"}
                  className="group relative aspect-square overflow-hidden border border-line bg-paper-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/media/${photo.mediaId}`}
                    alt={photo.caption ?? photo.albumTitle ?? "Фотография"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted">
              Нажмите на снимок, чтобы открыть альбом
            </p>
          </div>
        </section>
      ) : null}


      {/* Publications + CTA */}
      {/* About */}
      <section className="border-y border-line bg-paper-2/40">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-5">
            <div className="frame-ornate relative p-2">
              <SiteImage
                src={content.aboutImage}
                zoomable
                alt={`Рабочий стол ${content.author}`}
                className="h-72 w-full border border-line object-cover lg:h-[26rem]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute -bottom-4 -right-3 z-10 hidden border border-clay/30 bg-paper px-5 py-3 font-display text-lg italic text-ink md:block">
                «Чтобы попасть в цель, нужно быть самой стрелой!»
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-6">
            <p className="eyebrow">Об авторе</p>
            <h2 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-ink md:text-[3rem]">
              {content.author}
            </h2>
            <p className="mt-2 text-sm uppercase tracking-[0.16em] text-muted">{content.role}</p>

            <div className="prose-literary mt-6 max-w-2xl">
              {content.bio.slice(0, 2).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">
              {content.facts.slice(0, 6).map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[0.7rem] uppercase tracking-[0.14em] text-muted">
                    {fact.year || "факт"}
                  </dt>
                  <dd className="mt-1 text-sm text-ink-2">{fact.label}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 border border-ink/20 px-5 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-clay hover:text-clay"
              >
                Биография и публикации
              </Link>
              <Link
                href="/contacts"
                className="inline-flex items-center gap-3 bg-ink px-5 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
              >
                Написать автору
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Публикации</p>
            <h2 className="mt-3 font-display text-[2.2rem] leading-tight text-ink md:text-[2.6rem]">
              Стихи выходили в журналах и альманахах
            </h2>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {content.publications.length === 0 ? (
                <span className="text-sm text-muted">Публикации не указаны.</span>
              ) : (
                content.publications.map((publication) => (
                  <span key={publication} className="font-display text-xl text-ink-2/80">
                    {publication}
                  </span>
                ))
              )}
            </div>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">
              {content.publications.length === 0
                ? "Список изданий пока пуст — его можно заполнить в кабинете автора, в разделе «Профиль сайта»."
                : "Библиография, премии и список выступлений — в разделе «О поэте». Для изданий и организаторов чтений есть отдельная страница с контактами."}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-line bg-white/[0.035] p-8">
              <p className="eyebrow">Открыт к сотрудничеству</p>
              <p className="mt-4 font-display text-[1.85rem] leading-tight text-ink">
                Приглашение на чтения, публикация, рецензия?
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Напишите несколько слов о задаче — отвечу лично. Тексты с сайта можно
                цитировать со ссылкой на источник.
              </p>
              {content.email ? (
                <a
                  href={`mailto:${content.email}`}
                  className="mt-6 inline-block border-b border-clay/50 pb-1 font-display text-2xl text-clay transition-colors hover:border-clay"
                >
                  {content.email}
                </a>
              ) : (
                <Link
                  href="/contacts"
                  className="mt-6 inline-block border-b border-clay/50 pb-1 font-display text-2xl text-clay transition-colors hover:border-clay"
                >
                  Открыть форму связи
                </Link>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {content.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="border border-line px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
