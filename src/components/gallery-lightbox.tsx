"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type GalleryPhotoItem = {
  id: number | string;
  url: string;
  caption?: string | null;
};

export function GalleryLightbox({ photos }: { photos: GalleryPhotoItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);
  const current = index !== null ? photos[index] : null;

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, photos.length]);

  return (
    <>
      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {photos.map((photo, idx) => (
          <figure
            key={photo.id}
            className="break-inside-avoid border border-line bg-white/[0.03] p-2.5"
          >
            <button
              type="button"
              onClick={() => setIndex(idx)}
              className="group block w-full cursor-zoom-in overflow-hidden bg-black/20 text-left"
            >
              <img
                src={photo.url}
                alt={photo.caption ?? ""}
                loading="lazy"
                className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </button>
            {photo.caption ? (
              <figcaption className="mt-2.5 px-1 text-xs leading-relaxed text-muted">
                {photo.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {current && typeof document !== "undefined"
        ? createPortal(
            <div
              onClick={() => {
                if (swipedRef.current) {
                  swipedRef.current = false;
                  return;
                }
                setIndex(null);
              }}
              onTouchStart={(e) => {
                const t = e.touches[0];
                touchStartRef.current = t ? { x: t.clientX, y: t.clientY } : null;
                swipedRef.current = false;
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                touchStartRef.current = null;
                const t = e.changedTouches[0];
                if (!start || !t || photos.length <= 1) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
                  swipedRef.current = true;
                  setIndex((i) =>
                    i === null
                      ? null
                      : dx < 0
                        ? (i + 1) % photos.length
                        : (i - 1 + photos.length) % photos.length
                  );
                }
              }}
              className="fixed inset-0 z-[9999] flex touch-pan-y flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm md:p-8"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIndex(null);
                }}
                className="fixed right-5 top-5 z-[10000] cursor-pointer border border-white/30 bg-black/80 px-4 py-2 text-xs uppercase tracking-widest text-white hover:border-clay hover:text-clay"
              >
                Закрыть ✕
              </button>

              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
                    }}
                    className="fixed left-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIndex((i) => (i === null ? null : (i + 1) % photos.length));
                    }}
                    className="fixed right-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay"
                  >
                    ›
                  </button>
                </>
              ) : null}

              <img
                src={current.url}
                alt={current.caption ?? ""}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[80vh] max-w-[88vw] border border-clay/40 object-contain shadow-2xl"
              />
              {current.caption ? (
                <p
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 max-w-2xl text-center text-sm text-paper/90"
                >
                  {current.caption}
                </p>
              ) : null}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
