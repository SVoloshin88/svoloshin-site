import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { isAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: "Кабинет автора",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const authed = await isAdmin();

  if (!authed) {
    return <div className="min-h-[70vh] bg-paper">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-paper-2/40">
      <div className="border-b border-ink/20 bg-[#0b0908] text-ink">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center border border-ink/30 text-xs">
                СВ
              </span>
              <span className="text-[0.7rem] uppercase tracking-[0.22em] text-ink/70">
                Кабинет автора
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/60 transition-colors hover:text-clay-2"
            >
              На сайт ↗
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="border border-ink/25 px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-ink/70 transition-colors hover:border-clay-2 hover:text-clay-2"
              >
                Выйти
              </button>
            </form>
          </div>
        </div>
        <AdminNav />
      </div>
      <div className="container-page py-8 lg:py-10">{children}</div>
    </div>
  );
}
