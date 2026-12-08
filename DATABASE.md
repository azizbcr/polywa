# Database

PostgreSQL on Supabase. Source of truth: `supabase/migrations/` (applied in filename order). ERD and ownership classes: [docs/phase0/04-ERD.md](docs/phase0/04-ERD.md).

## Migrations

| File | Contents |
|---|---|
| `…0100_foundation.sql` | extensions, enums, `locales`, `user_profiles` (+ sign-up trigger, role-change guard), `organizations`, `organization_members`, role helpers (`is_editor`, `is_admin`, `is_org_member`, `is_org_admin`), `audit_log` |
| `…0200_catalog_provenance.sql` | `sources`, `standards`, `polymer_categories`, `polymers`, `polymer_grades`, `property_definitions`, `polymer_properties` (provenance + integrity trigger + audit), `additives`, `polymer_additives`, all `*_translations` |
| `…0300_knowledge.sql` | `manufacturing_processes`, `process_defects`, `testing_methods`, `testing_method_standards`, `technical_articles`, `dictionary_terms` (+ relations), `content_references`, `content_reports` |
| `…0400_workspace.sql` | `user_favorites`, `user_history`, `user_calculations`, `user_formulations`, `formulation_components`, `formulation_versions`, `user_notes`, `uploaded_documents`, `user_test_reports`, RPC `save_formulation` |
| `…0500_ai_billing.sql` | pgvector, `content_chunks`, `ai_conversations`, `ai_messages`, `ai_usage`, `plans` (draft entitlements), `subscriptions`, `current_plan()` |
| `…0600_search_rpc_storage.sql` | generated `tsvector` columns (EN/TR configs), `search_content()`, `get_polymer_detail()`, `assert_no_demo_published()`, storage buckets + policies |
| `…0700_reference_data.sql` | 30 `property_definitions` with EN/TR names (definitions only — **no values**) |
| `seed.sql` | DEMO: 6 categories, 32 polymer identities, 9 processes, 15 test methods, 12 dictionary terms. `is_demo = true`. No values, sources or standards. |

## Integrity rules enforced in SQL

- `polymer_properties`: at least one value; `min ≤ max`; numeric values need a unit; `verified` requires `source_id`, `verified_by`, `verified_at`; a grade must belong to the same polymer; verified values may only cite verified standards; changing value/unit/source/conditions bumps `revision` and drops `verified` back to `in_review`; every change is audited.
- `standards.is_verified` requires who/when.
- `user_profiles.role` can only be changed by admins (trigger).
- `uploaded_documents.storage_path` must start with the owner's id; MIME and 20 MB limits.
- `save_formulation` requires components summing to 100 % of total and writes a version snapshot atomically.

## RLS model

| Class | Read | Write |
|---|---|---|
| Editorial content | everyone if `status = 'published'`; editors/admins all | editors/admins |
| Translations / child rows | inherit parent's published status | editors/admins |
| Private user data | owner | owner |
| Owner-or-organization data | owner, org members | owner, org admins |
| Reports | reporter (own), editors | insert by any signed-in user; editors update |
| AI messages, chunks, subscriptions | owner / org | service role only (Edge Functions, webhooks) |

## Testing

`supabase/tests/run.sh` builds a scratch database on plain PostgreSQL 16 (+pgvector), applies a minimal `auth` stub (`00_auth_stub.sql`, never applied to Supabase), all migrations and the seed, then runs `10_rls.sql`: cross-user isolation, role-escalation guard, editorial write denial, search ranking (abbreviation boost, Turkish stemming), locale fallback, provenance constraints, re-verification on edit, audit trail, and the demo release guard.

## Conventions

UUID primary keys (`gen_random_uuid()`), `timestamptz`, `snake_case`, slugs `^[a-z0-9-]+$`, enums for closed sets, `text + check` for small sets likely to change. New migration = new timestamped file; never edit an applied migration.

## Backups

Production: Supabase daily backups + PITR; weekly `pg_dump` to separate storage; quarterly restore drill.
