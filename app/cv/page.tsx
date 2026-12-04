import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { getPublicProfile } from "@/lib/portfolio-data";
import { getCvDownloadUrl } from "@/lib/cv-url";

export const metadata = {
  title: "Mon CV — SAËR",
  description: "Consultez le curriculum vitae de Saer Sarr.",
  alternates: { canonical: "/cv" },
};

export default async function CvPage() {
  const profile = await getPublicProfile().catch(() => null);
  const cvUrl = profile?.cvUrl ?? "/CV_Saer_Sarr.pdf";
  const downloadUrl = getCvDownloadUrl(cvUrl);

  return (
    <>
      <SiteHeader />
      <main className="cv-page">
        <div className="cv-page-heading">
          <div>
            <p className="eyebrow">SAËR SARR · CURRICULUM VITAE</p>
            <h1>Mon CV</h1>
          </div>
          <div className="cv-page-actions">
            <a className="button button-primary" href={downloadUrl} download="CV_Saer_Sarr.pdf">Télécharger le PDF <span aria-hidden="true">↓</span></a>
            <a className="button button-secondary" href={cvUrl} target="_blank" rel="noopener noreferrer">Ouvrir le PDF <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <iframe className="cv-viewer" src={cvUrl} title="CV de Saer Sarr au format PDF" />
        <p className="cv-viewer-fallback">Le document ne s’affiche pas ? <a href={cvUrl} target="_blank" rel="noopener noreferrer">Ouvrir le PDF dans un nouvel onglet</a>.</p>
        <Link className="cv-back-link" href="/">← Retour à l’accueil</Link>
      </main>
    </>
  );
}
