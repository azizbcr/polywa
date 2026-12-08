-- Polywa · 0006 · Full-text search, read RPCs, storage policies, release guard

-- language → text search config (extend when adding locales)
create or replace function public.ts_config_for(p_locale text) returns regconfig
language sql immutable as $$
  select case p_locale when 'tr' then 'turkish'::regconfig when 'en' then 'english'::regconfig else 'simple'::regconfig end
$$;

-- array_to_string is STABLE; this wrapper is safe to mark immutable for text[] input.
create or replace function public.immutable_join(p text[]) returns text
language sql immutable parallel safe as $$ select array_to_string(p, ' ') $$;

-- Generated tsvector columns (weights: A name/term, B summary/definition, C rest)
alter table public.polymer_translations add column search tsvector generated always as (
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(name, '')), 'A') ||
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(summary, '')), 'B') ||
  setweight(to_tsvector(public.ts_config_for(locale), public.immutable_join(applications)), 'C')) stored;
create index on public.polymer_translations using gin (search);

alter table public.additive_translations add column search tsvector generated always as (
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(name, '')), 'A') ||
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(summary, '')), 'B')) stored;
create index on public.additive_translations using gin (search);

alter table public.manufacturing_process_translations add column search tsvector generated always as (
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(name, '')), 'A') ||
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(definition, '')), 'B')) stored;
create index on public.manufacturing_process_translations using gin (search);

alter table public.testing_method_translations add column search tsvector generated always as (
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(name, '')), 'A') ||
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(purpose_md, '')), 'B')) stored;
create index on public.testing_method_translations using gin (search);

alter table public.dictionary_term_translations add column search tsvector generated always as (
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(term, '')), 'A') ||
  setweight(to_tsvector(public.ts_config_for(locale), coalesce(definition, '')), 'B')) stored;
create index on public.dictionary_term_translations using gin (search);

-- Unified search. security invoker → RLS applies (only published content for the public).
create or replace function public.search_content(p_query text, p_locale text default 'en', p_limit int default 20)
returns table (entity_type text, slug text, title text, snippet text, rank real)
language sql stable security invoker set search_path = public as $$
  with q as (select websearch_to_tsquery(public.ts_config_for(p_locale), p_query) as tsq,
                    lower(trim(p_query)) as raw)
  select * from (
    select 'polymer', p.slug, t.name || ' (' || p.abbreviation || ')', t.summary,
           ts_rank(t.search, q.tsq) + case when lower(p.abbreviation) = q.raw then 10 else 0 end
      from public.polymers p join public.polymer_translations t on t.polymer_id = p.id and t.locale = p_locale, q
     where t.search @@ q.tsq or lower(p.abbreviation) = q.raw or lower(p.abbreviation) like q.raw || '%'
    union all
    select 'additive', a.slug, t.name, t.summary, ts_rank(t.search, q.tsq)
      from public.additives a join public.additive_translations t on t.additive_id = a.id and t.locale = p_locale, q
     where t.search @@ q.tsq
    union all
    select 'process', m.slug, t.name, t.definition, ts_rank(t.search, q.tsq)
      from public.manufacturing_processes m join public.manufacturing_process_translations t on t.process_id = m.id and t.locale = p_locale, q
     where t.search @@ q.tsq
    union all
    select 'testing_method', m.slug, t.name, left(t.purpose_md, 240), ts_rank(t.search, q.tsq)
      from public.testing_methods m join public.testing_method_translations t on t.testing_method_id = m.id and t.locale = p_locale, q
     where t.search @@ q.tsq
    union all
    -- dictionary: search all locales so TR query finds EN term and vice versa
    select 'dictionary_term', d.slug, t.term, t.definition, ts_rank(t.search, q.tsq) + case when lower(t.term) = q.raw then 5 else 0 end
      from public.dictionary_terms d join public.dictionary_term_translations t on t.term_id = d.id, q
     where t.search @@ q.tsq or lower(t.term) = q.raw
  ) r(entity_type, slug, title, snippet, rank)
  order by rank desc
  limit least(greatest(p_limit, 1), 50)
