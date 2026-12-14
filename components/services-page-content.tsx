"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights } from "@/components/translations";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import type { PortfolioService } from "@/lib/portfolio-types";

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return ref;
}

export default function Services({ cmsServices }: { cmsServices: PortfolioService[] | null }) {
  const wrap = useReveal();
  const { locale, messages } = useLocale();
  const serviceIconPaths: Record<string, string> = {
    fingerprint: "M12 3a8 8 0 0 0-8 8m8-8a8 8 0 0 1 8 8m-8-4a4 4 0 0 0-4 4m4-4a4 4 0 0 1 4 4m-4 0v9m-4-7a4 4 0 0 0 4 4m4-4a4 4 0 0 1-4 4",
    "pen-tool": "m12 19 7-7-4-4-7 7-1 5 5-1Zm3-14 4 4m-8-1 4 4M5 21h14",
    layout: "M4 4h16v16H4zM4 10h16M10 10v10",
    megaphone: "m3 11 13-5v12L3 13v-2Zm13-3 3-2v12l-3-2m-9-2 2 6h4l-2-5",
    users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.9a4 4 0 0 1 0 7.8m2 4.1a4 4 0 0 1 2 3.5V21",
    clapperboard: "M4 8h16v12H4zM4 8l2-4h16l-2 4m-9-4-2 4m6-4-2 4",
    sparkles: "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 11 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z",
  };
  const services = cmsServices
    ? cmsServices.map((service) => ({
      title: locale === "fr" ? service.title_fr : service.title_en || service.title_fr,
      description: locale === "fr" ? service.description_fr : service.description_en || service.description_fr,
      icon: service.icon,
    }))
    : messages.services.items.map((service, index) => ({
      ...service,
      icon: ["fingerprint", "pen-tool", "layout", "megaphone", "users", "clapperboard"][index] ?? "sparkles",
    }));
  return (
    <div ref={wrap}>
      <SiteHeader />
      <main>
        <section className="inner-hero section reveal"><p className="eyebrow">{messages.services.eyebrow}</p><h1>{messages.services.titleFirst}<br /><em>{messages.services.titleSecond}</em></h1></section>
        <section className="section services-list">
          {services.map(({ title, description, icon }, index) => (
            <article className="service-row reveal" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span className="service-icon" aria-hidden="true">{icon && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={serviceIconPaths[icon] ?? serviceIconPaths.sparkles} /></svg>}</span>
              <h2>{title}</h2><p>{description}</p>
            </article>
          ))}
        </section>
        <section className="section service-cta reveal"><p>{messages.services.ctaQuestion}</p><Link className="button button-primary" href="/contact">{messages.services.ctaButton} <span>↗</span></Link></section>
      </main>
      <footer className="site-footer reveal"><Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link><p>{getFooterRights(locale)}</p><Link href="#top">{messages.common.backToTop}</Link></footer>
    </div>
  );
}
