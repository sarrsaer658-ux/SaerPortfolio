"use client";

import { useEffect, useRef, useState } from "react";

export function AttachmentUpload({ initialId = "", fieldName }: { initialId?: string; fieldName: string }) {
  const [mediaId, setMediaId] = useState(initialId);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  async function upload(formData: FormData) {
    const file = formData.get("file");
    if (!(file instanceof File) || !file.size) return;
    setPending(true); setMessage("");
    try {
      const response = await fetch("/api/admin/learning-files", { method: "POST", body: formData });
      const result = await response.json() as { media_id?: string; error?: string };
      if (!response.ok || !result.media_id) throw new Error(result.error ?? "upload-failed");
      setMediaId(result.media_id);
      setMessage("Fichier importé.");
    } catch {
      setMessage("Échec de l’import. Vérifiez le format et la taille (50 Mo maximum).");
    } finally { setPending(false); }
  }
  return <div className="admin-field admin-field-full">
    <span>Document PDF ou image</span>
    <input type="hidden" name={fieldName} value={mediaId} />
    <div className="admin-form-actions">
      <input ref={inputRef} aria-label="Choisir un fichier sur votre appareil" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.avif,application/pdf,image/jpeg,image/png,image/webp,image/avif" disabled={pending} onChange={(event) => { const formData = new FormData(); const file = event.currentTarget.files?.[0] ?? null; if (preview) URL.revokeObjectURL(preview); setSelectedFile(file); setPreview(file ? URL.createObjectURL(file) : ""); if (file) formData.set("file", file); void upload(formData); }} />
      {mediaId && <><span className="admin-status is-published">Document joint</span><button className="admin-text-button" type="button" onClick={() => { setMediaId(""); setSelectedFile(null); if (preview) URL.revokeObjectURL(preview); setPreview(""); setMessage(""); if (inputRef.current) inputRef.current.value = ""; }}>Retirer</button></>}
    </div>
    {selectedFile && <>{selectedFile.type.startsWith("image/") ? <img className="admin-selected-media-preview" src={preview} alt="Aperçu du document sélectionné" /> : <iframe className="admin-selected-media-preview admin-selected-pdf-preview" src={preview} title="Aperçu du document PDF sélectionné" />}</>}
    {message && <small role="status">{message}</small>}
  </div>;
}
