import type { Database } from "@/lib/supabase/database.types";

export type PortfolioProject = Database["public"]["Tables"]["portfolio_projects"]["Row"];
export type PortfolioCreation = Database["public"]["Tables"]["portfolio_creations"]["Row"];
export type PortfolioCreationMedia = Database["public"]["Tables"]["portfolio_creation_media"]["Row"];
export type PortfolioProjectLink = Database["public"]["Tables"]["portfolio_project_links"]["Row"];
export type ProjectLinkType = PortfolioProjectLink["link_type"];
export type PortfolioService = Database["public"]["Tables"]["portfolio_services"]["Row"];
export type PortfolioProfile = Database["public"]["Tables"]["portfolio_profile"]["Row"];
export type PortfolioMedia = Database["public"]["Tables"]["portfolio_media"]["Row"];

export type PublicPortfolioProject = PortfolioProject & {
  coverUrl: string | null;
  videoUrl: string | null;
  galleryUrls: string[];
};

export type PublicPortfolioProjectWithLinks = PublicPortfolioProject & {
  externalLinks: Pick<PortfolioProjectLink, "id" | "label" | "link_type" | "url">[];
};

export type PublicPortfolioCreation = PortfolioCreation & {
  media: Array<Pick<PortfolioCreationMedia, "media_id" | "storage_path" | "alt_fr" | "alt_en" | "display_order"> & { publicUrl: string }>;
};

export type PublicPortfolioProfile = PortfolioProfile & {
  profilePhotoUrl: string | null;
  logoUrl: string | null;
  cvUrl: string | null;
  professionalStatus: string;
  maintenanceEnabled: boolean;
  certifications: PortfolioCertification[];
};

export type PortfolioLearningResource = Database["public"]["Tables"]["course_resources"]["Row"] & { resourceMedia: PortfolioMedia | null };
export type PortfolioCertification = Database["public"]["Tables"]["portfolio_certifications"]["Row"];
export type AdminPortfolioCertification = PortfolioCertification & { certificateMedia: PortfolioMedia | null };
