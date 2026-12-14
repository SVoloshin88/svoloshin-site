import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCollections } from "@/lib/data";
import { WorkForm } from "@/components/admin/work-form";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function NewWorkPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const [collections, sp] = await Promise.all([getCollections(true), searchParams]);

  return (
    <div className="space-y-6">
      <header>
        <nav className="text-xs text-muted">
          <Link href="/admin/works" className="hover:text-clay">
            Тексты
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-2">Новый текст</span>
        </nav>
        <h1 className="mt-3 font-display text-[2.4rem] leading-tight text-ink">Новый текст</h1>
        <p className="mt-1 text-sm text-muted">
          Заполните название и текст — остальное можно добавить позже. Черновик не виден читателям.
        </p>
      </header>

      {sp.error === "required" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Название и текст обязательны.
        </p>
      ) : null}

      <WorkForm collections={collections} />
    </div>
  );
}
