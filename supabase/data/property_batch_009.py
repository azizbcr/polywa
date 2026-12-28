#!/usr/bin/env python3
"""
Polywa property data, batch 009 (collected 2026-12-28): the specialist polymers that still had no values.

Same rules as batch 008 (see its docstring): every value was read from the page or PDF named in its source, copied as printed,
exact unit rescaling only, bounds stay bounds, everything goes in as 'in_review'. Rows whose two reads differed are not here (SKIPPED).

Run:  python3 supabase/data/property_batch_009.py > supabase/data/property_batch_009.sql
"""
import importlib.util
import os

_spec = importlib.util.spec_from_file_location("b8", os.path.join(os.path.dirname(os.path.abspath(__file__)), "property_batch_008.py"))
b8 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b8)
b1 = b8.b1

ACCESSED = b1.ACCESSED = "2026-12-28"
BATCH = b8.BATCH = "polywa-batch-009"
P, src, MIN = b8.P, b8.src, b8.MIN
TDS, TS, FILM, HOSTED, LYB_PAGE = b8.TDS, b8.TS, b8.FILM, b8.HOSTED, b8.LYB_PAGE
DSC, V306, ISO527, ISO178, ISO1183, ISO868 = b8.DSC, b8.V306, b8.ISO527, b8.ISO178, b8.ISO1183, b8.ISO868
FST, fst = b8.FST, b8.fst
PLABASE = "Manufacturer values in the PlaBase plastics database (Japan); typical values, not specifications."
DRY, COND = "dry", "conditioned"

