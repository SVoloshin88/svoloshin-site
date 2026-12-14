import Link from "next/link";
import type { WorkListItem } from "@/lib/data";
import { kindLabel } from "@/lib/kinds";
import { firstLines } from "@/lib/utils";

export function WorkCard({
  work,
  compact = false,
}: {
  work: WorkListItem;
  compact?: boolean;
}) {
  const preview = firstLines(work.body, compact ? 2 : 3);

  return (
    <article className="card-lift group relative flex h-full flex-col border border-line/70 bg-white/[0.03] p-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
        <span>{kindLabel(work.kind)}</span>
        {work.year ? (
          <>
            <span aria-hidden="true" className="text-line">
              /
            </span>
            <span>{work.year}</span>
          </>
        ) : null}
        {work.collectionTitle ? (
          <>
            <span aria-hidden="true" className="text-line">
              /
            </span>
            <span className="normal-case tracking-normal text-clay/80">
              {work.collectionTitle}
            </span>
          </>
        ) : null}
      </div>

      <h3 className="mt-4 font-display text-[1.6rem] leading-tight text-ink transition-colors group-hover:text-clay">
        <Link href={`/poems/${work.slug}`} className="after:absolute after:inset-0">
          {work.title}
        </Link>
      </h3>

      <p className="poem-text-preview mt-4 line-clamp-5">{preview}</p>

      {work.tags.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          {work.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="border border-line/80 px-2.5 py-1 text-[0.68rem] tracking-wide text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function WorkRow({ work }: { work: WorkListItem }) {
  return (
    <article className="group relative grid gap-3 border-b border-line/70 py-7 md:grid-cols-12 md:items-baseline md:gap-6">
      <div className="md:col-span-2">
        <span className="text-[0.72rem] uppercase tracking-[0.16em] text-muted">
          {work.year ?? "—"}
        </span>
      </div>
      <div className="md:col-span-7">
        <h3 className="font-display text-2xl leading-snug text-ink transition-colors group-hover:text-clay">
          <Link href={`/poems/${work.slug}`} className="after:absolute after:inset-0">
            {work.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {work.annotation ?? firstLines(work.body, 1)}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
        <span className="text-xs uppercase tracking-[0.14em] text-muted">
          {work.collectionTitle ?? kindLabel(work.kind)}
        </span>
        <svg
          width="18"
          height="10"
          viewBox="0 0 18 10"
          fill="none"
          aria-hidden="true"
          className="text-clay transition-transform group-hover:translate-x-1"
        >
          <path d="M0 5h16M12 1l4 4-4 4" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      </div>
    </article>
  );
}
