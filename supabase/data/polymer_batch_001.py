"""Polymer identities, batch 001 (2026-12-09): names, abbreviations, class, morphology only.

No property values. Generates:
  - supabase/data/polymer_batch_001.sql (idempotent; aziz runs it in the Supabase SQL Editor)
  - the seed.sql block between the POLYMER BATCH 001 markers
  - packages/content/src/polymer-index-extra.ts (static index for web/mobile search and lists)
Morphology: 'variable' where it depends on grade or copolymer content; 'not_applicable' for cross-linked resins.
"""
from pathlib import Path

C, E, H, T, L, B = 'commodity-plastics', 'engineering-plastics', 'high-performance-polymers', 'thermosets', 'elastomers', 'biopolymers'
TP, TS, EL, TPE = 'thermoplastic', 'thermoset', 'elastomer', 'thermoplastic_elastomer'
AM, SC, VA, NA = 'amorphous', 'semi_crystalline', 'variable', 'not_applicable'

# slug, abbreviation, category, family, class, morphology, English name, Turkish name
POLYMERS = [
    # Polyolefins
    ('mdpe', 'MDPE', C, 'polyolefin', TP, SC, 'Medium-density polyethylene', 'Orta yoğunluklu polietilen'),
    ('uhmwpe', 'UHMWPE', E, 'polyolefin', TP, SC, 'Ultra-high-molecular-weight polyethylene', 'Ultra yüksek molekül ağırlıklı polietilen'),
    ('pe-x', 'PE-X', T, 'polyolefin', TS, SC, 'Cross-linked polyethylene', 'Çapraz bağlı polietilen'),
    ('eva', 'EVA', C, 'olefin copolymer', TP, VA, 'Ethylene-vinyl acetate copolymer', 'Etilen vinil asetat kopolimeri'),
    ('epp', 'EPP', C, 'polyolefin', TP, SC, 'Expanded polypropylene', 'Genleştirilmiş polipropilen'),
    ('pb-1', 'PB-1', C, 'polyolefin', TP, SC, 'Polybutene-1', 'Polibüten-1'),
    ('pmp', 'PMP', E, 'polyolefin', TP, SC, 'Polymethylpentene', 'Polimetilpenten'),
    ('coc', 'COC', E, 'cyclic olefin', TP, AM, 'Cyclic olefin copolymer', 'Siklik olefin kopolimeri'),
    ('cop', 'COP', E, 'cyclic olefin', TP, AM, 'Cyclo-olefin polymer', 'Siklo olefin polimeri'),
    # Vinyls
    ('pvc-u', 'PVC-U', C, 'vinyl', TP, AM, 'Unplasticised polyvinyl chloride', 'Plastifiyansız (sert) PVC'),
    ('pvc-p', 'PVC-P', C, 'vinyl', TP, AM, 'Plasticised polyvinyl chloride', 'Plastifiyanlı (yumuşak) PVC'),
    ('cpvc', 'CPVC', E, 'vinyl', TP, AM, 'Chlorinated polyvinyl chloride', 'Klorlu polivinil klorür'),
    ('pvdc', 'PVDC', C, 'vinyl', TP, SC, 'Polyvinylidene chloride', 'Poliviniliden klorür'),
    ('pvac', 'PVAC', C, 'vinyl', TP, AM, 'Polyvinyl acetate', 'Polivinil asetat'),
    ('pvoh', 'PVOH', C, 'vinyl', TP, SC, 'Polyvinyl alcohol', 'Polivinil alkol'),
    ('evoh', 'EVOH', E, 'vinyl', TP, SC, 'Ethylene vinyl alcohol copolymer', 'Etilen vinil alkol kopolimeri'),
    ('pvb', 'PVB', E, 'vinyl', TP, AM, 'Polyvinyl butyral', 'Polivinil bütiral'),
    # Styrenics
    ('hips', 'HIPS', C, 'styrenic', TP, AM, 'High-impact polystyrene', 'Darbeye dayanıklı polistiren'),
    ('eps', 'EPS', C, 'styrenic', TP, AM, 'Expanded polystyrene', 'Genleştirilmiş polistiren'),
    ('san', 'SAN', E, 'styrenic', TP, AM, 'Styrene acrylonitrile', 'Stiren akrilonitril'),
    ('asa', 'ASA', E, 'styrenic', TP, AM, 'Acrylonitrile styrene acrylate', 'Akrilonitril stiren akrilat'),
    ('mabs', 'MABS', E, 'styrenic', TP, AM, 'Methyl methacrylate acrylonitrile butadiene styrene', 'Metil metakrilat akrilonitril bütadien stiren'),
    ('sps', 'SPS', E, 'styrenic', TP, SC, 'Syndiotactic polystyrene', 'Sindiyotaktik polistiren'),
    # Blends
    ('pc-abs', 'PC/ABS', E, 'polycarbonate blend', TP, AM, 'Polycarbonate/ABS blend', 'Polikarbonat/ABS karışımı'),
    ('pc-pbt', 'PC/PBT', E, 'polycarbonate blend', TP, VA, 'Polycarbonate/PBT blend', 'Polikarbonat/PBT karışımı'),
    ('mppe', 'mPPE', E, 'polyphenylene ether', TP, AM, 'Modified polyphenylene ether (PPE/PS)', 'Modifiye polifenilen eter (PPE/PS)'),
    ('pc-asa', 'PC/ASA', E, 'polycarbonate blend', TP, AM, 'Polycarbonate/ASA blend', 'Polikarbonat/ASA karışımı'),
    # Polyesters
    ('pen', 'PEN', E, 'polyester', TP, SC, 'Polyethylene naphthalate', 'Polietilen naftalat'),
    ('ptt', 'PTT', E, 'polyester', TP, SC, 'Polytrimethylene terephthalate', 'Politrimetilen tereftalat'),
    ('pct', 'PCT', E, 'polyester', TP, SC, 'Polycyclohexylenedimethylene terephthalate', 'Polisikloheksilendimetilen tereftalat'),
    ('pctg', 'PCTG', E, 'copolyester', TP, AM, 'Glycol-modified PCT copolyester', 'Glikol modifiyeli PCT kopolyester'),
    ('par', 'PAR', H, 'polyarylate', TP, AM, 'Polyarylate', 'Poliarilat'),
    # Polyamides
    ('pa11', 'PA11', E, 'polyamide', TP, SC, 'Polyamide 11', 'Poliamid 11'),
    ('pa12', 'PA12', E, 'polyamide', TP, SC, 'Polyamide 12', 'Poliamid 12'),
    ('pa46', 'PA46', E, 'polyamide', TP, SC, 'Polyamide 46', 'Poliamid 46'),
    ('pa610', 'PA610', E, 'polyamide', TP, SC, 'Polyamide 610', 'Poliamid 610'),
    ('pa612', 'PA612', E, 'polyamide', TP, SC, 'Polyamide 612', 'Poliamid 612'),
    ('pa1010', 'PA1010', E, 'polyamide', TP, SC, 'Polyamide 1010', 'Poliamid 1010'),
    ('pa-mxd6', 'PA MXD6', E, 'polyamide', TP, SC, 'Polyamide MXD6', 'Poliamid MXD6'),
    ('ppa', 'PPA', H, 'polyamide', TP, SC, 'Polyphthalamide', 'Poliftalamid'),
    ('pa-amorphous', 'aPA', E, 'polyamide', TP, AM, 'Amorphous (transparent) polyamide', 'Amorf (şeffaf) poliamid'),
    # Acrylics and others
    ('pan', 'PAN', E, 'acrylic', TP, VA, 'Polyacrylonitrile', 'Poliakrilonitril'),
    ('pom-c', 'POM-C', E, 'polyacetal', TP, SC, 'Polyoxymethylene copolymer', 'Polioksimetilen kopolimeri'),
    ('pom-h', 'POM-H', E, 'polyacetal', TP, SC, 'Polyoxymethylene homopolymer', 'Polioksimetilen homopolimeri'),
    # High-performance
    ('pek', 'PEK', H, 'polyaryletherketone', TP, SC, 'Polyether ketone', 'Polieter keton'),
    ('pekk', 'PEKK', H, 'polyaryletherketone', TP, VA, 'Polyether ketone ketone', 'Polieter keton keton'),
    ('paek', 'PAEK', H, 'polyaryletherketone', TP, VA, 'Polyaryletherketone (family)', 'Poliarileterketon (aile)'),
    ('pesu', 'PESU', H, 'sulfone polymer', TP, AM, 'Polyethersulfone', 'Polietersülfon'),
    ('ppsu', 'PPSU', H, 'sulfone polymer', TP, AM, 'Polyphenylsulfone', 'Polifenilsülfon'),
    ('pai', 'PAI', H, 'polyimide', TP, AM, 'Polyamide-imide', 'Poliamid-imid'),
    ('tpi', 'TPI', H, 'polyimide', TP, VA, 'Thermoplastic polyimide', 'Termoplastik poliimid'),
    ('pbi', 'PBI', H, 'polybenzimidazole', TP, AM, 'Polybenzimidazole', 'Polibenzimidazol'),
    ('lcp', 'LCP', H, 'liquid crystal polymer', TP, VA, 'Liquid crystal polymer', 'Sıvı kristal polimer'),
    # Fluoropolymers
    ('pvdf', 'PVDF', H, 'fluoropolymer', TP, SC, 'Polyvinylidene fluoride', 'Poliviniliden florür'),
    ('fep', 'FEP', H, 'fluoropolymer', TP, SC, 'Fluorinated ethylene propylene', 'Florlu etilen propilen'),
    ('pfa', 'PFA', H, 'fluoropolymer', TP, SC, 'Perfluoroalkoxy alkane', 'Perfloroalkoksi alkan'),
    ('etfe', 'ETFE', H, 'fluoropolymer', TP, SC, 'Ethylene tetrafluoroethylene', 'Etilen tetrafloroetilen'),
    ('ectfe', 'ECTFE', H, 'fluoropolymer', TP, SC, 'Ethylene chlorotrifluoroethylene', 'Etilen klorotrifloroetilen'),
    ('pctfe', 'PCTFE', H, 'fluoropolymer', TP, SC, 'Polychlorotrifluoroethylene', 'Poliklorotrifloroetilen'),
    ('pvf', 'PVF', H, 'fluoropolymer', TP, SC, 'Polyvinyl fluoride', 'Polivinil florür'),
    # Thermosets
    ('pur', 'PUR', T, 'polyurethane', TS, NA, 'Polyurethane (cross-linked)', 'Poliüretan (çapraz bağlı)'),
    ('mf', 'MF', T, 'aminoplast', TS, NA, 'Melamine formaldehyde', 'Melamin formaldehit'),
    ('uf', 'UF', T, 'aminoplast', TS, NA, 'Urea formaldehyde', 'Üre formaldehit'),
    ('vinyl-ester', 'VE', T, 'vinyl ester', TS, NA, 'Vinyl ester resin', 'Vinil ester reçine'),
    ('silicone-resin', 'SI', T, 'silicone', TS, NA, 'Silicone resin', 'Silikon reçine'),
    ('dap', 'DAP', T, 'allyl', TS, NA, 'Diallyl phthalate resin', 'Dialil ftalat reçine'),
    ('bmi', 'BMI', T, 'polyimide', TS, NA, 'Bismaleimide resin', 'Bismaleimid reçine'),
    ('cyanate-ester', 'CE', T, 'cyanate ester', TS, NA, 'Cyanate ester resin', 'Siyanat ester reçine'),
    # Rubbers
    ('nr', 'NR', L, 'natural rubber', EL, AM, 'Natural rubber', 'Doğal kauçuk'),
    ('ir', 'IR', L, 'diene rubber', EL, AM, 'Synthetic polyisoprene rubber', 'Sentetik poliizopren kauçuğu'),
    ('br', 'BR', L, 'diene rubber', EL, AM, 'Polybutadiene rubber', 'Polibütadien kauçuğu'),
    ('cr', 'CR', L, 'chloroprene rubber', EL, VA, 'Chloroprene rubber (polychloroprene)', 'Kloropren kauçuğu (polikloropren)'),
    ('iir', 'IIR', L, 'butyl rubber', EL, AM, 'Butyl rubber', 'Bütil kauçuk'),
    ('hnbr', 'HNBR', L, 'nitrile rubber', EL, AM, 'Hydrogenated nitrile rubber', 'Hidrojenize nitril kauçuğu'),
    ('epm', 'EPM', L, 'olefinic elastomer', EL, VA, 'Ethylene propylene rubber', 'Etilen propilen kauçuğu'),
    ('fkm', 'FKM', L, 'fluoroelastomer', EL, AM, 'Fluoroelastomer', 'Floroelastomer'),
    ('ffkm', 'FFKM', L, 'fluoroelastomer', EL, AM, 'Perfluoroelastomer', 'Perfloroelastomer'),
    ('vmq', 'VMQ', L, 'silicone', EL, AM, 'Silicone rubber', 'Silikon kauçuk'),
    ('fvmq', 'FVMQ', L, 'silicone', EL, AM, 'Fluorosilicone rubber', 'Florosilikon kauçuk'),
    ('acm', 'ACM', L, 'acrylic rubber', EL, AM, 'Polyacrylate rubber', 'Poliakrilat kauçuk'),
    ('aem', 'AEM', L, 'acrylic rubber', EL, AM, 'Ethylene acrylic rubber', 'Etilen akrilik kauçuk'),
    ('csm', 'CSM', L, 'chlorinated polyolefin', EL, AM, 'Chlorosulfonated polyethylene rubber', 'Klorosülfone polietilen kauçuğu'),
    ('eco', 'ECO', L, 'epichlorohydrin rubber', EL, AM, 'Epichlorohydrin rubber', 'Epiklorohidrin kauçuğu'),
    ('pu-rubber', 'AU/EU', L, 'polyurethane', EL, VA, 'Polyurethane rubber', 'Poliüretan kauçuk'),
    # Thermoplastic elastomers
    ('tpv', 'TPV', L, 'thermoplastic elastomer', TPE, VA, 'Thermoplastic vulcanizate', 'Termoplastik vulkanizat'),
    ('tpo', 'TPO', L, 'thermoplastic elastomer', TPE, VA, 'Thermoplastic polyolefin', 'Termoplastik poliolefin'),
    ('sbs', 'SBS', L, 'styrenic block copolymer', TPE, VA, 'Styrene-butadiene-styrene block copolymer', 'Stiren-bütadien-stiren blok kopolimeri'),
    ('sebs', 'SEBS', L, 'styrenic block copolymer', TPE, VA, 'Styrene-ethylene/butylene-styrene block copolymer', 'Stiren-etilen/bütilen-stiren blok kopolimeri'),
    ('tpc', 'TPC', L, 'copolyester elastomer', TPE, VA, 'Thermoplastic copolyester elastomer', 'Termoplastik kopolyester elastomer'),
    ('peba', 'PEBA', L, 'polyamide elastomer', TPE, VA, 'Polyether block amide', 'Polieter blok amid'),
    ('poe', 'POE', L, 'polyolefin elastomer', TPE, VA, 'Polyolefin elastomer', 'Poliolefin elastomer'),
    # Bio-based and biodegradable
    ('pbat', 'PBAT', B, 'aliphatic-aromatic polyester', TP, SC, 'Polybutylene adipate terephthalate', 'Polibütilen adipat tereftalat'),
    ('pcl', 'PCL', B, 'aliphatic polyester', TP, SC, 'Polycaprolactone', 'Polikaprolakton'),
    ('pga', 'PGA', B, 'aliphatic polyester', TP, SC, 'Polyglycolic acid', 'Poliglikolik asit'),
    ('phb', 'PHB', B, 'polyhydroxyalkanoate', TP, SC, 'Polyhydroxybutyrate', 'Polihidroksibütirat'),
    ('pef', 'PEF', B, 'polyester', TP, SC, 'Polyethylene furanoate', 'Polietilen furanoat'),
    ('bio-pe', 'Bio-PE', B, 'polyolefin', TP, SC, 'Bio-based polyethylene', 'Biyo bazlı polietilen'),
    ('thermoplastic-starch', 'TPS', B, 'starch', TP, VA, 'Thermoplastic starch', 'Termoplastik nişasta'),
    ('ca', 'CA', B, 'cellulose ester', TP, VA, 'Cellulose acetate', 'Selüloz asetat'),
    ('cab', 'CAB', B, 'cellulose ester', TP, AM, 'Cellulose acetate butyrate', 'Selüloz asetat bütirat'),
    ('cp', 'CP', B, 'cellulose ester', TP, AM, 'Cellulose propionate', 'Selüloz propiyonat'),
]

