"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/components/locale-provider";

type SubmissionState = "idle" | "sending" | "sent" | "stored" | "error" | "unavailable";

export function ContactForm({ email }: { email: string }) {
  const { locale } = useLocale();
  const [state, setState] = useState<SubmissionState>("idle");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setState("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.get("fullName"),
          email: values.get("email"),
          subject: values.get("subject"),
          message: values.get("message"),
          website: values.get("website"),
        }),
      });

      const result = await response.json().catch(() => null) as { emailSent?: boolean } | null;
      if (response.ok) {
        form.reset();
        setState(result?.emailSent ? "sent" : "stored");
      } else if (response.status === 503) {
        setState("unavailable");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  const statusText = state === "sending"
    ? locale === "fr" ? "Envoi en cours…" : "Sending…"
    : state === "sent"
      ? locale === "fr" ? "Votre message a bien été envoyé. Merci !" : "Your message was sent. Thank you!"
      : state === "stored"
        ? locale === "fr" ? "Message reçu et enregistré dans mon espace admin. L’alerte e-mail n’est pas encore configurée." : "Your message was received and saved in my admin inbox. Email notifications are not configured yet."
      : state === "unavailable"
        ? locale === "fr" ? "L’envoi du formulaire n’est pas encore configuré. Écrivez-moi directement à l’adresse ci-contre." : "The contact form is not configured yet. Please email me directly using the address shown here."
        : state === "error"
          ? locale === "fr" ? "Le message n’a pas pu être envoyé. Réessayez ou écrivez-moi directement." : "Your message could not be sent. Please try again or email me directly."
          : locale === "fr" ? "Remplissez les champs pour m’envoyer un message." : "Fill in the fields to send me a message.";

  return (
    <form className="contact-form" onSubmit={submitMessage} aria-busy={state === "sending"}>
      <label className="contact-form-field">
        <span>{locale === "fr" ? "Nom complet" : "Full name"}</span>
        <input name="fullName" autoComplete="name" maxLength={120} required placeholder={locale === "fr" ? "Nom et prénom" : "First and last name"} />
      </label>
      <label className="contact-form-field">
        <span>{locale === "fr" ? "Adresse e-mail" : "Email address"}</span>
        <input name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required placeholder="nom@exemple.com" />
      </label>
      <label className="contact-form-field contact-form-subject">
        <span>{locale === "fr" ? "Objet du message" : "Subject"}</span>
        <input name="subject" maxLength={160} required placeholder={locale === "fr" ? "L’objet de votre message" : "What is your message about?"} />
      </label>
      <label className="contact-form-field contact-form-message">
        <span>{locale === "fr" ? "Message" : "Message"}</span>
        <textarea name="message" rows={5} maxLength={4000} required placeholder={locale === "fr" ? "Quelques lignes suffisent pour commencer." : "A few lines are enough to get started."} />
      </label>
      <label className="contact-form-trap" aria-hidden="true">
        <span>Website</span>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="contact-form-submit">
        <button className="button button-primary" type="submit" disabled={state === "sending"}>
          {state === "sending" ? (locale === "fr" ? "Envoi…" : "Sending…") : (locale === "fr" ? "Envoyer" : "Send message")}
          <span aria-hidden="true">↗</span>
        </button>
        <p role="status" aria-live="polite">{statusText}{state === "stored" || state === "unavailable" || state === "error" ? <> <a href={`mailto:${email}`}>{email}</a></> : null}</p>
      </div>
    </form>
  );
}
