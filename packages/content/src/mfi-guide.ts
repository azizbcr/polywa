import type { Bi, MfiShiftGuide } from './types';

const d = 'draft' as const;
const bi = (en: string[], tr: string[]): Bi<string[]> => ({ en, tr });

/** General rules for comparing recycled and virgin melt flow. */
export const MFI_TESTING_RULES: Bi<string[]> = bi(
  [
    'Test the virgin reference and the recycled lot on the same instrument, with the same temperature, load and procedure.',
    'Dry hygroscopic materials (PET, PA, PC, PBT) before the test; moisture hydrolyses the melt in the barrel and makes the MFI look higher.',
    'Take several samples from a homogenised lot; one sample tells little about a mixed recycled stream.',
    'Record the change against the reference, not only the number; agree an acceptance window with the customer.',
    'MFI is a single point. When two lots have the same MFI but process differently, compare them with a rheometer.',
  ],
  [
    'İlk üretim (virgin) referansı ve geri dönüşüm partisini aynı cihazda, aynı sıcaklık, yük ve yöntemle test et.',
    'Higroskopik malzemeleri (PET, PA, PC, PBT) testten önce kurut; nem kovanda eriyiği hidrolize eder ve MFI’yı olduğundan yüksek gösterir.',
    'Homojenize edilmiş partiden birkaç numune al; karışık bir geri dönüşüm akışında tek numune az şey söyler.',
    'Yalnızca sayıyı değil, referansa göre değişimi kaydet; müşteriyle bir kabul aralığı üzerinde anlaş.',
    'MFI tek bir noktadır. Aynı MFI’ya sahip iki parti farklı işleniyorsa reometre ile karşılaştır.',
  ],
);

