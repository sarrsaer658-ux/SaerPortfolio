"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { adminCopy } from "@/components/admin/admin-copy";
import { signOutAction } from "@/app/admin/actions";

const navigation = [
  { href: "/sarr/dashboard", key: "dashboard" },
  { href: "/sarr/projects", key: "projects" },
  { href: "/sarr/services", key: "services" },
  { href: "/sarr/about", key: "about" },
  { href: "/sarr/media", key: "media" },
  { href: "/sarr/resources", key: "resources" },
  { href: "/sarr/certifications", key: "certifications" },
  { href: "/sarr/messages", key: "messagesCount" },
  { href: "/sarr/profile", key: "profileStatus" },
  { href: "/sarr/settings", key: "settings" },
] as const;

const publicPortfolioUrl = "https://saer-digital.vercel.app";

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("saer-theme-v2", nextTheme);
    } catch (error) {
      console.warn("The selected theme could not be saved.", error);
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/sarr/dashboard">{copy.title}<span>SAËR</span></Link>
        <nav className="admin-navigation" aria-label={copy.title}>
          {navigation.map(({ href, key }) => (
            <Link href={href} key={href}>{copy[key]}</Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
            <Link href={publicPortfolioUrl} target="_blank" rel="noopener noreferrer">{copy.portfolio} ↗</Link>
          <span className="admin-user-email">{email}</span>
          <form action={signOutAction}>
            <button className="admin-text-button" type="submit">{copy.logout}</button>
          </form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>{copy.title}</span>
          <div className="admin-topbar-actions">
            <span className="admin-locale-toggle" aria-label="Interface en français">FR</span>
            <button className="admin-theme-toggle" type="button" onClick={toggleTheme} aria-label={copy.theme}>◐</button>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

export function AdminConfigNotice() {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-config-title">
        <Link className="admin-login-brand" href="/">SAËR</Link>
        <h1 id="admin-config-title">{copy.configureTitle}</h1>
        <p>{copy.configureBody}</p>
        <Link className="admin-button" href={publicPortfolioUrl}>{copy.portfolio}</Link>
      </section>
    </main>
  );
}

export function AdminPageHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="admin-page-heading">
      <div><p>SAËR · ADMINISTRATION</p><h1>{title}</h1></div>
      <p className="admin-page-description">{description}</p>
    </div>
  );
}

export function AdminNotice({ children, tone = "success" }: { children: React.ReactNode; tone?: "success" | "error" }) {
  return <p className={`admin-notice admin-notice-${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</p>;
}

export function AdminMigrationNotice() {
  return <section className="admin-panel"><h2>Données indisponibles</h2><p>La lecture des données n’a pas abouti. Vérifiez la connexion et les autorisations Supabase.</p></section>;
}
