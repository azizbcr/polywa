# 05 — API Architecture

Three layers, chosen by trust level:

| Layer | Used for | Auth | Where |
|---|---|---|---|
| **PostgREST (auto API over tables/views)** | Reading published content; user-owned CRUD (favorites, calculations, formulations) | anon key + user JWT; enforced by RLS | Web + mobile via `supabase-js` / `supabase_flutter` |
| **Postgres RPC functions** | Multi-table reads and transactional writes: search, polymer detail aggregate, save formulation version, compare | same; `security invoker` unless noted | Web + mobile |
| **Server endpoints** (Next.js route handlers, Supabase Edge Functions) | Anything requiring secrets, rate limiting or side effects: AI chat, document ingestion, admin bulk ops, webhooks (payments) | user JWT verified server-side; service role used internally | Web server / Edge runtime |

## Versioning
RPCs are namespaced by schema `api` in the future (`api.v1_*`) once external API access is sold (Phase 4). For MVP, RPCs live in `public` with stable names; breaking changes → new function name.

## MVP endpoints

### Content (read)
| Call | Description |
|---|---|
| `GET /rest/v1/polymer_categories?select=*,polymer_category_translations(*)` | Category tree |
| `rpc/list_polymers(p_locale, p_category_slug?, p_limit, p_offset)` | Localized list with abbreviation, family, structure class, morphology |
| `rpc/get_polymer_detail(p_slug, p_locale)` | JSON: identity, translations (fallback to `en`), properties grouped with provenance, grades, references |
| `rpc/search_content(p_query, p_locale, p_limit)` | Ranked union over polymers, additives, processes, tests, dictionary |
| `rpc/compare_polymers(p_polymer_ids uuid[], p_locale)` (Phase 2) | Property matrix with explicit `null` for unavailable and `comparable=false` when conditions differ |

### User content
| Call | Description |
|---|---|
| `POST/DELETE /rest/v1/user_favorites` | Toggle favorite (`entity_type`, `entity_id`) |
| `POST /rest/v1/user_history` | Record view (client throttled) |
| `POST /rest/v1/user_calculations` | Save `{calculator_key, calc_version, inputs, result}` |
| `rpc/save_formulation(p_formulation jsonb)` | Upsert formulation + components, append `formulation_versions` snapshot atomically |
| `POST /rest/v1/content_reports` | Report inaccuracy |

### Server (secret-bearing)
| Endpoint | Phase | Notes |
|---|---|---|
| `POST /functions/v1/ai-chat` | 2 | Body `{conversation_id?, message, locale}`; RAG; returns `{answer, citations[], assumptions[], uncertainty, missing_conditions[]}`; rate-limited per plan |
| `POST /functions/v1/ingest-document` | 2 | Triggered on upload; extracts text, chunks, embeds into private chunk scope |
| `POST /api/admin/*` (Next.js) | 1 | Bulk import (CSV of property values with provenance), publish workflow, role changes |
| `POST /api/webhooks/billing` | 3 | Payment provider webhooks, signature verified |

## Conventions
- JSON fields `snake_case`; timestamps ISO-8601 UTC; numbers in SI unless `unit` field says otherwise.
- Errors: PostgREST codes pass through; server endpoints return `{error: {code, message_key}}` where `message_key` is an i18n key, never a localized string.
- Pagination: `limit`/`offset` for MVP; keyset pagination for history tables.
- Idempotency: server POSTs accept `Idempotency-Key` header (Phase 2).
