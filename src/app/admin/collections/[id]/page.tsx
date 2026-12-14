import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCollectionById, getWorks } from "@/lib/data";
import { CollectionForm } from "@/components/admin/collection-form";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function EditCollectionPage({ params }: { params: Params }) {
  await requireAdmin();
  const { id } = await params;
  const collectionId = Number(id);
  if (!Number.isFinite(collectionId)) notFound();

  const collection = await getCollectionById(collectionId);
  if (!collection) notFound();

  const works = await getWorks({ collection: collection.slug }, { limit: 100 });

  return (
    <div className="space-y-6">
      <header>
        <nav className="text-xs text-muted">
          <Link href="/admin/collections" className="hover:text-clay">
            Сборники
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-2">{collection.title}</span>
        </nav>
        <h1 className="mt-3 font-display text-[2.4rem] leading-tight text-ink">
          {collection.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {works.length} текстов в сборнике · адрес: /collections/{collection.slug}
        </p>
      </header>

      <CollectionForm collection={collection} />

      <section className="border border-line bg-white/[0.045] p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl text-ink">Тексты сборника</h2>
          <Link href="/admin/works" className="text-xs uppercase tracking-[0.14em] text-clay">
            Управлять →
          </Link>
        </div>
        {works.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Пока пусто. Откройте любой текст и выберите этот сборник в поле «Книга / сборник».
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line/70">
            {works.map((work) => (
              <li key={work.id} className="flex items-center justify-between gap-4 py-2.5">
                <Link
                  href={`/admin/works/${work.id}`}
                  className="font-display text-lg text-ink hover:text-clay"
                >
                  {work.title}
                </Link>
                <span className="text-xs text-muted">{work.year ?? "—"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
