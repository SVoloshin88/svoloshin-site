import { hideDemoContentAction, removeDemoContent } from "@/app/admin/actions";

export function DemoPanel({ demoWorks }: { demoWorks: number }) {
  return (
    <section className="border border-clay/30 bg-clay/5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <p className="text-[0.65rem] uppercase tracking-[0.18em] text-clay">Демонстрационные тексты</p>
          <h2 className="mt-2 font-display text-xl text-ink">
            В архиве {demoWorks} {demoWorks === 1 ? "пример" : demoWorks < 5 ? "примера" : "примеров"} —
            это не ваши стихи
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2/80">
            Мы добавили образцы, чтобы сайт не выглядел пустым. Когда загрузите свои тексты,
            удалите их одним нажатием. Биографию, город и фото меняйте в разделе «Профиль сайта».
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <form action={hideDemoContentAction}>
            <button
              type="submit"
              className="w-full border border-ink/25 px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
            >
              Скрыть примеры
            </button>
          </form>
          <form action={removeDemoContent} className="flex flex-col gap-2">
            <input
              name="confirm"
              placeholder="напишите УДАЛИТЬ"
              aria-label="Подтверждение удаления демо-текстов"
              className="field !py-2 text-xs"
            />
            <button
              type="submit"
              className="border border-clay/50 bg-clay px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink"
            >
              Удалить все примеры
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