GRADES = [
  # ---------------------------------------------------------------- high-performance polymers
  ("pbi", "Mitsubishi Chemical Advanced Materials", "Duratron", "Duratron CU60 PBI", "Unfilled polybenzimidazole stock shape, compression moulded",
   src("Mitsubishi Chemical Advanced Materials", "Duratron CU60 PBI – data sheet", "https://knowde.com/stores/mitsubishi-chemical/products/duratron-cu60-pbi", HOSTED.format("Knowde")),
   "Data sheet › mechanical, thermal, electrical, miscellaneous", [
    ("rho", 1.3, "ISO 1183-1"), ("tb", 130, f"ISO 527-1/-2; {TS}"), ("eb", 3, "ISO 527-1/-2"), ("e", 6000, "ISO 527-1/-2"), ("fs", 160, ISO178),
    ("ch", 2.5, "ISO 179-1/1eA"), ("rock", "M 125", "ISO 2039-2"), ("tg", 415, "DMA, tan delta"), ("tc", 0.4, "23 °C"), ("cte", 2.5, "23–60 °C, printed in µm/(m·K)"),
    ("ha", 425, "ISO 75-1/-2, method A"), ("cut", 310, "continuous allowable service temperature in air, 20,000 h"), ("ul", "V-0", "UL 94, 3 mm"),
    ("ds", 28, "IEC 60243-1"), ("vr", 1e14, "IEC 62631-3-1"), ("wa", 0.74, "ISO 62, 24 h in water at 23 °C"), ("wsat", 14, "in water at 23 °C")]),
  ("pekk", "Arkema", "Kepstan", "Kepstan 6002", "Unfilled PEKK, slow-crystallising (amorphous when moulded normally)",
   src("Arkema", "Kepstan 6002 – technical data sheet", "https://hpp.arkema.com/assets/arkema/TDS_KEPSTAN® 6002_en_WW.pdf", TDS),
   "Technical data sheet › mechanical, thermal, electrical, other", [
    ("rho", 1.27, "ISO 1183-1, 23 °C"), ("ty", 88, "ISO 527-1/-2, 1BA, 23 °C"), ("eb", MIN(80), "ISO 527-1/-2, nominal strain, printed as '>80'"), ("e", 2900, "ISO 527-1/-2, 1BA, 23 °C"),
    ("fs", 128, ISO178), ("fm", 3000, ISO178), ("ch", 5.5, "ISO 179 1eA, 23 °C"), ("tg", 158, "DSC, 20 °C/min"), ("ha", 139, "ISO 75-1/-2, 1.8 MPa"),
    ("cte", 2.65, "-100 °C to Tg, DMA tension"), ("ul", "V-0", "IEC 60695-11-10, 0.8 mm"), ("ds", 84, "IEC 60243-1, 100 µm film"), ("vr", 1e17, "ASTM D257, printed in Ω·m"),
    ("wsat", 1.07, "ISO 62, immersion at 23 °C")]),
  ("pek", "Victrex", "Victrex HT", "Victrex HT G22", "Unfilled PEK for injection moulding",
   src("Victrex", "Victrex HT G22 – datasheet", "https://victrex.com/en/downloads/datasheets/victrex-ht-g22", TDS),
   "Datasheet", [
    ("rho", 1.30, "ISO 1183, crystalline"), ("e", 4300, "ISO 527-1, 23 °C"), ("ty", 115, "ISO 527-2, 23 °C"), ("eb", 15, "ISO 527-2, 23 °C"), ("fm", 4000, "ISO 178, 23 °C"),
    ("fs", 180, "ISO 178, 23 °C, stress at yield"), ("ch", 3.8, "ISO 179/1eA, 23 °C"), ("izk", 4.5, "ISO 180/A, 23 °C"), ("sd", 85.5, ISO868), ("ha", 163, "ISO 75-2/Af, 1.8 MPa"),
    ("tg", 152, "ISO 11357-2, onset"), ("tm", 373, "ISO 11357-3"), ("cte", 4.5, "ISO 11359-2, along flow, below 152 °C, printed in ppm/K"), ("tc", 0.29, "ISO 22007-4, 23 °C, average"),
    ("vr", 1e16, "IEC 60093, 23 °C"), ("ds", 23, "IEC 60243-1, 2 mm"), ("wsat", 0.6, "ISO 62, 23 °C")]),
  # ---------------------------------------------------------------- engineering plastics
  ("pctg", "Eastman", "Tritan", "Tritan TX1001", "Clear copolyester (modified PCT family) for injection moulding",
   src("Eastman", "Tritan TX1001 – data sheet", "https://protolabs.com/media/v4jjzgt3/tritan-tx1001.pdf", HOSTED.format("Protolabs")),
   "Data sheet › physical, mechanical, impact, thermal", [
    ("rho", 1.18, "ASTM D792"), ("e", 1550, "ASTM D638"), ("ty", 43, "ASTM D638"), ("tb", 53, "ASTM D638"), ("eb", 210, "ASTM D638"), ("fm", 1550, "ASTM D790"), ("fs", 62, "ASTM D790, at yield"),
    ("iz", 980, "ASTM D256, 23 °C"), ("rock", "R 112", "ASTM D785"), ("hb", 99, "ASTM D648, unannealed"), ("ha", 85, "ASTM D648, unannealed")]),
  ("pk", "Hyosung", "POKETONE", "POKETONE M330F", "Unfilled aliphatic polyketone, high flow, injection moulding",
   src("Hyosung Chemical", "POKETONE M330F – technical data sheet", "https://www.hyosungchemical.com/resources/front/files/pok_tds/M330F_TDS.pdf", TDS),
   "Technical data sheet", [
    ("rho", 1.24, "ASTM D792 / ISO 1183"), ("sd", 77, "ASTM D2240 / ISO 868"), ("wsat", 2.1, "ASTM D570 / ISO 62"), ("mfr", 60, "240 °C / 2.16 kg, ASTM D1238"), ("ty", 60, "ASTM D638 / ISO 527"),
    ("eb", MIN(200), "ASTM D638 / ISO 527, printed as '≥ 200'"), ("fs", 57, "ASTM D790 / ISO 178"), ("iz", 95, "ASTM D256, 23 °C"), ("ch", 8, "ISO 179/1eA, 23 °C"), ("tm", 222, "ASTM D3418 / ISO 11357"),
    ("cte", 9.7, "25–55 °C, ASTM E831 / ISO 11359"), ("vic", 195, "ISO 306, B50"), ("hb", 190, "ISO 75, 0.45 MPa"), ("ha", 92, "ISO 75, 1.8 MPa"), ("ul", "HB", "UL 94, 0.8 mm"), ("ds", 23, "ASTM D149"), ("vr", 1e12, "ASTM D257")]),
  ("mabs", "INEOS Styrolution", "Terlux", "Terlux 2802", "Transparent MABS for injection moulding",
   src("INEOS Styrolution", "Terlux 2802 – product page", "https://ineos-styrolution.com/Product/Terlux_Terlux-2802_SKU401500230853.html", TDS),
   "Product page › typical properties", [
    ("rho", 1.08, ISO1183), ("e", 2000, ISO527), ("ty", 48, ISO527), ("eb", 12, "ISO 527, nominal strain"), ("fm", 2000, ISO178), ("fs", 70, ISO178), ("ch", 5, "ISO 179/1eA, 23 °C"),
    ("vic", 93, "ISO 306, B/50"), ("ha", 90, "ISO 75, annealed"), ("hb", 94, "ISO 75, annealed"), ("cte", (8, 11), "ISO 11359"), ("tc", 0.17, "ISO 22007-4"), ("wsat", 0.7, "ISO 62, 23 °C")]),
  ("pc-ht", "Covestro", "Apec", "Apec 1695", "High-heat copolycarbonate, easy release, medium viscosity",
   src("Covestro", "Apec 1695 – ISO data sheet", "https://sukeplastics.com/wp-content/uploads/Apec-1695-ISO-Data-Sheet.pdf", HOSTED.format("Suke Plastics")),
   "ISO datasheet", [
    ("rho", 1.18, "ISO 1183-1"), ("mfr", 46, "330 °C / 2.16 kg, ISO 1133"), ("e", 2350, "ISO 527-1/-2"), ("ty", 68, "ISO 527-1/-2"), ("eb", MIN(50), "ISO 527-1/-2, nominal strain, printed as '>50'"),
    ("fm", 2400, ISO178), ("fs", 100, ISO178), ("ha", 136, "ISO 75-1/-2, 1.8 MPa"), ("hb", 149, "ISO 75-1/-2, 0.45 MPa"), ("vic", 158, "ISO 306, 50 N, 120 °C/h"), ("cte", 6.5, "ISO 11359-1/-2, 23–55 °C"),
    ("ul", "HB", "UL 94, 1.5 mm"), ("vr", 1e17, "IEC 62631-3-1, printed in Ω·m"), ("ds", 35, "IEC 60243-1, 1 mm"), ("wsat", 0.3, "ISO 62, water at 23 °C")]),
  ("pc-si", "SABIC", "LEXAN EXL", "LEXAN EXL9330", "Opaque UV-stabilised PC-siloxane copolymer, flame retardant, medium flow",
   src("SABIC", "LEXAN EXL9330 – data sheet", "https://protolabs.com/media/jvuecwq5/lexan-exl9330.pdf", HOSTED.format("Protolabs")),
   "Data sheet", [
    ("rho", 1.18, "ASTM D792"), ("e", 2100, "ASTM D638"), ("ty", 58, "ASTM D638"), ("tb", 61, "ASTM D638"), ("eb", 130, "ASTM D638"), ("fm", 2060, "ASTM D790"), ("fs", 88, "ASTM D790, at yield"),
    ("ch", 75, "ISO 179/1eA, 23 °C"), ("iz", 800, "ASTM D256, 23 °C"), ("hb", 134, "ASTM D648, unannealed, 3.2 mm"), ("ha", 120, "ASTM D648, unannealed, 3.2 mm"), ("vic", 142, "ASTM D1525, A/50"),
    ("cte", 6.7, "ASTM E831, -40…40 °C, flow"), ("vr", MIN(1e15), "IEC 60093, printed as '>1.0E+15'"), ("ds", 17, "ASTM D149, 3.2 mm, in oil"), ("ul", "V-0", "UL 94, 1.5 mm")]),
  ("ppe-pa", "SABIC", "NORYL GTX", "NORYL GTX964", "Unreinforced PPE/PA blend for body panels",
   src("SABIC", "NORYL GTX Resin GTX964 – data sheet", "https://knowde.com/stores/sabic-specialties/products/sabic-specialties-noryl-gtx-resin-gtx964", HOSTED.format("Knowde")),
   "Data sheet", [
    ("rho", 1.08, ISO1183), ("e", 2000, "ISO 527, 1 mm/min"), ("ty", 50, "ISO 527, 50 mm/min"), ("tb", 45, "ISO 527, 50 mm/min"), ("eb", 50, "ISO 527, 50 mm/min"), ("fs", 70, "ISO 178, at yield"), ("fm", 1800, ISO178),
    ("ch", 45, "ISO 179/1eA, 23 °C"), ("izk", 50, "ISO 180/1A, 23 °C"), ("tc", 0.23, "ISO 8302"), ("cte", 9.1, "ISO 11359-2, 23–60 °C"), ("hb", 175, "ISO 75/Be"), ("wsat", 3.5, "ISO 62-1, 23 °C")]),
  ("ppe-pp", "SABIC", "NORYL PPX", "NORYL PPX630", "PPE/PP blend with 30 % glass fibre",
   src("SABIC", "NORYL PPX630 – data sheet", "https://static.datasheets.com/doc/29582655-saudi-basic-industries-ppx630-ds.pdf", HOSTED.format("Datasheets.com")),
   "Data sheet", [
    ("rho", 1.19, "ASTM D792, specific gravity"), ("mfr", 2.6, "260 °C / 5.0 kg, ASTM D1238"), ("ty", 79, "ASTM D638, 5 mm/min"), ("tb", 79, "ASTM D638, 5 mm/min"), ("eb", 7.7, "ASTM D638, 5 mm/min"), ("fs", 129, "ASTM D790, at break"),
    ("fm", 5550, "ASTM D790"), ("iz", 165, "ASTM D256, 23 °C"), ("vic", 162, "ASTM D1525, B/50"), ("hb", 155, "ASTM D648, 3.2 mm, unannealed"), ("ha", 133, "ASTM D648, 3.2 mm, unannealed"),
    ("cte", 1.44, "ASTM E831, -40…40 °C, flow"), ("ul", "HB", "UL 94, 1.5 mm")]),
  ("pbt-asa", "BASF", "Ultradur", "Ultradur S 4090 GX", "PBT/ASA blend with 14 % glass fibre",
   src("BASF", "Ultradur S 4090 GX – product information", "https://download.basf.com/p1/8a8082587fd4b608017fd64b0c603ce4/en/ULTRADUR%25C2%25AE_S4090_GX", TDS),
   "Product information › typical values at 23 °C", [
    ("rho", 1.33, ISO1183), ("e", 5500, "ISO 527-1/-2"), ("tb", 95, "ISO 527-1/-2"), ("eb", 3.2, "ISO 527-1/-2"), ("ch", 7, "ISO 179/1eA, 23 °C"), ("fs", 140, ISO178), ("ha", 170, "ISO 75-1/-2, 1.80 MPa"), ("hb", 210, "ISO 75-1/-2, 0.45 MPa"),
    ("cte", 4.5, "ISO 11359-1/-2, 23–55 °C, longitudinal"), ("ul", "HB", "IEC 60695-11-10, 0.75 mm"), ("vr", 1e16, "IEC 62631-3-1, printed in Ω·m"), ("ds", 42, "IEC 60243-1, 1 mm")]),
  ("pa-amorphous", "EMS-GRIVORY", "Grilamid TR", "Grilamid TR 55", "Transparent amorphous polyamide based on PA12 building blocks",
   src("EMS-GRIVORY", "Grilamid TR 55 – data sheet", "https://protolabs.com/media/whjjw5ch/grilamid-tr55.pdf", HOSTED.format("Protolabs")),
   "Data sheet, dry values unless noted", [
    ("rho", 1.06, "ISO 1183, dry"), ("e", 2200, "ISO 527-2, dry"), ("ty", 75, "ISO 527-2, dry"), ("eb", MIN(50), "ISO 527-2, dry, nominal strain, printed as '>50'"), ("ch", 7, "ISO 179/1eA, 23 °C, dry"),
    ("hb", 145, "ISO 75-2/B, unannealed"), ("ha", 130, "ISO 75-2/A, unannealed"), ("cut", (80, 100), "maximum usage temperature, long term, ISO 2578"), ("tg", 160, "ISO 11357-2, 10 °C/min"), ("cte", 8, "ISO 11359-2"),
    ("vr", 1e13, "IEC 60093, conditioned"), ("ds", 31, "IEC 60243-1, conditioned"), ("ul", "HB", "IEC 60695-11-10, 0.8 mm"), ("wsat", 3.5, "ISO 62, 23 °C")]),
  ("pa-pacm12", "Evonik", "Trogamid CX", "Trogamid CX7323", "Permanently transparent microcrystalline polyamide",
   src("Evonik", "Trogamid CX7323 – data sheet", "https://sushengpolymer.com/media/pdf/4k2oIm_TROGAMID-CX-CX7323.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.02, "ISO 1183, 23 °C"), ("sd", 81, ISO868), ("e", 1400, "ISO 527-2, 23 °C"), ("ty", 60, "ISO 527-2/50, 23 °C"), ("eb", MIN(50), "ISO 527-2/50, nominal strain, printed as '>50'"), ("fm", 1700, ISO178), ("fs", 90, ISO178),
    ("ch", 14, "ISO 179/1eA, 23 °C"), ("hb", 122, "ISO 75-2/B, unannealed"), ("ha", 108, "ISO 75-2/A, unannealed"), ("vic", 130, "ISO 306/B"), ("cte", 9, "ISO 11359-2, 23–55 °C"), ("vr", 1e16, "IEC 60093"), ("ds", 27, "IEC 60243-1"), ("ul", "HB", "UL 94, 0.8 mm")]),
  ("pa6-66", "BASF", "Ultramid C", "Ultramid C33", "PA 6/66 copolymer for film, intermediate viscosity",
   src("BASF", "Ultramid C33 – technical information", "https://chemicals.basf.com/dam/jcr:06a2a9ef-b775-44f7-83d2-cf95bbed7617/TI%20Ultramid%20C33%201025.pdf", TDS),
   "Technical information › product data", [
    ("rho", 1.12, ISO1183), ("tm", (195, 197), "ISO 3146"), ("wsat", 10.5, "in water, 23 °C")]),
  ("pa6-cast", "Ensinger", "TECAST", "TECAST T natural", "Cast PA6 stock shape, unfilled",
   src("Ensinger", "TECAST T natural – product page", "https://www.ensingerplastics.com/en/shapes/pa6-tecast-t-natural", "Manufacturer stock-shape data; guideline values."),
   "Product page › technical details", [
    ("e", 3500, "DIN EN ISO 527-2, 1 mm/min"), ("tb", 83, f"DIN EN ISO 527-2, 50 mm/min; {TS}"), ("ty", 80, "DIN EN ISO 527-2, 50 mm/min"), ("eb", 40, "DIN EN ISO 527-2, 50 mm/min"), ("fs", 109, "DIN EN ISO 178"), ("fm", 3200, "DIN EN ISO 178"),
    ("ch", 4, "DIN EN ISO 179-1eA"), ("sd", 83, "DIN EN ISO 868"), ("tg", 40, "DIN EN ISO 11357"), ("tm", 215, "DIN EN ISO 11357"), ("tc", 0.38, "ISO 22007-4"), ("cut", 100, "service temperature, long term"),
    ("cte", 12, "DIN EN ISO 11359-1/2, 23–60 °C"), ("vr", 1e14, "DIN IEC 60093"), ("ul", "HB", "DIN IEC 60695-11-10"), ("wa", 0.2, "DIN EN ISO 62, 24 h, 23 °C")]),
  ("pa12-cast", "Röchling", "Lamigamid", "Lamigamid 1210", "Cast PA12 stock shape",
   src("Röchling Industrial", "Lamigamid 1210 – product page", "https://www.roechling.com/industrial/materials/thermoplastics/engineering-plastics/pa/pa-12-g/lamigamid-1210-709651", "Manufacturer guideline values, printed as approximate."),
   "Product page › technical data", [
    ("rho", 1.0, "DIN EN ISO 1183-1, printed as '~1.0'"), ("ty", 50, "DIN EN ISO 527, printed as '~50'"), ("e", 1800, "DIN EN ISO 527, printed as '~1800'"), ("ch", (20, 30), "DIN EN ISO 179, notched"), ("tm", (175, 190), "ISO 11357-3")]),
  # ---------------------------------------------------------------- commodity and polyolefin copolymers
  ("eaa", "SK", "PRIMACOR", "PRIMACOR 3003", "Ethylene acrylic acid copolymer, 6.5 % comonomer, extrusion coating",
   src("SK global chemical", "PRIMACOR 3003 – technical data sheet", "https://palmerholland.com/getmedia/027aab67-0dff-4082-83c9-5f596174cfe8/MITM14172", HOSTED.format("Palmer Holland")),
   "Technical data sheet", [
    ("rho", 0.935, "ASTM D792 / ISO 1183"), ("mfr", 7.8, "190 °C / 2.16 kg, ASTM D1238 / ISO 1133"), ("vic", 90, "ASTM D1525 / ISO 306/A"), ("tm", 100, "DSC, SK method"),
    ("e", 130, "ASTM D638 / ISO 527-2, 2 % secant, compression moulded"), ("ty", 7.5, "ASTM D638 / ISO 527-2, compression moulded"), ("tb", 18, "ASTM D638 / ISO 527-2, compression moulded"), ("eb", 590, "ASTM D638 / ISO 527-2, compression moulded")]),
  ("ema", "SK Functional Polymer", "Lotryl", "Lotryl 24MA02T", "Ethylene methyl acrylate copolymer, 24 % methyl acrylate",
   src("SK Functional Polymer", "Lotryl 24MA02T – technical data sheet", "https://www.palmerholland.com/getmedia/6fc0322d-1aa0-4b59-8a38-cdf2bd96646b/MITM09924_1", HOSTED.format("Palmer Holland")),
   "Technical data sheet, compression-moulded samples", [
    ("mfr", 2, "190 °C / 2.16 kg, ISO 1133 / ASTM D1238"), ("tm", 95, "ISO 11357-3"), ("rho", 0.93, None), ("vic", 40, "ISO 306 / ASTM D1525, 10 N"), ("fm", 17, "ISO 178 / ASTM D790"), ("eb", 800, "ISO 527-2 / ASTM D638"),
    ("tb", 12, "ISO 527-2 / ASTM D638"), ("sa", 81, "ISO 868 / ASTM D2240"), ("sd", 24, "ISO 868 / ASTM D2240")]),
  ("pb-1", "LyondellBasell", "Toppyl", "Toppyl PB 0110M", "Polybutene-1 homopolymer",
   src("LyondellBasell", "Toppyl PB 0110M – product page", "https://lyondellbasell.com/en/polymers/p/Toppyl-PB-0110M/233fe77c-aff4-4b05-bff5-b44e00d965b8", LYB_PAGE),
   "Product page › Typical Properties", [
    ("mfr", 0.4, "190 °C / 2.16 kg"), ("rho", 0.914, None), ("fm", 450, None), ("tb", 35, None), ("eb", 300, None), ("tm", 128, "Tm1 (Tm2: 117 °C)")]),
  ("ionomer", "DuPont", "Surlyn", "Surlyn 8940", "Sodium ionomer of an ethylene/methacrylic acid copolymer",
   src("DuPont", "Surlyn 8940 – data sheet", "https://sushengpolymer.com/media/pdf/LPGguA_Surlyn-8940.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 0.95, "ASTM D792 / ISO 1183"), ("mfr", 2.8, "190 °C / 2.16 kg, ASTM D1238 / ISO 1133"), ("sd", 65, "ASTM D2240 / ISO 868"), ("tb", 33, "ASTM D638 / ISO 527-2, 23 °C"), ("eb", 470, "ASTM D638 / ISO 527-2, 23 °C"),
    ("fm", 350, "ASTM D790, 23 °C"), ("fs", 15, "ASTM D790, at yield"), ("iz", 1000, "ASTM D256, 23 °C"), ("vic", 63, "ASTM D1525 / ISO 306"), ("tm", 94, "ASTM D3418 / ISO 3146, peak")]),
  # ---------------------------------------------------------------- bioplastics and cellulosics
  ("cp", "Eastman", "Tenite Propionate", "Tenite Propionate 307/358", "Cellulose propionate, range over 8 to 18 % plasticiser",
   src("Eastman", "Tenite propionate 307 and 358 – technical data sheet SP-TRS-10192", "https://www.eastman.com/content/dam/eastman/corporate/en/literature/s/sptrs10192.pdf", TDS),
   "Table of properties by plasticiser level; lowest and highest value printed", [
    ("rho", (1.19, 1.21), "ASTM D792, specific gravity"), ("ty", (22.1, 40.7), "ASTM D638"), ("tb", (27.6, 42.7), "ASTM D638"), ("eb", (35, 50), "ASTM D638"), ("fm", (1172, 1862), "ASTM D790"), ("fs", (29.0, 55.8), "ASTM D790, at yield"),
    ("iz", (246, 523), "ASTM D256, 23 °C"), ("rock", "R 55–98", "ASTM D785"), ("ha", (67, 84), "ASTM D648, 1.82 MPa"), ("hb", (77, 93), "ASTM D648, 0.455 MPa"), ("vic", (87, 107), "ASTM D1525"), ("wa", (1.4, 1.8), "ASTM D570, 24 h")]),
  ("cab", "Eastman", "Tenite Butyrate", "Tenite Butyrate 264E2R30008", "Transparent cellulose acetate butyrate",
   src("Eastman", "Tenite Butyrate 264E2R30008 – technical data sheet", "https://productcatalog.eastman.com/tds/ProdDatasheet.aspx?product=71003583&pn=tenite-butyrate-264e2r30008-natural-trsp", TDS),
   "Technical data sheet › typical properties", [
    ("rho", 1.20, "ASTM D792, specific gravity"), ("wa", 1.5, "ASTM D570, 24 h"), ("ty", 37.2, "ASTM D638"), ("tb", 47.6, "ASTM D638"), ("eb", 50, "ASTM D638"), ("fm", 1586, "ASTM D790"), ("fs", 51, "ASTM D790, at yield"),
    ("iz", 198, "ASTM D256, 23 °C"), ("rock", "R 88", "ASTM D785"), ("vic", 109, "ASTM D1525"), ("hb", 89, "ASTM D648, 0.455 MPa"), ("ha", 79, "ASTM D648, 1.82 MPa"), ("tc", (0.17, 0.33), "ASTM C177"), ("cte", (11, 17), "ASTM D696"),
    ("vr", (1e13, 1e15), "ASTM D257"), ("ds", (11.8, 18.7), "ASTM D149")]),
  ("phbh", "Kaneka", "Green Planet", "Green Planet PHBH", "PHBH product family, range over rigid and flexible grades",
   src("Kaneka", "Green Planet brochure", "https://www.kaneka.be/sites/default/files/uploads/brochures/Green_Planet_Brochure.pdf", "Manufacturer brochure; typical values of the family, method not named."),
   "Brochure › typical properties", [
    ("rho", 1.20, "printed as '~1.20'"), ("tm", (123, 145), "printed as '~123–145'"), ("eb", (10, 300), None)]),
  ("pbsa", "Mitsubishi Chemical", "BioPBS", "BioPBS FD92PM/PB", "PBSA for blown film",
   src("Mitsubishi Chemical", "BioPBS FD92PM/PB – data sheet", "https://knowde.com/stores/mitsubishi-chemical/products/biopbs-fd92pm-pb", HOSTED.format("Knowde")),
   "Data sheet", [
    ("rho", 1.24, ISO1183), ("mfr", 4, "190 °C / 2.16 kg, ISO 1133"), ("tm", 84, "ISO 3146"), ("e", 280, "ISO 527-3, " + FILM), ("ty", 18, "ISO 527-3, " + FILM), ("tb", 32, "ISO 527-3, " + FILM), ("eb", 600, "ISO 527-3, " + FILM),
    ("fm", 250, ISO178), ("fs", 18, ISO178), ("hb", 63, "ISO 75-2"), ("rock", "R 56", "ISO 2039-2")]),
  ("pga", "Kureha", "Kuredux", "Kuredux PGA", "Polyglycolic acid, injection-moulded specimens",
   src("Kureha", "Kuredux – data sheet", "https://www.kureha.co.jp/en/business/material/pdf/Kuredux_en.pdf", "Manufacturer data; laboratory results, not guaranteed. Temperatures are printed in °F and converted exactly."),
   "Table of physical properties", [
    ("rho", (1.50, 1.60), "ISO 1183-1, specific gravity"), ("e", 7400, "ISO 527-1/2"), ("tb", 117, f"ISO 527-1/2; {TS}"), ("eb", 13, "ISO 527-1/2, printed as 'tensile elongation'"), ("fm", 7600, ISO178), ("fs", 195, ISO178), ("ch", 2.2, "ISO 179, notched"),
    ("izk", 2.9, "ISO 180, notched"), ("rock", "M 111", "ISO 2039-2"), ("tm", 220, "ISO 11357, printed as 428 °F"), ("tg", 40, "ISO 11357, printed as 104 °F"), ("cte", 5.4, "ISO 11359"), ("vr", 1e14, "IEC 60093")]),
  ("thermoplastic-starch", "Biotec", "BIOPLAST", "BIOPLAST GF 106/02", "Plasticiser-free thermoplastic from potato starch and biodegradable polymers, blown film",
   src("Biotec", "BIOPLAST GF 106/02 – data sheet", "https://sushengpolymer.com/media/pdf/0wbc25_BIOPLAST-GF-106-02.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", (1.20, 1.30), ISO1183), ("mfr", (2.5, 3.5), "190 °C / 5.0 kg, ISO 1133"), ("tb", (20, 35), f"ISO 527-3, {FILM}; {TS}"), ("eb", (600, 900), "ISO 527-3, " + FILM)]),
  # ---------------------------------------------------------------- elastomers
  ("peba", "Arkema", "Pebax", "Pebax 5533 SP 01", "Polyether block amide for injection moulding and extrusion",
   src("Arkema", "Pebax 5533 SP 01 – technical data sheet", "https://hpp.arkema.com/assets/arkema/TDS_PEBAX® 5533 SP 01_en_WW.pdf", TDS),
   "Technical data sheet, conditioned column unless noted", [
    ("rho", 1.01, "ISO 1183-1, 23 °C"), ("fm", 170, "ISO 178, conditioned"), ("e", 161, "ISO 527-1/-2, conditioned"), ("ty", 12, "ISO 527-1/-2, conditioned"), ("tb", 52, "ISO 527-1/-2, conditioned"),
    ("eb", MIN(450), "ISO 527-1/-2, nominal strain, printed as '>450'"), ("sd", 54, "ISO 868, instantaneous"), ("vic", 66, "ISO 306, 50 N, 50 °C/h"), ("cte", 17, "ISO 11359-1/-2, parallel"), ("hb", 66, "ISO 75-1/-2"),
    ("tm", 159, "ISO 11357-1/-3"), ("ds", 38.5, "IEC 60243-1, conditioned"), ("wsat", 1.2, "ISO 62, immersion at 23 °C")]),
  ("ffkm", "Freudenberg", "Simriz", "75 FFKM Z7257", "Vulcanised FFKM seal compound, 75 Shore A class",
   src("Freudenberg", "75 FFKM Z7257 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/75 FFKM Z7257_en.pdf", FST),
   "Material data sheet › typical values", fst(2.02, "DIN EN ISO 1183", 78, "DIN ISO 7619-1", 17.6, 150, "DIN 53504, S2")),
  ("fvmq", "Freudenberg", None, "80 FVMQ F229", "Vulcanised fluorosilicone seal compound, 80 Shore A class",
   src("Freudenberg", "80 FVMQ F229 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/80 FVMQ F229_en.pdf", FST),
   "Material data sheet › typical values", fst(1.71, "DIN EN ISO 1183", 77, "DIN ISO 7619-1", 6.1, 152, "DIN 53504, S2")),
  ("pu-rubber", "Freudenberg", None, "70 AU 6865", "Vulcanised polyester-urethane rubber seal compound, 70 Shore A class",
   src("Freudenberg", "70 AU 6865 – material data sheet", "https://products.fst.com/medialibrary/materialdatasheets/70 AU 6865_en.pdf", FST),
   "Material data sheet › typical values", [
    ("rho", 1.15, "ASTM D297"), ("sa", 70, "ASTM D2240"), ("eb", 600, "ASTM D412, C"), ("tg", -39, "DIN EN ISO 11357-2, DSC")]),
  ("fepm", "AGC", "AFLAS", "AFLAS 100S", "TFE-propylene dipolymer raw rubber",
   src("AGC (Asahi Glass)", "AFLAS 100S – data sheet", "https://www.sushengpolymer.com/media/pdf/eye7tc_AFLAS-100S.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet, raw gum", [("rho", 1.55, None), ("tg", -3, None)]),
  ("sis", "Kraton", "Kraton D", "Kraton D1161 P", "Linear SIS triblock copolymer, 15 % polystyrene",
   src("Kraton", "Kraton D1161 P – data sheet", "https://knowde.com/stores/kraton/products/kraton-d1161-p", HOSTED.format("Knowde")),
   "Data sheet › typical properties", [
    ("rho", 0.92, "ASTM D792, specific gravity"), ("sa", 32, "ASTM D2240, 10 s"), ("eb", 1300, "ASTM D412"), ("mfr", 13.5, "200 °C / 5 kg, ASTM D1238")]),
  ("obc", "Dow", "INFUSE", "INFUSE 9500", "Olefin block copolymer",
   src("Dow", "INFUSE Olefin Block Copolymers – product selection guide", "https://s3.amazonaws.com/static.entecpolymers.com/v3/uploads/pdfs/Dow-INFUSE™-Olefin-Block-Copolymers.pdf", HOSTED.format("Entec Polymers")),
   "Table of typical properties, column 9500", [
    ("rho", 0.877, "ASTM D792"), ("mfr", 5, "190 °C / 2.16 kg, ASTM D1238"), ("tm", 122, "DSC, Dow method"), ("tg", -62, "Dow method"), ("sa", 69, "ASTM D2240"), ("tb", 5, "ASTM D638, ultimate tensile strength"), ("eb", 1150, "ASTM D638")]),
  ("tpsiv", "DuPont", "TPSiV", "TPSiV 4000-60A", "Thermoplastic silicone vulcanisate",
   src("DuPont", "TPSiV 4000-60A – data sheet", "https://sushengpolymer.com/plasmain/4ctuSG_TPSiV-4000-60A/", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.10, ISO1183), ("mfr", 20, "190 °C / 10.0 kg, ISO 1133"), ("sa", 62, "ISO 868, 15 s"), ("fm", 24.4, ISO178), ("fs", 1.51, ISO178), ("eb", 600, "ISO 37")]),
  ("tpu-es", "BASF", "Elastollan", "Elastollan C 85 A", "Polyester-based TPU",
   src("BASF", "Elastollan – product range chart", "https://download.basf.com/p1/8a8082587fd4b608017fd6411cdd6d63/en/Elastollan%3Csup%3E%C2%AE%3Csup%3E_%E2%80%93_Thermoplastic_Polyurethane_Elastomers_%28TPU%29_-_Product_Range_Range_Chart_English.pdf", TDS),
   "Range chart › C series, C 85 A", [
    ("sa", 87, "DIN ISO 48-4, 3 s"), ("rho", 1.19, "DIN EN ISO 1183-1-A"), ("tb", 50, f"DIN 53504-S2; {TS}"), ("eb", 650, "DIN 53504-S2"), ("e", 70, "DIN EN ISO 527-2")]),
  # ---------------------------------------------------------------- polyolefin and styrenic specialities, natural resins
  ("hms-pp", "Borealis", "Daploy", "Daploy WB140HMS", "High melt strength polypropylene for foam extrusion",
   src("Borealis", "Daploy WB140HMS – product data sheet", "https://www.borealisgroup.com/storage/Datasheets/daploy/wb140hms/WB140HMS-PDS-REG_WORLD-EN-V6-PDS-WORLD-38545-PDS_DAPLOY%20WB140HMS_6_14122022.pdf", TDS),
   "Product data sheet", [("mfr", 2.1, "230 °C / 2.16 kg, ISO 1133-1"), ("e", 1900, "ISO 527-2")]),
  ("hmwpe", "Röchling", "Polystone D", "Polystone D FDA black", "PE-HMW (PE 500) stock shape",
   src("Röchling", "Polystone D FDA black – technical data sheet", "https://www.roechling.com/fileadmin/assets/72/85/Polystone® D FDA black – Technical Data Sheet (EN) [718572].pdf", TDS),
   "Technical data sheet", [
    ("rho", MIN(0.95), "ISO 1183-1, printed as '>0.95'"), ("ty", MIN(27), "ISO 527, printed as '>27'"), ("eb", MIN(50), "ISO 527, printed as '>50'"), ("e", MIN(1200), "ISO 527, printed as '>1200'"), ("sd", 65, ISO868), ("tm", (130, 135), "ISO 11357-3"), ("tc", 0.40, "DIN 52612-1"),
    ("cte", (15, 23), "DIN 53752"), ("vic", 79, "ISO 306, method B"), ("vr", MIN(1e14), "DIN EN 62631-3-1, printed as '>10¹⁴'"), ("ds", MIN(40), "IEC 60243, printed as '>40'"), ("ul", "HB", "UL 94, 3 and 6 mm")]),
  ("pe-rt", "TotalEnergies", "XSene", "XRT 70", "PE-RT type II pipe grade",
   src("TotalEnergies", "XSene XRT 70 – data sheet", "https://sushengpolymer.com/media/pdf/uVuLRz_TOTAL-Polyethylene-XSene-HDPE-XRT-70.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 0.947, ISO1183), ("mfr", 0.70, "190 °C / 5 kg, ISO 1133"), ("e", 850, "ISO 527-2"), ("ty", 23, "ISO 527-2"), ("eb", MIN(350), "ISO 527-2, printed as '>350'"), ("fm", 750, "ISO 178, 1 % secant"), ("cte", 17, "40 °C, flow"), ("tc", 0.35, "60 °C")]),
  ("aes", "Techno-UMG", "TECHNO AES", "TECHNO AES W245", "Weather-resistant AES resin",
   src("Techno-UMG", "TECHNO AES W245 – property table", "https://en.plabase.com/plastic/items/668f763786df1821ce5643d8", PLABASE),
   "PlaBase item page", [
    ("rho", 1.05, ISO1183), ("fs", 70, ISO178), ("fm", 2200, ISO178), ("ch", 18, "ISO 179, notch not stated"), ("rock", "R 104", "ISO 2039"), ("tb", 48, f"ISO 527; {TS}"), ("mfr", 6.3, "220 °C / 98 N, ISO 1133")]),
  ("shellac", "—", "Shellac", "Shellac", "Natural lac resin, reference values",
   src("Museum of Fine Arts, Boston (CAMEO)", "Shellac – materials database entry", "https://cameo.mfa.org/wiki/Shellac", "Conservation materials database; reference values collected from the literature.", "industry_document"),
   "Physical and chemical properties", [("rho", (1.035, 1.140), "printed in g/mL"), ("tm", (75, 90), None)]),
  ("par", "Unitika", "U-Polymer", "U-Polymer U-100", "Polyarylate, unreinforced",
   src("Unitika", "U-Polymer U-100 – data sheet", "https://sushengpolymer.com/media/pdf/TcEpwB_U-polymer-U-100.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.21, "ASTM D792"), ("wa", 0.26, "ASTM D570, 24 h, 3.18 mm"), ("rock", "R 125", "ASTM D785"), ("tb", 69, f"ASTM D638; {TS}"), ("eb", 60, "ASTM D638"), ("fm", 2100, "ASTM D790"), ("fs", 84, "ASTM D790"), ("iz", 230, "ASTM D256, 23 °C, 3.18 mm"),
    ("ha", 175, "ASTM D648, unannealed"), ("cte", 6.1, "ASTM D696, flow"), ("vr", 2e16, "ASTM D257"), ("ds", 39, "ASTM D149")]),
  ("s-sbr", "Synthos", "SPRINTAN", "SPRINTAN SLR 3402", "Solution SBR, raw rubber",
   src("Synthos", "SPRINTAN SLR 3402 – product page", "https://resinex.com/en-GB/products/2793-sprintan-slr-3402", HOSTED.format("Resinex")),
   "Product page", [("tg", -60, None)]),
  ("epp", "—", "EPP foam", "EPP bead foam 30 g/l (1.9 pcf)", "Moulded expanded polypropylene foam, 30 g/l",
   src("Rapid Die Cut (RDC)", "EPP physical properties – data table", "https://rapidwebsite.s3.amazonaws.com/Closed+Cell+Foam/EPP+Physical+Properties_RDC.pdf", "Foam converter's property table; tensile and compressive strengths are printed in psi only and are not stored."),
   "Column 1.9 pcf (30 g/l)", [("rho", 0.030, "printed as 30 g/l"), ("eb", 18, "ASTM D3575, tensile elongation")]),
  ("evm", "ARLANXEO", "Levapren", "Levapren 500", "Raw ethylene vinyl acetate rubber, 50 % vinyl acetate",
   src("ARLANXEO", "EVM products – product finder", "https://www.arlanxeo.com/en/products/finder?q=%3Aname-asc%3AproductFamilyCategory%3Aevm", TDS),
   "Product finder, raw rubber", [("rho", 1.00, "raw rubber")]),
  ("alkyd", "—", "Alkyd moulding compound", "Alkyd, mineral and glass fibre reinforced, fire retardant", "Mineral and glass fibre reinforced alkyd moulding compound, reference values",
   src("AZoM", "Alkyd – mineral and glass fibre reinforced; fire retardant: properties", "https://www.azom.com/properties.aspx?ArticleID=695", "Materials information site; table without test standards, minimum values only.", "industry_document"),
   "Property table, minimum values", [("tb", MIN(68), f"minimum value; {TS}"), ("ds", MIN(12), "minimum value, printed in MV/m"), ("vr", MIN(1e13), "minimum value, printed in 10⁻⁸ Ω·m")]),
  ("pa6t", "Mitsui Chemicals", "ARLEN", "ARLEN (modified PA6T)", "Modified PA6T resin, values given for the product family",
   src("Mitsui Chemicals", "ARLEN – polymer structure and positioning", "https://jp.mitsuichemicals.com/en/special/arlen/about/", TDS),
   "Product page", [("tg", 125, "printed as 'about 125'"), ("tm", (310, 330), None)]),
  ("pcta", "Eastman", "DuraStar", "DuraStar DS1010", "Clear PCTA copolyester",
   src("Eastman", "DuraStar polymers – property table (SP-MBS-3270)", "https://www.eastman.com/content/dam/eastman/corporate/en/literature/s/spmbs3270.pdf", TDS),
   "Property table, DS1010, 23 °C and 50 % RH", [
    ("rho", 1.20, "ASTM D792"), ("ty", 47, "ASTM D638"), ("tb", 51, "ASTM D638"), ("eb", 300, "ASTM D638"), ("fm", 2000, "ASTM D790"), ("iz", 80, "ASTM D256, 23 °C"), ("ha", 65, "ASTM D648, 1.82 MPa"), ("hb", 75, "ASTM D648, 0.455 MPa")]),
  ("epm", "ARLANXEO", "Keltan", "Keltan 0500R", "Raw ethylene propylene rubber, 49 % ethylene, no diene listed",
   src("ARLANXEO", "EPDM products – product finder", "https://www.arlanxeo.com/en/products/finder?q=%3Aname-asc%3AproductFamilyCategory%3Aepdm", TDS),
   "Product finder, raw rubber", [("rho", 0.86, "raw rubber")]),
  ("pc-pet", "SABIC", "XENOY", "XENOY X5230", "PC/PET blend, 16 % mineral filled",
   src("SABIC", "XENOY X5230 – data sheet", "https://sukeplastics.com/products/sabic-xenoy-resin-x5230-pc-pet/", HOSTED.format("Suke Plastics")),
   "Data sheet", [
    ("mfr", 28, "265 °C / 5 kg, ASTM D1238"), ("rho", 1.33, ISO1183), ("wsat", 0.42, "ISO 62-1, 23 °C"), ("ty", 53, "ISO 527, 5 mm/min"), ("tb", 34, "ISO 527, 5 mm/min"), ("eb", 21, "ISO 527, 5 mm/min"), ("e", 3990, "ISO 527, 1 mm/min"), ("fs", 90, "ISO 178, at yield"), ("fm", 3810, ISO178),
    ("izk", 8, "ISO 180/1A, 23 °C"), ("ch", 14, "ISO 179/1eA, 23 °C"), ("cte", 4.5, "ISO 11359-2, flow, -30…80 °C"), ("vic", 137, "ISO 306, B/50"), ("ha", 100, "ISO 75/Af")]),
  ("gpps", "INEOS Styrolution", "Styrolution PS", "Styrolution PS 158N/L", "General purpose polystyrene, heat resistant",
   src("INEOS Styrolution", "Styrolution PS 158N/L – data sheet", "https://www.sushengpolymer.com/media/pdf/6F389a_Styrolution-PS-158N-L.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.04, ISO1183), ("e", 3300, "ISO 527-2"), ("ty", 55, "ISO 527-2, 23 °C"), ("eb", 3, "ISO 527-2, 23 °C"), ("fs", 103, ISO178), ("hb", 98, "ISO 75-2/B, annealed"), ("ha", 86, "ISO 75-2/A, annealed"), ("vic", 101, "ASTM D1525, rate B, 50 N"),
    ("cte", 8, "ISO 11359-2, flow"), ("tc", 0.17, "DIN 52612"), ("vr", MIN(1e18), "IEC 60093")]),
  ("hips", "INEOS Styrolution", "Styrolution PS", "Styrolution PS 495N", "High impact polystyrene",
   src("INEOS Styrolution", "Styrolution PS 495N – data sheet", "https://www.sushengpolymer.com/media/pdf/tTAnus_Styrolution-PS-495N.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.04, ISO1183), ("e", 2000, "ISO 527-2"), ("ty", 26, "ISO 527-2, 23 °C"), ("fm", 2100, ISO178), ("fs", 40, ISO178), ("hb", 89, "ISO 75-2/B, annealed"), ("ha", 85, "ISO 75-2/A, annealed"), ("vic", 89, "ASTM D1525, rate B, 50 N"),
    ("cte", 8, "ISO 11359-2, flow"), ("tc", 0.17, "DIN 52612"), ("vr", MIN(1e18), "IEC 60093"), ("ul", "HB", "UL 94, thickness not stated")]),
  ("sbs", "INEOS Styrolution", "Styroflex", "Styroflex 2G66", "Styrene-butadiene block copolymer, thermoplastic elastomer",
   src("INEOS Styrolution", "Styroflex 2G66 – product page", "https://eshop.ineos-styrolution.com/Product/Styroflex_Styroflex-2G66_SKU400900250546.html?SelectedRegion=Region_EMEA", TDS),
   "Product page › properties", [
    ("rho", 0.998, "ISO 1183, printed as 998 kg/m³"), ("e", 70, ISO527), ("ty", 3, "ISO 527, 23 °C"), ("tb", 9, "ISO 527, 23 °C"), ("eb", 450, "ISO 527, 23 °C"), ("fm", 60, "ISO 178, 23 °C"), ("fs", 2, "ISO 178, 23 °C"),
    ("sa", 86, ISO868), ("sd", 30, ISO868), ("vic", 39, "ISO 306, VST/A/50"), ("wsat", 0.07, "ISO 62, 23 °C")]),
  ("ldpe", "Borealis", "Borealis PE", "Borealis PE FT5230", "Low density polyethylene, blown film grade",
   src("Borealis", "Borealis PE FT5230 – data sheet", "https://sushengpolymer.com/media/pdf/kuF05W_Borealis-PE-FT5230.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet; strengths are measured on 40 µm film and are not stored", [("rho", 0.923, ISO1183), ("mfr", 0.75, "ISO 1133, 190 °C / 2.16 kg"), ("tm", 112, "ISO 11357-3")]),
  ("eva", "ExxonMobil", "ExxonMobil EVA", "ExxonMobil EVA 7028.EL", "Ethylene vinyl acetate copolymer, 27.5 % vinyl acetate",
   src("ExxonMobil", "ExxonMobil EVA 7028.EL – data sheet", "https://www.exxonmobilchemical.com/en/chemicals/webapi/dps/v1/datasheets/150000100891/0/en", TDS),
   "Data sheet", [
    ("rho", 0.951, "ASTM D1505"), ("mfr", 7, "ASTM D1238, 190 °C / 2.16 kg, manufacturer's estimate"), ("tm", 71, "ExxonMobil method, peak"), ("vic", 43, "ASTM D1525"), ("e", 16, "ASTM D638, 5 mm/min"), ("tb", 12, "ASTM D638, 500 mm/min"), ("eb", 890, "ASTM D638, 500 mm/min"),
    ("sa", 80, "ASTM D2240, 15 s"), ("sd", 25, "ASTM D2240, 15 s")]),
  ("unsaturated-polyester", "Polynt", "DISTITRON", "DISTITRON 3501 S", "Orthophthalic polyester resin, cured",
   src("Polynt", "DISTITRON 3501 S – product page", "https://knowde.com/stores/polynt-group/products/distitron-3501-s", HOSTED.format("Knowde")),
   "Cured resin properties; cure 24 h at 23 °C, then 2 h and 1 h at 100 °C", [
    ("tb", 65, f"ISO 527; {TS}"), ("e", 4100, ISO527), ("eb", 2, ISO527), ("fs", 110, "ISO 178/B"), ("fm", 4000, "ISO 178/B"), ("ha", 55, "ISO 75-2/A")]),
  # ---------------------------------------------------------------- high-performance polymers, continued
  ("pmi-foam", "Evonik", "ROHACELL", "ROHACELL 71 IG-F", "Closed-cell rigid PMI foam core, nominal density 75 kg/m³",
   src("Evonik", "ROHACELL IG-F – technical data sheet", "https://media.easycomposites.eu/datasheets/Rohacell-IG-F-TDS.pdf", HOSTED.format("Easy Composites")),
   "Technical data sheet, column 71 IG-F", [
    ("rho", 0.075, "ISO 845, printed as 75 ± 15 kg/m³"), ("tb", 2.8, f"ISO 527-2; {TS}"), ("e", 92, "ISO 527-2"), ("cte", 3.81, None)]),
  ("pi", "DuPont", "Vespel", "Vespel SP-1", "Unfilled sintered polyimide, machined specimens",
   src("DuPont", "Vespel SP-1 – data sheet", "https://www.curbellplastics.com/wp-content/uploads/2022/11/DuPont-Vespel-SP-1-Data-Sheet.pdf", HOSTED.format("Curbell Plastics")),
   "Data sheet › typical properties, SI units", [
    ("rho", 1.43, "ASTM D792, specific gravity"), ("tb", 86.2, f"ASTM D1708 or E8, 23 °C; {TS}"), ("eb", 7.5, "ASTM D1708 or E8, 23 °C"), ("fs", 110.3, "ASTM D790, 23 °C"), ("fm", 3102, "ASTM D790, 23 °C"),
    ("iz", 42.7, "ASTM D256, 23 °C"), ("tc", 0.35, "40 °C"), ("ha", 360, "ASTM D648, 2 MPa, printed as '~360'"), ("ds", 22, "ASTM D149, 2 mm, printed in MV/m"),
    ("vr", (1e16, 1e17), "ASTM D257, 23 °C, printed in Ω·m"), ("wa", 0.24, "ASTM D570, 24 h")]),
  ("pbo", "Toyobo", "Zylon", "Zylon AS", "PBO fibre, standard (as-spun) type",
   src("Avient (Fiber-Line)", "Zylon PBO – data sheet", "https://automotive.polyone.com/sites/default/files/2021-06/fl.us-.datasheet-zylonr-pbo.pdf", "Data sheet of a fibre converter; informational values. Tenacity and modulus are printed in g/d only and are not stored."),
   "Data sheet, column Standard (AS)", [("rho", 1.54, "fibre, specific gravity"), ("eb", 3.5, "fibre")]),
  ("ppta", "DuPont", "Kevlar", "Kevlar 29", "Para-aramid yarn",
   src("DuPont", "Kevlar aramid fiber technical guide", "https://www.r-g.de/wiki/images/e/ec/Td_en_Kevlar_guide.pdf", HOSTED.format("R&G Faserverbundwerkstoffe")),
   "Technical guide › Table II-1, conditioned yarn", [
    ("rho", 1.44, "fibre"), ("tb", 2920, "yarn, breaking tenacity, straight test"), ("e", 70500, "yarn, straight test"), ("eb", 3.6, "yarn"), ("tc", 0.04, "yarn")]),
  ("ectfe", "Syensqo (Solvay)", "Halar", "Halar ECTFE", "ECTFE resin, values given for the family (grades 300 and 500)",
   src("Solvay", "Halar ECTFE Design and Processing Guide", "https://www.lesker.com/polymer-coatings/pdf/Halar_ECTFE_Design_and_Processing_Guide_EN_v2.8.pdf", HOSTED.format("Kurt J. Lesker")),
   "Design guide › tables of mechanical, thermal and electrical properties", [
    ("ty", (30, 32), "ASTM D638"), ("tb", (40, 57), "ASTM D638"), ("eb", (250, 300), "ASTM D638"), ("e", (1400, 2100), "ASTM D638"), ("fs", (45, 55), "ASTM D790"), ("fm", (1600, 1800), "ASTM D790"), ("sd", (70, 75), "ASTM D2240"),
    ("rock", "R 90", "ASTM D785"), ("tm", 242, "ASTM D3418, DSC"), ("hb", 90, "ASTM D648, 0.46 MPa"), ("ha", 65, "ASTM D648, 1.82 MPa"), ("cut", 150, "upper end of continuous service range, non-load-bearing"), ("tc", 0.20, None),
    ("vr", MIN(1e15), "ASTM D257, printed as '>10¹⁵'"), ("ds", (30, 35), "ASTM D149, 1 mm"), ("ul", "V-0", "UL 94, 0.18 mm")]),
  ("efep", "Daikin", "Neoflon", "Neoflon EFEP RP-4020", "Low-melting adhesive fluoropolymer",
   src("Daikin", "Neoflon EFEP RP-4020 – technical data sheet", "https://www.daikinchem.de/wp-content/uploads/2025/03/Technical-Data-Sheet-Neoflon-EFEP-RP-4020.pdf", TDS),
   "Technical data sheet › typical properties", [
    ("mfr", (25, 50), "ASTM D1238, load and temperature not stated"), ("tm", 160, "DSC"), ("tb", 45, f"ASTM D638; {TS}"), ("eb", 500, "ASTM D638, printed as 'elongation'"), ("rho", 1.74, "ASTM D792, specific gravity")]),
  ("pvf", "DuPont", "Tedlar", "Tedlar PVF film", "PVF film, range over the film types",
   src("DuPont", "Tedlar PVF films – general properties", "https://polymerfilms.com/wp-content/uploads/2023/07/DuPont_Tedlar-General-Properties.pdf", HOSTED.format("PolymerFilms")),
   "General properties › typical properties", [
    ("rho", (1.37, 1.72), "ASTM D1505, film, range includes pigmented types"), ("tb", (55, 90), "ASTM D882, film, ultimate tensile strength"), ("e", (2075, 2655), "ASTM D882, " + FILM), ("eb", (90, 250), "ASTM D882, film"),
    ("cut", 107, "upper end of continuous use range, circulating air oven"), ("cte", (6.7, 9.7), "ASTM D696, 50–70 °C, " + FILM)]),
  ("parylene", "Specialty Coating Systems", "SCS Parylene", "SCS Parylene C", "Vapour-deposited poly(chloro-p-xylylene) coating",
   src("Specialty Coating Systems", "SCS Parylene Properties", "https://www.physics.rutgers.edu/%7Epodzorov/parylene properties.pdf", HOSTED.format("Rutgers University")),
   "Tables of typical properties, column Parylene C", [
    ("rho", 1.289, "ASTM D1505"), ("tm", 290, "DSC"), ("cut", 80, "continuous service temperature"), ("cte", 3.5, "TMA, 25 °C, printed in ppm"), ("rock", "R 80", "ASTM D785"), ("vr", 8.8e16, "ASTM D257, 23 °C, 50 % RH")]),
  # ---------------------------------------------------------------- engineering plastics, continued
  ("sps", "Idemitsu Kosan", "XAREC", "XAREC S105", "Unfilled syndiotactic polystyrene",
   src("Idemitsu Kosan", "XAREC S105 – property table", "https://en.plabase.com/plastic/items/6411fa4b276f2df6d792e436", PLABASE),
   "PlaBase item page", [
    ("rho", 1.02, ISO1183), ("wa", 0.01, "ISO 62, 24 h, 50 % RH"), ("ha", 95, "ISO 75 A"), ("hb", 105, "ISO 75 B"), ("cte", 8.6, "TMA, -30…30 °C, flow"), ("tb", 35, ISO527), ("eb", 12, ISO527), ("e", 2300, ISO527), ("fs", 65, ISO178), ("fm", 2300, ISO178),
    ("ch", 18, "ISO 179, notched, 23 °C"), ("izk", 20, "ISO 180, notched, 23 °C"), ("ds", 65, "ASTM D149")]),
  ("pa9t", "Kuraray", "Genestar", "Genestar N1000A", "Unreinforced PA9T, dry",
   src("Kuraray", "Genestar N1000A (dry) – property table", "https://en.plabase.com/plastic/items/5837ea28d88a67099fd3d0e7", PLABASE),
   "PlaBase item page, dry state", [
    ("rho", 1.14, "dry"), ("wa", 0.25, "ISO 62, 23 °C, 24 h immersion"), ("ha", 125, "ISO 75Af, 1.82 MPa"), ("tm", 300, "ISO 11357-3"), ("tb", 85, f"ISO 527, dry; {TS}"), ("fs", 115, "ISO 178, dry"), ("fm", 2500, "ISO 178, dry"), ("ch", 5, "ISO 179/1eA, dry")]),
  ("pen", "Teijin", "Teonex", "Teonex TN8065S", "PEN homopolymer resin",
   src("Teijin", "Teonex TN8065S – property table", "https://en.plabase.com/plastic/items/5bf4b186bfe33314ea415b89", PLABASE),
   "PlaBase item page", [
    ("rho", 1.33, ISO1183), ("ha", 92, "ISO 75-1/-2, 1.80 MPa"), ("hb", 107, "ISO 75-1/-2, 0.45 MPa"), ("ty", 80, "ISO 527-1/-2, 50 mm/min"), ("tb", 40, "ISO 527-1/-2, 50 mm/min"), ("eb", 50, "ISO 527-1/-2, 50 mm/min"), ("e", 2200, "ISO 527-1/-2, 1 mm/min"),
    ("fs", 98, ISO178), ("fm", 2200, ISO178), ("ch", 2.8, "ISO 179, notched"), ("rock", "M 107", "ASTM D785")]),
  ("pbn", "Teijin", "PBN Resin", "TQB-OT", "PBN resin",
   src("Teijin", "PBN resin TQB-OT – property table", "https://plabase.com/details/5bf4b185bfe33314ea415b18", PLABASE),
   "PlaBase item page", [
    ("rho", 1.31, "ASTM D792"), ("wa", 0.06, "ASTM D570, 23 °C, 24 h"), ("ha", 77, "ASTM D648, 1.82 MPa"), ("tm", 243, "DSC"), ("tg", 78, "DSC"), ("fm", 1920, "ASTM D790"), ("iz", 34, "ASTM D256, 1/8 in"), ("rock", "M 102", "ASTM D785"),
    ("vr", MIN(1e16), "ASTM D257, 1 kV, printed as '>10¹⁶'"), ("ds", 42, "ASTM D149"), ("ul", "HB", "UL 94")]),
  ("cop", "Zeon", "ZEONEX", "ZEONEX 480R", "Cyclo-olefin polymer for optical parts",
   src("Zeon", "ZEONEX 480R – property table", "https://en.plabase.com/plastic/items/5a8d302f18ef622bd948b07c", PLABASE),
   "PlaBase item page", [
    ("rho", 1.01, "ASTM D792"), ("ha", 123, "ASTM D648, 1.80 MPa, not annealed"), ("cte", 7, "ASTM E831"), ("e", 2200, ISO527), ("fs", 94, ISO178), ("fm", 2100, ISO178), ("iz", 24, "ASTM D256, 3.2 mm"), ("tb", 59, f"ISO 527; {TS}"),
    ("ds", 40, "ASTM D149, 1 mm, short time"), ("mfr", 21, "280 °C / 21.18 N, ISO 1133")]),
  ("ptt", "DuPont", "Sorona", "Sorona 3301 NC010", "Unreinforced PTT, partly bio-based",
   src("DuPont", "Sorona 3301 NC010 – data sheet", "https://sushengpolymer.com/media/pdf/HwbmSY_Sorona-3301-NC010.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.32, ISO1183), ("e", 2400, "ISO 527-2"), ("ty", 60, "ISO 527-2"), ("eb", 15, "ISO 527-2, nominal strain"), ("fm", 2400, ISO178), ("ch", 4, "ISO 179/1eA, 23 °C"), ("izk", 4.5, "ISO 180/1A, 23 °C"), ("hb", 125, "ISO 75-2/B, unannealed"),
    ("ha", 60, "ISO 75-2/A, unannealed"), ("ul", "HB", "IEC 60695-11-10, 0.75 mm")]),
  ("sma", "Polyscope", "XIRAN", "XIRAN SZ26080", "Styrene maleic anhydride copolymer, 26 % maleic anhydride, 80,000 g/mol",
   src("Polyscope", "XIRAN SZ26080 – data sheet", "https://sushengpolymer.com/media/pdf/A6pg4Z_XIRAN-SZ26080.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [("rho", 1.16, ISO1183), ("tg", 160, "ISO 3146"), ("vic", 125, "ISO 306")]),
  ("pmma-hi", "Röhm", "PLEXIGLAS", "PLEXIGLAS Resist zk6BR", "Impact-modified PMMA moulding compound",
   src("Röhm", "PLEXIGLAS Resist zk6BR – data sheet", "https://www.okw.com/en/media/bc644830-0fdb-11e3-959e-0050568225d7", HOSTED.format("OKW")),
   "Data sheet", [
    ("rho", 1.16, ISO1183), ("e", 1800, ISO527), ("ty", 45, ISO527), ("eb", MIN(50), "ISO 527, nominal strain, printed as '>50'"), ("tg", 109, "ISO 11357-1/-2, 10 °C/min"), ("ha", 88, "ISO 75-1/-2, 1.80 MPa"), ("hb", 93, "ISO 75-1/-2, 0.45 MPa"),
    ("vic", 95, "ISO 306, method B"), ("cte", 11, "ISO 11359-1/-2, parallel"), ("ul", "HB", "IEC 60695-11-10, 1.6 mm"), ("vr", MIN(1e15), "IEC 62631-3-1, printed as '>1E13' in Ω·m"), ("wsat", 1.9, "similar to ISO 62")]),
  ("abs-pa", "INEOS Styrolution", "Terblend N", "Terblend N NM-19", "ABS/PA blend for injection moulding",
   src("INEOS Styrolution", "Terblend N NM-19 – data sheet", "https://sushengpolymer.com/media/pdf/GOPtaZ_Terblend-N-NM-19.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.07, ISO1183), ("rock", "R 103", "ISO 2039-2"), ("e", 2000, "ISO 527-2"), ("ty", 43, "ISO 527-2, 23 °C"), ("fm", 1800, ISO178), ("fs", 62, ISO178), ("ch", 65, "ISO 179, notched, 23 °C"), ("hb", 85, "ISO 75-2/B, annealed"),
    ("ha", 65, "ISO 75-2/A, annealed"), ("vic", 102, "ISO 306/B50"), ("cte", 10, "ISO 11359-2, flow"), ("vr", MIN(1e15), "IEC 60093, printed as '>1.0E+15'")]),
  ("tpi", "Mitsui Chemicals", "AURUM", "AURUM PL450C", "Unfilled thermoplastic polyimide",
   src("Mitsui Chemicals", "AURUM PL450C – data sheet", "https://sushengpolymer.com/media/pdf/XvsY1O_AURUMPL450C.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.33, "ASTM D792"), ("tb", 92, f"ASTM D638; {TS}"), ("eb", 90, "ASTM D638"), ("fm", 2900, "ASTM D790"), ("fs", 137, "ASTM D790"), ("ha", 230, "ASTM D648, unannealed"), ("cte", 5.5, "ASTM D696, flow")]),
  ("pvdf-hfp", "Arkema", "Kynar Flex", "Kynar Flex 2801-00", "Flexible PVDF copolymer of the Kynar Flex (VDF/HFP) series",
   src("Arkema", "Kynar Flex 2801-00 – technical data sheet", "https://hpp.arkema.com/assets/arkema/TDS_KYNAR FLEX® 2801-00 POWDER_en_WW.pdf", TDS),
   "Technical data sheet", [
    ("mfr", (3, 8), "230 °C / 5 kg, ASTM D1238"), ("ty", (20, 34.5), "ASTM D638, 23 °C"), ("tb", (17.2, 34.5), "ASTM D638, 23 °C"), ("e", 700, "ASTM D638, 23 °C"), ("eb", MIN(50), "ISO 527-1/-2, nominal strain, printed as '>50'"),
    ("fm", (483, 758), "ASTM D790, 23 °C"), ("sd", (60, 70), "ASTM D2240"), ("tg", -40, "ISO 11357-1/-2"), ("tm", 143, "ISO 11357-1/-3"), ("vic", 79, "ISO 306, 50 N"), ("hb", (60, 75), "ASTM D648"), ("cte", (12.6, 18.5), "ASTM D696"), ("tc", (0.144, 0.18), "ASTM D433"), ("rho", (1.77, 1.80), "ISO 1183-1, 23 °C"), ("ul", "V-0", "IEC 60695-11-10, 1.5 mm"), ("wsat", 0.03, "ISO 62, immersion at 23 °C")]),
  ("pef", "Avantium", "PEF", "Avantium PEF", "Polyethylene furanoate",
   src("Avantium", "PEF – product page", "https://www.knowde.com/stores/avantium/products/avantium-pef", HOSTED.format("Knowde")),
   "Product page", [("tg", 86, None), ("tm", 235, None)]),
  # ---------------------------------------------------------------- rubbers and blends, continued
  ("eco", "Polymax", "O-ring compound", "Polymax ECO70 (epichlorohydrin, black)", "Cured ECO O-ring compound, 70 Shore A",
   src("Polymax", "ECO70 Epichlorohydrin ECO Black 70 ShA – data sheet", "https://m2dev.polymax.co.uk/media/documents/Datasheet/oring/ECO70-Epichlorohydrin_ECO_Black_70_ShA.pdf", TDS),
   "Data sheet", [("sa", 70, "ASTM D2240"), ("tb", 9, f"ASTM D412; {TS}"), ("eb", 216, "ASTM D412"), ("rho", 1.437, "ASTM D297")]),
  ("ciir", "Polymax", "ZIGMA", "Polymax ZIGMA butyl sheet (CIIR)", "Cured chlorobutyl rubber sheet, 60 Shore A",
   src("Polymax", "ZIGMA butyl rubber sheeting – product page", "https://polymax.co.uk/butyl-rubber-sheeting-polymax-zigma", TDS),
   "Product page", [("sa", 60, None), ("rho", 1.40, None), ("tb", 5, TS), ("eb", 350, None)]),
  ("csm", "Polymax", "CSM sheet", "Polymax Hypalon (CSM) sheet", "Cured CSM rubber sheet, 65 Shore A",
   src("Polymax", "Hypalon (CSM) sheeting – product page", "https://polymax.co.uk/hypalon-sheeting", TDS),
   "Product page", [("sa", 65, None), ("rho", 1.40, None), ("tb", 10, TS), ("eb", 350, None)]),
  ("br", "ARLANXEO", "Buna CB", "Buna CB 24", "Raw high-cis polybutadiene rubber (neodymium catalyst)",
   src("ARLANXEO", "Buna CB 24 – product page", "https://www.arlanxeo.com/en/BR/Buna%C2%AE/p/buna-cb-24", TDS),
   "Product page, raw rubber", [("rho", 0.91, "ASTM D297, raw rubber")]),
  ("pc-asa", "INEOS Styrolution", "Luran S", "Luran S KR2867CWU", "ASA+PC blend",
   src("INEOS Styrolution", "Luran S KR2867CWU – property table", "https://www.sushengpolymer.com/plasmain/Oakg6E_Luran-S-KR2867CWU/", HOSTED.format("Susheng Polymer")),
   "Property table", [
    ("rho", 1.19, ISO1183), ("wsat", 0.40, "ISO 62, 23 °C"), ("e", 2600, "ISO 527-2"), ("ty", 61, "ISO 527-2, 23 °C"), ("fs", 90, ISO178), ("ch", 40, "ISO 179, notched, 23 °C"), ("izk", 15, "ISO 180/A, notched, 23 °C"),
    ("hb", 100, "ISO 75-2/B, annealed"), ("ha", 96, "ISO 75-2/A, annealed"), ("vic", 105, "ISO 306/B50"), ("cte", (6.5, 8.5), "ISO 11359-2, flow"), ("tc", 0.19, "DIN 52612"), ("vr", 1e15, "IEC 60093")]),
  # ---------------------------------------------------------------- bio-based, cellulosics and polyolefins, continued
  ("phb", "Biomer", "Biomer", "Biomer P209", "PHB-based injection moulding and extrusion grade",
   src("Biomer", "Biomer P209 – data sheet", "https://sushengpolymer.com/media/pdf/rw34pG_Biomer-P209.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", 1.20, None), ("mfr", 10, "180 °C / 2.16 kg"), ("sd", 57, None), ("ty", (15, 20), "50 mm/min"), ("eb", (8, 15), "50 mm/min"), ("ch", 4.7, "ISO 179/1eA, 23 °C"), ("ha", 50, "ISO 75-2/A, unannealed"), ("vic", 54, "ISO 306/B50")]),
  ("phbv", "Goodfellow", "PHB92/PHV8", "PHB92/PHV8", "PHBV copolymer with 8 % valerate, supplier summary values",
   src("Goodfellow (AZoM)", "Polyhydroxybutyrate / polyhydroxyvalerate 8 % – supplier data", "https://www.azom.com/article.aspx?ArticleID=1954", "Supplier table without test standards; indicative values."),
   "Supplier table", [("rho", 1.25, None), ("tb", 28, TS), ("e", 900, None), ("eb", 15, None), ("iz", 100, "notch not stated"), ("tc", 0.15, "23 °C"), ("vr", 1e16, None)]),
  ("cap", "Eastman", "Tenite", "Tenite Propionate 360-12", "Cellulose acetate propionate with 12 % plasticizer",
   src("Eastman", "Tenite cellulosic plastics – brochure PPC-100", "https://www.eastman.com/content/dam/eastman/corporate/en/literature/p/ppc100.pdf", TDS),
   "Table 2, SI units", [
    ("ty", 31.7, "ASTM D638, 50 mm/min"), ("eb", 45, "ASTM D638"), ("fm", 1400, "ASTM D790"), ("iz", 416, "ASTM D256, 23 °C"), ("ha", 75, "ASTM D648, 1.82 MPa"), ("hb", 83, "ASTM D648, 0.455 MPa"), ("cte", (11, 17), "ASTM D696"), ("ds", 15.9, "ASTM D149")]),
  ("ppc", "Empower Materials", "QPAC", "QPAC 40", "Polypropylene carbonate",
   src("Empower Materials", "QPAC 40 – product page", "https://knowde.com/stores/empower-materials/products/qpac-40-poly-propylene-carbonate", HOSTED.format("Knowde")),
   "Product page", [("tg", (15, 40), None)]),
  ("emaa", "Dow (DuPont)", "Nucrel", "Nucrel 0910", "Ethylene methacrylic acid copolymer",
   src("DuPont", "Nucrel 0910 – data sheet", "https://www.sushengpolymer.com/media/pdf/83VhDl_Nucrel-0910.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [("rho", 0.930, "ASTM D792 / ISO 1183"), ("mfr", 10, "190 °C / 2.16 kg, ASTM D1238"), ("vic", 81, "ASTM D1525 / ISO 306"), ("tm", 100, "DSC, ISO 3146")]),
  ("mlldpe", "ExxonMobil", "Exceed", "Exceed m 4518.PA", "Metallocene ethylene copolymer for cast film",
   src("ExxonMobil", "Exceed m 4518.PA – data sheet", "https://www.exxonmobilchemical.com/en/chemicals/webapi/dps/v1/datasheets/150000100611/0/en", TDS),
   "Data sheet, film values in machine direction", [
    ("rho", 0.918, "ASTM D792"), ("mfr", 4.5, "190 °C / 2.16 kg, ASTM D1238"), ("tm", 114, "ExxonMobil method"), ("ty", 8.3, f"ASTM D882, {FILM}"), ("tb", 70, f"ASTM D882, {FILM}"), ("eb", 500, f"ASTM D882, {FILM}")]),
  ("sbc", "INEOS Styrolution", "K-Resin", "K-Resin KR03", "Clear styrene butadiene copolymer",
   src("INEOS Styrolution", "K-Resin KR03 – product page", "https://ineos-styrolution.com/Product/K-Resin_K-Resin-KR03_SKU400900481370.html", TDS),
   "Product page; stress values are printed in psi only and are not stored", [
    ("mfr", 7.5, "200 °C / 5 kg, ASTM D1238"), ("eb", 230, "ASTM D638, 23 °C"), ("sd", 63, "ASTM D2240"), ("vic", 85, "ASTM D1525, B/1 (120 °C/h, 10 N), printed as 185 °F"), ("ha", 62.2, "ASTM D648, 264 psi, annealed, printed as 144 °F"), ("rho", 1.01, "ASTM D792")]),
  ("ec", "IFF (Dow)", "ETHOCEL", "ETHOCEL Standard", "Ethylcellulose, standard ethoxyl grades",
   src("Dow", "ETHOCEL ethylcellulose polymers – technical handbook", "https://cms-ic.chempoint.com/getattachment/f97bb828-6b3e-452a-a9d2-09384428835a/attachment.aspx", HOSTED.format("ChemPoint")),
   "Technical handbook › Table 1", [("rho", (1.12, 1.15), "specific gravity"), ("tg", (129, 133), None), ("tm", (165, 173), None), ("vr", (1e12, 1e14), None)]),
  ("pp-rct", "Borealis", "RA7050", "Borealis RA7050-LG", "PP-RCT random copolymer for hot and cold water pipe",
   src("Borealis", "RA7050-LG – product data sheet", "https://www.borealisgroup.com/storage/Datasheets/ra7050/lg/RA7050-LG-PDS-REG_WORLD-EN-V1-PDS-WORLD-50313-10050530.pdf", TDS),
   "Product data sheet", [("mfr", 0.25, "230 °C / 2.16 kg, ISO 1133"), ("e", 850, "ISO 527-2"), ("ty", 25, "ISO 527-2"), ("ch", 40, "ISO 179-1, notched, 23 °C")]),
  ("polyurea", "ITW Performance Polymers", "Polyurea 2000", "Polyurea 2000", "Two-component spray-applied polyurea lining",
   src("ITW Performance Polymers", "Polyurea 2000 – technical data sheet", "https://itwperformancepolymers.com/wp-content/uploads/umb/1411/tds-polyurea-2000.pdf", TDS),
   "Technical data sheet", [("tb", (20, 25), f"BS 6903 Part A2; {TS}"), ("eb", (350, 400), "BS 6903 Part A2"), ("sa", (90, 95), "BS 6903 Part A57")]),
  ("pib", "BASF", "Oppanol", "Oppanol (PIB)", "Polyisobutene, values given for the product family",
   src("BASF", "Oppanol – brochure", "https://www.basf.com/global/segments/performance-chemicals/fuel-and-lubricant-solutions/Oppanol/oppanol/Oppanol_Brochure.pdf", TDS),
   "Brochure › physical data", [("tg", -64, None), ("tc", 0.19, None), ("vr", 1e16, "IEC 60093")]),
  ("seps", "Kuraray", "SEPTON", "SEPTON 2063", "SEPS block copolymer, 13 % styrene",
   src("Kuraray", "SEPTON and HYBRAR technical information", "https://kuraray.com/uploads/5d40f79974d6b/Septon_and_Hybrar_Technical_Information.pdf", TDS),
   "Grade table", [("mfr", 7, "230 °C / 2.16 kg"), ("sa", 36, None)]),
  ("pmia", "Teijin", "Teijinconex", "Teijinconex", "Meta-aramid fibre",
   src("Teijin Aramid", "Teijinconex – brochure", "https://teijinaramid.com/en/media/2951", TDS),
   "Brochure; tenacity is printed in cN/dtex only and is not stored", [("rho", 1.38, "fibre"), ("eb", (28, 45), "fibre")]),
  ("pct", "Celanese (Eastman)", "Thermx", "Thermx PCT CG023", "20 % glass fibre reinforced PCT",
   src("Celanese (Eastman)", "Thermx PCT – property guide", "https://s3.amazonaws.com/static.entecpolymers.com/v3/uploads/Thermx-PCT-Property-Guide_190430_170505.pdf", HOSTED.format("Entec Polymers")),
   "Property guide, metric units, column CG023", [
    ("tb", 100, "ASTM D638"), ("eb", 2.7, "ASTM D638"), ("fm", 5900, "ASTM D790"), ("fs", 155, "ASTM D790"), ("iz", 60, "ASTM D256, 23 °C"), ("ha", 256, "ASTM D648, 1.8 MPa"), ("rho", 1.39, "ASTM D792"), ("ds", 19.7, "ASTM D149, 3.2 mm, short time"), ("ul", "HB", "UL 94, 1.5 mm")]),
  ("pa6i", "DuPont", "Selar PA", "Selar PA 3426", "Amorphous 6I/6T polyamide barrier resin",
   src("DuPont", "Selar PA 3426 – data sheet", "https://sushengpolymer.com/media/pdf/eumlkC_Selar-PA-3426.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [("rho", 1.19, "ASTM D792 / ISO 1183"), ("tg", 125, DSC)]),
  # ---------------------------------------------------------------- fluoropolymers, polyketones and thermosets, continued
  ("mfa", "Syensqo (Solvay)", "Hyflon MFA", "Hyflon MFA F1540", "Melt-processable perfluoropolymer (TFE/PMVE)",
   src("Solvay", "Hyflon MFA F1540 – data sheet", "https://sushengpolymer.com/media/pdf/bboEAH_Hyflon-MFA-F1540.pdf", HOSTED.format("Susheng Polymer")),
   "Data sheet", [
    ("rho", (2.10, 2.15), "ASTM D792"), ("mfr", (8, 18), "372 °C / 5.0 kg, ASTM D1238"), ("sd", (55, 60), "ASTM D2240"), ("e", (400, 500), "ASTM D3307, 23 °C"), ("tb", MIN(25), "ASTM D3307, 23 °C, printed as '>25.0'"), ("eb", MIN(300), "ASTM D3307, 23 °C, printed as '>300'"),
    ("tm", (265, 275), "ASTM D3307"), ("cte", (12, 20), "ASTM D696, flow"), ("tc", 0.20, "ASTM C177, 40 °C"), ("vr", MIN(1e17), "ASTM D257, printed as '>1.0E+17'"), ("ds", (35, 40), "ASTM D149, 1 mm"), ("ul", "V-0", "UL 94, thickness not stated")]),
  ("pekekk", "Victrex", "VICTREX ST", "VICTREX ST G45", "Unreinforced PEKEKK, standard flow",
   src("Victrex", "VICTREX ST G45 – data sheet", "https://victrex.com/downloads/datasheets/victrex-st-g45", TDS),
   "Data sheet", [
    ("rho", 1.30, "ISO 1183, crystalline"), ("wsat", 0.95, "ISO 62, 100 °C"), ("e", 4200, "ISO 527-1, 23 °C"), ("ty", 115, "ISO 527-2, 23 °C"), ("eb", 11, "ISO 527-2, 23 °C"), ("fm", 4000, "ISO 178, 23 °C"), ("fs", 190, "ISO 178, 23 °C, at yield"),
    ("ch", 4.0, "ISO 179/1eA, 23 °C"), ("izk", 4.5, "ISO 180/A, 23 °C"), ("sd", 84.5, ISO868), ("ha", 172, "ISO 75-2/Af, unannealed"), ("tg", 162, "ISO 11357-2, onset"), ("tm", 387, "ISO 11357-3"), ("cte", 4.5, "ISO 11359-2, flow, below 162 °C, printed in ppm/K"),
    ("tc", 0.29, "ISO 22007-4, 23 °C, average"), ("vr", 1e16, "IEC 60093, 23 °C"), ("ds", 23, "IEC 60243-1, 2 mm")]),
  ("pa-mxd6", "Mitsubishi Gas Chemical", "MX-Nylon", "Nylon-MXD6", "Unreinforced MXD6 polyamide, injection-moulded specimens",
   src("Mitsubishi Gas Chemical", "Nylon-MXD6 – basic properties", "https://www.mgc.co.jp/eng/products/ac/nmxd6/nature.html", TDS),
   "Table 1", [
    ("rho", 1.22, "ASTM D792"), ("wsat", 5.8, "ASTM D570, water immersion, 20 °C"), ("tg", 85, DSC), ("tm", 237, DSC), ("cte", 5.1, "ASTM D696"), ("tb", 99, f"ASTM D638; {TS}"), ("eb", 2.3, "ASTM D638"), ("e", 4700, "ASTM D638"),
    ("fs", 160, "ASTM D790"), ("fm", 4400, "ASTM D790"), ("iz", 20, "ASTM D256, notched"), ("rock", "M 108", "ASTM D785")]),
  ("dap", "Raschig", "DAP", "Raschig DAP 5562", "Glass fibre reinforced diallyl phthalate moulding compound",
   src("Raschig", "DAP 5562 – technical data sheet", "https://www.raschig.de/downloads/buk/tdb/TDB%20-%20DAP%205562.pdf", TDS),
   "Technical data sheet", [
    ("rho", (1.80, 2.00), ISO1183), ("wa", (0, 0.20), "ISO 62, 24 h, 23 °C, printed as '≤0.20'"), ("tb", (80, 90), f"ISO 527; {TS}"), ("e", (10000, 14000), ISO527), ("fs", (120, 160), ISO178), ("fm", (11000, 14000), ISO178), ("ch", (3.5, 4.5), "ISO 179/1eA"),
    ("tc", (0.75, 0.90), "ASTM E1461"), ("vr", (1e14, 1e15), "IEC 60093"), ("ds", (15, 20), "IEC 60243-1"), ("ul", "V-0", "UL 94, 0.7 mm")]),
  ("mpf", "Raschig", "Melopas", "Melopas MP 183", "Phenol-modified melamine formaldehyde moulding compound, cellulose filled",
   src("Raschig", "Melopas MP 183 – technical data sheet", "https://www.raschig.de/downloads/buk/tdb/TDB%20-%20Melopas%20MP%20183.pdf", TDS),
   "Technical data sheet, injection-moulded specimens", [
    ("rho", (1.60, 1.70), ISO1183), ("tb", (50, 80), f"ISO 527; {TS}"), ("e", (5000, 8000), ISO527), ("fs", (90, 120), ISO178), ("fm", (8000, 9000), ISO178), ("ch", (1.3, 2.0), "ISO 179/1eA"), ("ha", (155, 180), "ISO 75, method A"),
    ("cte", (1.5, 3.5), "ISO 11359-2, parallel, 50–100 °C"), ("tc", (0.4, 0.5), "ASTM E1461"), ("vr", (1e11, 1e12), "IEC 60093"), ("ds", (20, 25), "IEC 60243-1"), ("ul", "V-0", "UL 94, 1.5 mm")]),
  ("cyanate-ester", "Toray", "RS-3", "RS-3", "Cyanate ester prepreg resin, neat resin values",
   src("Toray Advanced Composites", "RS-3 cyanate ester – product data sheet", "https://www.toraytac.com/media/fb396e4c-a85e-45f2-a189-533bb17039f0/5lSvRA/TAC/Documents/Data_sheets/Thermoset/UD%20tapes%20and%20prepregs/RS-3_Cyanate-Ester_PDS.pdf", TDS),
   "Product data sheet › neat resin properties", [
    ("rho", 1.19, None), ("tg", 254, "DMA, dry, post-cured at 232 °C"), ("cte", 4.3, "printed in ppm/°C"), ("wsat", 0.69, "equilibrium"), ("tb", 80, TS), ("e", 3000, None), ("fs", 126.9, None), ("fm", 3300, None)]),
  ("plga", "Evonik", "RESOMER", "RESOMER RG 502 H", "PLGA 50:50, amorphous",
   src("Sigma-Aldrich", "RESOMER biodegradable polymers – product table", "https://www.sigmaaldrich.com/US/en/technical-documents/technical-article/materials-science-and-engineering/drug-delivery/resomer", "Supplier table of Evonik RESOMER grades."),
   "Product table", [("tg", (42, 46), None)]),
  ("pdo", "Evonik", "RESOMER", "RESOMER X", "Polydioxanone",
   src("Sigma-Aldrich", "RESOMER biodegradable polymers – product table", "https://www.sigmaaldrich.com/US/en/technical-documents/technical-article/materials-science-and-engineering/drug-delivery/resomer", "Supplier table of Evonik RESOMER grades."),
   "Product table", [("tg", (-10, -5), None), ("tm", (110, 115), None)]),
  ("pdcpd", "Metton America", "METTON LMR", "METTON LMR M1540", "Reaction injection moulded polydicyclopentadiene",
   src("Metton America", "METTON LMR M1540 – product page", "https://knowde.com/stores/metton-america/products/metton-lmr-m1540-polymers", HOSTED.format("Knowde")),
   "Product page › mechanical properties", [
    ("rho", (1.026, 1.034), "ASTM D792"), ("ty", (41.7, 46.9), "ASTM D638"), ("e", (1627, 1931), "ASTM D638"), ("fs", (62.7, 72.1), "ASTM D790, at 5 % strain"), ("fm", (1765, 1985), "ASTM D790"), ("iz", (266.4, 443.6), "ASTM D256, 23 °C, aged samples"), ("rock", "R 112–116", "ASTM D785"),
    ("ha", (108, 118), "ASTM D648, 264 psi"), ("cte", (8.546, 9.014), "ASTM E831, 0–50 °C, printed in 10⁻⁶/°C"), ("wa", 0.12, "ASTM D570, 24 h, freshly moulded"), ("ul", "HB", "UL 94, thickness not stated")]),
  ("cf-peek", "Victrex", "VICTREX PEEK", "VICTREX PEEK 450CA30", "30 % carbon fibre reinforced PEEK",
   src("Victrex", "VICTREX PEEK 450CA30 – technical data sheet", "https://drakeplastics.com/wp-content/uploads/2016/01/Victrex_TDS_450CA30.pdf", HOSTED.format("Drake Plastics")),
   "Technical data sheet", [
    ("tb", 265, "ISO 527, 23 °C"), ("eb", 1.7, "ISO 527, 23 °C"), ("e", 28000, "ISO 527, 23 °C"), ("fs", 380, "ISO 178, 23 °C"), ("fm", 24000, "ISO 178, 23 °C"), ("ch", 7.0, "ISO 179/1eA, 23 °C"), ("izk", 10.5, "ISO 180/A, 23 °C"), ("tm", 343, "ISO 11357"), ("tg", 143, "ISO 11357, onset"),
    ("cte", 0.5, "ISO 11359, along flow, below Tg, printed in ppm/K"), ("ha", 336, "ISO 75-f"), ("tc", 0.95, "ISO 22007-4, 23 °C, average"), ("rho", 1.40, "ISO 1183, crystalline"), ("sd", 87.5, ISO868), ("wsat", 0.3, "ISO 62-1, 23 °C"), ("vr", 1e5, "ASTM D4496, 23 °C, 1 V")]),
  ("ptfe-m", "3M (Dyneon)", "TFM", "Dyneon TFM 1600", "Modified PTFE suspension polymer, sintered mouldings",
   src("3M (Dyneon)", "TFM 1600 – data sheet", "https://www.professionalplastics.com/professionalplastics/content/TFM-1600-PTFE-Data.pdf", HOSTED.format("Professional Plastics")),
   "Data sheet; tensile strength and modulus are printed in psi only and are not stored", [
    ("eb", 450, "ASTM D4894, 23 °C"), ("rho", 2.16, "ASTM D4894, 23 °C"), ("tm", (317, 337), "ASTM D4894, second melting, printed as 327 ± 10"), ("ul", "V-0", "UL 94, thickness not stated")]),
  ("rpet", "PET Recycling Team", "rPET CL", "rPET CL 80M", "Food-grade recycled PET pellets, clear",
   src("PET Recycling Team", "rPET CL 80M – material data sheet", "https://www.petrecyclingteam.com/sites/petrecyclingteam.at/files/2024-03/mdb_e_rpet_cl_80m_11.11.2023.pdf", TDS),
   "Material data sheet", [("rho", 1.35, "printed as '~1.35'"), ("tm", 250, "printed as 'app. 250'")]),
  ("pctfe", "Fluorotherm", "PCTFE", "Fluorotherm PCTFE", "PCTFE, processor's typical values",
   src("Fluorotherm Polymers", "PCTFE properties – product page", "https://www.fluorotherm.com/properties/pctfe-properties/", TDS),
   "Property table", [
    ("rho", (2.10, 2.17), "ASTM D792"), ("tb", (34, 39), f"ASTM D638; {TS}"), ("eb", (100, 250), "ASTM D638"), ("fs", (66, 71), "73 °F"), ("cte", 7, None), ("tm", (210, 212), None), ("hb", 126, "ASTM D648, 0.455 MPa"), ("vr", 2e17, "ASTM D257, 50 % RH")]),
  ("iir", "Polymax", "O-ring compound", "Polymax I65 (butyl, black)", "Cured butyl rubber O-ring compound",
   src("Polymax", "I65 Butyl IIR Black 65 ShA – data sheet", "https://m2dev.polymax.co.uk/media/documents/Datasheet/oring/I65-Butyl_IIR_Black_65_ShA.pdf", TDS),
   "Data sheet", [("sa", 65, None)]),
  ("tpu-et", "BASF", "Elastollan", "Elastollan 1185 A 10", "Polyether-based thermoplastic polyurethane",
   src("BASF", "Elastollan – product range chart", "https://download.basf.com/p1/8a8082587fd4b608017fd6411cdd6d63/en/Elastollan%3Csup%3E%C2%AE%3Csup%3E_%E2%80%93_Thermoplastic_Polyurethane_Elastomers_%28TPU%29_-_Product_Range_Range_Chart_English.pdf", TDS),
   "Range chart, 11 series", [("sa", 87, "DIN ISO 48-4, 3 s"), ("rho", 1.12, "DIN EN ISO 1183-1-A"), ("tb", 45, f"DIN 53504-S2; {TS}"), ("eb", 600, "DIN 53504-S2")]),
]

# Reinforced grades of a resin that also exists unreinforced (keeps them from standing in for the plain resin)
FILLER = {
  "XENOY X5230": "16 % mineral",
  "VICTREX PEEK 450CA30": "30 % carbon fibre",
  "Thermx PCT CG023": "20 % glass fibre",
  "NORYL PPX630": "30 % glass fibre",
  "Ultradur S 4090 GX": "14 % glass fibre",
}

# Generic literature values from the Sigma-Aldrich table already used in batches 001 and 008: (slug, key, value, row label)
GENERIC = [
  ("pan", "glass_transition_temperature", 125, "Acrylonitrile, syndiotactic"),
  ("pan", "melting_temperature", 319, "Acrylonitrile, syndiotactic"),
  ("paa", "glass_transition_temperature", 105, "Acrylic acid"),
  ("pam", "glass_transition_temperature", 165, "Acrylamide"),
  ("peo", "glass_transition_temperature", -66, "Ethylene oxide"),
  ("peo", "melting_temperature", 66, "Ethylene oxide"),
  ("pctfe", "glass_transition_temperature", 52, "Chlorotrifluoroethylene"),
  ("pctfe", "melting_temperature", 214, "Chlorotrifluoroethylene"),
  ("pcl", "glass_transition_temperature", -60, "ε-Caprolactone"),
  ("pvp", "glass_transition_temperature", 54, "1-Vinyl-2-pyrrolidone"),
  ("pvk", "glass_transition_temperature", 227, "Vinyl carbazole"),
  ("pvk", "melting_temperature", 320, "Vinyl carbazole"),
  ("gutta-percha", "glass_transition_temperature", -66, "trans-Isoprene"),
  ("gutta-percha", "melting_temperature", 65, "trans-Isoprene"),
  ("cn", "glass_transition_temperature", 53, "Cellulose nitrate"),
  ("ir", "glass_transition_temperature", -63, "cis-Isoprene"),
  ("ir", "melting_temperature", 28, "cis-Isoprene"),
]

SKIPPED = """
Left out on purpose:
  * Strengths and moduli printed only in psi: no exact MPa value, not stored.
  * Rows whose two reads differed: Kepstan 24 h water absorption, NORYL GTX964 Vicat, Vespel CTE, Kuredux thermal conductivity,
    Kynar Flex HDT at 1.8 MPa.
  * Alkyd compound density: the unit is misprinted on the sheet.
  * Sigma-Aldrich cis-butadiene Tg: sign error in the table (see batch 008), no value stored.
  * Film-only strengths (Borealis FT5230) and melt volume rates: they are not comparable with the stored properties.
  * Polymers still without any value, because no readable source with an identified grade was found: aem, afrp, benzoxazine, biir,
    bio-pet, bio-pp, bmi, casein-formaldehyde, cellophane, chitosan, cm, cpet, eba, enr, eot, epoxy-novolac, furan, gmt, lignin,
    mbs, nbr-pvc, pa1012, pa10t, pa1212, pa4t, paek, pbt-pet, pc-pmma, pe, pec, peekk, pf-novolac, pir, pmmi, pps-hi, pvmq, sibs,
    silicone-resin, thv, vldpe, wpc, xnbr.
  * Melt and mould temperatures, drying and shrinkage: handled with the processing data, not here.
"""

if __name__ == "__main__":
    print(b8.build("009", "Specialist polymers that still had no values.", "property batch 008 (step15)", GRADES, FILLER, GENERIC, SKIPPED))
