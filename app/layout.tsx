import type { Metadata } from "next";
import Script from "next/script";
import { Bodoni_Moda, DM_Sans } from "next/font/google";
import { LocaleProvider } from "@/components/locale-provider";
import { DevelopmentBrandBadge } from "@/components/development-brand-badge";
import { getServerLocale } from "@/components/locale-server";
import { getSeoMetadata } from "@/components/seo-metadata";
import { getPublicProfile } from "@/lib/portfolio-data";
import { CreativeInteractions, RouteTransition } from "@/components/creative-interactions";
import { PageViewTracker } from "@/components/page-view-tracker";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-heading",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const [locale, profile] = await Promise.all([getServerLocale(), getPublicProfile()]);
  const metadata = getSeoMetadata(locale, "site");
  if (!profile) return metadata;

  const title = locale === "fr" ? profile.seo_title_fr : profile.seo_title_en;
  const description = locale === "fr" ? profile.seo_description_fr : profile.seo_description_en;
  return {
    ...metadata,
    title,
    description,
    openGraph: { ...metadata.openGraph, title, description },
    twitter: { ...metadata.twitter, title, description },
  };
}

type LayoutProps = { children: React.ReactNode };

export const instant = false;

export default async function RootLayout({ children }: LayoutProps) {
  const [locale, profile] = await Promise.all([getServerLocale(), getPublicProfile()]);

  return (
    <html lang={locale} data-theme="light" data-scroll-behavior="instant" suppressHydrationWarning className={`h-full antialiased ${bodoni.variable} ${dmSans.variable}`}>
      <body className="min-h-full flex flex-col">
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js-enabled"); document.documentElement.dataset.theme = "light"; try { const savedTheme = window.localStorage.getItem("saer-theme-v2"); if (savedTheme === "dark" || savedTheme === "light") document.documentElement.dataset.theme = savedTheme; } catch (error) { console.warn("Le thème enregistré n’a pas pu être lu.", error); }`,
          }}
        />
        <LocaleProvider initialLocale={locale} initialProfile={profile}>
          <PageViewTracker />
          <RouteTransition>{children}</RouteTransition>
          <CreativeInteractions />
          {process.env.NODE_ENV === "development" && <DevelopmentBrandBadge />}
        </LocaleProvider>
      </body>
    </html>
  );
}
