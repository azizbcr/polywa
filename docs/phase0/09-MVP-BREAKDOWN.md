# 09 — MVP Feature Breakdown

Legend: **M** must for MVP launch · **S** should · **L** later phase.

| Module | Feature | Priority | Acceptance criteria (summary) |
|---|---|---|---|
| Auth | Email/password, magic link, sign-out, session shared web↔mobile | M | Same account works on both; RLS denies cross-user reads (SQL test) |
| Auth | Google / Apple OAuth | S | Configured per env |
| Profile | Locale, unit system, theme | M | Persisted to `user_profiles`; UI follows |
| Polymers | Category browse, list, detail | M | All 32 spec polymers have pages; values show provenance or "no verified data" |
| Polymers | Grades (manufacturer) | M | Grade values visually distinct from generic |
| Polymers | Report inaccuracy | M | Report row created; visible in admin queue |
| Search | FTS EN + TR, abbreviation boost | M | "pa66" returns Polyamide 66 first; Turkish stemming works |
| Calculators | 15 calculators with shell | M | Unit tests for every formula; shared vectors pass in TS and Dart |
| Dictionary | TR⇄EN, categories, favorites | M | Search in either language |
| Testing | 15 method pages | M | Standard identifiers only from verified `standards` rows |
| Manufacturing | 9 process pages + defects | M | Defect → cause → remedy tables |
| Additives | 15 additive pages | S | Effects phrased conditionally |
| Recycling | Section pages | S | |
| Workspace | Favorites, recent, saved calcs | M | Owner-only access (SQL test) |
| Formulations | Create/edit/duplicate/versions, CSV export | S (MVP-lite), M in Phase 2 | Sum = 100 % validated; masses per batch |
| Admin | CRUD + workflow + reports + roles | M | Editor cannot change roles; publish blocked without source for verified values |
| i18n | EN/TR UI + content, localized routes | M | No hardcoded strings (lint rule) |
| Compare | Polymer comparison + radar | L (Phase 2) | |
| AI | Assistant with RAG | L (Phase 2) | |
| Billing | Plans, subscriptions | L (Phase 3) | Schema ready now |

## Plan entitlements (Phase 3 draft — not enforced in MVP)

| Feature | FREE | PRO | BUSINESS | ENTERPRISE |
|---|---|---|---|---|
| Polymer database & search | ✓ | ✓ | ✓ | ✓ |
| Basic calculators (all 15) | ✓ | ✓ | ✓ | ✓ |
| Dictionary, Learn | ✓ | ✓ | ✓ | ✓ |
| Saved items | 25 | unlimited | unlimited | unlimited |
| Comparison | 2 materials | 6 | 6 | custom |
| AI assistant | trial quota | ✓ | ✓ pooled | custom KB |
| Organization workspace | — | — | ✓ | ✓ |
| SSO / custom integrations | — | — | — | ✓ |

All 15 calculators stay free in the draft: they are the habit-forming hook and gating them would make FREE useless. "Advanced calculators" for PRO are future additions (e.g. cooling time estimation, multi-step compounding sheets).
