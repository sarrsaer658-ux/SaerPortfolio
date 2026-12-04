"use client";

import type { Database } from "@/lib/supabase/database.types";
import { markContactMessageReadAction } from "@/app/admin/actions";

type ContactMessage = Database["public"]["Tables"]["portfolio_messages"]["Row"];

export function MessagesInbox({ messages }: { messages: ContactMessage[] }) {
  if (!messages.length) return <section className="admin-panel"><p>Aucun message reçu pour le moment.</p></section>;

  return <section className="admin-panel admin-inbox-panel" aria-label="Messages reçus">
    <div className="admin-resource-table-scroll"><table className="admin-resource-table admin-inbox-table">
      <caption className="admin-visually-hidden">Messages reçus depuis le formulaire de contact</caption>
      <thead><tr><th scope="col">Message</th><th scope="col">Expéditeur</th><th scope="col">Date</th><th scope="col">État</th><th scope="col"><span className="admin-visually-hidden">Action</span></th></tr></thead>
      <tbody>{messages.map((message) => <tr key={message.id}>
        <td><details className="admin-inbox-message"><summary>{message.subject || "Sans objet"}</summary><p>{message.message}</p></details></td>
        <td><a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>{message.name}<small>{message.email}</small></a></td>
        <td>{new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.created_at))}</td>
        <td><span className={`admin-status${message.status === "new" ? " is-published" : ""}`}>{message.status === "new" ? "Nouveau" : "Lu"}</span></td>
        <td>{message.status === "new" && <form action={markContactMessageReadAction}><input type="hidden" name="id" value={message.id} /><button className="admin-resource-edit" type="submit">Marquer comme lu</button></form>}</td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}
