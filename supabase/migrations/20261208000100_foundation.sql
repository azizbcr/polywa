-- Polywa · 0001 · Foundation: extensions, enums, locales, identity, helper functions
-- Requires Supabase (auth schema). For plain-Postgres CI see supabase/tests/00_auth_stub.sql.

create extension if not exists pgcrypto;
create extension if not exists unaccent;

-- ---------------------------------------------------------------- enums
create type public.app_role as enum ('user', 'editor', 'admin');
create type public.content_status as enum ('draft', 'in_review', 'published', 'archived');
create type public.org_role as enum ('owner', 'admin', 'member');
create type public.unit_system as enum ('si', 'imperial');

-- ---------------------------------------------------------------- locales
-- Adding a language = insert a row here + translation rows. No schema change.
create table public.locales (
  code        text primary key check (code ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  name        text not null,
  native_name text not null,
  is_active   boolean not null default true,
  sort_order  int not null default 0
);
insert into public.locales (code, name, native_name, sort_order) values
  ('en', 'English', 'English', 1),
  ('tr', 'Turkish', 'Türkçe', 2);

-- ---------------------------------------------------------------- utility
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------- user_profiles
create table public.user_profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text check (char_length(display_name) <= 80),
  locale        text not null default 'en' references public.locales (code),
  unit_system   public.unit_system not null default 'si',
  role          public.app_role not null default 'user',
  avatar_path   text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_user_profiles_updated before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- Role helpers. SECURITY DEFINER so policies can read roles without recursive RLS.
create or replace function public.current_app_role() returns public.app_role
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.user_profiles where id = auth.uid()), 'user'::public.app_role)
$$;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_app_role() in ('editor', 'admin')
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_app_role() = 'admin'
$$;

-- Only admins may change roles (service role bypasses via auth.uid() is null).
create or replace function public.guard_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'only admins can change roles' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger trg_user_profiles_role_guard before update on public.user_profiles
  for each row execute function public.guard_role_change();

-- Auto-create profile on sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
begin
  if not exists (select 1 from public.locales where code = v_locale) then
    v_locale := 'en';
  end if;
  insert into public.user_profiles (id, display_name, locale)
  values (new.id, left(new.raw_user_meta_data ->> 'display_name', 80), v_locale);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.user_profiles enable row level security;
create policy "profiles: read own or admin" on public.user_profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or admin" on public.user_profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

alter table public.locales enable row level security;
create policy "locales: public read" on public.locales for select using (true);
create policy "locales: admin write" on public.locales for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- organizations
create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,64}$'),
  created_by  uuid not null references auth.users (id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_organizations_updated before update on public.organizations
  for each row execute function public.set_updated_at();

create table public.organization_members (
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            public.org_role not null default 'member',
  created_at      timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index on public.organization_members (user_id);

create or replace function public.is_org_member(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organization_members
                 where organization_id = p_org and user_id = auth.uid())
$$;

create or replace function public.is_org_admin(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.organization_members
                 where organization_id = p_org and user_id = auth.uid() and role in ('owner', 'admin'))
$$;

-- Creator becomes owner.
create or replace function public.handle_new_org() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.organization_members (organization_id, user_id, role)
  values (new.id, new.created_by, 'owner');
  return new;
end $$;
create trigger on_org_created after insert on public.organizations
  for each row execute function public.handle_new_org();

alter table public.organizations enable row level security;
create policy "orgs: members read" on public.organizations
  for select using (public.is_org_member(id) or public.is_admin());
create policy "orgs: create as self" on public.organizations
  for insert with check (created_by = auth.uid());
create policy "orgs: org admins update" on public.organizations
  for update using (public.is_org_admin(id)) with check (public.is_org_admin(id));
create policy "orgs: owner/admin delete" on public.organizations
  for delete using (public.is_org_admin(id) or public.is_admin());

alter table public.organization_members enable row level security;
create policy "members: members read" on public.organization_members
  for select using (public.is_org_member(organization_id) or public.is_admin());
create policy "members: org admins manage" on public.organization_members
  for all using (public.is_org_admin(organization_id)) with check (public.is_org_admin(organization_id));

-- ---------------------------------------------------------------- audit log
create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid,
  table_name  text not null,
  row_id      text not null,
  action      text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  old_data    jsonb,
  new_data    jsonb,
  created_at  timestamptz not null default now()
);
create index on public.audit_log (table_name, row_id);

create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_log (actor_id, table_name, row_id, action, old_data, new_data)
  values (auth.uid(), tg_table_name,
          coalesce((case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end) ->> 'id', '?'),
          tg_op,
          case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

alter table public.audit_log enable row level security;
create policy "audit: admins read" on public.audit_log for select using (public.is_admin());
