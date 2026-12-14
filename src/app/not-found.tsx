import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Ошибка 404</p>
      <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,4.5rem)] leading-none text-ink">
        Эта страница потерялась
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
        Возможно, текст перенесли в другой сборник или адрес набран с ошибкой. Попробуйте найти
        стихотворение в архиве или начните с главной.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
        >
          На главную
        </Link>
        <Link
          href="/poems"
          className="border border-line px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
        >
          Все стихи
        </Link>
      </div>
    </div>
  );
}
