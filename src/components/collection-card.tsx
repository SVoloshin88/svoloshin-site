import Link from "next/link";
import type { Collection } from "@/db/schema";
import { accentClasses, collectionKindLabel } from "@/lib/kinds";

const gradients: Record<string, string> = {
  clay: "from-[#8f4326] via-[#a8542f] to-[#5c2f1c]",
  olive: "from-[#4a5640] via-[#5c6a4e] to-[#2f3828]",
  ink: "from-[#332f28] via-[#23201b] to-[#12100d]",
  sand: "from-[#c2a077] via-[#b9925f] to-[#836a45]",
};

export function CollectionCard({
  collection,
  authorLabel = "Сергей Волошин",
}: {
  collection: Collection & { workCount?: number };
  authorLabel?: string;
}) {
  const accent = accentClasses[collection.accent] ?? accentClasses.clay;
  const gradient = gradients[collection.accent] ?? gradients.clay;

  return (
    <article className="card-lift group relative flex h-full flex-col overflow-hidden border border-line/70 bg-white/[0.03]">
      <div
        className={`relative flex aspect-[4/3] flex-col justify-between bg-gradient-to-br ${gradient} p-6 text-[#fdf8ee]`}
      >
        <div className="pointer-events-none absolute inset-2 border border-[#e0b183]/25" />
        <div className="pointer-events-none absolute inset-3.5 border border-[#fdf8ee]/10" />
        <div className="relative flex items-start justify-between gap-4">
          <span className="text-[0.62rem] uppercase tracking-[0.24em] text-[#fdf8ee]/70">
            {collectionKindLabel(collection.kind)}
          </span>
          <span className="font-display text-sm text-[#fdf8ee]/80">{collection.year ?? ""}</span>
        </div>
        <div className="relative">
          <h3 className="font-display text-[1.9rem] leading-[1.05] text-[#fdf8ee]">
            <Link href={`/collections/${collection.slug}`} className="after:absolute after:inset-0">
              {collection.title}
            </Link>
          </h3>
          <p className="mt-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#fdf8ee]/55">
            {authorLabel}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        {collection.subtitle ? (
          <p className="text-[0.72rem] uppercase tracking-[0.16em] text-muted">
            {collection.subtitle}
          </p>
        ) : null}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-2/80">
          {collection.description}
        </p>
        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted">
          <span>
            {collection.workCount ?? 0}{" "}
            {collection.workCount === 1 ? "текст" : collection.workCount && collection.workCount < 5 ? "текста" : "текстов"}
          </span>
          <span className={`${accent.text} transition-transform group-hover:translate-x-1`}>
            Открыть →
          </span>
        </div>
      </div>
    </article>
  );
}
