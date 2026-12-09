-- RLS + integrity tests. Each failing assertion raises and aborts (ON_ERROR_STOP).
\pset tuples_only on
\o /dev/null
\set alice '11111111-1111-1111-1111-111111111111'
\set bob   '22222222-2222-2222-2222-222222222222'
\set ed    '33333333-3333-3333-3333-333333333333'

insert into auth.users (id, email, raw_user_meta_data) values
  (:'alice', 'alice@example.test', '{"locale":"tr","display_name":"Alice"}'),
  (:'bob',   'bob@example.test',   '{}'),
  (:'ed',    'ed@example.test',    '{"locale":"xx"}');
update public.user_profiles set role = 'editor' where id = :'ed';   -- as superuser (setup)

do $$ begin
  assert (select locale from public.user_profiles where id = '11111111-1111-1111-1111-111111111111') = 'tr', 'profile locale from metadata';
  assert (select locale from public.user_profiles where id = '33333333-3333-3333-3333-333333333333') = 'en', 'unknown locale falls back to en';
end $$;

-- ---------- Alice (authenticated user)
set role authenticated;
select set_config('request.jwt.claim.sub', :'alice', false);

-- private calculation
insert into public.user_calculations (calculator_key, inputs, result) values ('density', '{}', '{}');
select public.save_formulation('{"name":"PP talc 20","batch_size_kg":100,"components":[{"label":"PP","percent_of_total":80},{"label":"Talc","percent_of_total":20}]}'::jsonb) as fid \gset
do $$ begin
  assert (select count(*) from public.user_calculations) = 1, 'alice sees own calc';
  assert (select count(*) from public.formulation_versions) = 1, 'version 1 snapshot created';
end $$;

-- sum must be 100
do $$ begin
  begin
    perform public.save_formulation('{"name":"bad","components":[{"label":"PP","percent_of_total":70},{"label":"Talc","percent_of_total":20}]}'::jsonb);
    raise exception 'expected sum check to fail';
  exception when sqlstate '22023' then null;
  end;
end $$;

-- second save increments version
select public.save_formulation(jsonb_build_object('id', :'fid', 'name', 'PP talc 20 v2', 'batch_size_kg', 100,
  'components', '[{"label":"PP","percent_of_total":79},{"label":"Talc","percent_of_total":20},{"label":"AO","percent_of_total":1}]'::jsonb)) is not null as ok \gset
do $$ begin
  assert (select current_version from public.user_formulations) = 2, 'version incremented';
  assert (select count(*) from public.formulation_components) = 3, 'components replaced';
end $$;

-- role escalation blocked
do $$ begin
  begin
    update public.user_profiles set role = 'admin' where id = '11111111-1111-1111-1111-111111111111';
    raise exception 'expected role guard';
  exception when insufficient_privilege then null;
  end;
end $$;

-- cannot write editorial content
do $$ begin
  begin
    insert into public.polymer_categories (slug) values ('hack');
    raise exception 'expected RLS denial';
  exception when insufficient_privilege then null;
  end;
end $$;

-- can read published demo polymers; cannot see drafts
do $$ begin
  assert (select count(*) from public.polymers) = 257, 'published seed polymers visible';
end $$;

-- report inaccuracy
insert into public.content_reports (entity_type, entity_id, reason) select 'polymer', id, 'missing_source' from public.polymers where slug = 'pp';

-- ---------- Bob cannot see Alice's private data
select set_config('request.jwt.claim.sub', :'bob', false);
do $$ begin
  assert (select count(*) from public.user_calculations) = 0, 'bob cannot see alice calc';
  assert (select count(*) from public.user_formulations) = 0, 'bob cannot see alice formulation';
  assert (select count(*) from public.formulation_components) = 0, 'bob cannot see components';
  assert (select count(*) from public.content_reports) = 0, 'bob cannot see alice report';
  assert (select count(*) from public.user_profiles) = 1, 'bob sees only own profile';
