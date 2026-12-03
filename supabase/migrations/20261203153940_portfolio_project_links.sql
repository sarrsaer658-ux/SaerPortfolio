begin;

create table public.portfolio_project_links (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.portfolio_projects (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 120),
  link_type text not null check (link_type in ('website', 'figma', 'prototype', 'github', 'drive', 'other')),
  url text not null check (url ~ '^https?://'),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index portfolio_project_links_order_idx
  on public.portfolio_project_links (project_id, display_order, created_at);

alter table public.portfolio_project_links enable row level security;

revoke all on table public.portfolio_project_links from anon, authenticated;
grant select on table public.portfolio_project_links to anon, authenticated;
grant insert, update, delete on table public.portfolio_project_links to authenticated;

create policy portfolio_project_links_read_published
  on public.portfolio_project_links for select to anon, authenticated
  using (
    exists (
      select 1
      from public.portfolio_projects as project
      where project.id = portfolio_project_links.project_id
        and (project.is_published or (select public.saer_is_admin()))
    )
  );

create policy portfolio_project_links_admin_insert
  on public.portfolio_project_links for insert to authenticated
  with check ((select public.saer_is_admin()));

create policy portfolio_project_links_admin_update
  on public.portfolio_project_links for update to authenticated
  using ((select public.saer_is_admin()))
  with check ((select public.saer_is_admin()));

create policy portfolio_project_links_admin_delete
  on public.portfolio_project_links for delete to authenticated
  using ((select public.saer_is_admin()));

commit;