export const MFI_SHIFTS: MfiShiftGuide[] = [
  {
    slug: 'pp', review: d, polymers: ['pp'],
    name: { en: 'Polypropylene (rPP)', tr: 'Polipropilen (rPP)' },
    up: bi(
      ['Chain scission from heat and oxygen: PP breaks down mainly by chain scission, so every extrusion pass tends to raise the MFI', 'Controlled-rheology (peroxide-treated) or high-flow injection grades in the input', 'Too little stabiliser for the number of passes'],
      ['Isı ve oksijen kaynaklı zincir kopması: PP ağırlıklı olarak zincir kopmasıyla bozunur, bu yüzden her ekstrüzyon geçişi MFI’yı yükseltme eğilimindedir', 'Girdide kontrollü reolojili (peroksitli) veya yüksek akışlı enjeksiyon grade’leri', 'Geçiş sayısına göre yetersiz stabilizan'],
    ),
    down: bi(
      ['Lower-flow grades in the input (extrusion, sheet, blow-moulding or raffia grades)', 'Talc, calcium carbonate or glass from filled parts', 'Rubber-modified or copolymer parts mixed in'],
      ['Girdide daha düşük akışlı grade’ler (ekstrüzyon, levha, şişirme veya rafya grade’leri)', 'Dolgulu parçalardan gelen talk, kalsiyum karbonat veya cam', 'Karışan kauçuk modifiyeli veya kopolimer parçalar'],
    ),
    checks: bi(
      ['Ash content for fillers', 'DSC for a polyethylene melting peak', 'Compare yellowing and odour with earlier lots'],
      ['Dolgular için kül içeriği', 'Polietilen erime piki için DSC', 'Sararma ve kokuyu önceki partilerle karşılaştır'],
    ),
    relatedTests: ['mfi-mfr', 'ash-content', 'dsc', 'color-measurement'],
  },
  {
    slug: 'pe', review: d, polymers: ['pe', 'hdpe', 'ldpe', 'lldpe'],
    name: { en: 'Polyethylene (rPE)', tr: 'Polietilen (rPE)' },
    up: bi(
      ['Higher-flow grades in the input (injection-moulding caps, crates)', 'Chain scission at very high processing temperatures (less typical for PE than for PP)'],
      ['Girdide daha yüksek akışlı grade’ler (enjeksiyon kapak, kasa)', 'Çok yüksek işleme sıcaklıklarında zincir kopması (PE’de PP’ye göre daha az tipik)'],
    ),
    down: bi(
      ['Cross-linking and branching from thermo-oxidative degradation: PE tends to stiffen and lose flow, and gels appear', 'Lower-flow film, pipe or blow-moulding grades in the input', 'Fillers or pigments from coloured or filled parts'],
      ['Isıl-oksidatif bozunma kaynaklı çapraz bağlanma ve dallanma: PE akışını kaybetme eğilimindedir ve jeller oluşur', 'Girdide daha düşük akışlı film, boru veya şişirme grade’leri', 'Renkli veya dolgulu parçalardan gelen dolgu ve pigmentler'],
    ),
    checks: bi(
      ['Gel count or visual film check', 'DSC for polypropylene in the PE stream', 'Ash content'],
      ['Jel sayımı veya görsel film kontrolü', 'PE akışındaki polipropilen için DSC', 'Kül içeriği'],
    ),
    relatedTests: ['mfi-mfr', 'dsc', 'ash-content', 'rheology'],
  },
  {
    slug: 'pet', review: d, polymers: ['pet', 'pbt'],
    name: { en: 'Polyesters (rPET, PBT)', tr: 'Polyesterler (rPET, PBT)' },
    up: bi(
      ['Hydrolysis: material processed or tested without proper drying loses molecular weight', 'Thermal degradation from long residence or high temperature', 'Lower-viscosity grades (fibre or film) in a bottle stream'],
      ['Hidroliz: iyi kurutulmadan işlenen veya test edilen malzeme molekül ağırlığı kaybeder', 'Uzun kalma süresi veya yüksek sıcaklık kaynaklı ısıl bozunma', 'Şişe akışında daha düşük viskoziteli grade’ler (elyaf veya film)'],
    ),
    down: bi(
      ['Solid-state post-condensation or chain extenders used by the recycler', 'Higher-viscosity grades in the input'],
      ['Geri dönüşümcünün uyguladığı katı hal son polikondenzasyonu veya zincir uzatıcılar', 'Girdide daha yüksek viskoziteli grade’ler'],
    ),
    checks: bi(
      ['Moisture content before processing', 'Intrinsic viscosity, the usual specification for PET', 'Colour (yellowing) and acetaldehyde for food contact'],
      ['İşleme öncesi nem içeriği', 'PET için olağan spesifikasyon olan intrinsik viskozite', 'Renk (sararma) ve gıda teması için asetaldehit'],
    ),
    relatedTests: ['mfi-mfr', 'rheology', 'color-measurement', 'dsc'],
  },
  {
    slug: 'pa', review: d, polymers: ['pa6', 'pa66'],
    name: { en: 'Polyamides (rPA)', tr: 'Poliamidler (rPA)' },
    up: bi(
      ['Hydrolysis from wet processing', 'Thermal or oxidative degradation', 'Mixing PA6 into a PA66 stream (or the reverse)'],
      ['Islak işlemeden kaynaklı hidroliz', 'Isıl veya oksidatif bozunma', 'PA66 akışına PA6 karışması (veya tersi)'],
    ),
    down: bi(
      ['Post-condensation during long, hot drying', 'Glass fibre or mineral fillers from reinforced parts', 'Impact-modified grades in the input'],
      ['Uzun ve sıcak kurutmada son polikondenzasyon', 'Takviyeli parçalardan gelen cam elyaf veya mineral dolgular', 'Girdide darbe modifiyeli grade’ler'],
    ),
    checks: bi(
      ['Dry before the MFI test and record the drying', 'Ash content for glass', 'DSC to separate PA6 and PA66'],
      ['MFI testinden önce kurut ve kurutmayı kaydet', 'Cam için kül içeriği', 'PA6 ve PA66’yı ayırmak için DSC'],
    ),
    relatedTests: ['mfi-mfr', 'ash-content', 'dsc'],
  },
  {
    slug: 'styrenics-pc', review: d, polymers: ['abs', 'ps', 'pc'],
    name: { en: 'ABS, PS and PC', tr: 'ABS, PS ve PC' },
    up: bi(
      ['Chain scission of the matrix after repeated processing', 'High-flow injection grades in the input', 'For PC: hydrolysis if not dried'],
      ['Tekrarlanan işlemeden sonra matriste zincir kopması', 'Girdide yüksek akışlı enjeksiyon grade’leri', 'PC için: kurutulmazsa hidroliz'],
    ),
    down: bi(
      ['For ABS: cross-linking of the rubber phase, often seen with gels and lower impact', 'Extrusion or sheet grades in the input', 'PC/ABS blends or flame-retardant grades mixed in'],
      ['ABS için: kauçuk fazın çapraz bağlanması; çoğunlukla jel ve düşük darbe ile birlikte görülür', 'Girdide ekstrüzyon veya levha grade’leri', 'Karışan PC/ABS blendleri veya alev geciktiricili grade’ler'],
    ),
    checks: bi(
      ['FTIR for foreign polymers and blends', 'Impact strength, the most sensitive property for ABS', 'Colour and gloss against the reference'],
      ['Yabancı polimer ve blendler için FTIR', 'ABS için en hassas özellik olan darbe dayanımı', 'Referansa göre renk ve parlaklık'],
    ),
    relatedTests: ['mfi-mfr', 'ftir', 'izod', 'charpy', 'color-measurement'],
  },
];
