# Changelog

All notable changes to this project. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Additives & compounding (Module 7), web `/[locale]/additives` + mobile: 15 draft guides (glass and carbon fibre, talc, CaCO₃, EPDM/EPR, EVA, impact modifiers, compatibilizers, antioxidants, UV stabilisers, flame retardants, lubricants, plasticizers, processing aids, masterbatches). Each lists why it is used, a qualitative effect per area (stiffness, impact, tensile, heat, density, processing, dimensional stability, chemical resistance: up/down/depends/little vs the same polymer without the additive), what the effect depends on, pitfalls, and links to polymers, tests, calculators and glossary.
- Recycling (Module 8), web `/[locale]/recycling` + mobile: mechanical and chemical routes, the mechanical chain step by step (sorting, grinding, washing, drying, extrusion/degassing/filtration, pelletising), guides for rPP, rPE, rPET, rABS, rPA, troubleshooting (contamination, incompatibility, degradation, MFI variation, moisture, odour) and a QC checklist linked to test methods. All draft; a test rejects numbers with units and standard numbers.
- Polymer pages (web + mobile) link to common additives and the matching recycling guide; both sections are in the "More" menu and the home tools.
- Formulation management (Module 4), `/[locale]/formulations`: build recipes with any number of components on an explicit basis (% of total or phr, with resin flags), switch basis without changing the mixture (rounded to 4 decimals, 100-constraint kept exact), component notes, reorder. Batch weights via the calc engine (good output per batch, number of batches, expected loss, weighing resolution, kg/g/lb) with intermediate steps. Save, duplicate, delete; every save is a version with an optional note; version history with "load into editor" and a version comparison (components matched by name, compared as % of total, other field changes listed). CSV export (TR: `;` + decimal comma, UTF-8 BOM, formula-injection guard) and a print sheet for PDF. Works without login in localStorage; when signed in it saves to Supabase, and browser-only recipes can be copied to the account. Mass bookkeeping only; the UI says it does not predict compound properties. Logic in `lib/formulations` with 16 unit tests.
- Migration 0009: `user_formulations.basis` + `batch_settings`, `formulation_components.is_resin` + `amount` (as typed) + `note`; `save_formulation` stores them, validates phr resin parts, supports `duplicated_from`, and snapshots the full recipe per version. Legacy payloads still work. DB tests in `supabase/tests/20_formulations.sql`.
- Material comparison (Module 2), `/[locale]/compare?p=a,b`: choose 2–4 polymers (selection lives in the URL, shareable), property table grouped mechanical → thermal → chemical → others, each cell with verification badge, explicit "data unavailable" cells and a per-row reason when a property is not comparable (incomplete, condition-dependent, qualitative, unit mismatch, different test conditions, unverified). SVG radar plots only rows where every polymer has a verified generic numeric value in the same unit and conditions (min. 3 axes), scaled within the selection, with marker shapes + legend + values table. No ranking anywhere. Logic in `lib/compare` with 14 unit tests. "Compare" in the nav and on polymer pages; locale switch keeps the query string.
- `packages/content`: bilingual starter content, all labelled *draft* until editor review: 60 glossary terms, 9 manufacturing process guides, 15 test-method guides, overviews for all 32 seed polymers. Qualitative only; a test rejects numbers with property units and checks EN/TR parity and cross-links. Standard numbers intentionally omitted.
- Web: new sections Glossary (bilingual search, category filter, A–Z incl. Turkish letters), Manufacturing (`/processes`), Test methods (`/test-methods`); polymer pages show overview, strengths, limits, applications and processes.
- Web design refresh: IBM Plex Sans / Plex Sans Condensed, polymer "chart" of element-style tiles coloured by structure class (home + /polymers), section index on home, placeholder chain logo, no all-caps labels.
- Web auth (M-01): email/password sign-in and sign-up, magic link, `/auth/callback` code exchange (same-site redirects only), sign-out, session refresh in `proxy.ts`. Account menu is client-side so public pages stay static.
- Admin skeleton (M-06 start): `/[locale]/admin` with server-side role gate (editor/admin from `user_profiles`), polymer overview incl. drafts, demo flags and value counts.
- i18n: `auth.*` and `admin.*` keys (EN/TR, 381 keys).
- Admin content forms (M-06/M-07): sources (create/list, publish), polymer identity + EN/TR translations + publish status, property values with full provenance (scope generic/grade, min/typical/max/text, unit as reported, test temperature/conditions/conditioning, verified standard or method note, source + locator) and status workflow (review → verified/disputed/deprecated, delete). Database constraints remain the gatekeeper (e.g. no verification without a source); self-verified values are flagged.
- Migration 0008: explicit Data API grants for new Supabase projects (with an RLS-enabled assertion).
- CI: Flutter analyze tolerates upstream `material_ui` deprecation infos; mobile uses `publishableKey`.

## [0.1.0] — 2026-12-08 — Phase 0 foundation

### Added
- Phase 0 deliverables in `docs/phase0/` (PRD, architecture, app structure, ERD, API, user journeys, navigation, design system, MVP breakdown, task list).
- Monorepo (pnpm workspaces) with CI workflow for packages, web, database and mobile.
- Supabase schema: 7 migrations covering identity, organizations, provenance-first catalog, knowledge, workspace, AI and billing readiness, full-text search (EN/TR), storage policies; RLS on every table.
- SQL test suite (`supabase/tests`) for RLS isolation, provenance constraints, search and the demo release guard.
- `@polywa/calc`: 15 calculators with validation, explicit percentage basis, intermediate steps; 40 unit tests and shared vectors.
- `@polywa/design-tokens` with CSS/Dart generation and WCAG contrast check; `@polywa/i18n` EN/TR catalogs (293 keys) with parity check.
- Web: Next.js 16 app with `/en` and `/tr` routes, light/dark theme, all 15 calculators, polymer list/detail pages reading Supabase.
- Mobile: Flutter app shell (Riverpod, GoRouter, tokens theme, shared catalogs), Dart engine port tested against the same vectors, 12 calculators, polymer list.
- Demo seed (clearly labelled, no property values).
