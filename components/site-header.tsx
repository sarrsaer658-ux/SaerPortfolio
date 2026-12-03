"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { useLocale } from "@/components/locale-provider";

export default function SiteHeader() {
  const pathname = usePathname();
  const { locale, messages, setLocale } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = [
    { href: "/about", label: messages.common.about },
    { href: "/services", label: messages.common.services },
    { href: "/projects", label: messages.common.projects },
    { href: "/resources", label: messages.common.resources },
    { href: "/contact", label: messages.common.contact },
  ];

  function toggleTheme() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      window.localStorage.setItem("saer-theme-v2", theme);
    } catch (error) {
      console.warn("The selected theme could not be saved.", error);
    }
  }

  function isActive(href: string) {
    return pathname === href || (href === "/projects" && pathname.startsWith("/projects/"));
  }

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label={messages.common.homeLabel}>
        <BrandLogo className="brand-mark" />
      </Link>
      <nav className="nav-links" aria-label={messages.common.navigationLabel}>
        {navigation.map(({ href, label }) => (
          <Link href={href} className={isActive(href) ? "active" : undefined} aria-current={isActive(href) ? "page" : undefined} onClick={() => setMenuOpen(false)} key={href}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? (locale === "fr" ? "Fermer le menu" : "Close menu") : (locale === "fr" ? "Ouvrir le menu" : "Open menu")}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <div className="language-toggle" role="group" aria-label={messages.common.languageLabel}>
          <button type="button" className={locale === "fr" ? "active" : undefined} aria-pressed={locale === "fr"} onClick={() => setLocale("fr")}>FR</button>
          <button type="button" className={locale === "en" ? "active" : undefined} aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
        </div>
        <button
          className="theme-toggle"
          type="button"
          aria-label={messages.common.themeToggle}
          onClick={toggleTheme}
        >
          <span className="theme-icon theme-icon-light" aria-hidden="true">☀️</span>
          <span className="theme-icon theme-icon-dark" aria-hidden="true">🌙</span>
        </button>
        <Link className="nav-cta" href="/contact">{messages.common.contactCta}</Link>
      </div>
      <nav id="primary-navigation" className={`mobile-navigation${menuOpen ? " is-open" : ""}`} aria-label={messages.common.navigationLabel} inert={!menuOpen}>
        <Link className="mobile-navigation-brand" href="/" aria-label={messages.common.homeLabel} onClick={() => setMenuOpen(false)}><BrandLogo className="mobile-navigation-logo" /></Link>
        {navigation.map(({ href, label }) => (
          <Link href={href} className={isActive(href) ? "active" : undefined} aria-current={isActive(href) ? "page" : undefined} onClick={() => setMenuOpen(false)} key={href}>
            {label}<span aria-hidden="true">↗</span>
          </Link>
        ))}
        <Link className="mobile-navigation-cta" href="/contact" onClick={() => setMenuOpen(false)}>{messages.common.contactCta}<span aria-hidden="true">↗</span></Link>
      </nav>
    </header>
  );
}
