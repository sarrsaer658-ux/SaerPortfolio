"use client";

import { Fragment, useActionState, useMemo, useState } from "react";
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
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [publication, setPublication] = useState("all");
  const [type, setType] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const categories = useMemo(() => [...new Set(resources.map((item) => item.category_fr.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")), [resources]);
  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("fr");
    return resources.filter((resource) => {
      const searchable = [resource.title_fr, resource.description_fr, resource.category_fr, resource.module_fr, resource.topic_fr, resource.competency_fr].join(" ").toLocaleLowerCase("fr");
      return (!normalizedQuery || searchable.includes(normalizedQuery)) &&
        (category === "all" || resource.category_fr === category) &&
        (publication === "all" || (publication === "published") === resource.is_published) &&
        (type === "all" || resource.resource_type === type);
    });
  }, [resources, query, category, publication, type]);

  return <div className="admin-resource-manager">
    <details className="admin-editor admin-resource-add"><summary>Ajouter un cours ou une ressource<span className="admin-status">＋</span></summary><ResourceForm /></details>
    <section className="admin-resource-panel" aria-labelledby="resources-table-title">
      <div className="admin-resource-toolbar">
        <div><h2 id="resources-table-title">Toutes les ressources</h2><p>{filteredResources.length} résultat{filteredResources.length > 1 ? "s" : ""} sur {resources.length}</p></div>
        <label className="admin-resource-search"><span>Rechercher</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Titre, module, compétence…" /></label>
        <label className="admin-resource-filter"><span>Catégorie</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">Toutes</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label className="admin-resource-filter"><span>Publication</span><select value={publication} onChange={(event) => setPublication(event.target.value)}><option value="all">Tous les statuts</option><option value="published">Publiées</option><option value="draft">Brouillons</option></select></label>
        <label className="admin-resource-filter"><span>Type</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="all">Tous les types</option><option value="file">Document</option><option value="link">Lien externe</option></select></label>
      </div>
      <div className="admin-resource-table-scroll">
        <table className="admin-resource-table">
          <caption className="admin-visually-hidden">Liste filtrable des cours et documents de formation</caption>
          <thead><tr><th scope="col">Ressource</th><th scope="col">Catégorie</th><th scope="col">Module / thématique</th><th scope="col">Type</th><th scope="col">Statut</th><th scope="col"><span className="admin-visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {filteredResources.map((resource) => <Fragment key={resource.id}>
              <tr key={resource.id}>
                <th scope="row"><span className="admin-resource-title">{resource.title_fr}</span><small>{resource.competency_fr || resource.description_fr || "Sans description"}</small></th>
                <td>{resource.category_fr || "—"}</td>
                <td>{[resource.module_fr, resource.topic_fr].filter(Boolean).join(" · ") || "—"}</td>
                <td>{resource.resource_type === "file" ? "Document" : "Lien externe"}</td>
                <td><span className={`admin-status${resource.is_published ? " is-published" : ""}`}>{resource.is_published ? "Publiée" : "Brouillon"}</span></td>
                <td className="admin-resource-actions">
                  <button className="admin-resource-edit" type="button" aria-expanded={editingId === resource.id} onClick={() => setEditingId(editingId === resource.id ? null : resource.id)}>{editingId === resource.id ? "Fermer" : "Modifier"}</button>
                  <form action={deleteLearningResourceAction}><input type="hidden" name="id" value={resource.id} /><button className="admin-resource-delete" type="submit" aria-label={`Supprimer ${resource.title_fr}`}>Supprimer</button></form>
                </td>
              </tr>
              {editingId === resource.id && <tr key={`${resource.id}-edit`} className="admin-resource-edit-row"><td colSpan={6}><ResourceForm item={resource} /></td></tr>}
            </Fragment>)}
            {!filteredResources.length && <tr><td className="admin-resource-no-results" colSpan={6}>{resources.length ? "Aucune ressource ne correspond à ces critères." : "Aucune ressource enregistrée pour le moment."}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  </div>;
}
