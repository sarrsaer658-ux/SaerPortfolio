import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetailContent from "@/components/project-detail-content";
import { getServerLocale } from "@/components/locale-server";
import { getProjectSeoMetadata } from "@/components/seo-metadata";
import { messages, type Messages } from "@/components/translations";
import type { ProjectDetail } from "@/components/project-detail-types";
import { getPublicProjectLinks, getPublicProjects } from "@/lib/portfolio-data";
import { withMaxItPrototypeLink } from "@/lib/max-it-project";
import { getInaStoreCoverImage, INA_STORE_LOGO_PATH } from "@/lib/ina-store-project";

const projects: ProjectDetail[] = [
  {
    slug: "digijef-agency",
    title: "DIGIJËF AGENCY",
    category: "Expérience professionnelle",
    introduction: "Expérience en branding, Community Management et coordination d’équipe.",
    image: "/projects/digijef-agency/logo.png",
    imageAlt: "Logo DIGIJËF AGENCY",
    imageDimensions: { width: 76, height: 47 },
    period: "Août – septembre 2026",
    role: "Chef d’équipe",
    responsibilities: ["Branding", "Community Management", "Coordination d’équipe"],
    sourceNote: "Aucune charte graphique DIGIJËF n’a été fournie. Seul le logo fourni est présenté ; les couleurs, typographies et variantes ne sont pas extrapolées.",
  },
  {
    slug: "toktok",
    title: "TOKTOK",
    category: "Projet de formation · Identité de marque",
    introduction: "Identité de marque d’une plateforme fictive de restauration : logo, moodboard, univers graphique, charte graphique et applications.",
    image: "/projects/toktok/logo.png",
    imageAlt: "Symbole TOKTOK fourni",
    palette: [
      { name: "Bleu principal", value: "#00A0E2" },
      { name: "Noir", value: "#000000" },
      { name: "Blanc cassé", value: "#F5F5F5" },
      { name: "Bleu nuit", value: "#090978" },
      { name: "Lavande", value: "#BCBCFF" },
      { name: "Bleu violet", value: "#5353CD" },
      { name: "Gris chaud", value: "#E4DEDD" },
    ],
    typography: ["Danson — logo", "R-Flex — typographie d’accompagnement"],
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Figma"],
    charter: { path: "/projects/toktok/charte.pdf", title: "Charte graphique TOKTOK" },
  },
  {
    slug: "dakar-2026",
    title: "DAKAR 2026",
    category: "Branding · Identité visuelle",
    subtitle: "Identité visuelle & communication",
    introduction: "Participation à un projet de branding et de communication visuelle autour des Jeux Olympiques de la Jeunesse Dakar 2026.",
    image: "/projects/dakar-2026/logo-officiel-transparent.png",
    imageAlt: "Logo officiel DAKAR 2026",
    palette: [
      { name: "Jaune", value: "#F5C700" },
      { name: "Rouge", value: "#E30613" },
      { name: "Vert", value: "#308215" },
      { name: "Noir", value: "#000000" },
    ],
    typography: ["Montserrat — typographie principale", "Clofie — typographie secondaire"],
    charter: { path: "/projects/dakar-2026/charte.pdf", title: "Charte graphique DAKAR 2026" },
    dakarCaseStudy: {
      context: "Projet collectif de formation consacré à l’identité visuelle et aux supports de communication de Dakar 2026. La fiche projet existante indique une organisation collaborative selon Scrum.",
      concept: "La charte indique que le logo DAKAR 2026 incarne les valeurs des Jeux Olympiques de la Jeunesse. Les significations détaillées des formes et éléments sont renvoyées au document officiel pour éviter toute interprétation non vérifiée.",
      values: "La charte relie le logo aux valeurs des Jeux Olympiques de la Jeunesse. Leur énumération détaillée reste à transcrire depuis la section d’introduction du document officiel.",
      graphicSystem: ["Logo et variantes", "Colorimétrie", "Typographie", "Iconographie", "Imagerie", "Mascotte", "Patterns"],
      applications: ["Applications de la marque", "Supports de communication"],
      contribution: [
        { label: "Rôle personnel", value: "À préciser" },
        { label: "Responsabilités", value: "À préciser" },
        { label: "Livrables individuels", value: "À préciser" },
      ],
      galleryNote: "La charte officielle contient les visuels de déclinaisons et d’applications présentés dans le lecteur ci-dessous. Aucun mockup individuel distinct de la charte n’a été fourni ; aucune réalisation supplémentaire n’est présentée comme réelle.",
    },
  },
  {
    slug: "max-it",
    title: "MAX IT",
    category: "Hackathon · Conception UI/UX",
    introduction: "Maquettes UI, structuration des interfaces et parcours utilisateurs, harmonisation des composants avec l’identité de marque et prototypes interactifs.",
    image: "/projects/max-it-logo.png",
    imageAlt: "Logo MAX IT d’Orange",
    tools: ["Figma"],
  },
  {
    slug: "ina-store",
    title: "INA STORE",
    category: "UI Design Challenge · E-commerce",
    introduction: "Expérience e-commerce éditoriale et premium : accueil, catalogue, cartes produits, panier, newsletter, avis et pied de page.",
    image: INA_STORE_LOGO_PATH,
    imageAlt: "Logo INA STORE",
  },
  {
    slug: "ndaje",
    title: "NDAJE",
    category: "Projet UX Research / UX/UI",
    introduction: "Plateforme pour découvrir des activités de loisirs à Dakar selon les intérêts, le budget, la localisation et les disponibilités. Enquête auprès de 49 répondants et 15 entretiens.",
    image: "/projects/ndaje/logo.svg",
    imageAlt: "Logo NDAJE",
  },
  {
    slug: "jurisia",
    title: "JURISIA",
    category: "Digital Product Design",
    introduction: "Conception d'une plateforme de gestion juridique et documentaire avec des espaces utilisateurs sécurisés, une gestion individuelle des données et des parcours adaptés aux différents profils.",
    localizedCopy: {
      fr: {
        category: "Digital Product Design",
        description: "Conception d'une plateforme de gestion juridique et documentaire avec des espaces utilisateurs sécurisés, une gestion individuelle des données et des parcours adaptés aux différents profils.",
        status: "",
      },
      en: {
        category: "Digital Product Design",
        description: "Design of a legal and document management platform with secure user spaces, individually managed data, and user journeys tailored to different profiles.",
        status: "",
      },
    },
  },
  {
    slug: "fc-guediawaye",
    title: "FC GUÉDIAWAYE",
    category: "Direction artistique & Graphic Design",
    introduction: "Création de visuels sportifs, affiches de matchs, communication digitale et identité graphique autour du club.",
    localizedCopy: {
      fr: {
        category: "Direction artistique & Graphic Design",
        description: "Création de visuels sportifs, affiches de matchs, communication digitale et identité graphique autour du club.",
        status: "",
      },
      en: {
        category: "Art Direction & Graphic Design",
        description: "Creation of sports visuals, match posters, digital communications, and graphic identity for the club.",
        status: "",
      },
    },
  },
  {
    slug: "jullig-gee",
    title: "JULLIG GEE",
    category: "Audiovisuel & Content Creation",
    introduction: "Production de contenus audiovisuels en wolof, conception de podcasts, scénarisation, direction des personnages et création de vidéos pédagogiques.",
    videos: [
      { src: "/projects/jullig-gee/karitediema-1.mp4", title: "Karitédiema 1" },
      { src: "/projects/jullig-gee/video-sans-titre-3.mp4", title: "Vidéo sans titre (3)" },
    ],
    localizedCopy: {
      fr: {
        category: "Audiovisuel & Content Creation",
        description: "Production de contenus audiovisuels en wolof, conception de podcasts, scénarisation, direction des personnages et création de vidéos pédagogiques.",
        status: "",
      },
      en: {
        category: "Audiovisual & Content Creation",
        description: "Production of audiovisual content in Wolof, podcast design, scripting, character direction, and educational video creation.",
        status: "",
      },
    },
  },
  {
    slug: "pub-lab",
    title: "PUB LAB",
    category: "Projet audiovisuel de formation",
    introduction: "Publicité créative, script, storyboard, tournage, postproduction, montage, sound design, correction colorimétrique et déclinaisons réseaux sociaux.",
  },
  {
    slug: "karitediema",
    title: "KARITÉDIEMA",
    category: "Production audiovisuelle",
    introduction: "Conception, direction artistique, réalisation audiovisuelle complète et montage d’une publicité.",
    video: "/karitediema.mp4",
  },
];

