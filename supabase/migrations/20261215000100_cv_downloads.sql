-- Polywa · 0010 · Who downloaded aziz's CV (/azizbicer). Visitors type a name (and optionally a company)
-- before the PDF download. Anonymous visitors can only add a row through log_cv_download();
-- only admins can read the list (admin page /admin/cv-downloads or the Supabase Table Editor).

create table if not exists public.cv_downloads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  company text check (company is null or char_length(company) <= 160),
  lang text not null default 'tr' check (lang in ('tr', 'en')),
  user_agent text check (user_agent is null or char_length(user_agent) <= 400),
  created_at timestamptz not null default now()
);

alter table public.cv_downloads enable row level security;

drop policy if exists cv_downloads_admin_read on public.cv_downloads;
create policy cv_downloads_admin_read on public.cv_downloads for select using (public.is_admin());

drop policy if exists cv_downloads_admin_delete on public.cv_downloads;
create policy cv_downloads_admin_delete on public.cv_downloads for delete using (public.is_admin());

-- Insert path for anon/authenticated: validates and trims; no direct insert grant on the table.
create or replace function public.log_cv_download(p_name text, p_company text default null, p_lang text default 'tr', p_user_agent text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_name is null or char_length(btrim(p_name)) < 2 or char_length(btrim(p_name)) > 120 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  insert into public.cv_downloads (name, company, lang, user_agent)
  values (btrim(p_name), nullif(left(btrim(coalesce(p_company, '')), 160), ''),
          case when p_lang = 'en' then 'en' else 'tr' end, left(p_user_agent, 400));
end $$;

revoke all on function public.log_cv_download(text, text, text, text) from public;
grant execute on function public.log_cv_download(text, text, text, text) to anon, authenticated;
grant select, delete on public.cv_downloads to authenticated;
