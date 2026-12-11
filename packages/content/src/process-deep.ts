import type { Bi, ReviewState } from './types';
import { ROTO_DEEP, COMPRESSION_DEEP, TRANSFER_DEEP, COMPOSITE_DEEP } from './process-deep-2';

/** A machine section shown on the interactive line drawing; `key` matches the drawing's hotspot. */
export interface LinePart {
  key: string;
  name: Bi<string>;
  does: Bi<string>;
  watch: Bi<string>;
}

export interface ProcessSetting {
  key: string;
  name: Bi<string>;
  affects: Bi<string>;
  tooHigh: Bi<string>;
  tooLow: Bi<string>;
}

export interface ProcessProduct {
  key: string;
  name: Bi<string>;
  how: Bi<string>;
  /** Polymer slugs commonly used (qualitative association). */
  polymers: string[];
}

/** Long-form guide for a major process: what the person sees on the shop floor, in order. */
export interface ProcessDeepDive {
  slug: string;
  review: ReviewState;
  lead: Bi<string>;
  parts: LinePart[];
  /** Screw zones for extrusion, cycle phases for moulding. Title and lead override the default heading. */
  stages: { key: string; name: Bi<string>; does: Bi<string> }[];
  stagesTitle?: Bi<string>;
  /** Section headings that differ from the page defaults (which are written for extrusion). */
  headings?: Partial<Record<'line' | 'lineHint' | 'startup' | 'compare' | 'defects', Bi<string>>>;
  /** Intro under the machine drawing heading; the page has a default. */
  lineLead?: Bi<string>;
  stagesLead?: Bi<string>;
  /** Intro under the products heading; the page default is written for extrusion. */
  productsLead?: Bi<string>;
  settings: ProcessSetting[];
  products: ProcessProduct[];
  startup: Bi<string[]>;
  compare: { aspect: Bi<string>; a: Bi<string>; b: Bi<string> }[];
  compareHeads: { a: Bi<string>; b: Bi<string> };
}

const d = 'draft' as const;

export const EXTRUSION_DEEP: ProcessDeepDive = {
  slug: 'extrusion',
  review: 'reviewed',
  lead: {
    en: 'Pellets go in at one end, a continuous pipe, profile, sheet or film comes out at the other. Everything in between is about one thing: a steady, evenly mixed melt at the die.',
    tr: 'Bir uçtan granül girer, diğer uçtan kesintisiz boru, profil, levha ya da film çıkar. Aradaki her şeyin amacı tek: kalıba sabit debili, homojen bir eriyik ulaştırmak.',
  },
  parts: [
    {
      key: 'hopper',
      name: { en: 'Hopper and feed throat', tr: 'Besleme hunisi ve boğaz' },
      does: {
        en: 'Holds dried pellets, masterbatch and regrind and lets them fall onto the screw. The feed throat is water-cooled so pellets do not stick before they reach the screw.',
        tr: 'Kurutulmuş granülü, masterbatch’i ve kırmayı tutar ve vidaya düşürür. Boğaz su ile soğutulur; böylece granül vidaya ulaşmadan yapışmaz.',
      },
      watch: {
        en: 'Bridging in the hopper or a feed throat that runs too warm starves the screw and the output starts to surge.',
        tr: 'Hunide köprüleşme ya da fazla ısınan boğaz vidayı aç bırakır ve çıkış dalgalanmaya başlar.',
      },
    },
    {
      key: 'barrel',
      name: { en: 'Barrel and heater bands', tr: 'Kovan ve ısıtıcı bantlar' },
      does: {
        en: 'A thick steel tube around the screw, split into heating zones that are set to rise from the feed end to the die. Fans or water take heat away when shear makes too much.',
        tr: 'Vidayı saran kalın çelik boru. Besleme ucundan kalıba doğru yükselecek şekilde ayarlanan ısıtma bölgelerine ayrılır. Kesme ısısı fazla geldiğinde fanlar veya su ısıyı alır.',
      },
      watch: {
        en: 'Most of the melting energy comes from the screw turning, not from the heaters. A zone that keeps cooling is a sign of too much shear heat.',
        tr: 'Eritme enerjisinin büyük kısmı ısıtıcılardan değil, dönen vidanın sürtünmesinden gelir. Sürekli soğutma yapan bir bölge, kesme ısısının fazla olduğunu gösterir.',
      },
    },
    {
      key: 'screw',
      name: { en: 'Screw', tr: 'Vida' },
      does: {
        en: 'Turns continuously and does three jobs one after another: carries the solid pellets forward, melts them by compression and shear, then pumps an even melt to the die.',
        tr: 'Sürekli döner ve üç işi art arda yapar: katı granülü ileri taşır, sıkıştırma ve kesmeyle eritir, ardından homojen eriyiği kalıba pompalar.',
      },
      watch: {
        en: 'Screw design is matched to the polymer. A screw built for PE can overheat PVC; a worn screw loses output and mixes poorly.',
        tr: 'Vida tasarımı polimere göre seçilir. PE için yapılmış bir vida PVC’yi aşırı ısıtabilir; aşınmış vida kapasite kaybeder ve iyi karıştırmaz.',
      },
    },
    {
      key: 'screen',
      name: { en: 'Breaker plate and screen pack', tr: 'Delikli plaka ve elek paketi' },
      does: {
        en: 'Fine wire screens backed by a perforated plate catch dirt and unmelted particles, and add back pressure that improves mixing.',
        tr: 'Delikli bir plakanın desteklediği ince tel elekler kiri ve erimemiş parçacıkları tutar; ayrıca karışımı iyileştiren bir karşı basınç oluşturur.',
      },
      watch: {
        en: 'As screens clog, head pressure climbs and output drops. Recycled material clogs screens faster, so screen changers are used.',
        tr: 'Elekler tıkandıkça kafa basıncı yükselir, çıkış düşer. Geri dönüştürülmüş malzeme elekleri daha hızlı tıkar; bu yüzden elek değiştiriciler kullanılır.',
      },
    },
    {
      key: 'die',
      name: { en: 'Die', tr: 'Kalıp (düze)' },
      does: {
        en: 'Gives the melt its cross-section: a ring for pipe, a slot for sheet, a shaped opening for profiles. Its channels are designed so the melt leaves at the same speed everywhere.',
        tr: 'Eriyiğe kesitini verir: boru için halka, levha için yarık, profil için şekilli bir ağız. Kanalları, eriyik her noktadan aynı hızla çıkacak şekilde tasarlanır.',
      },
      watch: {
        en: 'The melt swells as it leaves the die, so the die opening is not the final size. Uneven die temperature gives uneven wall thickness.',
        tr: 'Eriyik kalıptan çıkarken şişer; bu yüzden kalıp ağzı son ölçü değildir. Kalıpta düzensiz sıcaklık, düzensiz et kalınlığı verir.',
      },
    },
    {
      key: 'calibrator',
      name: { en: 'Calibrator and vacuum tank', tr: 'Kalibratör ve vakum tankı' },
      does: {
        en: 'For pipe and profiles: the still-soft extrudate is pulled against a sizing sleeve by vacuum, which fixes the outer dimensions while it starts to cool.',
        tr: 'Boru ve profil için: henüz yumuşak olan ürün vakumla bir ölçü kovanına çekilir; soğumaya başlarken dış ölçüsü burada sabitlenir.',
      },
      watch: {
        en: 'Too little vacuum or water gives oval pipe and dimension drift; too much drag can tear the surface.',
        tr: 'Yetersiz vakum ya da su ovallik ve ölçü kaymasına yol açar; fazla sürtünme yüzeyi yırtabilir.',
      },
    },
    {
      key: 'bath',
      name: { en: 'Cooling bath', tr: 'Soğutma banyosu' },
      does: {
        en: 'Water spray or a water trough takes the heat out until the product is stiff enough to be gripped. Sheet uses chilled rolls, film uses air instead.',
        tr: 'Su püskürtme ya da su teknesi, ürün tutulabilecek kadar sertleşene dek ısıyı alır. Levhada soğutulmuş merdaneler, filmde hava kullanılır.',
      },
      watch: {
        en: 'Thick walls cool from the outside in; cooling too hard locks in stress and can cause warping or voids inside.',
        tr: 'Kalın etler dıştan içe soğur; çok sert soğutma iç gerilmeyi dondurur, çarpılma veya iç boşluk yapabilir.',
      },
    },
    {
      key: 'puller',
      name: { en: 'Haul-off (puller)', tr: 'Çekici (haul-off)' },
      does: {
        en: 'Belts or caterpillar tracks grip the cooled product and pull it at a steady speed. Pulling faster than the melt leaves the die stretches it thinner.',
        tr: 'Bantlar ya da paletler soğumuş ürünü kavrar ve sabit hızla çeker. Eriyiğin kalıptan çıkış hızından daha hızlı çekmek ürünü inceltir.',
      },
      watch: {
        en: 'Any slip or speed ripple at the puller shows up as wall thickness changing along the length.',
        tr: 'Çekicideki her kayma ya da hız dalgalanması, boy boyunca değişen et kalınlığı olarak ürüne yansır.',
      },
    },
    {
      key: 'cutter',
      name: { en: 'Cutter or winder', tr: 'Kesici veya sarıcı' },
      does: {
        en: 'A saw or knife cuts rigid products to length on the move; film, cable and flexible tube are wound onto reels instead.',
        tr: 'Testere ya da bıçak, sert ürünleri hareket halindeyken boyuna keser; film, kablo ve esnek hortum ise makaraya sarılır.',
      },
      watch: {
        en: 'The cut is where length and squareness are measured, so it is also where most dimensional checks happen.',
        tr: 'Boy ve diklik kesimde ölçülür; bu yüzden ölçü kontrollerinin çoğu bu noktada yapılır.',
      },
    },
  ],
  stages: [
    {
      key: 'feed',
      name: { en: 'Feed zone', tr: 'Besleme bölgesi' },
      does: {
        en: 'Deep flights carry solid pellets forward. Friction against the barrel, not against the screw, is what pushes them.',
        tr: 'Derin kanallar katı granülü ileri taşır. Granülü iten şey vidaya değil, kovan duvarına olan sürtünmedir.',
      },
    },
    {
      key: 'compression',
      name: { en: 'Compression (transition) zone', tr: 'Sıkıştırma (geçiş) bölgesi' },
      does: {
        en: 'The channel gets shallower. Pellets are squeezed together, air is pushed back towards the hopper and a thin melt film forms on the barrel wall and grows until the solids are gone.',
        tr: 'Kanal sığlaşır. Granüller sıkışır, hava huniye doğru geri itilir; kovan duvarında ince bir eriyik tabakası oluşur ve katı kalmayana dek büyür.',
      },
    },
    {
      key: 'metering',
      name: { en: 'Metering zone', tr: 'Dozaj (ölçüm) bölgesi' },
      does: {
        en: 'Shallow, constant flights pump the melt at a steady rate and even out its temperature. Mixing sections are often placed here.',
        tr: 'Sığ ve sabit kanallar eriyiği düzenli bir debiyle pompalar ve sıcaklığını eşitler. Karıştırma elemanları çoğunlukla buraya konur.',
      },
    },
  ],
  settings: [
    {
      key: 'barrel-profile',
      name: { en: 'Barrel temperature profile', tr: 'Kovan sıcaklık profili' },
      affects: {
        en: 'Where the polymer melts along the screw and how hot the melt reaches the die.',
        tr: 'Polimerin vida boyunca nerede eridiğini ve kalıba ne sıcaklıkta ulaştığını belirler.',
      },
      tooHigh: {
        en: 'Degradation, black specks, gels, low melt strength, sagging profile.',
        tr: 'Bozunma, siyah noktalar, jeller, düşük eriyik mukavemeti, sarkan profil.',
      },
      tooLow: {
        en: 'Unmelted particles, high head pressure, rough surface, motor overload.',
        tr: 'Erimemiş parçacıklar, yüksek kafa basıncı, pürüzlü yüzey, motorun zorlanması.',
      },
    },
    {
      key: 'screw-speed',
      name: { en: 'Screw speed', tr: 'Vida devri' },
      affects: {
        en: 'Output, and also shear heat: a faster screw makes the melt hotter even with the same heater settings.',
        tr: 'Kapasiteyi ve kesme ısısını belirler: aynı ısıtıcı ayarlarında bile hızlı vida eriyiği daha çok ısıtır.',
      },
      tooHigh: {
        en: 'Melt overheating, poor melting (solids reach the die), surging, melt fracture.',
        tr: 'Eriyiğin aşırı ısınması, eksik erime (katı parçacığın kalıba ulaşması), dalgalanma, eriyik kırılması.',
      },
      tooLow: {
        en: 'Low output and long residence time, which can degrade heat-sensitive polymers such as PVC.',
        tr: 'Düşük kapasite ve uzun bekleme süresi; PVC gibi ısıya hassas polimerler bozunabilir.',
      },
    },
    {
      key: 'head-pressure',
      name: { en: 'Head (melt) pressure', tr: 'Kafa (eriyik) basıncı' },
      affects: {
        en: 'Read before the die. A steady value means steady output; a rising trend usually means the screens are clogging.',
        tr: 'Kalıptan önce okunur. Sabit değer sabit çıkış demektir; yükselen eğilim genellikle eleklerin tıkandığını gösterir.',
      },
      tooHigh: {
        en: 'Rupture-disc or alarm trip, more shear heat, lower output. Find the cause (cold zone, clogged screen) before raising heat.',
        tr: 'Patlama diski veya alarm devreye girer, kesme ısısı artar, kapasite düşer. Isıyı artırmadan önce nedeni (soğuk bölge, tıkalı elek) bul.',
      },
      tooLow: {
        en: 'Poor mixing and an unstable melt front at the die.',
        tr: 'Zayıf karışım ve kalıpta kararsız eriyik akışı.',
      },
    },
    {
      key: 'haul-off',
      name: { en: 'Haul-off speed', tr: 'Çekici hızı' },
      affects: {
        en: 'Final wall thickness and diameter together with output. Output and haul-off speed are always changed together.',
        tr: 'Kapasiteyle birlikte son et kalınlığını ve çapı belirler. Kapasite ve çekici hızı her zaman birlikte değiştirilir.',
      },
      tooHigh: {
        en: 'Thin walls, high orientation in the pulling direction, possible tearing.',
        tr: 'İnce et, çekme yönünde yüksek yönlenme, yırtılma riski.',
      },
      tooLow: {
        en: 'Thick walls and the melt piling up between die and calibrator.',
        tr: 'Kalın et ve eriyiğin kalıp ile kalibratör arasında yığılması.',
      },
    },
    {
      key: 'cooling',
      name: { en: 'Cooling', tr: 'Soğutma' },
      affects: {
        en: 'Line speed limit, crystallinity of semi-crystalline polymers, residual stress and straightness.',
        tr: 'Hat hızının sınırını, yarı kristal polimerlerde kristalliği, iç gerilmeyi ve doğrusallığı belirler.',
      },
      tooHigh: {
        en: 'Frozen-in stress, bowing, voids in thick sections.',
        tr: 'Donmuş iç gerilme, eğrilme, kalın kesitlerde boşluk.',
      },
      tooLow: {
        en: 'Product still soft at the puller: flattening, oval shape, marks from the belts.',
        tr: 'Ürün çekiciye yumuşak ulaşır: yassılma, ovallik, bant izleri.',
      },
    },
  ],
  products: [
    {
      key: 'pipe',
      name: { en: 'Pipe', tr: 'Boru' },
      how: {
        en: 'Annular die, vacuum sizing sleeve, long spray tanks, caterpillar haul-off and a planetary saw.',
        tr: 'Halka kalıp, vakumlu ölçü kovanı, uzun püskürtmeli tanklar, paletli çekici ve planet testere.',
      },
      polymers: ['hdpe', 'pp', 'pvc'],
    },
    {
      key: 'profile',
      name: { en: 'Window and technical profiles', tr: 'Pencere ve teknik profiller' },
      how: {
        en: 'A shaped die followed by a row of dry and wet calibrators that hold the hollow chambers in shape.',
        tr: 'Şekilli kalıbı, içi boş odacıkları biçimde tutan bir dizi kuru ve ıslak kalibratör izler.',
      },
      polymers: ['pvc'],
    },
    {
      key: 'sheet',
      name: { en: 'Sheet', tr: 'Levha' },
      how: {
        en: 'A wide flat die feeds a stack of polished, temperature-controlled rolls that set thickness and surface.',
        tr: 'Geniş yassı kalıp, kalınlığı ve yüzeyi belirleyen parlatılmış, sıcaklık kontrollü merdanelere besler.',
      },
      polymers: ['ps', 'pp', 'pet', 'pmma', 'pc'],
    },
    {
      key: 'blown-film',
      name: { en: 'Blown film', tr: 'Şişirme film' },
      how: {
        en: 'Melt leaves a ring die upwards, air inflates it into a bubble, a cooling ring sets it, and nip rolls flatten it for winding.',
        tr: 'Eriyik halka kalıptan yukarı çıkar, hava onu bir balon gibi şişirir, soğutma halkası dondurur, sıkıştırma merdaneleri yassılaştırıp sarıma gönderir.',
      },
      polymers: ['ldpe', 'lldpe', 'hdpe'],
    },
    {
      key: 'cast-film',
      name: { en: 'Cast film', tr: 'Döküm (cast) film' },
      how: {
        en: 'A flat die pours a thin curtain of melt onto a chilled roll; fast cooling gives good clarity.',
        tr: 'Yassı kalıp ince bir eriyik perdesini soğutulmuş merdaneye döker; hızlı soğuma iyi şeffaflık verir.',
      },
      polymers: ['pp', 'lldpe', 'pet'],
    },
    {
      key: 'cable',
      name: { en: 'Cable and wire coating', tr: 'Kablo ve tel kaplama' },
      how: {
        en: 'A crosshead die turns the melt sideways and wraps it around a conductor that runs through the die.',
        tr: 'Çapraz kafa kalıp eriyiği yana çevirir ve kalıbın içinden geçen iletkenin etrafına sarar.',
      },
      polymers: ['pvc', 'ldpe', 'tpe'],
    },
  ],
  startup: {
    en: [
      'Heat all zones to set point and let them soak so the melt left inside from the last run is fully molten.',
      'Check the screen pack, the die bolts and that the pressure sensor and rupture disc are fitted.',
      'Start the screw at low speed and purge until clean, even melt comes out.',
      'Thread the extrudate through the calibrator, bath and haul-off at low speed.',
      'Raise screw speed and haul-off speed together in small steps, watching head pressure and motor load.',
      'Measure the product, then fine-tune temperatures, vacuum and haul-off until it is in tolerance.',
    ],
    tr: [
      'Tüm bölgeleri ayar sıcaklığına getir ve önceki üretimden içeride kalan eriyiğin tamamen erimesi için bekle.',
      'Elek paketini, kalıp cıvatalarını, basınç sensörünü ve patlama diskinin takılı olduğunu kontrol et.',
      'Vidayı düşük devirde başlat ve temiz, düzgün eriyik gelene kadar boşalt (pürj).',
      'Ürünü düşük hızda kalibratörden, banyodan ve çekiciden geçir.',
      'Vida devrini ve çekici hızını küçük adımlarla birlikte artır; kafa basıncını ve motor yükünü izle.',
      'Ürünü ölç, ardından tolerans içine girene kadar sıcaklıkları, vakumu ve çekici hızını ince ayarla.',
    ],
  },
  compareHeads: {
    a: { en: 'Single screw', tr: 'Tek vida' },
    b: { en: 'Twin screw (co-rotating)', tr: 'Çift vida (aynı yöne dönen)' },
  },
  compare: [
    {
      aspect: { en: 'Main job', tr: 'Ana iş' },
      a: { en: 'Melting and pumping a ready compound into a product', tr: 'Hazır bir karışımı eritip ürüne pompalamak' },
      b: { en: 'Mixing: fillers, fibres, additives, colour (compounding)', tr: 'Karıştırma: dolgu, elyaf, katkı, renk (kompaundlama)' },
    },
    {
      aspect: { en: 'Feeding', tr: 'Besleme' },
      a: { en: 'Flood-fed: the hopper is kept full', tr: 'Dolu besleme: huni hep dolu tutulur' },
      b: { en: 'Starve-fed by dosing units; output is set by the feeders', tr: 'Dozajlayıcılarla aç besleme; kapasiteyi dozajlayıcılar belirler' },
    },
    {
      aspect: { en: 'Mixing', tr: 'Karışım' },
      a: { en: 'Limited; mixing sections help', tr: 'Sınırlı; karıştırma elemanları yardımcı olur' },
      b: { en: 'Strong and adjustable through the screw element layout', tr: 'Güçlü ve vida eleman dizilimiyle ayarlanabilir' },
    },
    {
      aspect: { en: 'Degassing', tr: 'Gaz alma' },
      a: { en: 'Possible with a vented two-stage screw', tr: 'Havalandırmalı iki kademeli vidayla mümkün' },
      b: { en: 'Easy, one or more vacuum vents', tr: 'Kolay, bir ya da daha fazla vakum çıkışı' },
    },
    {
      aspect: { en: 'Typical use', tr: 'Tipik kullanım' },
      a: { en: 'Pipe, profile, sheet, film, cable', tr: 'Boru, profil, levha, film, kablo' },
      b: { en: 'Pellet production, masterbatch, recycling, rigid PVC (counter-rotating)', tr: 'Granül üretimi, masterbatch, geri dönüşüm, sert PVC (ters yöne dönen)' },
    },
  ],
};

