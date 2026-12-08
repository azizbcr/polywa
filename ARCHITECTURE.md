# Architecture

Full detail: [docs/phase0/02-TECHNICAL-ARCHITECTURE.md](docs/phase0/02-TECHNICAL-ARCHITECTURE.md) and [03-APP-STRUCTURE.md](docs/phase0/03-APP-STRUCTURE.md). Decisions: [docs/adr/](docs/adr/README.md).

## Summary

- **Modular monolith on Supabase.** PostgreSQL with RLS is the security boundary. Modules (identity, catalog, knowledge, provenance, calc, workspace, ai, billing, admin) are separated by tables, RPCs and folders, not by services.
- **Clients:** Next.js web (SEO pages via SSG/ISR, client-side calculators, admin under `/[locale]/admin`), Flutter mobile (Riverpod, GoRouter, offline calculators).
- **Shared packages:** calculator engine + vectors, design tokens, i18n catalogs. Mobile consumes them via generated Dart (`tokens.g.dart`), a Dart port verified by the same vectors, and bundled JSON catalogs.
- **Server-side code** (Next.js route handlers, Supabase Edge Functions) is the only place with service-role or LLM keys.
- **Environments:** local → development → staging → production, each its own Supabase project; config via env files, never committed.

## Data flow examples

**Polymer page (web):** `GET /tr/polymers/pa66` → ISR page → `rpc/get_polymer_detail('pa66','tr')` with anon key → RLS returns only published rows → page renders values with provenance badges, demo banner if `is_demo`.

**Calculation:** user input (strings) → locale-aware parse → engine (pure function) → `{ok, value, steps}` or `{ok:false, errors:[{field, code}]}` → UI translates codes. No network.

**AI answer (Phase 2):** client → Edge Function `ai-chat` (JWT verified, rate-limited) → retrieve `content_chunks` (published+verified or user's own documents) → LLM with structured prompt → validate JSON (citations must reference retrieved chunks) → store in `ai_messages` → client.
