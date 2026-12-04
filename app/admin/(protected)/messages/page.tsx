import { AdminPageHeading } from "@/components/admin/admin-shell";
import { MessagesInbox } from "@/components/admin/messages-inbox";
import { getAdminMessages } from "@/lib/portfolio-data";

export const instant = false;

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();
  const unreadCount = messages.filter((message) => message.status === "new").length;
  return <>
    <AdminPageHeading title="Messages reçus" description="Les messages envoyés depuis le formulaire de contact apparaissent ici et sont également transmis par e-mail quand l’envoi est configuré." />
    <p className="admin-inbox-count">{messages.length} message{messages.length > 1 ? "s" : ""} · {unreadCount} nouveau{unreadCount > 1 ? "x" : ""}</p>
    <MessagesInbox messages={messages} />
  </>;
}
