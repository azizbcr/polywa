#!/usr/bin/env python3
"""
Polywa property data, batch 005 (collected 2026-12-09): PA12, UHMWPE, PPE, PVDF, PPSU (Ensinger stock shapes).

Every value was read from the public Ensinger product page named in its source ('Technical details' tables),
on 2026-12-09, twice with differently worded requests (same values both times), and copied as printed
(no conversion, no rounding). An editor must still open each page and verify each value in the admin panel.
All rows go in as 'in_review'. Same rules and SQL helpers as batch 001. PPE needs polymer batch 002 (step9).

Run:  python3 supabase/data/property_batch_005.py > supabase/data/property_batch_005.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-09"
BATCH = "polywa-batch-005"
b1.ACCESSED = ACCESSED  # source_sql reads the module-level date

ENS_LOC = b1.ENS_LOC
ISO527_1, ISO527_50, ISO178, ISO179, ISO868, ISO11357 = b1.ISO527_1, b1.ISO527_50, b1.ISO178, b1.ISO179, b1.ISO868, b1.ISO11357
TC, CLTE, SERV, WA, UL_CORR = b1.TC, b1.CLTE, b1.SERV, b1.WA, b1.UL_CORR
VR_NONE = "No standard or electrode printed on the product page"

def ens(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Ensinger GmbH", url=url,
                notes=f"[{BATCH}] Ensinger stock-shape product page (semi-finished plates/rods). Values read from the "
                      "'Technical details' tables of the web page, not from the PDF datasheet.")

VR = b1.VR
UHMW_527 = "DIN EN ISO 527-1 (test speed not printed)"
UHMW_CLTE = "DIN EN ISO 11359-1;2 (temperature range not printed)"
DS = "ISO 60243-1 (as printed), 23 °C, 50 % r.h."

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, values) — same shape as batch 001
GRADES = [
  ("pa12", "Ensinger", "TECAMID", "TECAMID 12 natural", "Unfilled PA 12 stock shape",
   ens("TECAMID 12 natural (PA 12) – product page", "https://www.ensingerplastics.com/en/shapes/products/pa12-tecamid-12-natural"), [
    ("density", 1.02, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 1800, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 53, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 200, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 68, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 1700, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 7, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 76, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 37, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 180, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.30, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 16, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 110, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR_NONE, None, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.04, "%", WA, 23, "Other properties ('0.04 - 0.07 %, 24h / 96h')"),
  ]),
  ("uhmwpe", "Ensinger", "TECAFINE", "TECAFINE PE 1000 natural", "UHMW-PE stock shape (natural)",
   ens("TECAFINE PE 1000 natural (PE-UHMW) – product page", "https://www.ensingerplastics.com/en-sg/shapes/polyethylene-tecafine-pe-1000-natural"), [
    ("density", 0.93, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 700, "MPa", UHMW_527, None, "Mechanical properties"),
    ("tensile_strength_yield", 19, "MPa", UHMW_527, None, "Mechanical properties"),
    ("hardness_shore_d", 60, "Shore D", ISO868, None, "Mechanical properties"),
    ("clte", 18, "10⁻⁵/K", UHMW_CLTE, None, "Thermal properties"),
    ("dielectric_strength", 44, "kV/mm", "ISO 60243-1 (as printed, no conditions printed)", None, "Electrical properties"),
  ]),
  ("ppe", "Ensinger", "TECANYL", "TECANYL 731 grey", "PPE stock shape (grey), designated 'PPE (Polyphenylene ether)' by Ensinger",
   ens("TECANYL 731 grey (PPE) – product page", "https://www.ensingerplastics.com/en/shapes/tecanyl-731-grey"), [
    ("density", 1.1, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2400, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 57, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 22, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 85, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2500, "MPa", ISO178, None, "Mechanical properties"),
    ("glass_transition_temperature", 145, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.21, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 8, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 85, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR_NONE, None, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.02, "%", WA, 23, "Other properties ('0.02 - 0.04 %, 24h / 96h')"),
  ]),
  ("pvdf", "Ensinger", "TECAFLON", "TECAFLON PVDF natural", "Unfilled PVDF stock shape",
   ens("TECAFLON PVDF natural (PVDF) – product page", "https://www.ensingerplastics.com/en/shapes/tecaflon-pvdf-natural"), [
    ("density", 1.78, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2200, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 62, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 17, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 77, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2100, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 80, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", -40, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 171, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.25, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 18, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 140, "°C", SERV, None, "Thermal properties"),
    ("flammability_rating", "V-0", None, UL_CORR, None, "Other properties ('V0')"),
  ]),
  ("ppsu", "Ensinger", "TECASON", "TECASON P MT black", "PPSU stock shape, medical grade (black)",
   ens("TECASON P MT black (PPSU) – product page", "https://www.ensingerplastics.com/en/shapes/ppsu-biocompatible-tecason-p-mt-black"), [
    ("density", 1.31, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2300, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 81, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 50, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 107, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2300, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 13, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 84, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 218, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.25, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 6, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 170, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR, 23, "Electrical properties"),
    ("dielectric_strength", 76, "kV/mm", DS, 23, "Electrical properties"),
    ("flammability_rating", "V-0", None, "UL 94, listed (value at 0.79 mm)", None, "Other properties ('V0')"),
    ("water_absorption_24h", 0.1, "%", WA, 23, "Other properties ('0.1 - 0.2 %, 24h / 96h')"),
  ]),
]

SKIPPED = """
Left out on purpose:
  * TECAFINE PE 1000: no test speed or range for some rows (kept with that noted); service temperature is printed
    only as a range, flammability is DIN 4102 B2 (no UL 94), water absorption has no duration: all skipped.
    The page was read from the fetch tool's stored copy dated 2026-10-19.
  * PVDF and PPE: only unnotched Charpy (179-1eU) is printed; no property definition for it.
  * Compression values, specific heat, surface resistivity, short-term service temperature: no property definitions.
  * 'Tensile strength' (maximum stress) is not mapped, as in batch 001.
  * PPSU: Ensinger's industrial TECASON P natural has no English product page; the medical black grade is used.
"""

def main():
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch 005 ({ACCESSED}) — generated by supabase/data/property_batch_005.py
-- PA12, UHMWPE, PPE, PVDF, PPSU from Ensinger product pages. Sourced values only; every row cites its page and table.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after polymer batch 002 (step9).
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
