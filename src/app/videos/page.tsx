import type { Metadata } from "next";
import { Pool } from "pg";
import { getSiteContent } from "@/lib/site-content";
import { getEmbedUrl } from "@/lib/video-utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    title: `Видео — ${content.author}`,
    description: `Выступления, чтения стихов и видеозаписи — ${content.author}.`,
  };
}

type VideoRow = {
  id: number;
  title: string;
  description: string | null;
  video_url: string;
  year: number | null;
};

export default async function VideosPage() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let videos: VideoRow[] = [];
  try {
    const res = await pool.query("SELECT * FROM videos ORDER BY sort_order ASC, created_at DESC");
    videos = res.rows;
  } catch {
    videos = [];
  } finally {
    await pool.end();
  }

  return (
    <div className="container-page py-14 lg:py-20">
      <header className="max-w-2xl border-b border-line pb-8">
        <p className="eyebrow">Медиаархив</p>
        <h1 className="mt-3 font-display text-[2.8rem] leading-[1.02] text-ink md:text-[3.6rem]">
          Видео и чтения
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Авторское чтение стихов, творческие вечера, интервью и записи выступлений.
        </p>
      </header>

      {videos.length === 0 ? (
        <div className="mt-12 border border-dashed border-line bg-white/[0.03] px-6 py-14 text-center">
          <p className="font-display text-2xl text-ink">Раздел пополняется</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Видеозаписи выступлений и авторских чтений скоро появятся здесь.
          </p>
        </div>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {videos.map((v) => {
            const media = getEmbedUrl(v.video_url);
            return (
              <article key={v.id} className="border border-line bg-white/[0.03] p-5">
                <div className="aspect-video w-full overflow-hidden border border-line bg-[#120d0a]">
                  {media.type === "video" ? (
                    <video src={media.src} controls playsInline preload="metadata" className="h-full w-full object-contain" />
                  ) : (
                    <iframe
                      src={media.src}
                      title={v.title}
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;" referrerPolicy="origin-when-cross-origin"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  )}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl text-ink">{v.title}</h2>
                  {v.year ? <span className="text-xs uppercase tracking-widest text-muted">{v.year}</span> : null}
                </div>
                {v.video_url.startsWith("http") ? (
                  <a
                    href={v.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs text-clay hover:text-ink"
                  >
                    Открыть оригинал →
                  </a>
                ) : null}
                {v.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{v.description}</p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
