"use client";

import { useActionState } from "react";
import { submitContact, type ContactState } from "@/app/actions";

const initialState: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialState);

  if (state.status === "success") {
    return (
      <div className="border border-olive/30 bg-olive/5 p-8">
        <p className="font-display text-2xl text-olive">Письмо отправлено</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-2/80">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="contact-name">
            Имя
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Как к вам обращаться"
            className="field"
            aria-invalid={Boolean(state.fieldErrors?.name)}
          />
          {state.fieldErrors?.name ? (
            <p className="mt-1 text-xs text-clay">{state.fieldErrors.name}</p>
          ) : null}
        </div>
        <div>
          <label className="field-label" htmlFor="contact-email">
            Почта
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="field"
            aria-invalid={Boolean(state.fieldErrors?.email)}
          />
          {state.fieldErrors?.email ? (
            <p className="mt-1 text-xs text-clay">{state.fieldErrors.email}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="contact-body">
          Сообщение
        </label>
        <textarea
          id="contact-body"
          name="body"
          required
          rows={5}
          placeholder="Пара слов о цели обращения: издание, чтения, перепечатка текстов…"
          className="field resize-y"
          aria-invalid={Boolean(state.fieldErrors?.body)}
        />
        {state.fieldErrors?.body ? (
          <p className="mt-1 text-xs text-clay">{state.fieldErrors.body}</p>
        ) : null}
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-[#a8542f]" />
        <span>
          Согласен на обработку персональных данных: имя и почта используются только для ответа
          на обращение.
        </span>
      </label>
      {state.fieldErrors?.consent ? (
        <p className="text-xs text-clay">{state.fieldErrors.consent}</p>
      ) : null}

      {state.status === "error" && state.message ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-3 bg-ink px-6 py-3.5 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-paper transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Отправляем…" : "Отправить письмо"}
      </button>
    </form>
  );
}
