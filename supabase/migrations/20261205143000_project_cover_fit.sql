alter table public.portfolio_projects
  add column if not exists cover_fit text not null default 'cover'
  check (cover_fit in ('cover', 'contain'));

update public.portfolio_projects
set cover_fit = 'contain'
where slug in ('dakar-2026', 'toktok', 'digijef-agency', 'ndaje');
