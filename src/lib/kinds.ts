export const WORK_KINDS = [
  { value: "poem", label: "Стихотворение", plural: "Стихи" },
  { value: "cycle", label: "Цикл", plural: "Циклы" },
  { value: "prose", label: "Проза", plural: "Проза" },
  { value: "essay", label: "Эссе", plural: "Эссе" },
  { value: "article", label: "Статья", plural: "Статьи" },
  { value: "translation", label: "Перевод", plural: "Переводы" },
] as const;

export const COLLECTION_KINDS = [
  { value: "book", label: "Книга" },
  { value: "cycle", label: "Цикл" },
  { value: "section", label: "Раздел" },
  { value: "year", label: "Год" },
] as const;

export const ACCENTS = [
  { value: "clay", label: "Терракота" },
  { value: "olive", label: "Олива" },
  { value: "ink", label: "Чернила" },
  { value: "sand", label: "Песок" },
] as const;

export function kindLabel(kind: string): string {
  return WORK_KINDS.find((item) => item.value === kind)?.label ?? "Текст";
}

export function collectionKindLabel(kind: string): string {
  return COLLECTION_KINDS.find((item) => item.value === kind)?.label ?? "Сборник";
}

export const accentClasses: Record<string, { bg: string; ring: string; text: string }> = {
  clay: {
    bg: "bg-[#cd7a51]",
    ring: "ring-[#cd7a51]/25",
    text: "text-[#e39a72]",
  },
  olive: {
    bg: "bg-[#93a37c]",
    ring: "ring-[#93a37c]/25",
    text: "text-[#a9bb92]",
  },
  ink: {
    bg: "bg-[#f3ecdd]",
    ring: "ring-[#f3ecdd]/20",
    text: "text-[#f3ecdd]",
  },
  sand: {
    bg: "bg-[#d8b587]",
    ring: "ring-[#d8b587]/25",
    text: "text-[#d8b587]",
  },
};
