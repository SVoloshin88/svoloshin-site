const MONTHS: Record<string, number> = {
  "января": 1, "январь": 1, "янв": 1,
  "февраля": 2, "февраль": 2, "фев": 2,
  "марта": 3, "март": 3, "мар": 3,
  "апреля": 4, "апрель": 4, "апр": 4,
  "мая": 5, "май": 5,
  "июня": 6, "июнь": 6, "июн": 6,
  "июля": 7, "июль": 7, "июл": 7,
  "августа": 8, "август": 8, "авг": 8,
  "сентября": 9, "сентябрь": 9, "сен": 9,
  "октября": 10, "октябрь": 10, "окт": 10,
  "ноября": 11, "ноябрь": 11, "ноя": 11,
  "декабря": 12, "декабрь": 12, "дек": 12,
};

export function workDateKey(work: { year?: number | null; writtenOn?: string | null }): number {
  const raw = (work.writtenOn ?? "").trim().toLowerCase();
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return Number(iso[1]) * 10000 + Number(iso[2]) * 100 + Number(iso[3]);

  const ru = raw.match(/(?:(\d{1,2})\s+)?([а-яё]+)\s+(\d{4})/);
  if (ru && MONTHS[ru[2]]) {
    const day = ru[1] ? Number(ru[1]) : 1;
    return Number(ru[3]) * 10000 + MONTHS[ru[2]] * 100 + day;
  }

  return (work.year ?? 0) * 10000;
}

export function sortWorksByWrittenDate<
  T extends { year?: number | null; writtenOn?: string | null; sortOrder?: number | null; id: number }
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const diff = workDateKey(b) - workDateKey(a);
    if (diff !== 0) return diff;
    const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return b.id - a.id;
  });
}
