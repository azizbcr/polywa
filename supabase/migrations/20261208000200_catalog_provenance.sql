-- Polywa · 0002 · Catalog + provenance: sources, standards, polymers, grades, properties, additives
--
-- Accuracy rules enforced in the database:
--   * A property value is scoped to EITHER a generic polymer OR a manufacturer grade (never ambiguous).
--   * A value can only be 'verified' if it has a source.
--   * A verified value can only reference a verified standard.
--   * Demo rows are flagged with is_demo = true and must never be published in production
--     (see public.assert_no_demo_published() used by the release checklist).

create type public.source_type as enum (
  'manufacturer_tds',   -- 1. original manufacturer technical data sheet
  'peer_reviewed',      -- 2. peer-reviewed paper
  'standard',           -- 3. ASTM / ISO / EN / DIN / TS standard
  'book',               -- 4. reputable technical book
  'industry_document',  -- 5. reliable industrial documentation
  'other'
);
create type public.standards_body as enum ('ASTM', 'ISO', 'IEC', 'EN', 'DIN', 'TS', 'UL', 'JIS', 'other');
create type public.verification_status as enum ('unverified', 'in_review', 'verified', 'disputed', 'deprecated');
create type public.structure_class as enum ('thermoplastic', 'thermoset', 'elastomer', 'thermoplastic_elastomer');
create type public.morphology as enum ('amorphous', 'semi_crystalline', 'variable', 'not_applicable');
create type public.property_group as enum ('physical', 'mechanical', 'thermal', 'electrical', 'optical', 'chemical', 'weathering', 'processing', 'flammability', 'other');
create type public.value_kind as enum ('numeric', 'text', 'rating');
create type public.additive_class as enum (
  'reinforcement', 'filler', 'impact_modifier', 'compatibilizer', 'antioxidant', 'uv_stabilizer',
  'flame_retardant', 'lubricant', 'plasticizer', 'processing_aid', 'colorant', 'masterbatch', 'other');
create type public.loading_basis as enum ('percent_of_total', 'phr');

