# 07 — Navigation Structure

## Information architecture (shared)

```
Home
├── Discover
│   ├── Polymers  (by category → polymer → grade)
│   ├── Additives
│   └── Compare (Phase 2)
├── Calculate
│   ├── Mixtures: density, formulation, filler %, glass fiber %, talc %, CaCO₃ %
│   ├── Colour & masterbatch: masterbatch, colour %
│   ├── Production: batch, mass/volume, percentage
│   ├── Process & QC: moisture, shrinkage, MFI/MFR utilities
│   └── Unit converter
├── Learn
│   ├── Manufacturing processes → defects
│   ├── Testing & characterization
│   ├── Recycling
│   ├── Articles
│   └── Dictionary (TR ⇄ EN)
├── Assistant (Phase 2)
└── Workspace
    ├── Favorites · Recent · Saved calculations · Formulations
    ├── Notes · Documents · AI history (Phase 2)
    └── My reports
Settings: language, units, theme, account
Admin (web only, role-gated): Dashboard · Polymers · Grades · Properties · Additives · Processes ·
  Testing · Standards · Sources · Articles · Dictionary · Translations · Reports · Users · Plans · AI usage
```

## Web routes (localized, `/en/...` and `/tr/...`)

| Route | Render | Notes |
|---|---|---|
| `/[locale]` | SSG | Home |
| `/[locale]/polymers`, `/[locale]/polymers/[slug]` | SSG/ISR | SEO pages, JSON-LD, `hreflang` alternates |
| `/[locale]/additives/[slug]`, `/processes/[slug]`, `/testing/[slug]`, `/dictionary/[term]`, `/articles/[slug]` | ISR | |
| `/[locale]/calculators`, `/[locale]/calculators/[key]` | SSG shell + client | Works without login |
| `/[locale]/search?q=` | SSR | |
| `/[locale]/workspace/*` | dynamic, auth | |
| `/[locale]/auth/*` | dynamic | |
| `/[locale]/admin/*` | dynamic, role-gated in middleware and server | noindex |

Slugs stay English across locales (stable URLs, e.g. `/tr/polymers/pa66`); localized titles in content. Desktop: left sidebar (5 pillars) + top command bar with global search (⌘K). Tablet: collapsible sidebar. Phone: bottom bar.

## Mobile (GoRouter, `StatefulShellRoute` with 5 branches)

| Tab | Root | Pushes |
|---|---|---|
| Home | `/home` | — |
| Discover | `/discover` | `/discover/polymer/:slug`, `/discover/additive/:slug` |
| Calculate | `/calculate` | `/calculate/:key` |
| Learn | `/learn` | `/learn/process/:slug`, `/learn/test/:slug`, `/learn/dictionary` |
| Workspace | `/workspace` | `/workspace/calculations`, `/workspace/formulations/:id` |
Modal routes: `/auth`, `/settings`, `/search`. Deep links: `polywa://` and universal links `https://<domain>/<locale>/...` map to the same paths.
