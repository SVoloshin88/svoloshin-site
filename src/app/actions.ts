"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { messages } from "@/db/schema";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const consent = formData.get("consent");
  const honeypot = String(formData.get("website") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Укажите, как к вам обращаться.";
  if (!emailPattern.test(email)) fieldErrors.email = "Проверьте адрес электронной почты.";
  if (body.length < 10) fieldErrors.body = "Напишите хотя бы пару предложений.";
  if (!consent) fieldErrors.consent = "Нужно согласие на обработку обращения.";

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: "Проверьте выделенные поля.", fieldErrors };
  }

  if (honeypot) {
    return { status: "success", message: "Сообщение отправлено." };
  }

  try {
    await db.insert(messages).values({ name, email, body });
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
    return {
      status: "success",
      message: "Спасибо! Сообщение сохранено в кабинете автора — ответ придёт на указанную почту.",
    };
  } catch (error) {
    console.error("[contact] insert failed", error);
    return {
      status: "error",
      message: "Не удалось сохранить сообщение. Напишите, пожалуйста, на почту.",
    };
  }
}
