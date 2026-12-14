import Link from "next/link";
import { notFound } from "next/navigation";
import { Pool } from "pg";
import { GalleryLightbox } from "@/components/gallery-lightbox";

export const dynamic = "force-dynamic";

export default async function AlbumPage({ params }: { params: Promise<Record<string, string>> }) {
  const rawKey = decodeURIComponent((await params)["slug"] ?? "");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const album = (await pool.query("SELECT * FROM gallery_albums WHERE slug = $1 OR id::text = $1 LIMIT 1", [rawKey])).rows[0];
  if (!album) { await pool.end(); notFound(); }
  const photos = (await pool.query("SELECT p.id, p.caption, '/media/' || m.id::text AS url FROM gallery_photos p JOIN media m ON m.id = p.media_id WHERE p.album_id = $1 ORDER BY p.sort_order ASC, p.id ASC", [album.id])).rows;
  await pool.end();
  return (
    <div className="container-page py-14 lg:py-20">
      <Link href="/gallery" className="text-xs uppercase tracking-[0.16em] text-clay hover:text-ink">← Все альбомы</Link>
      <header className="mt-4 max-w-2xl border-b border-line pb-8">
        <h1 className="font-display text-[2.6rem] leading-[1.05] text-ink md:text-[3.4rem]">{album.title}</h1>
        {album.description ? <p className="mt-3 text-sm text-muted">{album.description}</p> : null}
      </header>
      <div className="mt-10"><GalleryLightbox photos={photos} /></div>
    </div>
  );
}
