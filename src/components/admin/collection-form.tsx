import type { Collection } from "@/db/schema";
import { ACCENTS, COLLECTION_KINDS } from "@/lib/kinds";
import { deleteCollection, saveCollection } from "@/app/admin/actions";

export function CollectionForm({ collection }: { collection?: Collection }) {
  return (
    <div className="space-y-6">
      <form action={saveCollection} className="space-y-6 border border-line bg-white/[0.04] p-6">
        {collection ? <input type="hidden" name="id" value={collection.id} /> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="title" className="field-label">
              Название *
            </label>
            <input
              id="title"
              name="title"
              required
              defaultValue={collection?.title ?? ""}
              placeholder="Тихая вода"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="kind" className="field-label">
              Тип
            </label>
            <select id="kind" name="kind" defaultValue={collection?.kind ?? "book"} className="field">
              {COLLECTION_KINDS.map((kind) => (
                <option key={kind.value} value={kind.value}>
                  {kind.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="year" className="field-label">
              Год
            </label>
            <input
              id="year"
              name="year"
              inputMode="numeric"
              pattern="\d{4}"
              defaultValue={collection?.year ?? ""}
              className="field"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="subtitle" className="field-label">
              Подзаголовок
            </label>
            <input
              id="subtitle"
              name="subtitle"
              defaultValue={collection?.subtitle ?? ""}
              placeholder="четвёртая книга стихов"
              className="field"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="description" className="field-label">
              Описание
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={collection?.description ?? ""}
              className="field resize-y"
            />
          </div>
          <div>
            <label htmlFor="accent" className="field-label">
              Цвет обложки
            </label>
            <select id="accent" name="accent" defaultValue={collection?.accent ?? "clay"} className="field">
              {ACCENTS.map((accent) => (
                <option key={accent.value} value={accent.value}>
                  {accent.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="field-label">
              Статус
            </label>
            <select id="status" name="status" defaultValue={collection?.status ?? "published"} className="field">
              <option value="published">Опубликован</option>
              <option value="draft">Черновик</option>
            </select>
          </div>
          <div>
            <label htmlFor="sortOrder" className="field-label">
              Порядок вывода
            </label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              defaultValue={collection?.sortOrder ?? 0}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="slug" className="field-label">
              Адрес (slug)
            </label>
            <input
              id="slug"
              name="slug"
              defaultValue={collection?.slug ?? ""}
              className="field font-mono text-sm"
              placeholder="tihaya-voda"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            {collection ? "Сохранить" : "Создать сборник"}
          </button>
          <a
            href="/admin/collections"
            className="border border-line px-5 py-3 text-[0.75rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
          >
            Отмена
          </a>
        </div>
      </form>

      {collection ? (
        <form
          action={deleteCollection}
          className="flex flex-wrap items-center justify-between gap-4 border border-clay/25 bg-clay/5 p-5"
        >
          <input type="hidden" name="id" value={collection.id} />
          <div>
            <p className="text-sm font-medium text-ink">Удалить сборник</p>
            <p className="text-xs text-muted">
              Тексты не удалятся — они останутся в архиве без сборника.
            </p>
          </div>
          <button
            type="submit"
            className="border border-clay/40 px-5 py-2.5 text-[0.7rem] uppercase tracking-[0.14em] text-clay transition-colors hover:bg-clay hover:text-paper"
          >
            Удалить
          </button>
        </form>
      ) : null}
    </div>
  );
}
