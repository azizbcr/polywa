import type { Bi, ReviewState } from './types';

export type CarArea = 'exterior' | 'interior' | 'under-hood';

/** A car component and the polymers it is commonly made from (qualitative association, not a ranking). */
export interface CarPart {
  key: string;
  area: CarArea;
  name: Bi<string>;
  /** Why these polymers are chosen here: the demands of the part, in plain words. */
  why: Bi<string>;
  polymers: string[];
  review: ReviewState;
}

const d = 'draft' as const;

export const CAR_AREAS: { key: CarArea; name: Bi<string> }[] = [
  { key: 'exterior', name: { en: 'Exterior', tr: 'Dış' } },
  { key: 'interior', name: { en: 'Interior', tr: 'İç' } },
  { key: 'under-hood', name: { en: 'Under the hood and chassis', tr: 'Motor bölmesi ve şasi' } },
];

export const CAR_PARTS: CarPart[] = [
  {
    key: 'bumper', area: 'exterior', review: d,
    name: { en: 'Bumper fascia', tr: 'Tampon' },
    why: {
      en: 'Large, painted part that must take knocks without cracking, also in cold weather. Impact-modified PP compounds (often with talc and rubber) are light, tough and easy to mould.',
      tr: 'Soğukta da çatlamadan darbe alması gereken, boyanan büyük bir parça. Darbe modifiyeli PP kompaundları (çoğunlukla talk ve kauçuk katkılı) hafif, tok ve kolay kalıplanır.',
    },
    polymers: ['pp', 'tpo', 'pc-abs'],
  },
  {
    key: 'headlamp', area: 'exterior', review: d,
    name: { en: 'Headlamp lens and housing', tr: 'Far camı ve gövdesi' },
    why: {
      en: 'The lens must be clear, impact resistant and coated against scratches and UV; PC is the usual choice. The housing behind it sees heat from the lamp, so heat-resistant grades are used.',
      tr: 'Far camı şeffaf ve darbeye dayanıklı olmalı, çizilme ve UV’ye karşı kaplanır; genellikle PC kullanılır. Arkasındaki gövde lambanın ısısını görür, bu yüzden ısıya dayanıklı tipler seçilir.',
    },
    polymers: ['pc', 'pbt', 'pmma'],
  },
  {
    key: 'tail-lamp', area: 'exterior', review: d,
    name: { en: 'Tail lamp lens', tr: 'Stop lambası camı' },
    why: {
      en: 'Coloured, glass-clear lenses with good weathering. PMMA keeps its clarity and colour outdoors for years.',
      tr: 'Renkli, cam gibi şeffaf ve hava koşullarına dayanıklı camlar. PMMA şeffaflığını ve rengini dış ortamda yıllarca korur.',
    },
    polymers: ['pmma', 'pc'],
  },
  {
    key: 'mirror', area: 'exterior', review: d,
    name: { en: 'Mirror housing and grille', tr: 'Ayna kapağı ve ızgara' },
    why: {
      en: 'Visible parts that must look good after years of sun. Weather-resistant ASA or painted ABS and PC/ABS give a good surface and enough toughness.',
      tr: 'Yıllarca güneş gördükten sonra da iyi görünmesi gereken parçalar. Hava koşullarına dayanıklı ASA ya da boyalı ABS ve PC/ABS iyi yüzey ve yeterli tokluk verir.',
    },
    polymers: ['asa', 'abs', 'pc-abs'],
  },
  {
    key: 'door-handle', area: 'exterior', review: d,
    name: { en: 'Door handle mechanism', tr: 'Kapı kolu mekanizması' },
    why: {
      en: 'Small load-bearing and sliding parts that must stay stiff and wear little. Glass-filled PA and POM are common.',
      tr: 'Rijit kalması ve az aşınması gereken küçük, yük taşıyan ve kayan parçalar. Cam elyaflı PA ve POM yaygındır.',
    },
    polymers: ['pa6', 'pom'],
  },
  {
    key: 'seals', area: 'exterior', review: d,
    name: { en: 'Door and window seals', tr: 'Kapı ve cam fitilleri' },
    why: {
      en: 'Soft profiles that must stay elastic in heat and cold and resist ozone. EPDM rubber is the classic choice; thermoplastic elastomers are used where recycling and lower weight matter.',
      tr: 'Sıcakta ve soğukta elastik kalması, ozona dayanması gereken yumuşak profiller. Klasik seçim EPDM kauçuktur; geri dönüşüm ve hafiflik önemli olduğunda termoplastik elastomerler kullanılır.',
    },
    polymers: ['epdm', 'tpe'],
  },
  {
    key: 'dashboard', area: 'interior', review: d,
    name: { en: 'Dashboard (instrument panel)', tr: 'Gösterge paneli' },
    why: {
      en: 'Large part that sits behind the windscreen in full sun, must not rattle or smell, and must let the passenger airbag open cleanly. Filled PP carriers with soft TPO or PU skins are typical.',
      tr: 'Ön camın arkasında tam güneşte duran, tıkırdamaması ve koku yapmaması, yolcu hava yastığının temiz açılmasına izin vermesi gereken büyük parça. Dolgulu PP taşıyıcı üzerine yumuşak TPO veya PU kaplama tipiktir.',
    },
    polymers: ['pp', 'pc-abs', 'tpo', 'pur'],
  },
  {
    key: 'seats', area: 'interior', review: d,
    name: { en: 'Seats', tr: 'Koltuklar' },
    why: {
      en: 'Comfort comes from flexible PU foam; covers are usually PET fabric or PVC/PU artificial leather. Plastic back shells and side trims are often PP.',
      tr: 'Konforu esnek PU köpük sağlar; kaplamalar genellikle PET kumaş ya da PVC/PU suni deridir. Plastik sırt kabukları ve yan kaplamalar çoğunlukla PP’dir.',
    },
    polymers: ['pur', 'pet', 'pvc', 'pp'],
  },
  {
    key: 'door-panel', area: 'interior', review: d,
    name: { en: 'Door panels and trim', tr: 'Kapı döşemeleri ve trimler' },
    why: {
      en: 'Big, textured parts made in large numbers, so cost and low weight count. PP compounds dominate; ABS or PC/ABS where a harder, paintable surface is wanted.',
      tr: 'Çok sayıda üretilen büyük, dokulu parçalar; bu yüzden maliyet ve hafiflik öne çıkar. PP kompaundları baskındır; daha sert ve boyanabilir yüzey istenen yerlerde ABS veya PC/ABS.',
    },
    polymers: ['pp', 'abs', 'pc-abs'],
  },
  {
    key: 'carpet', area: 'interior', review: d,
    name: { en: 'Carpets and headliner', tr: 'Halı ve tavan döşemesi' },
    why: {
      en: 'Fibres must resist wear and keep their look; PA and PET fibres are common, PP for lower cost. Headliners combine fabric with light foam or fibre layers.',
      tr: 'Lifler aşınmaya dayanmalı ve görünüşünü korumalı; PA ve PET lifler yaygındır, daha düşük maliyet için PP. Tavan döşemeleri kumaşı hafif köpük veya lif katmanlarıyla birleştirir.',
    },
    polymers: ['pa6', 'pet', 'pp'],
  },
  {
    key: 'intake', area: 'under-hood', review: d,
    name: { en: 'Air intake manifold', tr: 'Emme manifoldu' },
    why: {
      en: 'Replaced cast aluminium in many engines: glass-fibre PA is lighter, has smoother walls for airflow and handles the heat and pressure pulses, often joined by welding two halves.',
      tr: 'Birçok motorda döküm alüminyumun yerini aldı: cam elyaflı PA daha hafiftir, hava akışı için daha pürüzsüz duvarlar verir, ısıya ve basınç darbelerine dayanır; çoğunlukla iki yarı kaynakla birleştirilir.',
    },
    polymers: ['pa66', 'pa6'],
  },
  {
    key: 'engine-cover', area: 'under-hood', review: d,
    name: { en: 'Engine cover and radiator end tanks', tr: 'Motor kapağı ve radyatör su depoları' },
    why: {
      en: 'Hot, wet and in contact with coolant for years. Glass-filled PA66 is the standard; PPA or PPS where it gets even hotter.',
      tr: 'Yıllarca sıcak, nemli ve soğutma sıvısıyla temas halinde. Standart malzeme cam elyaflı PA66’dır; daha sıcak yerlerde PPA veya PPS.',
    },
    polymers: ['pa66', 'ppa', 'pps'],
  },
  {
    key: 'connectors', area: 'under-hood', review: d,
    name: { en: 'Electrical connectors and sensors', tr: 'Elektrik konnektörleri ve sensörler' },
    why: {
      en: 'Thin walls, precise latches, good electrical insulation and dimensional stability in heat. PBT and PA are the workhorses, often flame retardant.',
      tr: 'İnce cidarlar, hassas kilit dilleri, iyi elektrik yalıtımı ve ısıda boyut kararlılığı. Temel malzemeler PBT ve PA’dır, çoğunlukla alev geciktiricilidir.',
    },
    polymers: ['pbt', 'pa66', 'pps'],
  },
  {
    key: 'fuel', area: 'under-hood', review: d,
    name: { en: 'Fuel tank and fuel system', tr: 'Yakıt deposu ve yakıt sistemi' },
    why: {
      en: 'Blow-moulded HDPE tanks with a barrier layer (often EVOH) to stop fuel vapour escaping. Pump and valve parts that touch fuel are often POM.',
      tr: 'Yakıt buharının kaçmasını önleyen bir bariyer katmanlı (çoğunlukla EVOH) şişirme HDPE depolar. Yakıtla temas eden pompa ve valf parçaları çoğunlukla POM’dur.',
    },
    polymers: ['hdpe', 'pom'],
  },
  {
    key: 'wheel-arch', area: 'under-hood', review: d,
    name: { en: 'Wheel arch liners and underbody shields', tr: 'Çamurluk davlumbazı ve alt muhafazalar' },
    why: {
      en: 'Stone chips, water, salt and mud: the part must be tough and cheap. PP and PE, sometimes as fibre felts for noise damping.',
      tr: 'Taş darbesi, su, tuz ve çamur: parça tok ve ucuz olmalı. PP ve PE, bazen ses yalıtımı için lif keçe olarak.',
    },
    polymers: ['pp', 'hdpe'],
  },
  {
    key: 'cables', area: 'under-hood', review: d,
    name: { en: 'Wiring harness and cable insulation', tr: 'Kablo demeti ve kablo yalıtımı' },
    why: {
      en: 'Kilometres of wire in a modern car. PVC is common for general wiring; cross-linked PE and other heat-resistant insulations near the engine and in high-voltage cables of electric cars.',
      tr: 'Modern bir otomobilde kilometrelerce kablo bulunur. Genel kablolamada PVC yaygındır; motora yakın yerlerde ve elektrikli araçların yüksek gerilim kablolarında çapraz bağlı PE ve diğer ısıya dayanıklı yalıtımlar kullanılır.',
    },
    polymers: ['pvc', 'pe-x'],
  },
];
