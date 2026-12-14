import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { ADMIN_PASSWORD, USING_DEFAULT_PASSWORD } from "@/lib/auth";
import { defaultSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Уберите мои демо-тексты",
    href: "/admin",
    linkLabel: "Открыть обзор",
    text: "На главной странице кабинета есть блок «Демонстрационные тексты». Нажмите «Удалить все примеры» (подтвердите словом УДАЛИТЬ) — и в архиве останутся только ваши стихи. Сборники-примеры тоже удалятся.",
  },
  {
    title: "Заполните профиль: имя, биография, город, почта, фото",
    href: "/admin/profile",
    linkLabel: "Открыть профиль",
    text: "Раздел «Профиль сайта» заменяет всё, что раньше жило в коде: описание, биографию, факты, публикации, ссылки на соцсети, главное фото и фото для страницы «О поэте». Загрузите свои фотографии (JPG/PNG/WebP до 8 МБ) — они сразу появятся на сайте.",
  },
  {
    title: "Добавьте стихотворение",
    href: "/admin/works/new",
    linkLabel: "Новый текст",
    text: "Название, текст (пустая строка = новая строфа), год, темы, при желании — эпиграф, посвящение и аннотацию. Можно сохранить черновик: читатели и поисковики его не увидят, пока вы не нажмёте «Опубликовано».",
  },
  {
    title: "Объедините тексты в книгу или раздел",
    href: "/admin/collections",
    linkLabel: "Сборники",
    text: "Создайте сборник (тип «Книга», «Цикл» или «Раздел»), укажите год и описание. Затем в каждом стихотворении выберите этот сборник в поле «Книга / сборник». Сайт сам соберёт страницу книги и сгруппирует стихи по годам.",
  },
  {
    title: "Соберите фотоальбомы",
    href: "/admin/gallery",
    linkLabel: "Галерея",
    text: "Создайте альбом (обложки книг, чтения, дороги) и загрузите сразу несколько снимков — вертикальных, горизонтальных или квадратных, без обрезки. У каждого фото есть подпись и порядок; обложкой альбома можно сделать любой кадр. На сайте альбомы открываются в разделе «Галерея» с полноэкранным просмотром.",
  },
  {
    title: "Загрузите сразу много текстов",
    href: "/admin/import",
    linkLabel: "Массовый импорт",
    text: "Скопируйте подборку из файла или заметок, поставьте перед каждым названием ### и добавьте строки «Год», «Теги», «Сборник». Импорт создаст отдельную страницу для каждого текста.",
  },
];

const questions = [
  {
    q: "Можно ли менять дизайн и тексты вне кабинета?",
    a: "Всё, что касается ваших данных, — в кабинете. В файлах остаются только оформление и структура страниц. Перед публикацией домена один раз задайте переменные окружения NEXT_PUBLIC_SITE_URL и ADMIN_PASSWORD — об этом ниже.",
  },
  {
    q: "Как изменить порядок стихов в книге?",
    a: "Откройте текст и задайте «Порядок внутри сборника» — меньшее число показывается выше. Внутри сборника сначала идут более поздние годы, затем номер порядка.",
  },
  {
    q: "Почему стихи не сразу видны в Яндексе?",
    a: "Поисковику нужно время. После публикации отправьте адрес /sitemap.xml в Яндекс.Вебмастер и Google Search Console, добавьте код подтверждения в переменные YANDEX_VERIFICATION и GOOGLE_SITE_VERIFICATION. Обычно первые страницы появляются через несколько дней, полная индексация — до 2–4 недель.",
  },
  {
    q: "Как сделать, чтобы по запросу «Сергей Волошин стихи» находило сайт?",
    a: "Имя и фамилия уже в заголовке каждой страницы, в адресах и в микроразметке. Дополнительно: заполните аннотации и темы у стихов, поставьте ссылки на сайт из соцсетей и публикаций, добавьте сайт в справочники и в профиль «Союза писателей».",
  },
  {
    q: "Куда попадают письма с формы «Контакты»?",
    a: "В раздел «Сообщения» кабинета. Там можно отметить письмо прочитанным, ответить по почте или удалить. Внешняя рассылка не подключается — это защищает от спама.",
  },
  {
    q: "Можно ли вернуть демо-тексты?",
    a: "После удаления — нет. Если сомневаетесь, используйте кнопку «Скрыть примеры»: тексты останутся в черновиках, и их можно опубликовать снова.",
  },
];

