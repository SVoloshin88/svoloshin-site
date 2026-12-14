"use client";

import { useCallback, useEffect, useState } from "react";

export type GalleryItem = {
  id: number;
  mediaId: number;
  caption: string | null;
  width: number | null;
  height: number | null;
};

function ratioOf(item: GalleryItem): string {
  if (item.width && item.height) return `${item.width} / ${item.height}`;
  return "4 / 3";
}

export function PhotoGrid({ photos }: { photos: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const move = useCallback(
    (delta: number) => {
      setActiveIndex((current) => {
        if (current === null) return current;
        const next = (current + delta + photos.length) % photos.length;
        return next;
      });
    },
    [photos.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIndex, close, move]);

  const active = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="masonry">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            style={{ aspectRatio: ratioOf(photo) }}
            className="group relative block w-full overflow-hidden border border-line bg-paper-2 text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/media/${photo.mediaId}`}
              alt={photo.caption ?? "Фотография"}
              loading="lazy"
              className="h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
            {photo.caption ? (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3 text-xs leading-snug text-white opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                {photo.caption}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-[#0b0a08]/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Просмотр фотографии"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 text-white/80">
            <p className="text-xs uppercase tracking-[0.16em] text-white/50">
              {(activeIndex ?? 0) + 1} / {photos.length}
            </p>
            <button
              type="button"
              onClick={close}
              className="border border-white/25 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-white/70 transition-colors hover:border-clay-2 hover:text-clay-2"
            >
              Закрыть ✕
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Предыдущая фотография"
              className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-white/20 bg-black/40 text-white/70 transition-colors hover:border-clay-2 hover:text-clay-2 md:left-6"
            >
              ←
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/media/${active.mediaId}`}
              alt={active.caption ?? "Фотография"}
              className="max-h-full max-w-full object-contain"
            />
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Следующая фотография"
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-white/20 bg-black/40 text-white/70 transition-colors hover:border-clay-2 hover:text-clay-2 md:right-6"
            >
              →
            </button>
          </div>

          {active.caption ? (
            <p className="px-6 pb-6 text-center font-display text-lg italic text-white/80">
              {active.caption}
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
