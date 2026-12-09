"""Polymer identities, batch 002 (2026-12-09): copolymer and homopolymer variants, specialty
polymers, more rubbers, TPEs, bio-based and natural polymers, and fibre composites.

Same rules and output shape as batch 001 (identity only, no property values). Generates:
  - supabase/data/polymer_batch_002.sql (idempotent; run after batch 001)
  - the seed.sql block between the POLYMER BATCH 002 markers
  - packages/content/src/polymer-index-extra-2.ts
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from polymer_batch_001 import (  # noqa: E402
    AM, B, C, E, EL, H, L, NA, POLYMERS as BATCH_001, ROOT, SC, T, TP, TPE, TS, VA, sql_block,
)

# slug, abbreviation, category, family, class, morphology, English name, Turkish name
POLYMERS = [
    # Polyolefin variants and ethylene copolymers
    ('pp-h', 'PP-H', C, 'polyolefin', TP, SC, 'Polypropylene homopolymer', 'Polipropilen homopolimer'),
    ('pp-r', 'PP-R', C, 'polyolefin', TP, SC, 'Polypropylene random copolymer', 'Polipropilen random kopolimer'),
    ('pp-b', 'PP-B', C, 'polyolefin', TP, SC, 'Polypropylene block (impact) copolymer', 'Polipropilen blok (darbe) kopolimer'),
    ('pp-rct', 'PP-RCT', C, 'polyolefin', TP, SC, 'Polypropylene random copolymer with modified crystallinity', 'Kristal yapısı modifiye polipropilen random kopolimer'),
    ('hms-pp', 'HMS-PP', C, 'polyolefin', TP, SC, 'High-melt-strength polypropylene', 'Yüksek eriyik dayanımlı polipropilen'),
    ('vldpe', 'VLDPE', C, 'polyolefin', TP, SC, 'Very-low-density polyethylene', 'Çok düşük yoğunluklu polietilen'),
    ('mlldpe', 'mLLDPE', C, 'polyolefin', TP, SC, 'Metallocene linear low-density polyethylene', 'Metalosen lineer düşük yoğunluklu polietilen'),
    ('pe-rt', 'PE-RT', C, 'polyolefin', TP, SC, 'Polyethylene of raised temperature resistance', 'Yüksek sıcaklığa dayanıklı polietilen'),
    ('hmwpe', 'HMWPE', C, 'polyolefin', TP, SC, 'High-molecular-weight polyethylene', 'Yüksek molekül ağırlıklı polietilen'),
    ('eaa', 'EAA', C, 'olefin copolymer', TP, SC, 'Ethylene acrylic acid copolymer', 'Etilen akrilik asit kopolimeri'),
    ('emaa', 'EMAA', C, 'olefin copolymer', TP, SC, 'Ethylene methacrylic acid copolymer', 'Etilen metakrilik asit kopolimeri'),
    ('ema', 'EMA', C, 'olefin copolymer', TP, SC, 'Ethylene methyl acrylate copolymer', 'Etilen metil akrilat kopolimeri'),
    ('eba', 'EBA', C, 'olefin copolymer', TP, SC, 'Ethylene butyl acrylate copolymer', 'Etilen bütil akrilat kopolimeri'),
    ('ionomer', 'Ionomer', E, 'olefin copolymer', TP, SC, 'Ethylene ionomer', 'Etilen iyonomeri'),
    ('pib', 'PIB', L, 'polyolefin', EL, AM, 'Polyisobutylene', 'Poliizobütilen'),
    ('pk', 'PK', E, 'aliphatic polyketone', TP, SC, 'Aliphatic polyketone', 'Alifatik poliketon'),
    # Acrylics, vinyls and water-soluble polymers
    ('pmma-hi', 'PMMA-HI', E, 'acrylic', TP, AM, 'Impact-modified polymethyl methacrylate', 'Darbe modifiyeli polimetil metakrilat'),
    ('pmmi', 'PMMI', E, 'acrylic', TP, AM, 'Polymethacrylimide', 'Polimetakrilimid'),
    ('pmi-foam', 'PMI', H, 'acrylic', TS, NA, 'Polymethacrylimide foam', 'Polimetakrilimid köpük'),
    ('paa', 'PAA', C, 'acrylic', TP, AM, 'Polyacrylic acid', 'Poliakrilik asit'),
    ('pam', 'PAM', C, 'acrylic', TP, AM, 'Polyacrylamide', 'Poliakrilamid'),
    ('pvp', 'PVP', C, 'vinyl', TP, AM, 'Polyvinylpyrrolidone', 'Polivinilpirolidon'),
    ('peo', 'PEO', C, 'polyether', TP, SC, 'Polyethylene oxide', 'Polietilen oksit'),
    ('pvk', 'PVK', E, 'vinyl', TP, AM, 'Polyvinylcarbazole', 'Polivinilkarbazol'),
    # Styrenics and blends
    ('gpps', 'GPPS', C, 'styrenic', TP, AM, 'General-purpose polystyrene', 'Genel amaçlı polistiren'),
    ('xps', 'XPS', C, 'styrenic', TP, AM, 'Extruded polystyrene foam', 'Ekstrüde polistiren köpük'),
    ('sbc', 'SBC', C, 'styrenic', TP, AM, 'Styrene-butadiene block copolymer (clear)', 'Stiren-bütadien blok kopolimeri (şeffaf)'),
    ('sma', 'SMA', E, 'styrenic', TP, AM, 'Styrene maleic anhydride copolymer', 'Stiren maleik anhidrit kopolimeri'),
    ('mbs', 'MBS', C, 'styrenic', TP, AM, 'Methacrylate butadiene styrene', 'Metakrilat bütadien stiren'),
    ('aes', 'AES', E, 'styrenic', TP, AM, 'Acrylonitrile ethylene-propylene-diene styrene', 'Akrilonitril etilen-propilen-dien stiren'),
    ('abs-pa', 'ABS/PA', E, 'blend', TP, VA, 'ABS/polyamide blend', 'ABS/poliamid karışımı'),
    ('pc-pet', 'PC/PET', E, 'blend', TP, VA, 'Polycarbonate/PET blend', 'Polikarbonat/PET karışımı'),
    ('pc-pmma', 'PC/PMMA', E, 'blend', TP, AM, 'Polycarbonate/PMMA blend', 'Polikarbonat/PMMA karışımı'),
    ('ppe', 'PPE', E, 'polyphenylene ether', TP, AM, 'Polyphenylene ether', 'Polifenilen eter'),
    ('ppe-pa', 'PPE/PA', E, 'blend', TP, VA, 'Polyphenylene ether/polyamide blend', 'Polifenilen eter/poliamid karışımı'),
    ('ppe-pp', 'PPE/PP', E, 'blend', TP, VA, 'Polyphenylene ether/polypropylene blend', 'Polifenilen eter/polipropilen karışımı'),
    ('pbt-pet', 'PBT/PET', E, 'blend', TP, SC, 'PBT/PET blend', 'PBT/PET karışımı'),
    ('pbt-asa', 'PBT/ASA', E, 'blend', TP, VA, 'PBT/ASA blend', 'PBT/ASA karışımı'),
    # Polyesters and polycarbonates
    ('pbn', 'PBN', E, 'polyester', TP, SC, 'Polybutylene naphthalate', 'Polibütilen naftalat'),
    ('pcta', 'PCTA', E, 'polyester', TP, AM, 'Acid-modified polycyclohexylenedimethylene terephthalate', 'Asit modifiyeli polisiklohekzilendimetilen tereftalat'),
    ('apet', 'APET', C, 'polyester', TP, AM, 'Amorphous polyethylene terephthalate', 'Amorf polietilen tereftalat'),
    ('cpet', 'CPET', E, 'polyester', TP, SC, 'Crystallised polyethylene terephthalate', 'Kristalize polietilen tereftalat'),
    ('rpet', 'rPET', C, 'polyester', TP, SC, 'Recycled polyethylene terephthalate', 'Geri dönüştürülmüş polietilen tereftalat'),
    ('pc-si', 'PC-Si', E, 'polycarbonate', TP, AM, 'Polycarbonate-siloxane copolymer', 'Polikarbonat-siloksan kopolimeri'),
    ('pc-ht', 'PC-HT', E, 'polycarbonate', TP, AM, 'High-heat copolycarbonate', 'Yüksek ısıya dayanıklı kopolikarbonat'),
    ('pec', 'PEC', E, 'polyester carbonate', TP, AM, 'Polyester carbonate', 'Poliester karbonat'),
    # Polyamides and aramids
    ('pa6-66', 'PA6/66', E, 'polyamide', TP, SC, 'Polyamide 6/66 copolymer', 'Poliamid 6/66 kopolimeri'),
    ('pa6-cast', 'PA6 C', E, 'polyamide', TP, SC, 'Cast polyamide 6', 'Döküm poliamid 6'),
    ('pa12-cast', 'PA12 C', E, 'polyamide', TP, SC, 'Cast polyamide 12', 'Döküm poliamid 12'),
    ('pa1012', 'PA1012', E, 'polyamide', TP, SC, 'Polyamide 1012', 'Poliamid 1012'),
    ('pa1212', 'PA1212', E, 'polyamide', TP, SC, 'Polyamide 1212', 'Poliamid 1212'),
    ('pa6t', 'PA6T', H, 'polyphthalamide', TP, SC, 'Polyamide 6T copolymers', 'Poliamid 6T kopolimerleri'),
    ('pa9t', 'PA9T', H, 'polyphthalamide', TP, SC, 'Polyamide 9T', 'Poliamid 9T'),
    ('pa10t', 'PA10T', H, 'polyphthalamide', TP, SC, 'Polyamide 10T', 'Poliamid 10T'),
    ('pa4t', 'PA4T', H, 'polyphthalamide', TP, SC, 'Polyamide 4T', 'Poliamid 4T'),
    ('pa6i', 'PA6I', E, 'polyamide', TP, AM, 'Polyamide 6I', 'Poliamid 6I'),
    ('pa-pacm12', 'PA PACM12', E, 'polyamide', TP, AM, 'Transparent cycloaliphatic polyamide (PACM12)', 'Şeffaf sikloalifatik poliamid (PACM12)'),
    ('ppta', 'PPTA', H, 'aramid', TP, SC, 'Para-aramid (polyparaphenylene terephthalamide)', 'Para-aramid (poliparafenilen tereftalamid)'),
    ('pmia', 'PMIA', H, 'aramid', TP, SC, 'Meta-aramid (polymetaphenylene isophthalamide)', 'Meta-aramid (polimetafenilen izoftalamid)'),
    # High-performance and specialty
    ('peekk', 'PEEKK', H, 'polyaryletherketone', TP, SC, 'Polyetheretherketoneketone', 'Polietereterketonketon'),
    ('pekekk', 'PEKEKK', H, 'polyaryletherketone', TP, SC, 'Polyetherketoneetherketoneketone', 'Polieterketoneterketonketon'),
    ('pi', 'PI', H, 'polyimide', TS, NA, 'Polyimide (non-melt-processable film and sintered parts)', 'Poliimid (eriyikte işlenemeyen film ve sinterlenmiş parça)'),
    ('pbo', 'PBO', H, 'polybenzoxazole', TP, SC, 'Polyphenylene benzobisoxazole', 'Polifenilen benzobisoksazol'),
    ('parylene', 'PPX', H, 'poly(p-xylylene)', TP, SC, 'Parylene (poly-p-xylylene)', 'Parilen (poli-p-ksililen)'),
    ('pps-hi', 'PPS-HI', H, 'polyarylene sulfide', TP, SC, 'Impact-modified polyphenylene sulfide', 'Darbe modifiyeli polifenilen sülfür'),
    # Fluoropolymers
    ('ptfe-m', 'PTFE-M', H, 'fluoropolymer', TP, SC, 'Modified polytetrafluoroethylene', 'Modifiye politetrafloroetilen'),
    ('mfa', 'MFA', H, 'fluoropolymer', TP, SC, 'Perfluoroalkoxy (MFA) copolymer', 'Perfloroalkoksi (MFA) kopolimeri'),
    ('thv', 'THV', H, 'fluoropolymer', TP, SC, 'Tetrafluoroethylene-hexafluoropropylene-vinylidene fluoride terpolymer', 'Tetrafloroetilen-hekzafloropropilen-viniliden florür terpolimeri'),
    ('efep', 'EFEP', H, 'fluoropolymer', TP, SC, 'Ethylene-tetrafluoroethylene-hexafluoropropylene terpolymer', 'Etilen-tetrafloroetilen-hekzafloropropilen terpolimeri'),
    ('pvdf-hfp', 'PVDF-HFP', H, 'fluoropolymer', TP, SC, 'Vinylidene fluoride-hexafluoropropylene copolymer', 'Viniliden florür-hekzafloropropilen kopolimeri'),
    # Thermosets
    ('pir', 'PIR', T, 'polyurethane', TS, NA, 'Polyisocyanurate', 'Poliizosiyanürat'),
    ('polyurea', 'Polyurea', T, 'polyurea', TS, NA, 'Polyurea', 'Poliüre'),
    ('pdcpd', 'pDCPD', T, 'polyolefin', TS, NA, 'Polydicyclopentadiene', 'Polidisiklopentadien'),
    ('benzoxazine', 'PBZ', T, 'benzoxazine', TS, NA, 'Polybenzoxazine', 'Polibenzoksazin'),
    ('furan', 'FF', T, 'furan resin', TS, NA, 'Furan resin', 'Furan reçinesi'),
    ('alkyd', 'Alkyd', T, 'polyester', TS, NA, 'Alkyd resin', 'Alkid reçinesi'),
    ('mpf', 'MPF', T, 'aminoplast', TS, NA, 'Melamine-phenol-formaldehyde resin', 'Melamin-fenol-formaldehit reçinesi'),
    ('pf-novolac', 'PF', T, 'phenolic', TS, NA, 'Novolac phenolic resin', 'Novolak fenolik reçine'),
    ('epoxy-novolac', 'EPN', T, 'epoxy', TS, NA, 'Epoxy novolac resin', 'Epoksi novolak reçine'),
    ('casein-formaldehyde', 'CSF', T, 'protein', TS, NA, 'Casein-formaldehyde (galalith)', 'Kazein-formaldehit (galalit)'),
    # Composites
    ('gfrp', 'GFRP', T, 'composite', TS, NA, 'Glass-fibre-reinforced thermoset (GRP)', 'Cam elyaf takviyeli termoset (CTP)'),
    ('cfrp', 'CFRP', H, 'composite', TS, NA, 'Carbon-fibre-reinforced epoxy', 'Karbon elyaf takviyeli epoksi'),
    ('afrp', 'AFRP', H, 'composite', TS, NA, 'Aramid-fibre-reinforced polymer', 'Aramid elyaf takviyeli polimer'),
    ('smc', 'SMC', T, 'composite', TS, NA, 'Sheet moulding compound', 'Levha kalıplama bileşiği (SMC)'),
    ('bmc', 'BMC', T, 'composite', TS, NA, 'Bulk moulding compound', 'Hamur kalıplama bileşiği (BMC)'),
    ('gmt', 'GMT', E, 'composite', TP, SC, 'Glass-mat-reinforced thermoplastic', 'Cam keçe takviyeli termoplastik'),
    ('lft', 'LFT', E, 'composite', TP, VA, 'Long-fibre-reinforced thermoplastic', 'Uzun elyaf takviyeli termoplastik'),
    ('cf-peek', 'CF/PEEK', H, 'composite', TP, SC, 'Continuous carbon-fibre PEEK composite', 'Sürekli karbon elyaf PEEK kompozit'),
    ('wpc', 'WPC', C, 'composite', TP, VA, 'Wood-plastic composite', 'Ahşap-plastik kompozit'),
    # Rubbers
    ('xnbr', 'XNBR', L, 'nitrile rubber', EL, AM, 'Carboxylated nitrile rubber', 'Karboksillenmiş nitril kauçuk'),
    ('biir', 'BIIR', L, 'butyl rubber', EL, AM, 'Bromobutyl rubber', 'Bromobütil kauçuk'),
    ('ciir', 'CIIR', L, 'butyl rubber', EL, AM, 'Chlorobutyl rubber', 'Klorobütil kauçuk'),
    ('evm', 'EVM', L, 'olefin copolymer', EL, AM, 'Ethylene-vinyl acetate rubber', 'Etilen vinil asetat kauçuğu'),
    ('cm', 'CM', L, 'chlorinated polyolefin', EL, AM, 'Chlorinated polyethylene rubber', 'Klorlu polietilen kauçuğu'),
    ('lsr', 'LSR', L, 'silicone', EL, AM, 'Liquid silicone rubber', 'Sıvı silikon kauçuk'),
    ('pvmq', 'PVMQ', L, 'silicone', EL, AM, 'Phenyl vinyl methyl silicone rubber', 'Fenil vinil metil silikon kauçuk'),
    ('fepm', 'FEPM', L, 'fluoroelastomer', EL, AM, 'Tetrafluoroethylene-propylene rubber', 'Tetrafloroetilen-propilen kauçuğu'),
    ('eot', 'EOT', L, 'polysulfide', EL, AM, 'Polysulfide rubber', 'Polisülfür kauçuk'),
    ('enr', 'ENR', L, 'natural rubber', EL, AM, 'Epoxidised natural rubber', 'Epoksitlenmiş doğal kauçuk'),
    ('s-sbr', 'S-SBR', L, 'styrene-butadiene rubber', EL, AM, 'Solution styrene-butadiene rubber', 'Çözelti stiren-bütadien kauçuğu'),
    ('nbr-pvc', 'NBR/PVC', L, 'blend', EL, AM, 'Nitrile rubber/PVC blend', 'Nitril kauçuk/PVC karışımı'),
    ('gutta-percha', 'Gutta-percha', B, 'natural rubber', TP, SC, 'Gutta-percha (trans-polyisoprene)', 'Gutaperka (trans-poliizopren)'),
    # Thermoplastic elastomers
    ('sis', 'SIS', L, 'styrenic block copolymer', TPE, AM, 'Styrene-isoprene-styrene', 'Stiren-izopren-stiren'),
    ('seps', 'SEPS', L, 'styrenic block copolymer', TPE, AM, 'Styrene-ethylene-propylene-styrene', 'Stiren-etilen-propilen-stiren'),
    ('sibs', 'SIBS', L, 'styrenic block copolymer', TPE, AM, 'Styrene-isobutylene-styrene', 'Stiren-izobütilen-stiren'),
    ('tpu-es', 'TPU-ES', L, 'polyurethane', TPE, VA, 'Polyester-based thermoplastic polyurethane', 'Poliester bazlı termoplastik poliüretan'),
    ('tpu-et', 'TPU-ET', L, 'polyurethane', TPE, VA, 'Polyether-based thermoplastic polyurethane', 'Polieter bazlı termoplastik poliüretan'),
    ('obc', 'OBC', L, 'polyolefin', TPE, SC, 'Olefin block copolymer', 'Olefin blok kopolimeri'),
    ('tpsiv', 'TPSiV', L, 'silicone', TPE, VA, 'Thermoplastic silicone vulcanisate', 'Termoplastik silikon vulkanizatı'),
    # Bio-based, natural and biodegradable
    ('pbsa', 'PBSA', B, 'polyester', TP, SC, 'Polybutylene succinate adipate', 'Polibütilen süksinat adipat'),
    ('ppc', 'PPC', B, 'polycarbonate', TP, AM, 'Polypropylene carbonate', 'Polipropilen karbonat'),
    ('phbv', 'PHBV', B, 'polyhydroxyalkanoate', TP, SC, 'Polyhydroxybutyrate-co-valerate', 'Polihidroksibütirat-ko-valerat'),
    ('phbh', 'PHBH', B, 'polyhydroxyalkanoate', TP, SC, 'Polyhydroxybutyrate-co-hexanoate', 'Polihidroksibütirat-ko-hekzanoat'),
    ('plga', 'PLGA', B, 'polyester', TP, AM, 'Poly(lactic-co-glycolic acid)', 'Poli(laktik-ko-glikolik asit)'),
    ('pdo', 'PDO', B, 'polyester', TP, SC, 'Polydioxanone', 'Polidioksanon'),
    ('bio-pet', 'Bio-PET', B, 'polyester', TP, SC, 'Partly bio-based polyethylene terephthalate', 'Kısmen biyo bazlı polietilen tereftalat'),
    ('bio-pp', 'Bio-PP', B, 'polyolefin', TP, SC, 'Bio-attributed polypropylene', 'Biyo kaynaklı (kütle dengeli) polipropilen'),
    ('cap', 'CAP', B, 'cellulose ester', TP, AM, 'Cellulose acetate propionate', 'Selüloz asetat propiyonat'),
    ('cn', 'CN', B, 'cellulose ester', TP, AM, 'Cellulose nitrate (celluloid)', 'Selüloz nitrat (selüloit)'),
    ('ec', 'EC', B, 'cellulose ether', TP, AM, 'Ethyl cellulose', 'Etil selüloz'),
    ('cellophane', 'Cellophane', B, 'cellulose', TP, SC, 'Regenerated cellulose film (cellophane)', 'Rejenere selüloz film (selofan)'),
    ('chitosan', 'Chitosan', B, 'polysaccharide', TP, SC, 'Chitosan', 'Kitosan'),
    ('lignin', 'Lignin', B, 'lignin', TS, NA, 'Lignin', 'Lignin'),
    ('shellac', 'Shellac', B, 'natural resin', TP, AM, 'Shellac', 'Gomalak'),
]

ALL_SLUGS = {p[0] for p in BATCH_001}


def main() -> None:
    import re
    seed = ROOT / 'supabase/seed.sql'
    base = set(re.findall(r"\('([a-z0-9-]+)', '[^']*', '[a-z-]+', '", re.sub(r'-- POLYMER BATCH 002 START.*?-- POLYMER BATCH 002 END', '', seed.read_text(), flags=re.S)))
    slugs = [p[0] for p in POLYMERS]
    assert len(slugs) == len(set(slugs)), 'duplicate slug'
    clash = (set(slugs) & ALL_SLUGS) | (set(slugs) & base)
    assert not clash, f'already exists: {clash}'
    for p in POLYMERS:
        assert len(p) == 8 and "'" not in p[6] + p[7], p

    out = ROOT / 'supabase/data/polymer_batch_002.sql'
    out.write_text(
        f"-- Polywa polymer identities, batch 002: {len(POLYMERS)} polymers (names, class, morphology; no property values).\n"
        "-- Generated by supabase/data/polymer_batch_002.py. Run after batch 001. Safe to run more than once.\n\n"
        + sql_block(True, POLYMERS)
    )

    text = seed.read_text()
    start, end = '-- POLYMER BATCH 002 START', '-- POLYMER BATCH 002 END'
    block = f"{start}\n{sql_block(False, POLYMERS)}{end}\n"
    if start in text:
        text = text[: text.index(start)] + block + text[text.index(end) + len(end) + 1 :]
    else:
        anchor = text.index('-- POLYMER BATCH 001 END\n') + len('-- POLYMER BATCH 001 END\n')
        text = text[:anchor] + '\n' + block + text[anchor:]
    seed.write_text(text)

    ts = ROOT / 'packages/content/src/polymer-index-extra-2.ts'
    lines = [
        "import type { PolymerIndexEntry } from './types';",
        '',
        '// Generated by supabase/data/polymer_batch_002.py: edit the Python list, not this file.',
        '/** Polymer identities, batch 002 (no property values). Mirrors the seed block "POLYMER BATCH 002". */',
        'export const POLYMER_INDEX_EXTRA_2: PolymerIndexEntry[] = [',
    ]
    for s, a, c, f, k, m, en, tr in POLYMERS:
        lines.append(f"  {{ slug: '{s}', abbreviation: '{a}', category: '{c}', structureClass: '{k}', morphology: '{m}', name: {{ en: '{en}', tr: '{tr}' }} }},")
    lines += ['];', '']
    ts.write_text('\n'.join(lines))
    print(f'{len(POLYMERS)} polymers written')


if __name__ == '__main__':
    main()
