import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { getServerLocale } from "@/components/locale-server";

export const instant = false;

export default async function MaintenancePage() {
  const locale = await getServerLocale();
  const fr = locale === "fr";
  return <main className="maintenance-page">
    <div className="brand" aria-label="SAËR"><BrandLogo className="brand-mark" /></div>
    <span className="maintenance-icon" aria-hidden="true">✳</span>
    <p className="eyebrow">SAËR · {fr ? "QUELQUES INSTANTS" : "BACK SOON"}</p>
    <h1>{fr ? "Le portfolio se refait une beauté." : "The portfolio is getting a refresh."}</h1>
    <p>{fr ? "Le site sera de retour très bientôt. Merci pour votre patience." : "The site will be back shortly. Thank you for your patience."}</p>
    <Link href="/admin/login">{fr ? "Accès administrateur" : "Administrator access"}</Link>
  </main>;
}
