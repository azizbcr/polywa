# Architecture Decision Records

| # | Decision | Status |
|---|---|---|
| 001 | Monorepo with pnpm workspaces: `apps/web`, `apps/mobile`, `packages/*`, `supabase/` | Accepted 2026-12-08 |
| 002 | Supabase (Postgres, Auth, Storage, Edge Functions) as the backend; modular monolith, no microservices in MVP | Accepted |
| 003 | Calculators are pure functions (TS `packages/calc`, Dart port in mobile) verified by one shared vector file | Accepted |
| 004 | Content reads via PostgREST + RLS; editorial writes restricted to `editor`/`admin` roles | Accepted |
| 005 | Property values stored as provenance rows (`polymer_properties`), generic vs grade-specific enforced by schema | Accepted |
| 006 | Content translations in `*_translations` tables; UI strings in shared JSON catalogs used by web and mobile | Accepted |
| 007 | LLM calls only from server-side Edge Functions; no keys in clients | Accepted |
| 008 | Mobile reads the same JSON catalogs as web (bundled assets) instead of ARB/gen-l10n, so keys never drift | Accepted |

Rationale for each is in `docs/phase0/02-TECHNICAL-ARCHITECTURE.md` §1. New decisions get a new row and, if non-trivial, a `NNN-title.md` file here.
