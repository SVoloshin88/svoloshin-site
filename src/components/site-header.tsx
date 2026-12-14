import Link from "next/link";
import { getSiteContent } from "@/lib/site-content";
import { MobileNav } from "@/components/mobile-nav";

const links = [
  { href: "/about", label: "О поэте" },
  { href: "/poems", label: "Стихи" },
  { href: "/collections", label: "Сборники" },
  { href: "/years", label: "По годам" },
  { href: "/gallery", label: "Галерея" },
  { href: "/videos", label: "Видео" },
  { href: "/books", label: "Книги PDF" },
  { href: "/contacts", label: "Контакты" },
];

export async function SiteHeader() {
  const content = await getSiteContent();

  return (
    <header className="leather sticky top-0 z-50 border-b border-clay/25">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" aria-label="На главную">
          <span className="flex h-10 w-10 items-center justify-center border border-ink/25 font-display text-base tracking-wide text-ink transition-colors group-hover:border-clay group-hover:text-clay">
            {content.monogram}
          </span>
          <span className="leading-none">
            <span className="block font-display text-[1.2rem] tracking-tight text-ink">
              {content.author}
            </span>
            <span className="mt-1 block text-[0.65rem] uppercase tracking-[0.28em] text-muted">
              {content.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Основная навигация">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="link-quiet text-[0.9rem] text-ink-2 transition-colors hover:text-clay"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/poems"
            className="hidden items-center gap-2 border border-clay/30 bg-clay px-4 py-2.5 text-[0.8rem] font-medium uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink sm:inline-flex"
          >
            Читать
          </Link>

          <MobileNav links={links} />
        </div>
      </div>
    </header>
  );
}