$$;

-- Polymer detail aggregate with locale fallback to English.
create or replace function public.get_polymer_detail(p_slug text, p_locale text default 'en')
returns jsonb
language sql stable security invoker set search_path = public as $$
  select jsonb_build_object(
    'polymer', to_jsonb(p) - 'created_by',
    'translation', (select to_jsonb(t) - 'search' from public.polymer_translations t
                     where t.polymer_id = p.id and t.locale in (p_locale, 'en')
                     order by (t.locale = p_locale) desc limit 1),
    'properties', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', pp.id, 'key', d.key, 'group', d.property_group, 'name',
               (select dt.name from public.property_definition_translations dt where dt.property_id = d.id and dt.locale in (p_locale, 'en') order by (dt.locale = p_locale) desc limit 1),
               'is_generic', pp.is_generic, 'grade_id', pp.grade_id,
               'value_min', pp.value_min, 'value_max', pp.value_max, 'value_typical', pp.value_typical, 'value_text', pp.value_text,
               'unit', pp.unit, 'test_temperature_c', pp.test_temperature_c, 'test_conditions', pp.test_conditions,
               'specimen_conditioning', pp.specimen_conditioning, 'test_method_note', pp.test_method_note,
               'standard', (select jsonb_build_object('body', s.body, 'designation', s.designation) from public.standards s where s.id = pp.test_standard_id),
               'source', (select jsonb_build_object('id', so.id, 'type', so.source_type, 'title', so.title, 'year', so.publication_year, 'url', so.url) from public.sources so where so.id = pp.source_id),
               'source_locator', pp.source_locator, 'verification_status', pp.verification_status, 'revision', pp.revision, 'is_demo', pp.is_demo)
             order by d.sort_order, pp.is_generic desc)
        from public.polymer_properties pp join public.property_definitions d on d.id = pp.property_id
       where pp.polymer_id = p.id), '[]'::jsonb),
    'grades', coalesce((select jsonb_agg(to_jsonb(g) order by g.manufacturer, g.grade_code) from public.polymer_grades g where g.polymer_id = p.id), '[]'::jsonb)
  )
  from public.polymers p where p.slug = p_slug
$$;

-- Release guard: production deploy pipeline must call this and fail if it raises.
create or replace function public.assert_no_demo_published() returns void
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  select (select count(*) from public.polymers where is_demo and status = 'published')
       + (select count(*) from public.sources where is_demo and status = 'published')
       + (select count(*) from public.additives where is_demo and status = 'published')
       + (select count(*) from public.manufacturing_processes where is_demo and status = 'published')
       + (select count(*) from public.testing_methods where is_demo and status = 'published')
       + (select count(*) from public.dictionary_terms where is_demo and status = 'published')
       + (select count(*) from public.polymer_properties where is_demo)
    into n;
  if n > 0 then
    raise exception 'demo content present in database (% rows) — not allowed in production', n;
  end if;
end $$;
revoke execute on function public.assert_no_demo_published() from public;

-- Storage (Supabase only): private user documents under <uid>/..., public media read-only.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('user-documents', 'user-documents', false, 20971520, array['application/pdf', 'image/png', 'image/jpeg', 'text/csv']),
           ('public-media', 'public-media', true, 5242880, array['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'])
    on conflict (id) do nothing;

    execute $p$create policy "user-documents: owner read" on storage.objects for select to authenticated
      using (bucket_id = 'user-documents' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
    execute $p$create policy "user-documents: owner insert" on storage.objects for insert to authenticated
      with check (bucket_id = 'user-documents' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
    execute $p$create policy "user-documents: owner delete" on storage.objects for delete to authenticated
      using (bucket_id = 'user-documents' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
    execute $p$create policy "public-media: editors write" on storage.objects for insert to authenticated
      with check (bucket_id = 'public-media' and public.is_editor())$p$;
  end if;
end $$;
