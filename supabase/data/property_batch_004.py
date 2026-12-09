#!/usr/bin/env python3
"""
Polywa property data, batch 004 (collected 2026-12-09): PLA, PBT, PS, PVC — the families that still had
no grade values. Sources are public manufacturer datasheets:
  * PLA: NatureWorks Ingeo 3001D and 3100HP injection-moulding technical data sheets (ASTM methods),
  * PBT: BASF Ultradur B4520 High Speed product information (ISO, unreinforced: no G in the name,
    nominal strain at break >50 %),
  * PS:  BASF Polystyrol 158 K product information (ISO, general purpose PS),
  * PVC: Röchling Trovidur EPC white technical data sheet (PVC-U sheet, DIN EN ISO).
Each PDF was read through a web-fetch tool at least twice with different prompts (a formatted table and the
raw text lines); only values that matched in both reads are kept, copied as printed (the SI value where the
sheet prints both). All rows go in as 'in_review'. Same SQL helpers as batch 001.

Run:  python3 supabase/data/property_batch_004.py > supabase/data/property_batch_004.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-09"
BATCH = "polywa-batch-004"
b1.ACCESSED = ACCESSED

def src(publisher, title, url, note):
    return dict(kind="manufacturer_tds", title=title, publisher=publisher, url=url,
                notes=f"[{BATCH}] Public manufacturer datasheet (PDF). {note}")

NW3001 = "https://natureworksllc.com/getContentAsset/65678305-5cfe-4bc2-99bd-4ae066d803aa/53ffd608-340f-457b-b656-6b8cc0000bd4/TechnicalDataSheet_3001D_injection-molding.pdf?language=en"
NW3100 = "https://natureworksllc.com/getContentAsset/569f5e37-1445-4562-b48a-2595ac9cea60/53ffd608-340f-457b-b656-6b8cc0000bd4/TechnicalDataSheet_3100HP_injection-molding.pdf?language=en"
B4520 = "https://download.basf.com/p1/8a8081c57fd4b609017fd62e10475400/en/ULTRADUR%25C2%25AE_B4520_HIGH_SPEED"
PS158 = "https://download.basf.com/p1/8a80816b9df6f2a9019dfc34ff45006f/en/Product_Information_Polystyrol_158_K"
TROV = "https://www.roechling.com/fileadmin/assets/82/11/Trovidur® EPC white – Technical Data Sheet (EN) [591182].pdf"

AM = "amorphous specimens, 26 °C mould"
LOC = "PDF datasheet"

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, values)
# values: (key, value | (min, max) | text, unit, conditions, test_temperature_c, locator)
GRADES = [
  ("pla", "NatureWorks", "Ingeo", "Ingeo 3001D", "PLA injection-moulding grade, high flow, unlubricated",
   src("NatureWorks LLC", "Ingeo Biopolymer 3001D – Technical Data Sheet (injection molding)", NW3001,
       "Footer code NW3001D_051915V1. Typical values, not specifications. Values copied from the MPa / J/m figures printed in brackets."), [
    ("melt_flow_rate", 22, "g/10 min", "ASTM D1238, 210 °C, 2.16 kg", None, "Table 1 › MFR"),
    ("tensile_strength_yield", 62, "MPa", "ASTM D638", None, "Table 1 › Tensile Yield Strength"),
    ("impact_izod_notched", 16, "J/m", "ASTM D256", None, "Table 1 › Notched Izod Impact"),
    ("flexural_strength", 108, "MPa", "ASTM D790", None, "Table 1 › Flexural Strength"),
    ("flexural_modulus", 3600, "MPa", "ASTM D790", None, "Table 1 › Flexural Modulus"),
  ]),
  ("pla", "NatureWorks", "Ingeo", "Ingeo 3100HP", "PLA injection-moulding grade, medium flow (values for amorphous parts)",
   src("NatureWorks LLC", "Ingeo Biopolymer 3100HP – Technical Data Sheet (injection molding)", NW3100,
       "Footer code NW3100HP_051915V1. Only the amorphous column (26 °C mould) is used; the crystalline column was moulded with a nucleating agent."), [
    ("melt_flow_rate", 24, "g/10 min", "ASTM D1238, 210 °C, 2.16 kg", None, "Table 1 › MFR"),
    ("tensile_strength_yield", 65, "MPa", f"ASTM D638, {AM}", None, "Table 1 › Amorphous › Tensile Yield Strength"),
    ("impact_izod_notched", 18.2, "J/m", f"ASTM D256, {AM}", None, "Table 1 › Amorphous › Notched Izod Impact"),
    ("flexural_strength", 112, "MPa", f"ASTM D790, {AM}", None, "Table 1 › Amorphous › Flexural Strength"),
    ("flexural_modulus", 3585, "MPa", f"ASTM D790, {AM}", None, "Table 1 › Amorphous › Flexural Modulus"),
    ("hdt_0_45mpa", 54, "°C", f"ASTM E2092, 66 psi (0.455 MPa), {AM}", None, "Table 1 › Amorphous › Heat Distortion Temperature"),
    ("mold_shrinkage", (0.2, 0.4), "%", AM, None, "Table 1 › Amorphous › Molded Linear Shrinkage"),
    ("melting_temperature", (165, 180), "°C", "Peak crystalline melting point (no method printed)", None, "Table 1 › Peak crystalline melting point"),
  ]),
  ("pbt", "BASF", "Ultradur", "Ultradur B4520 High Speed", "Unreinforced PBT, easy flowing injection-moulding grade",
   src("BASF SE", "Ultradur B4520 High Speed – Product information", B4520,
       "Typical values for uncoloured product at 23 °C. Density printed as 1300 kg/m³ (stored as 1.30 g/cm³, unit change only)."), [
    ("density", 1.30, "g/cm³", "ISO 1183 (printed 1300 kg/m³)", 23, "Typical values › Density"),
    ("tensile_modulus", 2200, "MPa", "ISO 527-1/-2", 23, "Typical values › Tensile modulus"),
    ("tensile_strength_yield", 53, "MPa", "ISO 527-1/-2, 50 mm/min", 23, "Typical values › Yield stress"),
    ("impact_charpy_notched", 4, "kJ/m²", "ISO 179/1eA, 23 °C", 23, "Typical values › Charpy notched impact strength"),
    ("hdt_1_8mpa", 55, "°C", "ISO 75-1/-2, HDT A (1.80 MPa)", None, "Typical values › HDT A"),
    ("hdt_0_45mpa", 130, "°C", "ISO 75-1/-2, HDT B (0.45 MPa)", None, "Typical values › HDT B"),
    ("melting_temperature", 223, "°C", "ISO 11357-1/-3, DSC", None, "Typical values › Melting temperature"),
    ("dielectric_strength", 36, "kV/mm", "IEC 60243-1, K20/K20, 60×60×1 mm³", 23, "Typical values › Electric strength"),
    ("water_absorption_saturation", 0.5, "%", "similar to ISO 62, equilibrium in water at 23 °C", 23, "Typical values › Water absorption"),
    ("flammability_rating", "HB", None, "UL-94 / IEC 60695-11-10, 0.4 mm and 1.5 mm", None, "Typical values › Burning behaviour"),
  ]),
  ("ps", "BASF", "Polystyrol", "Polystyrol 158 K", "General purpose PS (GPPS), heat resistant, rapid freezing",
   src("BASF", "Polystyrol 158 K – Product information", PS158, "Typical values at 23 °C."), [
    ("density", 1.05, "g/cm³", "ISO 1183", 23, "Typical values › Density"),
    ("tensile_modulus", 3350, "MPa", "ISO 527-1/2", 23, "Typical values › Tensile modulus"),
    ("tensile_strength_break", 56, "MPa", "ISO 527-1/-2", 23, "Typical values › Stress at break"),
    ("elongation_at_break", 2, "%", "ISO 527-1/-2", 23, "Typical values › Strain at break"),
    ("flexural_strength", 101, "MPa", "ISO 178", 23, "Typical values › Flexural strength"),
    ("vicat_softening", 101, "°C", "ISO 306, VST/B/50", None, "Typical values › Vicat softening temperature VST/B/50"),
    ("hdt_1_8mpa", 84, "°C", "ISO 75-1/-2, HDT A (1.80 MPa)", None, "Typical values › HDT A"),
    ("hdt_0_45mpa", 94, "°C", "ISO 75-1/-2, HDT B (0.45 MPa)", None, "Typical values › HDT B"),
  ]),
  ("pvc", "Röchling", "Trovidur", "Trovidur EPC white", "PVC-U sheet (Röchling, release 20/09/2023)",
   src("Röchling", "Trovidur EPC white – Technical Data Sheet (EN) [591182]", TROV,
       "Release 20/09/2023. Values printed with decimal commas."), [
    ("density", 1.44, "g/cm³", "DIN EN ISO 1183-1", None, "General properties › Density"),
    ("tensile_strength_yield", 52, "MPa", "DIN EN ISO 527", None, "Mechanical properties › Yield stress"),
    ("elongation_at_break", 20, "%", "DIN EN ISO 527", None, "Mechanical properties › Elongation at break"),
    ("tensile_modulus", 2800, "MPa", "DIN EN ISO 527", None, "Mechanical properties › Tensile modulus of elasticity"),
    ("impact_charpy_notched", 4, "kJ/m²", "DIN EN ISO 179 (notch type not printed)", None, "Mechanical properties › Notched impact strength"),
    ("hardness_shore_d", 81, "Shore D", "DIN EN ISO 868", None, "Mechanical properties › Shore hardness"),
    ("flexural_strength", 80, "MPa", "DIN EN ISO 178", None, "Mechanical properties › Bending strength"),
    ("thermal_conductivity", 0.16, "W/(m·K)", "DIN 52612-1", None, "Thermal properties › Thermal conductivity"),
    ("vicat_softening", 76, "°C", "DIN EN ISO 306, Vicat B", None, "Thermal properties › Vicat softening temperature"),
    ("dielectric_strength", 12, "kV/mm", "IEC 60243", None, "Electrical properties › Dielectric strength"),
    ("flammability_rating", "V-0", None, "UL 94, from 4 mm (printed 'V0')", None, "General properties › Flammability"),
  ]),
]

SKIPPED = """
Left out on purpose:
  * Ingeo: 'Tensile Elongation' (yield or break not stated), specific gravity (not density), 3001D HDT (load not
    printed), the 3100HP crystalline column (nucleated formula), flexural values printed without a psi unit label
    were taken from the MPa brackets only.
  * Ultradur B4520 HS: MVR (cm³/10 min is not MFR), nominal strain at break '>50 %' (open-ended), Charpy
    unnotched (no property), processing temperatures.
  * Polystyrol 158 K: Charpy unnotched, ball hardness, VST/A, MVR, resistivities (exponent lost in the PDF text).
  * Trovidur EPC: water absorption (no duration printed), HDT (load not printed), CLTE ('~0,075 mm/m K'),
    service temperature range, resistivities ('>10^15' exponent lost), dielectric constant (frequency not printed).
"""

def main():
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch 004 ({ACCESSED}) — generated by supabase/data/property_batch_004.py
-- PLA (NatureWorks), PBT + PS (BASF), PVC (Röchling) from public datasheets. Sourced values only; every row cites its page and table.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after batches 001–003.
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
