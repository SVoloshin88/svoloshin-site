"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

type NavItem = { href: string; label: string };

export function MobileNav({ links }: { links: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Закрыть меню" : "Открыть меню"}
        className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line text-[#f0e6d6]"
      >
        <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
          <path d="M0 1h18M0 6h18M0 11h18" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      {mounted && open
        ? createPortal(
            <div
              style={{ backgroundColor: "rgba(0, 0, 0, 0.65)" }}
              className="fixed inset-0 z-[100] flex justify-end"
              onClick={() => setOpen(false)}
              role="dialog"
              aria-modal="true"
            >
              <nav
                style={{ backgroundColor: "#1c140f", color: "#f0e6d6" }}
                className="mt-[4.5rem] mr-4 h-fit max-h-[calc(100vh-5.5rem)] w-64 overflow-y-auto border border-[#b9925f]/45 p-2 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-sm px-3 py-2.5 text-sm text-[#f0e6d6] hover:bg-[#2c2018] hover:text-[#d9b482]"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-2 border-t border-[#f0e6d6]/15 pt-2">
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="block rounded-sm px-3 py-2 text-xs text-[#cbbca7] hover:bg-[#2c2018] hover:text-[#d9b482]"
                  >
                    Кабинет автора
                  </Link>
                </div>
              </nav>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
