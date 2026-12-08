# 02 — Technical Architecture

## 1. Shape: a modular monolith on Supabase

```
                ┌──────────────────────────┐      ┌──────────────────────────┐
                │  Web (Next.js, TS)       │      │  Mobile (Flutter)        │
                │  public SEO pages (SSG)  │      │  Riverpod + GoRouter     │
                │  dashboard (RSC+client)  │      │  Hive offline cache      │
                │  /admin (role-gated)     │      │                          │
                └─────────┬────────────────┘      └───────────┬──────────────┘
                          │ anon key + user JWT               │ anon key + user JWT
                          ▼                                   ▼
        ┌──────────────────────────────────────────────────────────────────────┐
        │                         Supabase project (per env)                    │
        │  PostgREST (tables + RPC)  ·  Auth  ·  Storage  ·  Edge Functions     │
        │  PostgreSQL 15+: RLS on every table, FTS (tsvector), pgvector         │
        └──────────────┬───────────────────────────────────────────┬───────────┘
                       │ service role (server only)                │
                       ▼                                           ▼
        Next.js Route Handlers / Server Actions          Edge Functions (Deno)
        (admin mutations, rate-limited endpoints)        ai-chat, ingest-document,
                                                          embed-content (Phase 2)
                                                                   │
                                                                   ▼
                                                           LLM provider API
```

Key decisions (ADR summary — see `docs/adr/`):

| # | Decision | Why |
|---|---|---|
| ADR-001 | Monorepo (pnpm workspaces) with `apps/web`, `apps/mobile`, `packages/*`, `supabase/` | One PR can change schema, web and mobile together; shared tokens/i18n/test vectors |
| ADR-002 | Supabase as BaaS; no custom backend service in MVP | Auth, RLS, storage, migrations out of the box; modular monolith via SQL schemas + RPC |
| ADR-003 | Calculators are pure functions in `packages/calc` (TS) with a Dart port in mobile, both validated by shared JSON test vectors | Offline, instant, auditable; numeric parity across platforms |
| ADR-004 | Content reads through PostgREST + RLS; writes for editorial content only by `editor`/`admin` roles | Least privilege without a bespoke API |
| ADR-005 | Property values are rows (`polymer_properties`) with provenance, not columns on `polymers` | Multiple sources/conditions per property; generic vs grade-specific |
| ADR-006 | Translations: per-entity `*_translations` tables for content; JSON message catalogs for UI | Queryable localized content + standard UI tooling |
| ADR-007 | LLM access only from Edge Functions; no keys in clients | Security requirement |

## 2. Modules (bounded contexts inside the monolith)

| Module | DB objects | Web | Mobile |
|---|---|---|---|
| identity | `user_profiles`, `organizations`, `organization_members` | auth pages, settings | auth flow |
| catalog | `polymer_categories`, `polymers`, `polymer_grades`, `property_definitions`, `polymer_properties`, `additives`, `polymer_additives` | `/polymers`, `/additives` | Discover tab |
| knowledge | `manufacturing_processes`, `process_defects`, `testing_methods`, `standards`, `testing_method_standards`, `technical_articles`, `dictionary_terms` | `/processes`, `/testing`, `/dictionary`, `/articles` | Learn tab |
| provenance | `sources`, `content_reports` | badges, report dialog | badges |
| calc | (client) `packages/calc`; saved results in `user_calculations` | `/calculators/*` | Calculate tab |
| workspace | `user_favorites`, `user_history`, `user_calculations`, `user_formulations`, `formulation_components`, `formulation_versions`, `user_notes` | `/workspace` | Workspace tab |
| ai (Phase 2) | `uploaded_documents`, `content_chunks` (vector), `ai_conversations`, `ai_messages`, `ai_usage` | `/assistant` | Assistant tab |
| billing (Phase 3) | `plans`, `subscriptions` | `/pricing`, `/settings/billing` | paywall sheet |
| admin | all of the above via role | `/admin/*` | — (web only) |

## 3. Environments

| Env | Supabase project | Web hosting | Mobile flavor | Data |
|---|---|---|---|---|
| local | `supabase start` (Docker) | `pnpm dev` | `--flavor dev` | migrations + `seed.sql` (demo-labeled) |
| development | `polywa-dev` | Vercel preview | dev | demo + test content |
| staging | `polywa-staging` | Vercel `staging` branch | staging | copy of verified production content |
| production | `polywa-prod` | Vercel production | prod | verified content only, no demo rows |

Config is environment-based: `.env.local` (git-ignored) for web, `--dart-define-from-file=env/<env>.json` for Flutter. Only `SUPABASE_URL` and the **anon** key reach clients. `SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY` exist only in server/Edge Function secrets.

## 4. CI/CD

GitHub Actions (`.github/workflows/ci.yml`):
1. `calc` — typecheck + unit tests (vitest) incl. shared vectors.
2. `web` — lint, typecheck, build.
3. `db` — spin up Postgres, apply all migrations in order, run SQL RLS tests (`supabase/tests`).
4. `mobile` — `flutter analyze` + `flutter test` (incl. shared vectors).

Deploy: merges to `main` → staging (migrations via `supabase db push` against staging); tagged releases → production after manual approval. Mobile via Fastlane/Codemagic (Phase 1 end).

## 5. Security model

- **RLS everywhere.** Public content readable when `status = 'published'`; editors/admins (via `public.has_role()`) read/write all content. User content readable/writable only by `owner_id = auth.uid()` or, when `organization_id` is set, by members of that organization.
- **Roles** live in `user_profiles.role` (`user` | `editor` | `admin`), changeable only by admins (trigger-protected), surfaced in the JWT via a custom access token hook (Phase 1) and always re-checked in SQL.
- **Storage**: bucket `user-documents` private, path `<uid>/...`, policy checks first path segment; bucket `public-media` read-only to public.
- **Rate limiting**: Edge Functions keep counters in `ai_usage`/`rate_limits`; Next.js route handlers use an IP + user token bucket (Upstash or Postgres-backed).
- **Uploads**: PDF/PNG/JPEG/CSV only, max 20 MB, virus scan hook (Phase 2).

## 6. Observability

Web: Sentry (errors) + privacy-friendly analytics (PostHog EU or Plausible). Mobile: Firebase Crashlytics + Firebase Analytics. Server: Supabase logs + Edge Function structured logs; `audit_log` table records admin content mutations.

## 7. Search and AI (Phase 2 ready)

- FTS: generated `tsvector` columns on translation tables using `english` and `turkish` configs; `search_content(q, locale)` RPC unions results with ranking and abbreviation boost.
- Semantic: `content_chunks(embedding vector(1536))` populated from **published, verified** content only. Chat flow: retrieve top-k chunks with source IDs → structured prompt → JSON output `{answer, citations[], assumptions[], uncertainty, missing_conditions[]}` → server validates every citation ID exists in the retrieved set before returning.

## 8. Backup & recovery

Supabase daily backups (Pro plan) + PITR in production; weekly logical dump to separate storage; migrations reproducible from Git; restore drill once per quarter.
