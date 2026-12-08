-- Polywa · 0008 · Data API grants.
-- Newer Supabase projects do not auto-grant table privileges to the API roles, so grant them explicitly.
-- Row Level Security (enabled on EVERY public table, asserted below) still decides which rows each role sees or changes;
-- tables without a write policy remain read-only or invisible to these roles.

do $$
declare t text;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity loop
    raise exception 'table public.% has RLS disabled; refusing to grant API access', t;
  end loop;
end $$;

grant usage on schema public to anon, authenticated, service_role;

grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- functions that must stay server-only
revoke execute on function public.assert_no_demo_published() from anon, authenticated, public;

-- future objects created by migrations get the same treatment
alter default privileges in schema public grant select on tables to anon, authenticated;
alter default privileges in schema public grant insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
