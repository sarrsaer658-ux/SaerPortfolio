"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights } from "@/components/translations";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { getProfileSocialLinks } from "@/components/profile-content";
import { ContactForm } from "@/components/contact-form";

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const targets = ref.current?.querySelectorAll<HTMLElement>(".reveal");
    if (!targets) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return ref;
}

export default function Contact() {
  const wrap = useReveal();
  const { locale, messages, profile } = useLocale();
  const email = profile?.email ?? "saersarr.digital@gmail.com";
  const phone = profile?.phone ?? "+221 76 268 14 10";
  const phoneLink = phone.replace(/[^\d+]/g, "");
  const whatsappNumber = phone.replace(/\D/g, "");
  const location = profile
    ? locale === "fr" ? profile.location_fr : profile.location_en
    : messages.contact.locationValue;
  const socialLinks = getProfileSocialLinks(profile);
  return (
    <div ref={wrap}>
      <SiteHeader />
      <main>
        <section className="contact-page section">
          <div className="contact-copy reveal"><p className="eyebrow">{messages.contact.eyebrow}</p><h1>{messages.contact.titleFirst}<br /><em>{messages.contact.titleSecond}</em></h1><p className="contact-page-lead">{locale === "fr" ? "Décris-moi ton idée. Je te répondrai avec une première piste pour la faire avancer." : "Tell me about your idea. I’ll reply with a first thought to help move it forward."}</p></div>
          <div className="contact-page-body">
            <div className="contact-details reveal">
              <a href={`mailto:${email}`}><span>{messages.contact.email}</span><strong>{email}</strong></a>
              <a href={`tel:${phoneLink}`}><span>{messages.contact.phone}</span><strong>{phone}</strong></a>
              {whatsappNumber.length >= 8 && (
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                  <span>WhatsApp</span><strong>{messages.contact.whatsapp} ↗</strong>
                </a>
              )}
              <div><span>{messages.contact.location}</span><strong>{location}</strong></div>
              {socialLinks.length > 0 && (
                <nav className="contact-social-links" aria-label={locale === "fr" ? "Réseaux sociaux" : "Social links"}>
                  {socialLinks.map((social) => <a href={social.url} key={social.url} target="_blank" rel="noopener noreferrer">{social.label} ↗</a>)}
                </nav>
              )}
            </div>
            <ContactForm email={email} />
          </div>
        </section>
      </main>
      <footer className="site-footer reveal"><Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link><p>{getFooterRights(locale)}</p><Link href="#top">{messages.common.backToTop}</Link></footer>
    </div>
  );
}
