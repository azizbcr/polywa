# 10 — Development Task List with Dependencies

IDs are referenced in `PROJECT_STATUS.md`. `→` = depends on.

## Phase 0 — Foundation

| ID | Task | Depends on | Status |
|---|---|---|---|
| P0-01 | Phase 0 deliverables (this folder) | — | ✅ |
| P0-02 | Monorepo scaffold (pnpm workspaces, editorconfig, CI) | P0-01 | ✅ |
| P0-03 | Design tokens package + generators (CSS, Dart) | P0-02 | ✅ |
| P0-04 | i18n catalogs EN/TR + ARB generator | P0-02 | ✅ |
| P0-05 | DB migrations: foundation, catalog/provenance, knowledge, workspace, AI/billing, search | P0-01 | ✅ |
| P0-06 | RLS test suite runnable on plain Postgres (auth stub) | P0-05 | ✅ |
| P0-07 | Calculator engine (TS) + unit tests + shared vectors | P0-02 | ✅ |
| P0-08 | Next.js app shell: localized routing, theme, layout, calculators UI | P0-03, P0-04, P0-07 | ✅ |
| P0-09 | Flutter app shell: router, theme, l10n, calculators (Dart port + tests) | P0-03, P0-04, P0-07 | ✅ code / ⏳ needs local Flutter run |
| P0-10 | Create Supabase projects dev/staging/prod | founder credentials | ⏳ blocked |
| P0-11 | Remote Git repository + CI enabled | founder GitHub | ⏳ blocked |

## Phase 1 — MVP

| ID | Task | Depends on |
|---|---|---|
| M-01 | Supabase Auth wiring web (SSR cookies) + mobile | P0-10, P0-08, P0-09 |
| M-02 | Profile settings (locale, units, theme) | M-01 |
| M-03 | Polymer list/detail pages reading RPCs (web) | P0-05, P0-10 |
| M-04 | Polymer screens (mobile) | M-03 |
| M-05 | Search RPC UI + ⌘K | M-03 |
| M-06 | Admin: auth guard, polymers/properties CRUD with provenance form | M-01, M-03 |
| M-07 | Admin: sources & standards management, verification workflow | M-06 |
| M-08 | Content sourcing sprint: verified data for 32 polymers (editorial, not engineering) | M-07 |
| M-09 | Dictionary (web + mobile) | M-03 |
| M-10 | Testing & manufacturing pages | M-07 |
| M-11 | Workspace: favorites, history, saved calculations | M-01 |
| M-12 | Formulations MVP-lite (save, versions, CSV) | M-11, P0-07 |
| M-13 | Reports queue (user + admin) | M-06 |
| M-14 | Observability: Sentry web, Crashlytics mobile | P0-10, Firebase project |
| M-15 | E2E tests (Playwright web, integration_test mobile) for auth, calc save, admin publish | M-01..M-13 |
| M-16 | Store listings, privacy policy, KVKK/GDPR texts | M-15 |

## Phase 2+ (summary)
Compare (→ M-08), AI assistant/RAG (→ M-08, LLM key), PDF upload/TDS analysis (→ storage, AI), full workspace (notes/docs), subscriptions & payments (Phase 3), org workspaces, QC dashboards and API (Phase 4).

## Critical path
P0-10 (Supabase) → M-01 → M-06 → M-07 → **M-08 (content)** → launch. Content sourcing is the longest pole; editorial work should start as soon as M-07 exists.
