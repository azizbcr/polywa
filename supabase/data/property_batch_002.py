#!/usr/bin/env python3
"""
Polywa property data, batch 002 (collected 2026-12-09): PC, ABS, PSU (Ensinger stock shapes).

These three families had no values at all. Every value was read from the public Ensinger product page named
in its source, in its 'Technical details' tables, on 2026-12-09, and copied as printed (no conversion, no
rounding). The pages were read through a web-fetch tool, twice for TECANAT (same values both times); an
editor must still open each page, check each value and mark it verified in the admin panel. All rows go in
as 'in_review'. Same rules and SQL helpers as batch 001.

Run:  python3 supabase/data/property_batch_002.py > supabase/data/property_batch_002.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-09"
BATCH = "polywa-batch-002"
b1.ACCESSED = ACCESSED  # source_sql reads the module-level date

ENS_LOC = b1.ENS_LOC
ISO527_1, ISO527_50, ISO178, ISO179, ISO868, ISO11357 = b1.ISO527_1, b1.ISO527_50, b1.ISO178, b1.ISO179, b1.ISO868, b1.ISO11357
TC, CLTE, SERV, WA, UL_CORR = b1.TC, b1.CLTE, b1.SERV, b1.WA, b1.UL_CORR
VR_NONE = "No standard or electrode printed on the product page"

def ens(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Ensinger GmbH", url=url,
                notes=f"[{BATCH}] Ensinger stock-shape product page (semi-finished plates/rods). Values read from the "
                      "'Technical details' tables of the web page, not from the PDF datasheet.")

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, values) — same shape as batch 001
GRADES = [
  ("pc", "Ensinger", "TECANAT", "TECANAT natural", "Unfilled PC stock shape",
   ens("TECANAT natural (PC) – product page", "https://www.ensingerplastics.com/en/shapes/polycarbonate-tecanat-natural"), [
    ("density", 1.19, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2200, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 69, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 90, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 97, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2300, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 14, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 82, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 149, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.25, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 8, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 120, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR_NONE, None, "Electrical properties"),
    ("flammability_rating", "HB", None, "UL 94, listed (value at 0.4 and 1.5 mm)", None, "Other properties"),
    ("water_absorption_24h", 0.03, "%", WA, 23, "Other properties ('0.03 - 0.06 %, 24h / 96h')"),
  ]),
  ("abs", "Ensinger", "TECARAN", "TECARAN ABS grey", "Unfilled ABS stock shape (grey)",
   ens("TECARAN ABS grey (ABS) – product page", "https://www.ensingerplastics.com/en/shapes/tecaran-abs-grey"), [
    ("density", 1.04, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 1700, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 32, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 49, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 49, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 1600, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 34, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 75, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 104, "°C", ISO11357, None, "Thermal properties"),
    ("continuous_use_temperature", 75, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR_NONE, None, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.07, "%", WA, 23, "Other properties ('0.07 - 0.2 %, 24h / 96h')"),
  ]),
  ("psu", "Ensinger", "TECASON", "TECASON S natural", "Unfilled PSU stock shape",
   ens("TECASON S natural (PSU) – product page", "https://www.ensingerplastics.com/en/shapes/tecason-s-natural-"), [
    ("density", 1.24, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2700, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 89, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 15, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 122, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2600, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 4, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 85, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 188, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.21, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 6, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 160, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR_NONE, None, "Electrical properties"),
    ("flammability_rating", "V-0", None, UL_CORR, None, "Other properties ('V0')"),
    ("water_absorption_24h", 0.06, "%", WA, 23, "Other properties ('0.06 - 0.1 %, 24h / 96h')"),
  ]),
]

SKIPPED = """
Left out on purpose:
  * TECARAN ABS natural: only the US page (imperial units, ASTM) was readable; the grey grade's ISO page is used.
  * PBT: Ensinger lists only TECADUR PBT GF30 (glass filled) and PBT UD (detectable); a filled grade would be
    shown as the PBT reference, so no PBT values yet.
  * PS, PVC, PMMA, PLA: no stock-shape or resin page with an ISO table was found in this pass.
  * 'Tensile strength' (maximum stress) is not mapped, as in batch 001. HDT: not printed on these pages.
  * Surface resistivity: no property definition for it.
"""

def main():
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch 002 ({ACCESSED}) — generated by supabase/data/property_batch_002.py
-- PC, ABS, PSU from Ensinger product pages. Sourced values only; every row cites its page and table.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after batch 001.
-- =====================================================================
begin;
"""]
    sources = [g[5] for g in GRADES]
    out.append("-- 1. Sources")
    for i, s in enumerate(sources):
        out.append(b1.source_sql(i, s))
    urls = ", ".join(q(s["url"]) for s in sources)
    out.append(f"-- 2. Remove earlier copies of this batch's values (re-run safety)\n"
               f"delete from public.polymer_properties where source_id in (select id from public.sources where url in ({urls}));\n")
    out.append("-- 3. Grades (manufacturer-specific)")
    for slug, mfr, trade, code, desc, src, _ in GRADES:
        out.append(f"insert into public.polymer_grades (polymer_id, manufacturer, trade_name, grade_code, description, tds_source_id, status)\n"
                   f"select p.id, {q(mfr)}, {q(trade)}, {q(code)}, {q(desc)}, s.id, 'published' from public.polymers p, public.sources s\n"
                   f" where p.slug = {q(slug)} and s.url = {q(src['url'])}\n"
                   f"on conflict (manufacturer, grade_code) do update set description = excluded.description, tds_source_id = excluded.tds_source_id, status = 'published';\n")
    out.append("-- 4. Grade values")
    n = 0
    for slug, mfr, trade, code, desc, src, vals in GRADES:
        out.append(f"-- {code} ({mfr})")
        for key, val, unit, cond, temp, loc in vals:
            out.append(b1.value_sql(slug, key, val, unit, cond, temp, src["url"], f"{ENS_LOC} › {loc}", (mfr, code)))
            n += 1
    out.append(f"""-- 5. Check: expect {n} rows from this batch
select count(*) as batch_rows from public.polymer_properties
 where source_id in (select id from public.sources where url in ({urls}));
commit;
""")
    out.append("/*" + SKIPPED + "*/\n")
    print("\n".join(out))

if __name__ == "__main__":
    main()
