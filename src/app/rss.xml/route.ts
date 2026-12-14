import { getWorks } from "@/lib/data";
import { getSiteContent } from "@/lib/site-content";
import { site } from "@/lib/site";
import { firstLines } from "@/lib/utils";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const [works, content] = await Promise.all([
    getWorks({}, { limit: 30 }),
    getSiteContent(),
  ]);
  const items = works
    .map((work) => {
      const url = `${site.url}/poems/${work.slug}`;
      const description = work.annotation ?? firstLines(work.body, 3);
      const pubDate = (work.createdAt ?? new Date()).toUTCString();
      return `    <item>
      <title>${escapeXml(work.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(
        work.kind === "poem" ? "Стихотворение" : work.kind === "essay" ? "Эссе" : "Текст",
      )}</category>
      <description>${escapeXml(description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${content.author} — новые стихи и эссе`)}</title>
    <link>${site.url}/</link>
    <description>${escapeXml(content.description)}</description>
    <language>ru-RU</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
