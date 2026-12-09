#!/usr/bin/env python3
"""
Polywa property data, batch 003 (collected 2026-12-09): PMMA (Ensinger Ltd UK acrylic sheet datasheets).

PMMA had no values. Every value below was read from the two public Ensinger Ltd (UK) PDF datasheets named in
its source and copied as printed (no conversion, no rounding). The PDFs were read through a web-fetch tool
three times each with different prompts; the PDF text layer separates labels from values, so a value is
only kept where the label order and the value order agree in every read. An editor must still open each
PDF, check each value and mark it verified. All rows go in as 'in_review'. Same SQL helpers as batch 001.

Run:  python3 supabase/data/property_batch_003.py > supabase/data/property_batch_003.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-09"
BATCH = "polywa-batch-003"
b1.ACCESSED = ACCESSED  # source_sql reads the module-level date

ENS_LOC = b1.ENS_LOC
ISO527_1, ISO527_50, ISO178, ISO179, ISO868, ISO11357 = b1.ISO527_1, b1.ISO527_50, b1.ISO178, b1.ISO179, b1.ISO868, b1.ISO11357
TC, CLTE, SERV, WA, UL_CORR = b1.TC, b1.CLTE, b1.SERV, b1.WA, b1.UL_CORR
VR_NONE = "No standard or electrode printed on the product page"

def ens_uk(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Ensinger Ltd", url=url,
                notes=f"[{BATCH}] Ensinger Ltd (UK) stock-shape PDF datasheet. The datasheet calls its values guideline "
                      "values within normal tolerance, not guaranteed specification values. No test speed or "
                      "conditioning is printed.")

LOC = "PDF datasheet"
I527 = "ISO 527 (test speed not printed)"
I178 = "ISO 178"
I306 = "ISO 306, Vicat B"
D52612 = "DIN 52612"
I62 = "ISO 62, 24 h"

CAST = "https://www.ensingerplastics.com/-/media/ensinger/files/document-teaser-files/uk-documents/datasheet-cast-acrylic-sheet-en.pdf?rev=3424c3eb184d4d6d9234d1e70b344976"
EXTR = "https://www.ensingerplastics.com/-/media/ensinger/files/document-teaser-files/uk-documents/datasheet-extruded-acrylic-sheet-en.pdf?rev=463558708a084194a741519141c1870b"

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, values) — same shape as batch 001
GRADES = [
  ("pmma", "Ensinger Ltd", "Acrylic", "Cast acrylic sheet", "Cast PMMA sheet (stock shape)",
   ens_uk("Cast Acrylic sheet – Stock Shapes (PMMA) – datasheet", CAST), [
    ("density", 1.2, "g/cm³", None, None, "header 'Density'"),
    ("tensile_modulus", (3000, 3400), "MPa", I527, None, "Mechanical properties › Modulus of elasticity (tensile test)"),
    ("elongation_at_break", (4, 6), "%", I527, None, "Mechanical properties › Elongation at break"),
    ("flexural_strength", 125, "MPa", I178, None, "Mechanical properties › Flexural strength"),
    ("vicat_softening", 110, "°C", I306, None, "Thermal properties › Heat Stability – Vicat B"),
    ("thermal_conductivity", 0.19, "W/(m·K)", D52612, None, "Thermal properties › Thermal conductivity (printed 'W/m °C')"),
    ("water_absorption_24h", 0.30, "%", I62, None, "Other properties › Water Absorption"),
  ]),
  ("pmma", "Ensinger Ltd", "Acrylic", "Extruded acrylic sheet", "Extruded PMMA sheet (stock shape)",
   ens_uk("Extruded Acrylic sheet – Stock Shapes (PMMA) – datasheet", EXTR), [
    ("density", 1.19, "g/cm³", None, None, "header 'Density'"),
    ("tensile_modulus", (3000, 3300), "MPa", I527, None, "Mechanical properties › Modulus of elasticity (tensile test)"),
    ("elongation_at_break", 4, "%", I527, None, "Mechanical properties › Elongation at break"),
    ("flexural_strength", 115, "MPa", I178, None, "Mechanical properties › Flexural strength"),
    ("vicat_softening", 105, "°C", I306, None, "Thermal properties › Heat Stability – Vicat B"),
    ("thermal_conductivity", 0.17, "W/(m·K)", D52612, None, "Thermal properties › Thermal conductivity (printed 'W/m °C')"),
    ("water_absorption_24h", 0.30, "%", I62, None, "Other properties › Water Absorption"),
  ]),
]

SKIPPED = """
Left out on purpose:
  * 'Tensile strength' (72 MPa in both): yield or break is not stated, so it is not mapped (as in batch 001).
  * 'Impact strength' ISO 179-1: notched or unnotched is not stated, so it is not mapped to impact_charpy_notched.
  * Compression strength, forming temperature, specific heat: no property definition.
  * 'Service Temperature (MAX)': not clear whether it is long-term, so not mapped to continuous_use_temperature.
  * CLTE (unit printed as 'M/mm °C'), dielectric strength (unit not on the value line) and volume resistivity
    (exponent lost in the PDF text): unit or value not readable with certainty.
  * Acrylic tube & rod datasheets: not read in this pass.
"""

def main():
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch 003 ({ACCESSED}) — generated by supabase/data/property_batch_003.py
-- PMMA from Ensinger Ltd (UK) PDF datasheets. Sourced values only; every row cites its page and table.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after batches 001 and 002.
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
            out.append(b1.value_sql(slug, key, val, unit, cond, temp, src["url"], f"{LOC} › {loc}", (mfr, code)))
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
