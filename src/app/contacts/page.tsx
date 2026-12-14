import Link from "next/link";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { contactNote } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    title: `Контакты — связаться с ${content.author}`,
    description: `Контакты поэта ${content.author}: форма обратной связи. Приглашения на чтения, публикации, перепечатка стихов и рецензии.`,
    alternates: { canonical: "/contacts" },
    openGraph: {
      title: `Связаться с ${content.author}`,
      description: "Форма обратной связи для изданий, организаторов чтений и читателей.",
      url: `${contentUrl()}/contacts`,
    },
  };
}

function contentUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export default async function ContactsPage() {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", href: "/" },
            { name: "Контакты", href: "/contacts" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: "Контакты Сергея Волошина",
            url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/contacts`,
            mainEntity: { "@id": `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/#person` },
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
            <span className="text-ink-2">Контакты</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <p className="eyebrow">Связь</p>
            <h1 className="mt-3 font-display text-[2.8rem] leading-[0.98] text-ink md:text-[3.6rem]">
              Написать автору
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">{contactNote}</p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[1.9rem] leading-tight text-ink">Форма обращения</h2>
            <p className="mt-2 text-sm text-muted">
              Сообщение попадёт в личный кабинет автора. Ответ придёт на указанную почту.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-line bg-white/[0.035] p-7">
              <p className="eyebrow">Напрямую</p>
              {content.email ? (
                <a
                  href={`mailto:${content.email}`}
                  className="mt-4 block break-all font-display text-2xl text-clay transition-colors hover:text-ink"
                >
                  {content.email}
                </a>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Электронная почта появится здесь, как только автор добавит её в профиле. Пока
                  используйте форму — сообщение попадёт в личный кабинет.
                </p>
              )}
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted">
                {content.city ? `${content.city} · ` : ""}
                {content.role}
              </p>

              <div className="mt-7 border-t border-line pt-6">
                <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Соцсети</p>
                <ul className="mt-3 space-y-3 text-sm">
                  {content.socials.length === 0 ? (
                    <li className="text-muted">Ссылки не указаны.</li>
                  ) : null}
                  {content.socials.map((social) => (
                    <li key={social.label} className="flex items-center justify-between gap-4">
                      <a
                        href={social.href}
                        target="_blank"
                        rel="me noopener noreferrer"
                        className="text-ink-2 transition-colors hover:text-clay"
                      >
                        {social.label}
                      </a>
                      <span className="text-xs text-muted">{social.note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink-2/80">
                <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                  Для изданий
                </p>
                <p className="mt-3">
                  При перепечатке укажите автора и ссылку на страницу текста. Фотографии и
                  биографическую справку можно запросить письмом.
                </p>
              </div>

              <div className="mt-7 border-t border-line pt-6 text-sm leading-relaxed text-ink-2/80">
                <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Читателям</p>
                <p className="mt-3">
                  Отзывы о стихах тоже важны — они помогают понять, что работает. Спасибо, что
                  читаете.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
