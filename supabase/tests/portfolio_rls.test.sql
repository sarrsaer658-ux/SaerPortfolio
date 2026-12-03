begin;
select plan(15);

insert into public.portfolio_projects (slug, title, is_published)
values
  ('rls-public-fixture', 'Published fixture', true),
  ('rls-draft-fixture', 'Draft fixture', false);

select ok((select relrowsecurity from pg_class where oid = 'public.saer_admin_users'::regclass), 'admin allowlist has RLS enabled');
select ok((select relrowsecurity from pg_class where oid = 'public.portfolio_projects'::regclass), 'projects have RLS enabled');
select ok((select relrowsecurity from pg_class where oid = 'public.portfolio_services'::regclass), 'services have RLS enabled');
select ok((select relrowsecurity from pg_class where oid = 'public.portfolio_profile'::regclass), 'profile has RLS enabled');
select ok((select relrowsecurity from pg_class where oid = 'public.portfolio_media'::regclass), 'media metadata has RLS enabled');

set local role anon;
select is((select count(*)::integer from public.portfolio_projects where slug = 'rls-public-fixture'), 1, 'anonymous visitors can read published projects');
select is((select count(*)::integer from public.portfolio_projects where slug = 'rls-draft-fixture'), 0, 'anonymous visitors cannot read drafts');
select throws_ok(
  $$insert into public.portfolio_projects (slug, title) values ('rls-anon-insert', 'Denied')$$,
  '42501', null, 'anonymous visitors cannot insert projects'
);
select throws_ok(
  $$update public.portfolio_projects set title = 'Denied' where slug = 'rls-public-fixture'$$,
  '42501', null, 'anonymous visitors cannot update projects'
);
select throws_ok(
  $$delete from public.portfolio_projects where slug = 'rls-public-fixture'$$,
  '42501', null, 'anonymous visitors cannot delete projects'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select is((select count(*)::integer from public.portfolio_projects where slug = 'rls-public-fixture'), 1, 'signed-in non-admin visitors can read published projects');
select is((select count(*)::integer from public.portfolio_projects where slug = 'rls-draft-fixture'), 0, 'signed-in non-admin visitors cannot read drafts');
select throws_ok(
  $$insert into public.portfolio_projects (slug, title) values ('rls-user-insert', 'Denied')$$,
  '42501', null, 'signed-in non-admin visitors cannot insert projects'
);
update public.portfolio_projects set title = 'Denied' where slug = 'rls-public-fixture';
reset role;
select is((select title from public.portfolio_projects where slug = 'rls-public-fixture'), 'Published fixture', 'signed-in non-admin visitors cannot update projects');
set local role authenticated;
delete from public.portfolio_projects where slug = 'rls-public-fixture';
reset role;
select is((select count(*)::integer from public.portfolio_projects where slug = 'rls-public-fixture'), 1, 'signed-in non-admin visitors cannot delete projects');

select * from finish();
rollback;