export default async function HelpPage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Инструкция</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Как наполнять сайт</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Всё делается в браузере, без программиста. Пять шагов ниже — от «убрать демо-тексты» до
          «загрузить книгу целиком». Последовательность можно менять как удобно.
        </p>
      </header>

      <ol className="space-y-3">
        {steps.map((step, index) => (
          <li key={step.title} className="border border-line bg-white/[0.04] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex gap-4">
                <span className="font-display text-2xl leading-none text-clay">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="max-w-2xl">
                  <h2 className="font-display text-xl text-ink">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2/80">{step.text}</p>
                </div>
              </div>
              <Link
                href={step.href}
                className="shrink-0 border border-line px-4 py-2 text-[0.65rem] uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
              >
                {step.linkLabel} →
              </Link>
            </div>
          </li>
        ))}
      </ol>

      <section className="border border-line bg-white/[0.04] p-6">
        <h2 className="font-display text-2xl text-ink">Технические настройки (один раз)</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Эти параметры задаются в файле <span className="font-mono text-ink-2">.env</span> или в
          панели хостинга. Публичные тексты, биографию и фото менять здесь не нужно.
        </p>
        <dl className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="border border-line p-4">
            <dt className="font-mono text-xs text-clay">NEXT_PUBLIC_SITE_URL</dt>
            <dd className="mt-2 text-sm text-ink-2/85">
              Адрес сайта, например <span className="font-mono">https://voloshin.ru</span>. От него
              строятся ссылки в поисковиках, карта сайта и RSS.
            </dd>
          </div>
          <div className="border border-line p-4">
            <dt className="font-mono text-xs text-clay">ADMIN_PASSWORD</dt>
            <dd className="mt-2 text-sm text-ink-2/85">
              Пароль в кабинет.{" "}
              {USING_DEFAULT_PASSWORD ? (
                <>
                  Сейчас действует пароль по умолчанию{" "}
                  <span className="font-mono text-ink">{ADMIN_PASSWORD}</span> — обязательно
                  смените его перед публикацией.
                </>
              ) : (
                <>Пароль задан владельцем сайта, изменить можно в переменной окружения.</>
              )}
            </dd>
          </div>
          <div className="border border-line p-4">
            <dt className="font-mono text-xs text-clay">ADMIN_SECRET</dt>
            <dd className="mt-2 text-sm text-ink-2/85">
              Длинная случайная строка для подписи входа. Смена этой переменной разлогинивает все
              устройства.
            </dd>
          </div>
          <div className="border border-line p-4">
            <dt className="font-mono text-xs text-clay">
              YANDEX_VERIFICATION / GOOGLE_SITE_VERIFICATION
            </dt>
            <dd className="mt-2 text-sm text-ink-2/85">
              Коды подтверждения из Яндекс.Вебмастера и Google Search Console. Добавляются как
              мета-теги автоматически.
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Данные профиля сейчас: имя «{defaultSiteContent.author}», подпись «
          {defaultSiteContent.role}». Если меняли пароль и забыли — его можно сбросить, изменив
          ADMIN_PASSWORD и перезапустив сайт.
        </p>
      </section>

      <section className="border border-line bg-white/[0.04] p-6">
        <h2 className="font-display text-2xl text-ink">Что и где заменить, если всё готово</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Готовые тексты, фотографии и биографию вставляйте в кабинете — код трогать не нужно.
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <thead className="border-b border-line text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="py-2 pr-4 font-medium">Что у вас есть</th>
                <th className="py-2 pr-4 font-medium">Куда вставлять</th>
                <th className="py-2 font-medium">Формат</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {[
                ["Стихи и проза", "«Тексты» → «+ Новый текст» или «Загрузить пачкой»", "текст, год, темы"],
                ["Книги, циклы, разделы", "«Сборники» → создать и выбрать у текстов", "название, год, описание"],
                ["Фотографии", "«Галерея» → альбом → загрузить файлы", "JPG/PNG/WebP до 8 МБ"],
                ["Портрет, фото главной и фото под навигатором", "«Профиль сайта» → блок «Фотографии» (три окна)", "JPG/PNG/WebP до 8 МБ"],
                ["Биография, город, почта, соцсети", "«Профиль сайта»", "текст, ссылки"],
                ["Публикации и факты", "«Профиль сайта» → «Факты, публикации, ссылки»", "по одной в строке"],
                ["Домен, пароль, коды поисковиков", "переменные окружения (таблица ниже)", "ключ=значение"],
                ["Демо-стихи и демо-сборники", "«Обзор» → «Удалить все примеры»", "подтвердить словом УДАЛИТЬ"],
              ].map(([what, where, format]) => (
                <tr key={what}>
                  <td className="py-3 pr-4 text-ink">{what}</td>
                  <td className="py-3 pr-4 text-ink-2/80">{where}</td>
                  <td className="py-3 text-muted">{format}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 grid gap-3 text-xs leading-relaxed text-ink-2/75 md:grid-cols-2">
          <p>
            <span className="text-clay">Файлы в коде.</span> Стандартные снимки лежат в{" "}
            <span className="font-mono">public/images/</span> (hero.jpg, desk.jpg, steppe.jpg).
            Их можно просто заменить своими файлами с теми же именами — или загрузить фото через
            профиль, тогда они будут храниться в базе.
          </p>
          <p>
            <span className="text-clay">Имя и подпись по умолчанию.</span> Если профиль ещё не
            заполнен, сайт берёт нейтральные значения из{" "}
            <span className="font-mono">src/lib/site-content.ts</span>. После сохранения профиля они
            больше не используются.
          </p>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl text-ink">Частые вопросы</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {questions.map((item) => (
            <details key={item.q} className="group border border-line bg-white/[0.035] p-5">
              <summary className="flex cursor-pointer items-start justify-between gap-4 font-display text-lg text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="mt-1 text-clay transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-2/80">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border border-line bg-paper-2 p-6 text-ink">
        <h2 className="font-display text-2xl">Что заполнить в первую очередь</h2>
        <ol className="mt-4 grid gap-2 text-sm text-ink/70 md:grid-cols-2">
          <li>1. Удалить демо-тексты и демо-сборники.</li>
          <li>2. Внести биографию, почту, город и фотографии в профиль.</li>
          <li>3. Создать 2–3 сборника (например, по годам или книгам).</li>
          <li>4. Загрузить 10–15 стихотворений с аннотациями и темами.</li>
          <li>5. Задать реальный домен и сменить пароль.</li>
          <li>6. Отправить карту сайта в Яндекс и Google.</li>
        </ol>
      </section>
    </div>
  );
}
