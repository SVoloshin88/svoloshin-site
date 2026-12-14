import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  getAllWorks,
  getCollections,
  getMessageStats,
  getMessages,
  getYears,
} from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { DemoPanel } from "@/components/admin/demo-panel";
import { DEMO_WORK_SLUGS } from "@/lib/demo";
import { pluralRu } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  demo?: string;
  works?: string;
  collections?: string;
}>;

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();
  const sp = await searchParams;

  const [worksList, collections, messageStats, recentMessages, years] = await Promise.all([
    getAllWorks(true),
    getCollections(true),
    getMessageStats(),
    getMessages(3),
    getYears(),
  ]);

  const published = worksList.filter((work) => work.status === "published");
  const drafts = worksList.filter((work) => work.status === "draft");
  const featured = worksList.filter((work) => work.featured);
  const totalViews = worksList.reduce((sum, work) => sum + (work.views ?? 0), 0);
  const yearsCovered = new Set(worksList.map((work) => work.year).filter(Boolean)).size;
  const demoWorks = worksList.filter((work) => DEMO_WORK_SLUGS.includes(work.slug)).length;

  const cards = [
    { label: "Опубликовано", value: published.length, note: "видно на сайте" },
    { label: "Черновиков", value: drafts.length, note: "только для автора" },
    { label: "Сборников", value: collections.length, note: "книги и разделы" },
    { label: "Просмотров", value: totalViews, note: "за всё время" },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Кабинет автора</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">
            Здравствуйте, Сергей
          </h1>
          <p className="mt-2 text-sm text-muted">
            {published.length} текстов на сайте · {featured.length} в избранном ·{" "}
            {years.length} лет в архиве · {yearsCovered} лет с текстами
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
            Загрузить пачкой
          </Link>
        </div>
      </header>

      {sp.demo === "deleted" ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Демо-контент удалён: текстов — {sp.works ?? 0}, сборников — {sp.collections ?? 0}. Теперь
          архив только ваш.
        </p>
      ) : null}
      {sp.demo === "hidden" ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Примеры скрыты в черновики ({sp.works ?? 0}). Их можно вернуть, открыв текст и выбрав
          статус «Опубликовано».
        </p>
      ) : null}
      {sp.demo === "confirm" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Для удаления введите слово УДАЛИТЬ в поле подтверждения.
        </p>
      ) : null}

      {demoWorks > 0 ? <DemoPanel demoWorks={demoWorks} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-white/[0.045] p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted">{card.label}</p>
            <p className="mt-2 font-display text-4xl leading-none text-ink">{card.value}</p>
            <p className="mt-2 text-xs text-muted">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="border border-line bg-white/[0.045]">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
              <h2 className="font-display text-xl text-ink">Последние изменения</h2>
              <Link href="/admin/works" className="text-xs uppercase tracking-[0.14em] text-clay">
                Все тексты →
              </Link>
            </div>
            {worksList.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-muted">
                Пока нет текстов.{" "}
                <Link href="/admin/works/new" className="text-clay hover:underline">
                  Добавьте первый
                </Link>
                .
              </div>
            ) : (
              <ul className="divide-y divide-line/70">
                {worksList.slice(0, 6).map((work) => (
                  <li key={work.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/works/${work.id}`}
                        className="block truncate font-display text-lg text-ink hover:text-clay"
                      >
                        {work.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted">
                        {work.year ?? "год не указан"} · {work.collectionTitle ?? "без сборника"} ·{" "}
                        {formatDate(work.updatedAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] ${
                        work.status === "published"
                          ? "border-olive/40 text-olive"
                          : "border-clay/40 text-clay"
                      }`}
                    >
                      {work.status === "published" ? "на сайте" : "черновик"}
                    </span>
                    {work.featured ? (
                      <span
                        title="В избранном"
                        className="shrink-0 text-xs text-[#b9925f]"
                        aria-label="В избранном"
                      >
                        ★
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 border border-line bg-white/[0.045] p-5">
            <h2 className="font-display text-xl text-ink">Как это работает</h2>
            <ol className="mt-3 space-y-2 text-sm text-ink-2/80">
              <li>
                <span className="text-clay">1.</span> Добавьте текст — он сразу появится в архиве,
                RSS, карте сайта и станет доступен поисковикам.
              </li>
              <li>
                <span className="text-clay">2.</span> Объединяйте тексты в сборники и указывайте
                год: так работают фильтры «по книгам» и «по годам».
              </li>
              <li>
                <span className="text-clay">3.</span> Отметьте избранные — они попадут на главную и
                в ротацию «текст дня».
              </li>
              <li>
                <span className="text-clay">4.</span> Черновики скрыты от читателей и поисковиков:
                публикуйте, когда готовы.
              </li>
            </ol>
            <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
              Биографию, город, почту, соцсети и фотографии меняйте без программиста — в разделе{" "}
              <Link href="/admin/profile" className="text-clay underline">
                «Профиль сайта»
              </Link>
              . Подробная инструкция — в разделе{" "}
              <Link href="/admin/help" className="text-clay underline">
                «Инструкция»
              </Link>
              .
            </p>
          </div>
        </section>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-line bg-white/[0.045] p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-ink">Сообщения</h2>
              <span className="border border-clay/30 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-clay">
                новых: {messageStats.unread}
              </span>
            </div>
            {recentMessages.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Пока никто не писал. Форма — на странице контактов.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {recentMessages.map((message) => (
                  <li key={message.id} className="border-b border-line/70 pb-3 last:border-0">
                    <p className="text-sm text-ink">{message.name}</p>
                    <p className="line-clamp-2 text-xs text-muted">{message.body}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/admin/messages"
              className="mt-3 inline-block text-xs uppercase tracking-[0.14em] text-clay"
            >
              Все сообщения →
            </Link>
          </div>

          <div className="border border-line bg-white/[0.045] p-5">
            <h2 className="font-display text-xl text-ink">Поисковики</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-2/80">
              <li className="flex items-center justify-between gap-2">
                <span>Карта сайта</span>
                <a href="/sitemap.xml" className="text-clay hover:underline">
                  /sitemap.xml
                </a>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Правила обхода</span>
                <a href="/robots.txt" className="text-clay hover:underline">
                  /robots.txt
                </a>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>RSS-лента</span>
                <a href="/rss.xml" className="text-clay hover:underline">
                  /rss.xml
                </a>
              </li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              У каждой страницы свои заголовок, описание и разметка schema.org. После публикации
              проверьте адрес в Яндексе и Google через «Индексирование».
            </p>
          </div>

          <div className="border border-line bg-paper-2 p-5 text-ink">
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">Совет</p>
            <p className="mt-3 font-display text-xl leading-snug">
              Заполняйте аннотацию и темы — по ним поисковики показывают стихи по запросам.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
