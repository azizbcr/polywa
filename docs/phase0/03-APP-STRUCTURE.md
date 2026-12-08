# 03 — Web and Mobile Application Structure

## Monorepo

```
polywa/
├── apps/
│   ├── web/                     Next.js (App Router) + TS + Tailwind
│   └── mobile/                  Flutter (Riverpod, GoRouter)
├── packages/
│   ├── calc/                    Pure TS calculator engine + shared test vectors
│   ├── design-tokens/           tokens.json → CSS variables + Dart theme constants
│   └── i18n/                    en.json / tr.json UI catalogs (source of truth)
├── supabase/
│   ├── config.toml
│   ├── migrations/              ordered SQL migrations
│   ├── tests/                   SQL RLS tests
│   └── seed.sql                 DEMO data only (is_demo = true)
├── docs/phase0/                 the ten Phase 0 deliverables
├── docs/adr/                    architecture decision records
└── README, ARCHITECTURE, DATABASE, API, DEVELOPMENT_ROADMAP, CHANGELOG, PROJECT_STATUS
```

## Web (`apps/web`)

```
src/
├── app/
│   └── [locale]/                     en | tr  (localized routing, hreflang)
│       ├── layout.tsx                html lang, theme, header/footer
│       ├── page.tsx                  home: pillars + quick tools
│       ├── polymers/                 list (SSG) and [slug] detail (ISR)
│       ├── additives/ processes/ testing/ dictionary/ articles/
│       ├── calculators/              index + [calculator] (client components)
│       ├── search/
│       ├── workspace/                (auth) favorites, history, saved calcs, formulations
│       ├── auth/                     sign-in, sign-up, callback
│       └── admin/                    (role: editor/admin) content CRUD, reports, users
├── components/
│   ├── ui/                           Button, Input, Select, Table, Badge, Card, Tabs, Dialog
│   ├── calc/                         CalculatorShell, Steps, ResultPanel
│   └── content/                      PropertyTable, ProvenanceBadge, DemoBanner
├── lib/
│   ├── supabase/                     server.ts, client.ts (anon), admin.ts (service, server-only)
│   └── calculators/registry.ts       UI metadata per calculator
├── i18n/                             routing.ts, request.ts (next-intl)
└── middleware.ts                     locale negotiation + Supabase session refresh
```

Desktop productivity: persistent left sidebar (modules), top command bar (search, ⌘K), dense tables with sticky headers, multi-column comparison, keyboard-first calculators. Below 1024 px the sidebar collapses to a drawer; below 640 px it becomes a bottom bar mirroring mobile.

## Mobile (`apps/mobile`)

```
lib/
├── main.dart                         bootstrap (env, Supabase, Firebase, ProviderScope)
├── app.dart                          MaterialApp.router, theme, localization
├── core/
│   ├── config/env.dart               --dart-define values
│   ├── router/app_router.dart        GoRouter + StatefulShellRoute (5 tabs)
│   ├── theme/                        tokens.dart (generated), app_theme.dart
│   └── l10n/                         ARB files (generated from packages/i18n)
├── features/
│   ├── home/  discover/  calculators/  learn/  workspace/  auth/  settings/
│   │   └── <feature>/{data,domain,presentation}
└── shared/widgets/
test/                                 unit tests incl. shared calculator vectors
```

State: Riverpod (`flutter_riverpod` + code-gen later). Data: repository per feature wrapping `supabase_flutter`. Offline: Hive boxes for favorited polymers and saved calculations; calculators are fully offline.
