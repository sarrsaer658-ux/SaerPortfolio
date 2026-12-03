begin;

-- course_resources, portfolio_certifications, portfolio_media, the admin
-- policies, and the site status fields already exist in this Supabase project.
-- This migration adds only an isolated private bucket for course and credential
-- uploads, then exposes each object only when an existing public record points
-- to it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'saer-learning-files',
  'saer-learning-files',
  false,
  52428800,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "saer_learning_files_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'saer-learning-files' and (select public.saer_is_admin()));

create policy "saer_learning_files_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'saer-learning-files' and (select public.saer_is_admin()))
  with check (bucket_id = 'saer-learning-files' and (select public.saer_is_admin()));

create policy "saer_learning_files_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'saer-learning-files' and (select public.saer_is_admin()));

create policy "saer_learning_files_read_published"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'saer-learning-files'
    and (
      (select public.saer_is_admin())
      or exists (
        select 1
        from public.portfolio_media m
        join public.course_resources r on r.resource_media_id = m.id
        where m.bucket_id = 'saer-learning-files'
          and m.path = storage.objects.name
          and r.is_published
      )
      or exists (
        select 1
        from public.portfolio_media m
        join public.portfolio_certifications c on c.certificate_media_id = m.id
        where m.bucket_id = 'saer-learning-files'
          and m.path = storage.objects.name
          and c.publication_status = 'published'
          and c.is_visible
          and c.archived_at is null
      )
    )
  );

commit;
