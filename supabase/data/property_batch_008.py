#!/usr/bin/env python3
"""
Polywa property data, batch 008 (collected 2026-12-21/22): common polymers that had no values at all.

LLDPE, PUR and epoxy first, then the widely used families of packages/content/src/polymer-usage.ts (tier 2).

Every value was read from the page or PDF named in its source, twice with differently worded requests, and both
reads agreed; a row whose two reads differed is not here (see SKIPPED). Values are copied as printed. The only
changes are exact unit rescaling, and exact °F -> °C where the page prints only °F:
  kg/m³ -> g/cm³, GPa -> MPa, 10⁻⁶/K and 10⁻⁴/K -> 10⁻⁵/K, Ω·m -> Ω·cm.
All rows go in as 'in_review'; an editor must open each source and verify the value in the admin panel.

How some rows are stored:
  * Bounds stay bounds: '>30' or 'min. 16' is stored as value_min only, never as a typical value.
  * Rubbers, brittle thermosets and films: a row printed as plain 'tensile strength' is stored under 'tensile strength
    at break' with that wording in its test conditions (TS).
  * Reinforced grades of a resin that also exists unreinforced (LCP GF30, PPA GF50, filled PUR) carry filler_summary, so they
    never stand in for the base polymer. Materials that are composites by definition (GFRP, CFRP, SMC, BMC, long-fibre PP)
    and moulding compounds (PF, MF, UF) do not.
  * Rubber data describe one vulcanised compound, not the raw polymer; the grade description says so.

Run:  python3 supabase/data/property_batch_008.py > supabase/data/property_batch_008.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b1", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_001.py"))
b1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b1)

ACCESSED = "2026-12-21"
BATCH = "polywa-batch-008"
b1.ACCESSED = ACCESSED  # source_sql reads the module-level date

TS = "printed as 'tensile strength'"
FILM = "film, machine direction (MD)"
MIN = lambda x: (x, None)  # printed as '>x' or 'min. x'
G, MPA, PC, C, KJ, D, A, W, CL, OC, KV = "g/cm³", "MPa", "%", "°C", "kJ/m²", "Shore D", "Shore A", "W/(m·K)", "10⁻⁵/K", "Ω·cm", "kV/mm"
MFR = "g/10 min"

# property key + its unit, by short name
P = {
    "rho": ("density", G), "mfr": ("melt_flow_rate", MFR), "shr": ("mold_shrinkage", PC), "wa": ("water_absorption_24h", PC),
    "wsat": ("water_absorption_saturation", PC),
    "ty": ("tensile_strength_yield", MPA), "tb": ("tensile_strength_break", MPA), "e": ("tensile_modulus", MPA),
    "eb": ("elongation_at_break", PC), "fs": ("flexural_strength", MPA), "fm": ("flexural_modulus", MPA),
    "ch": ("impact_charpy_notched", KJ), "iz": ("impact_izod_notched", "J/m"), "izk": ("impact_izod_notched", KJ),
    "sa": ("hardness_shore_a", A), "sd": ("hardness_shore_d", D), "rock": ("hardness_rockwell", None),
    "tg": ("glass_transition_temperature", C), "tm": ("melting_temperature", C), "hb": ("hdt_0_45mpa", C), "ha": ("hdt_1_8mpa", C),
    "vic": ("vicat_softening", C), "tc": ("thermal_conductivity", W), "cte": ("clte", CL), "cut": ("continuous_use_temperature", C),
    "vr": ("volume_resistivity", OC), "ds": ("dielectric_strength", KV), "ul": ("flammability_rating", None),
}

def src(publisher, title, url, note, kind="manufacturer_tds"):
    return dict(kind=kind, title=title, publisher=publisher, url=url, notes=f"[{BATCH}] {note}")

TDS = "Manufacturer technical data sheet; typical values, not specifications."
LYB_PAGE = "LyondellBasell product page, 'Typical Properties' section. The page does not name the test standard for each row."
HOSTED = "Manufacturer data sheet, copy hosted by a third party ({}); typical values, not specifications."
FST = "Freudenberg material data sheet of one vulcanised seal compound; typical values."
ROE = ("Röchling 'Material properties' brochure (engineering plastics tables). Averages per the brochure; standards are "
       "named in the column headers.")
ROE_URL = "https://www.roechling.com/fileadmin/downloads/Roechling_Industrial/Brochures/EN/Material_properties-DE-EN-FR.pdf"
ROE_SRC = src("Röchling Industrial", "Material properties (DE-EN-FR) – brochure", ROE_URL, ROE)
SIKA = "Sika product data sheet, cured neat system; the sheet also names Sika's internal CQP methods."
INEOS_URL = "https://www.ineos.com/contentassets/dba2e2eb06594d74b59c041e265fe507/2026_styrenics_product_presentation_emea_rev_august2026.pdf"
INEOS_SRC = src("INEOS Styrolution", "Styrenics product presentation EMEA, August 2026", INEOS_URL, "Manufacturer product tables; typical values.")

ISO527, ISO178, ISO1183, ISO868, DSC, V306 = "ISO 527", "ISO 178", "ISO 1183", "ISO 868", "ISO 11357 (DSC)", "ISO 306"
DIN527, DIN179 = "DIN EN ISO 527", "DIN EN ISO 179"
DRY = "dry"

def roe(density, ty, eb, e, ch, sd, tm, tc, cte, cut, ha, vr, ds):
    rows = [("rho", density, "DIN EN ISO 1183-1"), ("ty", ty, DIN527), ("eb", eb, DIN527), ("e", e, DIN527), ("ch", ch, DIN179 + " (Charpy)"),
            ("sd", sd, "DIN EN ISO 868"), ("tc", tc, "DIN 52612"), ("cte", cte, "DIN 53752"), ("cut", cut, "service temperature, long term (no standard stated)"),
            ("ha", ha, "DIN EN ISO 75, method A"), ("vr", vr, "IEC 60093"), ("ds", ds, "IEC 60243")]
    if tm is not None:
        rows.append(("tm", tm, "ISO 11357-3"))
    return rows

def fst(density, rho_std, hard, hard_std, ts, eb, t_std):
    return [("rho", density, rho_std), ("sa", hard, hard_std), ("tb", ts, f"{t_std}; {TS}"), ("eb", eb, t_std)]

# (polymer slug, manufacturer, trade name, grade code, description, source, locator, rows)
# row: (short key, value | (min, max) | MIN(x) | text, test conditions)
GRADES = [
  # ---------------------------------------------------------------- the three missing top-tier polymers
  ("lldpe", "SABIC", "SABIC LLDPE", "SABIC LLDPE 118WJ", "Butene LLDPE for general-purpose blown film, with slip and antiblock",
   src("SABIC", "SABIC LLDPE 118WJ – technical data sheet",
       "https://www.polydisteurope.com/assets/uploads/files/SABIC%C2%AE_LLDPE_118WJ_Global_Technical_Data_Sheet.pdf", HOSTED.format("Polydist Europe")),
   "Data sheet › typical values; film: 30 µm, blow-up ratio 2.5", [
    ("mfr", 1.0, "190 °C / 2.16 kg, ISO 1133"), ("rho", 0.918, "ASTM D1505"), ("e", 160, "ISO 527-3, 30 µm " + FILM),
    ("tb", 37, "ISO 527-3, 30 µm " + FILM), ("eb", 600, "ISO 527-3, 30 µm " + FILM), ("vic", 101, "ISO 306, VST/A, 10 N"), ("tm", 121, "DSC, SABIC method")]),
  ("lldpe", "LyondellBasell", "Petrothene", "Petrothene GA501022", "LLDPE for film extrusion, with slip and antiblock",
   src("LyondellBasell", "Petrothene GA501022 – product page", "https://www.lyondellbasell.com/en/polymers/p/Petrothene-GA501022/4088b03c-1194-4a54-8d1d-f8e4e0284fbc", LYB_PAGE),
   "Product page › Typical Properties", [
    ("mfr", 1.0, "190 °C / 2.16 kg"), ("rho", 0.918, "base resin, 23 °C"), ("tb", 45.5, FILM + ", gauge not stated"), ("eb", 580, FILM + ", gauge not stated"),
    ("vic", 107, "method not stated")]),
  ("pur", "Sika", "SikaBiresin", "SikaBiresin UR419", "Two-component polyurethane casting elastomer, cured 14 days at 23 °C",
   src("Sika", "SikaBiresin UR419 – product data sheet", "https://deu.sika.com/dms/getdocument.get/c0ce2a4d-b500-4a1a-870a-810ccc4eed97/sikabiresin-ur419.pdf", SIKA),
   "Product data sheet › typical product data", [
    ("rho", 1.1, "mixed system, printed in kg/l"), ("sa", 98, ISO868), ("sd", 54, ISO868), ("tb", 25, f"ISO 527; {TS}"), ("eb", 320, ISO527)]),
  ("pur", "Sika", "SikaBiresin", "SikaBiresin F40", "Mineral-filled fast-casting rigid polyurethane, cured 7 days at 23 °C",
   src("Sika", "SikaBiresin F40 – product data sheet", "https://deu.sika.com/dms/getdocument.get/8690117d-30c2-4ea5-a2fb-9cc900dd9251/sikabiresin-f40.pdf", SIKA),
   "Product data sheet › typical product data", [
    ("sd", 84, ISO868), ("tb", 23, f"ISO 527; {TS}"), ("e", 4800, ISO527), ("fs", 61, ISO178), ("fm", 3750, ISO178),
    ("hb", 97, "ISO 75B; post-cured 24 h at 80 °C"), ("tg", 69, "ISO 11359 (TMA)"), ("cte", 8.5, "ISO 11359, 15–110 °C")]),
  ("epoxy", "Sika", "SikaBiresin", "SikaBiresin CR141", "Unreinforced anhydride-cured epoxy, 3 h 80 °C + 3 h 120 °C + 3 h 140 °C",
   src("Sika", "SikaBiresin CR141 – product data sheet", "https://industry.sika.com/content/dam/dms/deaddconst01/m/sikabiresin-cr141.pdf", SIKA),
   "Product data sheet › typical product data", [
    ("tg", 139, DSC), ("tb", 78, f"ISO 527; {TS}"), ("e", 3200, ISO527), ("fs", 145, ISO178), ("fm", 3100, ISO178), ("sd", 87, ISO868), ("hb", 137, "ISO 75B")]),
  ("epoxy", "Sika", "SikaBiresin", "SikaBiresin CR83 / CH83-6", "Unreinforced epoxy infusion resin with hardener CH83-6, cured 8 h at 70 °C",
   src("Sika", "SikaBiresin CR83 – product data sheet", "https://industry.sika.com/content/dam/dms/deaddconst01/z/sikabiresin-cr83.pdf", SIKA),
   "Product data sheet › typical product data, column CH83-6", [
    ("rho", 1.15, "cured, printed in g/ml"), ("tg", 80, DSC), ("tb", 91, f"ISO 527; {TS}"), ("e", 3200, ISO527), ("fs", 134, ISO178), ("fm", 3350, ISO178),
    ("sd", 85, ISO868), ("ha", 79, "ISO 75A")]),
  # ---------------------------------------------------------------- polyolefins and PVC
  ("mdpe", "LyondellBasell", "Lupolen", "Lupolen 3721C", "MDPE (hexene) for stiff film",
   src("LyondellBasell", "Lupolen 3721C – product page", "https://www.lyondellbasell.com/en/polymers/p/Lupolen-3721C/5b8aca15-d207-4b6b-ad94-9bd9467ec605", LYB_PAGE),
   "Product page › Typical Properties", [
    ("mfr", 0.6, "190 °C / 5.0 kg"), ("rho", 0.937, None), ("e", 700, None), ("ty", 20, None), ("vic", 121, "Vicat A/50"), ("tm", 127, "peak melting point")]),
  ("eva", "LyondellBasell", "Ultrathene", "Ultrathene UE624000", "EVA copolymer with 18 % vinyl acetate, film and moulding",
   src("LyondellBasell", "Ultrathene UE624000 – product page", "https://www.lyondellbasell.com/en/polymers/p/Ultrathene-UE624000/bbec6761-9ce7-4a99-ab26-9354686f9711", LYB_PAGE),
   "Product page › Typical Properties", [
    ("mfr", 2.1, "'equivalent melt index', load not stated"), ("sa", 91, None), ("vic", 61, "Vicat A1"), ("eb", 560, FILM)]),
  ("bio-pe", "Braskem", "I'm green", "SHC7260", "Bio-based HDPE for injection moulding, min. 94 % biobased carbon",
   src("Braskem", "SHC7260 – data sheet (ISO)", "https://fkur.com/wp-content/uploads/SHC7260-enUS-ISO.pdf", HOSTED.format("FKuR, distributor")),
   "Data sheet › control and typical properties, compression-moulded plaque", [
    ("mfr", 7.2, "190 °C / 2.16 kg, ISO 1133"), ("rho", 0.959, "ISO 1183-1"), ("ty", 30, ISO527), ("tb", 15, ISO527), ("eb", 220, ISO527),
    ("fm", 1340, ISO178), ("vic", 126, "ISO 306, 10 N"), ("hb", 76, "ISO 75, 0.455 MPa")]),
  ("pe-x", "Uponor", "Uponor PEX", "Uponor Aqua PE-Xa pipe", "Peroxide-crosslinked PE-Xa pipe material, crosslinking above 70 %",
   src("Uponor", "Aqua PEX piping system – technical information 1135536 v3", "https://brandportal.uponor.com/m/7f2a7ca3918eecd5/original/TI-Aqua-PEX-piping-system-EN-1135536-v3.pdf",
       "Manufacturer technical information, material table for PE-Xa pipe at 20 °C."),
   "p. 10, section 5.1 Technical specifications", [
    ("rho", 0.938, None), ("tb", (19, 26), f"DIN 53455, 20 °C; {TS}"), ("e", (800, 900), "DIN 53457, 20 °C"), ("eb", (350, 550), "DIN 53455, 20 °C"),
    ("cte", 14, "DIN 53752, 20 °C"), ("tc", 0.35, "DIN 52612, 20 °C")]),
  ("pp-h", "Röchling", "Polystone P", "Polystone P homopolymer EHS natural", "PP homopolymer sheet; most values printed as lower limits",
   src("Röchling Industrial", "Polystone P (Homopolymer) EHS natural – product page",
       "https://www.roechling.com/industrial/materials/thermoplastics/industrial-plastics/pp-h/polystone-p-homopolymer-ehs-natural-718584", "Röchling product page, guideline values."),
   "Product page › technical data", [
    ("rho", MIN(0.90), "DIN EN ISO 1183-1, printed as '>0.90'"), ("ty", MIN(30), DIN527 + ", printed as '>30'"), ("eb", MIN(50), DIN527 + ", printed as '>50'"),
    ("e", MIN(1500), DIN527 + ", printed as '>1500'"), ("ch", MIN(4), DIN179 + ", printed as '>4'"), ("sd", MIN(70), "DIN EN ISO 868, printed as '>70'"),
    ("tm", (162, 167), "ISO 11357-3"), ("tc", 0.20, "DIN 52612-1"), ("cte", (12, 19), "DIN 53752"), ("vic", 90, "DIN EN ISO 306, Vicat B")]),
  ("tpo", "LyondellBasell", "Hifax", "Hifax CA 12 A", "Reactor TPO (Catalloy process), soft",
   src("LyondellBasell", "Hifax CA 12 A – product page", "https://www.lyondellbasell.com/en/polymers/p/Hifax-CA-12-A/08d99d15-41ac-4a65-84d1-e7710d0460cd", LYB_PAGE),
   "Product page › Typical Properties", [
    ("mfr", 0.8, "230 °C / 2.16 kg"), ("rho", 0.88, "23 °C, method A"), ("fm", 330, None), ("ty", 9, None), ("tb", 13, None), ("eb", 550, None),
    ("ch", 70, "23 °C"), ("sd", 36, None), ("vic", 78, "Vicat A50"), ("hb", 50, "0.45 MPa, unannealed"), ("tm", 163, None)]),
  ("poe", "Borealis", "Queo", "Queo 7007LA", "Ethylene-octene elastomer, metallocene solution process",
   src("Borealis", "Queo 7007LA – product data sheet", "https://www.borealisgroup.com/storage/Datasheets/7007LA-PDS-REG_WORLD-EN-V4-PDS-WORLD-53860-PDS_QUEO%207007LA_4_12022024.pdf", TDS),
   "Product data sheet › physical properties", [
    ("rho", 0.870, "ISO 1183-1"), ("mfr", 6.6, "190 °C / 2.16 kg, ISO 1133-1"), ("fm", 8, "ISO 527-1 (as printed), moulded plaque"), ("tb", 6, ISO527),
    ("eb", MIN(400), "ISO 527-1, printed as '>400'"), ("tm", 60, "ISO 11357-3"), ("vic", 35, "ISO 306, A50, 10 N"), ("sa", 71, ISO868)]),
  ("lft", "SABIC", "STAMAX", "STAMAX 30YM240", "Long-glass-fibre PP with 30 % glass, injection moulding",
   src("SABIC", "STAMAX 30YM240 – data sheet, revision 2014-09-08", "https://plasticker.de/docs/recybase/34087_1758022473.pdf", HOSTED.format("plasticker.de")),
   "Data sheet › typical values, injection-moulded, 23 °C", [
    ("rho", 1.12, ISO1183), ("e", 6650, "ISO 527/1B"), ("tb", 110, f"ISO 527/1B; {TS}"), ("eb", 2.3, "ISO 527/1B"), ("fm", 5900, ISO178), ("fs", 147, ISO178),
    ("ch", 19, "ISO 179/1eA, 23 °C"), ("ha", 156, "ISO 75/A, 1.80 MPa"), ("cte", 4.1, "ASTM D 696, 23–80 °C")]),
  ("pvc-u", "Röchling", "Trovidur", "Trovidur PVC-U grey", "Rigid PVC sheet",
   src("Röchling Industrial", "Trovidur PVC-U grey – technical data sheet", "https://www.roechling.com/fileadmin/assets/Trovidur%C2%AE%20PVC-U%20grey%20%E2%80%93%20Technical%20Data%20Sheet%20(EN).pdf", TDS),
   "Technical data sheet", [
    ("rho", 1.45, "DIN EN ISO 1183-1"), ("ty", 45, DIN527), ("eb", 15, DIN527), ("e", 3000, DIN527), ("ch", 2, DIN179), ("sd", 79, "DIN EN ISO 868"),
    ("tc", 0.2, "DIN 52612-1"), ("cte", 8, "DIN 53752"), ("cut", 60, "upper end of 'service temperature, long term 0…60 °C'"), ("vr", 1e15, "DIN EN 62631-3-1"),
    ("ul", "V-0", "UL 94, 3 mm and 6 mm")]),
  ("cpvc", "Röchling", "Trovidur", "Trovidur PHT", "PVC-C sheet",
   src("Röchling Industrial", "Trovidur PHT – product page", "https://roechling.com/industrial/materials/thermoplastics/industrial-plastics/pvc-c/trovidur-pht-591021", "Röchling product page, guideline values."),
   "Product page › technical data", [
    ("rho", 1.64, "DIN EN ISO 1183-1"), ("ty", 60, DIN527), ("eb", 15, DIN527), ("e", 3000, DIN527), ("ch", 6, DIN179), ("sd", 82, "DIN EN ISO 868"),
    ("tc", 0.13, "DIN 52612-1"), ("vic", 107, "DIN EN ISO 306, Vicat B")]),
  ("pvc-p", "Angst+Pfister", "PVC 63.323", "PVC 63.323-01", "Soft PVC compound, black",
   src("Angst+Pfister", "PVC 63.323-01 – sealing technology data sheet", "https://www.apsoparts.com/media/downloads/asset//std.lang.all/3-/01/PVC_63_323-01.pdf", TDS),
   "Data sheet", [
    ("rho", 1.3, None), ("sa", 60, "ISO 868, printed as '60 ±2'"), ("tb", MIN(9), f"ISO 527, printed as '≥ 9'; {TS}"), ("eb", MIN(250), "ISO 527, printed as '≥ 250'"),
    ("cut", 50, "maximum operating temperature, long term (no standard stated)")]),
  # ---------------------------------------------------------------- styrenics
  ("asa", "INEOS Styrolution", "Luran S", "Luran S 757R", "ASA for injection moulding",
   src("INEOS Styrolution", "Luran S 757R – technical data sheet, 2018-12-12", "https://plasticker.de/docs/recybase/35956_1735808178.pdf", HOSTED.format("plasticker.de")),
   "Technical data sheet", [
    ("rho", 1.07, ISO1183), ("e", 2600, ISO527), ("ty", 56, "ISO 527, 23 °C"), ("eb", 8, "ISO 527, nominal, 23 °C"), ("fs", 80, "ISO 178, 23 °C"), ("ch", 12, "ISO 179/1eA, 23 °C"),
    ("vic", 98, "ISO 306, B/50"), ("ha", 97, "ISO 75, annealed 4 h at 80 °C"), ("hb", 101, "ISO 75, annealed 4 h at 80 °C"), ("tc", 0.17, "DIN 52612-1"),
    ("cte", (8, 11), "ISO 11359"), ("vr", 1e14, "IEC 62631-3-1"), ("ul", "HB", "IEC 60695-11-10, 1.5 mm")]),
  ("san", "INEOS Styrolution", "Luran", "Luran 368R", "SAN for injection moulding", INEOS_SRC, "p. 8, Luran table", [
    ("e", 3700, "ISO 527, 23 °C"), ("eb", 3, "ISO 527, 23 °C"), ("ch", 2, "ISO 179/1eA, 23 °C"), ("vic", 106, "ISO 306, B/50")]),
  ("hips", "INEOS Styrolution", "Styrolution PS", "Styrolution PS 454N", "High-impact polystyrene for injection moulding", INEOS_SRC, "p. 62, HIPS table", [
    ("e", 2200, "ISO 527, 23 °C"), ("eb", 25, "ISO 527, 23 °C"), ("ch", 8, "ISO 179/1eA, 23 °C"), ("vic", 82, "ISO 306, B/50")]),
  ("gpps", "INEOS Styrolution", "Styrolution PS", "Styrolution PS 165N/L", "General-purpose polystyrene", INEOS_SRC, "p. 58, GPPS table", [
    ("e", 3300, "ISO 527, 23 °C"), ("fs", 86, "ISO 178, 23 °C"), ("vic", 89, "ISO 306, B/50")]),
  ("eps", "Saint-Gobain Isover", "Isover EPS", "Isover EPS 100", "Expanded polystyrene insulation board",
   src("Saint-Gobain Isover", "Isover EPS 100 – technical sheet", "https://www.isover.cz/dokumenty/technicke-listy/tl-isover-eps-100-en.pdf", TDS), "Technical sheet", [
    ("rho", (0.018, 0.020), "EN ISO 29470, indicative; printed in kg/m³"), ("tc", 0.037, "declared value λD, EN 12667"), ("cut", 80, "maximum temperature for use (no standard stated)")]),
  ("xps", "BASF", "Styrodur", "Styrodur 3035 CS", "Extruded polystyrene insulation board",
   src("BASF SE", "Styrodur technical data, PMFS 1609 BE 09.2016 B", "https://www.backtoearth.co.uk/wp-content/uploads/2023/10/styrodur_technical_data.pdf", HOSTED.format("Back to Earth, distributor")),
   "Technical data table, column 3035 CS", [
    ("tc", (0.034, 0.038), "declared value λD, DIN EN 13164, 50–200 mm board"), ("cte", 8, "DIN 53752, longitudinal"), ("cut", 75, "application temperature limit, DIN EN 14706")]),
  # ---------------------------------------------------------------- polyesters, PC blends, clear plastics, films
  ("petg", "Eastman", "Eastar", "Eastar 6763", "Clear amorphous copolyester",
   src("Eastman", "Eastar copolyester 6763 – technical data sheet", "https://productcatalog.eastman.com/tds/ProdDatasheet.aspx?product=71040786&pn=Eastar+Copolyester+6763", TDS),
   "Technical data sheet, injection-moulded", [
    ("rho", 1.27, "ASTM D 792 (specific gravity)"), ("ty", 50, ISO527), ("tb", 28, ISO527), ("eb", 100, ISO527), ("fm", 2000, ISO178), ("fs", 68, ISO178),
    ("izk", 6.2, "ISO 180, 23 °C"), ("hb", 70, "ASTM D 648, 0.455 MPa"), ("ha", 64, "ASTM D 648, 1.82 MPa"), ("vic", 85, "ASTM D 1525"), ("tg", 80, "DSC"),
    ("tc", 0.21, "ASTM C 177"), ("ds", 16, "ASTM D 149, short time"), ("vr", 1e15, "ASTM D 257")]),
  ("apet", "Oadby Plastics", "A-PET", "A-PET sheet (Oadby)", "Amorphous PET sheet, supplier data",
   src("Oadby Plastics", "A-PET – product datasheet, October 2025", "https://www.oadbyplastics.co.uk/wp-content/uploads/2025/11/A-PET-Product-Datasheet.pdf",
       "Sheet supplier's data sheet, based on manufacturers' standard tests; guidance only."), "Product datasheet", [
    ("rho", 1.33, "ISO 1183-1"), ("e", 2400, "ISO 527-2"), ("fm", 2400, ISO178), ("ch", 4, "ISO 179-1/1eA"), ("vic", 70, "ISO 306, B/50"), ("tc", 0.20, "ISO 22007-1, 23 °C"),
    ("ds", 17, "IEC 60243-1"), ("cut", 65, "maximum service temperature, long term (no standard stated)")]),
  ("pc-pbt", "Covestro", "Makroblend", "Makroblend UT6007", "PC+PBT blend, impact-modified, UV-stabilised",
   src("Covestro AG", "Makroblend UT6007 – product page", "https://solutions.covestro.com/en/products/makroblend/makroblend-ut6007_000000000000953625", "Covestro Solution Center product page; typical values, not specifications."),
   "Product page › property data table", [
    ("rho", 1.2, "ISO 1183-1, 23 °C"), ("e", 2200, "ISO 527-1,-2, 1 mm/min"), ("ty", 60, "ISO 527-1,-2, 50 mm/min"), ("eb", MIN(50), "nominal, printed as '>50'"),
    ("fm", 2150, "ISO 178, 2 mm/min"), ("ch", 60, "ISO 179-1/1eA, 23 °C"), ("hb", 110, "ISO 75-1,-2"), ("ha", 85, "ISO 75-1,-2"), ("vic", 126, "ISO 306, 50 N, 120 °C/h"),
    ("cte", 9, "23–55 °C, parallel and normal"), ("tc", 0.2, None), ("ds", 30, "1 mm"), ("ul", "HB", "UL 94, 1.6 mm (Covestro test)")]),
  ("coc", "TOPAS Advanced Polymers", "TOPAS", "TOPAS 6013M-07", "COC with high heat resistance",
   src("TOPAS Advanced Polymers", "TOPAS 6013M-07 – technical data sheet", "https://topas.com/wp-content/uploads/2023/05/TDS-6013M-07_e.pdf", TDS), "Technical data sheet", [
    ("rho", 1.02, ISO1183), ("e", 2900, "ISO 527-3 (as printed), 1 mm/min"), ("tb", 63, "ISO 527-3 (as printed), 5 mm/min"), ("eb", 2.6, "ISO 527-3 (as printed), 5 mm/min"),
    ("ch", 1.7, "ISO 179/1eA, 23 °C"), ("tg", 142, "ISO 11357-1,-2, 20 °C/min"), ("hb", 130, "ISO 75-1,-2")]),
  ("evoh", "Kuraray", "EVAL", "EVAL F101B", "EVOH with 32 mol% ethylene",
   src("Kuraray (EVAL Europe N.V.)", "EVAL F101B – technical data sheet, 2020-08-07", "https://eval.kuraray.com/wp-content/uploads/2021/11/tds_eval__f101b.pdf", TDS), "Technical data sheet", [
    ("mfr", 1.6, "190 °C / 2.16 kg, ISO 1133"), ("rho", 1.19, "ISO 1183-3"), ("tm", 183, "ISO 11357"), ("tg", 60, "ISO 11357"), ("vic", 172, V306),
    ("tb", 34, "ISO 527, dry, 23 °C"), ("eb", 15, "ISO 527, dry, 23 °C"), ("e", 4500, "ISO 527, dry, 23 °C"), ("fm", 4300, "ISO 178, dry, 23 °C")]),
  ("pvb", "Eastman", "Saflex", "Saflex Clear RB", "Plasticised PVB interlayer for laminated glass, 0.76 mm",
   src("Eastman", "Saflex Clear – product bulletin AI-ARCH-4321", "https://saflex-vanceva.eastman.com/content/dam/saflex/product-pages/saflex-clear/ai-arch-4321_saflex_clear_product_bulletin.pdf", TDS),
   "Product bulletin › typical properties", [
    ("rho", 1.07, "ASTM D792 (specific gravity), 23 °C"), ("tb", 25, f"ISO 527-3, 23 °C, 50 % RH, 50 mm/min; {TS}"), ("eb", 266, "ISO 527-3, 23 °C, 50 % RH, 50 mm/min"),
    ("sd", 52, "ASTM D2240, sheets stacked to 12.5 mm"), ("cte", 15.5, "ASTM D831 (as printed), 30–100 °C")]),
  ("ca", "Eastman", "Tenite", "Tenite Acetate 105E1R26033", "Cellulose acetate with 33 % plasticizer",
   src("Eastman", "Tenite Acetate 105E1R26033 – technical data sheet", "https://productcatalog.eastman.com/tds/ProdDatasheet.aspx?product=71003292&pn=Tenite+Acetate+105E1R26033++-+Clear+-+Trsp", TDS),
   "Technical data sheet, 23 °C, 50 % RH", [
    ("rho", 1.27, "ASTM D 792 (specific gravity)"), ("ty", 26.2, "ASTM D 638"), ("tb", 29.6, "ASTM D 638"), ("eb", 30, "ASTM D 638"), ("fm", 1655, "ASTM D 790"),
    ("iz", 219, "ASTM D 256, 23 °C"), ("hb", 74, "ASTM D 648, 0.455 MPa, conditioned 4 h at 70 °C"), ("ha", 63, "ASTM D 648, 1.82 MPa, conditioned 4 h at 70 °C"),
    ("wa", 2.3, "ASTM D 570, 24 h immersion"), ("tc", (0.17, 0.33), "ASTM C 177")]),
  # ---------------------------------------------------------------- polyamides, POM, PPE
  ("pa11", "Arkema", "Rilsan", "Rilsan BMNO", "Unfilled bio-based PA 11, no additives",
   src("Arkema", "Rilsan BMNO – technical data sheet", "https://hpp.arkema.com/assets/arkema/TDS_RILSAN%C2%AE%20BMNO_en_WW.pdf", TDS), "Technical data sheet", [
    ("rho", 1.03, "ISO 1183-1, 23 °C"), ("e", 1280, "ISO 527-1/-2, 23 °C, conditioned"), ("ty", 41, "ISO 527-1/-2, 23 °C, conditioned"), ("tb", 58, "ISO 527-1/-2, 23 °C, conditioned"),
    ("fm", 1140, "ISO 178, 23 °C, conditioned"), ("ch", 8.3, "ISO 179 1eA, 23 °C, conditioned"), ("sd", 68, "ISO 868, 15 s, conditioned"), ("hb", 145, "ISO 75-1/-2"),
    ("ha", 50, "ISO 75-1/-2"), ("tm", 189, "ISO 11357-1/-3, 10 °C/min"), ("wsat", 1.9, "ISO 62, 23 °C, immersion to equilibrium"), ("ul", "HB", "IEC 60695-11-10, 0.8 mm")]),
  ("pa610", "Evonik", "VESTAMID Terra", "VESTAMID Terra HS16", "Unfilled PA 610, 63 % biobased carbon",
   src("Evonik", "VESTAMID Terra – brochure (EN)", "https://products.evonik.com/assets/32/47/VESTAMID_Terra_EN_EN_243247.pdf", TDS), "Property table, column HS16", [
    ("rho", 1.06, ISO1183), ("tm", 223, DSC), ("tg", 48, DSC), ("vic", 196, "ISO 306, B, 50 N"), ("ty", 61, ISO527), ("e", 2100, ISO527), ("ch", 6, "ISO 179/1eA, 23 °C")]),
  ("pa1010", "Evonik", "VESTAMID Terra", "VESTAMID Terra DS16", "Unfilled PA 1010, 100 % biobased carbon",
   src("Evonik", "VESTAMID Terra – brochure (EN)", "https://products.evonik.com/assets/32/47/VESTAMID_Terra_EN_EN_243247.pdf", TDS), "Property table, column DS16", [
    ("rho", 1.05, ISO1183), ("tm", 200, DSC), ("tg", 37, DSC), ("vic", 171, "ISO 306, B, 50 N"), ("ty", 54, ISO527), ("e", 1700, ISO527), ("ch", 7, "ISO 179/1eA, 23 °C")]),
  ("pa612", "Evonik", "VESTAMID", "VESTAMID D18", "Unfilled PA 612",
   src("Evonik", "VESTAMID D18 – technical data", "https://knowde.com/stores/evonik/products/vestamid-d18",
       "Manufacturer data on Knowde. The page prints US units; only rows that convert exactly (°F to °C) or need no conversion are stored."), "Technical data, dry", [
    ("rho", 1.06, "ISO 1183, dry"), ("eb", 190, "ISO 527, nominal, dry"), ("tm", 215, "ISO 11357-1/-3; printed as 419 °F"), ("ha", 60, "ISO 75-1/-2; printed as 140 °F"),
    ("hb", 140, "ISO 75-1/-2; printed as 284 °F"), ("vic", 180, "ISO 306, B, 50 N, 50 K/h; printed as 356 °F")]),
  ("pa46", "Röchling", "Sustamid", "Sustamid 46", "Unfilled PA 46 stock shape", ROE_SRC, "Engineering plastics tables, row SUSTAMID 46",
   roe(1.18, 95, 30, 3100, 6, 84, 295, 0.30, 8, 135, 160, 1e15, 22)),
  ("ppa", "EMS-GRIVORY", "Grivory", "Grivory HTV-5H1 natural", "PA 6T/6I (PPA) with 50 % glass fibre, dry",
   src("EMS-GRIVORY", "Grivory HTV-5H1 natural – technical data sheet, April 2012", "https://plasticker.de/docs/recybase/943_1765271983.pdf", HOSTED.format("plasticker.de")), "Technical data sheet, dry", [
    ("rho", 1.65, ISO1183), ("e", 18000, "ISO 527, 1 mm/min, dry"), ("tb", 250, "ISO 527, 5 mm/min, dry"), ("eb", 2, "ISO 527, 5 mm/min, dry"), ("ch", 11, "ISO 179/1eA, 23 °C, dry"),
    ("tm", 325, DSC), ("ha", 285, "ISO 75, HDT/A"), ("cut", 150, "maximum usage temperature, long term, ISO 2578"), ("ds", 35, "IEC 60243-1"), ("vr", 1e13, "IEC 60093"), ("ul", "HB", "UL 94, 0.8 mm")]),
  ("pom-c", "Röchling", "Sustarin", "Sustarin C", "POM copolymer stock shape", ROE_SRC, "Engineering plastics tables, row SUSTARIN C",
   roe(1.41, 67, 30, 2800, 6, 81, 165, 0.31, 11, 100, 110, 1e13, 40)),
  ("pom-h", "Röchling", "Sustarin", "Sustarin H", "POM homopolymer stock shape", ROE_SRC, "Engineering plastics tables, row SUSTARIN H",
   roe(1.42, 75, 30, 3200, 10, 83, 175, 0.31, 10, 90, 110, 1e15, 25)),
  ("mppe", "SABIC", "NORYL", "NORYL 731S", "Unreinforced PPE+PS blend",
   src("SABIC", "NORYL resin 731S (Asia) – data sheet, revision 2024-03-25", "https://protolabs.com/media/55plxdm1/noryl-731s.pdf", HOSTED.format("Protolabs")), "Data sheet › typical property values", [
    ("rho", 1.08, "ASTM D 792 (specific gravity)"), ("ty", 58, "ASTM D 638, type I, 50 mm/min"), ("eb", 30, "ASTM D 638, type I, 50 mm/min"), ("fs", 93, "ASTM D 790, at yield, 1.3 mm/min"),
    ("fm", 2420, "ASTM D 790, 1.3 mm/min"), ("iz", 208, "ASTM D 256, 23 °C"), ("ha", 117, "ASTM D 648, 1.82 MPa, 3.2 mm, unannealed"), ("wa", 0.06, "ASTM D 570, 23 °C, 24 h"),
    ("ul", "HB", "UL 94, 1.5 mm")]),
  # ---------------------------------------------------------------- high performance
  ("pesu", "Röchling", "Sustason", "Sustason PES", "Unfilled PESU stock shape", ROE_SRC, "Engineering plastics tables, row SUSTASON PES",
   roe(1.37, 90, 15, 2700, 7, 85, None, 0.18, 5.5, 180, 200, 1e18, 25)),
  ("lcp", "Celanese", "Vectra", "Vectra E130i", "LCP with 30 % glass fibre",
   src("Celanese", "Vectra E130i – data sheet (UL Prospector)", "https://protolabs.com/media/30lixavj/vectra-e130i.pdf",
       "Producer data on a UL Prospector sheet hosted by Protolabs. The sheet prints US units; only rows that convert exactly or need no conversion are stored."), "Data sheet", [
    ("rho", 1.61, ISO1183), ("eb", 1.6, "ISO 527-2/5"), ("rock", "M 71", "ISO 2039-2"), ("tm", 335, "ISO 11357-3, 10 °C/min; printed as 635 °F"),
    ("ha", 270, "ISO 75-2/A, unannealed; printed as 518 °F"), ("vr", 1e15, "IEC 62631-3-1"), ("ul", "V-0", "UL 94, 0.2 mm")]),
  ("pai", "Syensqo", "Torlon", "Torlon 4203L", "Unreinforced PAI, pigmented and lubricated",
   src("Syensqo (Solvay Specialty Polymers)", "Torlon 4203L – technical data sheet", "https://drakeplastics.com/wp-content/uploads/2025/05/Torlon-4203L-PAI.pdf", HOSTED.format("Drake Plastics")),
   "Technical data sheet › typical properties", [
    ("rho", 1.42, "ASTM D 792 (specific gravity)"), ("wa", 0.33, "ASTM D 570, 24 h"), ("e", 4480, "ASTM D 638, type I"), ("tb", 152, f"ASTM D 638, type I; {TS}"), ("eb", 7.6, "ASTM D 638, type I"),
    ("fm", 5030, "ASTM D 790, 23 °C"), ("fs", 241, "ASTM D 790, 23 °C"), ("iz", 140, "ASTM D 256"), ("ha", 278, "ASTM D 648, 1.8 MPa, unannealed"), ("tg", 277, "DSC, onset, second heat"),
    ("tc", 0.26, "ASTM C 177"), ("vr", 2e17, "ASTM D 257"), ("ds", 23, "ASTM D 149")]),
  ("fep", "Chemours", "Teflon", "Teflon FEP film", "FEP film, 0.025 mm",
   src("Chemours", "Teflon FEP film – properties bulletin", "https://www.teflon.com/en/-/media/files/teflon/teflon-fep-film-properties-bulletin.pdf?rev=d2270463995548c1a469d15955828540", TDS),
   "Properties bulletin › typical property table", [
    ("rho", 2.15, "ASTM D1505"), ("tb", 21, "ASTM D882, 0.025 mm film, 25 °C"), ("eb", 300, "ASTM D882, 0.025 mm film, 25 °C"), ("e", 480, "ASTM D882, 0.025 mm film, 25 °C"),
    ("tm", (260, 280), "ASTM D3418 (DTA)"), ("tc", 0.195, "Cenco-Fitch"), ("hb", 70, "ASTM D648, tensile bars, 0.46 N/mm²"), ("ha", 51, "ASTM D648, tensile bars, 1.82 N/mm²"),
    ("cut", 205, "upper continuous service temperature")]),
  ("pfa", "Chemours", "Teflon", "Teflon PFA film", "PFA film, 0.05 mm",
   src("Chemours", "Teflon PFA film – properties bulletin", "https://www.teflon.com/es/-/media/files/teflon/teflon-pfa-properties-bulletin.pdf", TDS), "Properties bulletin › Table 2", [
    ("rho", 2.15, "ASTM D1505"), ("tb", 21, "ASTM D882, 0.05 mm film, 25 °C"), ("eb", 300, "ASTM D882, 0.05 mm film, 25 °C"), ("e", 480, "ASTM D882, 0.05 mm film, 25 °C"),
    ("tm", (302, 310), "ASTM D3418"), ("tc", 0.195, "Cenco-Fitch"), ("cut", 260, "upper continuous service temperature"), ("ds", 260, "ASTM D149, 0.025 mm film, 23 °C, 60 Hz")]),
  ("etfe", "AGC", "Fluon", "Fluon ETFE C-88AXP", "ETFE for extrusion and moulding",
   src("AGC Chemicals Europe", "Fluon ETFE – brochure", "https://agcce.com/wp-content/uploads/2023/10/FluonETFE.pdf", TDS), "Table 18, column C-88AXP", [
    ("rho", 1.73, "ASTM D-792 (specific gravity)"), ("mfr", (9.0, 12.0), "ASTM D-3159, 297 °C / 5 kg"), ("tm", 260, None), ("tb", 48, f"ASTM D-638; {TS}"), ("eb", 415, "ASTM D-638"),
    ("fm", 890, "ASTM D-790"), ("fs", 25, "ASTM D-790"), ("sd", 67, "ASTM D-2240"), ("cte", 9.4, "ASTM D-696")]),
  # ---------------------------------------------------------------- thermosets and composites
  ("unsaturated-polyester", "Scott Bader", "Crystic", "Crystic 400PA", "Unfilled polyester casting resin, cured",
   src("Scott Bader", "Crystic 400PA – technical data", "https://a.storyblok.com/f/329344/x/c2cb2f18eb/crystic-400pa-english.pdf", TDS), "Typical properties of cured unfilled casting", [
    ("tb", 55, f"BS 2782; {TS}"), ("e", 4400, "BS 2782"), ("eb", 2.0, "BS 2782"), ("ha", 63, "BS 2782, 1.80 MPa; cured 24 h 20 °C, 5 h 80 °C, 3 h 120 °C")]),
  ("vinyl-ester", "INEOS Composites (Ashland)", "Derakane", "Derakane Signia 411", "Epoxy vinyl ester resin, unreinforced clear casting",
   src("Ashland", "Derakane Signia 411 – technical data sheet", "https://ashland.com/file_source/Ashland/links/DERAKANE%20SIGNIA%e2%84%a2%20411%20TDS.pdf", TDS), "Typical casting properties, 25 °C", [
    ("rho", 1.13, "ISO 1183, printed without unit"), ("tb", 86, f"ISO 527; {TS}"), ("e", 3100, ISO527), ("fs", 150, ISO178), ("fm", 3400, ISO178), ("ha", 105, "ISO 75, max. stress 1.8 MPa")]),
  ("phenolic", "Hexion", "Bakelite", "Bakelite PF 2736", "Phenolic moulding compound with inorganic and organic filler",
   src("Hexion GmbH", "Bakelite PF 2736 – technical data sheet", "https://www.okw.com/fr/PF-(UL-94-V-0)/RW_Bakelite_PF2736_en.pdf", HOSTED.format("OKW")), "Technical data sheet", [
    ("rho", 1.57, "ISO 1183, 23 °C"), ("tb", 50, f"ISO 527-1/2, 5 mm/min; {TS}"), ("e", 10000, "ISO 527-1/2, 1 mm/min"), ("fs", 95, "ISO 178, 2 mm/min"), ("fm", 9000, ISO178),
    ("ch", 1.3, "ISO 179-1/eA, 23 °C"), ("vr", 1e12, "IEC 60093"), ("ds", 20, "IEC 60243-1, 1 mm, short term, in transformer oil"), ("ul", "V-0", "UL 94, 1.5 mm, all colours")]),
  ("mf", "Raschig", "Melopas", "Melopas MF 152", "Cellulose-filled melamine moulding compound, compression moulded",
   src("Raschig GmbH", "Melopas MF 152 – technical data sheet", "https://www.raschig.de/downloads/buk/tdb/TDB%20-%20Melopas%20MF%20152.pdf", TDS), "Technical data sheet, compression moulding (Q)", [
    ("rho", (1.50, 1.70), ISO1183), ("tb", (45, 65), f"ISO 527; {TS}"), ("e", (5000, 8000), ISO527), ("fs", (80, 110), ISO178), ("fm", (8000, 9000), ISO178), ("ch", (1.2, 1.8), "ISO 179/1eA"),
    ("ha", (155, 180), "ISO 75, HDT A"), ("cte", (1.5, 3.5), "ISO 11359-2, 50–100 °C"), ("tc", (0.4, 0.5), "ASTM E 1461"), ("ds", (15, 20), "IEC 60243-1"), ("ul", "V-0", "UL 94, 1.5 mm")]),
  ("uf", "Chemiplastica", "Urochem", "Urochem 162", "Urea-formaldehyde injection moulding compound",
   src("Chemiplastica", "Urochem 162 – technical data", "https://knowde.com/stores/chemiplastica/products/urochem-162", "Manufacturer data on Knowde."), "Technical data", [
    ("rho", 1.5, ISO1183), ("fs", MIN(80), "ISO 178, printed as 'min. 80'"), ("ul", "V-0", "UL 94, thickness not stated")]),
  ("bmc", "Polynt", "BMC", "BMC A 1000/22", "UP bulk moulding compound with 22 % glass, compression moulded",
   src("Polynt", "BMC A 1000/22 – technical data sheet", "https://polynt.com/wp-content/uploads/tds/BMC_A_1000-22_EN.PDF", TDS), "Technical data sheet", [
    ("rho", 1.8, ISO1183), ("fs", 90, "ISO 14125A"), ("fm", 9000, "ISO 14125A"), ("rock", "M 80", "ISO 2039-2")]),
  ("smc", "Röchling", "Durostone", "Durostone UPM S1", "SMC high-pressure laminate, UP resin with E-glass mat",
   src("Röchling Industrial", "Durostone UPM S1 – technical data sheet", "https://www.roechling.com/fileadmin/assets/Technical%20Data%20Sheet%20Durostone%C2%AE%20UPM%20S1%20710080%20EN.pdf", TDS), "Technical data sheet", [
    ("rho", 2.0, ISO1183), ("fs", 200, "ISO 178, perpendicular to lamination"), ("fm", 15000, "ISO 178, perpendicular to lamination"), ("tb", 120, f"ISO 527, parallel to lamination; {TS}"),
    ("cte", (1, 2), "TMA, parallel to lamination"), ("ds", 13, "IEC 60243, 90 °C under oil, perpendicular"), ("cut", 155, "temperature index, IEC 60216"), ("ul", "V-0", "UL 94, 3 mm")]),
  ("gfrp", "Röchling", "Durostone", "Durostone UPM 203", "UP laminate with E-glass mat (UPGM 203)",
   src("Röchling Industrial", "Durostone UPM 203 – technical data sheet", "https://www.roechling.com/fileadmin/assets/Technical%20Data%20Sheet%20Durostone%C2%AE%20UPM%20203%20716628%20EN.pdf", TDS), "Technical data sheet", [
    ("rho", 1.85, ISO1183), ("fs", 130, "ISO 178, perpendicular to lamination"), ("fm", 9000, "ISO 178, perpendicular to lamination"), ("tb", 70, f"ISO 527, parallel to lamination; {TS}"),
    ("cte", (1.5, 3), "TMA, parallel to lamination"), ("ds", 12, "IEC 60243, 90 °C under oil, perpendicular"), ("cut", 155, "temperature index, IEC 60216"), ("ul", "V-0", "UL 94, 3 mm")]),
  ("cfrp", "Toray", "TORAYCA", "TORAYCA T700S / epoxy 130 °C", "Carbon fibre/epoxy laminate, values normalised to 60 % fibre volume",
   src("Toray Composite Materials America", "T700S data sheet", "https://www.toraycma.com/wp-content/uploads/T700S-Data-Sheet.pdf", TDS), "Composite properties table, metric column", [
    ("tb", 2860, f"ASTM D3039, 60 % fibre volume; {TS}"), ("e", 134000, "ASTM D3039, 60 % fibre volume; printed in GPa"), ("fs", 1690, "ASTM D790, 60 % fibre volume"),
    ("fm", 120000, "ASTM D790, 60 % fibre volume; printed in GPa")]),
  # ---------------------------------------------------------------- elastomers
  ("nr", "Optibelt", "ELASTOMIT", "ELASTOMIT-NR 320A", "Vulcanised natural rubber sheeting, grey",
   src("Optibelt", "ELASTOMIT-NR 320A – technical datasheet", "https://www.optibelt.com/fileadmin/pdf/datenblaetter/optibelt-ELASTOMIT-NR-320A-en.pdf", TDS), "Technical datasheet", [
    ("sa", 45, "DIN 53505, printed as '45 ± 5'"), ("rho", 1.11, "DIN 53479"), ("tb", MIN(16.0), f"DIN 53504, printed as minimum; {TS}"), ("eb", MIN(600), "DIN 53504, printed as minimum")]),
  ("cr", "Optibelt", "ELASTOMIT", "ELASTOMIT-CR 475A", "Vulcanised polychloroprene sheeting, black",
   src("Optibelt", "ELASTOMIT-CR 475A – technical datasheet", "https://www.optibelt.com/fileadmin/pdf/datenblaetter/optibelt-ELASTOMIT-CR-475A-en.pdf", TDS), "Technical datasheet", [
    ("sa", 65, "DIN 53505, printed as '65 ± 5'"), ("rho", 1.55, "DIN 53479"), ("tb", MIN(9.0), f"DIN 53504, printed as minimum; {TS}"), ("eb", MIN(350), "DIN 53504, printed as minimum")]),
  ("sbr", "Angst+Pfister", "SBR 50.98", "SBR 50.98-01", "Vulcanised SBR compound, black",
   src("Angst+Pfister", "SBR 50.98-01 – sealing technology data sheet", "https://apsoparts.com/media/downloads/asset//std.lang.all/8-/01/SBR_50_98-01.pdf", TDS), "Data sheet", [
    ("sa", 50, "DIN ISO 7619-1, printed as '50 ±5'"), ("tb", 3, f"DIN 53504; {TS}"), ("eb", 250, "DIN 53504")]),
  ("nbr", "Freudenberg Sealing Technologies", "72 NBR", "72 NBR 872", "Vulcanised NBR seal compound",
   src("Freudenberg FST", "72 NBR 872 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/72%20NBR%20872_en.pdf", FST), "Physical properties, typical value",
   fst(1.21, "DIN EN ISO 1183-1", 72, "DIN ISO 7619-1, printed as 'Shore'", 16.5, 295, "DIN 53504, S2") + [("tg", -34, "DIN 53765 (DSC)")]),
  ("hnbr", "Freudenberg Sealing Technologies", "75 HNBR", "75 HNBR 181070", "Vulcanised HNBR seal compound",
   src("Freudenberg FST", "75 HNBR 181070 – material data sheet", "https://www.fst.com/-/media/files/material-data-sheets/75%20hnbr%20181070-en_1.pdf", FST), "Physical properties, typical value",
   fst(1.19, "DIN EN ISO 1183-1", 75, "DIN ISO 7619-1, printed as 'Shore'", 23.5, 375, "DIN 53504, S2")),
  ("fkm", "Freudenberg Sealing Technologies", "75 FKM", "75 FKM 585", "Vulcanised FKM seal compound",
   src("Freudenberg FST", "75 FKM 585 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/75%20FKM%20585_en.pdf", FST), "Physical properties, typical value",
   fst(2.05, "DIN EN ISO 1183-1", 75, "DIN ISO 7619-1, printed as 'Shore'", 12.8, 225, "DIN 53504, S2") + [("tg", -14, "DIN 53765 (DSC)")]),
  ("epdm", "Freudenberg Sealing Technologies", "70 EPDM", "70 EPDM EP704808", "Vulcanised EPDM seal compound",
   src("Freudenberg FST", "70 EPDM EP704808 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/70%20EPDM%20EP704808_en.pdf", FST), "Physical properties, typical value",
   fst(1.13, "ISO 2781 A", 70, "ASTM D 2240", 11.5, 380, "ISO 37 type 1") + [("vr", 1e6, "DIN EN IEC 62631-3-1, 23 °C")]),
  ("vmq", "Freudenberg Sealing Technologies", "70 VMQ", "70 VMQ S701B", "Vulcanised silicone seal compound",
   src("Freudenberg FST", "70 VMQ S701B – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/70%20VMQ%20S701B_en.pdf", FST), "Physical properties, typical value",
   fst(1.32, "ASTM D297, 23 °C", 69, "ASTM D2240, 23 °C", 6.5, 221, "ASTM D412, method C, 23 °C")),
  ("acm", "Freudenberg Sealing Technologies", "80 ACM", "80 ACM AC808401", "Vulcanised ACM seal compound",
   src("Freudenberg FST", "80 ACM AC808401 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/80%20ACM%20AC808401_en.pdf", FST), "Physical properties, typical value",
   fst(1.44, "ASTM D792", 76, "ASTM D2240", 8, 88, "ASTM D412")),
  ("lsr", "Wacker", "ELASTOSIL", "ELASTOSIL LR 3003/60 A/B", "Cured liquid silicone rubber, 60 Shore A",
   src("Wacker Chemie AG", "ELASTOSIL LR 3003/60 A/B – data sheet (UL Prospector)", "https://protolabs.com/media/vtqhvauu/elastosil-lr-3003-60-a-b.pdf", HOSTED.format("Protolabs")), "Data sheet", [
    ("sa", 60, "DIN 53505"), ("tb", 9.4, f"DIN 53504; {TS}"), ("eb", 340, "DIN 53504"), ("ds", 23, "DIN IEC 243"), ("vr", 5e15, "DIN IEC 93")]),
  ("tpv", "Celanese", "Santoprene", "Santoprene 201-73", "Soft PP/EPDM-type vulcanizate, 73 Shore A class",
   src("Celanese", "Santoprene 201-73 – materials database sheet, 2023-04-27", "https://quickparts.com/wp-content/uploads/2023/04/santoprene%C2%AE201-73-gb.pdf", HOSTED.format("Quickparts")), "Data sheet", [
    ("rho", 0.97, ISO1183), ("sa", 78, "ISO 48-4 / ISO 868, 15 s"), ("tb", 8.8, "ISO 527-1/-2 or ISO 37 (as printed)"), ("eb", 490, "ISO 527-1/-2 or ISO 37 (as printed)")]),
  ("tpc", "DuPont", "Hytrel", "Hytrel 5526", "TPC-ET copolyester elastomer",
   src("DuPont", "Hytrel product reference guide HYE-A11192-00-B0915", "https://www.formerra.com/sites/default/files/2021-07/hytrel-product-reference-guide.pdf", HOSTED.format("Formerra, distributor")), "Table 3, Typical Properties", [
    ("rho", 1.19, ISO1183), ("sd", 51, "ISO 868, 15 s"), ("fm", 200, ISO178), ("tb", 43, ISO527), ("eb", 780, "ISO 527, nominal"), ("tm", 203, DSC), ("tg", -20, DSC)]),
  ("sbs", "Kraton", "Kraton D", "Kraton D1101 A", "Linear SBS, 30–32 % polystyrene",
   src("Kraton", "Kraton D1101 A – technical data", "https://www.knowde.com/stores/kraton/products/kraton-kraton-d1101-a", "Manufacturer data on Knowde."), "Typical Properties", [
    ("rho", 0.94, "ISO 2781 (specific gravity)"), ("tb", 33, f"ISO 37; {TS}"), ("eb", 880, "ISO 37"), ("sa", 72, "ISO 868, 30 s")]),
  ("sebs", "Kraton", "Kraton G", "Kraton G1650 E", "Linear SEBS, about 30 % polystyrene",
   src("Kraton", "Kraton G1650 E – technical data", "https://knowde.com/stores/kraton/products/kraton-g1650-e", "Manufacturer data on Knowde."), "Typical Properties", [
    ("rho", 0.91, "ISO 2781 (specific gravity)"), ("tb", 35, f"ISO 37; {TS}"), ("eb", 500, "ISO 37")]),
  # ---------------------------------------------------------------- biopolymers
  ("pbat", "BASF", "ecoflex", "ecoflex F Blend C1200", "PBAT for film; film rows on 50 µm blown film",
   src("BASF SE", "ecoflex F Blend C1200 – product data sheet", "https://download.basf.com/p1/8a8082587fd4b608017fd63230bf39c4/en/ecoflex%3Csup%3E%C2%AE%3Csup%3E_F_Blend_C1200_Product_Data_Sheet_English.pdf", TDS),
   "Product data sheet › typical properties", [
    ("rho", (1.25, 1.27), ISO1183), ("mfr", (2.7, 4.9), "190 °C / 2.16 kg, ISO 1133"), ("tm", (110, 120), "DSC"), ("sd", 32, ISO868), ("vic", 91, "ISO 306, A/50"),
    ("tb", 35, f"ISO 527, 50 µm {FILM}; {TS}"), ("eb", 560, "ISO 527, 50 µm " + FILM)]),
  ("pbs", "PTT MCC Biochem", "BioPBS", "BioPBS FZ91PM", "PBS for film and moulding",
   src("PTT MCC Biochem (Mitsubishi Chemical)", "BioPBS FZ91PM/PB – technical data", "https://www.knowde.com/stores/mitsubishi-chemical/products/biopbs-fz91pm-pb", "Manufacturer data on Knowde."), "Typical properties", [
    ("rho", 1.26, ISO1183), ("mfr", 5, "190 °C / 2.16 kg, ISO 1133"), ("tm", 115, "ISO 3146"), ("hb", 95, "ISO 75-2, 0.45 MPa"), ("fm", 650, ISO178), ("fs", 40, ISO178),
    ("tb", 42, "ISO 527-3, " + FILM), ("eb", 350, "ISO 527-3, " + FILM)]),
  ("pha", "CJ Biomaterials", "PHACT", "PHACT A1000P", "Amorphous PHA",
   src("CJ Biomaterials", "PHACT A1000P – technical data sheet, 02/2024", "https://plasticker.de/docs/recybase/32154_1742976504.pdf", HOSTED.format("plasticker.de")), "Technical data sheet", [
    ("rho", 1.23, "ASTM D792 (specific gravity)"), ("tg", (-17, -14), "DSC, endotherm peak, 10 °C/min")]),
]

# Filler of grades that must not stand in for the unreinforced polymer (see module docstring).
FILLER = {
  "SikaBiresin F40": "mineral-filled (share not stated)",
  "Grivory HTV-5H1 natural": "50 % glass fibre",
  "Vectra E130i": "30 % glass fibre",
}

# Generic literature values from the Sigma-Aldrich table already used in batch 001: (slug, key, value, row label)
GENERIC = [
  ("nr", "glass_transition_temperature", -63, "cis-Isoprene"),
  ("nr", "melting_temperature", 28, "cis-Isoprene"),
  ("vmq", "glass_transition_temperature", -127, "Dimethylsiloxane"),
  ("vmq", "melting_temperature", -40, "Dimethylsiloxane"),
  ("pvoh", "glass_transition_temperature", 85, "Vinyl alcohol"),
  ("pvoh", "melting_temperature", 220, "Vinyl alcohol"),
  ("pvdc", "glass_transition_temperature", -18, "Vinylidene chloride"),
  ("pvdc", "melting_temperature", 200, "Vinylidene chloride"),
  ("pvac", "glass_transition_temperature", 30, "Vinyl acetate"),
]

SKIPPED = """
Left out on purpose:
  * Dow ENGAGE 8150/8200: two reads of the selection guide gave different columns. Queo 7007LA is used for POE instead.
  * SBR 50.98-01 density: the sheet prints both 0.50 and 1.33 g/cm³.
  * SikaBiresin 'tensile elongation' of the epoxies: the sheet does not say whether it is at break or at maximum stress.
  * Derakane elongation '5-6 %': the sheet does not say 'at break'.
  * EVAL and BioPBS impact, SHC7260 Izod: the page does not say whether the specimen was notched.
  * Ultrathene strengths, Vestamid D18 and Vectra E130i strengths and moduli: printed only in psi, no exact MPa value.
  * A-PET (Oadby) tensile strength: yield or break not stated; HDT: loads not stated.
  * Water uptake without a stated 24 h time (Röchling, Durostone, Rilsan at equilibrium is stored as saturation).
  * Sigma-Aldrich cis-butadiene: Tg printed as +102 °C, clearly a sign error; no value stored for BR.
  * Butyl (IIR): the sheets found are CIIR-EPDM blends or give no numbers.
  * GMT, rPET, thermoplastic starch: no readable manufacturer sheet that names the polymer basis and test conditions.
  * Melt and mould temperatures, drying and shrinkage: handled with the processing data, not here.
