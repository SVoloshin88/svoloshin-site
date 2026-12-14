import { requireAdmin } from "@/lib/auth";
import { getMessageStats, getMessages } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { deleteMessage, markMessage } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdmin();
  const [messages, stats] = await Promise.all([getMessages(100), getMessageStats()]);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Обратная связь</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Сообщения</h1>
        <p className="mt-1 text-sm text-muted">
          Всего {stats.total} · непрочитанных {stats.unread}. Сообщения приходят с формы на странице
          «Контакты».
        </p>
      </header>

      {messages.length === 0 ? (
        <p className="border border-dashed border-line bg-white/[0.035] px-6 py-16 text-center text-sm text-muted">
          Пока нет сообщений.
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <article
              key={message.id}
              className={`border p-5 ${
                message.isRead ? "border-line bg-white/[0.035]" : "border-clay/30 bg-clay/5"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-ink">{message.name}</p>
                  <a
                    href={`mailto:${message.email}`}
                    className="text-sm text-clay hover:underline"
                  >
                    {message.email}
                  </a>
                </div>
                <div className="text-right text-xs text-muted">
                  <p>{formatDate(message.createdAt)}</p>
                  <p>{message.isRead ? "прочитано" : "новое"}</p>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-2/85">
                {message.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <form action={markMessage}>
                  <input type="hidden" name="id" value={message.id} />
                  <input type="hidden" name="read" value={message.isRead ? "0" : "1"} />
                  <button
                    type="submit"
                    className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                  >
                    {message.isRead ? "Пометить новым" : "Прочитано"}
                  </button>
                </form>
                <a
                  href={`mailto:${message.email}?subject=Ответ на письмо с сайта`}
                  className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
                >
                  Ответить
                </a>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={message.id} />
                  <button
                    type="submit"
                    className="border border-line px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] text-muted transition-colors hover:border-clay hover:text-clay"
                  >
                    Удалить
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
