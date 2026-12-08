-- Polywa · 0009 · Formulation management: keep the basis the user typed in (% of total or phr),
-- which components are resin, batch settings, and a full snapshot per version.
--
-- Components are still stored as % of total mixture (the canonical value, checked to sum to 100).
-- `amount` keeps the number exactly as entered on the chosen basis so a phr recipe reopens as phr.
-- Mixture arithmetic is mass bookkeeping only; nothing here predicts compound properties.

alter table public.user_formulations
  add column if not exists basis text not null default 'percent_of_total'
    check (basis in ('percent_of_total', 'phr')),
  add column if not exists batch_settings jsonb not null default '{}'::jsonb
    check (jsonb_typeof(batch_settings) = 'object');

alter table public.formulation_components
  add column if not exists is_resin boolean not null default false,
  add column if not exists amount numeric check (amount is null or amount > 0),
  add column if not exists note text check (note is null or char_length(note) <= 200);

-- p jsonb: {id?, name, description?, basis?, batch_size_kg?, batch_settings?, organization_id?, duplicated_from?, note?,
--           components:[{label, percent_of_total, amount?, is_resin?, note?, polymer_id?, grade_id?, additive_id?}]}
-- Returns the formulation id. Every call writes one new row in formulation_versions.
create or replace function public.save_formulation(p jsonb) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_id uuid := nullif(p ->> 'id', '')::uuid;
  v_basis text := coalesce(nullif(p ->> 'basis', ''), 'percent_of_total');
  v_settings jsonb := coalesce(p -> 'batch_settings', '{}'::jsonb);
  v_sum numeric;
  v_resin_parts numeric;
  v_resins int;
  v_version int;
  v_comp jsonb;
  v_i int := 0;
begin
  if jsonb_typeof(p -> 'components') is distinct from 'array' or jsonb_array_length(p -> 'components') = 0 then
    raise exception 'components_required' using errcode = '22023';
  end if;
  if v_basis not in ('percent_of_total', 'phr') then
    raise exception 'invalid_basis' using errcode = '22023';
  end if;
  if jsonb_typeof(v_settings) <> 'object' then
    raise exception 'invalid_batch_settings' using errcode = '22023';
  end if;
  select sum((c ->> 'percent_of_total')::numeric),
         sum(case when (c ->> 'is_resin')::boolean then coalesce((c ->> 'amount')::numeric, 0) else 0 end),
         count(*) filter (where (c ->> 'is_resin')::boolean)
    into v_sum, v_resin_parts, v_resins
    from jsonb_array_elements(p -> 'components') c;
  if abs(v_sum - 100) > 0.001 then
    raise exception 'components_must_sum_to_100 (got %)', v_sum using errcode = '22023';
  end if;
  if v_basis = 'phr' and (v_resins = 0 or abs(v_resin_parts - 100) > 0.001) then
    raise exception 'phr_resin_parts_must_sum_to_100 (got %)', v_resin_parts using errcode = '22023';
  end if;

  if v_id is null then
    insert into public.user_formulations (name, description, basis, batch_size_kg, batch_settings, organization_id, duplicated_from)
    values (p ->> 'name', p ->> 'description', v_basis, (p ->> 'batch_size_kg')::numeric, v_settings,
            nullif(p ->> 'organization_id', '')::uuid, nullif(p ->> 'duplicated_from', '')::uuid)
    returning id, current_version into v_id, v_version;
  else
    update public.user_formulations
       set name = p ->> 'name', description = p ->> 'description', basis = v_basis,
           batch_size_kg = (p ->> 'batch_size_kg')::numeric, batch_settings = v_settings,
           current_version = current_version + 1
     where id = v_id
    returning current_version into v_version;
    if not found then
      raise exception 'formulation_not_found_or_forbidden' using errcode = '42501';
    end if;
    delete from public.formulation_components where formulation_id = v_id;
  end if;

  for v_comp in select * from jsonb_array_elements(p -> 'components') loop
    insert into public.formulation_components
      (formulation_id, sort_order, label, polymer_id, grade_id, additive_id, percent_of_total, amount, is_resin, note)
    values (v_id, v_i, v_comp ->> 'label', nullif(v_comp ->> 'polymer_id', '')::uuid, nullif(v_comp ->> 'grade_id', '')::uuid,
            nullif(v_comp ->> 'additive_id', '')::uuid, (v_comp ->> 'percent_of_total')::numeric,
            nullif(v_comp ->> 'amount', '')::numeric, coalesce((v_comp ->> 'is_resin')::boolean, false), nullif(v_comp ->> 'note', ''));
    v_i := v_i + 1;
  end loop;

  insert into public.formulation_versions (formulation_id, version, snapshot, note)
  values (v_id, v_version,
          jsonb_build_object('name', p ->> 'name', 'description', p ->> 'description', 'basis', v_basis,
                             'batch_size_kg', p -> 'batch_size_kg', 'batch_settings', v_settings,
                             'components', p -> 'components'),
          nullif(p ->> 'note', ''));
  return v_id;
end $$;
