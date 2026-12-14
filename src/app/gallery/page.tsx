import Link from "next/link";
import { Pool } from "pg";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const albums = (await pool.query("SELECT a.id, a.slug, a.title, a.description, a.cover_media_id, CASE WHEN m.id IS NOT NULL THEN '/media/' || m.id::text ELSE NULL END AS cover_url FROM gallery_albums a LEFT JOIN media m ON m.id = a.cover_media_id ORDER BY a.sort_order ASC, a.id DESC")).rows;
  const photos = (await pool.query("SELECT p.id, p.album_id, p.media_id, '/media/' || m.id::text AS url FROM gallery_photos p JOIN media m ON m.id = p.media_id ORDER BY p.sort_order ASC, p.id ASC")).rows;
  await pool.end();
  return (
    <div className="container-page py-14 lg:py-20">
      <header className="max-w-2xl border-b border-line pb-8">
        <p className="eyebrow">Фотоархив</p>
        <h1 className="mt-3 font-display text-[2.8rem] leading-[1.02] text-ink md:text-[3.6rem]">Галерея</h1>
        <p className="mt-4 text-sm text-muted">Альбомов: {albums.length} · фотографий: {photos.length}</p>
      </header>
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album) => {
          const albumPhotos = photos.filter((p) => Number(p.album_id) === Number(album.id));
          const cover = album.cover_url || albumPhotos[0]?.url || "";
          const slug = album.slug || String(album.id);
          return (
            <Link key={album.id} href={"/gallery/" + encodeURIComponent(slug)} className="group block border border-line bg-white/[0.03] p-4 transition-all duration-200 hover:border-clay active:scale-[0.98] active:border-clay">
              {cover ? <div className="overflow-hidden bg-black/20"><img src={cover} alt={album.title} className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] group-active:scale-[1.04]" /></div> : null}
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl text-ink group-hover:text-clay">{album.title}</h2>
                <span className="shrink-0 text-xs text-muted">{albumPhotos.length} фото</span>
              </div>
              {album.description ? <p className="mt-1.5 text-sm text-muted">{album.description}</p> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
