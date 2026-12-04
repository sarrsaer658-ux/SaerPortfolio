"use client";

import { useActionState } from "react";
import { saveProfessionalStatusAction } from "@/app/admin/actions";

export function ProfileControls({ status, maintenance }: { status: string; maintenance: boolean }) {
  const [state, action, pending] = useActionState(saveProfessionalStatusAction, {});
  return <form className="admin-panel admin-form-grid" action={action}>
    <div className="admin-field admin-field-full"><span>Statut professionnel</span>
      <select name="professional_status" defaultValue={status ?? ""}>
        <option value="in_position">En poste</option>
        <option value="internship">En stage</option>
        <option value="available">Disponible</option>
        <option value="freelance">Disponible comme travailleur indépendant</option>
      </select>
      <small>Le statut choisi apparaîtra sous forme de badge sur votre profil.</small>
    </div>
    <div className="admin-field admin-field-full admin-maintenance-setting">
      <label className="admin-check"><input type="checkbox" name="maintenance_enabled" value="on" defaultChecked={maintenance} />Activer le mode maintenance</label>
      <small>Les visiteurs verront la page de maintenance. Votre espace d’administration restera accessible.</small>
    </div>
    {state.error && <p className="admin-form-error admin-field-full" role="alert">Enregistrement impossible. Vérifiez la connexion et les autorisations Supabase.</p>}
    {state.success && <p className="admin-form-success admin-field-full" role="status">Modifications enregistrées.</p>}
    <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</button></div>
  </form>;
}
