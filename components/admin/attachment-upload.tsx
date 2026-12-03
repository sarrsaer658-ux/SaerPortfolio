"use client";

import { useState } from "react";

export function AttachmentUpload({ initialId = "", fieldName, locale }: { initialId?: string; fieldName: string; locale: "fr" | "en" }) {
  const [mediaId, setMediaId] = useState(initialId);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function upload(formData: FormData) {
    const file = formData.get("file");
    if (!(file instanceof File) || !file.size) return;
    setPending(true); setMessage("");
    try {
      const response = await fetch("/api/admin/learning-files", { method: "POST", body: formData });
      const result = await response.json() as { media_id?: string; error?: string };
      if (!response.ok || !result.media_id) throw new Error(result.error ?? "upload-failed");
      setMediaId(result.media_id);
      setMessage(locale === "fr" ? "Fichier importé." : "File uploaded.");
    } catch {
      setMessage(locale === "fr" ? "Échec de l’import. Vérifiez le format et la taille (50 Mo max)." : "Upload failed. Check the format and file size (50 MB max).");
    } finally { setPending(false); }
  }
  return <div className="admin-field admin-field-full">
    <span>{locale === "fr" ? "Document PDF ou image" : "PDF or image document"}</span>
    <input type="hidden" name={fieldName} value={mediaId} />
    <div className="admin-form-actions">
      <input aria-label={locale === "fr" ? "Choisir un fichier" : "Choose a file"} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.avif,application/pdf,image/jpeg,image/png,image/webp,image/avif" disabled={pending} onChange={(event) => { const formData = new FormData(); const file = event.currentTarget.files?.[0]; if (file) formData.set("file", file); void upload(formData); }} />
      {mediaId && <><span className="admin-status is-published">{locale === "fr" ? "Document joint" : "Document attached"}</span><button className="admin-text-button" type="button" onClick={() => { setMediaId(""); setMessage(""); }}>{locale === "fr" ? "Retirer" : "Remove"}</button></>}
    </div>
    {message && <small role="status">{message}</small>}
  </div>;
}
