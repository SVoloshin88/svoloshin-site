import Link from "next/link";
import { redirect } from "next/navigation";
import { ADMIN_PASSWORD, isAdmin, USING_DEFAULT_PASSWORD } from "@/lib/auth";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md">
        <div className="border border-line bg-paper-2 p-8 shadow-[0_30px_60px_-40px_rgba(25,21,16,0.5)]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-ink/25 font-display text-sm">
              СВ
            </span>
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-muted">
              Кабинет автора
            </p>
          </div>

          <h1 className="mt-6 font-display text-3xl leading-tight text-ink">Вход для автора</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Здесь вы загружаете новые стихи, объединяете их в книги и управляете архивом.
          </p>

          <form action={loginAction} className="mt-7 space-y-4">
            <div>
              <label htmlFor="password" className="field-label">
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                autoFocus
                className="field"
              />
            </div>
            {error ? (
              <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
                Неверный пароль. Попробуйте ещё раз.
              </p>
            ) : null}
            <button
              type="submit"
              className="w-full bg-ink py-3.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay"
            >
              Войти
            </button>
          </form>

          <div className="mt-6 border-t border-line pt-5 text-xs leading-relaxed text-muted">
            {USING_DEFAULT_PASSWORD ? (
              <>
                <p>
                  Демо-пароль:{" "}
                  <span className="font-mono text-ink-2">{ADMIN_PASSWORD}</span>
                </p>
                <p className="mt-2">
                  Для рабочего сайта задайте переменную окружения{" "}
                  <span className="font-mono">ADMIN_PASSWORD</span> (и, желательно,{" "}
                  <span className="font-mono">ADMIN_SECRET</span>).
                </p>
              </>
            ) : (
              <p>
                Пароль задан владельцем сайта через переменную окружения{" "}
                <span className="font-mono">ADMIN_PASSWORD</span>.
              </p>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="transition-colors hover:text-clay">
            ← Вернуться на сайт
          </Link>
        </p>
      </div>
    </div>
  );
}
