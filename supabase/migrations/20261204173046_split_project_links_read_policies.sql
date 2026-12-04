begin;

drop policy portfolio_project_links_read_published
  on public.portfolio_project_links;

create policy portfolio_project_links_read_published_anon
  on public.portfolio_project_links for select to anon
  using (
    exists (
      select 1
      from public.portfolio_projects as project
      where project.id = portfolio_project_links.project_id
        and project.is_published
    )
  );

create policy portfolio_project_links_read_published_authenticated
  on public.portfolio_project_links for select to authenticated
  using (
    exists (
      select 1
      from public.portfolio_projects as project
      where project.id = portfolio_project_links.project_id
        and (project.is_published or (select public.saer_is_admin()))
    )
  );

commit;
