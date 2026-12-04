"use client";

import { useActionState } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { useLocale } from "@/components/locale-provider";
import { saveAboutAction } from "@/app/admin/actions";
import type { Json } from "@/lib/supabase/database.types";
import type { PortfolioProfile } from "@/lib/portfolio-types";
import { MediaPathField } from "@/components/admin/media-path-field";

type JsonRecord = { [key: string]: Json | undefined };

function getRecord(value: Json | undefined): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function getText(record: JsonRecord, key: string) {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function getRows(record: JsonRecord, key: string) {
  const value = record[key];
  if (Array.isArray(value)) return value.filter((row) => row && typeof row === "object" && !Array.isArray(row)) as JsonRecord[];
  if (value && typeof value === "object") return [value as JsonRecord];
  return [];
}

function rowLines(rows: JsonRecord[], keys: string[]) {
  return rows.map((row) => keys.map((key) => getText(row, key)).join(" | ")).join("\n");
}

export function AboutEditor({ profile }: { profile: PortfolioProfile | null }) {
  const { locale } = useLocale();
  const copy = adminCopy[locale];
  const [state, action, pending] = useActionState(saveAboutAction, {});
  const aboutFr = getRecord(profile?.about_fr);
  const aboutEn = getRecord(profile?.about_en);

  return (
    <form className="admin-panel admin-form-grid" action={action}>
      <label className="admin-field admin-field-full"><span>{copy.aboutLeadFr}</span><textarea name="about_lead_fr" defaultValue={getText(aboutFr, "lead")} rows={3} required /></label>
      <label className="admin-field admin-field-full"><span>{copy.aboutLeadEn}</span><textarea name="about_lead_en" defaultValue={getText(aboutEn, "lead")} rows={3} required /></label>
      <label className="admin-field admin-field-full"><span>{copy.paragraphFr}</span><textarea name="paragraphs_fr" defaultValue={Array.isArray(aboutFr.paragraphs) ? aboutFr.paragraphs.filter((item): item is string => typeof item === "string").join("\n") : ""} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.paragraphEn}</span><textarea name="paragraphs_en" defaultValue={Array.isArray(aboutEn.paragraphs) ? aboutEn.paragraphs.filter((item): item is string => typeof item === "string").join("\n") : ""} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.experienceFr}</span><textarea name="experience_fr" defaultValue={rowLines(getRows(aboutFr, "experience"), ["period", "role", "company", "description"])} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.experienceEn}</span><textarea name="experience_en" defaultValue={rowLines(getRows(aboutEn, "experience"), ["period", "role", "company", "description"])} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.educationFr}</span><textarea name="education_fr" defaultValue={rowLines(getRows(aboutFr, "education"), ["period", "title", "institution"])} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.educationEn}</span><textarea name="education_en" defaultValue={rowLines(getRows(aboutEn, "education"), ["period", "title", "institution"])} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.skillsFr}</span><textarea name="skills_fr" defaultValue={rowLines(getRows(aboutFr, "skills"), ["name", "tools"])} rows={5} /></label>
      <label className="admin-field admin-field-full"><span>{copy.skillsEn}</span><textarea name="skills_en" defaultValue={rowLines(getRows(aboutEn, "skills"), ["name", "tools"])} rows={5} /></label>
      <MediaPathField name="profile_photo_path" label={copy.profilePhotoPath} value={profile?.profile_photo_path ?? ""} accept="image/jpeg,image/png,image/webp,image/avif" />
      <MediaPathField name="cv_path" label={copy.cvPath} value={profile?.cv_path ?? ""} accept="application/pdf" />
      {state.error && <p className="admin-form-error admin-field-full" role="alert">{state.error === "invalid" ? copy.invalidInput : copy.saveFailed}</p>}
      {state.success && <p className="admin-form-success admin-field-full" role="status">{copy.saveSuccess}</p>}
      <div className="admin-form-actions admin-field-full">
        <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
      </div>
    </form>
  );
}
