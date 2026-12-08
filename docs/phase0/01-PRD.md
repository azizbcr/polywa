# 01 — Product Requirements Document (PRD)

Status: Draft v1.0 · Phase 0 · Owner: Product
Positioning: **"The Digital Hub for Polymer Engineering."**

## 1. Problem

Polymer engineering knowledge is scattered across manufacturer TDS PDFs, paywalled standards,
textbooks, supplier portals, spreadsheets and individual experience. Engineers re-derive the same
calculations (filler loading, masterbatch let-down ratios, batch quantities) in ad-hoc spreadsheets,
and generic chatbots produce confident but unsourced property values. Students lack a bilingual
(Turkish/English) technical reference that connects theory with plant-floor practice.

## 2. Vision and pillars

A daily-use, bilingual, web + mobile engineering platform built around four pillars:

| Pillar | Promise | MVP modules |
|---|---|---|
| LEARN | Understand polymer and materials science | Testing knowledge, manufacturing knowledge, dictionary |
| DISCOVER | Explore polymers, additives, processes, properties | Polymer database, search |
| CALCULATE | Perform engineering calculations correctly | Calculator engine (15 calculators) |
| ENGINEER | Solve technical problems with tools + AI | Formulations, comparison, AI assistant (Phase 2) |

## 3. Personas

| Persona | Context | Top jobs-to-be-done |
|---|---|---|
| **Elif — polymer engineering student** (TR, mobile-first) | Studies for exams, prepares lab reports | Look up a polymer's family/structure, translate terms TR↔EN, understand DSC/TGA |
| **Mark — compounding process engineer** (EN, desktop at work, phone on floor) | Runs twin-screw lines | Calculate talc/GF loadings, masterbatch ratios, batch quantities; troubleshoot defects |
| **Ayşe — QC engineer** | Incoming material inspection, MFI and density tests | Check test method principles, interpret results, track MFI drift (Phase 4) |
| **Daniel — R&D materials engineer** | Material selection for automotive parts | Compare PA6 vs PA66 with provenance, read grade-specific TDS data |
| **Admin / technical editor** | Polywa content team | Add polymers, properties with sources, review reported inaccuracies, manage translations |

## 4. Goals and non-goals

### Goals (MVP, Phase 1)
1. A trustworthy polymer database where **every numeric value carries provenance** (source, test method, conditions, verification status) or is visibly marked "not yet sourced".
2. Correct, unit-tested engineering calculators with explicit percentage bases.
3. Full English and Turkish UI with localized web routes; English is first-class.
4. Admin panel so editors grow content without code changes.
5. Shared auth between web and mobile (Supabase Auth).

### Non-goals (MVP)
- Payments and paywalls (Phase 3; only plan scaffolding exists).
- AI assistant, RAG, PDF upload (Phase 2; schema prepared).
- Property *prediction* of compounds. Mixture arithmetic is never presented as compound performance.
- Reproducing ASTM/ISO standard text.

## 5. Functional requirements (MVP)

### FR-1 Authentication & accounts
- Email/password and magic link via Supabase Auth; OAuth (Google, Apple) as configuration.
- Profile: display name, locale (en/tr), unit system preference (SI default), role (user, editor, admin).
- Account deletion request (GDPR/KVKK).

### FR-2 Polymer database
- Category tree (commodity, engineering, high-performance, thermoset, elastomer, biopolymer).
- Polymer detail page: identity (name, abbreviation, family, structure/repeat unit, thermoplastic/thermoset, amorphous/semi-crystalline), property groups (mechanical, thermal, electrical, physical, chemical resistance, UV), processing, applications, pros/cons, recycling, references.
- **Generic vs grade-specific separation**: generic polymer values and manufacturer grade values are different entities and are displayed with different badges.
- Multiple values per property allowed (different sources/conditions); UI shows all, never silently averages.
- Missing data shown as "No verified data yet", never as 0 or blank-that-looks-like-0.
- Report an inaccuracy on any value (logged-in users).

### FR-3 Search
- Full-text search (PostgreSQL `tsvector`, per-language config) across polymers, additives, processes, tests, dictionary terms.
- Abbreviation exact-match boosting (e.g. "PA66" → Polyamide 66 first).

