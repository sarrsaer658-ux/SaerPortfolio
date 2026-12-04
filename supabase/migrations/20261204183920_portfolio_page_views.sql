
create table public.portfolio_page_views (
  id uuid primary key default gen_random_uuid(),
  page_path text not null,
  created_at timestamptz not null default now(),
  constraint portfolio_page_views_path_check check (
    char_length(page_path) between 1 and 500
    and left(page_path, 1) = '/'
    and page_path !~ '^/(admin|api)(/|$)'
    and page_path <> '/maintenance'
  )
);

create index portfolio_page_views_created_at_idx
  on public.portfolio_page_views (created_at desc);

alter table public.portfolio_page_views enable row level security;

revoke all on public.portfolio_page_views from public, anon, authenticated;
grant insert on public.portfolio_page_views to anon;
grant select on public.portfolio_page_views to authenticated;

create policy portfolio_page_views_insert_anon
  on public.portfolio_page_views for insert to anon
  with check (true);

create policy portfolio_page_views_select_admin
  on public.portfolio_page_views for select to authenticated
  using ((select public.saer_is_admin()));
