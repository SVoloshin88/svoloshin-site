import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "voloshin_session";
const SECRET =
  process.env.ADMIN_SECRET ?? process.env.ADMIN_PASSWORD ?? "voloshin-local-development-secret";

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "voloshin2026";
export const USING_DEFAULT_PASSWORD = !process.env.ADMIN_PASSWORD;

function expectedToken(): string {
  return createHmac("sha256", SECRET).update("voloshin:admin:v1").digest("hex");
}

function safeCompare(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return false;
  return safeCompare(value, expectedToken());
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function createSession(password: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  if (!safeCompare(password, ADMIN_PASSWORD)) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, expectedToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return true;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
