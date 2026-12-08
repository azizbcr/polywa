# 06 — User Journey Maps

Each journey: trigger → steps → moment of truth → success signal. Pain points marked ⚠ are design requirements.

## J1. Compounding engineer computes a talc-filled batch (Mark, desktop → phone)
1. **Trigger**: production order for 500 kg PP + 20 % talc + 2 % black masterbatch.
2. Opens Polywa web → sidebar *Calculate* → *Batch production*.
3. Enters batch size 500 kg, adds components; for each percentage selects basis.
   ⚠ Mixing "% of total" and "phr" is the #1 source of error → the basis selector is mandatory and shown next to every % field; the result shows both representations.
4. Reviews intermediate steps (normalization, kg per component, rounding to scale resolution).
5. **Moment of truth**: copies result table into the shift sheet; saves calculation to workspace.
6. On the floor, opens mobile *Workspace → Saved calculations* (available offline).
- Success: saved calculation reopened within 7 days.

## J2. Student looks up a polymer in Turkish (Elif, mobile)
1. Trigger: lab assignment on PA66.
2. Opens app (TR locale) → *Keşfet* → searches "PA66" → abbreviation match is first.
3. Reads identity, structure, thermal properties. Each value shows its source badge or "Doğrulanmış veri yok" (no verified data yet).
4. Taps a term "camsı geçiş sıcaklığı" → dictionary sheet with EN equivalent "glass transition temperature".
5. Favorites PA66 → available offline.
- ⚠ Must never show a property without signalling whether it is generic or grade-specific.

## J3. R&D engineer compares PA6 vs PA66 (Daniel, web, Phase 2)
1. Opens *Compare*, selects PA6 and PA66 (dry-as-molded vs conditioned toggle).
2. Table aligns properties; cells where test conditions differ show an "incomparable conditions" marker; missing data shows "—, no data" not zero.
3. Radar chart includes only properties present for **all** selected materials; excluded properties are listed.
- ⚠ No overall "winner" score.

## J4. QC engineer checks MFI test method (Ayşe)
1. *Learn → Testing → MFI/MFR*.
2. Reads principle, parameters (temperature/load conditions as published in the relevant standard, referenced by verified identifier only), typical errors (moisture, die cleaning, preheat time).
3. Opens *MFI utilities* calculator from the page's "Related tools" link to convert MFR ↔ MVR using melt density.

## J5. Editor publishes a verified property (Admin)
1. *Admin → Polymers → PP → Properties → Add value*.
2. Chooses property (Density), enters value/unit, test standard (from verified standards list) or method note, conditions, source (TDS / paper), locator (page/table).
3. Saves as `in_review`; second editor verifies → `verified`. Publish is blocked if source is missing.
4. Public page updates (ISR revalidation webhook).

## J6. User reports an inaccuracy
1. On any value → "Report" → reason (wrong value / wrong unit / missing source / outdated) + note.
2. Report enters admin queue; reporter sees status in *Workspace → My reports*.
3. Admin resolves; if value changes, revision increments and history is kept.

## J7. AI assistant troubleshooting (Phase 2)
1. "Sink marks on a 4 mm PP rib, what should I check?"
2. Assistant asks for missing conditions (material grade, holding pressure/time, mould temperature) if not provided.
3. Answer lists causes with citations to Polywa process pages; assumptions and uncertainty sections are always present; "not a certified lab result" disclaimer on interpretations.
