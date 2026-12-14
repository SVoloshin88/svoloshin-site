import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { WORK_KINDS } from "@/lib/kinds";
import { bulkImport } from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ created?: string; error?: string }>;

const example = `### Утро на Дону
Год: 2024
Теги: Дон, утро, дом
Сборник: Тихая вода

Ещё не встало солнце над водой,
и лодки спят, привязанные к свае…

### Октябрь
Год: 2024
Теги: осень, память
Сборник: Тихая вода

Октябрь выходит из лесу,
неся в руках пустой туман.`;

export default async function ImportPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Массовая загрузка</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">
          Загрузить несколько текстов
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Вставьте подборку из тетради или документа. Каждый текст начинается с{" "}
          <span className="font-mono text-ink-2">### Название</span>, затем необязательные строки
          «Год», «Теги», «Сборник» и пустая строка перед текстом.
        </p>
      </header>

      {sp.created ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Готово: добавлено текстов — {sp.created}. Проверьте их в{" "}
          <Link href="/admin/works" className="underline">
            списке
          </Link>
          .
        </p>
      ) : null}
      {sp.error === "format" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Не удалось разобрать ни одного текста. Проверьте формат:{" "}
          <span className="font-mono">### Название</span> и текст после пустой строки.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <form action={bulkImport} className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kind" className="field-label">
                Жанр для всех текстов
              </label>
              <select id="kind" name="kind" defaultValue="poem" className="field">
                {WORK_KINDS.map((kind) => (
                  <option key={kind.value} value={kind.value}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="status" className="field-label">
                Статус после импорта
              </label>
              <select id="status" name="status" defaultValue="draft" className="field">
                <option value="draft">Черновики — проверю вручную</option>
                <option value="published">Сразу опубликовать</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="content" className="field-label">
              Тексты
            </label>
            <textarea
              id="content"
              name="content"
              rows={22}
              required
              placeholder={example}
              className="field resize-y font-mono text-[0.9rem] leading-[1.7]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="bg-ink px-6 py-3 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
            >
              Загрузить в архив
            </button>
            <Link
              href="/admin/works"
              className="border border-line px-5 py-3 text-[0.72rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
            >
              Отмена
            </Link>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Каждый текст получит собственный адрес (slug) и страницу. Сборник можно указать по
            названию или адресу — если совпадения нет, текст останется без сборника.
          </p>
        </form>

        <aside className="lg:col-span-5">
          <div className="border border-line bg-white/[0.045] p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Пример формата</p>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink-2">
{example}
            </pre>
          </div>
          <div className="mt-4 border border-line bg-paper p-5 text-sm leading-relaxed text-ink-2/80">
            <p className="font-display text-lg text-ink">Как быстрее всего?</p>
            <p className="mt-2">
              Начните с импорта в черновики — так ничего не попадёт на сайт случайно. Затем
              откройте тексты по одному, добавьте аннотацию, эпиграф и обложку сборника.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