"""

def values_sql(rows):
    """One insert for many rows (b1.value_sql repeats the whole statement per row, too large for the SQL Editor here).
    rows: (slug, manufacturer, grade code, key, value, unit, note, conditions, source url, locator)"""
    q, num = b1.q, b1.num
    out = []
    for slug, mfr, code, key, val, unit, note, cond, url, loc in rows:
        lo = hi = typ = txt = None
        if isinstance(val, tuple): lo, hi = val
        elif isinstance(val, str): txt = val
        else: typ = val
        out.append(f"({q(slug)},{q(mfr)},{q(code)},{q(key)},{num(lo)},{num(hi)},{num(typ)},{q(txt)},{q(unit)},{q(note)},{q(cond)},{q(url)},{q(loc)})")
    return ("insert into public.polymer_properties (polymer_id, grade_id, property_id, value_min, value_max, value_typical, value_text, unit, "
            "test_method_note, test_conditions, source_id, source_locator, verification_status)\n"
            "select p.id, g.id, d.id, v.lo::numeric, v.hi::numeric, v.typ::numeric, v.txt, v.unit, v.note, v.cond, s.id, v.loc, 'in_review'\nfrom (values\n"
            + ",\n".join(out) + "\n) v(slug, mfr, code, key, lo, hi, typ, txt, unit, note, cond, url, loc)\n"
            "join public.polymers p on p.slug = v.slug\njoin public.property_definitions d on d.key = v.key\njoin public.sources s on s.url = v.url\n"
            "left join public.polymer_grades g on g.manufacturer = v.mfr and g.grade_code = v.code\n"
            "where v.code is null or g.id is not null;\n")

def build(number, headline, after, grades, filler, generic, skipped):
    """The whole re-runnable SQL file of a batch (shared with later batches)."""
    q = b1.q
    out = [f"""-- =====================================================================
