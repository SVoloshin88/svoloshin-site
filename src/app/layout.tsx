import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return buildMetadata(content);
}

function buildMetadata(content: Awaited<ReturnType<typeof getSiteContent>>): Metadata {
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${content.author} — ${content.tagline.toLowerCase()} | ${content.role}`,
      template: `%s — ${content.author}`,
    },
    description: content.description,
    applicationName: `${content.author} · официальный сайт`,
    authors: [{ name: content.author, url: site.url }],
    creator: content.author,
    publisher: content.author,
    keywords: [
      content.author,
      `${content.author} стихи`,
      `поэт ${content.author}`,
      `${content.author} стихотворения`,
      "современная русская поэзия",
      "Союз писателей России",
      "стихи читать онлайн",
      "книги стихов",
      "эссе о поэзии",
    ],
    category: "Литература",
    alternates: {
      canonical: "/",
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: site.url,
      siteName: `${content.author} — официальный сайт поэта`,
      title: `${content.author} — ${content.role}`,
      description: content.description,
      images: [
        {
          url: "/images/hero.jpg",
          width: 2048,
          height: 2048,
          alt: `${content.author} — стихи, книги, эссе`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${content.author} — ${content.role}`,
      description: content.description,
      images: ["/images/hero.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
    },
    other: {
      "yandex-verification": process.env.YANDEX_VERIFICATION ?? "",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#15110d",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const content = await getSiteContent();
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://googleapis.com" />
        <link rel="preconnect" href="https://gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://googleapis.com"
        />
        <link rel="alternate" type="application/rss+xml" title={`${content.author} — новые тексты`} href="/rss.xml" />
        <JsonLd data={[personJsonLd(content), websiteJsonLd(content)]} />
      </head>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-line focus:bg-paper focus:px-4 focus:py-2"
        >
          Перейти к содержанию
        </a>
        <div className="book-sheet">
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
