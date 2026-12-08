#!/usr/bin/env python3
"""
Polywa property data, batch 001 (collected 2026-12-08).

Every value below was read from the public web page named in its source, on 2026-12-08, and copied as
printed (no conversion, no rounding). Values are inserted as verification_status = 'in_review':
an editor must open the source, check each value and mark it verified in the admin panel.

Rules followed:
  * Grade data (Ensinger stock shapes, LyondellBasell resins) is tied to that grade, never stored as generic.
  * Generic values come only from the Sigma-Aldrich table of literature Tg/Tm values and are stored as
    single "most commonly reported" literature values, with that caveat in test_method_note.
  * A row is left out when the source is ambiguous (see SKIPPED at the bottom).

Run:  python3 supabase/data/property_batch_001.py > supabase/data/property_batch_001.sql
"""

ACCESSED = "2026-12-08"
BATCH = "polywa-batch-001"

ENS_LOC = "Product page › Technical details table"
ISO527_1 = "DIN EN ISO 527-2, 1 mm/min"
ISO527_50 = "DIN EN ISO 527-2, 50 mm/min"
ISO178 = "DIN EN ISO 178, 2 mm/min, 10 N"
ISO179 = "DIN EN ISO 179-1eA, max. 7.5 J"
ISO868 = "DIN EN ISO 868"
ISO11357 = "DIN EN ISO 11357"
HDT_A = "ISO-R 75 Method A (as printed: 'HDT, Method A')"
TC = "ISO 22007-4:2008"
CLTE = "DIN EN ISO 11359-1;2, 23–100 °C, longitudinal"
SERV = "Ensinger 'service temperature, long term' (no standard stated)"
WA = "DIN EN ISO 62, 24 h, 23 °C"
VR = "Silver electrode, 23 °C, 12 % r.h."
UL_CORR = "UL 94, 'corresponding to' (not a UL listing)"

def ens(slug, title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="Ensinger GmbH", url=url,
                notes=f"[{BATCH}] Ensinger stock-shape product page (semi-finished plates/rods). Values read from the "
                      "'Technical details' tables of the web page, not from the PDF datasheet.")

def lyb(title, url):
    return dict(kind="manufacturer_tds", title=title, publisher="LyondellBasell", url=url,
                notes=f"[{BATCH}] LyondellBasell product page, 'Typical Properties' section. The page does not name the "
                      "test standard for each row; see the ISO/ASTM technical data sheet linked from the page.")