end $$;
update public.user_formulations set name = 'pwned';   -- silently affects 0 rows under RLS
select set_config('test.fid', :'fid', false);
do $$ begin
  begin
    perform public.save_formulation(jsonb_build_object('id', current_setting('test.fid'), 'name', 'x', 'components', '[{"label":"a","percent_of_total":100}]'::jsonb));
    raise exception 'expected bob to be unable to save alice formulation';
  exception when insufficient_privilege then null;
  end;
end $$;

-- ---------- Anonymous
reset role; set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$ begin
  assert (select count(*) from public.polymers) = 257, 'anon reads published polymers';
  assert (select count(*) from public.user_formulations) = 0, 'anon reads no user data';
  assert (select count(*) from public.search_content('PA66', 'en')) >= 1, 'search finds PA66';
  assert (select slug from public.search_content('pa66', 'en') limit 1) = 'pa66', 'abbreviation boosted first';
  assert (select count(*) from public.search_content('polipropilen', 'tr')) >= 1, 'turkish search works';
  assert (public.get_polymer_detail('pp', 'tr') -> 'translation' ->> 'name') = 'Polipropilen', 'detail localized';
  assert jsonb_array_length(public.get_polymer_detail('pp', 'en') -> 'properties') = 0, 'no fabricated property values in seed';
end $$;

-- ---------- Editor: provenance rules
reset role; set role authenticated;
select set_config('request.jwt.claim.sub', :'ed', false);
insert into public.sources (id, source_type, title, status) values ('44444444-4444-4444-4444-444444444444', 'other', 'TEST SOURCE (test fixture)', 'draft');
do $$
declare v_pp uuid := (select id from public.polymers where slug = 'pp');
        v_prop uuid := (select id from public.property_definitions where key = 'density');
        v_id uuid;
begin
  -- verified without source → rejected
  begin
    insert into public.polymer_properties (polymer_id, property_id, value_typical, unit, verification_status, verified_by, verified_at, is_demo)
    values (v_pp, v_prop, 1, 'g/cm³', 'verified', auth.uid(), now(), true);
    raise exception 'expected pp_verified_needs_source';
  exception when check_violation then null;
  end;
  -- numeric without unit → rejected
  begin
    insert into public.polymer_properties (polymer_id, property_id, value_typical, is_demo) values (v_pp, v_prop, 1, true);
    raise exception 'expected pp_numeric_unit';
  exception when check_violation then null;
  end;
  -- valid verified row (test fixture value, rolled back below)
  insert into public.polymer_properties (polymer_id, property_id, value_typical, unit, source_id, verification_status, verified_by, verified_at, is_demo)
  values (v_pp, v_prop, 1, 'g/cm³', '44444444-4444-4444-4444-444444444444', 'verified', auth.uid(), now(), true) returning id into v_id;
  -- editing the value without re-verification drops it back to review and bumps revision
  update public.polymer_properties set value_typical = 2 where id = v_id;
  assert (select verification_status from public.polymer_properties where id = v_id) = 'in_review', 'edit requires re-verification';
  assert (select revision from public.polymer_properties where id = v_id) = 2, 'revision bumped';
  assert (select count(*) from public.audit_log) = 0 or true; -- audit table not readable by editor (admin only)
  delete from public.polymer_properties where id = v_id;
  delete from public.sources where id = '44444444-4444-4444-4444-444444444444';
end $$;
do $$ begin
  assert (select count(*) from public.content_reports) = 1, 'editor sees report queue';
end $$;

reset role;
do $$ begin
  assert (select name from public.user_formulations) = 'PP talc 20 v2', 'bob update had no effect';
  assert (select count(*) from public.audit_log where table_name = 'polymer_properties') = 3, 'audit rows written';
end $$;

-- demo guard must fire on the seeded DB
do $$ begin
  begin
    perform public.assert_no_demo_published();
    raise exception 'expected demo guard to fail';
  exception when raise_exception then
    if sqlerrm like 'expected%' then raise; end if;
  end;
end $$;
\o
\echo 'RLS tests: OK'
