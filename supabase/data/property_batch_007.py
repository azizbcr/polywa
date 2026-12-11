#!/usr/bin/env python3
"""
Polywa property data, batch 007 (collected 2026-12-11): the grades engineers ask for most.

  * Glass-fibre reinforced PA 6, PA 66 and PBT (Ensinger stock-shape product pages, 'Technical details' tables)
  * PP impact (block) copolymer and PP random copolymer (LyondellBasell product pages, 'Typical Properties')
  * PC+ABS blend (Covestro Bayblend T65 XF product page, ISO data table)
  * TPU (Covestro Desmopan 9385 A product page) and TPS-type TPE (KRAIBURG TPE THERMOLAST K product database)

Every value was read on 2026-12-11 from the page named in its source, twice with differently worded requests, and
both reads agreed. Values are copied as printed. The only changes are exact unit rescaling to the unit the
property definition uses, written in the row's test conditions:
  kg/m³ -> g/cm³ (÷1000), 10⁻⁴/K -> 10⁻⁵/K (×10), Ω·m -> Ω·cm (×100).
An editor must still open each page and verify each value in the admin panel. All rows go in as 'in_review'.

Glass-fibre grades are attached to the base polymer (pa6, pa66, pbt) as grade values, so they never become the
polymer's generic value. Desmopan 9385 A is attached to 'tpu' because the page does not say ester or ether;
THERMOLAST K grades are attached to 'tpe' because the pages do not state the polymer basis.

Run:  python3 supabase/data/property_batch_007.py > supabase/data/property_batch_007.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-11"
BATCH = "polywa-batch-007"
b1.ACCESSED = ACCESSED  # source_sql reads the module-level date

ISO527_1, ISO527_50, ISO178, ISO868, ISO11357 = b1.ISO527_1, b1.ISO527_50, b1.ISO178, b1.ISO868, b1.ISO11357
TC, CLTE, SERV, WA, UL_CORR = b1.TC, b1.CLTE, b1.SERV, b1.WA, b1.UL_CORR
ENS_LOC = b1.ENS_LOC
LYB_LOC = "Product page › Typical Properties"
COV_LOC = "Product page › property data table"
KTP_LOC = "Product database page › properties table"

def ens(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Ensinger GmbH", url=url,
                notes=f"[{BATCH}] Ensinger stock-shape product page (semi-finished plates/rods). Values read from the "
                      "'Technical details' tables of the web page, not from the PDF datasheet.")

def lyb(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="LyondellBasell", url=url,
                notes=f"[{BATCH}] LyondellBasell product page, 'Typical Properties' section. The page does not name the "
                      "test standard for each row; see the technical data sheet linked from the page.")

def cov(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Covestro AG", url=url,
                notes=f"[{BATCH}] Covestro Solution Center product page, typical values with ISO test standards. "
                      "The page states these are typical values, not specifications.")

def ktp(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="KRAIBURG TPE GmbH & Co. KG", url=url,
                notes=f"[{BATCH}] KRAIBURG TPE product database page. Values are rounded averages per the page; tensile "
                      "tests at 200 mm/min with test piece S2.")

# Filler as written in the grade name and page title ('Glass fibre reinforced ...'). Grades with a filler never
# stand in for the base polymer in comparisons or profiles (see referenceGrade in apps/web/src/lib/compare).
FILLER = {
    "TECAMID 66 GF30 black": "30 % glass fibre (GF30)",
    "TECAMID 6 GF25 black": "25 % glass fibre (GF25)",
    "TECADUR PBT GF30 natural": "30 % glass fibre (GF30)",
}

LYB_NOTE = "Method not named on the product page; see the manufacturer's technical data sheet."
GF_CLTE = CLTE  # 23–100 °C, longitudinal, same row as earlier Ensinger batches

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, locator, values)
# value tuple: (property_key, typical | (min,max) | text, unit, test_conditions, test_temperature_c, locator_suffix)
GRADES = [
  ("pa66", "Ensinger", "TECAMID", "TECAMID 66 GF30 black", "PA 66 with 30 % glass fibre, stock shape (black)",
   ens("TECAMID 66 GF30 black (PA 66 GF30) – product page", "https://www.ensingerplastics.com/en/shapes/products/pa66-tecamid-66-gf30-black"), ENS_LOC, [
    ("density", 1.34, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 5500, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 91, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 14, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 135, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 4700, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 86, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 48, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 254, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.39, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 5, "10⁻⁵/K", GF_CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 110, "°C", SERV, None, "Thermal properties"),
    ("dielectric_strength", 35, "kV/mm", "ISO 60243-1 (as printed), 23 °C, 50 % r.h.", 23, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.1, "%", WA, 23, "Other properties ('0.1 - 0.2 %, 24h / 96h')"),
  ]),
  ("pa6", "Ensinger", "TECAMID", "TECAMID 6 GF25 black", "PA 6 with 25 % glass fibre, stock shape (black)",
   ens("TECAMID 6 GF25 black (PA 6 GF25) – product page", "https://www.ensingerplastics.com/en/shapes/pa6-tecamid-6-gf25-black"), ENS_LOC, [
    ("density", 1.33, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 5100, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 96, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 11, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 143, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 4900, "MPa", ISO178, None, "Mechanical properties"),
    ("glass_transition_temperature", 49, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 217, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.40, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 8, "10⁻⁵/K", GF_CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 100, "°C", SERV, None, "Thermal properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.2, "%", WA, 23, "Other properties ('0.2 - 0.3 %, 24h / 96h')"),
  ]),
  ("pbt", "Ensinger", "TECADUR", "TECADUR PBT GF30 natural", "PBT with 30 % glass fibre, stock shape (natural)",
   ens("TECADUR PBT GF30 natural (PBT GF30) – product page", "https://www.ensingerplastics.com/en/shapes/tecadur-pbt-gf30-natural"), ENS_LOC, [
    ("density", 1.46, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3400, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 46, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 6, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 78, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 3400, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 77, "Shore D", ISO868, None, "Mechanical properties"),
    ("melting_temperature", 224, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.33, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 10, "10⁻⁵/K", GF_CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 110, "°C", SERV, None, "Thermal properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.02, "%", WA, 23, "Other properties ('0.02 / 0.04 %, 24h / 96h')"),
  ]),
  ("pp-b", "LyondellBasell", "Moplen", "Moplen EP500N", "PP impact copolymer for injection moulding (crates, pails, housewares)",
   lyb("Moplen EP500N – product page", "https://www.lyondellbasell.com/en/polymers/p/Moplen-EP500N/9daa6c85-b80e-41d9-8637-78527ad07fcc"), LYB_LOC, [
    ("melt_flow_rate", 12, "g/10 min", "230 °C / 2.16 kg", None, ""),
    ("density", 0.90, "g/cm³", None, None, ""),
    ("flexural_modulus", 1150, "MPa", None, None, ""),
    ("tensile_strength_yield", 27, "MPa", None, None, ""),
    ("impact_izod_notched", 100, "J/m", "Notched Izod, 23 °C", 23, ""),
    ("hardness_rockwell", "R 95", None, "Rockwell, R scale", None, ""),
    ("hdt_0_45mpa", 110, "°C", "Deflection temperature under load, 0.46 N/mm²", None, ""),
  ]),
  ("pp-r", "LyondellBasell", "Moplen", "Moplen RP348N", "PP random copolymer, high clarity (food containers, housewares, ISBM bottles)",
   lyb("Moplen RP348N – product page", "https://www.lyondellbasell.com/en/polymers/p/Moplen-RP348N/b92d9cbe-872c-438a-bbe8-18632615e9f0"), LYB_LOC, [
    ("melt_flow_rate", 11, "g/10 min", "230 °C / 2.16 kg", None, ""),
    ("density", 0.90, "g/cm³", None, None, ""),
    ("flexural_modulus", 1050, "MPa", None, None, ""),
    ("tensile_strength_yield", 29, "MPa", None, None, ""),
    ("impact_izod_notched", 70, "J/m", "Notched Izod, 23 °C", 23, ""),
  ]),
  ("pc-abs", "Covestro", "Bayblend", "Bayblend T65 XF", "PC+ABS blend for injection moulding, high flow, Vicat 120 °C",
   cov("Bayblend T65 XF – product page", "https://solutions.covestro.com/en/products/bayblend/bayblend-t65-xf_06563805-00003406"), COV_LOC, [
    ("density", 1.13, "g/cm³", "ISO 1183-1, 23 °C (printed as 1,130 kg/m³)", 23, ""),
    ("mold_shrinkage", (0.50, 0.70), "%", "ISO 294-4, 60×60×2 mm, 500 bar, parallel/normal", None, ""),
    ("tensile_modulus", 2350, "MPa", "ISO 527-1,-2, 1 mm/min, 23 °C, 50 % r.h.", 23, ""),
    ("tensile_strength_yield", 54, "MPa", "ISO 527-1,-2, 50 mm/min, 23 °C, 50 % r.h.", 23, ""),
    ("tensile_strength_break", 47, "MPa", "ISO 527-1,-2, 50 mm/min, 23 °C, 50 % r.h.", 23, ""),
    ("flexural_modulus", 2350, "MPa", "ISO 178, 2 mm/min, 23 °C, 50 % r.h.", 23, ""),
    ("flexural_strength", 84, "MPa", "ISO 178, 2 mm/min, 23 °C, 50 % r.h.", 23, ""),
    ("impact_charpy_notched", 50, "kJ/m²", "ISO 179-1/1eA, 23 °C", 23, ""),
    ("impact_izod_notched", 48, "kJ/m²", "ISO 180/A, 23 °C", 23, ""),
    ("hdt_0_45mpa", 122, "°C", "ISO 75-1,-2, 0.45 MPa", None, ""),
    ("hdt_1_8mpa", 102, "°C", "ISO 75-1,-2, 1.80 MPa", None, ""),
    ("vicat_softening", 118, "°C", "ISO 306, 50 N, 50 °C/h", None, ""),
    ("clte", 8, "10⁻⁵/K", "ISO 11359-1,-2, 23–55 °C, parallel (printed as 0.8 × 10⁻⁴/K)", None, ""),
    ("flammability_rating", "HB", None, "UL 94, 0.85 mm", None, ""),
    ("volume_resistivity", 1e16, "Ω·cm", "IEC 62631-3-1, 23 °C, 50 % r.h. (printed as 1E14 Ω·m)", 23, ""),
    ("dielectric_strength", 35, "kV/mm", "IEC 60243-1, 1 mm, 23 °C, 50 % r.h.", 23, ""),
  ]),
  ("tpu", "Covestro", "Desmopan", "Desmopan 9385 A", "Thermoplastic polyurethane, Shore A 85–89 (the page does not say ester or ether type)",
   cov("Desmopan 9385 A – product page", "https://solutions.covestro.com/en/products/desmopan/desmopan-9385-a_000000000080630778"), COV_LOC, [
    ("density", 1.12, "g/cm³", "ISO 1183-1, 23 °C (printed as 1120 kg/m³)", 23, ""),
    ("hardness_shore_a", 86, "Shore A", "DIN ISO 7619-1, 1 s, 23 °C, 50 % r.h.", 23, ""),
    ("hardness_shore_d", 35, "Shore D", "DIN ISO 7619-1, 1 s, 23 °C, 50 % r.h.", 23, ""),
    ("tensile_strength_break", 39, "MPa", "DIN 53504, 200 mm/min, 23 °C, 50 % r.h. (ultimate tensile strength)", 23, ""),
    ("elongation_at_break", 597, "%", "DIN 53504, 200 mm/min, 23 °C, 50 % r.h.", 23, ""),
  ]),
  ("tpe", "KRAIBURG TPE", "THERMOLAST K", "THERMOLAST K TC9GPN", "TPE, GP/FG series, universal application, adhesion to PP",
   ktp("THERMOLAST K TC9GPN – product database", "https://pdb.kraiburg-tpe.com/?cid=1212"), KTP_LOC, [
    ("hardness_shore_a", 89, "Shore A", "DIN ISO 48-4", None, ""),
    ("density", 1.100, "g/cm³", "DIN EN ISO 1183-1", None, ""),
    ("tensile_strength_break", 14.5, "MPa", "DIN 53504 / ISO 37, S2, 200 mm/min (tensile strength)", None, ""),
    ("elongation_at_break", 650, "%", "DIN 53504 / ISO 37, S2, 200 mm/min", None, ""),
  ]),
  ("tpe", "KRAIBURG TPE", "THERMOLAST K", "THERMOLAST K TF6FMA", "TPE, FC/AD1 series, food contact, adhesion to PC, ABS and PETG",
   ktp("THERMOLAST K TF6FMA – product database", "https://pdb.kraiburg-tpe.com/?cid=1178"), KTP_LOC, [
    ("hardness_shore_a", 60, "Shore A", "DIN ISO 48-4", None, ""),
    ("density", 1.100, "g/cm³", "DIN EN ISO 1183-1", None, ""),
    ("tensile_strength_break", 4.5, "MPa", "DIN 53504 / ISO 37, S2, 200 mm/min (tensile strength)", None, ""),
    ("elongation_at_break", 600, "%", "DIN 53504 / ISO 37, S2, 200 mm/min", None, ""),
  ]),
]

SKIPPED = """
Left out on purpose:
  * Ensinger GF grades: Charpy is printed only unnotched (179-1eU), no property definition for it. Surface and
    volume resistivity lost their exponent in the page text ('1014'), so they are skipped. Compression, specific heat,
    short-term service temperature: no property definitions. 'Tensile strength' (maximum stress) not mapped.
    TECAMID 6 GF25: no Shore D on the page. TECADUR PBT GF30: no Tg on the page.
  * Moplen EP500N / RP348N: 'Tensile elongation at yield' has no property definition. RP348N DTUL is printed
    without its load, so skipped.
  * Bayblend T65 XF: MVR is cm³/10 min (not MFR); strain at break '> 50 %' is an open bound; Izod/Charpy at -30 °C,
    relative permittivity (no unit for a dimensionless value in the schema), dissipation factor, CTI, oxygen index, surface resistivity, saturation water uptake
    in an unstated test time and all processing settings are not stored here.
  * Desmopan 9385 A: MVR at 21.6 kg, compression set, abrasion, tear, rebound and storage modulus: no definitions.
  * THERMOLAST K: tear resistance, compression set and adhesion values: no definitions.
