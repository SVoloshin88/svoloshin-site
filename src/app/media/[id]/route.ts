import { db } from "@/db";
import { media } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const mediaId = Number(id);
  if (!Number.isFinite(mediaId)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const rows = await db
      .select({ data: media.data, mimeType: media.mimeType })
      .from(media)
      .where(eq(media.id, mediaId))
      .limit(1);
    const row = rows[0];
    if (!row) return new Response("Not found", { status: 404 });

    const bytes = new Uint8Array(Buffer.from(row.data, "base64"));
    return new Response(bytes, {
      headers: {
        "Content-Type": row.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[media] read failed", error);
    return new Response("Server error", { status: 500 });
  }
}
