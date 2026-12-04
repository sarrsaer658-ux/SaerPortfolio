"use client";

import { useActionState } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { useLocale } from "@/components/locale-provider";
import { saveSettingsAction } from "@/app/admin/actions";
import type { PortfolioProfile } from "@/lib/portfolio-types";
import { MediaPathField } from "@/components/admin/media-path-field";

export function SettingsEditor({ profile }: { profile: PortfolioProfile | null }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(saveSettingsAction, {});

  return (
    <form className="admin-panel admin-form-grid" action={action}>
      <label className="admin-field"><span>{copy.professionalName}</span><input name="professional_name" defaultValue={profile?.professional_name ?? ""} required maxLength={120} /></label>
      <label className="admin-field"><span>{copy.professionalTitleFr}</span><input name="professional_title_fr" defaultValue={profile?.professional_title_fr ?? ""} required maxLength={160} /></label>
      <label className="admin-field"><span>{copy.professionalTitleEn}</span><input name="professional_title_en" defaultValue={profile?.professional_title_en ?? ""} required maxLength={160} /></label>
      <label className="admin-field"><span>{copy.publicEmail}</span><input name="email" type="email" defaultValue={profile?.email ?? ""} required maxLength={254} /></label>
      <label className="admin-field"><span>{copy.phone}</span><input name="phone" defaultValue={profile?.phone ?? ""} maxLength={40} /></label>
      <label className="admin-field"><span>{copy.locationFr}</span><input name="location_fr" defaultValue={profile?.location_fr ?? ""} maxLength={160} /></label>
      <label className="admin-field"><span>{copy.locationEn}</span><input name="location_en" defaultValue={profile?.location_en ?? ""} maxLength={160} /></label>
      <MediaPathField name="logo_path" label={copy.logoPath} value={profile?.logo_path ?? ""} accept="image/jpeg,image/png,image/webp,image/avif" />
      <label className="admin-field">
        <span>{copy.defaultLocale}</span>
        <select name="default_locale" defaultValue={profile?.default_locale === "en" ? "en" : "fr"}>
          <option value="fr">Français (FR)</option>
          <option value="en">Anglais (EN)</option>
        </select>
      </label>
      <label className="admin-field"><span>{copy.seoTitleFr}</span><input name="seo_title_fr" defaultValue={profile?.seo_title_fr ?? ""} required maxLength={180} /></label>
      <label className="admin-field"><span>{copy.seoTitleEn}</span><input name="seo_title_en" defaultValue={profile?.seo_title_en ?? ""} required maxLength={180} /></label>
      <label className="admin-field admin-field-full"><span>{copy.seoDescriptionFr}</span><textarea name="seo_description_fr" defaultValue={profile?.seo_description_fr ?? ""} rows={3} required maxLength={320} /></label>
      <label className="admin-field admin-field-full"><span>{copy.seoDescriptionEn}</span><textarea name="seo_description_en" defaultValue={profile?.seo_description_en ?? ""} rows={3} required maxLength={320} /></label>
      <label className="admin-field admin-field-full"><span>{copy.socialLinks}</span><textarea name="social_links" defaultValue={JSON.stringify(profile?.social_links ?? [], null, 2)} rows={5} /></label>
      {state.error && <p className="admin-form-error admin-field-full" role="alert">{state.error === "invalid" ? copy.invalidInput : copy.saveFailed}</p>}
      {state.success && <p className="admin-form-success admin-field-full" role="status">{copy.saveSuccess}</p>}
      <div className="admin-form-actions admin-field-full">
        <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
      </div>
    </form>
  );
}
