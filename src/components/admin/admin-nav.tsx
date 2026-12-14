"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/works", label: "Тексты" },
  { href: "/admin/collections", label: "Сборники" },
  { href: "/admin/import", label: "Загрузить пачкой" },
  { href: "/admin/gallery", label: "Галерея" },
  { href: "/admin/videos", label: "Видео" },
  { href: "/admin/books", label: "Книги PDF" },
  { href: "/admin/profile", label: "Профиль сайта" },
  { href: "/admin/messages", label: "Сообщения" },
  { href: "/admin/help", label: "Инструкция" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="container-page flex flex-wrap gap-1 pb-0">
      {links.map((link) => {
        const active =
          link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`border-b-2 px-3 py-2.5 text-[0.75rem] uppercase tracking-[0.14em] transition-colors ${
              active
                ? "border-clay-2 text-ink"
                : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
