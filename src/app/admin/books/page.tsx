import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Pool } from "pg";
import { requireAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/site-content";
import { PdfPicker } from "@/components/admin/pdf-picker";
import { EditBookFiles } from "@/components/admin/edit-book-files";

export const dynamic = "force-dynamic";

function pickCoverName(coverFile: FormDataEntryValue | null, stamp: number): string | null {
  if (!(coverFile instanceof File) || coverFile.size === 0) return null;
  const rawExt = path.extname(coverFile.name).toLowerCase();
  const ext = /^\.(jpg|jpeg|png|webp|gif)$/.test(rawExt) ? rawExt : ".jpg";
  return `cover-${stamp}${ext}`;
}

async function writeUploadedFile(file: File, fullPath: string) {
  fs.writeFileSync(fullPath, Buffer.from(await file.arrayBuffer()));
}

async function uploadBookAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const yearRaw = String(formData.get("year") ?? "").trim();
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
  const pdfFile = formData.get("pdfFile");
  const coverFile = formData.get("coverFile");

  if (!title || !(pdfFile instanceof File) || pdfFile.size === 0) {
    redirect("/admin/books?error=1");
  }

  const stamp = Date.now();
  const dir = path.join(process.cwd(), "public", "uploads", "books");
  fs.mkdirSync(dir, { recursive: true });

  const safePdf = `book-${stamp}.pdf`;
  await writeUploadedFile(pdfFile, path.join(dir, safePdf));

  let coverUrl: string | null = null;
  if (coverFile instanceof File && coverFile.size > 0) {
    coverUrl = await saveImage(coverFile);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(
    "INSERT INTO pdf_books (title, description, year, file_url, cover_url) VALUES ($1, $2, $3, $4, $5)",
    [title, description, year, `/uploads/books/${safePdf}`, coverUrl]
  );
  await pool.end();
  revalidatePath("/books");
  revalidatePath("/admin/books");
  redirect("/admin/books?saved=1");
}

async function updateBookAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const yearRaw = String(formData.get("year") ?? "").trim();
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
  const removeCover = formData.get("removeCover") === "on";
  const pdfFile = formData.get("pdfFile");
  const coverFile = formData.get("coverFile");

  if (!id || !title) {
    redirect("/admin/books?error=1");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const existing = await pool.query(
    "SELECT file_url, cover_url FROM pdf_books WHERE id = $1",
    [id]
  );
  if (existing.rows.length === 0) {
    await pool.end();
    redirect("/admin/books");
  }

  const stamp = Date.now();
  let fileUrl: string = existing.rows[0].file_url;
  if (pdfFile instanceof File && pdfFile.size > 0) {
    const dir = path.join(process.cwd(), "public", "uploads", "books");
    fs.mkdirSync(dir, { recursive: true });
    const safePdf = `book-${stamp}.pdf`;
    await writeUploadedFile(pdfFile, path.join(dir, safePdf));
    fileUrl = `/uploads/books/${safePdf}`;
  }

  let coverUrl: string | null = removeCover ? null : existing.rows[0].cover_url;
  if (coverFile instanceof File && coverFile.size > 0) {
    coverUrl = await saveImage(coverFile);
  }

  await pool.query(
    "UPDATE pdf_books SET title = $1, description = $2, year = $3, file_url = $4, cover_url = $5 WHERE id = $6",
    [title, description, year, fileUrl, coverUrl, id]
  );
  await pool.end();

  revalidatePath("/books");
  revalidatePath("/admin/books");
  redirect("/admin/books?updated=1");
}

async function deleteBookAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  if (id) await pool.query("DELETE FROM pdf_books WHERE id = $1", [id]);
  await pool.end();
  revalidatePath("/books");
  revalidatePath("/admin/books");
  redirect("/admin/books");
}

