# SAËR Admin setup

The migration in `migrations/` is additive: it creates portfolio content tables,
an administrator allowlist, RLS policies, and a dedicated public media bucket.
It does not drop or replace existing tables, policies, or files.

## 1. Apply the migration

Review and run `migrations/20260701000000_admin_portfolio.sql` in the Supabase
SQL Editor for the existing project. It seeds the portfolio's current projects,
services, profile, and about content only when those records do not already
exist.

The connected project already contains the learning-resource and certification
tables, their admin/public RLS policies, and the professional-status and
maintenance fields on the profile. To enable secure PDF and image uploads from
the new Admin screens, review and run
`migrations/20261203000000_learning_media_bucket.sql`. It adds one private
bucket and bucket-scoped policies without changing the existing content tables,
rows, policies, or file buckets. The new Admin sections show a setup notice if
the bucket migration has not been installed yet.

## 2. Create the first administrator

In Supabase Authentication, invite the intended administrator and have them
accept the invitation. Then, in the SQL Editor, add that account to the
allowlist, replacing the email with the invited account's address:

```sql
insert into public.saer_admin_users (user_id)
select id
from auth.users
where lower(email) = lower('admin@example.com')
on conflict (user_id) do nothing;
```

Only allowlisted accounts can use the dashboard or write to the portfolio
tables and media bucket. Public sign-up is not implemented; disable public
sign-ups in the Supabase Auth provider settings as an additional safeguard.

## 3. Configure the local application

Copy `.env.example` to `.env.local` and set the Supabase project URL and
publishable key from the Supabase project dashboard. Do not put a service-role
key in the browser or commit credentials.

## 4. Run database policy tests

With the Supabase CLI and a local Supabase test database available, run
`supabase test db` to execute `tests/portfolio_rls.test.sql`.

## Media safety

Uploads are limited to JPEG, PNG, WebP, AVIF, PDF, and MP4 files up to 50 MB.
Each upload receives a new unique object path. The admin interface checks
whether a media object is referenced before permitting deletion.