export const INJECTION_DEEP: ProcessDeepDive = {
  slug: 'injection-molding',
  review: 'reviewed',
  headings: {
    line: { en: 'Meet the machine', tr: 'Makineyi tanı' },
    lineHint: { en: 'The drawing is schematic; real machines differ in size, clamp type and layout.', tr: 'Çizim temsilidir; gerçek makinelerin boyutu, kapama tipi ve yerleşimi farklıdır.' },
    startup: { en: 'Setting up a new mould', tr: 'Yeni bir kalıbı devreye alma' },
    compare: { en: 'Cold runner or hot runner?', tr: 'Soğuk yolluk mu, sıcak yolluk mu?' },
    defects: { en: 'Common injection moulding defects', tr: 'Enjeksiyonda sık görülen hatalar' },
  },
  lineLead: {
    en: 'A toggle-clamp injection moulding machine running one full cycle. Tap a number to see what each part does and what to watch.',
    tr: 'Mafsallı kapama üniteli bir enjeksiyon makinesi tam bir çevrimi oynatıyor. Numaralara dokun, her parçanın ne işe yaradığını ve nelere dikkat edileceğini gör.',
  },
  lead: {
    en: 'A screw melts a measured shot, pushes it into a closed steel mould, holds it under pressure while it shrinks, then the mould opens and the part drops out. The same cycle repeats every few seconds, thousands of times a day.',
    tr: 'Vida ölçülü bir atımı eritir, kapalı çelik kalıba basar, çekerken basınç altında tutar; sonra kalıp açılır ve parça düşer. Aynı çevrim birkaç saniyede bir, günde binlerce kez tekrarlanır.',
  },
  parts: [
    {
      key: 'hopper',
      name: { en: 'Hopper and dryer', tr: 'Huni ve kurutucu' },
      does: {
        en: 'Feeds pellets into the barrel. For hygroscopic polymers such as PA, PC, PET or PBT a dryer sits on top or beside the machine and keeps the material dry until it enters the throat.',
        tr: 'Granülü kovana besler. PA, PC, PET veya PBT gibi nem çeken polimerlerde makinenin üstünde ya da yanında bir kurutucu bulunur ve malzemeyi boğaza girene kadar kuru tutar.',
      },
      watch: {
        en: 'Wet material gives silver streaks, bubbles and brittle parts, and the damage is done before the defect is visible.',
        tr: 'Nemli malzeme gümüş çizgi, kabarcık ve kırılgan parça verir; hasar, hata görünür olmadan önce oluşur.',
      },
    },
    {
      key: 'barrel',
      name: { en: 'Barrel and heater bands', tr: 'Kovan ve ısıtıcı bantlar' },
      does: {
        en: 'Holds the screw and is heated in several zones. Unlike extrusion, the melt waits in the barrel between shots, so residence time matters.',
        tr: 'Vidayı taşır ve birkaç bölgede ısıtılır. Ekstrüzyondan farklı olarak eriyik atımlar arasında kovanda bekler; bu yüzden bekleme süresi önemlidir.',
      },
      watch: {
        en: 'A small shot in a large barrel keeps the melt hot for many cycles and can degrade it: black specks, discolouration, gas.',
        tr: 'Büyük kovanda küçük atım, eriyiği birçok çevrim boyunca sıcakta tutar ve bozabilir: siyah noktalar, renk değişimi, gaz.',
      },
    },
    {
      key: 'screw',
      name: { en: 'Reciprocating screw', tr: 'İleri geri hareketli vida' },
      does: {
        en: 'While the part cools, the screw turns and pulls back, collecting the next shot in front of its tip. Then it stops turning and moves forward like a plunger to inject. A check ring at the tip stops melt flowing backwards.',
        tr: 'Parça soğurken vida döner ve geri çekilerek bir sonraki atımı ucunun önünde toplar. Sonra dönmeyi bırakır ve bir piston gibi ileri giderek enjekte eder. Uçtaki çek valf eriyiğin geri kaçmasını önler.',
      },
      watch: {
        en: 'A worn check ring lets melt leak back: the cushion drifts and shots vary from cycle to cycle.',
        tr: 'Aşınmış çek valf eriyiği geri kaçırır: yastık kayar ve atımlar çevrimden çevrime değişir.',
      },
    },
    {
      key: 'nozzle',
      name: { en: 'Nozzle', tr: 'Meme (nozul)' },
      does: {
        en: 'The heated tip of the barrel that presses against the mould’s sprue bushing and passes the melt into the mould.',
        tr: 'Kovanın ısıtılmış ucu; kalıbın yolluk burcuna dayanır ve eriyiği kalıba aktarır.',
      },
      watch: {
        en: 'Too cold and it freezes off (a cold slug enters the part); too hot and it drools or strings between shots.',
        tr: 'Fazla soğuksa donar (parçaya soğuk tıkaç girer); fazla sıcaksa atımlar arasında akıtır veya iplik çeker.',
      },
    },
    {
      key: 'mould',
      name: { en: 'Mould: sprue, runner, gate, cavity', tr: 'Kalıp: yolluk, dağıtıcı, giriş, göz' },
      does: {
        en: 'Melt travels down the sprue, along the runners and through a small gate into the cavity, which has the shape of the part. The two mould halves meet at the parting line.',
        tr: 'Eriyik yolluktan iner, dağıtıcı kanallardan geçer ve küçük bir girişten parçanın şeklindeki kalıp gözüne dolar. İki kalıp yarısı ayırma çizgisinde birleşir.',
      },
      watch: {
        en: 'Gate position decides where weld lines form and which area is packed last. Vents let the trapped air out; blocked vents cause burn marks and short shots.',
        tr: 'Girişin yeri, birleşme izlerinin nerede oluşacağını ve en son hangi bölgenin ütüleneceğini belirler. Hava tahliyeleri sıkışan havayı dışarı atar; tıkalı tahliye yanık izi ve eksik baskı yapar.',
      },
    },
    {
      key: 'cooling',
      name: { en: 'Cooling channels', tr: 'Soğutma kanalları' },
      does: {
        en: 'Water or oil runs through drilled channels in both halves and takes the heat out of the part. Cooling is usually the longest phase of the cycle.',
        tr: 'Her iki kalıp yarısındaki delinmiş kanallardan su veya yağ geçer ve parçanın ısısını alır. Soğutma genellikle çevrimin en uzun fazıdır.',
      },
      watch: {
        en: 'If one half runs warmer than the other, the part shrinks unevenly and warps once it is out of the mould.',
        tr: 'Bir yarı diğerinden sıcak çalışırsa parça düzensiz çeker ve kalıptan çıktıktan sonra çarpılır.',
      },
    },
    {
      key: 'clamp',
      name: { en: 'Clamp unit (toggle)', tr: 'Kapama ünitesi (mafsal)' },
      does: {
        en: 'Opens and closes the mould and holds it shut during injection. A toggle linkage straightens out when the mould closes, multiplying the force of a small cylinder; tie bars carry the load.',
        tr: 'Kalıbı açar, kapatır ve enjeksiyon sırasında kapalı tutar. Mafsallı bağlantı kalıp kapanırken düzleşir ve küçük bir silindirin kuvvetini katlar; yükü kolonlar taşır.',
      },
      watch: {
        en: 'Too little clamp force for the projected area gives flash; far more than needed wears the mould and the machine.',
        tr: 'İzdüşüm alanına göre yetersiz kapama kuvveti çapak yapar; gerekenden çok fazlası kalıbı ve makineyi yıpratır.',
      },
    },
    {
      key: 'ejector',
      name: { en: 'Ejector system', tr: 'İtici sistemi' },
      does: {
        en: 'When the mould opens, the part stays on the core side. An ejector plate pushes pins or a stripper plate forward and the part falls onto a conveyor or is picked by a robot.',
        tr: 'Kalıp açıldığında parça maça tarafında kalır. İtici plakası pimleri ya da sıyırıcı plakayı ileri iter; parça konveyöre düşer veya robot tarafından alınır.',
      },
      watch: {
        en: 'Ejecting too early or too fast leaves white stress marks or deforms the part; too little draft angle makes the part stick.',
        tr: 'Erken veya hızlı itme beyaz gerilme izleri bırakır ya da parçayı deforme eder; yetersiz kalıp çıkma açısı parçanın yapışmasına yol açar.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'The six phases repeat in a loop. The animation above runs the same loop; plasticising happens at the same time as cooling.',
    tr: 'Altı faz döngü halinde tekrarlanır. Yukarıdaki animasyon aynı döngüyü oynatır; plastikleştirme soğutmayla aynı anda yapılır.',
  },
  stages: [
    {
      key: 'close',
      name: { en: 'Close and lock', tr: 'Kapama ve kilitleme' },
      does: {
        en: 'The moving platen closes the mould quickly, slows down just before contact (mould protection) and then builds full clamp force.',
        tr: 'Hareketli tabla kalıbı hızla kapatır, temasa yakın yavaşlar (kalıp koruma) ve ardından tam kapama kuvvetini uygular.',
      },
    },
    {
      key: 'inject',
      name: { en: 'Injection (filling)', tr: 'Enjeksiyon (dolum)' },
      does: {
        en: 'The screw moves forward under speed control and fills most of the cavity. Fill speed affects surface finish, weld lines and how much the melt is sheared.',
        tr: 'Vida hız kontrollü olarak ileri gider ve kalıp gözünün büyük kısmını doldurur. Dolum hızı yüzey kalitesini, birleşme izlerini ve eriyiğin ne kadar kesmeye uğradığını etkiler.',
      },
    },
    {
      key: 'hold',
      name: { en: 'Switch-over and holding', tr: 'Geçiş ve ütüleme' },
      does: {
        en: 'Just before the cavity is full the machine switches to pressure control. Holding pressure packs in more melt as the part shrinks, until the gate freezes.',
        tr: 'Kalıp gözü tam dolmadan makine basınç kontrolüne geçer. Ütüleme basıncı, parça çekerken giriş donana kadar içeri ek eriyik basar.',
      },
    },
    {
      key: 'cool',
      name: { en: 'Cooling and plasticising', tr: 'Soğutma ve plastikleştirme' },
      does: {
        en: 'The part solidifies in the closed mould. Meanwhile the screw turns, builds back pressure and collects the next shot.',
        tr: 'Parça kapalı kalıpta katılaşır. Bu sırada vida döner, karşı basınç oluşturur ve bir sonraki atımı toplar.',
      },
    },
    {
      key: 'open',
      name: { en: 'Mould opening', tr: 'Kalıp açma' },
      does: {
        en: 'The clamp releases and the moving half pulls back, carrying the part on the core.',
        tr: 'Kapama bırakılır, hareketli yarı geri çekilir ve parçayı maça üzerinde taşır.',
      },
    },
    {
      key: 'eject',
      name: { en: 'Ejection', tr: 'Parça itme' },
      does: {
        en: 'Ejector pins push the part off the core. The mould closes again and the next cycle starts.',
        tr: 'İtici pimler parçayı maçadan iter. Kalıp yeniden kapanır ve bir sonraki çevrim başlar.',
      },
    },
  ],
  settings: [
    {
      key: 'melt-temp',
      name: { en: 'Melt temperature', tr: 'Eriyik sıcaklığı' },
      affects: {
        en: 'Viscosity and flow length, surface gloss, residual stress and the risk of degradation.',
        tr: 'Viskoziteyi ve akış boyunu, yüzey parlaklığını, iç gerilmeyi ve bozunma riskini etkiler.',
      },
      tooHigh: { en: 'Flash, burn marks, black specks, longer cooling, brittle parts.', tr: 'Çapak, yanık izi, siyah noktalar, uzayan soğutma, kırılgan parça.' },
      tooLow: { en: 'Short shots, visible weld lines, flow marks, high injection pressure.', tr: 'Eksik baskı, belirgin birleşme izleri, akış izleri, yüksek enjeksiyon basıncı.' },
    },
    {
      key: 'mould-temp',
      name: { en: 'Mould temperature', tr: 'Kalıp sıcaklığı' },
      affects: {
        en: 'Surface finish, crystallinity of semi-crystalline polymers, shrinkage, warpage and cycle time.',
        tr: 'Yüzey kalitesini, yarı kristal polimerlerde kristalliği, çekmeyi, çarpılmayı ve çevrim süresini etkiler.',
      },
      tooHigh: { en: 'Longer cycle, more shrinkage after moulding, parts sticking.', tr: 'Uzun çevrim, kalıptan sonra daha fazla çekme, parçanın yapışması.' },
      tooLow: { en: 'Dull surface, flow marks, frozen-in stress, post-shrinkage later in use.', tr: 'Mat yüzey, akış izleri, donmuş gerilme, kullanımda sonradan çekme.' },
    },
    {
      key: 'speed',
      name: { en: 'Injection speed', tr: 'Enjeksiyon hızı' },
      affects: { en: 'How the melt front moves: surface, weld line strength, orientation and shear heating.', tr: 'Eriyik cephesinin ilerleyişini: yüzeyi, birleşme izi dayanımını, yönlenmeyi ve kesme ısınmasını etkiler.' },
      tooHigh: { en: 'Jetting, burn marks from trapped air, flash, degradation by shear.', tr: 'Jetleme, sıkışan havadan yanık izi, çapak, kesmeyle bozunma.' },
      tooLow: { en: 'Short shots, cold weld lines, flow lines, the melt freezing before the end of fill.', tr: 'Eksik baskı, soğuk birleşme izleri, akış çizgileri, dolum bitmeden eriyiğin donması.' },
    },
    {
      key: 'switch',
      name: { en: 'Switch-over point', tr: 'Ütülemeye geçiş noktası' },
      affects: { en: 'How full the cavity is when pressure control takes over. Usually set by screw position.', tr: 'Basınç kontrolü devreye girdiğinde kalıp gözünün ne kadar dolu olduğunu belirler. Genellikle vida konumuyla ayarlanır.' },
      tooHigh: { en: 'Switching too late: pressure peak, flash, overpacked parts that stick.', tr: 'Geç geçiş: basınç tepesi, çapak, aşırı ütülenmiş ve yapışan parçalar.' },
      tooLow: { en: 'Switching too early: short shots or sink marks that holding cannot fix.', tr: 'Erken geçiş: ütülemenin kapatamadığı eksik baskı veya çökme izleri.' },
    },
    {
      key: 'holding',
      name: { en: 'Holding pressure and time', tr: 'Ütüleme basıncı ve süresi' },
      affects: { en: 'Part weight, sink marks, voids and dimensions. Holding time should last until the gate is frozen.', tr: 'Parça ağırlığını, çökme izlerini, boşlukları ve ölçüleri etkiler. Ütüleme süresi giriş donana kadar sürmelidir.' },
      tooHigh: { en: 'Flash, residual stress around the gate, parts sticking in the mould.', tr: 'Çapak, giriş çevresinde iç gerilme, parçanın kalıba yapışması.' },
      tooLow: { en: 'Sink marks, voids, undersized parts, weight changing from shot to shot.', tr: 'Çökme izleri, boşluklar, ölçü altı parçalar, atımdan atıma değişen ağırlık.' },
    },
    {
      key: 'cooling-time',
      name: { en: 'Cooling time', tr: 'Soğutma süresi' },
      affects: { en: 'Whether the part is stiff enough to eject without deforming, and the cycle time.', tr: 'Parçanın deforme olmadan itilecek kadar sertleşip sertleşmediğini ve çevrim süresini belirler.' },
      tooHigh: { en: 'Lost output; for some parts, more sticking on the core.', tr: 'Kapasite kaybı; bazı parçalarda maçaya daha çok yapışma.' },
      tooLow: { en: 'Ejector marks, warpage, dimensions drifting after ejection.', tr: 'İtici izleri, çarpılma, itildikten sonra kayan ölçüler.' },
    },
    {
      key: 'back-pressure',
      name: { en: 'Back pressure and screw speed', tr: 'Karşı basınç ve vida devri' },
      affects: { en: 'Melt homogeneity, colour mixing and melt temperature during plasticising.', tr: 'Plastikleştirme sırasında eriyiğin homojenliğini, renk karışımını ve sıcaklığını etkiler.' },
      tooHigh: { en: 'Extra shear heat, longer plasticising, degradation of sensitive or glass-filled grades.', tr: 'Fazladan kesme ısısı, uzayan plastikleştirme, hassas veya cam elyaflı tiplerde bozunma.' },
      tooLow: { en: 'Streaky colour, unmelted particles, air in the shot.', tr: 'Çizgili renk, erimemiş parçacıklar, atımda hava.' },
    },
  ],
  productsLead: {
    en: 'The same machine makes very different parts: what changes is the mould, the material and the settings.',
    tr: 'Aynı makine çok farklı parçalar üretir: değişen kalıp, malzeme ve ayarlardır.',
  },
  products: [
    {
      key: 'automotive',
      name: { en: 'Automotive interior and under-the-hood parts', tr: 'Otomotiv iç ve motor bölmesi parçaları' },
      how: {
        en: 'Large multi-cavity or family moulds, often with hot runners; glass-filled grades for parts near the engine.',
        tr: 'Büyük çok gözlü ya da aile kalıplar, çoğunlukla sıcak yolluklu; motora yakın parçalarda cam elyaf takviyeli tipler.',
      },
      polymers: ['pp', 'abs', 'pa66', 'pbt', 'pc'],
    },
    {
      key: 'closures',
      name: { en: 'Caps and closures', tr: 'Kapak ve kapamalar' },
      how: {
        en: 'High-cavitation hot-runner moulds with unscrewing cores and very short cycles.',
        tr: 'Döner maçalı, çok gözlü sıcak yolluk kalıplar ve çok kısa çevrimler.',
      },
      polymers: ['pp', 'hdpe'],
    },
    {
      key: 'packaging',
      name: { en: 'Thin-wall packaging', tr: 'İnce cidarlı ambalaj' },
      how: {
        en: 'Very fast injection on high-speed machines; often in-mould labelling.',
        tr: 'Yüksek hızlı makinelerde çok hızlı enjeksiyon; çoğunlukla kalıp içi etiketleme.',
      },
      polymers: ['pp', 'ps'],
    },
    {
      key: 'technical',
      name: { en: 'Gears and technical parts', tr: 'Dişliler ve teknik parçalar' },
      how: {
        en: 'Tight tolerances, controlled mould temperature and dried material; dimensions checked after conditioning.',
        tr: 'Dar toleranslar, kontrollü kalıp sıcaklığı ve kurutulmuş malzeme; ölçüler kondisyonlamadan sonra kontrol edilir.',
      },
      polymers: ['pom', 'pa6', 'pbt', 'peek'],
    },
    {
      key: 'medical',
      name: { en: 'Medical disposables', tr: 'Tek kullanımlık medikal ürünler' },
      how: {
        en: 'Clean-room moulding of syringes, connectors and housings with tight process documentation.',
        tr: 'Şırınga, konnektör ve gövdelerin, sıkı proses dokümantasyonuyla temiz odada kalıplanması.',
      },
      polymers: ['pp', 'pc', 'abs'],
    },
    {
      key: 'housings',
      name: { en: 'Electronics housings', tr: 'Elektronik gövdeler' },
      how: {
        en: 'Visible surfaces, so gate position and weld lines are planned; flame-retardant grades where needed.',
        tr: 'Görünür yüzeyler olduğu için giriş yeri ve birleşme izleri önceden planlanır; gerekirse alev geciktiricili tipler.',
      },
      polymers: ['abs', 'pc', 'pbt'],
    },
  ],
  startup: {
    en: [
      'Dry the material if it is hygroscopic, and check that the mould temperature controllers have reached their set point.',
      'Heat the barrel, purge until the melt is clean, and check the nozzle seats properly on the sprue bushing.',
      'Fill study: start with a small shot and increase it until the part is nearly full under speed control only.',
      'Set the switch-over point at that position, then add holding pressure until the part is complete without flash.',
      'Gate freeze study: increase holding time until part weight stops rising, then add a small margin.',
      'Reduce cooling time step by step while parts still eject cleanly and stay in tolerance; record the final settings.',
    ],
    tr: [
      'Malzeme nem çekiyorsa kurut; kalıp sıcaklık cihazlarının ayar değerine ulaştığını kontrol et.',
      'Kovanı ısıt, eriyik temiz gelene kadar boşalt (pürj) ve memenin yolluk burcuna düzgün oturduğunu kontrol et.',
      'Dolum çalışması: küçük bir atımla başla ve yalnızca hız kontrolüyle parça neredeyse dolana kadar atımı artır.',
      'Ütülemeye geçiş noktasını bu konuma ayarla; ardından parça çapaksız tamamlanana kadar ütüleme basıncı ekle.',
      'Giriş donma çalışması: parça ağırlığı artmayı bırakana kadar ütüleme süresini uzat, sonra küçük bir pay ekle.',
      'Parçalar temiz itildiği ve toleransta kaldığı sürece soğutma süresini adım adım kısalt; son ayarları kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Cold runner', tr: 'Soğuk yolluk' },
    b: { en: 'Hot runner', tr: 'Sıcak yolluk' },
  },
  compare: [
    {
      aspect: { en: 'What happens to the runner', tr: 'Yolluğa ne olur' },
      a: { en: 'It freezes with the part and is ejected as scrap or regrind', tr: 'Parçayla birlikte donar; hurda veya kırma olarak çıkar' },
      b: { en: 'Stays molten in heated channels; only the part is ejected', tr: 'Isıtılmış kanallarda eriyik kalır; yalnızca parça çıkar' },
    },
    {
      aspect: { en: 'Mould cost', tr: 'Kalıp maliyeti' },
      a: { en: 'Lower, simpler to build and maintain', tr: 'Daha düşük; yapımı ve bakımı daha basit' },
      b: { en: 'Higher, with heaters, thermocouples and a controller', tr: 'Daha yüksek; ısıtıcı, termokupl ve kontrol cihazı gerekir' },
    },
    {
      aspect: { en: 'Cycle time', tr: 'Çevrim süresi' },
      a: { en: 'Often set by the thick sprue that must cool', tr: 'Çoğu zaman soğuması gereken kalın yolluk belirler' },
      b: { en: 'Shorter: no runner to cool', tr: 'Daha kısa: soğutulacak yolluk yok' },
    },
    {
      aspect: { en: 'Colour and material change', tr: 'Renk ve malzeme değişimi' },
      a: { en: 'Easy', tr: 'Kolay' },
      b: { en: 'Slower; melt in the manifold must be flushed', tr: 'Daha yavaş; dağıtıcıdaki eriyik temizlenmelidir' },
    },
    {
      aspect: { en: 'Best for', tr: 'En uygun olduğu durum' },
      a: { en: 'Short runs, prototypes, frequent colour changes', tr: 'Kısa seriler, prototipler, sık renk değişimi' },
      b: { en: 'High volumes and many cavities', tr: 'Yüksek adet ve çok gözlü kalıplar' },
    },
  ],
};

export const COMPOUNDING_DEEP: ProcessDeepDive = {
  slug: 'twin-screw-compounding',
  review: d,
  headings: {
    compare: { en: 'Strand or underwater pelletising?', tr: 'Şerit mi, su altı granülasyon mu?' },
  },
  lead: {
    en: 'A compounding line turns a base polymer and a list of ingredients into a new grade: glass-fibre PA, talc-filled PP, a colour masterbatch. The screws do the mixing; the feeders decide the recipe.',
    tr: 'Kompaundlama hattı bir ana polimeri ve bir bileşen listesini yeni bir tipe dönüştürür: cam elyaflı PA, talk dolgulu PP, renk masterbatch’i. Karıştırmayı vidalar yapar; reçeteyi besleyiciler belirler.',
  },
  lineLead: {
    en: 'A co-rotating twin-screw line seen from above, left to right. Tap a number to see what each section does.',
    tr: 'Aynı yöne dönen çift vidalı bir hat, yukarıdan, soldan sağa. Numaralara dokun, her bölümün ne yaptığını gör.',
  },
  parts: [
    {
      key: 'drive',
      name: { en: 'Motor and gearbox', tr: 'Motor ve dişli kutusu' },
      does: {
        en: 'Turns both screws at the same speed. The motor load (torque) shows how hard the screws are working and is one of the main things the operator watches.',
        tr: 'İki vidayı aynı devirde döndürür. Motor yükü (tork), vidaların ne kadar zorlandığını gösterir ve operatörün en çok izlediği değerlerden biridir.',
      },
      watch: {
        en: 'Running close to the torque limit leaves no margin: a feeder surge or a cold zone trips the machine.',
        tr: 'Tork sınırına yakın çalışmak pay bırakmaz: besleyicideki bir dalgalanma ya da soğuk bir bölge makineyi durdurur.',
      },
    },
    {
      key: 'feeders',
      name: { en: 'Gravimetric feeders', tr: 'Gravimetrik besleyiciler' },
      does: {
        en: 'Each ingredient has its own feeder sitting on load cells. It weighs what it gives and corrects its speed, so the recipe is set as a share of the total throughput.',
        tr: 'Her bileşenin yük hücreleri üzerinde duran kendi besleyicisi vardır. Verdiği miktarı tartar ve hızını düzeltir; böylece reçete toplam kapasitenin payı olarak ayarlanır.',
      },
      watch: {
        en: 'A drifting or bridging feeder changes the real composition without any alarm on the extruder. Check feeder logs when properties drift.',
        tr: 'Sapma yapan ya da köprüleşen bir besleyici, ekstrüderde hiçbir alarm vermeden gerçek bileşimi değiştirir. Özellikler kaydığında besleyici kayıtlarını kontrol et.',
      },
    },
    {
      key: 'barrel',
      name: { en: 'Segmented barrel', tr: 'Modüler kovan' },
      does: {
        en: 'Built from short barrel sections, each heated and cooled separately. Openings for side feeding and venting can be placed where the process needs them.',
        tr: 'Her biri ayrı ısıtılıp soğutulan kısa kovan parçalarından oluşur. Yan besleme ve gaz alma açıklıkları prosesin gerektirdiği yerlere konabilir.',
      },
      watch: {
        en: 'Most of the heat comes from the screws, so later zones often need cooling rather than heating.',
        tr: 'Isının çoğu vidalardan geldiği için sonraki bölgeler genellikle ısıtmaktan çok soğutma ister.',
      },
    },
    {
      key: 'screws',
      name: { en: 'Screw elements', tr: 'Vida elemanları' },
      does: {
        en: 'The screws are made of short elements slid onto shafts: conveying flights move material, kneading blocks melt and mix it, reverse elements hold it back to fill a zone.',
        tr: 'Vidalar millere geçirilen kısa elemanlardan oluşur: taşıyıcı kanatlar malzemeyi ilerletir, yoğurma blokları eritir ve karıştırır, ters elemanlar bir bölgeyi doldurmak için malzemeyi geri tutar.',
      },
      watch: {
        en: 'The screw layout is the recipe’s second half. More or wider kneading gives more mixing but also more heat and more fibre breakage.',
        tr: 'Vida dizilimi reçetenin ikinci yarısıdır. Daha fazla ya da daha geniş yoğurma bloğu daha iyi karışım ama daha fazla ısı ve elyaf kırılması demektir.',
      },
    },
    {
      key: 'side-feeder',
      name: { en: 'Side feeder', tr: 'Yan besleyici' },
      does: {
        en: 'A small twin-screw stuffer that pushes fillers or chopped glass fibre into the barrel after the polymer has melted.',
        tr: 'Polimer eridikten sonra dolguyu veya kırpılmış cam elyafı kovana iten küçük çift vidalı bir itici.',
      },
      watch: {
        en: 'Adding glass fibre into the melt, not with the pellets, keeps the fibres longer. Fine powders can flood back if the vent is too close.',
        tr: 'Cam elyafı granülle birlikte değil eriyiğe vermek, elyafları daha uzun tutar. Gaz alma açıklığı çok yakınsa ince tozlar geri taşabilir.',
      },
    },
    {
      key: 'vent',
      name: { en: 'Vacuum vent', tr: 'Vakumlu gaz alma' },
      does: {
        en: 'An opening over a partly filled screw section, connected to a vacuum pump, pulls out moisture, monomers and other volatiles before the melt reaches the die.',
        tr: 'Kısmen dolu bir vida bölümünün üstündeki, vakum pompasına bağlı açıklık; eriyik kalıba ulaşmadan nemi, monomerleri ve diğer uçucuları çeker.',
      },
      watch: {
        en: 'If the section under the vent is full, melt rises into the vent (vent flooding). That is a screw layout or throughput problem, not a vacuum problem.',
        tr: 'Açıklığın altındaki bölüm doluysa eriyik açıklığa yükselir (taşma). Bu bir vakum sorunu değil, vida dizilimi veya kapasite sorunudur.',
      },
    },
    {
      key: 'die',
      name: { en: 'Strand die', tr: 'Şerit kalıbı' },
      does: {
        en: 'A plate with a row of holes turns the melt into spaghetti-like strands. The screws must build enough pressure to push the melt through it.',
        tr: 'Bir sıra delikli plaka eriyiği spagetti benzeri şeritlere dönüştürür. Vidalar eriyiği buradan geçirecek kadar basınç oluşturmalıdır.',
      },
      watch: {
        en: 'Strands that break or surge point to unmelted material, moisture or unstable feeding.',
        tr: 'Kopan veya dalgalanan şeritler erimemiş malzemeye, neme ya da düzensiz beslemeye işaret eder.',
      },
    },
    {
      key: 'bath',
      name: { en: 'Water bath and air knife', tr: 'Su banyosu ve hava bıçağı' },
      does: {
        en: 'The strands are pulled through a water trough until they are hard enough to cut, then an air knife blows off the surface water.',
        tr: 'Şeritler kesilecek kadar sertleşinceye dek bir su teknesinden geçirilir; ardından hava bıçağı yüzeydeki suyu üfler.',
      },
      watch: {
        en: 'Strands that are still soft smear in the cutter; strands that are too cold and brittle shatter into fines.',
        tr: 'Hâlâ yumuşak olan şeritler kesicide sıvanır; fazla soğuk ve kırılgan olanlar ise toz halinde dağılır.',
      },
    },
    {
      key: 'pelletiser',
      name: { en: 'Pelletiser', tr: 'Granül kesici' },
      does: {
        en: 'Feed rolls pull the strands into a fast rotor that cuts them into pellets. The pellets are then sieved and sent to silos or bags.',
        tr: 'Besleme merdaneleri şeritleri hızlı dönen bir rotora çeker ve rotor onları granüle keser. Granüller sonra elenir ve silo veya torbalara gönderilir.',
      },
      watch: {
        en: 'Long pellets, tails and fines come from blunt knives or a speed mismatch between strands and rolls.',
        tr: 'Uzun granül, kuyruk ve toz; kör bıçaklardan ya da şerit ile merdane arasındaki hız uyumsuzluğundan kaynaklanır.',
      },
    },
  ],
  stagesTitle: { en: 'What happens along the screws', tr: 'Vidalar boyunca ne olur' },
  stagesLead: {
    en: 'Each function has its own zone, set by the screw elements under it. The same barrel can be rebuilt for a different job.',
    tr: 'Her işlevin, altındaki vida elemanlarının belirlediği kendi bölgesi vardır. Aynı kovan farklı bir iş için yeniden düzenlenebilir.',
  },
  stages: [
    {
      key: 'feed',
      name: { en: 'Feeding', tr: 'Besleme' },
      does: {
        en: 'Deep conveying flights take in pellets and powders. The screws are only partly filled: the feeders, not the screws, set the throughput.',
        tr: 'Derin taşıyıcı kanatlar granül ve tozları alır. Vidalar yalnızca kısmen doludur: kapasiteyi vidalar değil, besleyiciler belirler.',
      },
    },
    {
      key: 'melt',
      name: { en: 'Melting', tr: 'Eritme' },
      does: {
        en: 'A kneading block followed by a reverse element fills up and melts the polymer quickly by intense shear.',
        tr: 'Bir yoğurma bloğu ve ardından gelen ters eleman dolar ve polimeri yoğun kesmeyle hızla eritir.',
      },
    },
    {
      key: 'disperse',
      name: { en: 'Side feeding and dispersion', tr: 'Yan besleme ve dağıtma' },
      does: {
        en: 'Fillers or fibres enter the melt and kneading blocks break up agglomerates (dispersive mixing) and spread them evenly (distributive mixing).',
        tr: 'Dolgu veya elyaf eriyiğe girer; yoğurma blokları topakları parçalar (dispersif karışım) ve eşit dağıtır (dağıtıcı karışım).',
      },
    },
    {
      key: 'degas',
      name: { en: 'Degassing', tr: 'Gaz alma' },
      does: {
        en: 'Under the vent the screws run partly empty so the melt has a free surface and volatiles can escape into the vacuum.',
        tr: 'Açıklığın altında vidalar kısmen boş çalışır; böylece eriyiğin serbest bir yüzeyi olur ve uçucular vakuma kaçabilir.',
      },
    },
    {
      key: 'pressure',
      name: { en: 'Pressure build-up', tr: 'Basınç oluşturma' },
      does: {
        en: 'The last conveying section fills up and builds the pressure needed to push the melt through the die.',
        tr: 'Son taşıyıcı bölüm dolar ve eriyiği kalıptan geçirmek için gereken basıncı oluşturur.',
      },
    },
  ],
  settings: [
    {
      key: 'screw-speed',
      name: { en: 'Screw speed', tr: 'Vida devri' },
      affects: { en: 'Shear, mixing intensity and melt temperature. On a starve-fed line it does not set the output.', tr: 'Kesmeyi, karışım şiddetini ve eriyik sıcaklığını etkiler. Aç beslemeli hatta kapasiteyi belirlemez.' },
      tooHigh: { en: 'Overheating, yellowing, degraded polymer, shorter glass fibres.', tr: 'Aşırı ısınma, sararma, bozunmuş polimer, kısalan cam elyaflar.' },
      tooLow: { en: 'Poor dispersion, screws filling up, torque limit reached.', tr: 'Zayıf dağılım, vidaların dolması, tork sınırına ulaşılması.' },
    },
    {
      key: 'throughput',
      name: { en: 'Throughput (feed rate)', tr: 'Kapasite (besleme debisi)' },
      affects: { en: 'Torque, residence time and how full the screws run. Raised together with screw speed.', tr: 'Torku, bekleme süresini ve vidaların ne kadar dolu çalıştığını etkiler. Vida deviriyle birlikte artırılır.' },
      tooHigh: { en: 'Torque trips, vent flooding, unmelted particles in the strands.', tr: 'Tork kesmesi, gaz alma açıklığında taşma, şeritlerde erimemiş parçacıklar.' },
      tooLow: { en: 'Long residence time and more heat per kilogram: degradation, wasted capacity.', tr: 'Uzun bekleme süresi ve kilogram başına daha fazla ısı: bozunma, boşa giden kapasite.' },
    },
    {
      key: 'barrel-temp',
      name: { en: 'Barrel temperatures', tr: 'Kovan sıcaklıkları' },
      affects: { en: 'Mostly the start of melting and the melt viscosity at the die; screw heat dominates in between.', tr: 'Çoğunlukla erimenin başlangıcını ve kalıptaki eriyik viskozitesini etkiler; arada vida ısısı baskındır.' },
      tooHigh: { en: 'Degradation, low viscosity and strands that sag or break.', tr: 'Bozunma, düşük viskozite, sarkan veya kopan şeritler.' },
      tooLow: { en: 'Late melting, higher torque, unmelted pellets.', tr: 'Geç erime, yüksek tork, erimemiş granüller.' },
    },
    {
      key: 'configuration',
      name: { en: 'Screw configuration', tr: 'Vida dizilimi' },
      affects: { en: 'Where melting happens, how much mixing and shear the material sees, and fibre length.', tr: 'Erimenin nerede olduğunu, malzemenin ne kadar karışım ve kesme gördüğünü ve elyaf boyunu belirler.' },
      tooHigh: { en: 'Too aggressive: heat build-up, fibre damage, degraded additives.', tr: 'Çok agresif: ısı birikimi, elyaf hasarı, bozulan katkılar.' },
      tooLow: { en: 'Too gentle: agglomerates, streaky colour, unmelted particles.', tr: 'Çok yumuşak: topaklar, çizgili renk, erimemiş parçacıklar.' },
    },
    {
      key: 'vacuum',
      name: { en: 'Vacuum level', tr: 'Vakum seviyesi' },
      affects: { en: 'Residual moisture, smell and bubbles in the pellets.', tr: 'Granüldeki kalıntı nemi, kokuyu ve kabarcıkları etkiler.' },
      tooHigh: { en: 'Fine powders pulled into the vacuum line if the vent design is poor.', tr: 'Açıklık tasarımı zayıfsa ince tozların vakum hattına çekilmesi.' },
      tooLow: { en: 'Porous strands, bubbles, odour, hydrolysis in sensitive polymers.', tr: 'Gözenekli şeritler, kabarcıklar, koku, hassas polimerlerde hidroliz.' },
    },
  ],
  productsLead: {
    en: 'The same compounder makes very different products: what changes is the recipe, the screw layout and the feeders.',
    tr: 'Aynı kompaundlama hattı çok farklı ürünler verir: değişen reçete, vida dizilimi ve besleyicilerdir.',
  },
  products: [
    {
      key: 'glass-pa',
      name: { en: 'Glass-fibre reinforced grades', tr: 'Cam elyaf takviyeli tipler' },
      how: { en: 'Chopped fibre side-fed into the melt with gentle mixing to keep the fibres long.', tr: 'Kırpılmış elyaf eriyiğe yandan verilir; elyafları uzun tutmak için yumuşak karıştırılır.' },
      polymers: ['pa6', 'pa66', 'pbt', 'pp'],
    },
    {
      key: 'mineral-pp',
      name: { en: 'Mineral-filled compounds', tr: 'Mineral dolgulu kompaundlar' },
      how: { en: 'Talc or calcium carbonate side-fed and well vented; used for stiffer, more stable parts.', tr: 'Talk veya kalsiyum karbonat yandan verilir ve iyi gazı alınır; daha rijit, daha kararlı parçalar için kullanılır.' },
      polymers: ['pp', 'hdpe'],
    },
    {
      key: 'masterbatch',
      name: { en: 'Colour and additive masterbatch', tr: 'Renk ve katkı masterbatch’i' },
      how: { en: 'High pigment or additive loading in a carrier resin, with strong dispersive mixing.', tr: 'Taşıyıcı reçinede yüksek pigment veya katkı oranı, güçlü dispersif karışımla.' },
      polymers: ['ldpe', 'pp', 'ps'],
    },
    {
      key: 'flame',
      name: { en: 'Flame-retardant compounds', tr: 'Alev geciktiricili kompaundlar' },
      how: { en: 'Heat-sensitive additives, so melt temperature and residence time are kept low.', tr: 'Isıya hassas katkılar içerdiği için eriyik sıcaklığı ve bekleme süresi düşük tutulur.' },
      polymers: ['pa66', 'pbt', 'pc', 'abs'],
    },
    {
      key: 'blends',
      name: { en: 'Polymer blends', tr: 'Polimer karışımları' },
      how: { en: 'Two polymers plus a compatibiliser mixed to a fine, stable morphology.', tr: 'İki polimer ve bir uyumlaştırıcı, ince ve kararlı bir morfolojiye kadar karıştırılır.' },
      polymers: ['pc-abs', 'pc', 'abs'],
    },
    {
      key: 'recycling',
      name: { en: 'Recycled compounds', tr: 'Geri dönüştürülmüş kompaundlar' },
      how: { en: 'Regrind or post-consumer flakes melt-filtered, degassed and upgraded with stabilisers or modifiers.', tr: 'Kırma veya tüketici sonrası pullar eriyik filtrasyonundan geçer, gazı alınır ve stabilizan veya modifiye edicilerle iyileştirilir.' },
      polymers: ['pp', 'hdpe', 'pet'],
    },
  ],
  startup: {
    en: [
      'Heat the barrel and die; check vacuum pump, water bath, air knife and pelletiser before material flows.',
      'Calibrate or check every feeder against the recipe; refill hoppers.',
      'Start the screws at low speed, then start the main feeder at a low rate and purge until clean strands come out.',
      'Thread the strands through the bath and into the pelletiser; start the cutter.',
      'Add side feeders and minor ingredients, then raise throughput and screw speed together while watching torque and melt temperature.',
      'Open the vacuum once the vent section runs stable; take samples for ash content, colour or melt flow and adjust.',
    ],
    tr: [
      'Kovanı ve kalıbı ısıt; malzeme akmadan önce vakum pompasını, su banyosunu, hava bıçağını ve granül kesiciyi kontrol et.',
      'Her besleyiciyi reçeteye göre kalibre et veya kontrol et; hunileri doldur.',
      'Vidaları düşük devirde başlat, ardından ana besleyiciyi düşük debide aç ve temiz şeritler gelene kadar boşalt (pürj).',
      'Şeritleri banyodan geçirip granül kesiciye ver; kesiciyi çalıştır.',
      'Yan besleyicileri ve küçük bileşenleri ekle; ardından torku ve eriyik sıcaklığını izleyerek kapasiteyi ve vida devrini birlikte artır.',
      'Gaz alma bölümü kararlı çalışınca vakumu aç; kül oranı, renk veya eriyik akışı için numune al ve ayarla.',
    ],
  },
  compareHeads: {
    a: { en: 'Strand pelletising', tr: 'Şerit granülasyon' },
    b: { en: 'Underwater pelletising', tr: 'Su altı granülasyon' },
  },
  compare: [
    {
      aspect: { en: 'How it cuts', tr: 'Nasıl keser' },
      a: { en: 'Strands are cooled in a bath, then cut dry', tr: 'Şeritler banyoda soğutulur, sonra kuru kesilir' },
      b: { en: 'Knives cut at the die face under water', tr: 'Bıçaklar kalıp yüzeyinde su altında keser' },
    },
    {
      aspect: { en: 'Pellet shape', tr: 'Granül şekli' },
      a: { en: 'Cylinders', tr: 'Silindir' },
      b: { en: 'Round, uniform, flow well', tr: 'Yuvarlak, düzgün, iyi akar' },
    },
    {
      aspect: { en: 'Investment and operation', tr: 'Yatırım ve işletme' },
      a: { en: 'Simple and cheap; strands need attention', tr: 'Basit ve ucuz; şeritler ilgi ister' },
      b: { en: 'Higher cost; start-up is more demanding', tr: 'Daha pahalı; devreye alma daha zahmetli' },
    },
    {
      aspect: { en: 'Best for', tr: 'En uygun olduğu durum' },
      a: { en: 'Most engineering compounds, frequent recipe changes', tr: 'Çoğu mühendislik kompaundu, sık reçete değişimi' },
      b: { en: 'High throughput, soft or sticky materials that break as strands', tr: 'Yüksek kapasite, şerit halinde kopan yumuşak veya yapışkan malzemeler' },
    },
  ],
};

export const BLOW_DEEP: ProcessDeepDive = {
  slug: 'blow-molding',
  review: 'reviewed',
  headings: {
    line: { en: 'Meet the machine', tr: 'Makineyi tanı' },
    lineHint: { en: 'The drawing is schematic: a single-station extrusion blow moulder. Real machines often shuttle several moulds.', tr: 'Çizim temsilidir: tek istasyonlu bir ekstrüzyon şişirme makinesi. Gerçek makineler çoğu zaman birkaç kalıbı mekik gibi taşır.' },
    startup: { en: 'Setting up a new bottle', tr: 'Yeni bir ürünü devreye alma' },
    compare: { en: 'Extrusion blow or injection stretch blow?', tr: 'Ekstrüzyon şişirme mi, enjeksiyon gerdirme şişirme mi?' },
  },
  lead: {
    en: 'A soft tube of melt hangs from a die head, a cold mould closes around it, air blows it against the walls, and a hollow part comes out in one piece: bottles, jerrycans, fuel tanks, ducts.',
    tr: 'Bir kalıp kafasından yumuşak bir eriyik tüpü sarkar, soğuk kalıp etrafında kapanır, hava onu duvarlara yapıştırır ve tek parça içi boş bir ürün çıkar: şişe, bidon, yakıt deposu, kanal.',
  },
  lineLead: {
    en: 'An extrusion blow moulding machine running one cycle, then trimming and leak testing. Tap a number to see what each part does.',
    tr: 'Bir ekstrüzyon şişirme makinesi bir çevrimi oynatıyor; ardından çapak alma ve sızdırmazlık testi geliyor. Numaralara dokun, her parçanın ne yaptığını gör.',
  },
  parts: [
    {
      key: 'extruder',
      name: { en: 'Extruder', tr: 'Ekstrüder' },
      does: {
        en: 'Melts the polymer continuously and feeds the die head. Regrind from trimmed flash is usually fed back here together with virgin material.',
        tr: 'Polimeri sürekli eritir ve kalıp kafasını besler. Kesilen çapaktan gelen kırma genellikle buraya ham malzemeyle birlikte geri verilir.',
      },
      watch: {
        en: 'A changing regrind ratio changes melt strength and parison length from cycle to cycle.',
        tr: 'Değişen kırma oranı, eriyik mukavemetini ve parison boyunu çevrimden çevrime değiştirir.',
      },
    },
    {
      key: 'head',
      name: { en: 'Die head and parison', tr: 'Kalıp kafası ve parison' },
      does: {
        en: 'Turns the melt downwards and forms a tube, the parison. A moving mandrel changes the gap while the parison comes out, so the wall can be thicker where the part will be stretched most.',
        tr: 'Eriyiği aşağı çevirir ve parison denen bir tüp oluşturur. Hareketli bir maça parison çıkarken aralığı değiştirir; böylece parçanın en çok gerileceği yerlerde et daha kalın bırakılabilir.',
      },
      watch: {
        en: 'The parison hangs under its own weight and thins at the top (sag). Melt strength and parison programming decide whether the wall stays even.',
        tr: 'Parison kendi ağırlığıyla sarkar ve üstte incelir. Etin eşit kalıp kalmayacağını eriyik mukavemeti ve parison programlama belirler.',
      },
    },
    {
      key: 'mould',
      name: { en: 'Mould and pinch-off', tr: 'Kalıp ve kapanma (pinch-off)' },
      does: {
        en: 'Two cooled halves close around the parison. Sharp pinch-off edges squeeze the ends shut and weld them; the surplus becomes flash.',
        tr: 'Soğutulmuş iki yarı parisonun etrafında kapanır. Keskin kapanma kenarları uçları sıkıştırıp kaynatır; fazlası çapak olur.',
      },
      watch: {
        en: 'The pinch-off weld is often the weakest spot of the part, so drop tests usually start there.',
        tr: 'Kapanma kaynağı çoğu zaman parçanın en zayıf noktasıdır; bu yüzden düşürme testleri genellikle oradan başlar.',
      },
    },
    {
      key: 'blowpin',
      name: { en: 'Blow pin', tr: 'Şişirme iğnesi' },
      does: {
        en: 'Enters the neck, blows compressed air into the parison and at the same time calibrates the inside of the neck.',
        tr: 'Boyundan girer, parisonun içine basınçlı hava üfler ve aynı anda boynun iç ölçüsünü kalibre eder.',
      },
      watch: {
        en: 'Blowing too early or too hard can blow out a thin spot; too little air leaves the part not touching the mould, with a poor surface.',
        tr: 'Erken ya da sert şişirme ince bir noktayı patlatabilir; az hava, parçanın kalıba tam değmemesine ve kötü yüzeye yol açar.',
      },
    },
    {
      key: 'cooling',
      name: { en: 'Mould cooling', tr: 'Kalıp soğutma' },
      does: {
        en: 'Cold water in the mould halves takes heat out through the wall that the air pressure presses against them. Cooling sets the cycle time.',
        tr: 'Kalıp yarılarındaki soğuk su, hava basıncının kalıba bastırdığı duvar üzerinden ısıyı alır. Çevrim süresini soğutma belirler.',
      },
      watch: {
        en: 'Thick pinch-off areas and handles cool last; releasing them too early gives warped bottoms and shrink marks.',
        tr: 'Kalın kapanma bölgeleri ve kulplar en son soğur; erken bırakmak çarpık tabana ve çekme izlerine yol açar.',
      },
    },
    {
      key: 'deflash',
      name: { en: 'Deflashing (trimming)', tr: 'Çapak alma' },
      does: {
        en: 'Punches or knives remove the tail, the neck flash and handle slugs. The flash is ground and returned to the extruder.',
        tr: 'Zımba veya bıçaklar kuyruğu, boyun çapağını ve kulp boşluğundaki parçayı keser. Çapak öğütülüp ekstrüdere geri verilir.',
      },
      watch: {
        en: 'Flash that is still warm tears instead of breaking cleanly and leaves rough edges.',
        tr: 'Hâlâ sıcak olan çapak temiz kopmak yerine yırtılır ve pürüzlü kenar bırakır.',
      },
    },
    {
      key: 'leaktest',
      name: { en: 'Leak tester', tr: 'Sızdırmazlık testi' },
      does: {
        en: 'Each container is pressurised briefly and the pressure drop is checked, so pinholes and weak welds are rejected in line.',
        tr: 'Her kap kısa süre basınçlandırılır ve basınç düşüşü kontrol edilir; böylece iğne delikleri ve zayıf kaynaklar hatta ayıklanır.',
      },
      watch: {
        en: 'A rising reject rate usually points back to the parison or the pinch-off, not to the tester.',
        tr: 'Artan ret oranı genellikle test cihazına değil, parisona ya da kapanma bölgesine işaret eder.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'The animation above runs this loop. On fast machines the next parison is already growing while the last part cools.',
    tr: 'Yukarıdaki animasyon bu döngüyü oynatır. Hızlı makinelerde son parça soğurken bir sonraki parison zaten uzamaya başlar.',
  },
  stages: [
    {
      key: 'parison',
      name: { en: 'Parison extrusion', tr: 'Parison çıkışı' },
      does: { en: 'The tube grows down from the die head between the open mould halves.', tr: 'Tüp, açık kalıp yarıları arasında kalıp kafasından aşağı doğru uzar.' },
    },
    {
      key: 'close',
      name: { en: 'Close and cut', tr: 'Kapama ve kesme' },
      does: { en: 'The mould closes and pinches the bottom; a hot knife cuts the parison free at the top.', tr: 'Kalıp kapanır ve alt ucu sıkıştırır; sıcak bir bıçak parisonu üstten keser.' },
    },
    {
      key: 'blow',
      name: { en: 'Blowing', tr: 'Şişirme' },
      does: { en: 'The blow pin enters and air inflates the parison against the mould walls.', tr: 'Şişirme iğnesi girer ve hava parisonu kalıp duvarlarına doğru şişirir.' },
    },
    {
      key: 'cool',
      name: { en: 'Cooling', tr: 'Soğutma' },
      does: { en: 'Air pressure stays on while the cold mould sets the wall.', tr: 'Soğuk kalıp duvarı dondururken hava basıncı devam eder.' },
    },
    {
      key: 'open',
      name: { en: 'Open and take out', tr: 'Açma ve alma' },
      does: { en: 'Air is released, the pin retracts and the mould opens; the part is taken out.', tr: 'Hava boşaltılır, iğne geri çekilir ve kalıp açılır; parça alınır.' },
    },
    {
      key: 'finish',
      name: { en: 'Trim and test', tr: 'Çapak alma ve test' },
      does: { en: 'Flash is trimmed off and every part is leak tested before packing.', tr: 'Çapak kesilir ve her parça paketlemeden önce sızdırmazlık testinden geçer.' },
    },
  ],
  settings: [
    {
      key: 'melt-temp',
      name: { en: 'Melt temperature', tr: 'Eriyik sıcaklığı' },
      affects: { en: 'Melt strength, parison sag and surface gloss.', tr: 'Eriyik mukavemetini, parison sarkmasını ve yüzey parlaklığını etkiler.' },
      tooHigh: { en: 'Parison sags and thins at the top, long cooling, weak pinch-off.', tr: 'Parison sarkar ve üstte incelir, soğutma uzar, kapanma zayıflar.' },
      tooLow: { en: 'Rough or matt surface, melt fracture, poor weld at the pinch-off.', tr: 'Pürüzlü veya mat yüzey, eriyik kırılması, kapanmada zayıf kaynak.' },
    },
    {
      key: 'programming',
      name: { en: 'Parison wall programming', tr: 'Parison et programlama' },
      affects: { en: 'Where the wall ends up thick or thin in the finished part.', tr: 'Bitmiş parçada etin nerede kalın, nerede ince kalacağını belirler.' },
      tooHigh: { en: 'Too much material: heavy parts, long cooling, wasted resin.', tr: 'Fazla malzeme: ağır parça, uzun soğutma, boşa giden reçine.' },
      tooLow: { en: 'Thin corners and shoulders, failed drop or top-load tests.', tr: 'İnce köşe ve omuzlar, düşürme veya üstten yük testinde kalma.' },
    },
    {
      key: 'blow-pressure',
      name: { en: 'Blow pressure and timing', tr: 'Şişirme basıncı ve zamanlaması' },
      affects: { en: 'How well the wall copies the mould and how fast it cools.', tr: 'Duvarın kalıbı ne kadar iyi kopyaladığını ve ne kadar hızlı soğuduğunu belirler.' },
      tooHigh: { en: 'Blow-outs at thin spots, flash forced into vents.', tr: 'İnce noktalarda patlama, havalandırma kanallarına zorlanan çapak.' },
      tooLow: { en: 'Poor detail and engraving, rough surface, slow cooling.', tr: 'Zayıf detay ve yazı, pürüzlü yüzey, yavaş soğuma.' },
    },
    {
      key: 'cooling-time',
      name: { en: 'Cooling time', tr: 'Soğutma süresi' },
      affects: { en: 'Cycle time and whether the part keeps its shape after release.', tr: 'Çevrim süresini ve parçanın bırakıldıktan sonra şeklini koruyup korumadığını belirler.' },
      tooHigh: { en: 'Lost output.', tr: 'Kapasite kaybı.' },
      tooLow: { en: 'Bulging, rocker bottoms, shrinkage and warpage after demoulding.', tr: 'Şişkinlik, sallanan taban, kalıptan sonra çekme ve çarpılma.' },
    },
    {
      key: 'mould-temp',
      name: { en: 'Mould temperature', tr: 'Kalıp sıcaklığı' },
      affects: { en: 'Surface finish and the balance between cycle time and residual stress.', tr: 'Yüzey kalitesini ve çevrim süresi ile iç gerilme arasındaki dengeyi etkiler.' },
      tooHigh: { en: 'Longer cycles, sticking, more post-shrinkage.', tr: 'Uzun çevrim, yapışma, daha fazla sonradan çekme.' },
      tooLow: { en: 'Condensation on the mould, water marks, more frozen-in stress.', tr: 'Kalıpta yoğuşma, su izleri, daha fazla donmuş gerilme.' },
    },
  ],
  productsLead: {
    en: 'The same principle makes very different hollow parts: what changes is the mould, the parison and the material.',
    tr: 'Aynı prensip çok farklı içi boş parçalar verir: değişen kalıp, parison ve malzemedir.',
  },
  products: [
    {
      key: 'bottles',
      name: { en: 'Household and dairy bottles', tr: 'Deterjan ve süt şişeleri' },
      how: { en: 'Extrusion blow moulding, often with several parisons and moulds side by side.', tr: 'Ekstrüzyon şişirme, çoğunlukla yan yana birkaç parison ve kalıpla.' },
      polymers: ['hdpe', 'pp'],
    },
    {
      key: 'pet',
      name: { en: 'Water and soft-drink bottles', tr: 'Su ve meşrubat şişeleri' },
      how: { en: 'Injection stretch blow moulding of PET preforms: stretched lengthwise and blown sideways for strength and clarity.', tr: 'PET preformların enjeksiyon gerdirme şişirmesi: dayanım ve şeffaflık için boyuna gerilir, yanlara şişirilir.' },
      polymers: ['pet'],
    },
    {
      key: 'jerrycans',
      name: { en: 'Jerrycans and drums', tr: 'Bidon ve variller' },
      how: { en: 'Accumulator heads push out a large parison quickly so it does not sag; handles are pinched in the mould.', tr: 'Akümülatörlü kafalar büyük bir parisonu sarkmadan hızlıca iter; kulplar kalıpta sıkıştırılarak oluşturulur.' },
      polymers: ['hdpe'],
    },
    {
      key: 'fuel-tanks',
      name: { en: 'Automotive fuel tanks', tr: 'Otomotiv yakıt depoları' },
      how: { en: 'Multi-layer co-extruded parisons with a barrier layer, very large moulds.', tr: 'Bariyer katmanlı, çok katmanlı ko-ekstrüzyon parisonlar ve çok büyük kalıplar.' },
      polymers: ['hdpe'],
    },
    {
      key: 'ducts',
      name: { en: 'Air ducts and technical hollow parts', tr: 'Hava kanalları ve teknik içi boş parçalar' },
      how: { en: '3D blow moulding where the parison is laid into a curved mould by a robot to keep flash low.', tr: 'Çapağı az tutmak için parisonun robotla eğri bir kalıba yerleştirildiği 3B şişirme.' },
      polymers: ['pp', 'pa6', 'tpe'],
    },
    {
      key: 'toys',
      name: { en: 'Toys and garden furniture', tr: 'Oyuncak ve bahçe mobilyası' },
      how: { en: 'Large hollow shapes that would be heavy and costly as solid mouldings.', tr: 'Dolu olarak kalıplansa ağır ve pahalı olacak büyük içi boş şekiller.' },
      polymers: ['hdpe', 'ldpe', 'pp'],
    },
  ],
  startup: {
    en: [
      'Heat the extruder and head; purge until the parison is clean and drops straight.',
      'Set parison length and drop time so the tube reaches the bottom pinch-off just as the mould closes.',
      'Adjust the parison programme until the wall comes out even; weigh parts and cut sections to check.',
      'Set blow pressure, blow delay and cooling time; check the neck and the pinch-off weld.',
      'Start deflashing and leak testing, return flash as regrind at a constant ratio.',
      'Run drop and top-load tests on samples, then record the settings.',
    ],
    tr: [
      'Ekstrüderi ve kafayı ısıt; parison temiz ve düz düşene kadar boşalt (pürj).',
      'Parison boyunu ve düşme süresini, tüp kalıp kapanırken tam alt kapanma bölgesine ulaşacak şekilde ayarla.',
      'Et eşit çıkana kadar parison programını ayarla; kontrol için parçaları tart ve kesit al.',
      'Şişirme basıncını, şişirme gecikmesini ve soğutma süresini ayarla; boyun ve kapanma kaynağını kontrol et.',
      'Çapak alma ve sızdırmazlık testini başlat; çapağı sabit oranda kırma olarak geri ver.',
      'Numunelerde düşürme ve üstten yük testleri yap, ardından ayarları kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Extrusion blow moulding', tr: 'Ekstrüzyon şişirme' },
    b: { en: 'Injection stretch blow moulding', tr: 'Enjeksiyon gerdirme şişirme' },
  },
  compare: [
    {
      aspect: { en: 'Starting shape', tr: 'Başlangıç şekli' },
      a: { en: 'A continuous tube (parison)', tr: 'Sürekli bir tüp (parison)' },
      b: { en: 'An injection-moulded preform with a finished neck', tr: 'Boynu bitmiş, enjeksiyonla basılmış bir preform' },
    },
    {
      aspect: { en: 'Flash and scrap', tr: 'Çapak ve fire' },
      a: { en: 'Flash to trim and regrind', tr: 'Kesilip kırılacak çapak var' },
      b: { en: 'No flash', tr: 'Çapak yok' },
    },
    {
      aspect: { en: 'Shapes', tr: 'Şekiller' },
      a: { en: 'Handles, offset necks, large and odd shapes', tr: 'Kulp, kaçık boyun, büyük ve düzensiz şekiller' },
      b: { en: 'Round or near-round bottles', tr: 'Yuvarlak veya yuvarlağa yakın şişeler' },
    },
    {
      aspect: { en: 'Typical material', tr: 'Tipik malzeme' },
      a: { en: 'HDPE, PP, PVC', tr: 'HDPE, PP, PVC' },
      b: { en: 'PET (stretching gives strength and clarity)', tr: 'PET (gerdirme dayanım ve şeffaflık verir)' },
    },
  ],
};

export const THERMO_DEEP: ProcessDeepDive = {
  slug: 'thermoforming',
  review: d,
  headings: {
    startup: { en: 'Setting up a new tool', tr: 'Yeni bir kalıbı devreye alma' },
    compare: { en: 'Thin gauge or heavy gauge?', tr: 'İnce levha mı, kalın levha mı?' },
  },
  lead: {
    en: 'A plastic sheet is warmed until it is soft like leather, pulled into a cold mould by vacuum and pressure, cooled for a moment and punched out. Yoghurt cups, food trays, blister packs and fridge liners are made this way.',
    tr: 'Plastik bir levha deri kıvamında yumuşayana kadar ısıtılır, vakum ve basınçla soğuk bir kalıba çekilir, kısa süre soğutulur ve kesilip çıkarılır. Yoğurt kapları, gıda tepsileri, blister ambalajlar ve buzdolabı iç kabinleri böyle üretilir.',
  },
  lineLead: {
    en: 'An inline thin-gauge thermoforming line for cups, left to right. Tap a number to see what each station does.',
    tr: 'Bardak üreten, hat içi ince levha termoform hattı, soldan sağa. Numaralara dokun, her istasyonun ne yaptığını gör.',
  },
  parts: [
    {
      key: 'roll',
      name: { en: 'Sheet roll and chain rails', tr: 'Levha rulosu ve zincir rayları' },
      does: {
        en: 'The sheet comes off a roll (or straight from an extruder) and is gripped at both edges by spiked chains that carry it through every station.',
        tr: 'Levha bir rulodan (veya doğrudan ekstrüderden) gelir ve her iki kenarından, onu tüm istasyonlardan taşıyan çivili zincirlerle tutulur.',
      },
      watch: {
        en: 'Sheet with uneven thickness or frozen-in orientation heats and shrinks unevenly, so the formed parts differ across the web.',
        tr: 'Kalınlığı düzensiz ya da donmuş yönlenmesi olan levha düzensiz ısınır ve çeker; bu yüzden şekillenen parçalar levha genişliği boyunca farklı çıkar.',
      },
    },
    {
      key: 'oven',
      name: { en: 'Oven (heaters)', tr: 'Fırın (ısıtıcılar)' },
      does: {
        en: 'Rows of ceramic, quartz or halogen heaters above and below the sheet bring it to forming temperature. Each zone can be set separately to heat edges or corners more.',
        tr: 'Levhanın üstündeki ve altındaki seramik, kuvars veya halojen ısıtıcı sıraları levhayı şekillendirme sıcaklığına getirir. Kenarları veya köşeleri daha çok ısıtmak için her bölge ayrı ayarlanabilir.',
      },
      watch: {
        en: 'The sheet must be soft through its whole thickness. Too fast heating burns the surface while the core is still stiff; too much sag lets the sheet touch the lower heaters.',
        tr: 'Levha tüm kalınlığı boyunca yumuşamalıdır. Çok hızlı ısıtma, çekirdek hâlâ sertken yüzeyi yakar; aşırı sarkma levhanın alt ısıtıcılara değmesine yol açar.',
      },
    },
    {
      key: 'plug',
      name: { en: 'Plug assist', tr: 'Ön gerdirme zımbası' },
      does: {
        en: 'Plugs push the soft sheet into each cavity before the vacuum pulls, carrying material to the bottom so the cup is not too thin there.',
        tr: 'Zımbalar, vakum çekmeden önce yumuşak levhayı her gözün içine iter; malzemeyi tabana taşıyarak bardağın orada fazla incelmesini önler.',
      },
      watch: {
        en: 'Plug material, temperature, shape and depth decide the wall thickness profile. A cold plug chills the sheet and leaves marks.',
        tr: 'Zımbanın malzemesi, sıcaklığı, şekli ve derinliği et kalınlığı dağılımını belirler. Soğuk zımba levhayı soğutur ve iz bırakır.',
      },
    },
    {
      key: 'mould',
      name: { en: 'Forming mould, vacuum and air', tr: 'Şekillendirme kalıbı, vakum ve hava' },
      does: {
        en: 'A water-cooled aluminium mould with small vent holes. Vacuum from below and compressed air from above press the sheet onto the mould surface, which copies the shape and cools it.',
        tr: 'Küçük hava delikleri olan, su ile soğutulan alüminyum kalıp. Alttan vakum ve üstten basınçlı hava levhayı kalıp yüzeyine bastırır; yüzey şekli kopyalar ve levhayı soğutur.',
      },
      watch: {
        en: 'Blocked vent holes leave soft corners and poor detail; webbing appears when too much sheet is drawn into a tight corner.',
        tr: 'Tıkalı hava delikleri yumuşak köşe ve zayıf detay bırakır; dar bir köşeye fazla levha çekildiğinde katlanma (webbing) oluşur.',
      },
    },
    {
      key: 'trim',
      name: { en: 'Trim press', tr: 'Kesme presi' },
      does: {
        en: 'Steel-rule or matched punch-and-die tools cut the formed parts out of the sheet in register with the forming station.',
        tr: 'Çelik bıçaklı ya da eşleşmiş zımba-matris kalıpları, şekillendirme istasyonuyla hizalı olarak parçaları levhadan keser.',
      },
      watch: {
        en: 'Cutting a sheet that is still warm gives angel hair and burrs; a shrinking web drifts out of register with the tool.',
        tr: 'Hâlâ ılık olan levhayı kesmek ince tel çapaklar (angel hair) ve çapak bırakır; çeken levha kalıpla hizasından kayar.',
      },
    },
    {
      key: 'stacker',
      name: { en: 'Stacker', tr: 'İstifleyici' },
      does: {
        en: 'Counts and nests the cut parts into stacks for packing.',
        tr: 'Kesilen parçaları sayar ve paketleme için iç içe istifler.',
      },
      watch: {
        en: 'Parts that stick together in the stack usually have too little draft or were stacked while still warm.',
        tr: 'İstifte birbirine yapışan parçaların genellikle kalıp çıkma açısı yetersizdir ya da hâlâ ılıkken istiflenmiştir.',
      },
    },
    {
      key: 'skeleton',
      name: { en: 'Skeleton winder or granulator', tr: 'İskelet sarıcı veya kırıcı' },
      does: {
        en: 'What is left of the sheet after trimming, the skeleton, is wound up or ground straight back into flakes for the sheet extruder.',
        tr: 'Kesimden sonra levhadan geriye kalan iskelet sarılır ya da doğrudan levha ekstrüderi için pul halinde kırılır.',
      },
      watch: {
        en: 'Skeleton is often a large share of the sheet, so it must be kept clean and returned at a steady ratio.',
        tr: 'İskelet çoğu zaman levhanın büyük bir kısmıdır; bu yüzden temiz tutulmalı ve sabit bir oranda geri verilmelidir.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'All stations work at the same time on different parts of the web; each index moves the sheet one step forward.',
    tr: 'Tüm istasyonlar aynı anda levhanın farklı bölümleri üzerinde çalışır; her ilerletme levhayı bir adım ileri taşır.',
  },
  stages: [
    {
      key: 'index',
      name: { en: 'Index', tr: 'İlerletme' },
      does: { en: 'The chains move the heated sheet into the former and the formed parts into the trim press.', tr: 'Zincirler ısınmış levhayı şekillendirme istasyonuna, şekillenmiş parçaları kesme presine taşır.' },
    },
    {
      key: 'close',
      name: { en: 'Close and plug', tr: 'Kapama ve zımba' },
      does: { en: 'The mould rises and seals against the sheet; the plugs push the sheet into the cavities.', tr: 'Kalıp yükselir ve levhaya sızdırmaz şekilde dayanır; zımbalar levhayı gözlerin içine iter.' },
    },
    {
      key: 'form',
      name: { en: 'Vacuum and pressure forming', tr: 'Vakum ve basınçla şekillendirme' },
      does: { en: 'Vacuum and air press the sheet against the cold cavity walls.', tr: 'Vakum ve hava levhayı soğuk göz duvarlarına bastırır.' },
    },
    {
      key: 'cool',
      name: { en: 'Cooling', tr: 'Soğutma' },
      does: { en: 'The parts stay on the mould until they are stiff enough to keep their shape.', tr: 'Parçalar şekillerini koruyacak kadar sertleşene dek kalıpta kalır.' },
    },
    {
      key: 'release',
      name: { en: 'Release', tr: 'Ayırma' },
      does: { en: 'A short air blow frees the parts, the mould drops and the plugs lift.', tr: 'Kısa bir hava üflemesi parçaları ayırır, kalıp iner ve zımbalar kalkar.' },
    },
    {
      key: 'trim',
      name: { en: 'Trim and stack', tr: 'Kesme ve istifleme' },
      does: { en: 'The previous set of parts is punched out and stacked; the skeleton moves on.', tr: 'Bir önceki parça grubu kesilir ve istiflenir; iskelet yoluna devam eder.' },
    },
  ],
  settings: [
    {
      key: 'heater',
      name: { en: 'Heater settings and heating time', tr: 'Isıtıcı ayarları ve ısıtma süresi' },
      affects: { en: 'Sheet temperature and how even it is across the web and through the thickness.', tr: 'Levha sıcaklığını ve bunun levha boyunca ve kalınlık içinde ne kadar eşit olduğunu belirler.' },
      tooHigh: { en: 'Excess sag, webbing, thin spots, blistering or a glossy, degraded surface.', tr: 'Aşırı sarkma, katlanma, ince noktalar, kabarma veya parlak, bozulmuş yüzey.' },
      tooLow: { en: 'Poor detail, stress whitening, cracking in corners, parts that spring back.', tr: 'Zayıf detay, gerilme beyazlaması, köşelerde çatlama, geri esneyen parçalar.' },
    },
    {
      key: 'plug-depth',
      name: { en: 'Plug depth and timing', tr: 'Zımba derinliği ve zamanlaması' },
      affects: { en: 'How material is shared between bottom, walls and rim.', tr: 'Malzemenin taban, duvarlar ve ağız arasında nasıl paylaştırıldığını belirler.' },
      tooHigh: { en: 'Thin rims and side walls, plug marks on the bottom.', tr: 'İnce ağız ve yan duvarlar, tabanda zımba izleri.' },
      tooLow: { en: 'Thin bottoms and corners that fail top-load or drop tests.', tr: 'Üstten yük veya düşürme testlerinde kalan ince taban ve köşeler.' },
    },
    {
      key: 'vacuum-air',
      name: { en: 'Vacuum and forming air', tr: 'Vakum ve şekillendirme havası' },
      affects: { en: 'How sharply the sheet copies the mould and how fast it cools.', tr: 'Levhanın kalıbı ne kadar keskin kopyaladığını ve ne kadar hızlı soğuduğunu belirler.' },
      tooHigh: { en: 'Sheet torn at thin spots, marks from vent holes.', tr: 'İnce noktalarda yırtılan levha, hava deliklerinden kalan izler.' },
      tooLow: { en: 'Rounded corners, unclear embossing, slow cooling.', tr: 'Yuvarlaklaşmış köşeler, belirsiz kabartma, yavaş soğuma.' },
    },
    {
      key: 'mould-temp',
      name: { en: 'Mould temperature', tr: 'Kalıp sıcaklığı' },
      affects: { en: 'Cooling speed, gloss, shrinkage and, for PP and PET, crystallinity.', tr: 'Soğuma hızını, parlaklığı, çekmeyi ve PP ile PET’te kristalliği etkiler.' },
      tooHigh: { en: 'Slower cycle, parts that deform after release.', tr: 'Yavaşlayan çevrim, ayrıldıktan sonra deforme olan parçalar.' },
      tooLow: { en: 'Chill marks, frozen-in stress, parts that warp later.', tr: 'Soğuk izleri, donmuş gerilme, sonradan çarpılan parçalar.' },
    },
    {
      key: 'cycle',
      name: { en: 'Cycle rate', tr: 'Çevrim hızı' },
      affects: { en: 'Output; also the time the sheet spends in the oven and on the mould.', tr: 'Kapasiteyi; ayrıca levhanın fırında ve kalıpta geçirdiği süreyi belirler.' },
      tooHigh: { en: 'Under-heated sheet and parts released too warm.', tr: 'Yeterince ısınmamış levha ve fazla sıcak ayrılan parçalar.' },
      tooLow: { en: 'Lost output; the sheet may overheat if the oven is not turned down.', tr: 'Kapasite kaybı; fırın kısılmazsa levha aşırı ısınabilir.' },
    },
  ],
  productsLead: {
    en: 'The same principle makes very different parts: what changes is the sheet, the mould and the gauge.',
    tr: 'Aynı prensip çok farklı parçalar verir: değişen levha, kalıp ve kalınlıktır.',
  },
  products: [
    {
      key: 'cups',
      name: { en: 'Cups and dairy pots', tr: 'Bardak ve süt ürünü kapları' },
      how: { en: 'Multi-cavity, plug-assisted forming with in-line trimming and stacking at high speed.', tr: 'Yüksek hızda, zımba destekli, çok gözlü şekillendirme; hat içi kesme ve istifleme.' },
      polymers: ['pp', 'ps', 'pla'],
    },
    {
      key: 'trays',
      name: { en: 'Food trays and clamshells', tr: 'Gıda tepsileri ve menteşeli kaplar' },
      how: { en: 'Clear or coloured sheet, often with a barrier layer for meat and ready meals.', tr: 'Şeffaf veya renkli levha; et ve hazır yemek için çoğunlukla bariyer katmanlı.' },
      polymers: ['pet', 'pp', 'ps'],
    },
    {
      key: 'blister',
      name: { en: 'Blister packs', tr: 'Blister ambalajlar' },
      how: { en: 'Small cavities in thin clear film, sealed to foil or card; pharmaceuticals and small goods.', tr: 'İnce şeffaf filmde küçük gözler, folyo veya kartona yapıştırılır; ilaç ve küçük ürünler.' },
      polymers: ['pvc', 'pet'],
    },
    {
      key: 'liners',
      name: { en: 'Fridge liners and bath tubs', tr: 'Buzdolabı iç kabini ve küvetler' },
      how: { en: 'Heavy-gauge single sheets formed one at a time, often with deep draws.', tr: 'Tek tek şekillendirilen kalın levhalar, çoğunlukla derin çekmeyle.' },
      polymers: ['abs', 'ps', 'pmma'],
    },
    {
      key: 'panels',
      name: { en: 'Vehicle and machine panels', tr: 'Araç ve makine panelleri' },
      how: { en: 'Large parts in low volumes where an injection mould would cost too much.', tr: 'Enjeksiyon kalıbının fazla pahalıya geleceği düşük adetli büyük parçalar.' },
      polymers: ['abs', 'pc', 'hdpe'],
    },
    {
      key: 'clear',
      name: { en: 'Clear displays and covers', tr: 'Şeffaf teşhir ve kapaklar' },
      how: { en: 'Clear sheet dried before heating to avoid bubbles.', tr: 'Kabarcık oluşmaması için ısıtmadan önce kurutulmuş şeffaf levha.' },
      polymers: ['petg', 'pc', 'pmma'],
    },
  ],
  startup: {
    en: [
      'Dry the sheet if it is hygroscopic (PC, PMMA, PETG), and check its thickness across the width.',
      'Heat the oven zones and the mould water; set the chain width to the sheet.',
      'Run sheet through the oven and check sag and surface temperature across the web.',
      'Start forming with gentle vacuum, then add plug depth and forming air until the shape is complete.',
      'Cut sections from parts and measure wall thickness in bottoms and corners; adjust plug and heater zones.',
      'Set the trim press in register, start stacking and record the settings.',
    ],
    tr: [
      'Levha nem çekiyorsa (PC, PMMA, PETG) kurut ve genişlik boyunca kalınlığını kontrol et.',
      'Fırın bölgelerini ve kalıp suyunu ısıt; zincir genişliğini levhaya göre ayarla.',
      'Levhayı fırından geçir; levha boyunca sarkmayı ve yüzey sıcaklığını kontrol et.',
      'Hafif vakumla şekillendirmeye başla; ardından şekil tamamlanana kadar zımba derinliği ve şekillendirme havası ekle.',
      'Parçalardan kesit al, taban ve köşelerde et kalınlığını ölç; zımbayı ve ısıtıcı bölgelerini ayarla.',
      'Kesme presini hizala, istiflemeyi başlat ve ayarları kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Thin gauge (roll-fed)', tr: 'İnce levha (rulodan beslemeli)' },
    b: { en: 'Heavy gauge (sheet-fed)', tr: 'Kalın levha (plaka beslemeli)' },
  },
  compare: [
    {
      aspect: { en: 'Material form', tr: 'Malzeme biçimi' },
      a: { en: 'Thin sheet or film on a roll', tr: 'Ruloda ince levha veya film' },
      b: { en: 'Cut sheets, loaded one by one', tr: 'Tek tek yüklenen kesilmiş levhalar' },
    },
    {
      aspect: { en: 'Speed and volume', tr: 'Hız ve adet' },
      a: { en: 'Very fast, millions of parts', tr: 'Çok hızlı, milyonlarca parça' },
      b: { en: 'Slow, small to medium series', tr: 'Yavaş, küçük ve orta seriler' },
    },
    {
      aspect: { en: 'Trimming', tr: 'Kesme' },
      a: { en: 'In line, punched in the machine', tr: 'Hat içinde, makinede zımbayla' },
      b: { en: 'Often by CNC router afterwards', tr: 'Çoğunlukla sonradan CNC freze ile' },
    },
    {
      aspect: { en: 'Typical products', tr: 'Tipik ürünler' },
      a: { en: 'Cups, trays, lids, blisters', tr: 'Bardak, tepsi, kapak, blister' },
      b: { en: 'Liners, panels, covers, pallets', tr: 'İç kabinler, paneller, kapaklar, paletler' },
    },
  ],
};

export const PROCESS_DEEP_DIVES: ProcessDeepDive[] = [
  EXTRUSION_DEEP, INJECTION_DEEP, COMPOUNDING_DEEP, BLOW_DEEP, THERMO_DEEP,
  ROTO_DEEP, COMPRESSION_DEEP, TRANSFER_DEEP, COMPOSITE_DEEP,
];
export const getProcessDeepDive = (slug: string) => PROCESS_DEEP_DIVES.find((p) => p.slug === slug);
