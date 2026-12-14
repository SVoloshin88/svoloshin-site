"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
export type GalleryPhotoItem = { id: number | string; url: string; caption?: string | null };
const dist = (a: { clientX: number; clientY: number }, b: { clientX: number; clientY: number }) =>
  Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
const CSS =
  "@keyframes lbR{from{opacity:.4;transform:translate3d(28px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}" +
  "@keyframes lbL{from{opacity:.4;transform:translate3d(-28px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}" +
  "@keyframes lbZ{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}";
export function GalleryLightbox({ photos }: { photos: GalleryPhotoItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [snap, setSnap] = useState(false);
  const [dir, setDir] = useState<-1 | 0 | 1>(0);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const startRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinchRef = useRef<{ d: number; s: number } | null>(null);
  const tapRef = useRef(0);
  const touchTsRef = useRef(0);
  const blockRef = useRef(false);
  const current = index !== null ? photos[index] : null;
  const reset = useCallback(() => { setDragX(0); setSnap(false); setScale(1); setPan({ x: 0, y: 0 }); }, []);
  const step = useCallback((d: -1 | 1) => {
    if (photos.length <= 1) return;
    reset(); setDir(d);
    setIndex((i) => (i === null ? null : (i + d + photos.length) % photos.length));
  }, [photos.length, reset]);
  useEffect(() => {
    if (index === null) { setEntered(false); setDir(0); reset(); return; }
    const raf = requestAnimationFrame(() => setEntered(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [index, step, reset]);
  const toggleZoom = () => {
    if (scale > 1.1) { setScale(1); setPan({ x: 0, y: 0 }); }
    else { setDragX(0); setScale(2.4); }
  };
  const anim = dir === 1
    ? "lbR 220ms cubic-bezier(.22,1,.36,1) both"
    : dir === -1
      ? "lbL 220ms cubic-bezier(.22,1,.36,1) both"
      : "lbZ 180ms cubic-bezier(.22,1,.36,1) both";
  const tf = "translate3d(" + (dragX + pan.x) + "px," + pan.y + "px,0) scale(" + scale + ")";
  return (
    <>
      <style>{CSS}</style>
      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {photos.map((photo, idx) => (
          <figure key={photo.id} className="break-inside-avoid border border-line bg-white/[0.03] p-2.5 transition-transform duration-200 active:scale-[0.98]">
            <button type="button" onClick={() => { setDir(0); setIndex(idx); }} className="group block w-full cursor-zoom-in overflow-hidden bg-black/20 text-left">
              <img src={photo.url} alt={photo.caption ?? ""} loading="lazy" className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] group-active:scale-[1.04]" />
            </button>
            {photo.caption ? <figcaption className="mt-2.5 px-1 text-xs leading-relaxed text-muted">{photo.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {current && typeof document !== "undefined" ? createPortal(
        <div
          onClick={() => { if (blockRef.current) { blockRef.current = false; return; } setIndex(null); }}
          onTouchStart={(e) => {
            if (e.touches.length === 2) { startRef.current = null; setSnap(false); setDragX(0); pinchRef.current = { d: dist(e.touches[0], e.touches[1]), s: scale }; return; }
            const t = e.touches[0]; if (!t) return;
            setSnap(false); blockRef.current = false; startRef.current = { x: t.clientX, y: t.clientY, px: pan.x, py: pan.y };
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 2 && pinchRef.current) {
              const ns = Math.min(4, Math.max(1, pinchRef.current.s * (dist(e.touches[0], e.touches[1]) / Math.max(1, pinchRef.current.d))));
              setScale(ns); if (ns <= 1.02) setPan({ x: 0, y: 0 }); return;
            }
            const s = startRef.current, t = e.touches[0]; if (!s || !t) return;
            const dx = t.clientX - s.x, dy = t.clientY - s.y;
            if (scale > 1.02) { setPan({ x: s.px + dx, y: s.py + dy }); return; }
            if (photos.length > 1 && Math.abs(dx) > Math.abs(dy)) setDragX(dx * 0.55);
          }}
          onTouchEnd={(e) => {
            if (e.touches.length < 2) pinchRef.current = null;
            const s = startRef.current; startRef.current = null;
            const t = e.changedTouches[0]; if (!s || !t) return;
            const dx = t.clientX - s.x, dy = t.clientY - s.y;
            if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
              const now = Date.now();
              if (now - tapRef.current < 350) { tapRef.current = 0; touchTsRef.current = now; blockRef.current = true; toggleZoom(); return; }
              tapRef.current = now; return;
            }
            if (scale > 1.02) { blockRef.current = true; return; }
            if (photos.length > 1 && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) { blockRef.current = true; step(dx < 0 ? 1 : -1); }
            else { setSnap(true); setDragX(0); }
          }}
          style={{ opacity: entered ? 1 : 0, transition: "opacity 180ms ease-out", touchAction: "none" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-black/92 p-4 backdrop-blur-sm md:p-8"
        >
          <button type="button" onClick={(e) => { e.stopPropagation(); setIndex(null); }} className="fixed right-5 top-5 z-[10000] cursor-pointer border border-white/30 bg-black/80 px-4 py-2 text-xs uppercase tracking-widest text-white hover:border-clay hover:text-clay">Закрыть ✕</button>
          {photos.length > 1 ? (<>
            <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} className="fixed left-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay">‹</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} className="fixed right-4 top-1/2 z-[10000] -translate-y-1/2 cursor-pointer border border-white/25 bg-black/75 px-3.5 py-2.5 text-lg text-white hover:border-clay hover:text-clay">›</button>
          </>) : null}
          <div onClick={(e) => e.stopPropagation()} onDoubleClick={() => { if (Date.now() - touchTsRef.current > 500) toggleZoom(); }} style={{ transform: tf, transition: snap ? "transform 180ms ease-out" : "none", transformOrigin: "center center", willChange: "transform" }}>
            <img key={current.id} src={current.url} alt={current.caption ?? ""} draggable={false} style={{ animation: anim }} className="max-h-[80vh] max-w-[88vw] select-none border border-clay/40 object-contain shadow-2xl" />
          </div>
          {current.caption ? <p onClick={(e) => e.stopPropagation()} className="mt-3 max-w-2xl text-center text-sm text-paper/90">{current.caption}</p> : null}
        </div>,
        document.body
      ) : null}
    </>
  );
}
