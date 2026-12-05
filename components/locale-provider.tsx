"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { messages, type Locale, type Messages } from "@/components/translations";
import type { PublicPortfolioProfile } from "@/lib/portfolio-types";

type LocaleContextValue = {
  locale: Locale;
  messages: Messages;
  profile: PublicPortfolioProfile | null;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const projectSeoKeyBySlug = {
  "dakar-2026": "dakar",
  toktok: "toktok",
  "digijef-agency": "digijef",
  "max-it": "maxIt",
  "ina-store": "inaStore",
  ndaje: "ndaje",
  "pub-lab": "pubLab",
  karitediema: "karitediema",
} as const;

function getSeoContent(locale: Locale, pathname: string, profile: PublicPortfolioProfile | null) {
  const seo = messages[locale].seo;
  if (pathname === "/" && profile) {
    return {
      title: locale === "fr" ? profile.seo_title_fr : profile.seo_title_en,
      description: locale === "fr" ? profile.seo_description_fr : profile.seo_description_en,
    };
  }
  if (pathname === "/") return seo.home;
  if (pathname === "/about") return seo.about;
  if (pathname === "/services") return seo.services;
  if (pathname === "/contact") return seo.contact;
  if (pathname === "/projects") return seo.projects;

  const projectSlug = pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  if (projectSlug && projectSlug in projectSeoKeyBySlug) {
    return seo.details[projectSeoKeyBySlug[projectSlug as keyof typeof projectSeoKeyBySlug]];
  }
  return seo.site;
}

function setMetaContent(selector: string, attribute: "name" | "property", key: string, content: string) {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

export function LocaleProvider({
  children,
  initialLocale,
  initialProfile,
}: {
  children: ReactNode;
  initialLocale: Locale;
  initialProfile: PublicPortfolioProfile | null;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const pathname = usePathname();
  // `/sarr` is rewritten to `/admin`; usePathname keeps the public URL.
  const isAdmin = pathname?.startsWith("/admin") || pathname?.startsWith("/sarr") || false;
  const activeLocale = isAdmin ? "fr" : locale;
  const seoContent = useMemo(() => getSeoContent(activeLocale, pathname, initialProfile), [activeLocale, initialProfile, pathname]);

  useEffect(() => {
    document.title = seoContent.title;
    setMetaContent('meta[name="description"]', "name", "description", seoContent.description);
    setMetaContent('meta[property="og:title"]', "property", "og:title", seoContent.title);
    setMetaContent('meta[property="og:description"]', "property", "og:description", seoContent.description);
    setMetaContent('meta[property="og:locale"]', "property", "og:locale", locale === "fr" ? "fr_FR" : "en_GB");
    setMetaContent('meta[name="twitter:title"]', "name", "twitter:title", seoContent.title);
    setMetaContent('meta[name="twitter:description"]', "name", "twitter:description", seoContent.description);
  }, [locale, seoContent]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    document.documentElement.lang = isAdmin ? "fr" : nextLocale;
    try {
      window.localStorage.setItem("saer-locale", nextLocale);
    } catch (error) {
      console.warn("La langue sélectionnée n’a pas pu être enregistrée.", error);
    }
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `saer-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) document.documentElement.lang = "fr";
  }, [isAdmin]);

  const contextValue = useMemo(
    () => ({ locale: activeLocale, messages: messages[activeLocale], profile: initialProfile, setLocale }),
    [activeLocale, initialProfile, setLocale],
  );

  return <LocaleContext.Provider value={contextValue}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale doit être utilisé dans un LocaleProvider.");
  return context;
}