ROOT = Path(__file__).resolve().parents[2]


def q(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


def sql_block(on_conflict: bool, polymers: list | None = None) -> str:
    polymers = POLYMERS if polymers is None else polymers
    rows = ', '.join(f"({q(s)}, {q(a)}, {q(c)}, {q(f)}, {q(k)}, {q(m)})" for s, a, c, f, k, m, *_ in polymers)
    names = ', '.join(f"({q(s)}, 'en', {q(en)}), ({q(s)}, 'tr', {q(tr)})" for s, *_, en, tr in polymers)
    oc1 = ' on conflict (slug) do nothing' if on_conflict else ''
    oc2 = ' on conflict do nothing' if on_conflict else ''
    return (
        "insert into public.polymers (slug, abbreviation, category_id, polymer_family, structure_class, morphology, status, is_demo) "
        "select v.slug, v.abbr, c.id, v.fam, v.sc::public.structure_class, v.m::public.morphology, 'published', true "
        f"from (values {rows}) v(slug, abbr, cat, fam, sc, m) join public.polymer_categories c on c.slug = v.cat{oc1};\n\n"
        "insert into public.polymer_translations (polymer_id, locale, name) select p.id, v.l, v.n "
        f"from (values {names}) v(s,l,n) join public.polymers p on p.slug = v.s{oc2};\n"
    )


def main() -> None:
    slugs = [p[0] for p in POLYMERS]
    assert len(slugs) == len(set(slugs)), 'duplicate slug'
    for p in POLYMERS:
        assert len(p) == 8 and "'" not in p[6] + p[7], p

    out = ROOT / 'supabase/data/polymer_batch_001.sql'
    out.write_text(
        f"-- Polywa polymer identities, batch 001: {len(POLYMERS)} polymers (names, class, morphology; no property values).\n"
        "-- Generated by supabase/data/polymer_batch_001.py. Safe to run more than once.\n\n" + sql_block(True)
    )

    seed = ROOT / 'supabase/seed.sql'
    text = seed.read_text()
    start, end = '-- POLYMER BATCH 001 START', '-- POLYMER BATCH 001 END'
    block = f"{start}\n{sql_block(False)}{end}\n"
    if start in text:
        text = text[: text.index(start)] + block + text[text.index(end) + len(end) + 1 :]
    else:
        anchor = text.index('\n', text.index('insert into public.polymer_translations')) + 1
        text = text[:anchor] + '\n' + block + text[anchor:]
    seed.write_text(text)

    ts = ROOT / 'packages/content/src/polymer-index-extra.ts'
    lines = [
        "import type { PolymerIndexEntry } from './types';",
        '',
        '// Generated by supabase/data/polymer_batch_001.py: edit the Python list, not this file.',
        '/** Polymer identities added on 2026-12-09 (no property values). Mirrors the seed block "POLYMER BATCH 001". */',
        'export const POLYMER_INDEX_EXTRA: PolymerIndexEntry[] = [',
    ]
    for s, a, c, f, k, m, en, tr in POLYMERS:
        lines.append(f"  {{ slug: '{s}', abbreviation: '{a}', category: '{c}', structureClass: '{k}', morphology: '{m}', name: {{ en: '{en}', tr: '{tr}' }} }},")
    lines += ['];', '']
    ts.write_text('\n'.join(lines))
    print(f'{len(POLYMERS)} polymers written')


if __name__ == '__main__':
    main()