### FR-4 Engineering calculators (15)
Density (rule of mixtures), mass/volume, percentage, formulation, filler %, glass fiber %, talc %, CaCO₃ %, masterbatch (let-down ratio), colour %, moisture, shrinkage, MFI/MFR utilities, unit converter, batch production.
Each calculator has: inputs, unit selection, validation, formula explanation, result, intermediate steps, reset, copy result. Each percentage input declares its **basis**: `% of total mixture` or `phr / % relative to base resin`.

### FR-5 Technical dictionary
TR↔EN terms, definitions in both languages, related terms, example sentences, category filter, favorites.

### FR-6 Testing knowledge
Pages for MFI/MFR, density, tensile, flexural, Izod, Charpy, Shore A/D, DSC, TGA, FTIR, SEM, ash content, colour measurement, rheology: purpose, principle, equipment, sample prep, procedure overview, parameters, interpretation, typical errors, **standard references (only verified identifiers stored in the `standards` table)**.

### FR-7 Manufacturing knowledge
Process pages (injection molding, extrusion, twin-screw compounding, blow molding, thermoforming, rotational, compression, transfer, composite processing) with defects → root causes → troubleshooting tables.

### FR-8 Admin panel
CRUD for polymers, categories, grades, properties (with provenance), additives, processes, test methods, standards, sources, articles, dictionary terms, translations; review queue for inaccuracy reports; user role management; editorial workflow `draft → in_review → published`.

### FR-9 Workspace (MVP-lite)
Favorites, recently viewed, saved calculations, saved formulations. (Notes, documents, AI history in Phase 2.)

## 6. Non-functional requirements

| Area | Requirement |
|---|---|
| Accuracy | No fabricated values, references or standard numbers. Seed/demo data is labeled `is_demo = true` and shown with a "Demo data" banner; production builds refuse to show demo rows unless `NEXT_PUBLIC_SHOW_DEMO=true`. |
| Performance | Public pages LCP < 2.5 s on 4G; SSG/ISR for public content. Calculator interactions < 50 ms (pure client-side). |
| Accessibility | WCAG 2.2 AA contrast, keyboard navigation, screen-reader labels on all inputs and tables. |
| Security | RLS on every table; service-role key only in server environments; uploads restricted by MIME/size; rate limiting on auth and AI endpoints. |
| i18n | No user-facing strings in business logic; calculators return error *codes* translated by the UI. |
| Reliability | Daily backups (Supabase PITR on paid plan); migrations in Git; CI runs tests on every PR. |
| Privacy | Private user content never readable by other users; organization content only by members. |

## 7. Success metrics

- **Activation**: % of new users who complete one calculation or open 3 polymer pages in first session (target 40%).
- **Retention**: W4 retention of engineers (target 25%).
- **Trust**: share of displayed numeric values with `verification_status = verified` (target 90% at public launch).
- **Content velocity**: published verified polymer pages per week by editors.
- **Quality**: open inaccuracy reports older than 14 days (target 0).

## 8. Monetization readiness (Phase 3)

Plans: FREE, PRO, BUSINESS, ENTERPRISE (see `09-MVP-BREAKDOWN.md`). The schema carries `plans`, `subscriptions` and an entitlement check function so features can be gated later without schema rework. MVP gates nothing behind payment.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Content sourcing is slow; database looks empty | Launch with fewer polymers but fully sourced; show transparent "coverage" indicators |
| Licensing of standards and TDS | Store identifiers, summaries in own words, and links; never full text |
| Ambiguous percentages cause real production errors | Mandatory basis selector + worked intermediate steps + unit tests |
| AI hallucinations (Phase 2) | RAG over verified content only; citation-required output schema; refusal when no source |
| Two client codebases drift | Shared design tokens, shared i18n keys, calculator test vectors shared between TS and Dart |

## 10. Open questions for the founder

1. Brand assets: is there an existing logo/wordmark? (Placeholder wordmark used until provided.)
2. Content team: who are the initial technical editors, and which sources (TDS libraries, books) are licensed?
3. Hosting region preference for Supabase (EU — Frankfurt recommended for TR/EU users and GDPR/KVKK).
4. Domain name(s) for web (e.g. polywa.com) — affects SEO and auth redirect configuration.
