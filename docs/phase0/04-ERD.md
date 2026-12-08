# 04 — Database Entity Relationship Design

PostgreSQL (Supabase). Normalized; every content table has a sibling `*_translations` table keyed
by `(entity_id, locale)` with `locale → locales.code`. Adding a language = inserting into `locales`
and adding translation rows; no schema change.

## Core catalog and provenance

```mermaid
erDiagram
  locales ||--o{ polymer_translations : "locale"
  polymer_categories ||--o{ polymer_categories : parent
  polymer_categories ||--o{ polymers : contains
  polymers ||--o{ polymer_translations : has
  polymers ||--o{ polymer_grades : "manufacturer grades"
  property_definitions ||--o{ polymer_properties : defines
  polymers ||--o{ polymer_properties : "generic values (grade_id null)"
  polymer_grades ||--o{ polymer_properties : "grade-specific values"
  sources ||--o{ polymer_properties : "provenance"
  standards ||--o{ polymer_properties : "test standard"
  sources ||--o{ polymer_grades : "TDS"
  polymers ||--o{ polymer_additives : uses
  additives ||--o{ polymer_additives : "used in"
  polymer_properties ||--o{ content_reports : "reported"
```

### `polymer_properties` — the provenance record

| Column | Purpose |
|---|---|
| `polymer_id` / `grade_id` | Exactly one scope: generic polymer (grade null) **or** a specific grade. `is_generic` is a generated column. |
| `property_id` | → `property_definitions` (key, group, canonical SI unit, value kind) |
| `value_min`, `value_max`, `value_typical`, `value_text` | Ranges and typical values; text for qualitative values (e.g. chemical resistance rating). Check: at least one present, min ≤ max. |
| `unit` | Unit as reported by the source |
| `test_standard_id`, `test_method_note` | Verified standard (FK) or free-text method when standard not verified |
| `test_temperature_c`, `test_conditions`, `specimen_conditioning` | e.g. "dry as molded", "50 % RH" |
| `source_id`, `source_locator` | Source + page/table locator |
| `revision` | Increments on edit; old rows kept via `polymer_property_revisions` (audit) |
| `verification_status` | `unverified` → `in_review` → `verified` / `disputed` / `deprecated`. Check: `verified` requires a `source_id`. |
| `is_demo` | Seed/demo rows, never shown in production UI |

## Knowledge

`manufacturing_processes` 1—N `process_defects`; `testing_methods` N—M `standards` via
`testing_method_standards`; `technical_articles`; `dictionary_terms` N—M self via
`dictionary_term_relations`; `content_references` links any published entity to `sources`.

## Identity, workspace, billing, AI

```mermaid
erDiagram
  auth_users ||--|| user_profiles : "1:1"
  organizations ||--o{ organization_members : has
  user_profiles ||--o{ organization_members : "member of"
  user_profiles ||--o{ user_favorites : saves
  user_profiles ||--o{ user_history : views
  user_profiles ||--o{ user_calculations : saves
  user_profiles ||--o{ user_formulations : owns
  organizations ||--o{ user_formulations : "shared (optional)"
  user_formulations ||--o{ formulation_components : contains
  user_formulations ||--o{ formulation_versions : snapshots
  user_profiles ||--o{ user_notes : writes
  user_profiles ||--o{ uploaded_documents : uploads
  user_profiles ||--o{ user_test_reports : records
  user_profiles ||--o{ ai_conversations : has
  ai_conversations ||--o{ ai_messages : contains
  plans ||--o{ subscriptions : "plan"
  user_profiles ||--o{ subscriptions : "personal"
  organizations ||--o{ subscriptions : "org"
```

## Ownership classes (drive RLS)

| Class | Tables | Read | Write |
|---|---|---|---|
| Public editorial | catalog, knowledge, sources, standards, dictionary | anyone if `status='published'`; editors all | editor, admin |
| Private user | favorites, history, calculations, notes, ai_* | owner | owner |
| User or org | formulations, components, versions, documents, test reports | owner; org members if `organization_id` set | owner; org admins/owners |
| Admin | content_reports (all), audit_log, plans | reporter sees own reports; admins all | insert by users (reports); admins update |

Full column-level detail: [`DATABASE.md`](../../DATABASE.md) and `supabase/migrations/`.
