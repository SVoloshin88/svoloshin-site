import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllWorks } from "@/lib/data";
import { WORK_KINDS, kindLabel } from "@/lib/kinds";
import { formatDate } from "@/lib/utils";
import { deleteWork, toggleWorkFeatured, toggleWorkStatus } from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  saved?: string;
  deleted?: string;
  q?: string;
  status?: string;
  kind?: string;
  page?: string;
}>;

export default async function AdminWorksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const query = (sp.q ?? "").trim().toLowerCase();
  const status = sp.status ?? "";
  const kind = sp.kind ?? "";

  const all = await getAllWorks(true);
  const filtered = all.filter((work) => {
    if (status && work.status !== status) return false;
    if (kind && work.kind !== kind) return false;
    if (query) {
      const haystack = `${work.title} ${work.body} ${work.tags.join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const pageSize = 40;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(totalPages, Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1));
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (sp.q) params.set("q", sp.q);
    if (status) params.set("status", status);
    if (kind) params.set("kind", kind);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/admin/works?${qs}` : "/admin/works";
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Архив</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Все тексты</h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} из {all.length} · на сайте{" "}
            {all.filter((work) => work.status === "published").length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/works/new"
            className="bg-ink px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            + Новый текст
          </Link>
          <Link
            href="/admin/import"
            className="border border-line px-5 py-3 text-[0.72rem] uppercase tracking-[0.16em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
          >
            Импорт
          </Link>
        </div>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Изменения сохранены. Страница текста обновлена.
        </p>
      ) : null}
      {sp.deleted ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Текст удалён из архива.
        </p>
      ) : null}

      <form
        method="get"
        action="/admin/works"
        className="grid gap-3 border border-line bg-white/[0.04] p-4 md:grid-cols-[1fr_180px_180px_auto]"
      >
        <input
          name="q"
          type="search"
          defaultValue={sp.q ?? ""}
          placeholder="Поиск по названию, строкам, тегам"
          className="field"
        />
        <select name="status" defaultValue={status} className="field">
          <option value="">Все статусы</option>
          <option value="published">Опубликованные</option>
          <option value="draft">Черновики</option>
        </select>
        <select name="kind" defaultValue={kind} className="field">
          <option value="">Все жанры</option>
          {WORK_KINDS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-ink px-6 text-[0.72rem] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-clay"
        >
          Фильтр
        </button>
      </form>

      <div className="overflow-x-auto border border-line bg-white/[0.045]">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="border-b border-line text-[0.62rem] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Название</th>
              <th className="px-4 py-3 font-medium">Год</th>
              <th className="px-4 py-3 font-medium">Сборник</th>
              <th className="px-4 py-3 font-medium">Статус</th>
              <th className="px-4 py-3 font-medium">Избранное</th>
              <th className="px-4 py-3 font-medium">Обновлён</th>
              <th className="px-4 py-3 text-right font-medium">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  Ничего не найдено.{" "}
                  <Link href="/admin/works" className="text-clay hover:underline">
                    Сбросить фильтры
                  </Link>
                </td>
              </tr>
            ) : (
              pageItems.map((work) => (
                <tr key={work.id} className="align-top">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/works/${work.id}`}
                      className="font-display text-lg leading-tight text-ink hover:text-clay"
                    >
                      {work.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {kindLabel(work.kind)} · {work.views} просм. · {work.tags.slice(0, 3).join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-ink-2">{work.year ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-2">{work.collectionTitle ?? "—"}</td>
                  <td className="px-4 py-3">
                    <form action={toggleWorkStatus}>
                      <input type="hidden" name="id" value={work.id} />
                      <button
                        type="submit"
                        title="Переключить статус"
                        className={`border px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.1em] transition-colors ${
                          work.status === "published"
                            ? "border-olive/40 text-olive hover:bg-olive hover:text-white"
                            : "border-clay/40 text-clay hover:bg-clay hover:text-paper"
                        }`}
                      >
                        {work.status === "published" ? "на сайте" : "черновик"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    <form action={toggleWorkFeatured}>
                      <input type="hidden" name="id" value={work.id} />
                      <button
                        type="submit"
                        title="Переключить избранное"
                        className={`text-lg transition-colors ${
                          work.featured ? "text-[#b9925f]" : "text-line hover:text-[#b9925f]"
                        }`}
                      >
                        ★
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(work.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/works/${work.id}`}
                        className="border border-line px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                      >
                        Править
                      </Link>
                      <form action={deleteWork}>
                        <input type="hidden" name="id" value={work.id} />
                        <button
                          type="submit"
                          className="border border-line px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                        >
                          Удалить
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <nav className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white/[0.03] px-4 py-3 text-xs text-muted">
          <span>
            Страница {currentPage} из {totalPages} (по {pageSize} текстов)
          </span>
          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={pageHref(currentPage - 1)}
                className="border border-line px-3 py-1.5 uppercase tracking-[0.12em] text-ink-2 hover:border-clay hover:text-clay"
              >
                ← Назад
              </Link>
            ) : null}
            {currentPage < totalPages ? (
              <Link
                href={pageHref(currentPage + 1)}
                className="border border-line px-3 py-1.5 uppercase tracking-[0.12em] text-ink-2 hover:border-clay hover:text-clay"
              >
                Вперёд →
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
