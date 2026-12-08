-- Polywa · 0005 · AI (Phase 2 ready) + billing (Phase 3 ready). Tables exist now so later phases need no rework.
-- Clients never call the LLM: all writes to ai_messages come from Edge Functions using the service role.

create extension if not exists vector;

-- ---------------------------------------------------------------- RAG chunks
-- scope 'public'  : chunks of PUBLISHED, VERIFIED editorial content (source of truth for the assistant)
-- scope 'private' : chunks of a user's uploaded document, readable only by its owner (or org members)
create table public.content_chunks (
  id            uuid primary key default gen_random_uuid(),
  scope         text not null check (scope in ('public', 'private')),
  entity_type   public.content_entity,
  entity_id     uuid,
  document_id   uuid references public.uploaded_documents (id) on delete cascade,
  locale        text references public.locales (code),
  chunk_index   int not null,
  content       text not null,
  source_id     uuid references public.sources (id),
  embedding     vector(1536),
  embedding_model text,
  created_at    timestamptz not null default now(),
  check ((scope = 'public' and entity_id is not null and document_id is null) or
         (scope = 'private' and document_id is not null))
);
create index on public.content_chunks using hnsw (embedding vector_cosine_ops);
create index on public.content_chunks (document_id);

alter table public.content_chunks enable row level security;
create policy "chunks: public scope read" on public.content_chunks for select using (scope = 'public');
create policy "chunks: private via document" on public.content_chunks for select to authenticated using (
  scope = 'private' and exists (select 1 from public.uploaded_documents d where d.id = document_id
    and (d.owner_id = auth.uid() or (d.organization_id is not null and public.is_org_member(d.organization_id)))));
-- writes: service role only (no policy → denied for anon/authenticated)

-- ---------------------------------------------------------------- conversations
create table public.ai_conversations (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text check (char_length(title) <= 200),
  locale      text not null default 'en' references public.locales (code),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.ai_conversations (owner_id, updated_at desc);
create trigger trg_aiconv_updated before update on public.ai_conversations for each row execute function public.set_updated_at();

create table public.ai_messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.ai_conversations (id) on delete cascade,
  role             text not null check (role in ('user', 'assistant', 'system')),
  content          text not null,
  -- structured assistant output: {citations:[{chunk_id, source_id}], assumptions:[], uncertainty, missing_conditions:[]}
  structured       jsonb,
  model            text,
  tokens_in        int,
  tokens_out       int,
  created_at       timestamptz not null default now()
);
create index on public.ai_messages (conversation_id, created_at);

create table public.ai_usage (
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null default current_date,
  requests   int not null default 0,
  tokens_in  bigint not null default 0,
  tokens_out bigint not null default 0,
  primary key (user_id, day)
);

alter table public.ai_conversations enable row level security;
create policy "aiconv: owner" on public.ai_conversations for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
alter table public.ai_messages enable row level security;
create policy "aimsg: owner read" on public.ai_messages for select to authenticated using (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.owner_id = auth.uid()));
alter table public.ai_usage enable row level security;
create policy "aiusage: own or admin read" on public.ai_usage for select using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- billing
create table public.plans (
  code         text primary key check (code in ('free', 'pro', 'business', 'enterprise')),
  name         text not null,
  entitlements jsonb not null default '{}',   -- e.g. {"saved_items": 25, "compare_max": 2, "ai": false}
  is_active    boolean not null default true,
  sort_order   int not null default 0
);
-- Draft entitlements (see docs/phase0/09-MVP-BREAKDOWN.md). Not enforced during MVP.
insert into public.plans (code, name, entitlements, sort_order) values
  ('free', 'Free', '{"saved_items": 25, "compare_max": 2, "ai": "trial"}', 1),
  ('pro', 'Pro', '{"saved_items": null, "compare_max": 6, "ai": true}', 2),
  ('business', 'Business', '{"saved_items": null, "compare_max": 6, "ai": true, "organizations": true}', 3),
  ('enterprise', 'Enterprise', '{"saved_items": null, "compare_max": null, "ai": true, "organizations": true, "sso": true}', 4);

create table public.subscriptions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users (id) on delete cascade,
  organization_id     uuid references public.organizations (id) on delete cascade,
  plan_code           text not null references public.plans (code),
  status              text not null check (status in ('trialing', 'active', 'past_due', 'canceled', 'expired')),
  provider            text,              -- e.g. 'stripe', 'iyzico', 'app_store', 'play_store'
  provider_ref        text,
  current_period_end  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check ((user_id is null) <> (organization_id is null))
);
create trigger trg_subs_updated before update on public.subscriptions for each row execute function public.set_updated_at();

alter table public.plans enable row level security;
create policy "plans: public read" on public.plans for select using (is_active or public.is_admin());
create policy "plans: admin write" on public.plans for all using (public.is_admin()) with check (public.is_admin());
alter table public.subscriptions enable row level security;
create policy "subs: own/org/admin read" on public.subscriptions for select using (
  user_id = auth.uid() or (organization_id is not null and public.is_org_member(organization_id)) or public.is_admin());
-- writes: service role only (payment webhooks)

create or replace function public.current_plan() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((
    select s.plan_code from public.subscriptions s
     where s.status in ('trialing', 'active')
       and (s.user_id = auth.uid() or (s.organization_id is not null and public.is_org_member(s.organization_id)))
     order by (select sort_order from public.plans p where p.code = s.plan_code) desc
     limit 1), 'free')
$$;
