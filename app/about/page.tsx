"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights } from "@/components/translations";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { getCvDownloadUrl } from "@/lib/cv-url";
import { getAboutContent } from "@/components/profile-content";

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

export default function About() {
  const wrap = useReveal();
  const { locale, messages, profile } = useLocale();
  const about = getAboutContent(profile, locale);
  const nameParts = profile?.professional_name.trim().split(/\s+/) ?? ["Saer", "Sarr"];
  const firstName = nameParts[0] ?? "Saer";
  const lastName = nameParts.slice(1).join(" ");
  const experience = about?.experience ?? [{
    period: messages.about.experiencePeriod,
    role: messages.about.experienceRole,
    company: "DIGIJËF AGENCY",
    description: messages.about.experienceDescription,
  }];
  const education = about?.education ?? [
    { period: messages.about.educationDigitalPeriod, title: messages.about.educationDigitalTitle, institution: messages.about.educationCompany },
    { period: messages.about.educationUniversityPeriod, title: messages.about.educationUniversityTitle, institution: messages.about.educationUniversity },
    { period: messages.about.educationBacPeriod, title: messages.about.educationBacTitle, institution: messages.about.educationBac },
  ];
  const skills = about?.skills ?? [
    { name: messages.about.skillBranding, tools: "Adobe Illustrator · Adobe Photoshop · Canva" },
    { name: messages.about.skillUiUx, tools: "Figma · Balsamiq" },
    { name: messages.about.skillAudiovisual, tools: "DaVinci Resolve · Adobe Premiere · Wondershare Filmora" },
    { name: messages.about.skillCommunication, tools: "Meta Business Suite · Agorapulse · Brand24" },
    { name: messages.about.skillProjectManagement, tools: "Trello · Slack · Jira · ClickUp" },
    { name: messages.about.skillCollaboration, tools: "Microsoft Office · Google Workspace · Notion" },
  ];
  const portraitUrl = profile?.profilePhotoUrl ?? "/saer-professionnel.png";
  const cvUrl = profile?.cvUrl ?? "/CV_Saer_Sarr.pdf";
  const statusLabels: Record<string, { fr: string; en: string }> = {
    in_position: { fr: "En poste", en: "Employed" },
    internship: { fr: "En stage", en: "Internship" },
    available: { fr: "Disponible", en: "Available" },
    freelance: { fr: "Disponible en freelance", en: "Available for freelance" },
  };
  return (
    <div ref={wrap}>
      <SiteHeader />
      <main>
        <section className="section about-profile-hero reveal">
          <div className="about-profile-copy">
            <p className="eyebrow">{messages.about.eyebrow}</p>
            <h1>{firstName} {lastName}<br /><em>{profile ? (locale === "fr" ? profile.professional_title_fr : profile.professional_title_en) : messages.about.titleRole}</em></h1>
            {profile?.professionalStatus && statusLabels[profile.professionalStatus] && <p className="professional-status-badge"><span aria-hidden="true" />{statusLabels[profile.professionalStatus][locale]}</p>}
            <p className="about-profile-lead">{about?.lead ?? messages.about.lead}</p>
            <div className="about-profile-actions">
              <a className="button button-secondary" href="/cv" target="_blank" rel="noopener noreferrer">{locale === "fr" ? "Voir mon CV" : "View my CV"} <span aria-hidden="true">↗</span></a>
              <a className="button button-primary" href={getCvDownloadUrl(cvUrl)} download="CV_Saer_Sarr.pdf">{messages.home.cvCta} <span aria-hidden="true">↓</span></a>
              <Link className="button button-secondary" href="/contact">{messages.common.contactCta} <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <figure className="about-profile-portrait">
            {portraitUrl.startsWith("http") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portraitUrl} alt={profile?.professional_name ?? "Saer Sarr"} loading="lazy" />
            ) : (
              <Image src={portraitUrl} alt={profile?.professional_name ?? "Saer Sarr"} fill sizes="(max-width: 760px) 100vw, 42vw" />
            )}
            <figcaption>{profile?.professional_name ?? "Saer Sarr"} · {profile ? (locale === "fr" ? profile.location_fr : profile.location_en) : messages.contact.locationValue}</figcaption>
          </figure>
        </section>
        <section className="section about-detail about-story reveal">
          <div>
            <p>{about?.paragraphs[0] ?? messages.about.paragraphOne}</p>
          </div>
          <div className="about-body">
            <p>{about?.paragraphs[1] ?? messages.about.paragraphTwo}</p>
            <p>{about?.paragraphs[2] ?? messages.about.paragraphThree}</p>
          </div>
        </section>
        <section className="section experience reveal">
          <div className="section-heading"><p>{messages.about.experienceEyebrow}</p><h2>{messages.about.experienceTitle}</h2></div>
          <div className="timeline" tabIndex={0} aria-label={messages.about.experienceTitle}>
            {experience.map((item) => <article className="timeline-item" key={`${item.period}-${item.role}`}><span className="timeline-period">{item.period}</span><div className="timeline-content"><h3>{item.role}</h3><p className="timeline-company">{item.company}</p><p className="timeline-desc">{item.description}</p></div></article>)}
          </div>
        </section>
        <section className="section experience reveal">
          <div className="section-heading"><p>{messages.about.educationEyebrow}</p><h2>{messages.about.educationTitle}</h2></div>
          <div className="timeline" tabIndex={0} aria-label={messages.about.educationTitle}>
            {education.map((item) => <article className="timeline-item" key={`${item.period}-${item.title}`}><span className="timeline-period">{item.period}</span><div className="timeline-content"><h3>{item.title}</h3><p className="timeline-company">{item.institution}</p></div></article>)}
          </div>
        </section>
        <section className="section skills-section reveal">
          <div className="section-heading"><p>{messages.about.skillsEyebrow}</p><h2>{messages.about.skillsTitle}</h2></div>
          <div className="skills-grid">
            {skills.map(({ name, tools }) => <article key={name}><h3>{name}</h3><p>{tools}</p></article>)}
          </div>
        </section>
        {profile?.certifications.length ? <section className="section certification-section reveal">
          <div className="section-heading"><p>{locale === "fr" ? "PARCOURS & APPRENTISSAGE" : "LEARNING & DEVELOPMENT"}</p><h2>{locale === "fr" ? "Certifications & attestations" : "Certificates & credentials"}</h2></div>
          <div className="certification-grid">{profile.certifications.map((item) => <article className="certification-card" key={item.id}>
            <span className="certification-mark" aria-hidden="true">✳</span><h3>{locale === "fr" ? item.title_fr : item.title_en || item.title_fr}</h3>
            {(locale === "fr" ? item.issuer_fr : item.issuer_en || item.issuer_fr) && <p className="timeline-company">{locale === "fr" ? item.issuer_fr : item.issuer_en || item.issuer_fr}</p>}
            {item.obtained_on && <p className="certification-date">{new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { year: "numeric", month: "long" }).format(new Date(`${item.obtained_on}T00:00:00`))}</p>}
            <div className="certification-links">{item.certificate_media_id && <Link href={`/api/learning-files/${encodeURIComponent(item.certificate_media_id)}`} target="_blank" rel="noopener noreferrer">{locale === "fr" ? "Voir le justificatif ↗" : "View credential ↗"}</Link>}{item.verification_url && <a href={item.verification_url} target="_blank" rel="noopener noreferrer">{locale === "fr" ? "Vérifier ↗" : "Verify ↗"}</a>}</div>
          </article>)}</div>
        </section> : null}
      </main>
      <footer className="site-footer reveal"><Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link><p>{getFooterRights(locale)}</p><Link href="#top">{messages.common.backToTop}</Link></footer>
    </div>
  );
}
