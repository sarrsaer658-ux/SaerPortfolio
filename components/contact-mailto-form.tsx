"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/components/locale-provider";

export function ContactMailtoForm({ email }: { email: string }) {
  const { locale } = useLocale();
  const [ready, setReady] = useState(false);

  function openEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = String(form.get("subject") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const sender = String(form.get("sender") ?? "").trim();
    const body = `${message}\n\n${locale === "fr" ? "De" : "From"} : ${sender}`;
    setReady(true);
    window.location.href = `mailto:${encodeURI(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={openEmail}>
      <label className="contact-form-field">
        <span>{locale === "fr" ? "Votre nom" : "Your name"}</span>
        <input name="sender" autoComplete="name" maxLength={120} required placeholder={locale === "fr" ? "Nom et prénom" : "First and last name"} />
      </label>
      <label className="contact-form-field">
        <span>{locale === "fr" ? "Sujet du projet" : "Project subject"}</span>
        <input name="subject" maxLength={160} required placeholder={locale === "fr" ? "Parlons de votre projet…" : "Tell me about your project…"} />
      </label>
      <label className="contact-form-field contact-form-message">
        <span>{locale === "fr" ? "Votre message" : "Your message"}</span>
        <textarea name="message" rows={5} maxLength={3000} required placeholder={locale === "fr" ? "Quelques lignes suffisent pour commencer." : "A few lines are enough to get started."} />
      </label>
      <div className="contact-form-submit">
        <button className="button button-primary magnetic" type="submit">{locale === "fr" ? "Préparer mon message" : "Prepare my message"} <span aria-hidden="true">↗</span></button>
        <p role="status" aria-live="polite">{ready ? (locale === "fr" ? "Votre application e-mail devrait s’ouvrir avec le message prérempli." : "Your email app should open with your message ready to send.") : (locale === "fr" ? "Le message reste dans votre application e-mail jusqu’à son envoi." : "Your message stays in your email app until you send it.")}</p>
      </div>
    </form>
  );
}
