# 08 — Design System Specification

Source of truth: `packages/design-tokens/tokens.json` → generated CSS variables (web) and `tokens.dart` (mobile).

## Principles
1. **Data first** — tables and numbers are the hero; chrome is quiet.
2. **Honest states** — provenance, demo, missing and incomparable data each have a distinct visual state.
3. **Density with air** — compact rows (36 px web, 44 px touch targets mobile) but generous section spacing.
4. **No decoration that costs clarity** — no gradients on surfaces, motion ≤ 150 ms and only for state change.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `navy` | #101C32 | — | Brand, headings (light), app bar |
| `blue` (engineering) | #2463A6 | #6FA3DD | Primary actions, links, focus |
| `teal` | #38A6A0 | #5CC4BE | Secondary accent, verified badge, charts series 2 |
| `light` | #F3F5F8 | — | Page background (light) |
| `dark` | #202A38 | — | Surface (dark) |
| `bg` | #F3F5F8 | #141B27 | Page |
| `surface` | #FFFFFF | #202A38 | Cards, tables |
| `border` | #D9DEE7 | #334155 | Hairlines |
| `text` | #101C32 | #E6EAF0 | Body |
| `text-muted` | #4A5568 | #A0AEC0 | Secondary (≥ 4.5:1 on surface) |
| `success` | #1F7A4D | #4FBF87 | Verified |
| `warning` | #9A6200 | #E0A84A | Unverified / demo |
| `danger` | #B42318 | #F07167 | Errors, disputed |

Contrast checked for text pairs at ≥ 4.5:1 (body) and ≥ 3:1 (large/UI). Engineering blue #2463A6 on white = 6.2:1 (checked by `pnpm --filter @polywa/design-tokens test` in CI). Brand teal #38A6A0 is below 3:1 on white, so it is used only for fills and icons; teal text uses the darker `accent` token #2B8A85 (4.1:1, large/UI text only).

## Typography
- UI: **Inter** (variable), fallback system-ui. Numeric: Inter with `font-feature-settings: "tnum"` (tabular figures) in all tables and results.
- Code/formulas: **JetBrains Mono**.
- Scale (rem): 0.75 / 0.875 / 1 / 1.125 / 1.25 / 1.5 / 2 / 2.5. Line height 1.5 body, 1.2 headings.

## Spacing, radius, elevation
4-pt grid: 4, 8, 12, 16, 24, 32, 48, 64. Radius: 4 (inputs, badges), 8 (cards), 12 (sheets). Elevation: borders preferred; single shadow level for overlays.

## Core components

| Component | Notes |
|---|---|
| Button | primary / secondary / ghost / danger; sizes sm, md; loading state; never icon-only without `aria-label` |
| Input / NumberInput | label always visible; unit suffix slot; inline validation message from i18n key |
| UnitSelect | compact select attached to NumberInput |
| BasisSelect | segmented control: "% of total" / "phr (per 100 base resin)" — required on all % inputs |
| DataTable | sticky header, tabular nums, right-aligned numbers, unit column, sortable, row hover |
| ProvenanceBadge | `verified` (teal check), `unverified` (amber), `disputed` (red), `generic` vs `grade` tag; tooltip with source, method, conditions |
| DemoBanner | amber bar "Demonstration data — not for engineering use" |
| EmptyValue | "No verified data yet" text, never "0" |
| CalculatorShell | inputs column · formula panel · steps · result panel with Copy & Reset |
| Card, Tabs, Dialog/Sheet, Toast, Breadcrumbs, CommandBar | standard |

## Charts
Series palette: blue #2463A6, teal #38A6A0, amber #C98A1B, slate #5B6B82, rose #B5475B. Axes labelled with units; radar charts only include axes with data for all series and list the excluded properties beneath.

## Iconography
Lucide (web) / Lucide Flutter port; 1.5 px stroke, 20 px default.

## Platform specifics
- Web: hover states, keyboard shortcuts (⌘K search, `Esc` reset in calculators), dense tables.
- Mobile: Material 3 with tokens, bottom navigation, sheets for pickers, haptics on copy.
