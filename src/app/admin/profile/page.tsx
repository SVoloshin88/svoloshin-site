import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  formatFacts,
  formatBibliography,
  formatSocials,
  getSiteContent,
} from "@/lib/site-content";
import { saveProfileAction } from "../actions";
import { SiteImage } from "@/components/site-image";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const [content, sp] = await Promise.all([getSiteContent(), searchParams]);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Профиль сайта</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">
          Всё о вас и о сайте
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Эти поля показываются на главной, на страницах «О поэте» и «Контакты», а также попадают
          в заголовки для поисковиков. Изменения применяются сразу после сохранения.
        </p>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">
          Профиль сохранён — сайт обновлён.
        </p>
      ) : null}
      {sp.error === "upload" ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          Не удалось загрузить фотографию. Подойдут JPG, PNG, WebP или AVIF до 8 МБ.
        </p>
      ) : null}

      <form action={saveProfileAction} encType="multipart/form-data" className="space-y-6">
        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Имя и подпись</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="author" className="field-label">
                Имя и фамилия
              </label>
              <input id="author" name="author" defaultValue={content.author} className="field" />
            </div>
            <div>
              <label htmlFor="monogram" className="field-label">
                Монограмма (логотип, 1–3 буквы)
              </label>
              <input
                id="monogram"
                name="monogram"
                maxLength={4}
                defaultValue={content.monogram}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="role" className="field-label">
                Кто вы (подпись под именем)
              </label>
              <input
                id="role"
                name="role"
                defaultValue={content.role}
                placeholder="поэт, член Союза писателей России"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="tagline" className="field-label">
                Короткая строка в шапке
              </label>
              <input
                id="tagline"
                name="tagline"
                defaultValue={content.tagline}
                placeholder="Стихи, книги, эссе"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="email" className="field-label">
                Почта для связи
              </label>
              <input
                id="email"
                name="email"
                type="email"
                defaultValue={content.email}
                placeholder="you@example.com"
                className="field"
              />
              <p className="mt-1 text-xs text-muted">
                Если оставить пустым, на сайте будет только форма обратной связи.
              </p>
            </div>
            <div>
              <label htmlFor="city" className="field-label">
                Город
              </label>
              <input
                id="city"
                name="city"
                defaultValue={content.city}
                placeholder="можно не указывать"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="booksCount" className="field-label">
                Количество книг (необязательно)
              </label>
              <input
                id="booksCount"
                name="booksCount"
                type="number"
                min="0"
                defaultValue={content.booksCount}
                placeholder="Пусто — считать автоматически (сборники + PDF)"
                className="field-input"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="banner" className="field-label">
                Строка-приветствие на главной (необязательно)
              </label>
              <textarea
                id="banner"
                name="banner"
                rows={2}
                defaultValue={content.banner}
                placeholder="Здесь собраны стихи, книги и эссе разных лет…"
                className="field resize-y"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="field-label">
                Краткое описание сайта (для поисковиков)
              </label>
              <textarea
                id="description"
                name="description"
                rows={2}
                defaultValue={content.description}
                className="field resize-y"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="longDescription" className="field-label">
                Развёрнутое описание (страница «О поэте»)
              </label>
              <textarea
                id="longDescription"
                name="longDescription"
                rows={3}
                defaultValue={content.longDescription}
                className="field resize-y"
              />
            </div>
          </div>
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Биография</h2>
          <p className="mt-1 text-xs text-muted">
            Каждый абзац — с новой строки, между абзацами пустая строка.
          </p>
          <textarea
            name="bio"
            rows={10}
            defaultValue={content.bio.join("\n\n")}
            placeholder={"Сергей Волошин — поэт…\n\nРодился и живёт…"}
            className="field mt-4 resize-y text-[1rem] leading-relaxed"
          />
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Факты, публикации, ссылки</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="facts" className="field-label">
                Факты: «текст | год»
              </label>
              <textarea
                id="facts"
                name="facts"
                rows={6}
                defaultValue={formatFacts(content.facts)}
                placeholder={"Член Союза писателей России | с 2019\nАвтор книги «…» | 2024"}
                className="field resize-y text-sm"
              />
              <p className="mt-1 text-xs text-muted">
                Показываются в шапке сайта и в блоке «Об авторе».
              </p>
            </div>
            <div>
              <label htmlFor="publications" className="field-label">
                Публикации — по одной в строке
              </label>
              <textarea
                id="publications"
                name="publications"
                rows={6}
                defaultValue={content.publications.join("\n")}
                placeholder={"«Наш современник»\n«Москва»\nЛитературная газета"}
                className="field resize-y text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="socials" className="field-label">
                Ссылки: «название | адрес | подпись»
              </label>
              <textarea
                id="socials"
                name="socials"
                rows={4}
                defaultValue={formatSocials(content.socials)}
                placeholder={"ВКонтакте | https://vk.com/… | новости\nСтихи.ру | https://stihi.ru/avtor/… | архив"}
                className="field resize-y text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="bibliography" className="field-label">
                Библиография: «год | название | подпись»
              </label>
              <textarea
                id="bibliography"
                name="bibliography"
                rows={5}
                defaultValue={formatBibliography(content.bibliography)}
                placeholder={"2016 | «Стихокардия» | поэтический сборник\n2015 | «Мелафория» | поэтический сборник"}
                className="field resize-y text-sm"
              />
            </div>
          </div>
        </section>

        <section className="border border-line bg-white/[0.04] p-6">
          <h2 className="font-display text-xl text-ink">Фотографии</h2>
          <p className="mt-1 text-xs text-muted">
            JPG, PNG, WebP или AVIF до 8 МБ. Можно загружать вертикальные, горизонтальные и
            квадратные снимки — пропорции сохраняются, обрезки по центру нет.
          </p>
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            <div>
              <p className="field-label">1. Главное фото (на главной)</p>
              <SiteImage
                src={content.heroImage}
                alt="Текущее главное фото"
                className="h-40 w-full border border-line object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <input
                type="file"
                name="heroFile"
                accept="image/*"
                className="mt-3 w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input type="checkbox" name="resetHero" className="h-4 w-4 accent-[#a8542f]" />
                Вернуть стандартную фотографию
              </label>
              <div className="mt-3">
                <label htmlFor="heroCaption" className="field-label">
                  Подпись на фото
                </label>
                <input
                  id="heroCaption"
                  name="heroCaption"
                  defaultValue={content.heroCaption}
                  placeholder="например: осень, Дон"
                  className="field"
                />
              </div>
            </div>
            <div>
              <p className="field-label">2. Фото для раздела «О поэте»</p>
              <SiteImage
                src={content.aboutImage}
                alt="Текущее фото на странице об авторе"
                className="h-40 w-full border border-line object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <input
                type="file"
                name="aboutFile"
                accept="image/*"
                className="mt-3 w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input type="checkbox" name="resetAbout" className="h-4 w-4 accent-[#a8542f]" />
                Вернуть стандартную фотографию
              </label>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Портрет или фотография рабочего стола — подойдёт любой формат.
              </p>
            </div>
            <div>
              <p className="field-label">3. Фото под «Навигатор по архиву»</p>
              <SiteImage
                src={content.navImage}
                alt="Текущее фото под навигатором по архиву"
                className="h-40 w-full border border-line object-cover"
                sizes="(max-width: 1024px) 100vw, 30vw"
              />
              <input
                type="file"
                name="navFile"
                accept="image/*"
                className="mt-3 w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:tracking-[0.12em] file:text-ink-2"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input type="checkbox" name="resetNav" className="h-4 w-4 accent-[#a8542f]" />
                Вернуть стандартную фотографию
              </label>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Этот снимок стоит на главной под блоком «Навигатор по архиву». Раньше он
                дублировал фото из раздела «О поэте» — теперь отдельный.
              </p>
              <div className="mt-3">
                <label htmlFor="navLink" className="field-label">
                  Ссылка при клике на баннер (паблик ВК и др.)
                </label>
                <input
                  id="navLink"
                  name="navLink"
                  defaultValue={content.navLink}
                  placeholder="https://vk.com..."
                  className="field"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="bg-ink px-6 py-3 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
          >
            Сохранить профиль
          </button>
          <Link
            href="/"
            target="_blank"
            className="border border-line px-5 py-3 text-[0.72rem] uppercase tracking-[0.14em] text-muted transition-colors hover:border-clay hover:text-clay"
          >
            Посмотреть сайт ↗
          </Link>
          <Link href="/admin/help" className="text-xs uppercase tracking-[0.14em] text-clay">
            Как всё устроено →
          </Link>
        </div>
      </form>
    </div>
  );
}