type ProjectPageProps = { params: Promise<{ slug: string }> };
const metadataKeyBySlug: Record<string, keyof Messages["seo"]["details"]> = {
  "dakar-2026": "dakar",
  toktok: "toktok",
  "digijef-agency": "digijef",
  "max-it": "maxIt",
  "ina-store": "inaStore",
  ndaje: "ndaje",
  "pub-lab": "pubLab",
  karitediema: "karitediema",
};

export const instant = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [locale, cmsProjects] = await Promise.all([getServerLocale(), getPublicProjects()]);
  const cmsProject = cmsProjects?.find((item) => item.slug === slug);
  const fallbackProject = projects.find((item) => item.slug === slug);

  if (cmsProjects && !cmsProject && !fallbackProject) notFound();
  if (cmsProject) {
    const title = slug === "max-it"
      ? messages[locale].seo.details.maxIt.title
      : `${cmsProject.title} — SAËR`;
    const description = slug === "max-it"
      ? messages[locale].detail.maxIt.introduction
      : locale === "fr" ? cmsProject.description_fr : cmsProject.description_en || cmsProject.description_fr;
    return {
      title,
      description,
      alternates: { canonical: `/projects/${slug}` },
      openGraph: { title, description, type: "article" },
      twitter: { card: "summary_large_image", title, description },
    };
  }

  const metadataKey = metadataKeyBySlug[slug];

  if (metadataKey) return getProjectSeoMetadata(locale, metadataKey);
  if (!fallbackProject) notFound();
  const title = `${fallbackProject.title} — SAËR`;
  const description = fallbackProject.localizedCopy?.[locale]?.description ?? fallbackProject.introduction;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const [{ slug }, cmsProjects] = await Promise.all([params, getPublicProjects()]);
  const cmsProject = cmsProjects?.find((item) => item.slug === slug);
  const existingProject = projects.find((item) => item.slug === slug);

  if (cmsProjects && !cmsProject && !existingProject) notFound();
  const projectLinks = cmsProject
    ? await getPublicProjectLinks(cmsProject.id)
    : existingProject?.links ?? [];
  const resolvedProjectLinks = withMaxItPrototypeLink(slug, projectLinks, "fr");
  const project: ProjectDetail | undefined = cmsProject
    ? {
      ...(existingProject ?? {
        slug: cmsProject.slug,
        title: cmsProject.title,
        category: cmsProject.category_fr,
        introduction: cmsProject.description_fr,
      }),
      title: cmsProject.title,
      image: slug === "ina-store" ? getInaStoreCoverImage(cmsProject.coverUrl) : cmsProject.coverUrl ?? existingProject?.image,
      imageAlt: slug === "ina-store" ? "Logo INA STORE" : existingProject?.imageAlt,
      video: cmsProject.videoUrl ?? existingProject?.video,
      imageDimensions: cmsProject.cover_path === existingProject?.image ? existingProject?.imageDimensions : undefined,
      localizedCopy: {
        fr: { category: cmsProject.category_fr, description: cmsProject.description_fr, detail: cmsProject.detail_fr, status: cmsProject.status_fr },
        en: {
          category: cmsProject.category_en || cmsProject.category_fr,
          description: cmsProject.description_en || cmsProject.description_fr,
          detail: cmsProject.detail_en || cmsProject.detail_fr,
          status: cmsProject.status_en || cmsProject.status_fr,
        },
      },
      gallery: cmsProject.galleryUrls,
      links: resolvedProjectLinks,
    }
    : existingProject ? { ...existingProject, links: resolvedProjectLinks } : undefined;

  if (!project) notFound();
  return <ProjectDetailContent project={project} />;
}
