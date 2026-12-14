import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Pool } from "pg";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function updateAlbumAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!id || !title) redirect("/admin/gallery/manage");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("UPDATE gallery_albums SET title = $1, description = $2, updated_at = now() WHERE id = $3", [title, description, id]);
  await pool.end();
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/gallery/manage");
  redirect("/admin/gallery/manage?saved=1");
}

async function updatePhotoCaptionAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const caption = String(formData.get("caption") ?? "").trim();
  if (!id) redirect("/admin/gallery/manage");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("UPDATE gallery_photos SET caption = $1 WHERE id = $2", [caption, id]);
  await pool.end();
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/gallery/manage");
  redirect("/admin/gallery/manage?saved=1");
}

async function setAlbumCoverAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const albumId = Number(formData.get("albumId"));
  const mediaId = Number(formData.get("mediaId"));
  if (!albumId || !mediaId) redirect("/admin/gallery/manage");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("UPDATE gallery_albums SET cover_media_id = $1, updated_at = now() WHERE id = $2", [mediaId, albumId]);
  await pool.end();
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/gallery/manage");
  redirect("/admin/gallery/manage?saved=1");
}

export default async function ManageGalleryPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const albums = (await pool.query("SELECT * FROM gallery_albums ORDER BY sort_order ASC, id DESC")).rows;
  const photos = (await pool.query("SELECT p.id, p.album_id, p.media_id, p.caption, '/media/' || m.id::text AS url FROM gallery_photos p JOIN media m ON m.id = p.media_id ORDER BY p.sort_order ASC, p.id ASC")).rows;
  await pool.end();
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="font-display text-[2.2rem] text-ink">Альбомы, подписи и обложки</h1>
        <a href="/admin/gallery" className="text-xs uppercase tracking-widest text-clay hover:text-ink">← Назад</a>
      </header>
      {sp.saved ? <p className="border border-olive/30 bg-olive/10 px-4 py-3 text-sm text-olive">Сохранено.</p> : null}
      {albums.map((album) => {
        const albumPhotos = photos.filter((p) => Number(p.album_id) === Number(album.id));
        return (
          <section key={album.id} className="space-y-5 border border-line bg-white/[0.03] p-6">
            <form action={updateAlbumAction} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={album.id} />
              <input name="title" required defaultValue={album.title ?? ""} className="field" />
              <input name="description" defaultValue={album.description ?? ""} placeholder="Описание альбома" className="field" />
              <div className="md:col-span-2">
                <button type="submit" className="border border-clay/60 bg-clay/15 px-5 py-2 text-xs uppercase tracking-widest text-ink hover:bg-clay hover:text-paper">Сохранить альбом</button>
              </div>
            </form>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {albumPhotos.map((photo) => {
                const isCover = Number(album.cover_media_id) === Number(photo.media_id);
                return (
                  <div key={photo.id} className="space-y-3 border border-line p-3">
                    <img src={photo.url} alt={photo.caption ?? ""} className="block h-auto w-full border border-line/60" />
                    <form action={updatePhotoCaptionAction} className="space-y-2">
                      <input type="hidden" name="id" value={photo.id} />
                      <input name="caption" defaultValue={photo.caption ?? ""} placeholder="Описание к фото" className="field text-xs" />
                      <button type="submit" className="w-full border border-line px-3 py-1.5 text-[0.68rem] uppercase tracking-widest text-ink hover:border-clay hover:text-clay">Сохранить описание</button>
                    </form>
                    <form action={setAlbumCoverAction}>
                      <input type="hidden" name="albumId" value={album.id} />
                      <input type="hidden" name="mediaId" value={photo.media_id} />
                      <button type="submit" disabled={isCover} className="w-full border border-clay/50 px-3 py-1.5 text-[0.68rem] uppercase tracking-widest text-clay hover:bg-clay hover:text-paper disabled:border-olive/50 disabled:text-olive">
                        {isCover ? "✓ Обложка альбома" : "Сделать обложкой альбома"}
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
