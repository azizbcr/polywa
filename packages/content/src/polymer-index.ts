import type { PolymerIndexEntry } from './types';
import { POLYMER_INDEX_EXTRA } from './polymer-index-extra';
import { POLYMER_INDEX_EXTRA_2 } from './polymer-index-extra-2';

/** Identity of the first 32 seeded polymers (mirrors supabase/seed.sql; a test keeps them in sync). Identity only: no property values. */
const BASE_INDEX: PolymerIndexEntry[] = [
  { slug: 'pp', abbreviation: 'PP', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polypropylene', tr: 'Polipropilen' } },
  { slug: 'pe', abbreviation: 'PE', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyethylene', tr: 'Polietilen' } },
  { slug: 'hdpe', abbreviation: 'HDPE', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'High-density polyethylene', tr: 'Yüksek yoğunluklu polietilen' } },
  { slug: 'ldpe', abbreviation: 'LDPE', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Low-density polyethylene', tr: 'Alçak yoğunluklu polietilen' } },
  { slug: 'lldpe', abbreviation: 'LLDPE', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Linear low-density polyethylene', tr: 'Lineer alçak yoğunluklu polietilen' } },
  { slug: 'pvc', abbreviation: 'PVC', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polyvinyl chloride', tr: 'Polivinil klorür' } },
  { slug: 'ps', abbreviation: 'PS', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polystyrene', tr: 'Polistiren' } },
  { slug: 'pet', abbreviation: 'PET', category: 'commodity-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyethylene terephthalate', tr: 'Polietilen tereftalat' } },
  { slug: 'abs', abbreviation: 'ABS', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Acrylonitrile butadiene styrene', tr: 'Akrilonitril bütadien stiren' } },
  { slug: 'pa6', abbreviation: 'PA6', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyamide 6', tr: 'Poliamid 6' } },
  { slug: 'pa66', abbreviation: 'PA66', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyamide 66', tr: 'Poliamid 66' } },
  { slug: 'pc', abbreviation: 'PC', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polycarbonate', tr: 'Polikarbonat' } },
  { slug: 'pom', abbreviation: 'POM', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyoxymethylene', tr: 'Polioksimetilen' } },
  { slug: 'pmma', abbreviation: 'PMMA', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polymethyl methacrylate', tr: 'Polimetil metakrilat' } },
  { slug: 'pbt', abbreviation: 'PBT', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polybutylene terephthalate', tr: 'Polibütilen tereftalat' } },
  { slug: 'petg', abbreviation: 'PETG', category: 'engineering-plastics', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Glycol-modified polyethylene terephthalate', tr: 'Glikol modifiyeli polietilen tereftalat' } },
  { slug: 'peek', abbreviation: 'PEEK', category: 'high-performance-polymers', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyether ether ketone', tr: 'Polieter eter keton' } },
  { slug: 'pps', abbreviation: 'PPS', category: 'high-performance-polymers', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyphenylene sulfide', tr: 'Polifenilen sülfür' } },
  { slug: 'pei', abbreviation: 'PEI', category: 'high-performance-polymers', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polyetherimide', tr: 'Polieterimid' } },
  { slug: 'ptfe', abbreviation: 'PTFE', category: 'high-performance-polymers', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polytetrafluoroethylene', tr: 'Politetrafloroetilen' } },
  { slug: 'psu', abbreviation: 'PSU', category: 'high-performance-polymers', structureClass: 'thermoplastic', morphology: 'amorphous', name: { en: 'Polysulfone', tr: 'Polisülfon' } },
  { slug: 'epoxy', abbreviation: 'EP', category: 'thermosets', structureClass: 'thermoset', morphology: 'not_applicable', name: { en: 'Epoxy resin', tr: 'Epoksi reçine' } },
  { slug: 'phenolic', abbreviation: 'PF', category: 'thermosets', structureClass: 'thermoset', morphology: 'not_applicable', name: { en: 'Phenolic resin (phenol formaldehyde)', tr: 'Fenolik reçine (fenol formaldehit)' } },
  { slug: 'unsaturated-polyester', abbreviation: 'UP', category: 'thermosets', structureClass: 'thermoset', morphology: 'not_applicable', name: { en: 'Unsaturated polyester resin', tr: 'Doymamış polyester reçine' } },
  { slug: 'epdm', abbreviation: 'EPDM', category: 'elastomers', structureClass: 'elastomer', morphology: 'variable', name: { en: 'Ethylene propylene diene monomer rubber', tr: 'Etilen propilen dien monomer kauçuğu' } },
  { slug: 'nbr', abbreviation: 'NBR', category: 'elastomers', structureClass: 'elastomer', morphology: 'amorphous', name: { en: 'Nitrile butadiene rubber', tr: 'Nitril bütadien kauçuğu' } },
  { slug: 'sbr', abbreviation: 'SBR', category: 'elastomers', structureClass: 'elastomer', morphology: 'amorphous', name: { en: 'Styrene butadiene rubber', tr: 'Stiren bütadien kauçuğu' } },
  { slug: 'tpu', abbreviation: 'TPU', category: 'elastomers', structureClass: 'thermoplastic_elastomer', morphology: 'variable', name: { en: 'Thermoplastic polyurethane', tr: 'Termoplastik poliüretan' } },
  { slug: 'tpe', abbreviation: 'TPE', category: 'elastomers', structureClass: 'thermoplastic_elastomer', morphology: 'variable', name: { en: 'Thermoplastic elastomer', tr: 'Termoplastik elastomer' } },
  { slug: 'pla', abbreviation: 'PLA', category: 'biopolymers', structureClass: 'thermoplastic', morphology: 'variable', name: { en: 'Polylactic acid', tr: 'Polilaktik asit' } },
  { slug: 'pha', abbreviation: 'PHA', category: 'biopolymers', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polyhydroxyalkanoates', tr: 'Polihidroksialkanoatlar' } },
  { slug: 'pbs', abbreviation: 'PBS', category: 'biopolymers', structureClass: 'thermoplastic', morphology: 'semi_crystalline', name: { en: 'Polybutylene succinate', tr: 'Polibütilen süksinat' } },
];

/** Every polymer identity: the first 32 plus later batches (supabase/data/polymer_batch_*.py). */
export const POLYMER_INDEX: PolymerIndexEntry[] = [...BASE_INDEX, ...POLYMER_INDEX_EXTRA, ...POLYMER_INDEX_EXTRA_2];

export const POLYMER_CATEGORIES: { slug: PolymerIndexEntry['category']; name: { en: string; tr: string } }[] = [
  { slug: 'commodity-plastics', name: { en: 'Commodity plastics', tr: 'Genel amaçlı plastikler' } },
  { slug: 'engineering-plastics', name: { en: 'Engineering plastics', tr: 'Mühendislik plastikleri' } },
  { slug: 'high-performance-polymers', name: { en: 'High-performance polymers', tr: 'Yüksek performanslı polimerler' } },
  { slug: 'thermosets', name: { en: 'Thermosets', tr: 'Termosetler' } },
  { slug: 'elastomers', name: { en: 'Elastomers', tr: 'Elastomerler' } },
  { slug: 'biopolymers', name: { en: 'Biopolymers', tr: 'Biyopolimerler' } },
];
