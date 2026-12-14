import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Pool } from "pg";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function normalizeVideoOrder(pool: Pool) {
  const { rows } = await pool.query(
    "SELECT id FROM videos ORDER BY sort_order ASC, created_at DESC, id DESC"
  );
  for (let i = 0; i < rows.length; i += 1) {
    await pool.query("UPDATE videos SET sort_order = $1 WHERE id = $2", [i, rows[i].id]);
  }
}

async function addVideoAction(formData: FormData) {
  "use server";
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const yearRaw = String(formData.get("year") ?? "").trim();
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
  let videoUrl = String(formData.get("videoUrl") ?? "").trim();

  const file = formData.get("videoFile");
  if (file instanceof File && file.size > 0) {
    const ext = path.extname(file.name) || ".mp4";
    const safeName = `video-${Date.now()}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "videos");
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, safeName), Buffer.from(await file.arrayBuffer()));
    videoUrl = `/uploads/videos/${safeName}`;
  }

  if (!title || !videoUrl) {
    redirect("/admin/videos?error=1");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("UPDATE videos SET sort_order = sort_order + 1");
  await pool.query(
    "INSERT INTO videos (title, description, video_url, year, sort_order) VALUES ($1, $2, $3, $4, 0)",
    [title, description, videoUrl, year]
  );
  await normalizeVideoOrder(pool);
  await pool.end();

  revalidatePath("/videos");
  revalidatePath("/admin/videos");
  redirect("/admin/videos?saved=1");
}

async function moveVideoAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  const dir = String(formData.get("dir") ?? "");
  if (!id || (dir !== "up" && dir !== "down")) redirect("/admin/videos");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const { rows } = await pool.query(
    "SELECT id FROM videos ORDER BY sort_order ASC, created_at DESC, id DESC"
  );
  const idx = rows.findIndex((r) => Number(r.id) === id);
  const target = dir === "up" ? idx - 1 : idx + 1;
  if (idx !== -1 && target >= 0 && target < rows.length) {
    const tmp = rows[idx];
    rows[idx] = rows[target];
    rows[target] = tmp;
    for (let i = 0; i < rows.length; i += 1) {
      await pool.query("UPDATE videos SET sort_order = $1 WHERE id = $2", [i, rows[i].id]);
    }
  }
  await pool.end();

  revalidatePath("/videos");
  revalidatePath("/admin/videos");
  redirect("/admin/videos");
}

async function deleteVideoAction(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!id) redirect("/admin/videos");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("DELETE FROM videos WHERE id = $1", [id]);
  await normalizeVideoOrder(pool);
  await pool.end();

  revalidatePath("/videos");
  revalidatePath("/admin/videos");
  redirect("/admin/videos?deleted=1");
}

export default async function AdminVideosPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let videos: Array<{ id: number; title: string; video_url: string; year: number | null }> = [];
  try {
    const res = await pool.query(
      "SELECT id, title, video_url, year FROM videos ORDER BY sort_order ASC, created_at DESC, id DESC"
    );
    videos = res.rows;
  } catch {
    videos = [];
  } finally {
    await pool.end();
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Медиа</p>
        <h1 className="mt-2 font-display text-[2.4rem] leading-tight text-ink">Видеозаписи</h1>
        <p className="mt-2 text-sm text-muted">
          Можно загрузить видеофайл с компьютера или вставить ссылку (ВК Видео, Rutube, YouTube, Vimeo, Dzen, OK). Порядок задаётся стрелками справа.
        </p>
      </header>

      {sp.saved ? (
        <p className="border border-olive/30 bg-olive/5 px-4 py-3 text-sm text-olive">Видео добавлено на сайт.</p>
      ) : null}
      {sp.error ? (
        <p className="border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">Укажите название и выберите файл или вставьте ссылку.</p>
      ) : null}

      <form action={addVideoAction} encType="multipart/form-data" className="space-y-4 border border-line bg-white/[0.04] p-6">
        <h2 className="font-display text-xl text-ink">Добавить видео</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="field-label">Название *</label>
            <input name="title" required placeholder="Например: Творческий вечер, 2026" className="field" />
          </div>
          <div>
            <label className="field-label">Год</label>
            <input name="year" inputMode="numeric" pattern="\d{4}" placeholder="2026" className="field" />
          </div>
          <div>
            <label className="field-label">Вариант 1: Загрузить файл (MP4, WebM, MOV)</label>
            <input type="file" name="videoFile" accept="video/*" className="w-full text-sm text-ink-2 file:mr-3 file:border file:border-line file:bg-paper file:px-3 file:py-2 file:text-xs file:uppercase file:text-ink-2" />
          </div>
          <div>
            <label className="field-label">Вариант 2: Или ссылка / код iframe</label>
            <input name="videoUrl" placeholder="Ссылка на VK, Rutube, YouTube..." className="field" />
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Описание (необязательно)</label>
            <textarea name="description" rows={2} className="field resize-y" />
          </div>
        </div>
        <button type="submit" className="bg-ink px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-paper hover:bg-clay">
          Опубликовать видео
        </button>
      </form>

      <div className="space-y-3">
        {videos.map((v, idx) => (
          <div key={v.id} className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white/[0.03] px-5 py-4">
            <div className="min-w-0">
              <p className="font-display text-lg text-ink">
                {idx + 1}. {v.title} {v.year ? `(${v.year})` : ""}
              </p>
              <p className="truncate text-xs text-muted">{v.video_url}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <form action={moveVideoAction}>
                <input type="hidden" name="id" value={v.id} />
                <input type="hidden" name="dir" value="up" />
                <button
                  type="submit"
                  disabled={idx === 0}
                  className="border border-line px-3 py-1.5 text-xs text-ink transition-colors hover:border-clay hover:text-clay disabled:opacity-30"
                >
                  ↑ Выше
                </button>
              </form>
              <form action={moveVideoAction}>
                <input type="hidden" name="id" value={v.id} />
                <input type="hidden" name="dir" value="down" />
                <button
                  type="submit"
                  disabled={idx === videos.length - 1}
                  className="border border-line px-3 py-1.5 text-xs text-ink transition-colors hover:border-clay hover:text-clay disabled:opacity-30"
                >
                  ↓ Ниже
                </button>
              </form>
              <form action={deleteVideoAction}>
                <input type="hidden" name="id" value={v.id} />
                <button type="submit" className="border border-clay/40 px-3 py-1.5 text-xs uppercase text-clay hover:bg-clay hover:text-paper">
                  Удалить
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
