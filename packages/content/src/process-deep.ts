import type { Bi, ReviewState } from './types';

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
  settings: ProcessSetting[];
  products: ProcessProduct[];
  startup: Bi<string[]>;
  compare: { aspect: Bi<string>; a: Bi<string>; b: Bi<string> }[];
  compareHeads: { a: Bi<string>; b: Bi<string> };
}

const d = 'draft' as const;

export const EXTRUSION_DEEP: ProcessDeepDive = {
  slug: 'extrusion',
  review: d,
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
  review: d,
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

export const PROCESS_DEEP_DIVES: ProcessDeepDive[] = [EXTRUSION_DEEP, INJECTION_DEEP];
export const getProcessDeepDive = (slug: string) => PROCESS_DEEP_DIVES.find((p) => p.slug === slug);
