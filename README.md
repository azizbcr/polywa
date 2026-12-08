# POLYWA — The Digital Hub for Polymer Engineering

Bilingual (English / Turkish) web and mobile platform for polymer engineering: a provenance-first
polymer database, engineering calculators, testing and manufacturing knowledge, and (Phase 2) a
source-grounded AI assistant.

> **Status:** Phase 0 complete, Phase 1 (MVP) foundations in place. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Repository

| Path | What |
|---|---|
| `apps/web` | Next.js 16 + TypeScript + Tailwind 4, localized routes `/en`, `/tr` |
| `apps/mobile` | Flutter (Riverpod, GoRouter), Android + iOS |
| `packages/calc` | Calculator engine (pure TS) + shared test vectors used by web **and** mobile |
| `packages/design-tokens` | Colour/typography/spacing tokens → CSS variables + Dart constants, WCAG contrast check |
| `packages/i18n` | UI string catalogs (`en.json` is the reference, `tr.json`), parity check |
| `supabase/` | SQL migrations, RLS tests, demo seed |
| `docs/phase0/` | PRD, architecture, app structure, ERD, API, journeys, navigation, design system, MVP breakdown, task list |

## Quick start

Requirements: Node 22, pnpm 10, PostgreSQL 16 client (for DB tests), Flutter stable (mobile), Supabase CLI + Docker (local backend).

```bash
pnpm install
pnpm test                     # calc engine, web form tests, token contrast, i18n parity
pnpm --filter @polywa/web dev # http://localhost:3000 → /en
```

The web app runs without a backend: calculators work fully offline; content pages explain that
the database is not connected. To connect content:

```bash
supabase start                # local Postgres/Auth/Storage (Docker)
supabase db reset             # applies supabase/migrations + seed.sql (DEMO data)
cp apps/web/.env.example apps/web/.env.local   # fill URL + ANON key printed by `supabase start`
```

Database tests without Supabase (plain Postgres 16 with pgvector):

```bash
PGHOST=localhost PGUSER=postgres supabase/tests/run.sh
```

Mobile: see [apps/mobile/README.md](apps/mobile/README.md).

## Principles that are enforced in code

- **No fabricated data.** Seed data has identities/classifications only, flagged `is_demo`, and a release guard (`assert_no_demo_published()`) blocks production. Property values can only be `verified` with a source.
- **No ambiguous percentages.** Every percentage input declares `% of total` or `phr`; results show both.
- **No secrets in clients.** Only the Supabase URL and anon key reach browsers/apps; service-role and LLM keys live in server/Edge Function secrets.
- **RLS on every table.** Covered by `supabase/tests/10_rls.sql`.

## Documentation

[ARCHITECTURE.md](ARCHITECTURE.md) · [DATABASE.md](DATABASE.md) · [API.md](API.md) · [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md) · [PROJECT_STATUS.md](PROJECT_STATUS.md) · [docs/CONTENT_GUIDELINES.md](docs/CONTENT_GUIDELINES.md)
