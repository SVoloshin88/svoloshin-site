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
  const [entered, setEntered] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dir, setDir] = useState<-1 | 0 | 1>(0);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);
  const current = index !== null ? photos[index] : null;

  const step = (nextDir: -1 | 1) => {
    if (photos.length <= 1) return;
    setDir(nextDir);
    setDragX(0);
    setIndex((i) => (i === null ? null : (i + nextDir + photos.length) % photos.length));
  };

  useEffect(() => {
    if (index === null) {
      setEntered(false);
      setDragX(0);
      setDir(0);
      return;
    }
    const raf = requestAnimationFrame(() => setEntered(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, photos.length]);

  const slideAnim =
    dir === 1
      ? "lbInRight 260ms cubic-bezier(0.22,1,0.36,1) both"
      : dir === -1
        ? "lbInLeft 260ms cubic-bezier(0.22,1,0.36,1) both"
        : "lbZoomIn 220ms cubic-bezier(0.22,1,0.36,1) both";

  return (
    <>
      <style>{`
        @keyframes lbInRight {
          from { opacity: 0.4; transform: translate3d(38px,0,0); }
          to { opacity: 1; transform: translate3d(0,0,0); }
        }
        @keyframes lbInLeft {
          from { opacity: 0.4; transform: translate3d(-38px,0,0); }
          to { opacity: 1; transform: translate3d(0,0,0); }
        }
        @keyframes lbZoomIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {photos.map((photo, idx) => (
          <figure
            key={photo.id}
            className="break-inside-avoid border border-line bg-white/[0.03] p-2.5 transition-transform duration-200 active:scale-[0.98]"
          >
            <button
              type="button"
              onClick={() => {
                setDir(0);
                setIndex(idx);
              }}
              className="group block w-full cursor-zoom-in overflow-hidden bg-black/20 text-left"
            >
              <img
                src={photo.url}
                alt={photo.caption ?? ""}
                loading="lazy"
                className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] group-active:scale-[1.04]"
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
                touchRef.current = t ? { x: t.clientX, y: t.clientY } : null;
                swipedRef.current = false;
              }}
              onTouchMove={(e) => {
                const s = touchRef.current;
                const t = e.touches[0];
                if (!s || !t || photos.length <= 1) return;
                const dx = t.clientX - s.x;
                if (Math.abs(dx) > Math.abs(t.clientY - s.y)) setDragX(dx * 0.65);
              }}
              onTouchEnd={(e) => {
                const s = touchRef.current;
                touchRef.current = null;
                const t = e.changedTouches[0];
                if (!s || !t || photos.length <= 1) {
                  setDragX(0);
                  return;
                }
                const dx = t.clientX - s.x;
                if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(t.clientY - s.y)) {
                  swipedRef.current = true;
                  step(dx < 0 ? 1 : -1);
                } else {
                  setDragX(0);
                }
              }}
              style={{ opacity: entered ? 1 : 0, transition: "opacity 200ms ease-out" }}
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
                      step(-1);
                    }}
                    className="fixed left-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      step(1);
                    }}
                    className="fixed right-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay"
                  >
                    ›
                  </button>
                </>
              ) : null}
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  transform: `translate3d(${dragX}px,0,0)`,
                  transition: dragX !== 0 ? "none" : "transform 200ms ease-out",
                }}
              >
                <img
                  key={current.id}
                  src={current.url}
                  alt={current.caption ?? ""}
                  style={{ animation: slideAnim }}
                  className="max-h-[80vh] max-w-[88vw] border border-clay/40 object-contain shadow-2xl"
                />
              </div>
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
