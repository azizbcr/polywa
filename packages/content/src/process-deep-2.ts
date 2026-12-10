import type { ProcessDeepDive } from './process-deep';

const d = 'draft' as const;

export const ROTO_DEEP: ProcessDeepDive = {
  slug: 'rotational-molding',
  review: d,
  headings: {
    line: { en: 'Meet the machine', tr: 'Makineyi tanı' },
    lineHint: {
      en: 'The drawing is schematic: one arm of a carousel machine. Real machines carry several arms that move between the stations in turn.',
      tr: 'Çizim temsilidir: döner tablalı (karusel) bir makinenin tek kolu. Gerçek makinelerde birkaç kol istasyonlar arasında sırayla dolaşır.',
    },
    startup: { en: 'Setting up a new mould', tr: 'Yeni bir kalıbı devreye alma' },
    compare: { en: 'Rotational moulding or blow moulding?', tr: 'Rotasyonel kalıplama mı, şişirme mi?' },
  },
  lead: {
    en: 'Plastic powder is poured into a hollow mould, the mould is closed and turned slowly about two axes inside a hot oven. The powder sticks to the hot wall layer by layer, melts into a skin, and the part is cooled while it keeps turning. No pressure, no screw: water tanks, kayaks, playground slides and road barriers are made this way.',
    tr: 'Plastik toz içi boş bir kalıba dökülür, kalıp kapatılır ve sıcak bir fırının içinde iki eksende yavaşça döndürülür. Toz katman katman sıcak duvara yapışır, eriyip bir kabuk oluşturur; parça dönmeye devam ederken soğutulur. Basınç yok, vida yok: su depoları, kanolar, oyun parkı kaydırakları ve yol bariyerleri böyle üretilir.',
  },
  lineLead: {
    en: 'A carousel rotational moulding machine running one cycle on one arm: load, oven, cooling, unload. Tap a number to see what each station does and what to watch.',
    tr: 'Karusel tipi bir rotasyonel kalıplama makinesi, tek kol üzerinde bir çevrimi oynatıyor: dolum, fırın, soğutma, boşaltma. Numaralara dokun, her istasyonun ne yaptığını ve nelere dikkat edileceğini gör.',
  },
  parts: [
    {
      key: 'powder',
      name: { en: 'Pulveriser and powder', tr: 'Öğütücü ve toz' },
      does: {
        en: 'Pellets are ground into a fine, free-flowing powder in a disc mill, sieved and often coloured by dry-blending pigment. The powder is weighed for each mould: the shot weight sets the wall thickness.',
        tr: 'Granüller disk değirmende ince, akışkan bir toza öğütülür, elenir ve çoğu zaman pigmentle kuru karıştırılarak renklendirilir. Toz her kalıp için tartılır: şarj ağırlığı et kalınlığını belirler.',
      },
      watch: {
        en: 'Powder with tails, flakes or too many coarse particles flows badly and packs loosely, which leaves bubbles and a rough inner surface.',
        tr: 'Kuyruklu, pul pul ya da fazla iri taneli toz kötü akar ve gevşek dolar; bu da kabarcıklara ve pürüzlü bir iç yüzeye yol açar.',
      },
    },
    {
      key: 'mould',
      name: { en: 'Mould and vent', tr: 'Kalıp ve hava tahliyesi' },
      does: {
        en: 'A thin-walled mould of cast aluminium or fabricated sheet steel, in two or more pieces clamped together. A vent tube lets air in and out as the air inside heats and cools.',
        tr: 'Döküm alüminyum ya da sacdan imal, ince cidarlı, iki veya daha çok parçanın birbirine kenetlendiği bir kalıp. Bir hava tahliye borusu, içerideki hava ısınıp soğudukça havanın girip çıkmasını sağlar.',
      },
      watch: {
        en: 'A blocked or missing vent lets pressure build up, so melt is pushed out at the parting line or the part is sucked inward while cooling. Release agent must be renewed before parts start to stick.',
        tr: 'Tıkalı ya da hiç olmayan hava tahliyesi basınç oluşturur; eriyik ayrım çizgisinden dışarı itilir veya parça soğurken içe çöker. Parçalar yapışmaya başlamadan kalıp ayırıcı yenilenmelidir.',
      },
    },
    {
      key: 'arm',
      name: { en: 'Arm and biaxial rotation', tr: 'Kol ve iki eksenli dönüş' },
      does: {
        en: 'The arm turns the mould slowly around a major and a minor axis at the same time, so every part of the inner wall passes through the pool of powder again and again.',
        tr: 'Kol, kalıbı aynı anda bir ana ve bir yan eksen etrafında yavaşça döndürür; böylece iç duvarın her bölgesi toz havuzunun içinden defalarca geçer.',
      },
      watch: {
        en: 'The ratio between the two speeds decides where material piles up. A poor ratio leaves thick and thin spots, especially at the ends of long parts.',
        tr: 'İki hız arasındaki oran malzemenin nerede biriktiğini belirler. Uygun olmayan bir oran, özellikle uzun parçaların uçlarında kalın ve ince bölgeler bırakır.',
      },
    },
    {
      key: 'oven',
      name: { en: 'Oven', tr: 'Fırın' },
      does: {
        en: 'A gas-fired or electric hot-air oven heats the mould from outside. The powder touching the hot wall sticks, sinters and melts first; the next layers follow until all the powder has been picked up.',
        tr: 'Gazlı ya da elektrikli sıcak hava fırını kalıbı dışarıdan ısıtır. Sıcak duvara değen toz önce yapışır, sinterlenir ve erir; sonraki katmanlar, tozun tamamı alınana kadar onu izler.',
      },
      watch: {
        en: 'Heating time is the main setting of the whole process. Too short leaves bubbles and a powdery inside; too long yellows and degrades the inner surface and weakens impact strength.',
        tr: 'Isıtma süresi tüm sürecin ana ayarıdır. Kısa kalırsa kabarcık ve tozlu bir iç yüzey kalır; uzun tutulursa iç yüzey sararır, bozunur ve darbe dayanımı düşer.',
      },
    },
    {
      key: 'probe',
      name: { en: 'Internal air temperature probe', tr: 'İç hava sıcaklık sensörü' },
      does: {
        en: 'A wireless sensor in the vent reads the temperature of the air inside the mould throughout the cycle. Its curve shows when the powder starts to stick, when it has fully melted and when the part has frozen.',
        tr: 'Hava tahliyesine yerleştirilen kablosuz bir sensör, çevrim boyunca kalıbın içindeki havanın sıcaklığını okur. Eğrisi tozun ne zaman yapışmaya başladığını, ne zaman tamamen eridiğini ve parçanın ne zaman katılaştığını gösterir.',
      },
      watch: {
        en: 'Running by oven time alone hides changes in ambient conditions, mould and powder. Settings are best set by the peak inner air temperature found with trial parts.',
        tr: 'Yalnızca fırın süresine göre çalışmak ortam, kalıp ve tozdaki değişimleri gizler. Ayarlar en iyi, deneme parçalarıyla bulunan en yüksek iç hava sıcaklığına göre yapılır.',
      },
    },
    {
      key: 'cooling',
      name: { en: 'Cooling chamber', tr: 'Soğutma odası' },
      does: {
        en: 'Fans blow ambient air over the still-rotating mould, sometimes with a fine water mist. The part freezes from the mould side inward and shrinks away from the wall.',
        tr: 'Fanlar, dönmeye devam eden kalıbın üzerine ortam havası üfler; bazen ince bir su sisi de eklenir. Parça kalıp tarafından içe doğru katılaşır ve duvardan ayrılarak çeker.',
      },
      watch: {
        en: 'Cooling too fast, or from one side only, warps the part and can pull it off the wall early. Cooling slowly gives higher crystallinity and stiffness but a longer cycle.',
        tr: 'Çok hızlı ya da tek taraftan soğutmak parçayı çarpıtır ve erken duvardan ayırabilir. Yavaş soğutma kristalliği ve rijitliği artırır ama çevrimi uzatır.',
      },
    },
    {
      key: 'unload',
      name: { en: 'Load and unload station', tr: 'Dolum ve boşaltma istasyonu' },
      does: {
        en: 'The mould is opened, the part is lifted out, the mould is cleaned if needed, the next shot of powder and any inserts are put in and the mould is closed again.',
        tr: 'Kalıp açılır, parça çıkarılır, gerekirse kalıp temizlenir, bir sonraki toz şarjı ve varsa insertler konur ve kalıp yeniden kapatılır.',
      },
      watch: {
        en: 'This is the only manual step, so it often sets the pace of the machine. Parts taken out too warm keep shrinking and warp unless held in a cooling jig.',
        tr: 'Tek elle yapılan adım budur ve çoğu zaman makinenin hızını belirler. Fazla sıcak çıkarılan parçalar soğutma fikstüründe tutulmazsa çekmeye devam eder ve çarpılır.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'What happens inside the mould during one turn of the carousel. The internal air temperature curve shows each step as a change in slope.',
    tr: 'Karuselin bir turunda kalıbın içinde olanlar. İç hava sıcaklık eğrisi her adımı eğimde bir değişim olarak gösterir.',
  },
  stages: [
    {
      key: 'load',
      name: { en: 'Load', tr: 'Dolum' },
      does: { en: 'A weighed shot of powder goes into the cold, open mould, which is then clamped shut.', tr: 'Soğuk ve açık kalıba tartılmış toz şarjı konur, ardından kalıp kenetlenerek kapatılır.' },
    },
    {
      key: 'heat',
      name: { en: 'Heat and stick', tr: 'Isınma ve yapışma' },
      does: { en: 'In the oven the mould wall warms up while the powder tumbles loose inside, until the first particles start to stick to the wall.', tr: 'Fırında kalıp duvarı ısınırken toz içeride serbestçe yuvarlanır; sonunda ilk taneler duvara yapışmaya başlar.' },
    },
    {
      key: 'melt',
      name: { en: 'Melt and densify', tr: 'Erime ve yoğunlaşma' },
      does: { en: 'All the powder is picked up and melts into a skin. Trapped air slowly dissolves out of the melt; this is why bubbles disappear only near the end of heating.', tr: 'Tozun tamamı alınır ve eriyip bir kabuk oluşturur. Hapsolan hava eriyikten yavaşça çözülerek ayrılır; kabarcıkların ancak ısıtmanın sonuna doğru kaybolmasının nedeni budur.' },
    },
    {
      key: 'cool',
      name: { en: 'Cool', tr: 'Soğutma' },
      does: { en: 'Out of the oven and still rotating, the mould is cooled by air and water mist; the melt freezes and crystallises from the outside in.', tr: 'Fırından çıkan ve dönmeye devam eden kalıp hava ve su sisiyle soğutulur; eriyik dıştan içe doğru katılaşır ve kristallenir.' },
    },
    {
      key: 'unload',
      name: { en: 'Demould', tr: 'Kalıptan çıkarma' },
      does: { en: 'The part has shrunk away from the wall; the mould is opened and the hollow part is lifted out in one piece.', tr: 'Parça çekerek duvardan ayrılmıştır; kalıp açılır ve içi boş parça tek parça halinde çıkarılır.' },
    },
  ],
  settings: [
    {
      key: 'oven-time',
      name: { en: 'Oven temperature and time', tr: 'Fırın sıcaklığı ve süresi' },
      affects: { en: 'How far the melt gets: sintered, fully melted, bubble free, or degraded.', tr: 'Eriyiğin ne aşamaya geldiğini belirler: sinterlenmiş, tamamen erimiş, kabarcıksız ya da bozunmuş.' },
      tooHigh: { en: 'Yellow, smelly inner surface, brittle parts, lower impact strength.', tr: 'Sararmış, kokulu iç yüzey, gevrek parçalar, düşük darbe dayanımı.' },
      tooLow: { en: 'Bubbles in the wall, powdery or rough inner surface, weak parts.', tr: 'Duvarda kabarcıklar, tozlu ya da pürüzlü iç yüzey, zayıf parçalar.' },
    },
    {
      key: 'ratio',
      name: { en: 'Rotation speeds and ratio', tr: 'Dönüş hızları ve oranı' },
      affects: { en: 'How evenly the powder is spread over the wall.', tr: 'Tozun duvara ne kadar eşit dağıldığını belirler.' },
      tooHigh: { en: 'Powder thrown to the far ends, thick ends and thin middle.', tr: 'Toz uç kısımlara savrulur; uçlar kalın, orta ince olur.' },
      tooLow: { en: 'Material pools in low spots and flat faces stay thin.', tr: 'Malzeme alçak bölgelerde birikir, düz yüzeyler ince kalır.' },
    },
    {
      key: 'cooling-rate',
      name: { en: 'Cooling rate', tr: 'Soğutma hızı' },
      affects: { en: 'Warpage, shrinkage, crystallinity and cycle time.', tr: 'Çarpılmayı, çekmeyi, kristalliği ve çevrim süresini etkiler.' },
      tooHigh: { en: 'Warped faces, voids at the inner surface, parts pulling off the wall early.', tr: 'Çarpık yüzeyler, iç yüzeyde boşluklar, duvardan erken ayrılan parçalar.' },
      tooLow: { en: 'Long cycles, stiffer but more brittle parts.', tr: 'Uzun çevrimler; daha rijit ama daha gevrek parçalar.' },
    },
    {
      key: 'shot',
      name: { en: 'Shot weight', tr: 'Şarj ağırlığı' },
      affects: { en: 'Average wall thickness of the part.', tr: 'Parçanın ortalama et kalınlığını belirler.' },
      tooHigh: { en: 'Heavier parts and longer heating to melt it all.', tr: 'Daha ağır parçalar ve hepsini eritmek için daha uzun ısıtma.' },
      tooLow: { en: 'Thin walls that fail drop or load tests.', tr: 'Düşürme veya yük testlerinde kalan ince duvarlar.' },
    },
    {
      key: 'powder-quality',
      name: { en: 'Powder quality', tr: 'Toz kalitesi' },
      affects: { en: 'How well the powder flows and packs, which decides bubbles and surface.', tr: 'Tozun ne kadar iyi aktığını ve dolduğunu; dolayısıyla kabarcıkları ve yüzeyi belirler.' },
      tooHigh: { en: 'Too many fines dust the air and can clump.', tr: 'Fazla ince toz havada uçuşur ve topaklanabilir.' },
      tooLow: { en: 'Coarse particles and tails leave pinholes and bubbles.', tr: 'İri taneler ve kuyruklar iğne deliği ve kabarcık bırakır.' },
    },
  ],
  productsLead: {
    en: 'The same machine makes very different products: change the mould, the powder and the cycle.',
    tr: 'Aynı makine çok farklı ürünler verir: kalıbı, tozu ve çevrimi değiştirmek yeter.',
  },
  products: [
    {
      key: 'tanks',
      name: { en: 'Water and chemical tanks', tr: 'Su ve kimyasal depoları' },
      how: { en: 'Large one-piece tanks with even walls and no weld lines; UV-stabilised for outdoor use.', tr: 'Eşit cidarlı, kaynak çizgisiz, büyük tek parça depolar; dış ortam için UV stabilizeli.' },
      polymers: ['lldpe', 'mdpe', 'hdpe'],
    },
    {
      key: 'fuel',
      name: { en: 'Fuel and oil tanks', tr: 'Yakıt ve yağ depoları' },
      how: { en: 'Tractor, boat and generator tanks; crosslinkable PE or a barrier layer for low permeation.', tr: 'Traktör, tekne ve jeneratör depoları; düşük geçirgenlik için çapraz bağlanabilir PE ya da bariyer katmanı.' },
      polymers: ['pe-x', 'hdpe', 'pa6'],
    },
    {
      key: 'kayaks',
      name: { en: 'Kayaks and boats', tr: 'Kano ve tekneler' },
      how: { en: 'Long hollow hulls that must take knocks; sometimes foamed between two skins.', tr: 'Darbelere dayanması gereken uzun, içi boş gövdeler; bazen iki kabuk arasında köpüklendirilir.' },
      polymers: ['lldpe', 'pe-x'],
    },
    {
      key: 'playground',
      name: { en: 'Playground and leisure', tr: 'Oyun parkı ve eğlence' },
      how: { en: 'Slides, tunnels and outdoor furniture in bright, UV-stable colours.', tr: 'Parlak, UV’ye dayanıklı renklerde kaydırak, tünel ve dış mekân mobilyaları.' },
      polymers: ['lldpe', 'mdpe'],
    },
    {
      key: 'barriers',
      name: { en: 'Road barriers and cones', tr: 'Yol bariyerleri ve dubalar' },
      how: { en: 'Hollow units filled with water or sand on site.', tr: 'Sahada su ya da kum ile doldurulan içi boş elemanlar.' },
      polymers: ['lldpe', 'hdpe'],
    },
    {
      key: 'ducts',
      name: { en: 'Ducts and technical parts', tr: 'Kanallar ve teknik parçalar' },
      how: { en: 'Complex air ducts and housings in low volumes where a blow mould would cost too much.', tr: 'Şişirme kalıbının fazla pahalıya geleceği düşük adetli karmaşık hava kanalları ve gövdeler.' },
      polymers: ['pa6', 'pa12', 'pp'],
    },
  ],
  startup: {
    en: [
      'Check the mould: clean parting lines, tight clamps, a free vent, fresh release agent.',
      'Check the powder: dry flow, particle size and colour blend; weigh the shot.',
      'Fit the internal air temperature probe and set the rotation ratio for the part shape.',
      'Run a first part with a cautious oven time, then cut sections and look at bubbles and the inner surface.',
      'Raise or lower the oven time until the wall is bubble free and the inner surface is not yellowed; note the peak inner air temperature.',
      'Set cooling so the part stays on the wall until it is stiff, check wall thickness at corners and ends, and record the settings.',
    ],
    tr: [
      'Kalıbı kontrol et: temiz ayrım çizgileri, sıkı kelepçeler, açık hava tahliyesi, taze kalıp ayırıcı.',
      'Tozu kontrol et: akışkanlık, tane boyutu ve renk karışımı; şarjı tart.',
      'İç hava sıcaklık sensörünü tak ve dönüş oranını parça şekline göre ayarla.',
      'İlk parçayı temkinli bir fırın süresiyle çıkar; kesit al, kabarcıklara ve iç yüzeye bak.',
      'Duvar kabarcıksız ve iç yüzey sararmamış olana kadar fırın süresini artır ya da azalt; en yüksek iç hava sıcaklığını not et.',
      'Soğutmayı, parça sertleşene kadar duvarda kalacak şekilde ayarla; köşe ve uçlarda et kalınlığını ölç ve ayarları kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Rotational moulding', tr: 'Rotasyonel kalıplama' },
    b: { en: 'Extrusion blow moulding', tr: 'Ekstrüzyon şişirme' },
  },
  compare: [
    {
      aspect: { en: 'Pressure and tooling', tr: 'Basınç ve kalıp' },
      a: { en: 'No pressure; thin, low-cost moulds', tr: 'Basınç yok; ince, düşük maliyetli kalıplar' },
      b: { en: 'Blow pressure; stronger, costlier moulds', tr: 'Şişirme basıncı; daha dayanıklı, daha pahalı kalıplar' },
    },
    {
      aspect: { en: 'Part size and volume', tr: 'Parça boyutu ve adet' },
      a: { en: 'Very large parts, small to medium series', tr: 'Çok büyük parçalar, küçük ve orta seriler' },
      b: { en: 'Small to large parts, high volumes', tr: 'Küçükten büyüğe parçalar, yüksek adet' },
    },
    {
      aspect: { en: 'Wall', tr: 'Duvar' },
      a: { en: 'Even, thick corners, almost no frozen-in stress', tr: 'Eşit, köşeleri kalın, neredeyse donmuş gerilmesiz' },
      b: { en: 'Thinner in corners and far from the pinch-off', tr: 'Köşelerde ve sıkıştırma hattından uzakta daha ince' },
    },
    {
      aspect: { en: 'Cycle and materials', tr: 'Çevrim ve malzeme' },
      a: { en: 'Long cycles, mostly PE powders', tr: 'Uzun çevrimler, çoğunlukla PE tozları' },
      b: { en: 'Short cycles, wide range of grades', tr: 'Kısa çevrimler, geniş malzeme yelpazesi' },
    },
  ],
};

export const COMPRESSION_DEEP: ProcessDeepDive = {
  slug: 'compression-molding',
  review: d,
  headings: {
    line: { en: 'Meet the press', tr: 'Presi tanı' },
    lineHint: {
      en: 'The drawing is schematic: a downstroke hydraulic press with a heated positive mould. Real presses differ in size, stroke and heating.',
      tr: 'Çizim temsilidir: ısıtmalı, pozitif kalıplı, yukarıdan basan hidrolik bir pres. Gerçek presler boyut, strok ve ısıtma yönünden farklıdır.',
    },
    startup: { en: 'Setting up a new mould', tr: 'Yeni bir kalıbı devreye alma' },
    compare: { en: 'Compression or transfer moulding?', tr: 'Kompresyon mu, transfer mi?' },
  },
  lead: {
    en: 'A weighed charge of material is laid into the open half of a hot mould, the press closes and squeezes it until it fills every corner, and it stays under pressure until it has cured. Rubber seals, SMC body panels, electrical parts and melamine tableware are made this way.',
    tr: 'Tartılmış bir malzeme şarjı sıcak kalıbın açık yarısına konur; pres kapanır ve onu her köşeyi doldurana kadar sıkıştırır; malzeme kürlenene kadar basınç altında kalır. Kauçuk contalar, SMC kaporta panelleri, elektrik parçaları ve melamin sofra eşyaları böyle üretilir.',
  },
  lineLead: {
    en: 'A hydraulic compression press running one cycle. Tap a number to see what each part does and what to watch.',
    tr: 'Hidrolik bir kompresyon presi bir çevrimi oynatıyor. Numaralara dokun, her parçanın ne yaptığını ve nelere dikkat edileceğini gör.',
  },
  parts: [
    {
      key: 'cylinder',
      name: { en: 'Hydraulic cylinder', tr: 'Hidrolik silindir' },
      does: {
        en: 'Drives the upper platen down fast, slows it just before touching the charge, then builds full moulding pressure and holds it.',
        tr: 'Üst tablayı hızla indirir, şarja değmeden hemen önce yavaşlatır, ardından tam kalıplama basıncını kurar ve korur.',
      },
      watch: {
        en: 'Closing too fast at the end traps air and pushes the charge out before it flows; closing too slowly lets the surface cure before the mould is full.',
        tr: 'Sonda çok hızlı kapanmak hava hapseder ve şarjı akmadan dışarı iter; çok yavaş kapanmak kalıp dolmadan yüzeyin kürlenmesine izin verir.',
      },
    },
    {
      key: 'platens',
      name: { en: 'Heated platens', tr: 'Isıtmalı tablalar' },
      does: {
        en: 'Thick steel plates with electric heaters, steam or oil channels carry the mould halves and keep them at curing temperature.',
        tr: 'Elektrikli ısıtıcı, buhar ya da yağ kanalları olan kalın çelik plakalar, kalıp yarılarını taşır ve kürlenme sıcaklığında tutar.',
      },
      watch: {
        en: 'Cold spots at the platen edges give under-cured, sticky or porous areas; platens must stay parallel or the part is thicker on one side.',
        tr: 'Tabla kenarlarındaki soğuk bölgeler az kürlenmiş, yapışkan ya da gözenekli alanlar verir; tablalar paralel kalmalıdır, yoksa parça bir tarafta daha kalın çıkar.',
      },
    },
    {
      key: 'mould',
      name: { en: 'Mould: plunger and cavity', tr: 'Kalıp: zımba ve göz' },
      does: {
        en: 'The upper half (plunger or force) fits into the lower half (cavity) with a small clearance. Material that is too much escapes through this gap as flash.',
        tr: 'Üst yarı (zımba) küçük bir boşlukla alt yarının (göz) içine girer. Fazla malzeme bu boşluktan çapak olarak dışarı kaçar.',
      },
      watch: {
        en: 'Worn land areas let thick flash form; a scratched or dirty cavity makes parts stick and leaves marks on the surface.',
        tr: 'Aşınmış kenar yüzeyleri kalın çapak oluşmasına izin verir; çizik ya da kirli göz parçaların yapışmasına ve yüzeyde iz kalmasına neden olur.',
      },
    },
    {
      key: 'charge',
      name: { en: 'Charge (preform)', tr: 'Şarj (ön form)' },
      does: {
        en: 'The material is weighed and shaped to suit the mould: rubber strips or blanks, SMC sheets cut and stacked, or thermoset powder pressed into tablets and often preheated.',
        tr: 'Malzeme tartılır ve kalıba uygun şekle getirilir: kauçuk şeritler ya da kesitler, kesilip üst üste konan SMC levhalar veya tablet haline preslenip çoğunlukla ön ısıtılan termoset tozu.',
      },
      watch: {
        en: 'Charge weight and where it is placed decide fill, flash and fibre flow. Too little gives short parts; too much gives thick flash and thicker parts.',
        tr: 'Şarj ağırlığı ve konulduğu yer dolumu, çapağı ve elyaf akışını belirler. Az olursa eksik parça, fazla olursa kalın çapak ve daha kalın parça çıkar.',
      },
    },
    {
      key: 'ejectors',
      name: { en: 'Ejector pins', tr: 'İtici pimler' },
      does: {
        en: 'Pins in the lower half push the cured part out of the cavity when the press opens.',
        tr: 'Pres açıldığında alt yarıdaki pimler kürlenmiş parçayı gözden dışarı iter.',
      },
      watch: {
        en: 'A part that is ejected under-cured bends or blisters; resin that creeps around the pins makes them stick.',
        tr: 'Az kürlenmiş halde çıkarılan parça eğilir ya da kabarır; pimlerin çevresine sızan reçine pimlerin sıkışmasına yol açar.',
      },
    },
    {
      key: 'deflash',
      name: { en: 'Deflashing', tr: 'Çapak alma' },
      does: {
        en: 'Flash is torn, trimmed, tumbled or, for rubber, frozen and blasted off after moulding. Some parts are post-cured in an oven.',
        tr: 'Çapak kalıplamadan sonra koparılır, kesilir, tamburda alınır ya da kauçukta dondurulup püskürtmeyle temizlenir. Bazı parçalar fırında son kürlemeye alınır.',
      },
      watch: {
        en: 'Thick flash is a sign of too much charge, worn moulds or low pressure; removing it costs time on every part.',
        tr: 'Kalın çapak fazla şarjın, aşınmış kalıbın ya da düşük basıncın işaretidir; temizlemesi her parçada zaman kaybettirir.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'For thermosets and rubber the mould stays hot the whole time; the part cures inside it. For thermoplastic composites the mould is cooled instead.',
    tr: 'Termosetlerde ve kauçukta kalıp sürekli sıcak kalır; parça kalıbın içinde kürlenir. Termoplastik kompozitlerde ise kalıp soğutulur.',
  },
  stages: [
    {
      key: 'charge',
      name: { en: 'Charge', tr: 'Şarj' },
      does: { en: 'The weighed charge is laid in the open, hot cavity, in the same place every time.', tr: 'Tartılmış şarj açık ve sıcak göze, her seferinde aynı yere konur.' },
    },
    {
      key: 'close',
      name: { en: 'Close', tr: 'Kapama' },
      does: { en: 'The press closes fast, then slows down as the plunger meets the charge.', tr: 'Pres hızla kapanır, zımba şarja değerken yavaşlar.' },
    },
    {
      key: 'flow',
      name: { en: 'Flow and fill', tr: 'Akış ve dolum' },
      does: { en: 'Heat softens the charge and pressure spreads it into every corner; extra material leaves as flash.', tr: 'Isı şarjı yumuşatır, basınç onu her köşeye yayar; fazla malzeme çapak olarak çıkar.' },
    },
    {
      key: 'cure',
      name: { en: 'Cure under pressure', tr: 'Basınç altında kür' },
      does: { en: 'The press holds pressure while the material crosslinks. A short breathe (opening slightly) can let gases out.', tr: 'Malzeme çapraz bağlanırken pres basıncı korur. Kısa bir nefes aldırma (hafifçe açma) gazların çıkmasına izin verir.' },
    },
    {
      key: 'open',
      name: { en: 'Open and eject', tr: 'Açma ve çıkarma' },
      does: { en: 'The press opens, ejector pins push the part out and the mould is blown clean for the next charge.', tr: 'Pres açılır, itici pimler parçayı çıkarır ve kalıp bir sonraki şarj için hava ile temizlenir.' },
    },
  ],
  settings: [
    {
      key: 'mould-temp',
      name: { en: 'Mould temperature', tr: 'Kalıp sıcaklığı' },
      affects: { en: 'Flow time before cure starts, curing speed and surface finish.', tr: 'Kür başlamadan önceki akış süresini, kürlenme hızını ve yüzey kalitesini belirler.' },
      tooHigh: { en: 'Material cures before the mould is full: short shots, flow marks, scorch in rubber.', tr: 'Malzeme kalıp dolmadan kürlenir: eksik dolum, akış izleri, kauçukta erken pişme (scorch).' },
      tooLow: { en: 'Slow cure, sticky or soft parts, blisters after ejection.', tr: 'Yavaş kür, yapışkan ya da yumuşak parçalar, çıkarmadan sonra kabarma.' },
    },
    {
      key: 'pressure',
      name: { en: 'Moulding pressure', tr: 'Kalıplama basıncı' },
      affects: { en: 'Filling of thin sections, density and porosity.', tr: 'İnce kesitlerin dolumunu, yoğunluğu ve gözenekliliği etkiler.' },
      tooHigh: { en: 'Thick flash, fibres washed out of the edges, mould wear.', tr: 'Kalın çapak, kenarlardan elyaf kaçması, kalıp aşınması.' },
      tooLow: { en: 'Porosity, unfilled corners, poor surface.', tr: 'Gözeneklilik, dolmayan köşeler, kötü yüzey.' },
    },
    {
      key: 'close-speed',
      name: { en: 'Closing speed', tr: 'Kapama hızı' },
      affects: { en: 'How the charge flows and whether air can escape.', tr: 'Şarjın nasıl aktığını ve havanın kaçıp kaçamadığını belirler.' },
      tooHigh: { en: 'Trapped air, charge pushed out, fibre orientation problems.', tr: 'Hapsolan hava, dışarı itilen şarj, elyaf yönlenme sorunları.' },
      tooLow: { en: 'Pre-cure before fill, knit lines, longer cycle.', tr: 'Dolumdan önce erken kür, birleşme çizgileri, uzun çevrim.' },
    },
    {
      key: 'cure-time',
      name: { en: 'Cure time', tr: 'Kür süresi' },
      affects: { en: 'Degree of cure, stiffness and output.', tr: 'Kür derecesini, rijitliği ve kapasiteyi belirler.' },
      tooHigh: { en: 'Lost output; reversion in some rubbers, brittleness.', tr: 'Kapasite kaybı; bazı kauçuklarda geri dönüş (reversion), gevreklik.' },
      tooLow: { en: 'Under-cure, blisters, parts that deform or smell.', tr: 'Eksik kür, kabarma, şekli bozulan ya da kokan parçalar.' },
    },
    {
      key: 'charge-weight',
      name: { en: 'Charge weight and placement', tr: 'Şarj ağırlığı ve yerleşimi' },
      affects: { en: 'Fill, part thickness, flash and, for SMC, fibre flow.', tr: 'Dolumu, parça kalınlığını, çapağı ve SMC’de elyaf akışını etkiler.' },
      tooHigh: { en: 'Thick flash and parts thicker than drawn.', tr: 'Kalın çapak ve çizimden kalın parçalar.' },
      tooLow: { en: 'Short parts and porous edges.', tr: 'Eksik parçalar ve gözenekli kenarlar.' },
    },
  ],
  productsLead: {
    en: 'One press, many materials: what changes is the charge, the mould and the curing.',
    tr: 'Tek pres, çok malzeme: değişen şarj, kalıp ve kürleme biçimidir.',
  },
  products: [
    {
      key: 'seals',
      name: { en: 'Rubber seals and gaskets', tr: 'Kauçuk conta ve keçeler' },
      how: { en: 'Multi-cavity moulds with strip or blank preforms; flash removed by cryogenic deflashing.', tr: 'Şerit ya da kesit ön formlu çok gözlü kalıplar; çapak dondurarak (kriyojenik) alınır.' },
      polymers: ['epdm', 'nbr', 'fkm', 'vmq'],
    },
    {
      key: 'smc',
      name: { en: 'SMC body and truck panels', tr: 'SMC kaporta ve kamyon panelleri' },
      how: { en: 'Stacked sheets of glass-fibre sheet moulding compound pressed into large panels with a paintable surface.', tr: 'Üst üste konan cam elyaflı SMC levhalar, boyanabilir yüzeyli büyük panellere preslenir.' },
      polymers: ['unsaturated-polyester', 'vinyl-ester'],
    },
    {
      key: 'electrical',
      name: { en: 'Electrical parts', tr: 'Elektrik parçaları' },
      how: { en: 'Switch housings, insulators and breaker parts that must keep their shape when hot.', tr: 'Isındığında şeklini koruması gereken anahtar gövdeleri, izolatörler ve sigorta parçaları.' },
      polymers: ['phenolic', 'unsaturated-polyester', 'mf'],
    },
    {
      key: 'tableware',
      name: { en: 'Melamine tableware', tr: 'Melamin sofra eşyası' },
      how: { en: 'Powder pressed into plates and bowls, often with a printed decor foil.', tr: 'Tozdan preslenen tabak ve kâseler; çoğunlukla baskılı dekor folyosuyla.' },
      polymers: ['mf', 'uf'],
    },
    {
      key: 'gmt',
      name: { en: 'Thermoplastic composite parts', tr: 'Termoplastik kompozit parçalar' },
      how: { en: 'Preheated glass-mat or long-fibre sheets formed in a cooled mould: underbody shields, seat backs.', tr: 'Ön ısıtılmış cam keçe ya da uzun elyaflı levhalar soğutulmuş kalıpta şekillendirilir: alt gövde kalkanları, koltuk sırtları.' },
      polymers: ['pp', 'pa6'],
    },
    {
      key: 'brakes',
      name: { en: 'Brake pads and friction parts', tr: 'Fren balatası ve sürtünme parçaları' },
      how: { en: 'Resin-bonded mixes of fibres and fillers pressed and cured on a backing plate.', tr: 'Elyaf ve dolgu karışımları reçineyle bağlanıp bir taşıyıcı plaka üzerinde preslenir ve kürlenir.' },
      polymers: ['phenolic'],
    },
  ],
  startup: {
    en: [
      'Heat the mould and check the temperature at several points on both halves.',
      'Clean and release-coat the cavity; check ejectors move freely.',
      'Weigh charges and decide where they go; for SMC mark the charge pattern.',
      'Close with a slow final approach and a breathe step, and start with a generous cure time.',
      'Check the first parts for fill, porosity, flash and cure (hardness, smell, blisters).',
      'Shorten cure time step by step while parts stay fully cured, then record the settings.',
    ],
    tr: [
      'Kalıbı ısıt ve sıcaklığı her iki yarıda birkaç noktadan kontrol et.',
      'Gözü temizle ve kalıp ayırıcı uygula; iticilerin serbest hareket ettiğini kontrol et.',
      'Şarjları tart ve nereye konacağına karar ver; SMC’de şarj desenini işaretle.',
      'Yavaş son yaklaşma ve nefes aldırma adımıyla kapat; cömert bir kür süresiyle başla.',
      'İlk parçalarda dolumu, gözenekliliği, çapağı ve kürü (sertlik, koku, kabarma) kontrol et.',
      'Parçalar tam kürlü kaldıkça kür süresini adım adım kısalt, sonra ayarları kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Compression moulding', tr: 'Kompresyon kalıplama' },
    b: { en: 'Transfer moulding', tr: 'Transfer kalıplama' },
  },
  compare: [
    {
      aspect: { en: 'How material enters', tr: 'Malzeme nasıl girer' },
      a: { en: 'Placed straight in the open cavity', tr: 'Doğrudan açık göze konur' },
      b: { en: 'Pushed from a pot into a closed mould', tr: 'Bir hazneden kapalı kalıba basılır' },
    },
    {
      aspect: { en: 'Material waste', tr: 'Malzeme kaybı' },
      a: { en: 'Flash only', tr: 'Yalnızca çapak' },
      b: { en: 'Cull and runners as well', tr: 'Hazne artığı ve yolluklar da' },
    },
    {
      aspect: { en: 'Inserts and detail', tr: 'İnsert ve detay' },
      a: { en: 'Inserts can be displaced by flow', tr: 'İnsertler akışla yerinden oynayabilir' },
      b: { en: 'Gentle fill around delicate inserts', tr: 'Hassas insertlerin çevresinde yumuşak dolum' },
    },
    {
      aspect: { en: 'Fibre length', tr: 'Elyaf boyu' },
      a: { en: 'Long fibres survive', tr: 'Uzun elyaflar korunur' },
      b: { en: 'Fibres shortened in the runners', tr: 'Elyaflar yolluklarda kısalır' },
    },
  ],
};

export const TRANSFER_DEEP: ProcessDeepDive = {
  slug: 'transfer-molding',
  review: d,
  headings: {
    line: { en: 'Meet the press', tr: 'Presi tanı' },
    lineHint: {
      en: 'The drawing is schematic: a pot-type transfer press. Chip packaging uses multi-plunger machines with many small pots.',
      tr: 'Çizim temsilidir: hazneli tip bir transfer presi. Çip kapsülleme, çok sayıda küçük hazneli, çok pistonlu makineler kullanır.',
    },
    startup: { en: 'Setting up a new mould', tr: 'Yeni bir kalıbı devreye alma' },
    compare: { en: 'Transfer moulding or thermoset injection?', tr: 'Transfer mi, termoset enjeksiyon mu?' },
  },
  lead: {
    en: 'The mould is closed first, with inserts already inside. A charge of thermoset or rubber is put into a separate hot pot, and a plunger pushes the softened material through runners into the cavities, where it cures. It is the gentle way to wrap electronics, coils and metal inserts in plastic.',
    tr: 'Kalıp önce, insertler içindeyken kapatılır. Termoset ya da kauçuk şarjı ayrı ve sıcak bir hazneye konur; bir piston yumuşamış malzemeyi yolluklardan gözlere basar ve malzeme orada kürlenir. Elektronikleri, bobinleri ve metal insertleri plastikle sarmanın nazik yoludur.',
  },
  lineLead: {
    en: 'A transfer press encapsulating chips on a lead frame. Tap a number to see what each part does and what to watch.',
    tr: 'Transfer presi, bir taşıyıcı çerçeve (lead frame) üzerindeki çipleri kapsülliyor. Numaralara dokun, her parçanın ne yaptığını ve nelere dikkat edileceğini gör.',
  },
  parts: [
    {
      key: 'clamp',
      name: { en: 'Clamp', tr: 'Kapama ünitesi' },
      does: {
        en: 'Holds the two heated mould halves closed against the transfer pressure before any material moves.',
        tr: 'Malzeme hareket etmeden önce iki ısıtılmış kalıp yarısını transfer basıncına karşı kapalı tutar.',
      },
      watch: {
        en: 'Too little clamp force lets thin flash creep onto lead frames and contacts, which then has to be removed.',
        tr: 'Yetersiz kapama kuvveti, ince çapağın taşıyıcı çerçeve ve kontaklar üzerine sızmasına izin verir; bu çapak sonra temizlenmelidir.',
      },
    },
    {
      key: 'pot',
      name: { en: 'Transfer pot', tr: 'Transfer haznesi' },
      does: {
        en: 'A heated chamber that takes the charge, usually preheated pellets (tablets) of moulding compound, and softens it before transfer.',
        tr: 'Şarjı, genellikle ön ısıtılmış kalıplama malzemesi tabletlerini alan ve transferden önce yumuşatan ısıtmalı bir hazne.',
      },
      watch: {
        en: 'Tablets that sit too long in the hot pot start to cure and will not flow; damp tablets give voids.',
        tr: 'Sıcak haznede fazla bekleyen tabletler kürlenmeye başlar ve akmaz; nemli tabletler boşluk oluşturur.',
      },
    },
    {
      key: 'plunger',
      name: { en: 'Plunger', tr: 'Piston' },
      does: {
        en: 'Pushes the softened material out of the pot through the sprue and runners at a controlled speed, then holds pressure while the parts cure.',
        tr: 'Yumuşamış malzemeyi hazneden yolluk ağzı ve yolluklar üzerinden kontrollü bir hızla iter, ardından parçalar kürlenirken basıncı korur.',
      },
      watch: {
        en: 'Too fast a transfer bends fine bond wires (wire sweep) and moves inserts; too slow lets the material cure on the way.',
        tr: 'Çok hızlı transfer ince bağlantı tellerini büker (tel süpürme) ve insertleri oynatır; çok yavaş transfer malzemenin yolda kürlenmesine yol açar.',
      },
    },
    {
      key: 'runners',
      name: { en: 'Runners and gates', tr: 'Yolluklar ve giriş ağızları' },
      does: {
        en: 'Channels that share the flow between the cavities and enter each one through a small gate.',
        tr: 'Akışı gözler arasında paylaştıran ve her göze küçük bir giriş ağzından giren kanallar.',
      },
      watch: {
        en: 'Unbalanced runners fill near cavities first, so the last ones are short or porous. Runner material cures and is scrap.',
        tr: 'Dengesiz yolluklar yakın gözleri önce doldurur; son gözler eksik ya da gözenekli kalır. Yolluktaki malzeme kürlenir ve hurdaya gider.',
      },
    },
    {
      key: 'cavities',
      name: { en: 'Cavities and inserts', tr: 'Gözler ve insertler' },
      does: {
        en: 'Inserts such as lead frames with chips, coils or metal bushes are placed in the cavities before closing; the compound flows around them and locks them in.',
        tr: 'Çipli taşıyıcı çerçeve, bobin ya da metal burç gibi insertler kapanmadan önce gözlere yerleştirilir; malzeme etraflarından akar ve onları içine kilitler.',
      },
      watch: {
        en: 'Air trapped behind an insert gives voids; poor vents near the end of fill give burn marks and incomplete parts.',
        tr: 'Bir insertin arkasında hapsolan hava boşluk oluşturur; dolumun sonundaki yetersiz hava tahliyesi yanık izleri ve eksik parçalar verir.',
      },
    },
    {
      key: 'cull',
      name: { en: 'Cull and degating', tr: 'Hazne artığı ve yolluk ayırma' },
      does: {
        en: 'The disc of material left in the pot (the cull) and the cured runners come out with the parts and are broken off.',
        tr: 'Haznede kalan malzeme diski (cull) ve kürlenmiş yolluklar parçalarla birlikte çıkar ve kırılarak ayrılır.',
      },
      watch: {
        en: 'A cull that is too thin means the pot ran almost empty and pressure on the parts dropped; too thick wastes material.',
        tr: 'Çok ince hazne artığı, haznenin neredeyse boşaldığını ve parçalara giden basıncın düştüğünü gösterir; çok kalın olursa malzeme israf olur.',
      },
    },
  ],
  stagesTitle: { en: 'One cycle, step by step', tr: 'Bir çevrim, adım adım' },
  stagesLead: {
    en: 'Unlike compression moulding, the mould is closed before the material moves.',
    tr: 'Kompresyon kalıplamanın aksine kalıp, malzeme hareket etmeden önce kapanır.',
  },
  stages: [
    {
      key: 'inserts',
      name: { en: 'Place inserts and close', tr: 'İnsertleri koy ve kapat' },
      does: { en: 'Inserts go into the hot cavities and the clamp closes the mould.', tr: 'İnsertler sıcak gözlere konur ve kapama ünitesi kalıbı kapatır.' },
    },
    {
      key: 'load',
      name: { en: 'Load the pot', tr: 'Hazneyi doldur' },
      does: { en: 'Preheated tablets are dropped into the pot and soften.', tr: 'Ön ısıtılmış tabletler hazneye bırakılır ve yumuşar.' },
    },
    {
      key: 'transfer',
      name: { en: 'Transfer', tr: 'Transfer' },
      does: { en: 'The plunger pushes the melt through runners and gates until every cavity is full.', tr: 'Piston eriyiği yolluklar ve giriş ağızlarından geçirerek tüm gözler dolana kadar iter.' },
    },
    {
      key: 'cure',
      name: { en: 'Cure under pressure', tr: 'Basınç altında kür' },
      does: { en: 'The plunger keeps pressure on while the compound crosslinks in the hot mould.', tr: 'Malzeme sıcak kalıpta çapraz bağlanırken piston basıncı korur.' },
    },
    {
      key: 'eject',
      name: { en: 'Open, eject, degate', tr: 'Aç, çıkar, yolluğu ayır' },
      does: { en: 'The mould opens, parts come out with the cull and runners, and these are broken off.', tr: 'Kalıp açılır, parçalar hazne artığı ve yolluklarla birlikte çıkar; bunlar kırılarak ayrılır.' },
    },
  ],
  settings: [
    {
      key: 'mould-temp',
      name: { en: 'Mould temperature', tr: 'Kalıp sıcaklığı' },
      affects: { en: 'How long the compound stays fluid and how fast it cures.', tr: 'Malzemenin ne kadar süre akışkan kaldığını ve ne kadar hızlı kürlendiğini belirler.' },
      tooHigh: { en: 'Material gels in the runners: short shots, voids, high viscosity sweeps wires.', tr: 'Malzeme yolluklarda jelleşir: eksik dolum, boşluk; yüksek viskozite telleri süpürür.' },
      tooLow: { en: 'Slow cure, soft parts, sticking and long cycles.', tr: 'Yavaş kür, yumuşak parçalar, yapışma ve uzun çevrimler.' },
    },
    {
      key: 'transfer-speed',
      name: { en: 'Transfer speed', tr: 'Transfer hızı' },
      affects: { en: 'Fill pattern, air venting and forces on inserts and wires.', tr: 'Dolum düzenini, hava tahliyesini ve insertler ile tellere gelen kuvvetleri belirler.' },
      tooHigh: { en: 'Wire sweep, moved inserts, trapped air and flash.', tr: 'Tel süpürme, yerinden oynayan insertler, hapsolan hava ve çapak.' },
      tooLow: { en: 'Pre-cure before fill, short shots, flow lines.', tr: 'Dolumdan önce erken kür, eksik dolum, akış çizgileri.' },
    },
    {
      key: 'transfer-pressure',
      name: { en: 'Transfer and hold pressure', tr: 'Transfer ve tutma basıncı' },
      affects: { en: 'Packing of the cavities and porosity.', tr: 'Gözlerin sıkılığını ve gözenekliliği etkiler.' },
      tooHigh: { en: 'Flash on contacts, stress on inserts.', tr: 'Kontaklarda çapak, insertler üzerinde gerilme.' },
      tooLow: { en: 'Voids, porosity and sink in thick areas.', tr: 'Boşluk, gözeneklilik ve kalın bölgelerde çöküntü.' },
    },
    {
      key: 'preheat',
      name: { en: 'Tablet preheat', tr: 'Tablet ön ısıtma' },
      affects: { en: 'Viscosity at the start of transfer and the time left to flow.', tr: 'Transferin başındaki viskoziteyi ve akış için kalan süreyi belirler.' },
      tooHigh: { en: 'Compound starts curing in the pot.', tr: 'Malzeme haznede kürlenmeye başlar.' },
      tooLow: { en: 'Stiff flow, higher pressure needed, wire sweep.', tr: 'Ağır akış, daha yüksek basınç ihtiyacı, tel süpürme.' },
    },
    {
      key: 'cure-time',
      name: { en: 'Cure time', tr: 'Kür süresi' },
      affects: { en: 'Degree of cure and output; some parts are post-cured after moulding.', tr: 'Kür derecesini ve kapasiteyi belirler; bazı parçalar kalıplamadan sonra son kürlemeye alınır.' },
      tooHigh: { en: 'Lost output.', tr: 'Kapasite kaybı.' },
      tooLow: { en: 'Soft parts that stick or crack during ejection.', tr: 'Çıkarma sırasında yapışan ya da çatlayan yumuşak parçalar.' },
    },
  ],
  productsLead: {
    en: 'Wherever something delicate has to be wrapped in a tough, heat-resistant shell.',
    tr: 'Hassas bir şeyin sert, ısıya dayanıklı bir kabukla sarılması gereken her yerde.',
  },
  products: [
    {
      key: 'chips',
      name: { en: 'Chip packages', tr: 'Çip paketleri' },
      how: { en: 'Silica-filled epoxy moulding compound wrapped around chips and bond wires on lead frames.', tr: 'Taşıyıcı çerçeve üzerindeki çipleri ve bağlantı tellerini saran, silika dolgulu epoksi kalıplama malzemesi.' },
      polymers: ['epoxy'],
    },
    {
      key: 'coils',
      name: { en: 'Coils, sensors and connectors', tr: 'Bobin, sensör ve konnektörler' },
      how: { en: 'Windings and terminals sealed against moisture and vibration.', tr: 'Sargılar ve terminaller neme ve titreşime karşı kapsüllenir.' },
      polymers: ['epoxy', 'phenolic', 'dap'],
    },
    {
      key: 'rubber-metal',
      name: { en: 'Rubber-to-metal parts', tr: 'Kauçuk-metal parçalar' },
      how: { en: 'Engine mounts and bushings with metal parts bonded into the rubber during cure.', tr: 'Kür sırasında metal parçaların kauçuğa bağlandığı motor takozları ve burçlar.' },
      polymers: ['nr', 'epdm', 'nbr'],
    },
    {
      key: 'electrical',
      name: { en: 'Heat-resistant electrical parts', tr: 'Isıya dayanıklı elektrik parçaları' },
      how: { en: 'Complex parts with fine detail and moulded-in contacts.', tr: 'Kalıp içi kontaklı, ince detaylı karmaşık parçalar.' },
      polymers: ['phenolic', 'dap', 'mf'],
    },
    {
      key: 'rtm',
      name: { en: 'Resin transfer moulding (RTM)', tr: 'Reçine transfer kalıplama (RTM)' },
      how: { en: 'The same idea with liquid resin pushed into dry fibre in a closed mould.', tr: 'Aynı fikir: kapalı kalıptaki kuru elyafa sıvı reçine basılır.' },
      polymers: ['epoxy', 'unsaturated-polyester', 'vinyl-ester'],
    },
  ],
  startup: {
    en: [
      'Heat the mould and pot; check temperature across the mould.',
      'Check the compound: storage (many are kept cold), condition and tablet size; let it reach room temperature before opening the bag.',
      'Place inserts and close; start with a slow transfer and a generous cure time.',
      'Inspect the first shots for short fill, voids, flash and, for chips, wire sweep by X-ray.',
      'Adjust transfer speed and pressure profile until all cavities fill evenly.',
      'Shorten cure time while parts stay hard on ejection; record the settings and the cull thickness.',
    ],
    tr: [
      'Kalıbı ve hazneyi ısıt; kalıp boyunca sıcaklığı kontrol et.',
      'Malzemeyi kontrol et: depolama (çoğu soğukta saklanır), durum ve tablet boyu; poşeti açmadan önce oda sıcaklığına gelmesini bekle.',
      'İnsertleri koy ve kapat; yavaş bir transfer ve cömert bir kür süresiyle başla.',
      'İlk baskılarda eksik dolum, boşluk, çapak ve çiplerde röntgenle tel süpürme kontrolü yap.',
      'Tüm gözler eşit dolana kadar transfer hızını ve basınç profilini ayarla.',
      'Parçalar çıkarılırken sert kaldıkça kür süresini kısalt; ayarları ve hazne artığı kalınlığını kaydet.',
    ],
  },
  compareHeads: {
    a: { en: 'Transfer moulding', tr: 'Transfer kalıplama' },
    b: { en: 'Thermoset injection moulding', tr: 'Termoset enjeksiyon' },
  },
  compare: [
    {
      aspect: { en: 'Feeding', tr: 'Besleme' },
      a: { en: 'One charge per shot into a pot', tr: 'Her baskıda hazneye bir şarj' },
      b: { en: 'Continuous feed through a cool screw', tr: 'Soğuk tutulan vida ile sürekli besleme' },
    },
    {
      aspect: { en: 'Automation and speed', tr: 'Otomasyon ve hız' },
      a: { en: 'Simple presses, slower cycles', tr: 'Basit presler, daha yavaş çevrimler' },
      b: { en: 'Highly automated, faster cycles', tr: 'Yüksek otomasyon, daha hızlı çevrimler' },
    },
    {
      aspect: { en: 'Inserts', tr: 'İnsertler' },
      a: { en: 'Very gentle; standard for electronics', tr: 'Çok nazik; elektronikte standart' },
      b: { en: 'Higher flow forces', tr: 'Daha yüksek akış kuvvetleri' },
    },
    {
      aspect: { en: 'Waste', tr: 'Kayıp' },
      a: { en: 'Cull and runners every shot', tr: 'Her baskıda hazne artığı ve yolluk' },
      b: { en: 'Runners only; cold runners can remove them', tr: 'Yalnızca yolluk; soğuk yolluk sistemiyle o da kalkabilir' },
    },
  ],
};

export const COMPOSITE_DEEP: ProcessDeepDive = {
  slug: 'composite-processing',
  review: d,
  headings: {
    line: { en: 'Meet the set-up', tr: 'Düzeneği tanı' },
    lineHint: {
      en: 'The drawing is schematic: vacuum infusion of a flat laminate. Boat hulls and wind blades use the same layers over much larger moulds.',
      tr: 'Çizim temsilidir: düz bir laminatın vakum infüzyonu. Tekne gövdeleri ve rüzgâr kanatları çok daha büyük kalıplar üzerinde aynı katmanları kullanır.',
    },
    startup: { en: 'Making a first infused part', tr: 'İlk infüzyon parçasını yapmak' },
    compare: { en: 'Open moulding or closed moulding?', tr: 'Açık kalıplama mı, kapalı kalıplama mı?' },
  },
  lead: {
    en: 'A composite is fibre held in place by resin. Dry glass or carbon fabric is laid on a mould, sealed under a plastic bag, and vacuum pulls liquid resin through it until every fibre is wet; the resin then cures into a stiff, light laminate. Boat hulls, wind turbine blades, pipes and car parts are built this way.',
    tr: 'Kompozit, reçinenin yerinde tuttuğu elyaftır. Kuru cam ya da karbon kumaş bir kalıba serilir, plastik bir torbayla kapatılır ve vakum, her elyaf ıslanana kadar sıvı reçineyi içinden çeker; reçine sonra kürlenerek rijit ve hafif bir laminata dönüşür. Tekne gövdeleri, rüzgâr türbini kanatları, borular ve araç parçaları böyle yapılır.',
  },
  lineLead: {
    en: 'A vacuum infusion set-up, seen in section. Tap a number to see what each layer and part does and what to watch.',
    tr: 'Kesitten görülen bir vakum infüzyon düzeneği. Numaralara dokun, her katmanın ve parçanın ne yaptığını ve nelere dikkat edileceğini gör.',
  },
  parts: [
    {
      key: 'mould',
      name: { en: 'Mould and gelcoat', tr: 'Kalıp ve jelkot' },
      does: {
        en: 'A smooth mould, waxed or coated with release agent. A gelcoat is often sprayed on first and becomes the coloured, glossy outer skin of the part.',
        tr: 'Mumlanmış ya da kalıp ayırıcı sürülmüş pürüzsüz bir kalıp. Çoğu zaman önce jelkot püskürtülür; bu, parçanın renkli ve parlak dış yüzeyi olur.',
      },
      watch: {
        en: 'Poor release makes parts stick and damages the mould; gelcoat that is too thin shows the fibre pattern, too thick cracks.',
        tr: 'Kötü ayırma parçaların yapışmasına ve kalıbın zarar görmesine yol açar; çok ince jelkot elyaf desenini gösterir, çok kalın jelkot çatlar.',
      },
    },
    {
      key: 'fibre',
      name: { en: 'Dry fibre stack', tr: 'Kuru elyaf katmanları' },
      does: {
        en: 'Layers of glass, carbon or natural fibre fabric laid in the directions the loads will act. Core materials such as foam or balsa can sit between layers for stiffness.',
        tr: 'Yüklerin etki edeceği yönlerde serilen cam, karbon ya da doğal elyaf kumaş katmanları. Rijitlik için katmanlar arasına köpük ya da balsa gibi çekirdek malzemeler konabilir.',
      },
      watch: {
        en: 'Fibre direction sets strength and stiffness: a layer turned the wrong way, wrinkles or gaps make weak spots that do not show from outside.',
        tr: 'Elyaf yönü mukavemeti ve rijitliği belirler: yanlış yöne çevrilmiş bir katman, kırışıklık ya da boşluk dışarıdan görünmeyen zayıf noktalar yaratır.',
      },
    },
    {
      key: 'peel',
      name: { en: 'Peel ply and flow mesh', tr: 'Soyma kumaşı ve akış filesi' },
      does: {
        en: 'A peel ply that is torn off later leaves a clean surface for bonding; above it an open mesh lets resin race across the top and then soak down through the stack.',
        tr: 'Sonradan koparılan soyma kumaşı yapıştırma için temiz bir yüzey bırakır; üstündeki açık file reçinenin üst yüzeyde hızla yayılıp ardından katmanların içine inmesini sağlar.',
      },
      watch: {
        en: 'Without flow mesh, resin moves too slowly and may gel before it reaches the far end; too much mesh wastes resin.',
        tr: 'Akış filesi yoksa reçine çok yavaş ilerler ve uzak uca varmadan jelleşebilir; fazla file reçine israfıdır.',
      },
    },
    {
      key: 'bag',
      name: { en: 'Vacuum bag and sealant tape', tr: 'Vakum torbası ve sızdırmazlık bandı' },
      does: {
        en: 'A plastic film sealed to the mould edge with sticky tape. When air is pulled out, atmospheric pressure squeezes the whole stack against the mould.',
        tr: 'Kalıp kenarına yapışkan bantla tutturulan plastik bir film. Hava çekildiğinde atmosfer basıncı tüm katmanları kalıba doğru sıkıştırır.',
      },
      watch: {
        en: 'A small leak lets air into the laminate and leaves dry or porous areas. Always run a drop test with the pump off before letting resin in.',
        tr: 'Küçük bir kaçak laminata hava sokar ve kuru ya da gözenekli alanlar bırakır. Reçineyi açmadan önce pompa kapalıyken mutlaka vakum düşüş testi yap.',
      },
    },
    {
      key: 'inlet',
      name: { en: 'Resin inlet and feed line', tr: 'Reçine girişi ve besleme hattı' },
      does: {
        en: 'Mixed resin is drawn from a bucket through a tube into a spiral feed line along one edge of the part.',
        tr: 'Karıştırılmış reçine bir kovadan hortumla, parçanın bir kenarı boyunca uzanan spiral besleme hattına çekilir.',
      },
      watch: {
        en: 'Resin and hardener must be weighed and mixed exactly; the pot life must be longer than the time needed to fill the part.',
        tr: 'Reçine ve sertleştirici tam olarak tartılıp karıştırılmalıdır; kap ömrü, parçayı doldurmak için gereken süreden uzun olmalıdır.',
      },
    },
    {
      key: 'outlet',
      name: { en: 'Vacuum line, resin trap and pump', tr: 'Vakum hattı, reçine tuzağı ve pompa' },
      does: {
        en: 'On the far side a vacuum line pulls air out; a resin trap catches any resin before it can reach the pump.',
        tr: 'Karşı tarafta bir vakum hattı havayı çeker; reçine tuzağı, pompaya ulaşmadan önce gelen reçineyi yakalar.',
      },
      watch: {
        en: 'Clamp the inlet when the flow front reaches the outlet, but keep vacuum on until the resin has gelled.',
        tr: 'Akış cephesi çıkışa ulaşınca girişi kapat, ama reçine jelleşene kadar vakumu açık tut.',
      },
    },
    {
      key: 'cure',
      name: { en: 'Cure and post-cure', tr: 'Kür ve son kür' },
      does: {
        en: 'The resin crosslinks at room temperature or in a heated oven; many parts get a post-cure to reach their full heat resistance.',
        tr: 'Reçine oda sıcaklığında ya da ısıtılmış bir fırında çapraz bağlanır; birçok parça tam ısı dayanımına ulaşmak için son kürlemeye alınır.',
      },
      watch: {
        en: 'A part taken off the mould before it is cured enough warps; prepreg and aerospace parts follow a fixed cure schedule in an autoclave.',
        tr: 'Yeterince kürlenmeden kalıptan alınan parça çarpılır; prepreg ve havacılık parçaları otoklavda sabit bir kür programını izler.',
      },
    },
  ],
  stagesTitle: { en: 'One part, step by step', tr: 'Bir parça, adım adım' },
  stagesLead: {
    en: 'An infusion is not a cycle that repeats every few seconds; each part is prepared, filled and cured once.',
    tr: 'İnfüzyon birkaç saniyede bir tekrarlanan bir çevrim değildir; her parça bir kez hazırlanır, doldurulur ve kürlenir.',
  },
  stages: [
    {
      key: 'layup',
      name: { en: 'Lay up', tr: 'Serme' },
      does: { en: 'Fibre layers, core, peel ply and flow mesh go onto the prepared mould.', tr: 'Elyaf katmanları, çekirdek, soyma kumaşı ve akış filesi hazırlanmış kalıba serilir.' },
    },
    {
      key: 'bag',
      name: { en: 'Bag and test', tr: 'Torbalama ve test' },
      does: { en: 'The bag is sealed, vacuum is pulled and a drop test proves there are no leaks.', tr: 'Torba kapatılır, vakum çekilir ve düşüş testi kaçak olmadığını kanıtlar.' },
    },
    {
      key: 'infuse',
      name: { en: 'Infuse', tr: 'İnfüzyon' },
      does: { en: 'The inlet is opened and the resin front moves across and down through the stack.', tr: 'Giriş açılır ve reçine cephesi katmanların üzerinden ve içinden ilerler.' },
    },
    {
      key: 'cure',
      name: { en: 'Cure', tr: 'Kür' },
      does: { en: 'With the inlet closed and vacuum on, the resin gels and hardens.', tr: 'Giriş kapalı, vakum açıkken reçine jelleşir ve sertleşir.' },
    },
    {
      key: 'demould',
      name: { en: 'Demould and trim', tr: 'Kalıptan alma ve kesme' },
      does: { en: 'Bag, mesh and peel ply are stripped off, the part is released, trimmed and drilled.', tr: 'Torba, file ve soyma kumaşı sökülür, parça kalıptan ayrılır, kesilir ve delinir.' },
    },
  ],
  settings: [
    {
      key: 'vacuum',
      name: { en: 'Vacuum level and leak rate', tr: 'Vakum seviyesi ve kaçak oranı' },
      affects: { en: 'Compaction of the stack, fibre content and porosity.', tr: 'Katmanların sıkışmasını, elyaf oranını ve gözenekliliği belirler.' },
      tooHigh: { en: 'With some resins: boiling of volatile parts and foaming.', tr: 'Bazı reçinelerde: uçucu bileşenlerin kaynaması ve köpürme.' },
      tooLow: { en: 'Resin-rich, heavy laminate, voids and dry spots.', tr: 'Reçinesi fazla, ağır laminat; boşluk ve kuru bölgeler.' },
    },
    {
      key: 'viscosity',
      name: { en: 'Resin viscosity and temperature', tr: 'Reçine viskozitesi ve sıcaklığı' },
      affects: { en: 'How fast the flow front travels.', tr: 'Akış cephesinin ne kadar hızlı ilerlediğini belirler.' },
      tooHigh: { en: 'Warm resin flows easily but its pot life shortens.', tr: 'Ilık reçine kolay akar ama kap ömrü kısalır.' },
      tooLow: { en: 'Cold, thick resin flows slowly and leaves dry spots.', tr: 'Soğuk, koyu reçine yavaş akar ve kuru bölgeler bırakır.' },
    },
    {
      key: 'mix',
      name: { en: 'Mix ratio and gel time', tr: 'Karışım oranı ve jel süresi' },
      affects: { en: 'Time available to fill and the final cure.', tr: 'Dolum için kalan süreyi ve son kürü belirler.' },
      tooHigh: { en: 'Too much catalyst: resin gels during infusion, hot spots, shrink marks.', tr: 'Fazla katalizör: reçine infüzyon sırasında jelleşir, sıcak noktalar, çekme izleri.' },
      tooLow: { en: 'Too little: soft, tacky, under-cured parts.', tr: 'Az katalizör: yumuşak, yapışkan, eksik kürlenmiş parçalar.' },
    },
    {
      key: 'flow',
      name: { en: 'Flow media and inlet layout', tr: 'Akış filesi ve giriş yerleşimi' },
      affects: { en: 'Fill pattern and where the last area to wet out is.', tr: 'Dolum düzenini ve en son ıslanacak bölgenin nerede olduğunu belirler.' },
      tooHigh: { en: 'Resin races ahead on top and traps dry fibre underneath.', tr: 'Reçine üstte öne geçer ve alttaki kuru elyafı hapseder.' },
      tooLow: { en: 'Long fill, gel before the far end is wet.', tr: 'Uzun dolum; uzak uç ıslanmadan jelleşme.' },
    },
    {
      key: 'post-cure',
      name: { en: 'Post-cure', tr: 'Son kür' },
      affects: { en: 'Heat resistance and stiffness of the finished part.', tr: 'Bitmiş parçanın ısı dayanımını ve rijitliğini etkiler.' },
      tooHigh: { en: 'Heating too fast can warp thick or cored parts.', tr: 'Çok hızlı ısıtmak kalın ya da çekirdekli parçaları çarpıtabilir.' },
      tooLow: { en: 'Parts that soften or creep in service.', tr: 'Kullanımda yumuşayan ya da sünen parçalar.' },
    },
  ],
  productsLead: {
    en: 'Infusion is one route. The same fibres and resins are also sprayed, pressed, pulled, wound or cured as prepreg.',
    tr: 'İnfüzyon yollardan biridir. Aynı elyaf ve reçineler püskürtülür, preslenir, çekilir, sarılır ya da prepreg olarak da kürlenir.',
  },
  products: [
    {
      key: 'boats',
      name: { en: 'Boat hulls and decks', tr: 'Tekne gövde ve güverteleri' },
      how: { en: 'Hand lay-up, spray-up or infusion of glass fibre with a gelcoat finish.', tr: 'Jelkot yüzeyli cam elyafın el yatırması, püskürtme ya da infüzyonu.' },
      polymers: ['unsaturated-polyester', 'vinyl-ester', 'epoxy'],
    },
    {
      key: 'blades',
      name: { en: 'Wind turbine blades', tr: 'Rüzgâr türbini kanatları' },
      how: { en: 'Very long infused glass and carbon shells bonded together around spars.', tr: 'Kirişlerin etrafında birbirine yapıştırılan çok uzun, infüzyonla yapılmış cam ve karbon kabuklar.' },
      polymers: ['epoxy'],
    },
    {
      key: 'aero',
      name: { en: 'Aircraft and racing parts', tr: 'Uçak ve yarış parçaları' },
      how: { en: 'Carbon prepreg laid up by hand or robot and cured in an autoclave.', tr: 'Elle ya da robotla serilen ve otoklavda kürlenen karbon prepreg.' },
      polymers: ['epoxy', 'bmi', 'peek'],
    },
    {
      key: 'pipes',
      name: { en: 'Pipes, tanks and pressure vessels', tr: 'Boru, depo ve basınçlı kaplar' },
      how: { en: 'Filament winding: wet fibre wound onto a turning mandrel.', tr: 'Filament sarma: ıslak elyaf dönen bir mandrele sarılır.' },
      polymers: ['epoxy', 'vinyl-ester', 'unsaturated-polyester'],
    },
    {
      key: 'profiles',
      name: { en: 'Profiles and rebar', tr: 'Profil ve donatı çubukları' },
      how: { en: 'Pultrusion: fibres pulled through a resin bath and a heated die.', tr: 'Pultrüzyon: elyaflar bir reçine banyosundan ve ısıtılmış bir kalıptan çekilir.' },
      polymers: ['unsaturated-polyester', 'vinyl-ester', 'epoxy'],
    },
    {
      key: 'auto',
      name: { en: 'Car structural parts', tr: 'Araç yapısal parçaları' },
      how: { en: 'High-pressure RTM of carbon preforms in heated steel moulds for faster cycles.', tr: 'Daha hızlı çevrimler için ısıtılmış çelik kalıplarda karbon ön formların yüksek basınçlı RTM’i.' },
      polymers: ['epoxy', 'pa6'],
    },
  ],
  startup: {
    en: [
      'Prepare the mould: clean, seal and apply release agent; spray gelcoat if needed and let it tack off.',
      'Cut fibre and core to templates and lay them up in the drawn directions; avoid wrinkles and gaps.',
      'Add peel ply, flow mesh, feed line and vacuum line; seal the bag and pull vacuum.',
      'Run a drop test with the pump off and find every leak before going on.',
      'Weigh and mix resin, check the time to gel, open the inlet and watch the flow front.',
      'Clamp the inlet when the part is wet, keep vacuum until gel, cure, then demould and trim.',
    ],
    tr: [
      'Kalıbı hazırla: temizle, gözeneklerini kapat ve kalıp ayırıcı uygula; gerekiyorsa jelkot püskürt ve yapışkanlığını kaybetmesini bekle.',
      'Elyafı ve çekirdeği şablonlara göre kes ve çizimdeki yönlerde ser; kırışıklık ve boşluktan kaçın.',
      'Soyma kumaşı, akış filesi, besleme ve vakum hatlarını ekle; torbayı kapat ve vakum çek.',
      'Pompa kapalıyken düşüş testi yap ve devam etmeden önce her kaçağı bul.',
      'Reçineyi tart ve karıştır, jelleşme süresini kontrol et, girişi aç ve akış cephesini izle.',
      'Parça ıslanınca girişi kapat, jelleşene kadar vakumu koru, kürle, sonra kalıptan al ve kes.',
    ],
  },
  compareHeads: {
    a: { en: 'Open moulding (hand lay-up, spray-up)', tr: 'Açık kalıplama (el yatırması, püskürtme)' },
    b: { en: 'Closed moulding (infusion, RTM)', tr: 'Kapalı kalıplama (infüzyon, RTM)' },
  },
  compare: [
    {
      aspect: { en: 'Emissions', tr: 'Emisyon' },
      a: { en: 'Styrene and solvent released into the workshop', tr: 'Stiren ve çözücü atölyeye yayılır' },
      b: { en: 'Resin stays under the bag or in the mould', tr: 'Reçine torbanın altında ya da kalıbın içinde kalır' },
    },
    {
      aspect: { en: 'Fibre content and quality', tr: 'Elyaf oranı ve kalite' },
      a: { en: 'Lower fibre content, depends on the laminator', tr: 'Düşük elyaf oranı, işçinin ustalığına bağlı' },
      b: { en: 'Higher fibre content, more repeatable', tr: 'Yüksek elyaf oranı, daha tekrarlanabilir' },
    },
    {
      aspect: { en: 'Surfaces', tr: 'Yüzeyler' },
      a: { en: 'One good face against the mould', tr: 'Kalıba bakan tek iyi yüz' },
      b: { en: 'One good face (infusion) or two (RTM)', tr: 'Bir iyi yüz (infüzyon) ya da iki (RTM)' },
    },
    {
      aspect: { en: 'Set-up', tr: 'Hazırlık' },
      a: { en: 'Quick to start, low cost', tr: 'Başlaması hızlı, düşük maliyet' },
      b: { en: 'More consumables and planning per part', tr: 'Parça başına daha fazla sarf malzemesi ve planlama' },
    },
  ],
};
