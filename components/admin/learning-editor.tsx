"use client";

import { useActionState } from "react";
import { useLocale } from "@/components/locale-provider";
import { AttachmentUpload } from "@/components/admin/attachment-upload";
import { deleteLearningResourceAction, saveLearningResourceAction } from "@/app/admin/actions";
import type { PortfolioLearningResource } from "@/lib/portfolio-types";

function ResourceForm({ item }: { item?: PortfolioLearningResource }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [state, action, pending] = useActionState(saveLearningResourceAction, {});
  return <form className="admin-form-grid" action={action}>
    <input type="hidden" name="id" value={item?.id ?? ""} />
    <label className="admin-field"><span>{fr ? "Titre — Français" : "Title — French"}</span><input name="title_fr" defaultValue={item?.title_fr ?? ""} maxLength={180} required /></label>
    <label className="admin-field"><span>{fr ? "Titre — Anglais" : "Title — English"}</span><input name="title_en" defaultValue={item?.title_en ?? ""} maxLength={180} /></label>
    <label className="admin-field"><span>{fr ? "Type de ressource" : "Resource type"}</span><select name="resource_type" defaultValue={item?.resource_type ?? "link"}><option value="link">{fr ? "Lien externe" : "External link"}</option><option value="file">{fr ? "Fichier importé" : "Uploaded file"}</option></select></label>
    <label className="admin-field"><span>{fr ? "Lien externe (HTTPS)" : "External link (HTTPS)"}</span><input type="url" name="resource_url" defaultValue={item?.resource_url ?? ""} placeholder="https://" /></label>
    <label className="admin-field admin-field-full"><span>{fr ? "Description — Français" : "Description — French"}</span><textarea name="description_fr" defaultValue={item?.description_fr ?? ""} maxLength={1200} rows={3} /></label>
    <label className="admin-field admin-field-full"><span>{fr ? "Description — Anglais" : "Description — English"}</span><textarea name="description_en" defaultValue={item?.description_en ?? ""} maxLength={1200} rows={3} /></label>
    <AttachmentUpload key={item?.id ?? "new-resource"} initialId={item?.resource_media_id ?? ""} fieldName="resource_media_id" locale={locale} />
    <label className="admin-field"><span>{fr ? "Module — Français" : "Module — French"}</span><input name="module_fr" defaultValue={item?.module_fr ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Module — Anglais" : "Module — English"}</span><input name="module_en" defaultValue={item?.module_en ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Thématique — Français" : "Topic — French"}</span><input name="topic_fr" defaultValue={item?.topic_fr ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Thématique — Anglais" : "Topic — English"}</span><input name="topic_en" defaultValue={item?.topic_en ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Compétence — Français" : "Skill — French"}</span><input name="competency_fr" defaultValue={item?.competency_fr ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Compétence — Anglais" : "Skill — English"}</span><input name="competency_en" defaultValue={item?.competency_en ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Catégorie — Français" : "Category — French"}</span><input name="category_fr" defaultValue={item?.category_fr ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Catégorie — Anglais" : "Category — English"}</span><input name="category_en" defaultValue={item?.category_en ?? ""} maxLength={120} /></label>
    <label className="admin-field"><span>{fr ? "Ordre d’affichage" : "Display order"}</span><input type="number" name="display_order" defaultValue={item?.display_order ?? 0} min={0} max={10000} required /></label>
    <label className="admin-check admin-field-full"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? false} />{fr ? "Afficher dans les ressources publiques" : "Show in public resources"}</label>
    {state.error && <p className="admin-form-error admin-field-full" role="alert">{fr ? "Vérifiez les champs et choisissez un lien ou un fichier valide." : "Check the fields and provide a valid link or file."}</p>}
    {state.success && <p className="admin-form-success admin-field-full" role="status">{fr ? "Ressource enregistrée." : "Resource saved."}</p>}
    <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? (fr ? "Enregistrement…" : "Saving…") : (fr ? "Enregistrer" : "Save")}</button></div>
  </form>;
}

export function LearningEditor({ resources }: { resources: PortfolioLearningResource[] }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  return <div className="admin-editor-list">
    <details className="admin-editor"><summary>{fr ? "Ajouter une ressource" : "Add a resource"}<span className="admin-status">＋</span></summary><ResourceForm /></details>
    {resources.map((resource) => <details className="admin-editor" key={resource.id}>
      <summary>{locale === "fr" ? resource.title_fr : resource.title_en || resource.title_fr}<span className={`admin-status${resource.is_published ? " is-published" : ""}`}>{resource.is_published ? (fr ? "Publique" : "Public") : (fr ? "Brouillon" : "Draft")}</span></summary>
      <ResourceForm item={resource} />
      <form className="admin-delete-form" action={deleteLearningResourceAction}><input type="hidden" name="id" value={resource.id} /><button className="admin-danger-button" type="submit">{fr ? "Supprimer" : "Delete"}</button></form>
    </details>)}
    {!resources.length && <p className="admin-empty">{fr ? "Aucune ressource pour le moment." : "No resources yet."}</p>}
  </div>;
}
