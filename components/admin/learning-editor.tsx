"use client";

import { useActionState } from "react";
import { AttachmentUpload } from "@/components/admin/attachment-upload";
import { deleteLearningResourceAction, saveLearningResourceAction } from "@/app/admin/actions";
import type { PortfolioLearningResource } from "@/lib/portfolio-types";

function ResourceForm({ item }: { item?: PortfolioLearningResource }) {
  const [state, action, pending] = useActionState(saveLearningResourceAction, {});

  return (
    <form className="admin-form-grid admin-learning-form" action={action}>
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <section className="admin-learning-group admin-field-full" aria-labelledby={`resource-general-${item?.id ?? "nouveau"}`}>
        <h2 id={`resource-general-${item?.id ?? "nouveau"}`}>Informations générales</h2>
        <label className="admin-field"><span>Catégorie</span><input name="category_fr" defaultValue={item?.category_fr ?? ""} maxLength={120} /></label>
        <label className="admin-field"><span>Titre</span><input name="title_fr" defaultValue={item?.title_fr ?? ""} maxLength={180} required /></label>
        <label className="admin-field"><span>Description</span><textarea name="description_fr" defaultValue={item?.description_fr ?? ""} maxLength={1200} rows={4} /></label>
      </section>

      <label className="admin-field"><span>Type de ressource</span><select name="resource_type" defaultValue={item?.resource_type ?? "link"}><option value="link">Lien externe</option><option value="file">Fichier importé</option></select></label>
      <label className="admin-field"><span>Lien externe (HTTPS)</span><input type="url" name="resource_url" defaultValue={item?.resource_url ?? ""} placeholder="https://" /></label>
      <AttachmentUpload key={item?.id ?? "nouvelle-ressource"} initialId={item?.resource_media_id ?? ""} fieldName="resource_media_id" />
      <label className="admin-field"><span>Module</span><input name="module_fr" defaultValue={item?.module_fr ?? ""} maxLength={120} /></label>
      <label className="admin-field"><span>Thématique</span><input name="topic_fr" defaultValue={item?.topic_fr ?? ""} maxLength={120} /></label>
      <label className="admin-field"><span>Compétence associée</span><input name="competency_fr" defaultValue={item?.competency_fr ?? ""} maxLength={120} /></label>
      <label className="admin-field"><span>Ordre d’affichage</span><input type="number" name="display_order" defaultValue={item?.display_order ?? 0} min={0} max={10000} required /></label>
      <label className="admin-check admin-field-full"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? false} />Afficher dans les ressources publiques</label>
      {state.error && <p className="admin-form-error admin-field-full" role="alert">Vérifiez les champs et choisissez un lien ou un fichier valide.</p>}
      {state.success && <p className="admin-form-success admin-field-full" role="status">Ressource enregistrée.</p>}
      <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button></div>
    </form>
  );
}

export function LearningEditor({ resources }: { resources: PortfolioLearningResource[] }) {
  return <div className="admin-editor-list">
    <details className="admin-editor"><summary>Ajouter un cours ou une ressource<span className="admin-status">＋</span></summary><ResourceForm /></details>
    {resources.map((resource) => <details className="admin-editor" key={resource.id}>
      <summary>{resource.title_fr}<span className={`admin-status${resource.is_published ? " is-published" : ""}`}>{resource.is_published ? "Publique" : "Brouillon"}</span></summary>
      <ResourceForm item={resource} />
      <form className="admin-delete-form" action={deleteLearningResourceAction}><input type="hidden" name="id" value={resource.id} /><button className="admin-danger-button" type="submit">Supprimer</button></form>
    </details>)}
    {!resources.length && <p className="admin-empty">Aucun cours ni ressource pour le moment.</p>}
  </div>;
}
