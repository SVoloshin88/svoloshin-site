import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getGalleryAlbums } from "@/lib/data";
import { saveAlbum } from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ saved?: string; deleted?: string; error?: string }>;

export default async function AdminGalleryPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const [albums, sp] = await Promise.all([getGalleryAlbums(true), searchParams]);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Фотографии</p>
        <div className="flex items-baseline flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-1 text-[0.65rem] whitespace-nowrap"><h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Галерея</h1><a href="/admin/gallery/manage" className="border border-clay/50 px-4 py-2 text-xs uppercase tracking-widest text-clay hover:bg-clay hover:text-paper">Редактировать альбомы и подписи →</a></div>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Альбомы для фотографий: обложки книг, встречи с читателями, поездки, портреты. Внутри
          альбома можно загрузить сразу несколько снимков и подписать каждый.
        </p>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Альбом сохранён.
        </p>
      ) : null}
      {sp.deleted ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Альбом и его фотографии удалены.
        </p>
      ) : null}
      {sp.error === "required" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Название альбома обязательно.
        </p>
      ) : null}
      {sp.error === "upload" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Файл не загрузился: подойдут JPG, PNG, WebP или AVIF до 8 МБ.
        </p>
      ) : null}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl text-ink">Альбомы</h2>
          <Link href="/gallery" target="_blank" className="text-xs uppercase tracking-[0.14em] text-clay">
            Как выглядит на сайте ↗
          </Link>
        </div>

        {albums.length === 0 ? (
          <p className="mt-3 border border-dashed border-line bg-white/[0.035] px-6 py-10 text-center text-sm text-muted">
            Пока нет альбомов. Создайте первый в форме ниже — например «Встречи с читателями».
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <article key={album.id} className="border border-line bg-white/[0.045]">
                <div className="relative  bg-paper-3 leather">
                  <Link
                    href={`/admin/gallery/${album.id}`}
                    className="admin-album-cover-link group block overflow-hidden cursor-pointer [&_img]:transition-transform [&_img]:duration-500 [&_img]:ease-out group-hover:[&_img]:scale-[1.03]"
                  >
                    {album.coverMediaId ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/media/${album.coverMediaId}`}
                      alt={album.title}
                      className="h-auto w-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-3xl text-muted">
                      {album.title.slice(0, 2)}
                    </div>
                  )}
                  </Link>
                  <span className="absolute left-2 top-2 border border-paper/30 bg-black/65 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-white">
                    {album.status === "published" ? "на сайте" : "черновик"}
                  </span>
                </div>
                <div className="p-4">
                  <Link
                    href={`/admin/gallery/${album.id}`}
                    className="font-display text-xl text-ink hover:text-clay"
                  >
                    {album.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    {album.year ?? "год не указан"} · {album.photoCount}{" "}
                    {album.photoCount === 1 ? "фото" : album.photoCount < 5 ? "фото" : "фото"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/gallery/${album.id}`}
                      className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                    >
                      Фото и обложка
                    </Link>
                    <Link
                      href={`/gallery/${album.slug}`}
                      target="_blank"
                      className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                    >
                      Открыть ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl text-ink">Новый альбом</h2>
        <form
          action={saveAlbum}
          encType="multipart/form-data"
          className="mt-3 space-y-4 border border-line bg-white/[0.04] p-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="title" className="field-label">
                Название *
              </label>
              <input
                id="title"
                name="title"
                required
                placeholder="Встречи с читателями"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="year" className="field-label">
                Год
              </label>
              <input id="year" name="year" inputMode="numeric" pattern="\d{4}" className="field" />
            </div>
            <div>
              <label htmlFor="status" className="field-label">
                Статус
              </label>
              <select id="status" name="status" defaultValue="published" className="field">
                <option value="published">Показывать на сайте</option>
                <option value="draft">Черновик</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="field-label">
                Описание
              </label>
              <textarea id="description" name="description" rows={3} className="field resize-y" />
            </div>
            <div>
              <label htmlFor="coverFile" className="field-label">
                Обложка альбома
              </label>
              <input
                id="coverFile"
                name="coverFile"
                type="file"
                accept="image/*"
                className="w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
              />
            </div>
            <div>
              <label htmlFor="sortOrder" className="field-label">
                Порядок вывода
              </label>
              <input
                id="sortOrder"
                name="sortOrder"
                type="number"
                defaultValue={0}
                className="field"
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            Создать и добавить фото
          </button>
        </form>
      </section>
    </div>
  );
}
