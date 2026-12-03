begin;

create extension if not exists pgcrypto;

create table if not exists public.saer_admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null,
  category_fr text not null default '',
  category_en text not null default '',
  description_fr text not null default '',
  description_en text not null default '',
  status_fr text not null default '',
  status_en text not null default '',
  detail_fr text not null default '',
  detail_en text not null default '',
  cover_path text,
  video_path text,
  gallery_paths text[] not null default '{}',
  is_published boolean not null default false,
  is_recent boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_services (
  id uuid primary key default gen_random_uuid(),
  title_fr text not null,
  title_en text not null,
  description_fr text not null default '',
  description_en text not null default '',
  icon text not null default 'sparkles',
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_profile (
  id smallint primary key default 1 check (id = 1),
  professional_name text not null default 'Saer Sarr',
  professional_title_fr text not null default '',
  professional_title_en text not null default '',
  email text not null default '',
  phone text not null default '',
  location_fr text not null default '',
  location_en text not null default '',
  social_links jsonb not null default '[]'::jsonb check (jsonb_typeof(social_links) = 'array'),
  about_fr jsonb not null default '{}'::jsonb check (jsonb_typeof(about_fr) = 'object'),
  about_en jsonb not null default '{}'::jsonb check (jsonb_typeof(about_en) = 'object'),
  profile_photo_path text,
  logo_path text,
  cv_path text,
  default_locale text not null default 'fr' check (default_locale in ('fr', 'en')),
  seo_title_fr text not null default '',
  seo_title_en text not null default '',
  seo_description_fr text not null default '',
  seo_description_en text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  project_slug text references public.portfolio_projects (slug) on delete set null,
  original_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  alt_fr text not null default '',
  alt_en text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists portfolio_projects_public_order_idx
  on public.portfolio_projects (is_published, display_order);
create index if not exists portfolio_services_public_order_idx
  on public.portfolio_services (is_visible, display_order);
create index if not exists portfolio_media_created_idx
  on public.portfolio_media (created_at desc);

create or replace function public.saer_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.saer_admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.saer_is_admin() from public;
grant execute on function public.saer_is_admin() to anon, authenticated;

alter table public.saer_admin_users enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_services enable row level security;
alter table public.portfolio_profile enable row level security;
alter table public.portfolio_media enable row level security;

revoke all on table public.saer_admin_users from anon, authenticated;
revoke all on table public.portfolio_projects from anon, authenticated;
revoke all on table public.portfolio_services from anon, authenticated;
revoke all on table public.portfolio_profile from anon, authenticated;
revoke all on table public.portfolio_media from anon, authenticated;

grant select on table public.portfolio_projects to anon, authenticated;
grant insert, update, delete on table public.portfolio_projects to authenticated;
grant select on table public.portfolio_services to anon, authenticated;
grant insert, update, delete on table public.portfolio_services to authenticated;
grant select on table public.portfolio_profile to anon, authenticated;
grant insert, update on table public.portfolio_profile to authenticated;
grant select on table public.saer_admin_users to authenticated;
grant select, insert, update, delete on table public.portfolio_media to authenticated;

create policy "saer_admin_users_select_self"
  on public.saer_admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create policy "portfolio_projects_read_published"
  on public.portfolio_projects for select to anon, authenticated
  using (is_published or (select public.saer_is_admin()));
create policy "portfolio_projects_admin_insert"
  on public.portfolio_projects for insert to authenticated
  with check ((select public.saer_is_admin()));
create policy "portfolio_projects_admin_update"
  on public.portfolio_projects for update to authenticated
  using ((select public.saer_is_admin()))
  with check ((select public.saer_is_admin()));
create policy "portfolio_projects_admin_delete"
  on public.portfolio_projects for delete to authenticated
  using ((select public.saer_is_admin()));

create policy "portfolio_services_read_visible"
  on public.portfolio_services for select to anon, authenticated
  using (is_visible or (select public.saer_is_admin()));
create policy "portfolio_services_admin_insert"
  on public.portfolio_services for insert to authenticated
  with check ((select public.saer_is_admin()));
create policy "portfolio_services_admin_update"
  on public.portfolio_services for update to authenticated
  using ((select public.saer_is_admin()))
  with check ((select public.saer_is_admin()));
create policy "portfolio_services_admin_delete"
  on public.portfolio_services for delete to authenticated
  using ((select public.saer_is_admin()));

create policy "portfolio_profile_read_public"
  on public.portfolio_profile for select to anon, authenticated
  using (true);
create policy "portfolio_profile_admin_insert"
  on public.portfolio_profile for insert to authenticated
  with check ((select public.saer_is_admin()));
create policy "portfolio_profile_admin_update"
  on public.portfolio_profile for update to authenticated
  using ((select public.saer_is_admin()))
  with check ((select public.saer_is_admin()));
create policy "portfolio_media_admin_select"
  on public.portfolio_media for select to authenticated
  using ((select public.saer_is_admin()));
create policy "portfolio_media_admin_insert"
  on public.portfolio_media for insert to authenticated
  with check ((select public.saer_is_admin()));
create policy "portfolio_media_admin_update"
  on public.portfolio_media for update to authenticated
  using ((select public.saer_is_admin()))
  with check ((select public.saer_is_admin()));
create policy "portfolio_media_admin_delete"
  on public.portfolio_media for delete to authenticated
  using ((select public.saer_is_admin()));

insert into public.portfolio_projects (
  slug, title, category_fr, category_en, description_fr, description_en,
  status_fr, status_en, cover_path, video_path, is_published, is_recent, display_order
) values
  ('dakar-2026', 'DAKAR 2026', 'Projet de formation · Identité visuelle', 'Training project · Visual identity',
   'Identité visuelle et supports de communication autour des Jeux Olympiques de la Jeunesse Dakar 2026. Travail collectif organisé selon une approche collaborative Scrum.',
   'Visual identity and communication materials for the Dakar 2026 Youth Olympic Games. A collaborative team project organised using Scrum.',
   'Consulter la charte graphique', 'View the brand guidelines', '/projects/dakar-2026/logo-officiel-transparent.png', null, true, true, 1),
  ('toktok', 'TOKTOK', 'Projet de formation · Identité de marque', 'Training project · Brand identity',
   'Identité de marque d’une plateforme fictive de restauration : logo, moodboard, univers graphique, charte graphique et applications.',
   'Brand identity for a fictional food platform: logo, moodboard, visual world, brand guidelines and applications.',
   'Adobe Illustrator · Adobe Photoshop · Figma', 'Adobe Illustrator · Adobe Photoshop · Figma',
   '/projects/toktok/logo.png', null, true, true, 2),
  ('digijef-agency', 'DIGIJËF AGENCY', 'Expérience professionnelle · Branding & Community Management', 'Professional experience · Branding & Community Management',
   'Branding, Community Management et coordination d’équipe.', 'Branding, community management and team coordination.',
   'Chef d’équipe · Août–septembre 2026', 'Team Lead · August–September 2026',
   '/projects/digijef-agency/logo.png', null, true, false, 3),
  ('max-it', 'MAX IT', 'Hackathon · Conception UI/UX', 'Hackathon · UI/UX Design',
   'Maquettes UI, structuration des interfaces et parcours utilisateurs, harmonisation des composants avec l’identité de marque et prototypes interactifs.',
   'UI designs, interface structure and user journeys, components aligned with the brand identity, and interactive prototypes.',
   'Figma · Détails et captures à compléter', 'Figma · Details and screenshots to be added',
   null, null, true, false, 4),
  ('ina-store', 'INA STORE', 'UI Design Challenge · E-commerce', 'UI Design Challenge · E-commerce',
   'Expérience e-commerce éditoriale et premium : accueil, catalogue, cartes produits, panier, newsletter, avis et pied de page.',
   'A premium editorial e-commerce experience: home page, catalogue, product cards, cart, newsletter, reviews and footer.',
   'Brief, rôle et outils à confirmer', 'Brief, role and tools to be confirmed',
   '/ina-store.png', null, true, false, 5),
  ('ndaje', 'NDAJE', 'Projet UX Research / UX/UI', 'UX Research / UX/UI Project',
   'Plateforme pour découvrir des activités de loisirs à Dakar selon les intérêts, le budget, la localisation et les disponibilités. Enquête auprès de 49 répondants et 15 entretiens.',
   'A platform for discovering leisure activities in Dakar by interests, budget, location and availability. Survey of 49 respondents and 15 interviews.',
   'Personas Modou & Fanta · Synthèse du 29 octobre 2026', 'Modou & Fanta personas · Summary dated 29 October 2026',
   '/ndaje.jpg', null, true, false, 6),
  ('pub-lab', 'PUB LAB', 'Projet audiovisuel de formation', 'Audiovisual training project',
   'Publicité créative, script, storyboard, tournage, postproduction, montage, sound design, correction colorimétrique et déclinaisons réseaux sociaux.',
   'Creative advertising, script, storyboard, filming, post-production, editing, sound design, colour correction and social media adaptations.',
   'Rôle précis, outils et vidéo finale à compléter', 'Specific role, tools and final video to be added',
   null, null, true, false, 7),
  ('karitediema', 'KARITÉDIEMA', 'Production audiovisuelle', 'Audiovisual production',
   'Conception, direction artistique, réalisation audiovisuelle complète et montage d’une publicité.',
   'Concept, art direction, full audiovisual production and editing of an advertisement.',
   'Vidéo fournie · Autorisation et détails à confirmer', 'Video supplied · Permission and details to be confirmed',
   null, '/karitediema.mp4', true, true, 8)
on conflict (slug) do nothing;

insert into public.portfolio_services (title_fr, title_en, description_fr, description_en, icon, is_visible, display_order)
select * from (values
  ('Identité visuelle & branding', 'Visual Identity & Branding', 'Création de logo, univers graphique, charte graphique et applications de marque.', 'Logo design, visual systems, brand guidelines and brand applications.', 'fingerprint', true, 1),
  ('Design graphique', 'Graphic Design', 'Affiches, supports imprimés et digitaux, cartes de visite et contenus de communication.', 'Posters, print and digital materials, business cards and communication content.', 'pen-tool', true, 2),
  ('UI / UX Design', 'UI / UX Design', 'Analyse des besoins, parcours utilisateurs, wireframes, maquettes et prototypes interactifs.', 'Needs analysis, user journeys, wireframes, interface designs and interactive prototypes.', 'layout', true, 3),
  ('Communication digitale', 'Digital Communication', 'Ligne éditoriale, calendrier de contenu, programmation et création de contenus.', 'Editorial planning, content calendars, scheduling and content creation.', 'megaphone', true, 4),
  ('Community Management', 'Community Management', 'Animation et modération de communautés, programmation et suivi des échanges.', 'Community engagement and moderation, content scheduling and conversation management.', 'users', true, 5),
  ('Production audiovisuelle', 'Audiovisual Production', 'Direction artistique, storyboard, tournage, montage, postproduction et déclinaisons formats.', 'Art direction, storyboarding, filming, editing, post-production and format adaptations.', 'clapperboard', true, 6)
) as initial_services(title_fr, title_en, description_fr, description_en, icon, is_visible, display_order)
where not exists (select 1 from public.portfolio_services);

insert into public.portfolio_profile (
  id, professional_name, professional_title_fr, professional_title_en, email, phone, location_fr, location_en,
  social_links, about_fr, about_en, profile_photo_path, logo_path, cv_path, default_locale,
  seo_title_fr, seo_title_en, seo_description_fr, seo_description_en
) values (
  1, 'Saer Sarr', 'Référent Digital', 'Digital Specialist', 'saersarr.digital@gmail.com', '+221 76 268 14 10',
  'Dakar, Sénégal', 'Dakar, Senegal', '[]'::jsonb,
  jsonb_build_object(
    'lead', 'Passionné par le numérique, la création et la communication digitale, je développe des compétences polyvalentes dans la conception graphique, le branding, le design UI/UX, le marketing digital, le community management et la production audiovisuelle.',
    'paragraphs', jsonb_build_array(
      'Mon parcours en Référent Digital m’a permis d’explorer différents domaines du numérique, de développer ma créativité et de participer à des projets digitaux variés.',
      'J’aime transformer les idées en expériences visuelles et digitales cohérentes, en associant réflexion, créativité et outils technologiques.',
      'Curieux, organisé et adaptable, je cherche continuellement à enrichir mes compétences et à concevoir des solutions qui répondent aux besoins des marques et des utilisateurs.'
    ),
    'experience', jsonb_build_array(jsonb_build_object(
      'period', 'Août — Septembre 2026', 'role', 'Chef d’équipe', 'company', 'DIGIJËF AGENCY',
      'description', 'Branding et communication digitale : déploiement sur les réseaux sociaux, adaptation des formats, ligne éditoriale, calendrier de contenu, publication et modération des communautés.'
    )),
    'education', jsonb_build_array(
      jsonb_build_object('period', 'Fév. — Déc. 2026', 'title', 'Certificat Professionnel de Spécialisation — Référent Digital', 'institution', 'FormSonatel Academy / Orange Digital Center · Dakar'),
      jsonb_build_object('period', 'Depuis mars 2025', 'title', 'Licence en Droit — 2e année en cours', 'institution', 'Université Numérique Cheikh Hamidou Kane'),
      jsonb_build_object('period', 'Novembre 2024', 'title', 'Baccalauréat L2', 'institution', 'Lycée Sédina Limamoulaye · Guédiawaye')
    ),
    'skills', jsonb_build_array(
      jsonb_build_object('name', 'Design graphique & branding', 'tools', 'Adobe Illustrator · Adobe Photoshop · Canva'),
      jsonb_build_object('name', 'UI / UX Design', 'tools', 'Figma · Balsamiq'),
      jsonb_build_object('name', 'Audiovisuel', 'tools', 'DaVinci Resolve · Adobe Premiere · Wondershare Filmora'),
      jsonb_build_object('name', 'Communication digitale', 'tools', 'Meta Business Suite · Agorapulse · Brand24'),
      jsonb_build_object('name', 'Gestion de projet', 'tools', 'Trello · Slack · Jira · ClickUp'),
      jsonb_build_object('name', 'Collaboration', 'tools', 'Microsoft Office · Google Workspace · Notion')
    )
  ),
  jsonb_build_object(
    'lead', 'Passionate about digital technology, creativity and digital communication, I am developing versatile skills in graphic design, branding, UI/UX design, digital marketing, community management and audiovisual production.',
    'paragraphs', jsonb_build_array(
      'My Digital Specialist training has allowed me to explore different areas of digital, develop my creativity and take part in a range of digital projects.',
      'I enjoy turning ideas into cohesive visual and digital experiences by combining thoughtful strategy, creativity and technology.',
      'Curious, organised and adaptable, I continually seek to grow my skills and create solutions that meet the needs of brands and users.'
    ),
    'experience', jsonb_build_array(jsonb_build_object(
      'period', 'August — September 2026', 'role', 'Team Lead', 'company', 'DIGIJËF AGENCY',
      'description', 'Branding and digital communication: social media rollout, format adaptation, editorial planning, content calendar, publishing and community moderation.'
    )),
    'education', jsonb_build_array(
      jsonb_build_object('period', 'Feb. — Dec. 2026', 'title', 'Professional Specialisation Certificate — Digital Specialist', 'institution', 'FormSonatel Academy / Orange Digital Center · Dakar'),
      jsonb_build_object('period', 'Since March 2025', 'title', 'Bachelor’s degree in Law — second year in progress', 'institution', 'Université Numérique Cheikh Hamidou Kane'),
      jsonb_build_object('period', 'November 2024', 'title', 'Baccalaureate, L2 stream', 'institution', 'Lycée Sédina Limamoulaye · Guédiawaye')
    ),
    'skills', jsonb_build_array(
      jsonb_build_object('name', 'Graphic Design & Branding', 'tools', 'Adobe Illustrator · Adobe Photoshop · Canva'),
      jsonb_build_object('name', 'UI / UX Design', 'tools', 'Figma · Balsamiq'),
      jsonb_build_object('name', 'Audiovisual', 'tools', 'DaVinci Resolve · Adobe Premiere · Wondershare Filmora'),
      jsonb_build_object('name', 'Digital Communication', 'tools', 'Meta Business Suite · Agorapulse · Brand24'),
      jsonb_build_object('name', 'Project Management', 'tools', 'Trello · Slack · Jira · ClickUp'),
      jsonb_build_object('name', 'Collaboration', 'tools', 'Microsoft Office · Google Workspace · Notion')
    )
  ),
  '/saer-professionnel.png', '/logo-saer-transparent.png', '/CV_Saer_Sarr.pdf', 'fr',
  'SAËR — Designer digital polyvalent', 'SAËR — Multidisciplinary Digital Designer',
  'Portfolio de Saer Sarr : identité visuelle, UI/UX, communication digitale et production audiovisuelle.',
  'Saer Sarr’s portfolio: visual identity, UI/UX, digital communication and audiovisual production.'
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'saer-portfolio-media',
  'saer-portfolio-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf', 'video/mp4']
)
on conflict (id) do nothing;

create policy "saer_portfolio_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'saer-portfolio-media' and (select public.saer_is_admin()));
create policy "saer_portfolio_media_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'saer-portfolio-media' and (select public.saer_is_admin()))
  with check (bucket_id = 'saer-portfolio-media' and (select public.saer_is_admin()));
create policy "saer_portfolio_media_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'saer-portfolio-media' and (select public.saer_is_admin()));

commit;
