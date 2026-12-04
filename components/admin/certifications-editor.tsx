"use client";

import { useActionState } from "react";
import { AttachmentUpload } from "@/components/admin/attachment-upload";
import { deleteCertificationAction, saveCertificationAction } from "@/app/admin/actions";
import type { AdminPortfolioCertification } from "@/lib/portfolio-types";

function CertificationForm({ item }: { item?: AdminPortfolioCertification }) {
  const [state, action, pending] = useActionState(saveCertificationAction, {});
  return <form className="admin-form-grid" action={action}>
    <input type="hidden" name="id" value={item?.id ?? ""} />
    <label className="admin-field"><span>Nom</span><input name="title_fr" defaultValue={item?.title_fr ?? ""} maxLength={180} required /></label>
    <label className="admin-field"><span>Organisme</span><input name="issuer_fr" defaultValue={item?.issuer_fr ?? ""} maxLength={180} /></label>
    <label className="admin-field"><span>Date d’obtention</span><input type="date" name="obtained_on" defaultValue={item?.obtained_on ?? ""} /></label>
    <label className="admin-field"><span>Lien de vérification sécurisé (facultatif)</span><input type="url" name="verification_url" defaultValue={item?.verification_url ?? ""} placeholder="https://" /></label>
    <label className="admin-field admin-field-full"><span>Description</span><textarea name="description_fr" defaultValue={item?.description_fr ?? ""} maxLength={1200} rows={3} /></label>
    <AttachmentUpload key={item?.id ?? "new-certification"} initialId={item?.certificate_media_id ?? ""} fieldName="certificate_media_id" />
    <label className="admin-field"><span>Ordre d’affichage</span><input type="number" name="display_order" defaultValue={item?.display_order ?? 0} min={0} max={10000} required /></label>
    <label className="admin-check admin-field-full"><input type="checkbox" name="is_public" defaultChecked={item?.publication_status === "published" && item.is_visible} />Afficher sur mon portfolio public</label>
    {state.error && <p className="admin-form-error admin-field-full" role="alert">Vérifiez les champs et le lien sécurisé.</p>}
    {state.success && <p className="admin-form-success admin-field-full" role="status">Certification enregistrée.</p>}
    <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button></div>
  </form>;
}

export function CertificationsEditor({ items }: { items: AdminPortfolioCertification[] }) {
  return <div className="admin-editor-list">
    <details className="admin-editor"><summary>Ajouter une certification<span className="admin-status">＋</span></summary><CertificationForm /></details>
    {items.map((item) => <details className="admin-editor" key={item.id}>
      <summary>{item.title_fr}<span className={`admin-status${item.is_visible && item.publication_status === "published" ? " is-published" : ""}`}>{item.is_visible && item.publication_status === "published" ? "Visible" : "Masquée"}</span></summary>
      <CertificationForm item={item} />
      <form className="admin-delete-form" action={deleteCertificationAction}><input type="hidden" name="id" value={item.id} /><button className="admin-danger-button" type="submit">Supprimer</button></form>
    </details>)}
    {!items.length && <p className="admin-empty">Aucune certification enregistrée.</p>}
  </div>;
}
