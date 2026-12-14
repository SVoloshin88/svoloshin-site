"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type PdfBookItem = {
  id: number;
  title: string;
  year: number | null;
  description: string | null;
  file_url: string;
  cover_url: string | null;
};

export function BooksShelf({ books }: { books: PdfBookItem[] }) {
  const [active, setActive] = useState<PdfBookItem | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  if (books.length === 0) {
    return <p className="text-sm text-muted">Книги в формате PDF скоро появятся здесь.</p>;
  }

  return (
    <>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <article key={book.id} className="flex flex-col border border-line bg-white/[0.03] p-5">
            <button
              type="button"
              onClick={() => setActive(book)}
              className="group relative block aspect-[3/4] w-full overflow-hidden border border-line bg-black/30 text-left cursor-pointer"
            >
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center transition-transform duration-500 ease-out group-hover:scale-105">
                  <span className="text-[0.65rem] uppercase tracking-[0.22em] text-clay">
                    PDF-издание
                  </span>
                  <span className="mt-3 font-display text-2xl text-ink">{book.title}</span>
                  {book.year ? (
                    <span className="mt-2 text-xs text-muted">{book.year}</span>
                  ) : null}
                </div>
              )}
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3 text-center text-[0.68rem] uppercase tracking-[0.18em] text-paper opacity-90 transition-opacity group-hover:opacity-100">
                Открыть книгу
              </span>
            </button>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl leading-tight text-ink">{book.title}</h2>
              {book.year ? (
                <span className="shrink-0 text-xs text-muted">{book.year}</span>
              ) : null}
            </div>
            {book.description ? (
              <p className="mt-2 text-sm leading-relaxed text-muted">{book.description}</p>
            ) : null}
          </article>
        ))}
      </div>

      {active && typeof document !== "undefined"
        ? createPortal(
            <div
              onClick={() => setActive(null)}
              className="fixed inset-0 z-[9999] flex flex-col bg-black/92 p-4 backdrop-blur-sm md:p-6"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border border-clay/40 bg-[#1a140f] px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-xl text-ink">
                    {active.title} {active.year ? `(${active.year})` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <a
                    href={active.file_url}
                    download
                    className="border border-clay/50 px-4 py-2 text-xs uppercase tracking-[0.14em] text-clay transition-colors hover:bg-clay hover:text-paper"
                  >
                    Скачать PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => setActive(null)}
                    className="cursor-pointer border border-white/30 bg-black/70 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition-colors hover:border-clay hover:text-clay"
                  >
                    Закрыть ✕
                  </button>
                </div>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="mx-auto mt-3 w-full max-w-6xl flex-1 overflow-hidden border border-line bg-white"
              >
                <iframe
                  src={active.file_url}
                  title={active.title}
                  className="h-full w-full border-0"
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
