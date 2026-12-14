import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCollections } from "@/lib/data";
import { CollectionForm } from "@/components/admin/collection-form";
import { collectionKindLabel } from "@/lib/kinds";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ saved?: string; deleted?: string; error?: string }>;

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const [collections, sp] = await Promise.all([getCollections(true), searchParams]);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Структура архива</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Сборники</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Книга, цикл или тематический раздел. Сборники задают структуру сайта: по ним строятся
          страницы «Книги и сборники» и ссылки внутри стихов.
        </p>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Сборник сохранён.
        </p>
      ) : null}
      {sp.deleted ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Сборник удалён. Тексты остались в архиве.
        </p>
      ) : null}
      {sp.error === "required" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Название сборника обязательно.
        </p>
      ) : null}

      <section>
        <h2 className="font-display text-xl text-ink">Существующие сборники</h2>
        <div className="mt-3 overflow-x-auto border border-line bg-white/[0.045]">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Название</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-4 py-3 font-medium">Год</th>
                <th className="px-4 py-3 font-medium">Текстов</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {collections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted">
                    Пока нет сборников — создайте первый в форме ниже.
                  </td>
                </tr>
              ) : (
                collections.map((collection) => (
                  <tr key={collection.id}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/collections/${collection.id}`}
                        className="font-display text-lg text-ink hover:text-clay"
                      >
                        {collection.title}
                      </Link>
                      <p className="text-xs text-muted">{collection.subtitle}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-2">{collectionKindLabel(collection.kind)}</td>
                    <td className="px-4 py-3 text-ink-2">{collection.year ?? "—"}</td>
                    <td className="px-4 py-3 text-ink-2">{collection.workCount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`border px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.1em] ${
                          collection.status === "published"
                            ? "border-olive/40 text-olive"
                            : "border-clay/40 text-clay"
                        }`}
                      >
                        {collection.status === "published" ? "на сайте" : "черновик"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/collections/${collection.slug}`}
                          target="_blank"
                          className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                        >
                          Открыть
                        </Link>
                        <Link
                          href={`/admin/collections/${collection.id}`}
                          className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                        >
                          Править
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl text-ink">Новый сборник</h2>
        <div className="mt-3">
          <CollectionForm />
        </div>
      </section>
    </div>
  );
}
