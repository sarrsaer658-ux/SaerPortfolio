export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      saer_admin_users: Table<
        { user_id: string; created_at: string },
        { user_id: string; created_at?: string },
        { user_id?: string; created_at?: string }
      >;
      portfolio_page_views: Table<
        { id: string; page_path: string; created_at: string },
        { id?: string; page_path: string; created_at?: string },
        { id?: string; page_path?: string; created_at?: string }
      >;
      portfolio_messages: Table<
        { id: string; name: string; email: string; subject: string; message: string; status: string; created_at: string },
        { id?: string; name: string; email: string; subject?: string; message: string; status?: string; created_at?: string },
        { id?: string; name?: string; email?: string; subject?: string; message?: string; status?: string; created_at?: string }
      >;
      portfolio_projects: Table<
        {
          id: string;
          slug: string;
          title: string;
          category_fr: string;
          category_en: string;
          description_fr: string;
          description_en: string;
          status_fr: string;
          status_en: string;
          detail_fr: string;
          detail_en: string;
          cover_path: string | null;
          cover_fit: "cover" | "contain";
          video_path: string | null;
          gallery_paths: string[];
          is_published: boolean;
          is_recent: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          slug: string;
          title: string;
          category_fr?: string;
          category_en?: string;
          description_fr?: string;
          description_en?: string;
          status_fr?: string;
          status_en?: string;
          detail_fr?: string;
          detail_en?: string;
          cover_path?: string | null;
          cover_fit?: "cover" | "contain";
          video_path?: string | null;
          gallery_paths?: string[];
          is_published?: boolean;
          is_recent?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        },
        {
          slug?: string;
          title?: string;
          category_fr?: string;
          category_en?: string;
          description_fr?: string;
          description_en?: string;
          status_fr?: string;
          status_en?: string;
          detail_fr?: string;
          detail_en?: string;
          cover_path?: string | null;
          cover_fit?: "cover" | "contain";
          video_path?: string | null;
          gallery_paths?: string[];
          is_published?: boolean;
          is_recent?: boolean;
          display_order?: number;
          updated_at?: string;
        }
      >;
      portfolio_creations: Table<
        {
          id: string;
          category: "logo" | "poster" | "flyer" | "visual_identity" | "communication" | "other";
          title_fr: string;
          title_en: string;
          description_fr: string;
          description_en: string;
          publication_status: "draft" | "published" | "unpublished";
          display_order: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          category: "logo" | "poster" | "flyer" | "visual_identity" | "communication" | "other";
          title_fr: string;
          title_en?: string;
          description_fr?: string;
          description_en?: string;
          publication_status?: "draft" | "published" | "unpublished";
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        },
        {
          category?: "logo" | "poster" | "flyer" | "visual_identity" | "communication" | "other";
          title_fr?: string;
          title_en?: string;
          description_fr?: string;
          description_en?: string;
          publication_status?: "draft" | "published" | "unpublished";
          display_order?: number;
          updated_at?: string;
        }
      >;
      portfolio_creation_media: Table<
        {
          creation_id: string;
          media_id: string;
          storage_path: string;
          alt_fr: string;
          alt_en: string;
          display_order: number;
          created_at: string;
        },
        {
          creation_id: string;
          media_id: string;
          storage_path: string;
          alt_fr?: string;
          alt_en?: string;
          display_order?: number;
          created_at?: string;
        },
        {
          storage_path?: string;
          alt_fr?: string;
          alt_en?: string;
          display_order?: number;
        }
      >;
      portfolio_project_links: Table<
        {
          id: string;
          project_id: string;
          label: string;
          link_type: "website" | "figma" | "prototype" | "github" | "drive" | "other";
          url: string;
          display_order: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          project_id: string;
          label: string;
          link_type: "website" | "figma" | "prototype" | "github" | "drive" | "other";
          url: string;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        },
        {
          project_id?: string;
          label?: string;
          link_type?: "website" | "figma" | "prototype" | "github" | "drive" | "other";
          url?: string;
          display_order?: number;
          updated_at?: string;
        }
      >;
      portfolio_services: Table<
        {
          id: string;
          title_fr: string;
          title_en: string;
          description_fr: string;
          description_en: string;
          icon: string;
          is_visible: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          title_fr: string;
          title_en: string;
          description_fr?: string;
          description_en?: string;
          icon?: string;
          is_visible?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        },
        {
          title_fr?: string;
          title_en?: string;
          description_fr?: string;
          description_en?: string;
          icon?: string;
          is_visible?: boolean;
          display_order?: number;
          updated_at?: string;
        }
      >;
      portfolio_profile: Table<
        {
          id: number;
          professional_name: string;
          professional_title_fr: string;
          professional_title_en: string;
          email: string;
          phone: string;
          location_fr: string;
          location_en: string;
          social_links: Json;
          about_fr: Json;
          about_en: Json;
          profile_photo_path: string | null;
          logo_path: string | null;
          cv_path: string | null;
          default_locale: string;
          seo_title_fr: string;
          seo_title_en: string;
          seo_description_fr: string;
          seo_description_en: string;
          maintenance_enabled: boolean;
          employment_status: string;
          updated_at: string;
        },
        {
          id?: number;
          professional_name?: string;
          professional_title_fr?: string;
          professional_title_en?: string;
          email?: string;
          phone?: string;
          location_fr?: string;
          location_en?: string;
          social_links?: Json;
          about_fr?: Json;
          about_en?: Json;
          profile_photo_path?: string | null;
          logo_path?: string | null;
          cv_path?: string | null;
          default_locale?: string;
          seo_title_fr?: string;
          seo_title_en?: string;
          seo_description_fr?: string;
          seo_description_en?: string;
          maintenance_enabled?: boolean;
          employment_status?: string;
          updated_at?: string;
        },
        {
          professional_name?: string;
          professional_title_fr?: string;
          professional_title_en?: string;
          email?: string;
          phone?: string;
          location_fr?: string;
          location_en?: string;
          social_links?: Json;
          about_fr?: Json;
          about_en?: Json;
          profile_photo_path?: string | null;
          logo_path?: string | null;
          cv_path?: string | null;
          default_locale?: string;
          seo_title_fr?: string;
          seo_title_en?: string;
          seo_description_fr?: string;
          seo_description_en?: string;
          maintenance_enabled?: boolean;
          employment_status?: string;
          updated_at?: string;
        }
      >;
      portfolio_media: Table<
        {
          id: string;
          path: string;
          project_slug: string | null;
          original_name: string;
          mime_type: string;
          size_bytes: number;
          alt_fr: string;
          alt_en: string;
          bucket_id: string;
          created_at: string;
        },
        {
          id?: string;
          path: string;
          project_slug?: string | null;
          original_name: string;
          mime_type: string;
          size_bytes: number;
          alt_fr?: string;
          alt_en?: string;
          bucket_id?: string;
          created_at?: string;
        },
        {
          path?: string;
          project_slug?: string | null;
          original_name?: string;
          mime_type?: string;
          size_bytes?: number;
          alt_fr?: string;
          alt_en?: string;
          bucket_id?: string;
        }
      >;
      course_resources: Table<
        { id: string; resource_type: string; category_fr: string; category_en: string; title_fr: string; title_en: string; description_fr: string; description_en: string; module_fr: string; module_en: string; topic_fr: string; topic_en: string; competency_fr: string; competency_en: string; cover_media_id: string | null; resource_media_id: string | null; resource_url: string | null; is_published: boolean; display_order: number; created_at: string; updated_at: string },
        { id?: string; resource_type: string; category_fr?: string; category_en?: string; title_fr: string; title_en?: string; description_fr?: string; description_en?: string; module_fr?: string; module_en?: string; topic_fr?: string; topic_en?: string; competency_fr?: string; competency_en?: string; cover_media_id?: string | null; resource_media_id?: string | null; resource_url?: string | null; is_published?: boolean; display_order?: number; created_at?: string; updated_at?: string },
        { resource_type?: string; category_fr?: string; category_en?: string; title_fr?: string; title_en?: string; description_fr?: string; description_en?: string; module_fr?: string; module_en?: string; topic_fr?: string; topic_en?: string; competency_fr?: string; competency_en?: string; cover_media_id?: string | null; resource_media_id?: string | null; resource_url?: string | null; is_published?: boolean; display_order?: number; updated_at?: string }
      >;
      portfolio_certifications: Table<
        { id: string; title: string; issuer: string; description: string; certificate_path: string | null; content_type: string; publication_status: string; category_fr: string; category_en: string; title_fr: string; title_en: string; issuer_fr: string; issuer_en: string; description_fr: string; description_en: string; obtained_on: string | null; expires_on: string | null; certificate_number: string | null; cover_media_id: string | null; certificate_media_id: string | null; external_url: string | null; verification_url: string | null; is_featured: boolean; is_visible: boolean; archived_at: string | null; display_order: number; created_at: string; updated_at: string },
        { id?: string; title?: string; issuer?: string; description?: string; certificate_path?: string | null; content_type?: string; publication_status?: string; category_fr?: string; category_en?: string; title_fr: string; title_en?: string; issuer_fr?: string; issuer_en?: string; description_fr?: string; description_en?: string; obtained_on?: string | null; expires_on?: string | null; certificate_number?: string | null; cover_media_id?: string | null; certificate_media_id?: string | null; external_url?: string | null; verification_url?: string | null; is_featured?: boolean; is_visible?: boolean; archived_at?: string | null; display_order?: number; created_at?: string; updated_at?: string },
        { title?: string; issuer?: string; description?: string; certificate_path?: string | null; content_type?: string; publication_status?: string; category_fr?: string; category_en?: string; title_fr?: string; title_en?: string; issuer_fr?: string; issuer_en?: string; description_fr?: string; description_en?: string; obtained_on?: string | null; expires_on?: string | null; certificate_number?: string | null; cover_media_id?: string | null; certificate_media_id?: string | null; external_url?: string | null; verification_url?: string | null; is_featured?: boolean; is_visible?: boolean; archived_at?: string | null; display_order?: number; updated_at?: string }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      saer_is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
