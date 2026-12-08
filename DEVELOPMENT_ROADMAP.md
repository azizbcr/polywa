# Development roadmap

Task-level plan with dependencies: [docs/phase0/10-TASK-LIST.md](docs/phase0/10-TASK-LIST.md). MVP scope: [docs/phase0/09-MVP-BREAKDOWN.md](docs/phase0/09-MVP-BREAKDOWN.md).

| Phase | Goal | Key deliverables | Exit criteria |
|---|---|---|---|
| **0 — Foundation** ✅ | Requirements, architecture, schema, repo | Phase 0 docs, monorepo, migrations + RLS tests, calculator engine, web + mobile shells | All automated tests green; Supabase projects + Git remote created (pending founder) |
| **1 — MVP** | Useful daily tool in EN/TR | Auth, polymer DB + search, details with provenance, dictionary, 15 calculators (web + mobile), testing & manufacturing knowledge, admin panel, workspace-lite | 32 polymer pages with sourced values; editors publish without developers; E2E tests for auth, calc save, admin publish |
| **2 — Engineering intelligence** | Decision support | Comparison + radar, formulations with versions/export, AI assistant with RAG and citations, PDF/TDS upload & analysis, full workspace | Assistant answers cite Polywa sources; refuses when no source |
| **3 — Commercialization** | Revenue | Subscriptions (FREE/PRO/BUSINESS/ENTERPRISE), payments, organization accounts, analytics, launch | Paying users; free tier remains genuinely useful |
| **4 — Global ecosystem** | Platform | More languages, Polywa Academy, partner content, public API, QC dashboards (MFI/density/colour trends), enterprise integrations | |

## Milestone discipline
For each module: purpose → user flow → data model → API → UI → acceptance criteria → implement → test → document → update PROJECT_STATUS.md and CHANGELOG.md.
