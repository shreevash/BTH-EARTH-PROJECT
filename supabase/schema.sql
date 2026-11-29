-- BTH Creator Portal: run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','reviewer'))
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  submission_code text not null unique default ('BTH-' || upper(substr(encode(gen_random_bytes(6),'hex'),1,10))),
  user_id uuid not null references auth.users(id) on delete cascade,
  creator_alias text not null check (char_length(creator_alias) between 2 and 40),
  title text not null check (char_length(title) between 3 and 100),
  category text not null check (category in ('Environment Art','Characters & Clothing','3D Models','Animation','Audio','Writing & Lore','Programming','Other')),
  description text not null check (char_length(description) between 20 and 1500),
  file_path text not null,
  file_name text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 52428800),
  status text not null default 'Received' check (status in ('Received','Under Review','Needs Changes','Accepted','Rejected')),
  reviewer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists submissions_user_created_idx on public.submissions(user_id, created_at desc);
create index if not exists submissions_status_created_idx on public.submissions(status, created_at desc);

-- Keep the reviewer gate outside Supabase's exposed public API schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- Only the single verified BTH owner email may act as admin.
create or replace function private.is_bth_reviewer()
returns boolean
language sql stable
security definer
set search_path = public, auth
as $
  select exists (
    select 1 from auth.users u
    join public.user_roles r on r.user_id = u.id
    where u.id = auth.uid()
      and lower(u.email) = 'mydreamteams2016@gmail.com'
      and r.role = 'admin'
  );
$;
revoke all on function private.is_bth_reviewer() from public, anon;
grant execute on function private.is_bth_reviewer() to authenticated;

alter table public.user_roles enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "Users can read own role" on public.user_roles;
create policy "Users can read own role" on public.user_roles for select to authenticated using (user_id = auth.uid());

drop policy if exists "Creators read own submissions" on public.submissions;
create policy "Creators read own submissions" on public.submissions for select to authenticated using (user_id = auth.uid() or private.is_bth_reviewer());

drop policy if exists "Creators submit own work" on public.submissions;
create policy "Creators submit own work" on public.submissions for insert to authenticated with check (user_id = auth.uid() and status = 'Received' and reviewer_note is null);

drop policy if exists "Reviewers update submissions" on public.submissions;
create policy "Reviewers update submissions" on public.submissions for update to authenticated using (public.is_bth_reviewer()) with check (public.is_bth_reviewer());
-- Limit reviewer writes to review fields only; creators cannot update submissions.
revoke update on public.submissions from authenticated;
grant update (status, reviewer_note, updated_at) on public.submissions to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bth-submissions','bth-submissions',false,52428800,
array['image/png','image/jpeg','image/webp','application/pdf','model/gltf-binary','model/gltf+json','application/zip','application/x-zip-compressed','audio/mpeg','audio/wav','video/mp4'])
on conflict (id) do update set public=false, file_size_limit=52428800;

drop policy if exists "Creators upload own submission files" on storage.objects;
create policy "Creators upload own submission files" on storage.objects for insert to authenticated
with check (bucket_id = 'bth-submissions' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Creators read own files and reviewers read all" on storage.objects;
create policy "Creators read own files and reviewers read all" on storage.objects for select to authenticated
using (bucket_id = 'bth-submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_bth_reviewer()));

drop policy if exists "Creators delete own files" on storage.objects;
create policy "Creators delete own files" on storage.objects for delete to authenticated
using (bucket_id = 'bth-submissions' and (storage.foldername(name))[1] = auth.uid()::text);

-- The live BTH project additionally assigns admin only to the verified
-- mydreamteams2016@gmail.com account. Never grant roles to contributor accounts.
-- Keep the Supabase service_role key private; only the publishable/anon key belongs in the website.
