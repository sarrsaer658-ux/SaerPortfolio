"use client";

import { useActionState } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProjectAction, saveProjectAction } from "@/app/admin/actions";
import { useLocale } from "@/components/locale-provider";
import type { PortfolioProject } from "@/lib/portfolio-types";
import type { PortfolioProjectLink } from "@/lib/portfolio-types";
import { ProjectLinksEditor } from "@/components/admin/project-links-editor";

export function ProjectForm({ project, links = [], linksEnabled = false }: { project?: PortfolioProject; links?: PortfolioProjectLink[]; linksEnabled?: boolean }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(saveProjectAction, {});

  return (
    <details className="admin-editor" open={!project}>
      <summary>
        <span>{project?.title ?? copy.newProject}</span>
        {project && <span className={`admin-status ${project.is_published ? "is-published" : ""}`}>{project.is_published ? copy.published : copy.draft}</span>}
      </summary>
      <form className="admin-form-grid" action={action}>
        {project && <input type="hidden" name="id" value={project.id} />}
        <label className="admin-field"><span>{copy.projectTitle}</span><input name="title" defaultValue={project?.title ?? ""} maxLength={120} required /></label>
        <label className="admin-field"><span>{copy.slug}</span><input name="slug" defaultValue={project?.slug ?? ""} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={80} required /></label>
        <label className="admin-field"><span>{copy.categoryFr}</span><input name="category_fr" defaultValue={project?.category_fr ?? ""} maxLength={180} /></label>
        <label className="admin-field"><span>{copy.categoryEn}</span><input name="category_en" defaultValue={project?.category_en ?? ""} maxLength={180} /></label>
        <label className="admin-field admin-field-full"><span>{copy.descriptionFr}</span><textarea name="description_fr" defaultValue={project?.description_fr ?? ""} rows={3} maxLength={1500} /></label>
        <label className="admin-field admin-field-full"><span>{copy.descriptionEn}</span><textarea name="description_en" defaultValue={project?.description_en ?? ""} rows={3} maxLength={1500} /></label>
        <label className="admin-field"><span>{copy.statusFr}</span><input name="status_fr" defaultValue={project?.status_fr ?? ""} maxLength={300} /></label>
        <label className="admin-field"><span>{copy.statusEn}</span><input name="status_en" defaultValue={project?.status_en ?? ""} maxLength={300} /></label>
        <label className="admin-field admin-field-full"><span>{copy.detailFr}</span><textarea name="detail_fr" defaultValue={project?.detail_fr ?? ""} rows={4} maxLength={5000} /></label>
        <label className="admin-field admin-field-full"><span>{copy.detailEn}</span><textarea name="detail_en" defaultValue={project?.detail_en ?? ""} rows={4} maxLength={5000} /></label>
        <label className="admin-field"><span>{copy.coverPath}</span><input name="cover_path" defaultValue={project?.cover_path ?? ""} maxLength={500} placeholder="/projects/example/image.png" /></label>
        <label className="admin-field"><span>{copy.videoPath}</span><input name="video_path" defaultValue={project?.video_path ?? ""} maxLength={500} placeholder="/video.mp4" /></label>
        <label className="admin-field admin-field-full"><span>{copy.galleryPaths}</span><textarea name="gallery_paths" defaultValue={project?.gallery_paths.join("\n") ?? ""} rows={4} maxLength={16000} /></label>
        <ProjectLinksEditor links={links} enabled={linksEnabled} />
        <label className="admin-field"><span>{copy.order}</span><input name="display_order" type="number" min={0} max={10000} defaultValue={project?.display_order ?? 0} required /></label>
        <div className="admin-checkboxes">
          <label><input name="is_published" type="checkbox" defaultChecked={project?.is_published ?? false} /> {copy.projectVisible}</label>
          <label><input name="is_recent" type="checkbox" defaultChecked={project?.is_recent ?? false} /> {copy.recent}</label>
        </div>
        {state.error && <p className="admin-form-error admin-field-full" role="alert">{state.error === "invalid" ? copy.invalidInput : state.error}</p>}
        {state.success && <p className="admin-form-success admin-field-full" role="status">{copy.saveSuccess}</p>}
        <div className="admin-form-actions admin-field-full">
          <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
        </div>
      </form>
      {project && (
        <form className="admin-delete-form" action={deleteProjectAction}>
          <input type="hidden" name="id" value={project.id} />
          <DeleteButton />
        </form>
      )}
    </details>
  );
}
