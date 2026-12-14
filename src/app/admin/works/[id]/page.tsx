import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCollections, getWorkById } from "@/lib/data";
import { WorkForm } from "@/components/admin/work-form";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ error?: string }>;

export default async function EditWorkPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const workId = Number(id);
  if (!Number.isFinite(workId)) notFound();

  const [work, collections] = await Promise.all([getWorkById(workId), getCollections(true)]);
  if (!work) notFound();

  return (
    <div className="space-y-6">
      <header>
        <nav className="text-xs text-muted">
          <Link href="/admin/works" className="hover:text-clay">
            Тексты
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-2">{work.title}</span>
        </nav>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[2.4rem] leading-tight text-ink">{work.title}</h1>
            <p className="mt-1 text-sm text-muted">
              Создан {new Date(work.createdAt).toLocaleDateString("ru-RU")} · просмотров:{" "}
              {work.views} · адрес: /poems/{work.slug}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/poems/${work.slug}`}
              target="_blank"
              className="border border-line px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
            >
              На сайте ↗
            </Link>
          </div>
        </div>
      </header>

      {sp.error === "required" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Название и текст обязательны.
        </p>
      ) : null}

      <WorkForm collections={collections} work={work} />
    </div>
  );
}