-- ---------------------------------------------------------------- sources
create table public.sources (
  id                 uuid primary key default gen_random_uuid(),
  source_type        public.source_type not null,
  title              text not null,
  authors            text,
  publisher          text,             -- journal / publisher / manufacturer
  publication_year   int check (publication_year between 1800 and 2100),
  document_revision  text,             -- e.g. TDS revision/date as printed on the document
  doi                text check (doi is null or doi ~ '^10\.\d{4,9}/\S+$'),
  isbn               text,
  url                text check (url is null or url ~ '^https?://'),
  accessed_at        date,
  notes              text,
  status             public.content_status not null default 'draft',
  is_demo            boolean not null default false,
  created_by         uuid references auth.users (id),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger trg_sources_updated before update on public.sources for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- standards
-- Only identifiers + own-words summaries; never reproduced standard text.
create table public.standards (
  id               uuid primary key default gen_random_uuid(),
  body             public.standards_body not null,
  designation      text not null,        -- e.g. the identifier exactly as issued by the body
  title            text not null,
  revision_note    text,                 -- year/revision as verified by an editor
  url              text check (url is null or url ~ '^https?://'),
  is_verified      boolean not null default false,
  verified_by      uuid references auth.users (id),
  verified_at      timestamptz,
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (body, designation),
  check (not is_verified or (verified_by is not null and verified_at is not null))
);
create trigger trg_standards_updated before update on public.standards for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- categories
create table public.polymer_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  parent_id   uuid references public.polymer_categories (id) on delete restrict,
  sort_order  int not null default 0,
  status      public.content_status not null default 'draft',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_pcat_updated before update on public.polymer_categories for each row execute function public.set_updated_at();

create table public.polymer_category_translations (
  category_id  uuid not null references public.polymer_categories (id) on delete cascade,
  locale       text not null references public.locales (code),
  name         text not null,
  description  text,
  primary key (category_id, locale)
);

-- ---------------------------------------------------------------- polymers (generic)
create table public.polymers (
  id                    uuid primary key default gen_random_uuid(),
  slug                  text not null unique check (slug ~ '^[a-z0-9-]+$'),
  abbreviation          text not null,
  category_id           uuid not null references public.polymer_categories (id),
  polymer_family        text,                         -- e.g. 'polyolefin', 'polyamide'
  structure_class       public.structure_class not null,
  morphology            public.morphology not null,
  repeat_unit_formula   text,                         -- e.g. '(C3H6)n' — editor-entered, sourced
  repeat_unit_smiles    text,
  structure_image_path  text,                         -- storage: public-media/structures/...
  status                public.content_status not null default 'draft',
  is_demo               boolean not null default false,
  created_by            uuid references auth.users (id),
  published_at          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index on public.polymers (category_id);
create index on public.polymers (lower(abbreviation));
create trigger trg_polymers_updated before update on public.polymers for each row execute function public.set_updated_at();

create table public.polymer_translations (
  polymer_id            uuid not null references public.polymers (id) on delete cascade,
  locale                text not null references public.locales (code),
  name                  text not null,
  summary               text,
  chemical_structure    text,        -- prose description of the structure
  processing_notes      text,
  applications          text[] not null default '{}',
  advantages            text[] not null default '{}',
  disadvantages         text[] not null default '{}',
  chemical_resistance   text,
  uv_resistance         text,
  recycling_notes       text,
  updated_at            timestamptz not null default now(),
  primary key (polymer_id, locale)
);

-- ---------------------------------------------------------------- grades (manufacturer-specific)
create table public.polymer_grades (
  id              uuid primary key default gen_random_uuid(),
  polymer_id      uuid not null references public.polymers (id) on delete restrict,
  manufacturer    text not null,
  trade_name      text,
  grade_code      text not null,
  description     text,
  filler_summary  text,                          -- e.g. '30 % glass fiber' as stated on TDS
  tds_source_id   uuid references public.sources (id),
  status          public.content_status not null default 'draft',
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (manufacturer, grade_code)
);
create index on public.polymer_grades (polymer_id);
create trigger trg_grades_updated before update on public.polymer_grades for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- property definitions
create table public.property_definitions (
  id           uuid primary key default gen_random_uuid(),
  key          text not null unique check (key ~ '^[a-z0-9_]+$'),
  property_group public.property_group not null,
  value_kind   public.value_kind not null default 'numeric',
  si_unit      text,                  -- canonical display unit, e.g. 'g/cm³', 'MPa', '°C'
  sort_order   int not null default 0,
  is_comparable boolean not null default true   -- false for properties whose values depend heavily on conditions
);

create table public.property_definition_translations (
  property_id  uuid not null references public.property_definitions (id) on delete cascade,
  locale       text not null references public.locales (code),
  name         text not null,
  description  text,
  primary key (property_id, locale)
);

-- ---------------------------------------------------------------- property values with provenance
create table public.polymer_properties (
  id                     uuid primary key default gen_random_uuid(),
  polymer_id             uuid not null references public.polymers (id) on delete cascade,
  grade_id               uuid references public.polymer_grades (id) on delete cascade,
  is_generic             boolean generated always as (grade_id is null) stored,
  property_id            uuid not null references public.property_definitions (id),
  value_min              numeric,
  value_max              numeric,
  value_typical          numeric,
  value_text             text,
  unit                   text,
  test_standard_id       uuid references public.standards (id),
  test_method_note       text,
  test_temperature_c     numeric,
  test_conditions        text,
  specimen_conditioning  text,       -- e.g. 'dry as molded', 'conditioned 50 % RH'
  source_id              uuid references public.sources (id),
  source_locator         text,       -- page / table / figure
  revision               int not null default 1,
  verification_status    public.verification_status not null default 'unverified',
  verified_by            uuid references auth.users (id),
  verified_at            timestamptz,
  is_demo                boolean not null default false,
  created_by             uuid references auth.users (id),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  constraint pp_has_value check (value_min is not null or value_max is not null or value_typical is not null or value_text is not null),
  constraint pp_range check (value_min is null or value_max is null or value_min <= value_max),
  constraint pp_numeric_unit check ((value_min is null and value_max is null and value_typical is null) or unit is not null),
  constraint pp_verified_needs_source check (verification_status <> 'verified' or (source_id is not null and verified_by is not null and verified_at is not null))
);
create index on public.polymer_properties (polymer_id, property_id);
create index on public.polymer_properties (grade_id) where grade_id is not null;

-- Grade must belong to the same polymer; verified values may only cite verified standards; bump revision.
create or replace function public.validate_polymer_property() returns trigger
language plpgsql as $$
begin
  if new.grade_id is not null and not exists (
       select 1 from public.polymer_grades g where g.id = new.grade_id and g.polymer_id = new.polymer_id) then
    raise exception 'grade % does not belong to polymer %', new.grade_id, new.polymer_id using errcode = '23514';
  end if;
  if new.verification_status = 'verified' and new.test_standard_id is not null and not exists (
       select 1 from public.standards s where s.id = new.test_standard_id and s.is_verified) then
    raise exception 'verified values may only reference verified standards' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and (new.value_min, new.value_max, new.value_typical, new.value_text, new.unit, new.source_id, new.test_standard_id, new.test_conditions)
       is distinct from (old.value_min, old.value_max, old.value_typical, old.value_text, old.unit, old.source_id, old.test_standard_id, old.test_conditions) then
    new.revision := old.revision + 1;
    if new.verification_status = 'verified' and old.verification_status = 'verified'
       and new.verified_at is not distinct from old.verified_at then
      -- content changed without re-verification → drop back to review
      new.verification_status := 'in_review';
      new.verified_by := null;
      new.verified_at := null;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger trg_pp_validate before insert or update on public.polymer_properties
  for each row execute function public.validate_polymer_property();
create trigger trg_pp_audit after insert or update or delete on public.polymer_properties
  for each row execute function public.audit_row();

-- ---------------------------------------------------------------- additives
create table public.additives (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  additive_class  public.additive_class not null,
  status          public.content_status not null default 'draft',
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger trg_additives_updated before update on public.additives for each row execute function public.set_updated_at();

create table public.additive_translations (
  additive_id  uuid not null references public.additives (id) on delete cascade,
  locale       text not null references public.locales (code),
  name         text not null,
  summary      text,
  -- Effects must be written conditionally (formulation, grade, dispersion, processing).
  effects_md   text,
  updated_at   timestamptz not null default now(),
  primary key (additive_id, locale)
);

create table public.polymer_additives (
  polymer_id       uuid not null references public.polymers (id) on delete cascade,
  additive_id      uuid not null references public.additives (id) on delete cascade,
  loading_min      numeric check (loading_min >= 0),
  loading_max      numeric check (loading_max >= 0),
  loading_basis    public.loading_basis,
  notes            text,
  source_id        uuid references public.sources (id),
  primary key (polymer_id, additive_id),
  check (loading_min is null or loading_max is null or loading_min <= loading_max),
  check ((loading_min is null and loading_max is null) or loading_basis is not null)
);

-- ---------------------------------------------------------------- RLS
-- Editorial tables: public reads published rows; editors/admins do everything.
do $$
declare t text;
begin
  foreach t in array array['sources', 'polymer_categories', 'polymers', 'polymer_grades', 'additives'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%s: read published" on public.%I for select using (status = ''published'' or public.is_editor())', t, t);
    execute format('create policy "%s: editors write" on public.%I for all using (public.is_editor()) with check (public.is_editor())', t, t);
  end loop;
end $$;

alter table public.standards enable row level security;
create policy "standards: read verified" on public.standards for select using (is_verified or public.is_editor());
create policy "standards: editors write" on public.standards for all using (public.is_editor()) with check (public.is_editor());

alter table public.property_definitions enable row level security;
create policy "propdefs: public read" on public.property_definitions for select using (true);
create policy "propdefs: admins write" on public.property_definitions for all using (public.is_admin()) with check (public.is_admin());
alter table public.property_definition_translations enable row level security;
create policy "propdef_tr: public read" on public.property_definition_translations for select using (true);
create policy "propdef_tr: admins write" on public.property_definition_translations for all using (public.is_admin()) with check (public.is_admin());

-- Translation tables inherit visibility from parent.
alter table public.polymer_category_translations enable row level security;
create policy "pcat_tr: read" on public.polymer_category_translations for select using (
  public.is_editor() or exists (select 1 from public.polymer_categories p where p.id = category_id and p.status = 'published'));
create policy "pcat_tr: editors write" on public.polymer_category_translations for all using (public.is_editor()) with check (public.is_editor());

alter table public.polymer_translations enable row level security;
create policy "poly_tr: read" on public.polymer_translations for select using (
  public.is_editor() or exists (select 1 from public.polymers p where p.id = polymer_id and p.status = 'published'));
create policy "poly_tr: editors write" on public.polymer_translations for all using (public.is_editor()) with check (public.is_editor());

alter table public.additive_translations enable row level security;
create policy "add_tr: read" on public.additive_translations for select using (
  public.is_editor() or exists (select 1 from public.additives a where a.id = additive_id and a.status = 'published'));
create policy "add_tr: editors write" on public.additive_translations for all using (public.is_editor()) with check (public.is_editor());

-- Property values: public sees values of published polymers (and published grades), excluding deprecated.
alter table public.polymer_properties enable row level security;
create policy "pp: read" on public.polymer_properties for select using (
  public.is_editor() or (
    verification_status <> 'deprecated'
    and exists (select 1 from public.polymers p where p.id = polymer_id and p.status = 'published')
    and (grade_id is null or exists (select 1 from public.polymer_grades g where g.id = grade_id and g.status = 'published'))));
create policy "pp: editors write" on public.polymer_properties for all using (public.is_editor()) with check (public.is_editor());

alter table public.polymer_additives enable row level security;
create policy "padd: read" on public.polymer_additives for select using (
  public.is_editor() or exists (select 1 from public.polymers p where p.id = polymer_id and p.status = 'published'));
create policy "padd: editors write" on public.polymer_additives for all using (public.is_editor()) with check (public.is_editor());
