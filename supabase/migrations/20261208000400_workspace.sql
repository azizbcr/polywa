-- Polywa · 0004 · User workspace: favorites, history, calculations, formulations, notes, documents, test reports
-- Rule: users can never read or write another user's private content.
--       Org-scoped rows (organization_id set) are readable by org members, writable by owner and org admins.

create table public.user_favorites (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entity_type  public.content_entity not null,
  entity_id    uuid not null,
  created_at   timestamptz not null default now(),
  primary key (user_id, entity_type, entity_id)
);

create table public.user_history (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entity_type  public.content_entity not null,
  entity_id    uuid not null,
  viewed_at    timestamptz not null default now()
);
create index on public.user_history (user_id, viewed_at desc);

create table public.user_calculations (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  calculator_key  text not null check (calculator_key ~ '^[a-z0-9-]+$'),
  calc_version    int not null default 1,          -- engine version that produced the result
  title           text check (char_length(title) <= 120),
  inputs          jsonb not null,
  result          jsonb not null,
  created_at      timestamptz not null default now()
);
create index on public.user_calculations (owner_id, created_at desc);

create table public.user_formulations (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  organization_id  uuid references public.organizations (id) on delete cascade,
  name             text not null check (char_length(name) between 1 and 120),
  description      text,
  batch_size_kg    numeric check (batch_size_kg > 0),
  current_version  int not null default 1,
  duplicated_from  uuid references public.user_formulations (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on public.user_formulations (owner_id);
create index on public.user_formulations (organization_id) where organization_id is not null;
create trigger trg_form_updated before update on public.user_formulations for each row execute function public.set_updated_at();

-- Fractions are always stored as % of total mixture (basis conversion happens in the calculator engine).
create table public.formulation_components (
  id              uuid primary key default gen_random_uuid(),
  formulation_id  uuid not null references public.user_formulations (id) on delete cascade,
  sort_order      int not null default 0,
  label           text not null check (char_length(label) between 1 and 120),
  polymer_id      uuid references public.polymers (id) on delete set null,
  grade_id        uuid references public.polymer_grades (id) on delete set null,
  additive_id     uuid references public.additives (id) on delete set null,
  percent_of_total numeric not null check (percent_of_total > 0 and percent_of_total <= 100)
);
create index on public.formulation_components (formulation_id);

create table public.formulation_versions (
  id              uuid primary key default gen_random_uuid(),
  formulation_id  uuid not null references public.user_formulations (id) on delete cascade,
  version         int not null,
  snapshot        jsonb not null,      -- {name, batch_size_kg, components:[...]}
  note            text,
  created_by      uuid not null default auth.uid() references auth.users (id),
  created_at      timestamptz not null default now(),
  unique (formulation_id, version)
);

create table public.user_notes (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title        text not null default '' check (char_length(title) <= 200),
  body_md      text not null default '',
  entity_type  public.content_entity,
  entity_id    uuid,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger trg_notes_updated before update on public.user_notes for each row execute function public.set_updated_at();

create table public.uploaded_documents (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  organization_id  uuid references public.organizations (id) on delete cascade,
  storage_path     text not null unique,   -- user-documents/<owner_id>/<uuid>.<ext>
  file_name        text not null,
  mime_type        text not null check (mime_type in ('application/pdf', 'image/png', 'image/jpeg', 'text/csv')),
  size_bytes       bigint not null check (size_bytes > 0 and size_bytes <= 20971520),
  doc_type         text not null default 'other' check (doc_type in ('tds', 'sds', 'test_report', 'dsc', 'tga', 'ftir', 'paper', 'other')),
  processing_status text not null default 'pending' check (processing_status in ('pending', 'processing', 'ready', 'failed')),
  created_at       timestamptz not null default now(),
  check (split_part(storage_path, '/', 1) = owner_id::text)
);

-- Phase 4 ready: measured test results (QC trends).
create table public.user_test_reports (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  organization_id    uuid references public.organizations (id) on delete cascade,
  formulation_id     uuid references public.user_formulations (id) on delete set null,
  testing_method_id  uuid references public.testing_methods (id) on delete set null,
  batch_ref          text,
  tested_at          timestamptz not null default now(),
  measurements       jsonb not null,   -- [{property_key, value, unit, conditions}]
  document_id        uuid references public.uploaded_documents (id) on delete set null,
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------- RLS
do $$
declare r record;
begin
  for r in select * from (values ('user_favorites', 'user_id'), ('user_history', 'user_id'),
                                 ('user_calculations', 'owner_id'), ('user_notes', 'owner_id')) as v(tbl, col) loop
    execute format('alter table public.%I enable row level security', r.tbl);
    execute format('create policy "%s: owner all" on public.%I for all to authenticated using (%I = auth.uid()) with check (%I = auth.uid())', r.tbl, r.tbl, r.col, r.col);
  end loop;
end $$;

-- owner-or-org tables
do $$
declare t text;
begin
  foreach t in array array['user_formulations', 'uploaded_documents', 'user_test_reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%s: read" on public.%I for select to authenticated using (owner_id = auth.uid() or (organization_id is not null and public.is_org_member(organization_id)))', t, t);
    execute format('create policy "%s: insert" on public.%I for insert to authenticated with check (owner_id = auth.uid() and (organization_id is null or public.is_org_member(organization_id)))', t, t);
    execute format('create policy "%s: update" on public.%I for update to authenticated using (owner_id = auth.uid() or (organization_id is not null and public.is_org_admin(organization_id))) with check (owner_id = auth.uid() or (organization_id is not null and public.is_org_admin(organization_id)))', t, t);
    execute format('create policy "%s: delete" on public.%I for delete to authenticated using (owner_id = auth.uid() or (organization_id is not null and public.is_org_admin(organization_id)))', t, t);
  end loop;
end $$;

create or replace function public.can_read_formulation(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_formulations f where f.id = p_id
                 and (f.owner_id = auth.uid() or (f.organization_id is not null and public.is_org_member(f.organization_id))))
$$;
create or replace function public.can_write_formulation(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_formulations f where f.id = p_id
                 and (f.owner_id = auth.uid() or (f.organization_id is not null and public.is_org_admin(f.organization_id))))
$$;

alter table public.formulation_components enable row level security;
create policy "fc: read" on public.formulation_components for select to authenticated using (public.can_read_formulation(formulation_id));
create policy "fc: write" on public.formulation_components for all to authenticated using (public.can_write_formulation(formulation_id)) with check (public.can_write_formulation(formulation_id));

alter table public.formulation_versions enable row level security;
create policy "fv: read" on public.formulation_versions for select to authenticated using (public.can_read_formulation(formulation_id));
create policy "fv: insert" on public.formulation_versions for insert to authenticated with check (public.can_write_formulation(formulation_id) and created_by = auth.uid());

-- ---------------------------------------------------------------- RPC: save formulation atomically with a version snapshot
-- p jsonb: {id?, name, description?, batch_size_kg?, organization_id?, note?, components:[{label, percent_of_total, polymer_id?, grade_id?, additive_id?}]}
create or replace function public.save_formulation(p jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_id uuid := nullif(p ->> 'id', '')::uuid;
  v_sum numeric;
  v_version int;
  v_comp jsonb;
  v_i int := 0;
begin
  if jsonb_typeof(p -> 'components') <> 'array' or jsonb_array_length(p -> 'components') = 0 then
    raise exception 'components_required' using errcode = '22023';
  end if;
  select sum((c ->> 'percent_of_total')::numeric) into v_sum from jsonb_array_elements(p -> 'components') c;
  if abs(v_sum - 100) > 0.001 then
    raise exception 'components_must_sum_to_100 (got %)', v_sum using errcode = '22023';
  end if;

  if v_id is null then
    insert into public.user_formulations (name, description, batch_size_kg, organization_id)
    values (p ->> 'name', p ->> 'description', (p ->> 'batch_size_kg')::numeric, nullif(p ->> 'organization_id', '')::uuid)
    returning id, current_version into v_id, v_version;
  else
    update public.user_formulations
       set name = p ->> 'name', description = p ->> 'description',
           batch_size_kg = (p ->> 'batch_size_kg')::numeric, current_version = current_version + 1
     where id = v_id
    returning current_version into v_version;
    if not found then
      raise exception 'formulation_not_found_or_forbidden' using errcode = '42501';
    end if;
    delete from public.formulation_components where formulation_id = v_id;
  end if;

  for v_comp in select * from jsonb_array_elements(p -> 'components') loop
    insert into public.formulation_components (formulation_id, sort_order, label, polymer_id, grade_id, additive_id, percent_of_total)
    values (v_id, v_i, v_comp ->> 'label', nullif(v_comp ->> 'polymer_id', '')::uuid, nullif(v_comp ->> 'grade_id', '')::uuid,
            nullif(v_comp ->> 'additive_id', '')::uuid, (v_comp ->> 'percent_of_total')::numeric);
    v_i := v_i + 1;
  end loop;

  insert into public.formulation_versions (formulation_id, version, snapshot, note)
  values (v_id, v_version,
          jsonb_build_object('name', p ->> 'name', 'batch_size_kg', p -> 'batch_size_kg', 'components', p -> 'components'),
          p ->> 'note');
  return v_id;
end $$;