export default async function AdminBooksPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; updated?: string; error?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let books: Array<{
    id: number;
    title: string;
    year: number | null;
    description: string | null;
    file_url: string;
    cover_url: string | null;
  }> = [];
  try {
    books = (
      await pool.query(
        "SELECT id, title, year, description, file_url, cover_url FROM pdf_books ORDER BY id DESC"
      )
    ).rows;
  } catch {
    books = [];
  } finally {
    await pool.end();
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-[2.4rem] text-ink">Книги в PDF</h1>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/10 px-4 py-3 text-sm text-olive">
          PDF-книга сохранена и добавлена на полку «Книги PDF».
        </p>
      ) : null}
      {sp.updated ? (
        <p className="border border-olive/30 bg-olive/10 px-4 py-3 text-sm text-olive">
          Изменения книги сохранены.
        </p>
      ) : null}
      {sp.error ? (
        <p className="border border-clay/30 bg-clay/10 px-4 py-3 text-sm text-clay">
          Укажите название книги и выберите PDF-файл.
        </p>
      ) : null}

      <form action={uploadBookAction} className="space-y-4 border border-line bg-white/[0.04] p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <input name="title" required placeholder="Название книги *" className="field" />
          <input name="year" placeholder="Год издания (2026)" className="field" />
          <PdfPicker />
          <textarea
            name="description"
            rows={2}
            placeholder="Краткая аннотация (необязательно)"
            className="field md:col-span-2"
          />
        </div>
        <button
          type="submit"
          className="bg-ink px-6 py-3 text-xs uppercase tracking-[0.16em] text-paper hover:bg-clay"
        >
          Загрузить PDF
        </button>
      </form>

      <div className="space-y-4">
        {books.map((b) => (
          <div key={b.id} className="border border-line bg-white/[0.02] p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {b.cover_url ? (
                  <img
                    src={b.cover_url}
                    alt={b.title}
                    width={40}
                    height={56}
                    style={{ width: "40px", height: "56px", maxWidth: "40px", maxHeight: "56px", minWidth: "40px" }}
                    className="shrink-0 border border-line object-cover"
                  />
                ) : (
                  <div style={{ width: 40, height: 56 }} className="flex shrink-0 items-center justify-center border border-line text-[0.55rem] uppercase text-muted">
                    PDF
                  </div>
                )}
                <span className="text-ink">
                  {b.title} {b.year ? `(${b.year})` : ""}
                </span>
              </div>
              <form action={deleteBookAction}>
                <input type="hidden" name="id" value={b.id} />
                <button type="submit" formAction={deleteBookAction} className="text-xs uppercase text-clay">
                  Удалить
                </button>
              </form>
            </div>

            <details className="mt-4 border-t border-line/60 pt-3">
              <summary className="cursor-pointer select-none text-xs uppercase tracking-[0.14em] text-clay hover:text-ink">
                Редактировать / добавить обложку
              </summary>
              <form action={updateBookAction} className="mt-4 space-y-3">
                <input type="hidden" name="id" value={b.id} />
                <div className="grid gap-3 md:grid-cols-2">
                  <input
                    name="title"
                    required
                    defaultValue={b.title}
                    placeholder="Название книги *"
                    className="field"
                  />
                  <input
                    name="year"
                    defaultValue={b.year ?? ""}
                    placeholder="Год издания (2026)"
                    className="field"
                  />
                  <EditBookFiles hasCover={Boolean(b.cover_url)} />
                  {b.cover_url ? (
                    <label className="flex items-center gap-2 text-xs text-muted md:col-span-2">
                      <input type="checkbox" name="removeCover" />
                      Удалить текущую обложку
                    </label>
                  ) : null}
                  <textarea
                    name="description"
                    rows={2}
                    defaultValue={b.description ?? ""}
                    placeholder="Краткая аннотация (необязательно)"
                    className="field md:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  className="border border-clay/60 bg-clay/20 px-5 py-2 text-xs uppercase tracking-[0.14em] text-ink hover:bg-clay hover:text-paper"
                >
                  Сохранить изменения
                </button>
              </form>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}
