import { Pool } from "pg";
import { BooksShelf, type PdfBookItem } from "@/components/books-shelf";

export const dynamic = "force-dynamic";

export default async function BooksPage() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let books: PdfBookItem[] = [];
  try {
    await pool.query("ALTER TABLE pdf_books ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0");
    const res = await pool.query(
      "SELECT id, title, year, description, file_url, cover_url FROM pdf_books ORDER BY sort_order ASC, id DESC"
    );
    books = res.rows;
  } catch {
    books = [];
  } finally {
    await pool.end();
  }

  return (
    <div className="container-page py-14 lg:py-20">
      <header className="max-w-2xl border-b border-line pb-8">
        <p className="eyebrow">Издания</p>
        <h1 className="mt-3 font-display text-[2.8rem] leading-[1.02] text-ink md:text-[3.6rem]">
          Книги в PDF
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Нажмите на обложку, чтобы открыть книгу в полноэкранном окне чтения или скачать файл.
        </p>
      </header>
      <div className="mt-12">
        <BooksShelf books={books} />
      </div>
    </div>
  );
}
