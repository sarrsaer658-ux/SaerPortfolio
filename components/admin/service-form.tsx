"use client";

import { useActionState } from "react";
import { adminCopy } from "@/components/admin/admin-copy";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteServiceAction, saveServiceAction } from "@/app/admin/actions";
import type { PortfolioService } from "@/lib/portfolio-types";

export function ServiceForm({ service }: { service?: PortfolioService }) {
  const copy = adminCopy.fr;
  const [state, action, pending] = useActionState(saveServiceAction, {});

  return (
    <details className="admin-editor" open={!service}>
      <summary>
        <span>{service?.title_fr ?? copy.newService}</span>
        {service && <span className={`admin-status ${service.is_visible ? "is-published" : ""}`}>{service.is_visible ? copy.visible : copy.hidden}</span>}
      </summary>
      <form className="admin-form-grid" action={action}>
        {service && <input type="hidden" name="id" value={service.id} />}
        <label className="admin-field"><span>{copy.serviceTitleFr}</span><input name="title_fr" defaultValue={service?.title_fr ?? ""} maxLength={120} required /></label>
        <label className="admin-field admin-field-full"><span>{copy.serviceDescriptionFr}</span><textarea name="description_fr" defaultValue={service?.description_fr ?? ""} rows={3} maxLength={1500} /></label>
        <label className="admin-field"><span>{copy.icon}</span><select name="icon" defaultValue={service?.icon ?? "sparkles"} required>
          <option value="fingerprint">Empreinte</option>
          <option value="pen-tool">Outil plume</option>
          <option value="layout">Mise en page</option>
          <option value="megaphone">Mégaphone</option>
          <option value="users">Communauté</option>
          <option value="clapperboard">Clap</option>
          <option value="sparkles">Étincelles</option>
        </select></label>
        <label className="admin-field"><span>{copy.order}</span><input name="display_order" type="number" min={0} max={10000} defaultValue={service?.display_order ?? 0} required /></label>
        <label className="admin-check"><input name="is_visible" type="checkbox" defaultChecked={service?.is_visible ?? true} /> {copy.serviceVisible}</label>
        {state.error && <p className="admin-form-error admin-field-full" role="alert">{state.error === "invalid" ? copy.invalidInput : copy.saveFailed}</p>}
        {state.success && <p className="admin-form-success admin-field-full" role="status">{copy.saveSuccess}</p>}
        <div className="admin-form-actions admin-field-full">
          <button className="admin-button" type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
        </div>
      </form>
      {service && (
        <form className="admin-delete-form" action={deleteServiceAction}>
          <input type="hidden" name="id" value={service.id} />
          <DeleteButton />
        </form>
      )}
    </details>
  );
}
