# Polywa design system

Read this before any UI change on web (`apps/web`) or mobile (`apps/mobile`).
Design skills in `.claude/skills/` (impeccable, hallmark, unslop, ui-ux-pro-max and others)
must treat this file as the brief: refine the current look, do not replace it unless the
owner asks for a redesign.

Source of truth for values: `packages/design-tokens/tokens.json` (run `pnpm tokens` after
editing). If this file and the tokens disagree, the tokens win.

## Overview

Polywa is a bilingual (TR/EN) polymer engineering platform: find a material, compare,
get a recommendation, solve a production defect. The look is **orange industrial
corporate**: white top bar, solid orange menu strip, dark photo banners, orange split
sections, numbered tiles on ink, dark footer. It should read as an established technical
company, not a generic AI landing page.

Positioning line: "Doğru plastiği seç, üretimdeki sorunu çöz." The four jobs (Malzeme bul,
Karşılaştır, Malzeme öner, Hatayı çöz) are a real sequence and may be numbered.

## Colors

### Brand & Accent
- Primary (deep orange, light theme): `#B94207` with white text (AA on `#F3F4F6`).
- Accent: `#A63A06`.
- Signal orange `#F26B1D` / `#F7782A`: only on ink backgrounds or as decoration, never
  as text on light surfaces.
- Ink (navy key): `#16191D`.

### Surface
- Light (default): bg `#F3F4F6`, surface `#FFFFFF`, muted surface `#E9EBEE`, border `#D6DADF`.
- Dark: bg `#16191D`, surface `#1F2328`, muted `#272C32`, border `#363C44`, primary `#F58A3D`.

### Text
- Light: text `#16191D`, muted `#4E5661`. Dark: text `#EEF0F2`, muted `#A3ABB5`.
- On orange bands use solid white text (white at 90% opacity fails contrast).

### Colour roles
- Orange = brand and action (buttons, links, active strip). Do not spend it on status or info.
- Orange bands with white text (menu strip, quick-recommend band, search button) use
  `bg-primary dark:bg-band`: `band` is always `#B94207`, because the dark-theme primary
  `#F58A3D` with white text fails contrast (2.4:1).

### Status and charts
- Success `#047857`, warning `#92400E`, danger `#B91C1C`, info steel blue `#2F5D7C`
  (dark: `#34D399`, `#FBBF24`, `#F87171`, `#8DBBDD`).
- Status notes (`components/content/Notice.tsx`): tinted box with a full hairline border in the
  tone's hue plus a leading glyph. No coloured stripe down one side.
- Recommender fit chips: strong = success, depends on grade = warning (amber), weak = danger.
- Chart series (compare radar), fixed by selection slot, same hue order in both themes:
  orange `#B94207`, steel blue `#2F5D7C`, green `#2C8A6E`, mustard `#A87A00`
  (dark: `#F58A3D`, `#7FB0D6`, `#3FBF95`, `#E0B13A`). Each slot also has its own marker shape.

## Typography

### Font Family
- Text: **Barlow**. Display/headings: **Barlow Condensed** 600-800.
- Web loads them with `next/font`; mobile bundles static subsets
  (`AppFonts.text = 'Barlow'`, `AppFonts.display = 'BarlowCondensed'`).

### Hierarchy
Roles are Tailwind tokens in `apps/web/src/app/globals.css` (`@theme`). Use the role, not a
pixel value; arbitrary `text-[NNpx]` sizes are not allowed (logo and SVG labels excepted).

| Role | Class | Size | Use |
|---|---|---|---|
| display | `text-display` | 44-72 px fluid | Home hero h1 only |
| title | `text-title` | 36-56 px fluid | Every page h1 (photo banner or plain) |
| section | `text-section` | 26-32 px fluid | h2 on detail pages |
| group | `text-2xl` | 24 px | Ruled list headers on index pages |
| item | `text-xl` / `text-lg` | 20 / 18 px | Card and row titles (condensed) |
| lead | `text-lead` | 18 px | Intro paragraph under a title, key prose |
| ui | `text-ui` | 17 px | Condensed nav tabs, buttons, list item names |
| body | `text-base` | 16 px | Running text (floor for prose) |
| small | `text-sm` | 14 px | Secondary text, table cells, notes |
| label | `text-label` | 13 px | Standard codes, captions, row meta |
| meta | `text-xs` | 12 px | Badges, tab-bar labels (floor, nothing smaller) |

- Section titles = condensed heading plus a short orange rule underneath.
- Measure: Barlow runs narrow, so `ch` undercounts; prose max is `max-w-[56ch]` (~75
  characters), small notes `max-w-[60ch]`.
- JetBrains Mono is loaded at 400/500 only: use `font-mono font-medium` at most, never bold.
- Barlow Condensed is loaded at 600-800: always give `font-display` a weight.

### Principles
- Turkish and English strings differ in length; never fix a heading width to one language.
- No decorative italics inside headings; no emoji as icons.

## Layout

### Spacing System
4, 8, 12, 16, 24, 32, 48, 64 px.

### Grid & Container
Content max width `max-w-6xl` with `px-4` (mobile) / `lg:px-8`. Main has extra bottom
padding on mobile for the bottom tab bar.

### Responsive Strategy
- Mobile web mirrors the app: bottom tab bar (Ana Sayfa, Malzemeler, Test Cihazları,
  Karşılaştır, Önerici). Desktop uses the orange menu strip.
- Touch targets at least 44 px.

## Elevation & Depth
Mostly flat. Depth comes from photography and dark/orange colour blocks, not from heavy
shadows or glows. No glassmorphism, no gradient text (`.text-gradient` is solid orange).

## Shapes

### Border Radius Scale
Tight, industrial: tokens 2 / 4 / 6 px; Tailwind radius scale overridden in
`globals.css` to 2-8 px. No pill-shaped cards.

### Photography Geometry
- `PageHero`: full-bleed dark photo banner with an orange rule, always first on the page.
- Banner photos go through `lib/photo.ts` `heroImg()` (srcset). Photo registry:
  `packages/content/src/photos.ts`. Only licensed photos; no fake partner logos.

## Components

### Navigation
White top bar (`<header>`: logo square, two promises with orange icons, ink
"Malzeme öner" button) + orange sticky menu strip (`<nav>`, active tab = ink block).
Mobile app: orange AppBar.

### Buttons
Primary: orange fill, white text. Secondary on dark: white fill, ink text.
On orange or ink backgrounds the focus ring is white.

### Cards & Containers
Photo service cards with orange icon squares; numbered step tiles on ink; orange split
sections (checklist + value row); dark footer with an orange CTA band.

## Motion
- Default transition 200 ms, `cubic-bezier(0.45, 0, 0.55, 1)`; never `transition: all`.
- Process animations (defects, extrusion, tests, recycling) are SVG components; keep them
  explanatory, not decorative.
- Respect `prefers-reduced-motion` for UI chrome (see `globals.css`).

## Content rules that affect design
- Never invent material property values, standards or references to fill a layout.
  Demo data must be labelled as demo.
- Reviewed/draft status is shown with a status pill; keep it visible.

## Do / Don't
- Do: keep the chrome quiet and let photos, process animations and real data carry the page.
- Do: check contrast (axe-core + Playwright on a production build) after colour changes.
- Don't: switch fonts, palette or radius scale without the owner asking.
- Don't: add purple/blue gradients, glowing cards, emoji icons or stock "AI" illustrations.
