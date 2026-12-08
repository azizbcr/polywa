# Project status

_Last updated: 2026-12-08_

**Phase:** 0 complete → starting Phase 1 (MVP).

## Done and verified
| Area | Verification |
|---|---|
| Calculator engine (15 calculators) | 40 vitest tests pass (incl. 25 shared vectors) |
| Database schema + RLS | `supabase/tests/run.sh` passes on PostgreSQL 16 + pgvector |
| Design tokens | All 20 text/background pairs meet WCAG AA (script) |
| i18n | EN/TR parity check passes (293 keys) |
| Web app | `tsc` clean, 5 form tests pass, `next build` succeeds (39 static pages); pages render in EN and TR |

## Done but not yet verified
| Area | Why | Next step |
|---|---|---|
| Flutter app and Dart engine | No Flutter SDK on the build machine | `cd apps/mobile && flutter create . --platforms=android,ios && flutter analyze && flutter test` |
| Polymer pages against a live API | No Supabase project yet | Create dev project, run migrations + seed, set web env |

## Blocked on founder
| Need | For |
|---|---|
| Supabase projects (dev, staging, prod) — region EU (Frankfurt) recommended | Auth, content, all Phase 1 data features |
| Git remote (GitHub repo) | CI, collaboration, deployments |
| Firebase projects (Android/iOS apps) | Crashlytics, analytics, push notifications |
| LLM provider account + API key (server-side only) | Phase 2 assistant |
| Domain name, brand assets (logo) | SEO, auth redirects, store listings |
| Initial technical editors + licensed sources | Content sourcing (critical path) |

## Phase 1 progress
- M-01 web auth: built, typecheck + build pass; needs a live Supabase project to test end to end.
- Supabase dev project live (prdjulaudvurapkcnpyi): schema, demo seed, grants verified from the browser (reads, TR search, RLS denial of anonymous writes).
- M-06/M-07 admin: sources, polymer editing, property values with provenance and verification workflow. Built, typecheck/build pass; needs a first live run by an admin account.
- Mobile: first CI run compiled the Flutter code with 0 errors (14 deprecation infos: Flutter is moving Material to `material_ui`; migration to schedule).

## Next up (Phase 1)
M-01 auth wiring → M-03 polymer pages on live data → M-06/M-07 admin with provenance forms → M-08 content sourcing sprint. See [docs/phase0/10-TASK-LIST.md](docs/phase0/10-TASK-LIST.md).
