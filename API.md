# API

Design: [docs/phase0/05-API-ARCHITECTURE.md](docs/phase0/05-API-ARCHITECTURE.md).

## Implemented (Phase 0)

| Call | Type | Auth | Notes |
|---|---|---|---|
| `rpc/search_content(p_query, p_locale='en', p_limit=20)` | SQL function, `security invoker` | anon / user | Returns `(entity_type, slug, title, snippet, rank)`; abbreviation exact match +10, dictionary exact term +5; dictionary searched across all locales |
| `rpc/get_polymer_detail(p_slug, p_locale='en')` | SQL function, `security invoker` | anon / user | JSON `{polymer, translation (falls back to en), properties[] with source/standard/verification, grades[]}` |
| `rpc/save_formulation(p jsonb)` | SQL function, `security invoker` | user | Upsert + replace components + version snapshot; errors `components_required`, `components_must_sum_to_100` (22023), `formulation_not_found_or_forbidden` (42501) |
| `rpc/current_plan()` | SQL function | user | `free` unless an active subscription exists |
| `rpc/assert_no_demo_published()` | SQL function | service role only | Release guard |
| PostgREST tables | REST | per RLS | e.g. `GET /rest/v1/polymers?select=slug,abbreviation,polymer_translations(locale,name)` |

## Calculator engine (in-process, not HTTP)

`@polywa/calc` exports pure functions; every function returns `{ ok: true, value, steps[] } | { ok: false, errors: [{ field, code }] }`.

| Function | Input (summary) |
|---|---|
| `normalizeComposition` | `{ basis: 'percent_of_total' \| 'phr', components: [{ label, amount, isResin? }] }` |
| `mixtureDensity` | `{ components: [{ label, percentOfTotal, density (g/cm³) }] }` |
| `formulation` | composition + `batchMass` |
| `fillerFromMasses` | `{ resinMass, fillerMass, resinDensity?, fillerDensity? }` |
| `fillerForTarget` | `{ target, basis, known: { kind: 'total' \| 'resin', mass } }` |
| `batchProduction` | composition + `{ batchMass, numberOfBatches, lossPercent?, resolution? }` |
| `masterbatch` | `{ targetActivePercent, masterbatchActivePercent, batchMass? }` |
| `colorDosage` | `{ dosage, basis, batchMass? }` |
| `percentage` | `{ mode: 'part_of_whole' \| 'percent_of_value' \| 'change', … }` |
| `massVolume` | exactly two of `{ mass (g), volume (cm³), density (g/cm³) }` |
| `moisture`, `waterToRemove` | wet/dry masses; mass + initial/target wet-basis % |
| `shrinkage` | `{ mode: 'measure', moldDimension, partDimension }` or `{ mode: 'mold_size', partDimension, shrinkagePercent }` |
| `mfr` | `mvr_to_mfr`, `mfr_to_mvr` (with melt density), `from_cuts` |
| `convert` | `{ quantity, value, from, to }` |

Error codes are i18n keys under `errors.*`.

## Planned

`compare_polymers` RPC (Phase 2), Edge Functions `ai-chat`, `ingest-document`, `embed-content` (Phase 2), `/api/admin/*` route handlers (Phase 1, M-06), `/api/webhooks/billing` (Phase 3).
