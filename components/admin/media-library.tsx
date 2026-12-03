"use client";

import { useState, useActionState, type FormEvent } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { MediaDeleteButton } from "@/components/admin/delete-button";
import { useLocale } from "@/components/locale-provider";
import {
  deleteMediaAction,
  updateMediaAction,
} from "@/app/admin/actions";
import type { PortfolioMedia, PortfolioProject } from "@/lib/portfolio-types";

type MediaItem = PortfolioMedia & { publicUrl: string };

function MediaUploader({ projects }: { projects: PortfolioProject[] }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  async function submitUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError("");
    setSuccess(false);
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json() as { error?: string; success?: boolean };
      if (!response.ok) {
        setError(result.error === "invalid-file" ? copy.fileTypes : result.error === "invalid-project" ? copy.invalidProject : copy.uploadFailed);
        return;
      }
      setSuccess(true);
      form.reset();
    } catch {
      setError(copy.uploadFailed);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="admin-panel admin-form-grid" onSubmit={submitUpload}>
      <label className="admin-field admin-field-full">
        <span>{copy.file}</span>
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif,application/pdf,video/mp4" required />
        <small>{copy.fileTypes}</small>
      </label>
      <label className="admin-field"><span>{copy.alternativeFr}</span><input name="alt_fr" maxLength={300} /></label>
      <label className="admin-field"><span>{copy.alternativeEn}</span><input name="alt_en" maxLength={300} /></label>
      <label className="admin-field">
        <span>{copy.associateProject}</span>
        <select name="project_slug" defaultValue="">
          <option value="">{copy.noProject}</option>
          {projects.map((project) => <option value={project.slug} key={project.id}>{project.title}</option>)}
        </select>
      </label>
      {error && <p className="admin-form-error admin-field-full" role="alert">{error}</p>}
      {success && <p className="admin-form-success admin-field-full" role="status">{copy.uploadSuccess}</p>}
      <div className="admin-form-actions admin-field-full">
        <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.upload}</button>
      </div>
    </form>
  );
}

function CopyPathButton({ path }: { path: string }) {
  const { locale } = useLocale();
  const [copied, setCopied] = useState(false);

  return (
    <button
      className="admin-text-button"
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(path);
        setCopied(true);
      }}
    >
      {copied ? (locale === "fr" ? "Copié" : "Copied") : adminCopy[locale].copyPath}
    </button>
  );
}

function MediaCard({ media, projects }: { media: MediaItem; projects: PortfolioProject[] }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(updateMediaAction, {});
  const image = media.mime_type.startsWith("image/");
  const video = media.mime_type.startsWith("video/");

  return (
    <article className="admin-media-card">
      <div className="admin-media-preview">
        {image ? (
          // The Supabase Storage hostname is configured at runtime, not at build time.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.publicUrl} alt={locale === "fr" ? media.alt_fr : media.alt_en} loading="lazy" />
        ) :
          video ? <video src={media.publicUrl} controls preload="metadata">{locale === "fr" ? "Votre navigateur ne lit pas cette vidéo." : "Your browser cannot play this video."}</video> :
            <a href={media.publicUrl} target="_blank" rel="noreferrer">{media.mime_type === "application/pdf" ? "PDF" : media.mime_type}</a>}
      </div>
      <form className="admin-media-form" action={action}>
        <input type="hidden" name="id" value={media.id} />
        <p className="admin-media-name">{media.original_name}</p>
        <p className="admin-media-meta">{copy.fileSize}: {(media.size_bytes / 1024 / 1024).toFixed(2)} MB · {media.mime_type}</p>
        <p className="admin-media-path"><code>{media.path}</code> <CopyPathButton path={media.path} /></p>
        <label className="admin-field"><span>{copy.alternativeFr}</span><input name="alt_fr" defaultValue={media.alt_fr} maxLength={300} /></label>
        <label className="admin-field"><span>{copy.alternativeEn}</span><input name="alt_en" defaultValue={media.alt_en} maxLength={300} /></label>
        <label className="admin-field">
          <span>{copy.associateProject}</span>
          <select name="project_slug" defaultValue={media.project_slug ?? ""}>
            <option value="">{copy.noProject}</option>
            {projects.map((project) => <option value={project.slug} key={project.id}>{project.title}</option>)}
          </select>
        </label>
        {state.error && <p className="admin-form-error" role="alert">{state.error}</p>}
        {state.success && <p className="admin-form-success" role="status">{copy.saveSuccess}</p>}
        <div className="admin-form-actions">
          <button className="admin-button admin-button-small" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
          <MediaDeleteButton action={deleteMediaAction} />
        </div>
      </form>
    </article>
  );
}

export function MediaLibrary({ media, projects }: { media: MediaItem[]; projects: PortfolioProject[] }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];

  return (
    <div className="admin-media-library">
      <MediaUploader projects={projects} />
      {media.length === 0 ? <p className="admin-empty">{copy.noMedia}</p> : (
        <div className="admin-media-grid">
          {media.map((item) => <MediaCard key={item.id} media={item} projects={projects} />)}
        </div>
      )}
      <p className="admin-help">{copy.unusedOnly}</p>
    </div>
  );
}
