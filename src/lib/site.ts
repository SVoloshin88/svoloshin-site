export const site = {
  author: "Сергей Волошин",
  role: "поэт, член Союза писателей России",
  shortName: "С. Волошин",
  monogram: "СВ",
  tagline: "Стихи, книги, эссе",
  url: ((process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost") ? process.env.NEXT_PUBLIC_SITE_URL : "") || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://svoloshin-site-swart.vercel.app")).replace(/\/$/, ""),
} as const;

export const contactNote =
  "По вопросам изданий, чтений и перепечатки текстов напишите через форму ниже. Пожалуйста, указывайте издание и цель обращения.";
