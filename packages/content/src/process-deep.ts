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
  screwZones: { key: string; name: Bi<string>; does: Bi<string> }[];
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
  screwZones: [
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

export const PROCESS_DEEP_DIVES: ProcessDeepDive[] = [EXTRUSION_DEEP];
export const getProcessDeepDive = (slug: string) => PROCESS_DEEP_DIVES.find((p) => p.slug === slug);
