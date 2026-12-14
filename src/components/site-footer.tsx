import Link from "next/link";
import { getYears } from "@/lib/data";
import { getSiteContent } from "@/lib/site-content";

export async function SiteFooter() {
  const [years, content] = await Promise.all([getYears(), getSiteContent()]);
  const latestYears = years.slice(0, 4);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="leather mt-24 border-t border-clay/30 text-ink/70">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center border border-ink/25 font-display text-base text-ink">
              {content.monogram}
            </span>
            <div>
              <p className="font-display text-xl text-ink">{content.author}</p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[0.26em] text-ink/45">
                {content.role}
              </p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink/60">
            Официальный сайт: стихи, книги и эссе. Тексты доступны для чтения и поиска,
            перепечатка — по согласованию с автором.
          </p>
          {content.email ? (
            <a
              href={`mailto:${content.email}`}
              className="mt-6 inline-block border-b border-ink/30 pb-1 font-display text-xl text-ink transition-colors hover:border-clay-2 hover:text-clay-2"
            >
              {content.email}
            </a>
          ) : (
            <Link
              href="/contacts"
              className="mt-6 inline-block border-b border-ink/30 pb-1 font-display text-xl text-ink transition-colors hover:border-clay-2 hover:text-clay-2"
            >
              Написать через форму
            </Link>
          )}
        </div>

        <div className="md:col-span-3">
          <p className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/40">Разделы</p>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              { href: "/poems", label: "Все стихи" },
              { href: "/collections", label: "Книги и сборники" },
              { href: "/years", label: "Хронология" },
              { href: "/gallery", label: "Галерея" },
              { href: "/about", label: "Биография" },
              { href: "/contacts", label: "Связаться" },
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-ink/70 transition-colors hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/40">По годам</p>
          <ul className="mt-5 space-y-3 text-sm">
            {latestYears.length === 0 ? (
              <li className="text-ink/40">пока пусто</li>
            ) : (
              latestYears.map((year) => (
                <li key={year.year}>
                  <Link
                    href={`/years#${year.year}`}
                    className="text-ink/70 transition-colors hover:text-ink"
                  >
                    {year.year} <span className="text-ink/35">· {year.count}</span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="text-[0.65rem] uppercase tracking-[0.26em] text-ink/40">Ещё</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <a href="/rss.xml" className="text-ink/70 transition-colors hover:text-ink">
                RSS-лента
              </a>
            </li>
            <li>
              <a href="/sitemap.xml" className="text-ink/70 transition-colors hover:text-ink">
                Карта сайта
              </a>
            </li>
            {content.socials.slice(0, 2).map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-ink/70 transition-colors hover:text-ink"
                >
                  {social.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/admin" className="text-ink/40 transition-colors hover:text-ink">
                Кабинет автора
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {content.author}. Все тексты — собственность автора.
          </p>
          <p>
            {content.city ? `${content.city} · ` : ""}
            {content.role}
          </p>
        </div>
      </div>
    </footer>
  );
}
