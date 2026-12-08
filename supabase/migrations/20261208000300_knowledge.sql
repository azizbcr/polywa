-- Polywa · 0003 · Knowledge: processes, defects, testing methods, articles, dictionary, references, reports

create type public.content_entity as enum (
  'polymer', 'polymer_grade', 'polymer_property', 'additive', 'process', 'process_defect',
  'testing_method', 'article', 'dictionary_term', 'standard', 'source');

-- ---------------------------------------------------------------- manufacturing processes
create table public.manufacturing_processes (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  sort_order  int not null default 0,
  status      public.content_status not null default 'draft',
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_proc_updated before update on public.manufacturing_processes for each row execute function public.set_updated_at();

-- Sections are Markdown so editors can structure content without schema changes.
create table public.manufacturing_process_translations (
  process_id                 uuid not null references public.manufacturing_processes (id) on delete cascade,
  locale                     text not null references public.locales (code),
  name                       text not null,
  definition                 text,
  principles_md              text,
  equipment_md               text,
  machine_components_md      text,
  parameters_md              text,
  material_compatibility_md  text,
  temperature_md             text,
  pressure_md                text,
  advantages                 text[] not null default '{}',
  disadvantages              text[] not null default '{}',
  applications               text[] not null default '{}',
  case_studies_md            text,
  updated_at                 timestamptz not null default now(),
  primary key (process_id, locale)
);

create table public.process_defects (
  id          uuid primary key default gen_random_uuid(),
  process_id  uuid not null references public.manufacturing_processes (id) on delete cascade,
  slug        text not null check (slug ~ '^[a-z0-9-]+$'),
  sort_order  int not null default 0,
  unique (process_id, slug)
);
create table public.process_defect_translations (
  defect_id        uuid not null references public.process_defects (id) on delete cascade,
  locale           text not null references public.locales (code),
  name             text not null,
  description      text,
  root_causes      text[] not null default '{}',
  troubleshooting  text[] not null default '{}',
  primary key (defect_id, locale)
);

-- ---------------------------------------------------------------- testing methods
create table public.testing_methods (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category    text not null check (category in ('rheological', 'physical', 'mechanical', 'hardness', 'thermal', 'spectroscopic', 'microscopy', 'compositional', 'optical')),
  sort_order  int not null default 0,
  status      public.content_status not null default 'draft',
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_tm_updated before update on public.testing_methods for each row execute function public.set_updated_at();

create table public.testing_method_translations (
  testing_method_id      uuid not null references public.testing_methods (id) on delete cascade,
  locale                 text not null references public.locales (code),
  name                   text not null,
  purpose_md             text,
  principle_md           text,
  equipment_md           text,
  sample_preparation_md  text,
  procedure_overview_md  text,
  parameters_md          text,
  interpretation_md      text,
  typical_errors_md      text,
  updated_at             timestamptz not null default now(),
  primary key (testing_method_id, locale)
);

-- Only standards rows (verified by editors) can be linked; no free-typed standard numbers on pages.
create table public.testing_method_standards (
  testing_method_id  uuid not null references public.testing_methods (id) on delete cascade,
  standard_id        uuid not null references public.standards (id) on delete restrict,
  note               text,
  primary key (testing_method_id, standard_id)
);

-- ---------------------------------------------------------------- articles
create table public.technical_articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  topic         text not null default 'general' check (topic in ('general', 'recycling', 'compounding', 'processing', 'testing', 'materials')),
  author_id     uuid references auth.users (id),
  status        public.content_status not null default 'draft',
  is_demo       boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_art_updated before update on public.technical_articles for each row execute function public.set_updated_at();
create table public.technical_article_translations (
  article_id  uuid not null references public.technical_articles (id) on delete cascade,
  locale      text not null references public.locales (code),
  title       text not null,
  excerpt     text,
  body_md     text not null default '',
  updated_at  timestamptz not null default now(),
  primary key (article_id, locale)
);

-- ---------------------------------------------------------------- dictionary
create table public.dictionary_terms (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category    text not null default 'general' check (category in ('general', 'polymer_science', 'processing', 'testing', 'additives', 'recycling', 'quality', 'chemistry')),
  status      public.content_status not null default 'draft',
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_dict_updated before update on public.dictionary_terms for each row execute function public.set_updated_at();
create table public.dictionary_term_translations (
  term_id        uuid not null references public.dictionary_terms (id) on delete cascade,
  locale         text not null references public.locales (code),
  term           text not null,
  definition     text,
  example        text,
  pronunciation  text,   -- IPA where available
  primary key (term_id, locale)
);
create index on public.dictionary_term_translations (locale, lower(term));
create table public.dictionary_term_relations (
  term_id          uuid not null references public.dictionary_terms (id) on delete cascade,
  related_term_id  uuid not null references public.dictionary_terms (id) on delete cascade,
  primary key (term_id, related_term_id),
  check (term_id <> related_term_id)
);

-- ---------------------------------------------------------------- references (any entity → sources)
create table public.content_references (
  id           uuid primary key default gen_random_uuid(),
  entity_type  public.content_entity not null,
  entity_id    uuid not null,
  source_id    uuid not null references public.sources (id) on delete restrict,
  locator      text,
  sort_order   int not null default 0,
  unique (entity_type, entity_id, source_id, locator)
);
create index on public.content_references (entity_type, entity_id);

-- ---------------------------------------------------------------- inaccuracy reports
create table public.content_reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entity_type      public.content_entity not null,
  entity_id        uuid not null,
  reason           text not null check (reason in ('wrong_value', 'wrong_unit', 'missing_source', 'outdated', 'translation', 'other')),
  message          text check (char_length(message) <= 2000),
  status           text not null default 'open' check (status in ('open', 'accepted', 'rejected', 'resolved')),
  resolved_by      uuid references auth.users (id),
  resolution_note  text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on public.content_reports (status, created_at);
create trigger trg_reports_updated before update on public.content_reports for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- RLS
do $$
declare t text;
begin
  foreach t in array array['manufacturing_processes', 'testing_methods', 'technical_articles', 'dictionary_terms'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%s: read published" on public.%I for select using (status = ''published'' or public.is_editor())', t, t);
    execute format('create policy "%s: editors write" on public.%I for all using (public.is_editor()) with check (public.is_editor())', t, t);
  end loop;
end $$;

-- child tables: (table, fk column, parent table)
do $$
declare r record;
begin
  for r in select * from (values
      ('manufacturing_process_translations', 'process_id', 'manufacturing_processes'),
      ('process_defects', 'process_id', 'manufacturing_processes'),
      ('testing_method_translations', 'testing_method_id', 'testing_methods'),
      ('testing_method_standards', 'testing_method_id', 'testing_methods'),
      ('technical_article_translations', 'article_id', 'technical_articles'),
      ('dictionary_term_translations', 'term_id', 'dictionary_terms'),
      ('dictionary_term_relations', 'term_id', 'dictionary_terms')) as v(tbl, fk, parent) loop
    execute format('alter table public.%I enable row level security', r.tbl);
    execute format('create policy "%s: read" on public.%I for select using (public.is_editor() or exists (select 1 from public.%I p where p.id = %I and p.status = ''published''))', r.tbl, r.tbl, r.parent, r.fk);
    execute format('create policy "%s: editors write" on public.%I for all using (public.is_editor()) with check (public.is_editor())', r.tbl, r.tbl);
  end loop;
end $$;

alter table public.process_defect_translations enable row level security;
create policy "defect_tr: read" on public.process_defect_translations for select using (
  public.is_editor() or exists (select 1 from public.process_defects d join public.manufacturing_processes p on p.id = d.process_id
                                where d.id = defect_id and p.status = 'published'));
create policy "defect_tr: editors write" on public.process_defect_translations for all using (public.is_editor()) with check (public.is_editor());

alter table public.content_references enable row level security;
create policy "refs: public read" on public.content_references for select using (
  public.is_editor() or exists (select 1 from public.sources s where s.id = source_id and s.status = 'published'));
create policy "refs: editors write" on public.content_references for all using (public.is_editor()) with check (public.is_editor());

alter table public.content_reports enable row level security;
create policy "reports: own or editor read" on public.content_reports for select using (reporter_id = auth.uid() or public.is_editor());
create policy "reports: users create own" on public.content_reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open' and resolved_by is null);
create policy "reports: editors update" on public.content_reports for update using (public.is_editor()) with check (public.is_editor());
