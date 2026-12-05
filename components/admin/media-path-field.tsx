"use client";

import { useEffect, useRef, useState } from "react";

type MediaPathFieldProps = { name: string; label: string; value: string; accept: string; inputId?: string };

function getPublicUrl(path: string) {
  if (!path) return "";
  if (path.startsWith("/") || /^https?:\/\//i.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base
    ? `${base.replace(/\/$/, "")}/storage/v1/object/public/saer-portfolio-media/${path.split("/").map(encodeURIComponent).join("/")}`
    : "";
}

export function MediaPathField({ name, label, value, accept, inputId }: MediaPathFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(value);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const fieldId = inputId ?? `${name}-path`;

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const previewUrl = preview || getPublicUrl(path);
  const isImage = file?.type.startsWith("image/") || (!file && /\.(jpe?g|png|webp|avif|svg)$/i.test(path));
  const isVideo = file?.type.startsWith("video/") || (!file && /\.mp4$/i.test(path));
  const isPdf = file?.type === "application/pdf" || (!file && /\.pdf$/i.test(path));

  async function uploadSelectedFile() {
    if (!file) return;
    setPending(true);
    setError("");
    setStatus("");
    const formData = new FormData();
    formData.set("file", file);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: formData });
      const result = await response.json() as { path?: string; error?: string };
      if (!response.ok || !result.path) throw new Error(result.error ?? "upload-failed");
      setPath(result.path);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setStatus("Média importé et prêt à être utilisé. Enregistrez le formulaire pour valider le changement.");
    } catch {
      setError("L’importation a échoué. Vérifiez le format du fichier, sa taille et votre connexion, puis réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="admin-field admin-media-picker">
      <label htmlFor={fieldId}>{label}</label>
      <input id={fieldId} name={name} value={path} onChange={(event) => setPath(event.target.value)} maxLength={500} />
      <input
        ref={inputRef}
        className="admin-visually-hidden"
        type="file"
        accept={accept}
        aria-label="Choisir un média sur votre appareil"
        onChange={(event) => {
          const chosen = event.currentTarget.files?.[0] ?? null;
          if (preview) URL.revokeObjectURL(preview);
          setFile(chosen);
          setPreview(chosen ? URL.createObjectURL(chosen) : "");
          setError("");
          setStatus("");
        }}
      />
      <div className="admin-form-actions">
        <button className="admin-text-button" type="button" onClick={() => inputRef.current?.click()} disabled={pending}>
          {path ? "Remplacer le média" : "Choisir un média"}
        </button>
        {file && <button className="admin-button admin-button-small" type="button" onClick={() => void uploadSelectedFile()} disabled={pending}>{pending ? "Importation…" : "Importer et utiliser ce média"}</button>}
        {path && <button className="admin-text-button" type="button" onClick={() => { setPath(""); setFile(null); if (preview) URL.revokeObjectURL(preview); setPreview(""); setStatus("Média retiré du formulaire. Enregistrez pour confirmer."); }} disabled={pending}>Retirer</button>}
      </div>
      {previewUrl && (isImage ? <img className="admin-selected-media-preview" src={previewUrl} alt="Aperçu du média sélectionné" /> : isVideo ? <video className="admin-selected-media-preview" src={previewUrl} controls /> : isPdf ? <iframe className="admin-selected-media-preview admin-selected-pdf-preview" src={previewUrl} title="Aperçu du document PDF" /> : <p className="admin-help">{path || file?.name}</p>)}
      {file && <small>{file.name} · {(file.size / 1024 / 1024).toFixed(2)} Mo</small>}
      {status && <small className="admin-form-success" role="status">{status}</small>}
      {error && <small className="admin-form-error" role="alert">{error}</small>}
    </div>
  );
}
