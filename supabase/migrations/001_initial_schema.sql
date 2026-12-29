-- NGASEMAN AI MEDIA CENTER — initial schema
create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('admin', 'operator', 'leadership');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.social_platform as enum ('instagram', 'facebook', 'tiktok', 'youtube');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'ready', 'scheduled', 'publishing', 'published', 'partial_failed', 'failed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_kind as enum ('image', 'video', 'document');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.app_role not null default 'operator',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  platform public.social_platform not null,
  account_name text not null,
  external_account_id text not null,
  connected_by uuid references public.profiles(id) on delete set null,
  token_secret_ref text, -- reference to encrypted server-side secret storage; never store raw access tokens here
  token_expires_at timestamptz,
  scopes text[] not null default '{}',
  is_active boolean not null default true,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(platform, external_account_id)
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid references public.profiles(id) on delete set null,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  kind public.media_kind not null,
  file_size_bytes bigint not null check (file_size_bytes >= 0),
  width integer,
  height integer,
  duration_seconds numeric(10,2),
  alt_text text,
  classification text not null default 'internal_review',
  approved_for_publication boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.contents (
  id uuid primary key default gen_random_uuid(),
  created_by uuid references public.profiles(id) on delete set null,
  title text not null,
  source_description text,
  master_caption text,
  ai_metadata jsonb not null default '{}'::jsonb,
  status public.content_status not null default 'draft',
  media_asset_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.contents(id) on delete cascade,
  scheduled_at timestamptz,
  status public.content_status not null default 'draft',
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'scheduled' or scheduled_at is not null)
);

create table if not exists public.post_targets (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  social_account_id uuid not null references public.social_accounts(id) on delete restrict,
  platform public.social_platform not null,
  platform_caption text,
  platform_title text,
  privacy_level text,
  status public.content_status not null default 'ready',
  external_post_id text,
  published_url text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_attempt_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(post_id, social_account_id)
);

create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  requested_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  decision text not null default 'pending' check (decision in ('pending','approved','rejected')),
  note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  category text not null default 'system',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_schedule on public.posts(status, scheduled_at);
create index if not exists idx_post_targets_status on public.post_targets(status, last_attempt_at);
create index if not exists idx_contents_created on public.contents(created_at desc);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

do $$ declare t text; begin
  foreach t in array array['profiles','social_accounts','contents','posts','post_targets'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name',''), 'operator')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.current_role()
returns public.app_role language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid() and is_active = true
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles where id = auth.uid() and is_active = true)
$$;

alter table public.profiles enable row level security;
alter table public.social_accounts enable row level security;
alter table public.media_assets enable row level security;
alter table public.contents enable row level security;
alter table public.posts enable row level security;
alter table public.post_targets enable row level security;
alter table public.approvals enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

-- Profiles: staff can see colleagues; only admins can change roles/status.
drop policy if exists "staff read profiles" on public.profiles;
drop policy if exists "staff read profiles" on public.profiles;
create policy "staff read profiles" on public.profiles for select to authenticated using (public.is_staff());
drop policy if exists "users update own basic profile" on public.profiles;
drop policy if exists "users update own basic profile" on public.profiles;
create policy "users update own basic profile" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- Staff can read operational data. Mutations are restricted by role.
do $$ declare tbl text; begin
 foreach tbl in array array['social_accounts','media_assets','contents','posts','post_targets','approvals'] loop
  execute format('drop policy if exists "staff read %I" on public.%I', tbl, tbl);
  execute format('create policy "staff read %I" on public.%I for select to authenticated using (public.is_staff())', tbl, tbl);
 end loop;
end $$;

drop policy if exists "admin manage social accounts" on public.social_accounts;
create policy "admin manage social accounts" on public.social_accounts for all to authenticated
using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "staff manage media assets" on public.media_assets;
create policy "staff manage media assets" on public.media_assets for all to authenticated
using (public.current_role() in ('admin','operator')) with check (public.current_role() in ('admin','operator'));

drop policy if exists "operators manage contents" on public.contents;
create policy "operators manage contents" on public.contents for all to authenticated
using (public.current_role() in ('admin','operator')) with check (public.current_role() in ('admin','operator'));

drop policy if exists "operators manage posts" on public.posts;
create policy "operators manage posts" on public.posts for all to authenticated
using (public.current_role() in ('admin','operator')) with check (public.current_role() in ('admin','operator'));

drop policy if exists "operators manage post targets" on public.post_targets;
create policy "operators manage post targets" on public.post_targets for all to authenticated
using (public.current_role() in ('admin','operator')) with check (public.current_role() in ('admin','operator'));

drop policy if exists "staff request approval" on public.approvals;
create policy "staff request approval" on public.approvals for insert to authenticated
with check (requested_by = auth.uid() and public.current_role() in ('admin','operator'));
drop policy if exists "admin review approvals" on public.approvals;
create policy "admin review approvals" on public.approvals for update to authenticated
using (public.current_role() = 'admin') with check (public.current_role() = 'admin');

drop policy if exists "admin read audit logs" on public.audit_logs;
create policy "admin read audit logs" on public.audit_logs for select to authenticated using (public.current_role() = 'admin');
drop policy if exists "staff create audit logs" on public.audit_logs;
create policy "staff create audit logs" on public.audit_logs for insert to authenticated with check (actor_id = auth.uid());

drop policy if exists "users read own notifications" on public.notifications;
create policy "users read own notifications" on public.notifications for select to authenticated using (user_id = auth.uid() or public.current_role() = 'admin');
drop policy if exists "users update own notifications" on public.notifications;
create policy "users update own notifications" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Private bucket. Upload/read policies restrict access to authenticated staff.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media-assets', 'media-assets', false, 524288000,
  array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "staff read media bucket" on storage.objects;
drop policy if exists "staff read media bucket" on storage.objects;
create policy "staff read media bucket" on storage.objects for select to authenticated
using (bucket_id = 'media-assets' and public.is_staff());

drop policy if exists "operators upload media bucket" on storage.objects;
drop policy if exists "operators upload media bucket" on storage.objects;
create policy "operators upload media bucket" on storage.objects for insert to authenticated
with check (bucket_id = 'media-assets' and public.current_role() in ('admin','operator'));

drop policy if exists "operators update media bucket" on storage.objects;
drop policy if exists "operators update media bucket" on storage.objects;
create policy "operators update media bucket" on storage.objects for update to authenticated
using (bucket_id = 'media-assets' and public.current_role() in ('admin','operator'))
with check (bucket_id = 'media-assets' and public.current_role() in ('admin','operator'));

drop policy if exists "admins delete media bucket" on storage.objects;
drop policy if exists "admins delete media bucket" on storage.objects;
create policy "admins delete media bucket" on storage.objects for delete to authenticated
using (bucket_id = 'media-assets' and public.current_role() = 'admin');
