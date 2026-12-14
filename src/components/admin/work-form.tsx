import type { Collection } from "@/db/schema";
import type { WorkListItem } from "@/lib/data";
import { WORK_KINDS } from "@/lib/kinds";
import { deleteWork, saveWork, setDailyWork } from "@/app/admin/actions";

function toDateInputValue(raw?: string | null): string {
  if (!raw) return "";
  const s = raw.trim().toLowerCase();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const months: Record<string, string> = {
    "января": "01", "февраля": "02", "марта": "03", "апреля": "04",
    "мая": "05", "июня": "06", "июля": "07", "августа": "08",
    "сентября": "09", "октября": "10", "ноября": "11", "декабря": "12",
  };
  const m = s.match(/^(\d{1,2})\s+([а-яё]+)\s+(\d{4})$/);
  if (m && months[m[2]]) {
    return `${m[3]}-${months[m[2]]}-${m[1].padStart(2, "0")}`;
  }
  return "";
}

export function WorkForm({
  collections,
  work,
}: {
  collections: Collection[];
  work?: WorkListItem;
}) {
  return (
    <div className="space-y-6">
      <form action={saveWork} className="space-y-8">
        {work ? <input type="hidden" name="id" value={work.id} /> : null}

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Основное</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="title" className="field-label">
                Название *
              </label>
              <input
                id="title"
                name="title"
                required
                defaultValue={work?.title ?? ""}
                placeholder="Например: Утро на Дону"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="kind" className="field-label">
                Жанр
              </label>
              <select id="kind" name="kind" defaultValue={work?.kind ?? "poem"} className="field">
                {WORK_KINDS.map((kind) => (
                  <option key={kind.value} value={kind.value}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="year" className="field-label">
                Год написания
              </label>
              <input
                id="year"
                name="year"
                inputMode="numeric"
                pattern="\d{4}"
                defaultValue={work?.year ?? ""}
                placeholder="2024"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="collectionId" className="field-label">
                Книга / сборник
              </label>
              <select
                id="collectionId"
                name="collectionId"
                defaultValue={work?.collectionId ? String(work.collectionId) : ""}
                className="field"
              >
                <option value="">Без сборника</option>
                {collections.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.title} {collection.year ? `(${collection.year})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="writtenOn" className="field-label">
                Дата написания (календарь)
              </label>
              <input
                id="writtenOn"
                name="writtenOn"
                type="date"
                defaultValue={toDateInputValue(work?.writtenOn)}
                className="field [color-scheme:dark]"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="tags" className="field-label">
                Темы и теги (через запятую)
              </label>
              <input
                id="tags"
                name="tags"
                defaultValue={work?.tags?.join(", ") ?? ""}
                placeholder="Дон, память, тишина"
                className="field"
              />
            </div>
          </div>
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl text-ink">Текст *</h2>
            <p className="text-xs text-muted">
              Пустая строка — строфа. Переносы строк и отступы сохраняются.
            </p>
          </div>
          <textarea
            name="body"
            required
            rows={20}
            defaultValue={work?.body ?? ""}
            placeholder={"Ещё не встало солнце над водой,\nи лодки спят, привязанные к свае…"}
            className="field mt-4 resize-y font-mono text-[0.95rem] leading-[1.75]"
          />
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Подписи и пояснения</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="epigraph" className="field-label">
                Эпиграф
              </label>
              <textarea
                id="epigraph"
                name="epigraph"
                rows={3}
                defaultValue={work?.epigraph ?? ""}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="dedication" className="field-label">
                Посвящение
              </label>
              <textarea
                id="dedication"
                name="dedication"
                rows={3}
                defaultValue={work?.dedication ?? ""}
                className="field resize-y"
                placeholder="Памяти отца"
              />
            </div>
            <div>
              <label htmlFor="annotation" className="field-label">
                Аннотация (показывается на сайте)
              </label>
              <textarea
                id="annotation"
                name="annotation"
                rows={3}
                defaultValue={work?.annotation ?? ""}
                className="field resize-y"
              />
            </div>
            <div>
              <label htmlFor="publishedIn" className="field-label">
                Где впервые опубликовано
              </label>
              <textarea
                id="publishedIn"
                name="publishedIn"
                rows={3}
                defaultValue={work?.publishedIn ?? ""}
                className="field resize-y"
                placeholder="«Наш современник», 2024, № 9"
              />
            </div>
          </div>
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Публикация и поисковики</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="status" className="field-label">
                Статус
              </label>
              <select
                id="status"
                name="status"
                defaultValue={work?.status ?? "published"}
                className="field"
              >
                <option value="published">Опубликовано</option>
                <option value="draft">Черновик (скрыто)</option>
              </select>
            </div>
            <div>
              <label htmlFor="sortOrder" className="field-label">
                Порядок внутри сборника
              </label>
              <input
                id="sortOrder"
                name="sortOrder"
                type="number"
                defaultValue={work?.sortOrder ?? 0}
                className="field"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="slug" className="field-label">
                Адрес страницы (slug)
              </label>
              <input
                id="slug"
                name="slug"
                defaultValue={work?.slug ?? ""}
                placeholder="utro-na-donu"
                className="field font-mono text-sm"
              />
              <p className="mt-1 text-xs text-muted">
                Латиница, без пробелов. Оставьте пустым — адрес создастся из названия. Меняйте
                только у новых текстов, чтобы не ломать ссылки.
              </p>
            </div>
            <div>
              <label htmlFor="seoTitle" className="field-label">
                SEO-заголовок (необязательно)
              </label>
              <input
                id="seoTitle"
                name="seoTitle"
                defaultValue={work?.seoTitle ?? ""}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="seoDescription" className="field-label">
                SEO-описание (необязательно)
              </label>
              <input
                id="seoDescription"
                name="seoDescription"
                defaultValue={work?.seoDescription ?? ""}
                className="field"
              />
            </div>
            <label className="flex items-center gap-3 text-sm text-ink-2 md:col-span-2">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={work?.featured ?? false}
                className="h-4 w-4 accent-[#a8542f]"
              />
              Показывать в избранном на главной и в ротации «текст дня»
            </label>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            {work ? "Сохранить изменения" : "Опубликовать текст"}
          </button>
          <a
            href="/admin/works"
            className="border border-line px-6 py-3 text-[0.75rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
          >
            Отмена
          </a>
          {work && work.status === "published" ? (
            <a
              href={`/poems/${work.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs uppercase tracking-[0.14em] text-clay hover:text-ink"
            >
              Открыть на сайте ↗
            </a>
          ) : null}
        </div>
      </form>

      {work ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white/[0.04] p-5">
          <div>
            <p className="text-sm font-medium text-ink">Блок «Текст дня» на главной</p>
            <p className="text-xs text-muted">
              Ставит это стихотворение, эссе или статью в верхний блок дня, не трогая «Избранное».
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <form action={setDailyWork}>
              <input type="hidden" name="id" value={work.id} />
              <button
                type="submit"
                className="border border-clay/50 px-4 py-2 text-[0.7rem] uppercase tracking-[0.14em] text-clay transition-colors hover:bg-clay hover:text-paper"
              >
                Сделать текстом дня
              </button>
            </form>
            <form action={setDailyWork}>
              <input type="hidden" name="id" value="" />
              <button
                type="submit"
                className="border border-line px-4 py-2 text-[0.7rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
              >
                Автовыбор
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {work ? (
        <form
          action={deleteWork}
          className="flex flex-wrap items-center justify-between gap-4 border border-clay/25 bg-clay/5 p-5"
        >
          <input type="hidden" name="id" value={work.id} />
          <div>
            <p className="text-sm font-medium text-ink">Удалить текст</p>
            <p className="text-xs text-muted">
              Действие необратимо. Если нужен черновик — просто смените статус.
            </p>
          </div>
          <button
            type="submit"
            className="border border-clay/40 px-5 py-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-clay transition-colors hover:bg-clay hover:text-paper"
          >
            Удалить навсегда
          </button>
        </form>
      ) : null}
    </div>
  );
}
