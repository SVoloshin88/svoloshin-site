function makeUrl(origin: string, pathname: string, params?: Record<string, string>): string {
  const u = new URL(origin);
  u.pathname = pathname;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      u.searchParams.set(k, v);
    }
  }
  return u.toString();
}

export function getEmbedUrl(url: string): { type: "iframe" | "video"; src: string } {
  let clean = url.trim();
  const iframeSrc = clean.match(/src=["']([^"']+)["']/i);
  if (iframeSrc) clean = iframeSrc[1].replace(/&amp;/g, "&");
  if (clean.startsWith("//")) clean = "https:" + clean;
  if (clean.startsWith("/") || /\.(mp4|webm|ogg|mov|m4v)(\?.*|#.*)?$/i.test(clean)) {
    return { type: "video", src: clean };
  }
  if (clean.includes("video_ext.php")) {
    try {
      const parsed = new URL(clean);
      if (/^(?:m\.)?vk\.com$/i.test(parsed.hostname)) {
        parsed.hostname = "vkvideo.ru";
      }
      return { type: "iframe", src: parsed.toString() };
    } catch {
      return { type: "iframe", src: clean };
    }
  }
  const yt = clean.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return { type: "iframe", src: makeUrl("https://youtube.com", "/embed/" + yt[1]) };
  const rt = clean.match(/rutube\.ru\/(?:video|shorts|play\/embed)\/([a-zA-Z0-9_-]+)/);
  if (rt) return { type: "iframe", src: makeUrl("https://rutube.ru", "/play/embed/" + rt[1]) };
  const vk = clean.match(/(?:video|clip)(-?\d+)_(\d+)/);
  if (vk) {
    return {
      type: "iframe",
      src: makeUrl("https://vkvideo.ru", "/video_ext.php", { oid: vk[1], id: vk[2], hd: "2" }),
    };
  }
  const vimeo = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { type: "iframe", src: makeUrl("https://vimeo.com", "/video/" + vimeo[1]) };
  const dzen = clean.match(/dzen\.ru\/video\/watch\/([a-zA-Z0-9_-]+)/);
  if (dzen) return { type: "iframe", src: makeUrl("https://dzen.ru", "/embed/" + dzen[1]) };
  const ok = clean.match(/ok\.ru\/(?:video|videoembed)\/(\d+)/);
  if (ok) return { type: "iframe", src: makeUrl("https://ok.ru", "/videoembed/" + ok[1]) };
  return { type: "iframe", src: clean };
}
