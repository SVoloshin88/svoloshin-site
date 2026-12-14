const DEFAULT_PREFIX = "/uploads";

export function resolveGalleryUrl(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) {
    return s;
  }
  if (s.startsWith("/")) {
    return s;
  }
  if (s.includes("/")) {
    return "/" + s.replace(/^\/+/, "");
  }
  return DEFAULT_PREFIX + "/" + s;
}