-- POLYWA · property data batch {number} ({b1.ACCESSED}) — generated by supabase/data/property_batch_{number}.py
-- {headline} Sourced values only; every row cites its source.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable. Run in Supabase SQL Editor after {after}.
-- =====================================================================
begin;
"""]
    sources = list({g[5]["url"]: g[5] for g in grades}.values())
    urls = ", ".join(q(s["url"]) for s in sources)
    sig = q(b1.SIGMA["url"])
    pairs = ", ".join(f"({q(s)}, {q(k)})" for s, k, _, _ in generic)
    generic_ids = (f"select pp.id from public.polymer_properties pp join public.polymers p on p.id = pp.polymer_id "
                   f"join public.property_definitions d on d.id = pp.property_id join public.sources s on s.id = pp.source_id "
                   f"where s.url = {sig} and pp.grade_id is null and (p.slug, d.key) in ({pairs})")
    out.append("-- 1. Sources")
    for i, s in enumerate(sources + [b1.SIGMA]):
        out.append(b1.source_sql(i, s))
    out.append(f"-- 2. Remove earlier copies of this batch's values (re-run safety; batch 001 rows of the shared table stay)\n"
               f"delete from public.polymer_properties where source_id in (select id from public.sources where url in ({urls}));\n"
               f"delete from public.polymer_properties where id in ({generic_ids});\n")
    out.append("-- 3. Grades (manufacturer-specific)")
    for slug, mfr, trade, code, desc, s, _, _ in grades:
        out.append(f"insert into public.polymer_grades (polymer_id, manufacturer, trade_name, grade_code, description, filler_summary, tds_source_id, status)\n"
                   f"select p.id, {q(mfr)}, {q(trade)}, {q(code)}, {q(desc)}, {q(filler.get(code))}, s.id, 'published' from public.polymers p, public.sources s\n"
                   f" where p.slug = {q(slug)} and s.url = {q(s['url'])}\n"
                   f"on conflict (manufacturer, grade_code) do update set description = excluded.description, filler_summary = excluded.filler_summary, "
                   f"tds_source_id = excluded.tds_source_id, status = 'published';\n")
    out.append("-- 4. Values: grade values first, then generic literature values (Tg / Tm, no grade)")
    data = []
    for slug, mfr, _, code, _, s, loc, rows in grades:
        for short, val, cond in rows:
            key, unit = P[short]
            note = "Method not named in the source." if cond is None else None
            data.append((slug, mfr, code, key, val, unit, note, cond, s["url"], loc))
    for slug, key, val, row in generic:
        data.append((slug, None, None, key, val, "°C", b1.SIG_NOTE, None, b1.SIGMA["url"], f"Table 'Thermal Transitions of Homopolymers', row '{row}'"))
    out.append(values_sql(data))
    out.append(f"""-- 5. Check: expect {len(data)} rows from this batch
select count(*) as batch_rows from public.polymer_properties
 where source_id in (select id from public.sources where url in ({urls})) or id in ({generic_ids});
commit;
""")
    out.append("/*" + skipped + "*/\n")
    return "\n".join(out)

def main():
    print(build("008", "LLDPE, PUR, epoxy and other common polymers without values.", "polymer batch 002 (step9)", GRADES, FILLER, GENERIC, SKIPPED))

if __name__ == "__main__":
    main()