"""

def main():
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch 007 ({ACCESSED}) — generated by supabase/data/property_batch_007.py
-- GF PA6 / PA66 / PBT, PP block + random copolymer, PC+ABS, TPU, TPE. Sourced values only; every row cites its page.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after polymer batch 001 (step8).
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
    for slug, mfr, trade, code, desc, src, _, _ in GRADES:
        out.append(f"insert into public.polymer_grades (polymer_id, manufacturer, trade_name, grade_code, description, filler_summary, tds_source_id, status)\n"
                   f"select p.id, {q(mfr)}, {q(trade)}, {q(code)}, {q(desc)}, {q(FILLER.get(code))}, s.id, 'published' from public.polymers p, public.sources s\n"
                   f" where p.slug = {q(slug)} and s.url = {q(src['url'])}\n"
                   f"on conflict (manufacturer, grade_code) do update set description = excluded.description, filler_summary = excluded.filler_summary, "
                   f"tds_source_id = excluded.tds_source_id, status = 'published';\n")
    out.append("-- 4. Grade values")
    n = 0
    for slug, mfr, trade, code, desc, src, loc0, vals in GRADES:
        out.append(f"-- {code} ({mfr})")
        for key, val, unit, cond, temp, loc in vals:
            note = LYB_NOTE if mfr == "LyondellBasell" and cond is None else None
            locator = f"{loc0} › {loc}" if loc else loc0
            out.append(b1.value_sql(slug, key, val, unit, cond, temp, src["url"], locator, (mfr, code), note))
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
