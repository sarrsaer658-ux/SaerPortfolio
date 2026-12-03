"use client";

import { useActionState } from "react";
import { useLocale } from "@/components/locale-provider";
import { saveProfessionalStatusAction } from "@/app/admin/actions";

export function ProfileControls({ status, maintenance }: { status: string; maintenance: boolean }) {
  const { locale } = useLocale();
  const fr = locale === "fr";
  const [state, action, pending] = useActionState(saveProfessionalStatusAction, {});
  return <form className="admin-panel admin-form-grid" action={action}>
    <div className="admin-field admin-field-full"><span>{fr ? "Statut professionnel" : "Professional status"}</span>
      <select name="professional_status" defaultValue={status ?? ""}>
        <option value="in_position">{fr ? "En poste" : "Employed"}</option>
        <option value="internship">{fr ? "En stage" : "Internship"}</option>
        <option value="available">{fr ? "Disponible" : "Available"}</option>
        <option value="freelance">{fr ? "Disponible en freelance" : "Available for freelance"}</option>
      </select>
      <small>{fr ? "Le statut choisi apparaîtra sous forme de badge sur votre profil." : "Your selected status will appear as a badge on your profile."}</small>
    </div>
    <div className="admin-field admin-field-full admin-maintenance-setting">
      <label className="admin-check"><input type="checkbox" name="maintenance_enabled" value="on" defaultChecked={maintenance} />{fr ? "Activer le mode maintenance" : "Enable maintenance mode"}</label>
      <small>{fr ? "Les visiteurs verront la page de maintenance. Votre espace Admin restera accessible." : "Visitors will see the maintenance page. Your Admin area will remain available."}</small>
    </div>
    {state.error && <p className="admin-form-error admin-field-full" role="alert">{fr ? "Enregistrement impossible. Vérifiez la connexion et les permissions Supabase." : "Could not save. Check the Supabase connection and access permissions."}</p>}
    {state.success && <p className="admin-form-success admin-field-full" role="status">{fr ? "Modifications enregistrées." : "Changes saved."}</p>}
    <div className="admin-form-actions admin-field-full"><button className="admin-button" type="submit" disabled={pending}>{pending ? (fr ? "Enregistrement…" : "Saving…") : (fr ? "Enregistrer" : "Save changes")}</button></div>
  </form>;
}