# (polymer_slug, manufacturer, trade_name, grade_code, description, source, values)
# value tuple: (property_key, typical | (min,max) | text, unit, test_conditions, test_temperature_c, locator_suffix)
GRADES = [
  ("peek", "Ensinger", "TECAPEEK", "TECAPEEK natural", "Unfilled PEEK stock shape",
   ens("peek", "TECAPEEK natural (PEEK unfilled) – product page", "https://www.ensingerplastics.com/en/shapes/peek-tecapeek-natural"), [
    ("density", 1.31, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 4200, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 116, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 15, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 175, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 4200, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 4, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 89, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 150, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 341, "°C", ISO11357, None, "Thermal properties"),
    ("hdt_1_8mpa", 162, "°C", HDT_A, None, "Thermal properties"),
    ("thermal_conductivity", 0.27, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 5, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 260, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e15, "Ω·cm", "DIN IEC 60093, " + VR, 23, "Electrical properties"),
    ("dielectric_strength", 73, "kV/mm", "ISO 60243-1 (as printed)", None, "Electrical properties"),
    ("flammability_rating", "V-0", None, "UL 94, listed (value at 1.5 mm)", None, "Other properties"),
    ("water_absorption_24h", 0.02, "%", WA, 23, "Other properties ('0.02 - 0.03 %, 24h / 96h')"),
  ]),
  ("pom", "Ensinger", "TECAFORM", "TECAFORM AH natural", "Unfilled POM-C (copolymer) stock shape",
   ens("pom", "TECAFORM AH natural (POM-C unfilled) – product page", "https://www.ensingerplastics.com/en/shapes/acetal-tecaform-ah-natural"), [
    ("density", 1.41, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2800, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 67, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 32, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 91, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2600, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 8, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 82, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", -60, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 166, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.39, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 14, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 100, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e13, "Ω·cm", VR, 23, "Electrical properties"),
    ("dielectric_strength", 49, "kV/mm", "ISO 60243-1 (as printed), 23 °C, 50 % r.h.", 23, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.05, "%", WA, 23, "Other properties ('0.05 - 0.1 %, 24h / 96h')"),
  ]),
  ("pom", "Ensinger", "TECAFORM", "TECAFORM AD natural", "Unfilled POM-H (homopolymer) stock shape",
   ens("pom", "TECAFORM AD natural (POM-H) – product page", "https://www.ensingerplastics.com/en/shapes/acetal-tecaform-ad-natural-"), [
    ("density", 1.43, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3400, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 79, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 45, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 106, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 3600, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 15, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 85, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", -60, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 182, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.43, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 13, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 110, "°C", SERV, None, "Thermal properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.05, "%", WA, 23, "Other properties ('0.05 / 0.1 %, 24h / 96h')"),
  ]),
  ("pa6", "Ensinger", "TECAMID", "TECAMID 6 natural", "Unfilled PA 6 stock shape",
   ens("pa6", "TECAMID 6 natural (PA 6) – product page", "https://www.ensingerplastics.com/en/shapes/pa6-tecamid-6-natural"), [
    ("density", 1.14, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3300, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 78, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 130, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 100, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 2900, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 7, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 79, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 45, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 221, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.37, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 13, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 100, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", VR, 23, "Electrical properties"),
    ("dielectric_strength", 31, "kV/mm", "ISO 60243-1 (as printed), 23 °C, 50 % r.h.", 23, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.3, "%", WA, 23, "Other properties ('0.3 / 0.6 %, 24h / 96h')"),
  ]),
  ("pa66", "Ensinger", "TECAMID", "TECAMID 66 natural", "Unfilled PA 66 stock shape",
   ens("pa66", "TECAMID 66 natural (PA 66) – product page", "https://www.ensingerplastics.com/en/shapes/pa66-tecamid-66-natural"), [
    ("density", 1.15, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3500, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 84, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 70, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 110, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 3100, "MPa", ISO178, None, "Mechanical properties"),
    ("impact_charpy_notched", 5, "kJ/m²", ISO179, None, "Mechanical properties"),
    ("hardness_shore_d", 82, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 47, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 258, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.36, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 12, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 100, "°C", SERV, None, "Thermal properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.2, "%", WA, 23, "Other properties ('0.2 - 0.4 %, 24h / 96h')"),
  ]),
  ("pet", "Ensinger", "TECADUR", "TECADUR PET natural", "Unfilled PET stock shape",
   ens("pet", "TECADUR PET natural (PET unfilled) – product page", "https://www.ensingerplastics.com/en/shapes/polyester-tecadur-pet-natural"), [
    ("density", 1.39, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3300, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 91, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 14, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 134, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 3400, "MPa", ISO178, None, "Mechanical properties"),
    ("glass_transition_temperature", 81, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 244, "°C", ISO11357, None, "Thermal properties"),
    ("clte", 10, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 110, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", "no conditions printed", None, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.02, "%", WA, 23, "Other properties ('0.02 / 0.03 %, 24h / 96h')"),
  ]),
  ("pei", "Ensinger", "TECAPEI", "TECAPEI natural", "Unfilled PEI stock shape",
   ens("pei", "TECAPEI natural (PEI unfilled) – product page", "https://www.ensingerplastics.com/en/shapes/tecapei-natural"), [
    ("density", 1.28, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 3200, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 127, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 35, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 164, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 3300, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 88, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 216, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.21, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 5, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 170, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", "no conditions printed", None, "Electrical properties"),
    ("flammability_rating", "V-0", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.05, "%", WA, 23, "Other properties ('0.05 - 0.1 %, 24h / 96h')"),
  ]),
  ("pps", "Ensinger", "TECATRON", "TECATRON SX natural", "Unfilled PPS stock shape (semiconductor grade)",
   ens("pps", "TECATRON SX natural (PPS unfilled) – product page", "https://www.ensingerplastics.com/en/shapes/pps-tecatron-sx-natural"), [
    ("density", 1.36, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 4000, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 100, "MPa", "DIN EN ISO 527-2, 5 mm/min", None, "Mechanical properties"),
    ("elongation_at_break", 11, "%", "DIN EN ISO 527-2, 5 mm/min", None, "Mechanical properties"),
    ("flexural_strength", 151, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 4000, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 87, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", 97, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 281, "°C", ISO11357, None, "Thermal properties"),
    ("thermal_conductivity", 0.25, "W/(m·K)", TC, None, "Thermal properties"),
    ("clte", 7, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 230, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", "DIN IEC 60093", None, "Electrical properties"),
    ("flammability_rating", "V-0", None, UL_CORR, None, "Other properties"),
  ]),
  ("ptfe", "Ensinger", "TECAFLON", "TECAFLON PTFE natural", "Unfilled PTFE stock shape",
   ens("ptfe", "TECAFLON PTFE natural – product page", "https://www.ensingerplastics.com/en/shapes/tecaflon-ptfe-natural"), [
    ("density", 2.15, "g/cm³", None, None, "Facts"),
    ("elongation_at_break", 220, "%", "ASTM D 4894", None, "Mechanical properties"),
    ("hardness_shore_d", 59, "Shore D", ISO868, None, "Mechanical properties"),
    ("thermal_conductivity", 0.20, "W/(m·K)", "ASTM C 177", None, "Thermal properties"),
    ("clte", 13, "10⁻⁵/K", "ASTM D 696, 23–100 °C, longitudinal", None, "Thermal properties"),
    ("continuous_use_temperature", 260, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e17, "Ω·cm", "ASTM D 257", None, "Electrical properties"),
    ("dielectric_strength", 80, "kV/mm", "ASTM D 149, in air, 0.125 mm thick", None, "Electrical properties"),
    ("flammability_rating", "V-0", None, UL_CORR, None, "Other properties"),
  ]),
  ("pp", "Ensinger", "TECAPRO", "TECAPRO MT white", "PP homopolymer-based medical stock shape",
   ens("pp", "TECAPRO MT white (PP, medical) – product page", "https://www.ensingerplastics.com/en/shapes/pp-medical-tecapro-mt-white"), [
    ("density", 0.93, "g/cm³", None, None, "Facts"),
    ("tensile_modulus", 2000, "MPa", ISO527_1, None, "Mechanical properties"),
    ("tensile_strength_yield", 34, "MPa", ISO527_50, None, "Mechanical properties"),
    ("elongation_at_break", 67, "%", ISO527_50, None, "Mechanical properties"),
    ("flexural_strength", 54, "MPa", ISO178, None, "Mechanical properties"),
    ("flexural_modulus", 1800, "MPa", ISO178, None, "Mechanical properties"),
    ("hardness_shore_d", 77, "Shore D", ISO868, None, "Mechanical properties"),
    ("glass_transition_temperature", -10, "°C", ISO11357, None, "Thermal properties"),
    ("melting_temperature", 165, "°C", ISO11357, None, "Thermal properties"),
    ("hdt_1_8mpa", 87, "°C", HDT_A, None, "Thermal properties"),
    ("clte", 14, "10⁻⁵/K", CLTE, None, "Thermal properties"),
    ("continuous_use_temperature", 100, "°C", SERV, None, "Thermal properties"),
    ("volume_resistivity", 1e14, "Ω·cm", "no conditions printed", None, "Electrical properties"),
    ("flammability_rating", "HB", None, UL_CORR, None, "Other properties"),
    ("water_absorption_24h", 0.01, "%", WA, 23, "Other properties ('0.01 - 0.02 %, 24h / 96h')"),
  ]),
  ("pp", "LyondellBasell", "Moplen", "Moplen HP500N", "PP homopolymer, general-purpose injection moulding",
   lyb("Moplen HP500N – product page", "https://www.lyondellbasell.com/en/polymers/p/Moplen-HP500N/e8c2d3bb-d271-459f-a439-629a5d85a7da"), [
    ("melt_flow_rate", 12, "g/10 min", "230 °C / 2.16 kg", None, "Typical Properties"),
    ("density", 0.90, "g/cm³", None, None, "Typical Properties"),
    ("flexural_modulus", 1480, "MPa", None, None, "Typical Properties"),
    ("tensile_strength_yield", 34, "MPa", None, None, "Typical Properties"),
    ("impact_izod_notched", 25, "J/m", "Notched Izod, 23 °C", 23, "Typical Properties"),
    ("hdt_0_45mpa", 97, "°C", "Deflection temperature under load, 0.46 N/mm²", None, "Typical Properties"),
  ]),
  ("ldpe", "LyondellBasell", "Lupolen", "Lupolen 1800S", "LDPE for injection moulding, not additivated",
   lyb("Lupolen 1800S – product page", "https://www.lyondellbasell.com/en/polymers/p/Lupolen-1800S/8fc89edc-6730-40dd-b961-00893ba2a284"), [
    ("melt_flow_rate", 20, "g/10 min", "190 °C / 2.16 kg", None, "Typical Properties"),
    ("density", 0.917, "g/cm³", None, None, "Typical Properties"),
    ("tensile_modulus", 160, "MPa", None, None, "Typical Properties"),
    ("tensile_strength_yield", 8, "MPa", None, None, "Typical Properties"),
    ("hardness_shore_d", 45, "Shore D", None, None, "Typical Properties"),
    ("vicat_softening", 80, "°C", "Vicat A/50", None, "Typical Properties"),
    ("melting_temperature", 106, "°C", "Peak melting point", None, "Typical Properties"),
  ]),
  ("hdpe", "LyondellBasell", "Hostalen", "Hostalen GC 7260", "HDPE for general injection moulding",
   lyb("Hostalen GC 7260 – product page", "https://www.lyondellbasell.com/en/polymers/p/Hostalen-GC-7260/26c02c33-be38-4d1e-9451-88918420a969"), [
    ("melt_flow_rate", 8.0, "g/10 min", "190 °C / 2.16 kg", None, "Typical Properties"),
    ("density", 0.960, "g/cm³", None, None, "Typical Properties"),
    ("tensile_modulus", 1450, "MPa", None, None, "Typical Properties"),
    ("tensile_strength_yield", 30, "MPa", None, None, "Typical Properties"),
    ("impact_charpy_notched", 4.0, "kJ/m²", "Charpy notched, 23 °C, Type 1, edgewise, notch A", 23, "Typical Properties"),
    ("hardness_shore_d", 61, "Shore D", None, None, "Typical Properties"),
    ("vicat_softening", 74, "°C", "Vicat B50", None, "Typical Properties"),
  ]),
]

SIGMA = dict(kind="industry_document", title="Thermal Transitions of Homopolymers: Glass Transition & Melting Point",
             publisher="Sigma-Aldrich (Merck KGaA)",
             url="https://www.sigmaaldrich.com/TR/en/technical-documents/technical-article/materials-science-and-engineering/polymer-synthesis/thermal-transitions-of-homopolymers",
             notes=f"[{BATCH}] Table of literature Tg/Tm values. The page says values were obtained from various sources, "
                   "represent the most commonly reported numbers and can vary with molecular weight, tacticity, thermal "
                   "history and measurement method.")
SIG_NOTE = "Literature value, most commonly reported (Sigma-Aldrich compilation); varies with molecular weight, tacticity, thermal history and method."
# (polymer_slug, property_key, value | (min,max), row label in the source table)
GENERIC = [
  ("hdpe", "glass_transition_temperature", -125, "Ethylene, HDPE"),
  ("hdpe", "melting_temperature", 130, "Ethylene, HDPE"),
  ("pp", "glass_transition_temperature", -8, "Propylene, isotactic"),
  ("pp", "melting_temperature", 176, "Propylene, isotactic"),
  ("ps", "glass_transition_temperature", 100, "Styrene, atactic"),
  ("pvc", "glass_transition_temperature", 81, "Vinyl chloride"),
  ("pet", "glass_transition_temperature", 72, "Ethylene terephthalate"),
  ("pet", "melting_temperature", 265, "Ethylene terephthalate"),
  ("pa6", "glass_transition_temperature", 52, "Nylon 6"),
  ("pa6", "melting_temperature", 225, "Nylon 6"),
  ("pa66", "glass_transition_temperature", 50, "Nylon 6,6 (hexamethylene adipamide)"),
  ("pa66", "melting_temperature", 265, "Nylon 6,6 (hexamethylene adipamide)"),
  ("pom", "glass_transition_temperature", -82, "Formaldehyde"),
  ("pom", "melting_temperature", 181, "Formaldehyde"),
  ("pmma", "glass_transition_temperature", (105, 120), "Methyl methacrylate, atactic ('105,120')"),
  ("pbt", "melting_temperature", 232, "Tetramethylene terephthalate"),
  ("ptfe", "melting_temperature", 327, "Tetrafluoroethylene"),
]

SKIPPED = """
Left out on purpose (source ambiguous or conflicting; an editor can add them after checking):
  * Sigma-Aldrich Tg of PTFE (117 °C) and PBT (17 °C): PTFE has several disputed transitions; the PBT figure is far
    from manufacturer data. Sigma 'Bisphenol carbonate' Tg 174 °C (PC): conflicts with manufacturer data (~145-150 °C);
    Sigma PVC Tm and PSU rows: column alignment on the page was unclear.
  * Ensinger 'Tensile strength' (maximum stress) is not mapped to 'tensile strength at break'.
  * Ensinger PTFE Tg (20 °C) and tensile strength (ASTM D 4894): the room-temperature transition of PTFE is not a Tg
    in the usual sense; tensile strength there is not 'at yield'.
  * Ensinger PA 66 volume resistivity: unit printed as Ω instead of Ω·cm.
  * Ensinger TECATRON SX water absorption '<0.01 - 0.01': open bound.
"""

def q(s):
    return "null" if s is None else "'" + str(s).replace("'", "''") + "'"

def num(v):
    return "null" if v is None else repr(v) if not isinstance(v, float) or v < 1e6 else f"{v:.0e}".replace("e+", "e")

def source_sql(alias, s):
    return (f"insert into public.sources (source_type, title, publisher, url, accessed_at, notes, status)\n"
            f"select {q(s['kind'])}, {q(s['title'])}, {q(s['publisher'])}, {q(s['url'])}, date {q(ACCESSED)}, {q(s['notes'])}, 'published'\n"
            f"where not exists (select 1 from public.sources where url = {q(s['url'])});\n")

def value_sql(slug, key, val, unit, cond, temp, src_url, locator, grade=None, note=None):
    vmin = vmax = vtyp = vtext = None
    if isinstance(val, tuple): vmin, vmax = val
    elif isinstance(val, str): vtext = val
    else: vtyp = val
    grade_sel = "null" if grade is None else f"(select g.id from public.polymer_grades g where g.manufacturer = {q(grade[0])} and g.grade_code = {q(grade[1])})"
    return (f"insert into public.polymer_properties (polymer_id, grade_id, property_id, value_min, value_max, value_typical, value_text, unit, "
            f"test_method_note, test_temperature_c, test_conditions, source_id, source_locator, verification_status)\n"
            f"select p.id, {grade_sel}, d.id, {num(vmin)}, {num(vmax)}, {num(vtyp)}, {q(vtext)}, {q(unit)}, {q(note)}, {num(temp)}, {q(cond)}, s.id, {q(locator)}, 'in_review'\n"
            f"  from public.polymers p, public.property_definitions d, public.sources s\n"
            f" where p.slug = {q(slug)} and d.key = {q(key)} and s.url = {q(src_url)};\n")

def main():
    out = []
    out.append(f"""-- =====================================================================
-- POLYWA · property data batch 001 ({ACCESSED}) — generated by supabase/data/property_batch_001.py
-- Sourced values only. Every row cites its source page and table. Nothing here is invented.
-- All values are inserted as 'in_review' (awaiting an editor's check), NOT 'verified'.
-- Re-runnable: rows from this batch's sources are deleted and inserted again.
-- Run in Supabase SQL Editor after the migrations and seed.
-- =====================================================================
begin;
""")
    sources = [g[5] for g in GRADES] + [SIGMA]
    out.append("-- 1. Sources")
    for i, s in enumerate(sources):
        out.append(source_sql(i, s))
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
            note = "Method not named on the product page; see the manufacturer's technical data sheet." if cond is None and mfr == "LyondellBasell" else None
            out.append(value_sql(slug, key, val, unit, cond, temp, src["url"], f"{ENS_LOC if mfr == 'Ensinger' else 'Product page › Typical Properties'} › {loc}", (mfr, code), note))
            n += 1
    out.append("-- 5. Generic literature values (Tg / Tm)")
    for slug, key, val, row in GENERIC:
        out.append(value_sql(slug, key, val, "°C", None, None, SIGMA["url"], f"Table 'Thermal Transitions of Homopolymers', row '{row}'", None, SIG_NOTE))
        n += 1
    out.append(f"""-- 6. Check: expect {n} rows from this batch
select count(*) as batch_rows from public.polymer_properties
 where source_id in (select id from public.sources where url in ({urls}));
commit;
""")
    out.append("/*" + SKIPPED + "*/\n")
    print("\n".join(out))

if __name__ == "__main__":
    main()
