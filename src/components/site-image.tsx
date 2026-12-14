"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function SiteImage({
  src,
  alt,
  className,
  priority = false,
  zoomable = false,
  hoverZoom = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  zoomable?: boolean;
  hoverZoom?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!src) return null;

  const cleanClass = (className ?? "")
    .replace(/\bh-\[[^\]]+\]/g, "")
    .replace(/\b(?:md:|lg:|sm:)?h-\d+\b/g, "")
    .replace(/\bobject-cover\b/g, "")
    .trim();

  return (
    <>
      <div
        onClick={zoomable ? () => setOpen(true) : undefined}
        className={
          zoomable
            ? "group relative overflow-hidden cursor-zoom-in"
            : hoverZoom
            ? "group relative overflow-hidden cursor-pointer"
            : "relative overflow-hidden"
        }
      >
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          className={`block w-full h-auto ${
            (zoomable || hoverZoom)
              ? "transition-transform duration-500 ease-out group-hover:scale-105"
              : ""
          } ${cleanClass}`}
        />
      </div>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm cursor-zoom-out"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                }}
                className="fixed right-6 top-6 z-[10000] border border-white/30 bg-black/80 px-4 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-clay hover:text-clay cursor-pointer"
              >
                Закрыть ✕
              </button>
              <img
                src={src}
                alt={alt}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[88vh] max-w-[90vw] border border-clay/40 object-contain shadow-2xl cursor-default"
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
}
