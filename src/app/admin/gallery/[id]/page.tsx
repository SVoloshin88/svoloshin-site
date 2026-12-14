import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAlbumById, getAlbumPhotos } from "@/lib/data";
import {
  addPhotos,
  deleteAlbum,
  deletePhoto,
  makeCover,
  saveAlbum,
  updatePhoto,
} from "../../actions";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  saved?: string;
  added?: string;
  updated?: string;
  deleted?: string;
  cover?: string;
  error?: string;
}>;

export default async function AdminAlbumPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const albumId = Number(id);
  if (!Number.isFinite(albumId)) notFound();

  const album = await getAlbumById(albumId);
  if (!album) notFound();
  const photos = await getAlbumPhotos(albumId);

  return (
    <div className="space-y-6">
      <header>
        <nav className="text-xs text-muted">
          <Link href="/admin/gallery" className="hover:text-clay">
            Галерея
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-2">{album.title}</span>
        </nav>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[2.4rem] leading-tight text-ink">{album.title}</h1>
            <p className="mt-1 text-sm text-muted">
              {photos.length} фото · адрес: /gallery/{album.slug}
            </p>
          </div>
          <Link
            href={`/gallery/${album.slug}`}
            target="_blank"
            className="border border-line px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
          >
            На сайте ↗
          </Link>
        </div>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">Альбом сохранён.</p>
      ) : null}
      {sp.added ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Загружено фотографий: {sp.added}. Подпишите их ниже — подписи видны на сайте.
        </p>
      ) : null}
      {sp.updated || sp.cover ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Изменения сохранены.
        </p>
      ) : null}
      {sp.deleted ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">Фотография удалена.</p>
      ) : null}
      {sp.error === "nofiles" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Выберите хотя бы один файл.
        </p>
      ) : null}
      {sp.error === "upload" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Часть файлов не загрузилась: подойдут JPG, PNG, WebP или AVIF до 8 МБ.
        </p>
      ) : null}

      <section className="border border-line bg-white/[0.04] p-6">
        <h2 className="font-display text-xl text-ink">Загрузить фотографии</h2>
        <p className="mt-1 text-xs text-muted">
          Можно выбрать сразу несколько файлов (до 8 МБ каждый). Они появятся в альбоме в порядке
          загрузки.
        </p>
        <form action={addPhotos} encType="multipart/form-data" className="mt-4 flex flex-wrap items-end gap-3">
          <input type="hidden" name="albumId" value={album.id} />
          <input
            name="photos"
            type="file"
            accept="image/*"
            multiple
            required
            className="w-full max-w-md text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-4 file:py-2.5 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
          />
          <button
            type="submit"
            className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            Загрузить
          </button>
        </form>
      </section>

      <section>
        <h2 className="font-display text-xl text-ink">Фотографии в альбоме</h2>
        {photos.length === 0 ? (
          <p className="mt-3 border border-dashed border-line bg-white/[0.035] px-6 py-10 text-center text-sm text-muted">
            Пока пусто — загрузите первые снимки формой выше.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article key={photo.id} className="border border-line bg-white/[0.045]">
                <div
                  className="relative bg-paper-3"
                  style={{
                    aspectRatio:
                      photo.width && photo.height
                        ? `${photo.width} / ${photo.height}`
                        : "4 / 3",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/media/${photo.mediaId}`}
                    alt={photo.caption ?? album.title}
                    className="h-auto w-full object-contain"
                    loading="lazy"
                  />
                  {album.coverMediaId === photo.mediaId ? (
                    <span className="absolute left-2 top-2 bg-clay px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-paper">
                      обложка
                    </span>
                  ) : null}
                </div>
                <div className="space-y-2 p-4">
                  <form action={updatePhoto} className="space-y-2">
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="albumId" value={album.id} />
                    <input
                      name="caption"
                      defaultValue={photo.caption ?? ""}
                      placeholder="Подпись к фото"
                      className="field !py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        name="sortOrder"
                        type="number"
                        defaultValue={photo.sortOrder}
                        aria-label="Порядок"
                        className="field !w-24 !py-2 text-sm"
                      />
                      <button
                        type="submit"
                        className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                      >
                        Сохранить
                      </button>
                    </div>
                  </form>
                  <div className="flex flex-wrap gap-2 border-t border-line pt-2">
                    {album.coverMediaId !== photo.mediaId ? (
                      <form action={makeCover}>
                        <input type="hidden" name="albumId" value={album.id} />
                        <input type="hidden" name="mediaId" value={photo.mediaId} />
                        <button
                          type="submit"
                          className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                        >
                          Сделать обложкой
                        </button>
                      </form>
                    ) : null}
                    <form action={deletePhoto}>
                      <input type="hidden" name="id" value={photo.id} />
                      <input type="hidden" name="albumId" value={album.id} />
                      <button
                        type="submit"
                        className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                      >
                        Удалить
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="border border-line bg-white/[0.04] p-6">
        <h2 className="font-display text-xl text-ink">Настройки альбома</h2>
        <form action={saveAlbum} encType="multipart/form-data" className="mt-4 space-y-4">
          <input type="hidden" name="id" value={album.id} />
          <input type="hidden" name="coverMediaId" value={album.coverMediaId ?? ""} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="title" className="field-label">
                Название
              </label>
              <input id="title" name="title" defaultValue={album.title} required className="field" />
            </div>
            <div>
              <label htmlFor="year" className="field-label">
                Год
              </label>
              <input id="year" name="year" defaultValue={album.year ?? ""} className="field" />
            </div>
            <div>
              <label htmlFor="status" className="field-label">
                Статус
              </label>
              <select id="status" name="status" defaultValue={album.status} className="field">
                <option value="published">Показывать на сайте</option>
                <option value="draft">Черновик</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="field-label">
                Описание
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={album.description ?? ""}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="slug" className="field-label">
                Адрес (slug)
              </label>
              <input
                id="slug"
                name="slug"
                defaultValue={album.slug}
                className="field font-mono text-sm"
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
                defaultValue={album.sortOrder}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="coverFile" className="field-label">
                Заменить обложку файлом
              </label>
              <input
                id="coverFile"
                name="coverFile"
                type="file"
                accept="image/*"
                className="w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" name="removeCover" className="h-4 w-4 accent-[#a8542f]" />
              Убрать обложку
            </label>
            <div className="md:col-span-2 flex flex-wrap gap-3">
              <input type="hidden" name="removeCover" value="off" />
              <button
                type="submit"
                className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
              >
                Сохранить альбом
              </button>
            </div>
          </div>
        </form>
      </section>

      <form
        action={deleteAlbum}
        className="flex flex-wrap items-center justify-between gap-4 border border-clay/25 bg-clay/5 p-5"
      >
        <input type="hidden" name="id" value={album.id} />
        <div>
          <p className="text-sm font-medium text-ink">Удалить альбом</p>
          <p className="text-xs text-muted">Вместе с альбомом удалятся все его фотографии.</p>
        </div>
        <button
          type="submit"
          className="border border-clay/40 px-5 py-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-clay transition-colors hover:bg-clay hover:text-paper"
        >
          Удалить альбом
        </button>
      </form>
    </div>
  );
}
