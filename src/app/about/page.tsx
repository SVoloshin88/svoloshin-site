import Link from "next/link";
import type { Metadata } from "next";
import { getSiteStats } from "@/lib/data";
import { site } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";
import { SiteImage } from "@/components/site-image";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "О поэте — биография Сергея Волошина",
  description:
    "Биография Сергея Волошина: поэт, член Союза писателей России, автор книг «Тихая вода» и «Письма к северу». Публикации, премии, темы творчества и контакты для изданий.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "Сергей Волошин — биография поэта",
    description:
      "Член Союза писателей России, автор четырёх книг. Биография, публикации, темы творчества.",
    url: `${site.url}/about`,
    images: [{ url: "/images/desk.jpg", width: 1536, height: 1024, alt: "Сергей Волошин" }],
  },
};

function buildFaq(author: string): { question: string; answer: string }[] {
  return [
    {
      question: `Кто такой ${author}?`,
      answer: `${author} — поэт, член Союза писателей России. Пишет стихи, поэмы и эссе о литературе, выступает с чтениями и публикуется в литературной периодике.`,
    },
    {
      question: `Где читать стихи ${author} онлайн?`,
      answer:
        "На этом сайте в разделе «Стихи и проза» опубликован архив: стихотворения, циклы, эссе и статьи. Тексты можно найти по названию, строке, теме, книге или году написания.",
    },
    {
      question: "Можно ли перепечатывать тексты с сайта?",
      answer:
        "Цитирование с указанием автора и ссылкой на страницу текста разрешено. Для полной перепечатки, публикации в журнале или сборнике напишите через форму на странице «Контакты».",
    },
    {
      question: "Как пригласить поэта на чтения?",
      answer:
        "Через контактную форму. Укажите дату, город, формат мероприятия и, если есть, ссылку на площадку. Ответ приходит в течение нескольких дней.",
    },
  ];
}

export default async function AboutPage() {
  const [stats, content] = await Promise.all([getSiteStats(), getSiteContent()]);
  const faq = buildFaq(content.author);

  let pdfBooksCount = 0;
  try {
    const { pool } = await import("@/db");
    const res = await pool.query("SELECT COUNT(*)::int AS count FROM pdf_books");
    pdfBooksCount = Number(res.rows?.[0]?.count ?? 0);
  } catch {
    pdfBooksCount = 0;
  }
  const manualBooksCount = content.booksCount.trim();
  const displayedBooksCount = manualBooksCount !== "" ? manualBooksCount : stats.collections + pdfBooksCount;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "О поэте", href: "/about" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: `${content.author} — биография`,
            url: `${site.url}/about`,
            mainEntity: { "@id": `${site.url}/#person` },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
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
            <span className="text-ink-2">О поэте</span>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <p className="eyebrow">Об авторе</p>
              <h1 className="mt-3 font-display text-[clamp(2.8rem,7vw,4.4rem)] leading-[0.94] text-ink">
                {content.author}
              </h1>
              <p className="mt-5 text-sm uppercase tracking-[0.18em] text-muted">{content.role}</p>
              <div className="prose-literary mt-6 max-w-xl">
                {content.bio.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="frame-ornate relative p-2">
                <div className="absolute -left-3 -top-3 hidden h-full w-full border border-clay/30 md:block" />
                <SiteImage
                  src={content.aboutImage}
              zoomable
                  alt={`${content.author} — фотография`}
                  priority
                  className="relative h-80 w-full object-cover lg:h-[26rem]"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>
              <p className="mt-3 text-right text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                {content.city || content.heroCaption || content.author}
              </p>
              <dl className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-t border-line pt-6">
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Текстов</dt>
                  <dd className="mt-1 font-display text-2xl text-ink sm:text-3xl">{stats.works}</dd>
                </div>
                <div>
                  <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Книг</dt>
                  <dd className="mt-1 font-display text-2xl text-ink sm:text-3xl">{displayedBooksCount}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[0.62rem] uppercase tracking-[0.2em] text-muted">Города</dt>
                  <dd className="mt-1 break-words font-display text-xl leading-tight text-ink sm:text-2xl">{content.city || "—"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-14 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[2.2rem] leading-tight text-ink">Коротко о главном</h2>
            <p className="mt-6 max-w-2xl font-display text-[1.45rem] leading-snug text-ink-2/85">
              {content.longDescription}
            </p>

            <div className="mt-12">
              <h2 className="font-display text-[2.2rem] leading-tight text-ink">
                Публикации и библиография
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                Стихи и эссе выходили в литературной периодике и коллективных сборниках. Ниже —
                основные издания и книги.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-y border-line py-5">
                {content.publications.length === 0 ? (
                  <span className="text-sm text-muted">
                    Список изданий заполняется в кабинете автора → «Профиль сайта».
                  </span>
                ) : (
                  content.publications.map((publication) => (
                    <span key={publication} className="font-display text-xl text-ink-2/85">
                      {publication}
                    </span>
                  ))
                )}
              </div>
              <ol className="mt-6 space-y-4">
                {[
                  { year: "2025", title: "«Записки на полях»", note: "эссе и статьи" },
                  { year: "2024", title: "«Тихая вода»", note: "четвёртая книга стихов" },
                  { year: "2021", title: "«Письма к северу»", note: "книга стихов" },
                  { year: "2017", title: "«Дорога в обратную сторону»", note: "первая книга" },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="flex flex-col gap-1 border-b border-line/70 pb-4 sm:flex-row sm:items-baseline sm:gap-6"
                  >
                    <span className="w-14 shrink-0 text-sm text-clay">{item.year}</span>
                    <span className="font-display text-xl text-ink">{item.title}</span>
                    <span className="text-xs uppercase tracking-[0.14em] text-muted sm:ml-auto">
                      {item.note}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-line bg-white/[0.035] p-7">
              <p className="eyebrow">Официально</p>
              <ul className="mt-5 space-y-4 text-sm text-ink-2">
                {content.facts.map((fact) => (
                  <li key={fact.label} className="border-b border-line/70 pb-4 last:border-0 last:pb-0">
                    {fact.year ? (
                      <span className="block text-[0.65rem] uppercase tracking-[0.18em] text-muted">
                        {fact.year}
                      </span>
                    ) : null}
                    <span className="mt-1 block">{fact.label}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 border-t border-line pt-6">
                <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Ссылки</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {content.socials.length === 0 ? (
                    <span className="text-xs text-muted">Ссылки не указаны.</span>
                  ) : null}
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

              <div className="mt-7 border-t border-line pt-6">
                <p className="font-display text-xl leading-snug text-ink">
                  «Поэзия начинается там, где человек согласен говорить тихо».
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
                  из интервью
                </p>
              </div>

              <Link
                href="/contacts"
                className="mt-7 inline-flex items-center gap-2 bg-ink px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
              >
                Написать автору
              </Link>
            </div>
          </aside>
        </div>

        <section className="mt-16 border-t border-line pt-12">
          <h2 className="font-display text-[2.2rem] leading-tight text-ink">Частые вопросы</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {faq.map((item) => (
              <details
                key={item.question}
                className="group border border-line bg-white/[0.03] p-5 open:bg-white/[0.06]"
              >
                <summary className="flex cursor-pointer items-start justify-between gap-4 font-display text-lg text-ink [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="mt-1 text-clay transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-2/80">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
