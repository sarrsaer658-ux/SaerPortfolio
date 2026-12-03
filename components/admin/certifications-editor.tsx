"use client";

import { useActionState } from "react";
import { useLocale } from "@/components/locale-provider";
import { AttachmentUpload } from "@/components/admin/attachment-upload";
import { deleteCertificationAction, saveCertificationAction } from "@/app/admin/actions";
import type { AdminPortfolioCertification } from "@/lib/portfolio-types";

function CertificationForm({ item }: { item?: AdminPortfolioCertification }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [state, action, pending] = useActionState(saveCertificationAction, {});
  return <form className="admin-form-grid" action={action}>
    <input type="hidden" name="id" value={item?.id ?? ""} />
    <label className="admin-field"><span>{fr ? "Nom — Français" : "Name — French"}</span><input name="title_fr" defaultValue={item?.title_fr ?? ""} maxLength={180} required /></label>
    <label className="admin-field"><span>{fr ? "Nom — Anglais" : "Name — English"}</span><input name="title_en" defaultValue={item?.title_en ?? ""} maxLength={180} /></label>
    <label className="admin-field"><span>{fr ? "Organisme — Français" : "Issuer — French"}</span><input name="issuer_fr" defaultValue={item?.issuer_fr ?? ""} maxLength={180} /></label>
    <label className="admin-field"><span>{fr ? "Organisme — Anglais" : "Issuer — English"}</span><input name="issuer_en" defaultValue={item?.issuer_en ?? ""} maxLength={180} /></label>
    <label className="admin-field"><span>{fr ? "Date d’obtention" : "Date obtained"}</span><input type="date" name="obtained_on" defaultValue={item?.obtained_on ?? ""} /></label>
    <label className="admin-field"><span>{fr ? "Lien de vérification HTTPS (facultatif)" : "HTTPS verification link (optional)"}</span><input type="url" name="verification_url" defaultValue={item?.verification_url ?? ""} placeholder="https://" /></label>
    <label className="admin-field admin-field-full"><span>{fr ? "Description — Français" : "Description — French"}</span><textarea name="description_fr" defaultValue={item?.description_fr ?? ""} maxLength={1200} rows={3} /></label>
    <label className="admin-field admin-field-full"><span>{fr ? "Description — Anglais" : "Description — English"}</span><textarea name="description_en" defaultValue={item?.description_en ?? ""} maxLength={1200} rows={3} /></label>
    <AttachmentUpload key={item?.id ?? "new-certification"} initialId={item?.certificate_media_id ?? ""} fieldName="certificate_media_id" locale={locale} />
    <label className="admin-field"><span>{fr ? "Ordre d’affichage" : "Display order"}</span><input type="number" name="display_order" defaultValue={item?.display_order ?? 0} min={0} max={10000} required /></label>
    <label className="admin-check admin-field-full"><input type="checkbox" name="is_public" defaultChecked={item?.publication_status === "published" && item.is_visible} />{fr ? "Afficher sur mon portfolio public" : "Show on my public portfolio"}</label>
    {state.error && <p className="admin-form-error admin-field-full" role="alert">{fr ? "Vérifiez les champs et le lien HTTPS." : "Check the fields and HTTPS link."}</p>}
    {state.success && <p className="admin-form-success admin-field-full" role="status">{fr ? "Certification enregistrée." : "Certification saved."}</p>}
    <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? (fr ? "Enregistrement…" : "Saving…") : (fr ? "Enregistrer" : "Save")}</button></div>
  </form>;
}

export function CertificationsEditor({ items }: { items: AdminPortfolioCertification[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return <div className="admin-editor-list">
    <details className="admin-editor"><summary>{fr ? "Ajouter une certification" : "Add a certification"}<span className="admin-status">＋</span></summary><CertificationForm /></details>
    {items.map((item) => <details className="admin-editor" key={item.id}>
      <summary>{locale === "fr" ? item.title_fr : item.title_en || item.title_fr}<span className={`admin-status${item.is_visible && item.publication_status === "published" ? " is-published" : ""}`}>{item.is_visible && item.publication_status === "published" ? (fr ? "Visible" : "Visible") : (fr ? "Masquée" : "Hidden")}</span></summary>
      <CertificationForm item={item} />
      <form className="admin-delete-form" action={deleteCertificationAction}><input type="hidden" name="id" value={item.id} /><button className="admin-danger-button" type="submit">{fr ? "Supprimer" : "Delete"}</button></form>
    </details>)}
    {!items.length && <p className="admin-empty">{fr ? "Aucune certification enregistrée." : "No certificates saved yet."}</p>}
  </div>;
}
