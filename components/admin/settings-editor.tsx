"use client";

import { useActionState, useState } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { useLocale } from "@/components/locale-provider";
import { saveSettingsAction } from "@/app/admin/actions";
import type { Json } from "@/lib/supabase/database.types";
import type { PortfolioProfile } from "@/lib/portfolio-types";
import { MediaPathField } from "@/components/admin/media-path-field";

function formatSocialLinks(value: Json | undefined) {
  if (!Array.isArray(value)) return "";
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const label = item.label;
    const url = item.url;
    return typeof label === "string" && typeof url === "string" ? [`${label} | ${url}`] : [];
  }).join("\n");
}

export function SettingsEditor({ profile }: { profile: PortfolioProfile | null }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(saveSettingsAction, {});
  const [seoTitle, setSeoTitle] = useState(profile?.seo_title_fr ?? "");
  const [seoDescription, setSeoDescription] = useState(profile?.seo_description_fr ?? "");

  return (
    <form className="admin-panel admin-form-grid" action={action}>
      <label className="admin-field"><span>{copy.professionalName}</span><input name="professional_name" defaultValue={profile?.professional_name ?? ""} required maxLength={120} /></label>
      <label className="admin-field"><span>{copy.professionalTitleFr}</span><input name="professional_title_fr" defaultValue={profile?.professional_title_fr ?? ""} required maxLength={160} /></label>
      <label className="admin-field"><span>{copy.publicEmail}</span><input name="email" type="email" defaultValue={profile?.email ?? ""} required maxLength={254} /></label>
      <label className="admin-field"><span>{copy.phone}</span><input name="phone" defaultValue={profile?.phone ?? ""} maxLength={40} /></label>
      <label className="admin-field"><span>{copy.locationFr}</span><input name="location_fr" defaultValue={profile?.location_fr ?? ""} maxLength={160} /></label>
      <MediaPathField name="logo_path" label={copy.logoPath} value={profile?.logo_path ?? ""} accept="image/jpeg,image/png,image/webp,image/avif" />
      <label className="admin-field admin-field-full"><span>{copy.seoTitleFr}</span><input name="seo_title_fr" value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} required maxLength={60} /><small>{copy.seoTitleHelp} · {seoTitle.length}/60</small></label>
      <label className="admin-field admin-field-full"><span>{copy.seoDescriptionFr}</span><textarea name="seo_description_fr" value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} rows={3} required maxLength={160} /><small>{copy.seoDescriptionHelp} · {seoDescription.length}/160</small></label>
      <section className="admin-seo-preview admin-field-full" aria-label={copy.seoPreview}><small>{copy.seoPreview}</small><strong>{seoTitle || copy.seoTitleFr}</strong><span>https://saer-digital.vercel.app</span><p>{seoDescription || copy.seoDescriptionFr}</p></section>
      <label className="admin-field admin-field-full"><span>{copy.socialLinks}</span><textarea name="social_links" defaultValue={formatSocialLinks(profile?.social_links)} rows={5} /></label>
      {state.error && <p className="admin-form-error admin-field-full" role="alert">{state.error === "invalid" ? copy.invalidInput : copy.saveFailed}</p>}
      {state.success && <p className="admin-form-success admin-field-full" role="status">{copy.saveSuccess}</p>}
      <div className="admin-form-actions admin-field-full">
        <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
      </div>
    </form>
  );
}
