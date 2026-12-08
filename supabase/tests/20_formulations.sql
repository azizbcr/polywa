-- Formulation management (0009): basis, resin flags, batch settings, full version snapshots, duplicates.
\pset tuples_only on
\o /dev/null
\set carol '55555555-5555-5555-5555-555555555555'
\set dave  '66666666-6666-6666-6666-666666666666'
reset role;
insert into auth.users (id, email, raw_user_meta_data) values (:'carol', 'carol@example.test', '{}'), (:'dave', 'dave@example.test', '{}');

set role authenticated;
select set_config('request.jwt.claim.sub', :'carol', false);

-- phr recipe (test fixture numbers, not material data): resin 100, filler 25 → 80 % / 20 %
select public.save_formulation('{"name":"phr recipe","basis":"phr","batch_size_kg":50,
  "batch_settings":{"unit":"kg","numberOfBatches":3,"lossPercent":2},
  "components":[{"label":"Resin","amount":100,"is_resin":true,"percent_of_total":80},
                {"label":"Filler","amount":25,"percent_of_total":20}]}'::jsonb) as fid \gset
do $$ declare v_id uuid := (select id from public.user_formulations where name = 'phr recipe'); begin
  assert (select basis from public.user_formulations where id = v_id) = 'phr', 'basis stored';
  assert (select batch_settings ->> 'numberOfBatches' from public.user_formulations where id = v_id) = '3', 'batch settings stored';
  assert (select amount from public.formulation_components where formulation_id = v_id and label = 'Filler') = 25, 'amount as entered';
  assert (select is_resin from public.formulation_components where formulation_id = v_id and label = 'Resin'), 'resin flag stored';
  assert (select snapshot ->> 'basis' from public.formulation_versions where formulation_id = v_id and version = 1) = 'phr', 'snapshot keeps basis';
  assert (select snapshot -> 'batch_settings' ->> 'lossPercent' from public.formulation_versions where formulation_id = v_id) = '2', 'snapshot keeps batch settings';
end $$;

-- phr without resin parts = 100 is rejected
do $$ begin
  begin
    perform public.save_formulation('{"name":"bad phr","basis":"phr","components":[{"label":"R","amount":90,"is_resin":true,"percent_of_total":80},{"label":"F","amount":22.5,"percent_of_total":20}]}'::jsonb);
    raise exception 'expected phr resin check';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.save_formulation('{"name":"bad basis","basis":"vol","components":[{"label":"R","percent_of_total":100}]}'::jsonb);
    raise exception 'expected basis check';
  exception when invalid_parameter_value then null;
  end;
end $$;

-- duplicate keeps a link to the original and starts at version 1
select set_config('test.fid', :'fid', false);
do $$ declare v_dup uuid; begin
  v_dup := public.save_formulation(jsonb_build_object('name', 'phr recipe (copy)', 'basis', 'percent_of_total', 'duplicated_from', current_setting('test.fid'),
    'components', '[{"label":"Resin","amount":80,"is_resin":true,"percent_of_total":80},{"label":"Filler","amount":20,"percent_of_total":20}]'::jsonb));
  assert (select duplicated_from::text from public.user_formulations where id = v_dup) = current_setting('test.fid'), 'duplicated_from set';
  assert (select current_version from public.user_formulations where id = v_dup) = 1, 'copy starts at v1';
end $$;

-- legacy payload (no basis/amount) still works
do $$ begin
  perform public.save_formulation('{"name":"legacy","components":[{"label":"A","percent_of_total":100}]}'::jsonb);
  assert (select basis from public.user_formulations where name = 'legacy') = 'percent_of_total', 'default basis';
end $$;

-- dave sees none of carol's formulations or versions
select set_config('request.jwt.claim.sub', :'dave', false);
do $$ begin
  assert (select count(*) from public.user_formulations) = 0, 'dave sees no formulations';
  assert (select count(*) from public.formulation_versions) = 0, 'dave sees no versions';
  begin
    perform public.save_formulation(jsonb_build_object('id', current_setting('test.fid'), 'name', 'x', 'components', '[{"label":"a","percent_of_total":100}]'::jsonb));
    raise exception 'expected dave to be unable to overwrite';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
