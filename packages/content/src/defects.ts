import type { ProcessDefect } from './types';

const d = 'draft' as const;
const im = 'injection-molding' as const;
const ex = 'extrusion' as const;

/**
 * Troubleshooting guide for common injection moulding and extrusion defects.
 * Qualitative textbook knowledge only: no setpoints, no numbers. Actions are listed
 * roughly in the order a setter would try them; always change one thing at a time.
 */
export const PROCESS_DEFECTS: ProcessDefect[] = [
  // ── Injection moulding ────────────────────────────────────────────────
  {
    slug: 'short-shot', process: im, review: 'reviewed',
    name: { en: 'Short shot', tr: 'Eksik baskı' },
    symptoms: {
      en: ['The part is incomplete, usually at the end of flow or in thin ribs', 'Corners and edges are rounded instead of sharp'],
      tr: ['Parça eksik, genellikle akışın sonunda veya ince nervürlerde', 'Köşe ve kenarlar keskin değil, yuvarlak'],
    },
    causes: {
      en: ['Shot size too small or no cushion left', 'Injection pressure or speed too low', 'Melt or mould too cold, so the flow front freezes early', 'Trapped air: blocked or missing vents', 'Gate or runner too small; flow length too long for the wall thickness'],
      tr: ['Dozaj (atım) miktarı az veya yastık kalmıyor', 'Enjeksiyon basıncı veya hızı düşük', 'Eriyik veya kalıp soğuk, akış cephesi erken donuyor', 'Hapsolan hava: tıkalı veya eksik hava tahliyeleri', 'Giriş veya yolluk küçük; et kalınlığına göre akış yolu çok uzun'],
    },
    actions: {
      en: ['Check the cushion and increase the shot size', 'Raise injection speed, then pressure', 'Raise melt or mould temperature step by step', 'Clean the vents and check that air can escape at the last-filled area', 'Check the check ring for back-flow', 'If nothing helps, review gate size and wall thickness with the mould maker'],
      tr: ['Yastığı kontrol et, dozajı artır', 'Önce enjeksiyon hızını, sonra basıncı artır', 'Eriyik veya kalıp sıcaklığını kademeli artır', 'Hava tahliyelerini temizle, son dolan bölgede havanın çıkabildiğini kontrol et', 'Çek valf (geri dönüş halkası) kaçağını kontrol et', 'Sonuç alınamazsa giriş ölçüsünü ve et kalınlığını kalıpçıyla gözden geçir'],
    },
    relatedTests: ['mfi-mfr'], relatedTerms: ['viscosity', 'gate', 'short-shot', 'vent', 'cushion'], relatedCalculators: [],
  },
  {
    slug: 'flash', process: im, review: 'reviewed',
    name: { en: 'Flash', tr: 'Çapak' },
    symptoms: {
      en: ['Thin, unwanted film of plastic at the parting line, ejector pins or slides'],
      tr: ['Ayırma çizgisinde, itici pimlerde veya maçalarda ince, istenmeyen plastik tabakası'],
    },
    causes: {
      en: ['Clamp force too low for the projected area', 'Injection pressure or speed too high, or switch-over to holding too late', 'Melt too hot, so viscosity is too low', 'Worn or damaged parting surfaces, dirt on the parting line', 'Mould or platens not parallel'],
      tr: ['İzdüşüm alanına göre kapama kuvveti yetersiz', 'Enjeksiyon basıncı veya hızı yüksek ya da ütülemeye geçiş geç', 'Eriyik çok sıcak, viskozite çok düşük', 'Aşınmış veya hasarlı ayırma yüzeyleri, ayırma çizgisinde kir', 'Kalıp veya tablalar paralel değil'],
    },
    actions: {
      en: ['Clean the parting line', 'Switch over to holding pressure earlier', 'Lower injection speed or holding pressure', 'Lower melt temperature', 'Check that clamp force suits the part, then check the mould for wear'],
      tr: ['Ayırma çizgisini temizle', 'Ütüleme basıncına daha erken geç', 'Enjeksiyon hızını veya ütüleme basıncını düşür', 'Eriyik sıcaklığını düşür', 'Kapama kuvvetinin parçaya uygunluğunu, ardından kalıp aşınmasını kontrol et'],
    },
    relatedTests: ['mfi-mfr'], relatedTerms: ['viscosity', 'flash'], relatedCalculators: ['clamp-force'],
  },
  {
    slug: 'sink-marks', process: im, review: 'reviewed',
    name: { en: 'Sink marks and voids', tr: 'Çökme izleri ve boşluklar' },
    symptoms: {
      en: ['Shallow dents on the surface opposite ribs, bosses or thick sections', 'Bubbles inside thick sections (visible in transparent parts or when cut)'],
      tr: ['Nervür, bos veya kalın bölgelerin karşısında yüzeyde sığ çukurlar', 'Kalın bölgelerin içinde kabarcıklar (şeffaf parçada veya kesince görülür)'],
    },
    causes: {
      en: ['Not enough holding pressure or holding time: the gate freezes before shrinkage is compensated', 'Thick walls or ribs that are too thick relative to the wall', 'Gate too small or placed far from the thick section', 'Melt or mould too hot in that area', 'Too little cushion'],
      tr: ['Ütüleme basıncı veya süresi yetersiz: giriş, çekme telafi edilmeden donuyor', 'Kalın et veya et kalınlığına göre çok kalın nervürler', 'Giriş küçük veya kalın bölgeye uzak', 'O bölgede eriyik veya kalıp çok sıcak', 'Yastık çok az'],
    },
    actions: {
      en: ['Increase holding pressure and holding time', 'Make sure a cushion remains at the end of holding', 'Cool the area better or lower mould temperature locally', 'Move the gate towards the thick section', 'In design: core out thick sections and keep ribs thinner than the main wall'],
      tr: ['Ütüleme basıncını ve süresini artır', 'Ütüleme sonunda yastık kaldığından emin ol', 'Bölgeyi daha iyi soğut veya kalıp sıcaklığını yerel olarak düşür', 'Girişi kalın bölgeye yaklaştır', 'Tasarımda: kalın bölgeleri boşalt, nervürleri ana etten ince tut'],
    },
    relatedTests: ['density'], relatedTerms: ['shrinkage', 'gate', 'sink-mark', 'holding-pressure', 'cushion'], relatedCalculators: ['shrinkage', 'cooling-time'],
  },
  {
    slug: 'warpage', process: im, review: 'reviewed',
    name: { en: 'Warpage', tr: 'Çarpılma' },
    symptoms: {
      en: ['The part twists or bows after ejection or after a few days', 'Flat surfaces do not lie flat; assemblies do not fit'],
      tr: ['Parça kalıptan çıktıktan sonra veya birkaç gün içinde bükülüyor ya da eğiliyor', 'Düz yüzeyler düz durmuyor; montaj parçaları oturmuyor'],
    },
    causes: {
      en: ['Uneven cooling: the two mould halves or regions at different temperatures', 'Uneven wall thickness, so regions shrink differently', 'Fibre orientation in glass-filled grades (different shrinkage along and across flow)', 'Ejecting too early while the part is still soft', 'Too much or uneven holding pressure (frozen-in stress)'],
      tr: ['Düzensiz soğutma: kalıp yarıları veya bölgeler farklı sıcaklıkta', 'Düzensiz et kalınlığı, bölgeler farklı çekiyor', 'Cam elyaf katkılı grade’lerde elyaf yönlenmesi (akış yönünde ve dik yönde farklı çekme)', 'Parça hâlâ yumuşakken erken çıkarma', 'Fazla veya düzensiz ütüleme basıncı (donmuş iç gerilme)'],
    },
    actions: {
      en: ['Balance the cooling of both mould halves', 'Extend cooling time', 'Adjust holding pressure; try a profile instead of a single value', 'For fibre-filled grades, review gate position and flow direction', 'Use a cooling fixture only as a temporary measure'],
      tr: ['İki kalıp yarısının soğutmasını dengele', 'Soğuma süresini uzat', 'Ütüleme basıncını ayarla; tek değer yerine profil dene', 'Elyaf katkılı grade’lerde giriş konumunu ve akış yönünü gözden geçir', 'Soğutma fikstürünü yalnızca geçici çözüm olarak kullan'],
    },
    relatedTests: ['dsc'], relatedTerms: ['warpage', 'shrinkage', 'anisotropy', 'crystallinity', 'residual-stress', 'orientation', 'annealing'], relatedCalculators: ['shrinkage', 'cooling-time'],
  },
  {
    slug: 'weld-lines', process: im, review: 'reviewed',
    name: { en: 'Weld lines', tr: 'Birleşme izleri' },
    symptoms: {
      en: ['A visible line where two flow fronts meet, often around holes or after obstacles', 'The part breaks along that line'],
      tr: ['İki akış cephesinin buluştuğu yerde görünür çizgi, genellikle delik veya engel arkasında', 'Parça bu çizgi boyunca kırılıyor'],
    },
    causes: {
      en: ['Flow fronts too cold when they meet, so they fuse poorly', 'Trapped air at the meeting point', 'Injection speed too low', 'Gate positions that place the weld line in a loaded area'],
      tr: ['Akış cepheleri buluştuğunda çok soğuk, iyi kaynaşmıyor', 'Buluşma noktasında hapsolan hava', 'Enjeksiyon hızı düşük', 'Birleşme izini yük alan bölgeye koyan giriş konumları'],
    },
    actions: {
      en: ['Raise injection speed and melt temperature', 'Raise mould temperature', 'Add or clean a vent at the weld line', 'Move the gate or add an overflow well so the weld line sits in a less critical area'],
      tr: ['Enjeksiyon hızını ve eriyik sıcaklığını artır', 'Kalıp sıcaklığını artır', 'Birleşme izine hava tahliyesi ekle veya temizle', 'Birleşme izi kritik olmayan bölgeye düşsün diye girişi taşı veya taşma cebi ekle'],
    },
    relatedTests: ['tensile'], relatedTerms: ['weld-line', 'gate', 'vent'], relatedCalculators: [],
  },
  {
    slug: 'burn-marks', process: im, review: 'reviewed',
    name: { en: 'Burn marks (dieseling)', tr: 'Yanık izleri (dizel etkisi)' },
    symptoms: {
      en: ['Black or brown marks at the end of flow or in blind corners', 'Sometimes with a short shot in the same place'],
      tr: ['Akış sonunda veya kör köşelerde siyah ya da kahverengi izler', 'Bazen aynı yerde eksik baskı ile birlikte'],
    },
    causes: {
      en: ['Air trapped and compressed so fast that it heats up and scorches the melt', 'Blocked or too few vents', 'Injection speed too high at the end of fill', 'Overheated melt or a long stay in the barrel: this burn can show up anywhere in the part, not only at the end of flow'],
      tr: ['Hava hapsolup o kadar hızlı sıkışıyor ki ısınarak eriyiği yakıyor', 'Tıkalı veya yetersiz hava tahliyeleri', 'Dolumun sonunda enjeksiyon hızı çok yüksek', 'Aşırı ısınmış ya da kovanda uzun beklemiş eriyik: bu yanık yalnızca akış sonunda değil, parçanın her yerinde görülebilir'],
    },
    actions: {
      en: ['Clean or add vents where the burn appears', 'Slow down the last stage of injection (speed profile)', 'Lower clamp force if it is far above what the part needs, since it can close vents', 'If the burn is not at the end of flow, lower melt temperature and residence time'],
      tr: ['Yanığın görüldüğü yerde hava tahliyelerini temizle veya ekle', 'Enjeksiyonun son kademesini yavaşlat (hız profili)', 'Kapama kuvveti gerekenden çok yüksekse düşür; tahliyeleri kapatabilir', 'Yanık akış sonunda değilse eriyik sıcaklığını ve kalma süresini düşür'],
    },
    relatedTests: [], relatedTerms: ['vent', 'thermal-degradation', 'residence-time'], relatedCalculators: [],
  },
  {
    slug: 'splay', process: im, review: 'reviewed',
    name: { en: 'Splay (silver streaks)', tr: 'Gümüş çizgiler (nem izi)' },
    symptoms: {
      en: ['Silver or white streaks on the surface pointing in the flow direction', 'Bubbles in purged melt; foamy drool from the nozzle'],
      tr: ['Yüzeyde akış yönünü gösteren gümüş veya beyaz çizgiler', 'Boşaltılan eriyikte kabarcık; memeden köpüklü akıntı'],
    },
    causes: {
      en: ['Moisture in hygroscopic materials (PA, PC, PET, PBT, ABS) that was not dried properly', 'Volatiles from overheated material or additives', 'Air drawn in during plasticising (too low back pressure, too fast decompression)'],
      tr: ['Higroskopik malzemelerde (PA, PC, PET, PBT, ABS) iyi kurutulmamış nem', 'Aşırı ısınmış malzeme veya katkılardan çıkan uçucular', 'Plastikleştirmede hava alma (düşük karşı basınç, hızlı geri çekme)'],
    },
    actions: {
      en: ['Check drying: dryer temperature, time, dew point and hopper residence time against the material data sheet', 'Keep dried material covered and use it quickly', 'Lower melt temperature or residence time if the material is degrading', 'Raise back pressure slightly and reduce decompression'],
      tr: ['Kurutmayı malzeme bilgi föyüne göre kontrol et: sıcaklık, süre, çiy noktası ve hunide kalma süresi', 'Kurutulmuş malzemeyi kapalı tut ve hızlı kullan', 'Malzeme bozunuyorsa eriyik sıcaklığını veya kalma süresini düşür', 'Karşı basıncı biraz artır, geri çekmeyi azalt'],
    },
    relatedTests: ['tga'], relatedTerms: ['hygroscopic', 'drying', 'residence-time', 'splay', 'hydrolysis', 'back-pressure'], relatedCalculators: ['moisture'],
  },
  {
    slug: 'jetting-flow-marks', process: im, review: 'reviewed',
    name: { en: 'Jetting and flow marks', tr: 'Jetleme ve akış izleri' },
    symptoms: {
      en: ['A snake-like worm pattern starting at the gate (jetting)', 'Wavy rings or dull bands around the gate (flow marks, record grooves)'],
      tr: ['Girişten başlayan yılan benzeri iz (jetleme)', 'Girişin çevresinde dalgalı halkalar veya mat bantlar (akış izleri, plak izi)'],
    },
    causes: {
      en: ['Melt shoots through a small gate into an open cavity without touching a wall', 'Injection speed too high at the start (jetting) or too low (flow marks)', 'Melt or mould too cold, so the skin freezes unevenly'],
      tr: ['Eriyik küçük bir girişten duvara değmeden boş kalıp gözüne fışkırıyor', 'Başlangıçta enjeksiyon hızı çok yüksek (jetleme) veya çok düşük (akış izi)', 'Eriyik veya kalıp soğuk, dış kabuk düzensiz donuyor'],
    },
    actions: {
      en: ['Use a speed profile: start slow through the gate, then speed up', 'Raise mould and melt temperature', 'Make the melt hit a wall or pin right after the gate (change gate type or position)'],
      tr: ['Hız profili kullan: girişten yavaş başla, sonra hızlan', 'Kalıp ve eriyik sıcaklığını artır', 'Eriyiğin girişten hemen sonra bir duvara veya pime çarpmasını sağla (giriş tipini veya yerini değiştir)'],
    },
    relatedTests: [], relatedTerms: ['gate', 'jetting'], relatedCalculators: [],
  },
  {
    slug: 'brittle-parts', process: im, review: 'reviewed',
    name: { en: 'Brittle parts', tr: 'Kırılgan parçalar' },
    symptoms: {
      en: ['Parts crack at assembly or break at low impact', 'Toughness lower than earlier batches of the same grade'],
      tr: ['Parçalar montajda çatlıyor veya düşük darbede kırılıyor', 'Tokluk aynı grade’in önceki partilerinden düşük'],
    },
    causes: {
      en: ['Degradation: melt too hot, residence time too long, or wet material (hydrolysis in PA, PC, PET, PBT)', 'Too much or too often reground material', 'Weld lines or sharp corners in loaded areas', 'Moulded-in stress; for PA, parts tested dry right after moulding'],
      tr: ['Bozunma: eriyik çok sıcak, kalma süresi uzun veya ıslak malzeme (PA, PC, PET, PBT’de hidroliz)', 'Fazla veya çok kez kullanılmış kırma', 'Yük alan bölgelerde birleşme izi veya keskin köşe', 'Kalıplama gerilmesi; PA’da kalıplamadan hemen sonra kuru test'],
    },
    actions: {
      en: ['Dry the material properly and check moisture', 'Lower melt temperature and residence time (barrel size vs shot size)', 'Limit regrind share and the number of passes', 'Compare MFR of pellets and parts: a large rise points to degradation', 'Add radii at sharp corners'],
      tr: ['Malzemeyi doğru kurut, nemi ölç', 'Eriyik sıcaklığını ve kalma süresini düşür (kovan hacmi / atım oranı)', 'Kırma oranını ve tekrar sayısını sınırla', 'Granül ve parçanın MFR’sini karşılaştır: belirgin artış bozunmaya işaret eder', 'Keskin köşelere radyus ver'],
    },
    relatedTests: ['mfi-mfr', 'izod', 'charpy', 'tensile'], relatedTerms: ['thermal-degradation', 'regrind', 'notch-sensitivity', 'residence-time', 'hydrolysis', 'residual-stress', 'toughness'], relatedCalculators: ['moisture'],
  },
  {
    slug: 'black-specks-molding', process: im, review: 'reviewed',
    name: { en: 'Black specks and streaks', tr: 'Siyah noktalar ve çizgiler' },
    symptoms: {
      en: ['Small black or brown particles in the part, more visible in light colours and transparent parts'],
      tr: ['Parçada küçük siyah veya kahverengi parçacıklar; açık renk ve şeffaf parçalarda daha belirgin'],
    },
    causes: {
      en: ['Degraded material stuck in dead spots of the screw, check ring, nozzle or hot runner', 'Contamination in pellets, regrind or masterbatch', 'Long stops with the barrel kept hot'],
      tr: ['Vida, çek valf, meme veya sıcak yolluğun ölü bölgelerinde kalıp bozunan malzeme', 'Granül, kırma veya masterbatch’te kirlilik', 'Kovan sıcakken uzun duruşlar'],
    },
    actions: {
      en: ['Purge thoroughly, ideally with a purging compound', 'Inspect and clean the screw, check ring and nozzle', 'Check incoming material and regrind for contamination', 'Lower barrel temperatures during stops'],
      tr: ['İyice temizle (pürjle), tercihen temizleme kompaundu ile', 'Vida, çek valf ve memeyi kontrol edip temizle', 'Gelen malzemeyi ve kırmayı kirlilik için kontrol et', 'Duruşlarda kovan sıcaklıklarını düşür'],
    },
    relatedTests: ['ash-content', 'ftir'], relatedTerms: ['thermal-degradation', 'residence-time', 'purging', 'hot-runner'], relatedCalculators: [],
  },
  // ── Extrusion ─────────────────────────────────────────────────────────
  {
    slug: 'surging', process: ex, review: 'reviewed',
    name: { en: 'Surging (output fluctuation)', tr: 'Dalgalanma (çıkış oynaması)' },
    symptoms: {
      en: ['Melt pressure and output rise and fall periodically', 'Wall thickness or diameter varies along the product'],
      tr: ['Eriyik basıncı ve çıkış periyodik olarak artıp azalıyor', 'Ürün boyunca et kalınlığı veya çap değişiyor'],
    },
    causes: {
      en: ['Unstable feeding: bridging in the hopper, mixed pellet sizes, too much regrind or fines', 'Feed throat too hot, so pellets stick early', 'Barrel temperature profile that does not suit the screw and material', 'Clogged screen pack raising and dropping pressure'],
      tr: ['Düzensiz besleme: hunide köprüleşme, karışık granül boyutu, fazla kırma veya toz', 'Besleme boğazı sıcak, granüller erken yapışıyor', 'Kovan sıcaklık profili vida ve malzemeye uygun değil', 'Tıkanan elek paketi basıncı artırıp düşürüyor'],
    },
    actions: {
      en: ['Check feeding: hopper level, flow of the material, regrind share and particle size', 'Check feed throat cooling', 'Adjust the temperature profile in the feed and compression zones', 'Change the screen pack; consider a melt pump for tight tolerances'],
      tr: ['Beslemeyi kontrol et: huni seviyesi, malzeme akışı, kırma oranı ve tane boyutu', 'Besleme boğazı soğutmasını kontrol et', 'Besleme ve sıkıştırma bölgelerinde sıcaklık profilini ayarla', 'Elek paketini değiştir; dar tolerans için eriyik pompası düşün'],
    },
    relatedTests: ['mfi-mfr'], relatedTerms: ['extruder', 'screw-l-d', 'regrind', 'back-pressure'], relatedCalculators: [],
  },
  {
    slug: 'melt-fracture', process: ex, review: 'reviewed',
    name: { en: 'Melt fracture and sharkskin', tr: 'Eriyik kırılması ve köpekbalığı derisi' },
    symptoms: {
      en: ['Fine, regular roughness on the surface (sharkskin)', 'At higher output: heavy, irregular distortion of the extrudate'],
      tr: ['Yüzeyde ince, düzenli pürüzlülük (köpekbalığı derisi)', 'Daha yüksek kapasitede: ürünün düzensiz, ağır bozulması'],
    },
    causes: {
      en: ['Shear stress at the die wall above what the melt can take', 'Output too high for the die gap', 'Melt too cold or too viscous (low MFR, narrow molecular weight distribution)'],
      tr: ['Kalıp duvarındaki kayma gerilmesi eriyiğin taşıyabileceğinden fazla', 'Kalıp aralığına göre kapasite çok yüksek', 'Eriyik çok soğuk veya çok viskoz (düşük MFR, dar molekül ağırlığı dağılımı)'],
    },
    actions: {
      en: ['Reduce output or open the die gap', 'Raise die and melt temperature', 'Use a processing aid (fluoropolymer additive) where allowed', 'Consider a grade with broader molecular weight distribution'],
      tr: ['Kapasiteyi düşür veya kalıp aralığını aç', 'Kalıp ve eriyik sıcaklığını artır', 'İzin verilen yerlerde proses yardımcısı (floropolimer katkı) kullan', 'Daha geniş molekül ağırlığı dağılımlı bir grade düşün'],
    },
    relatedTests: ['rheology', 'mfi-mfr'], relatedTerms: ['viscosity', 'shear-thinning', 'polydispersity', 'melt-fracture', 'die-swell'], relatedCalculators: [],
  },
  {
    slug: 'die-lines', process: ex, review: 'reviewed',
    name: { en: 'Die lines', tr: 'Kalıp çizgileri' },
    symptoms: {
      en: ['Continuous lines along the extrusion direction, always in the same position'],
      tr: ['Ekstrüzyon yönünde, hep aynı konumda sürekli çizgiler'],
    },
    causes: {
      en: ['Damage or build-up on the die lips', 'Degraded material hanging at the die exit (die drool)', 'Contamination stuck in the die'],
      tr: ['Kalıp dudaklarında hasar veya birikinti', 'Kalıp çıkışında asılı kalan bozunmuş malzeme (kalıp akıntısı)', 'Kalıpta takılı kalan kirlilik'],
    },
    actions: {
      en: ['Clean the die lips with soft brass tools', 'Inspect the lips for scratches and polish if needed', 'Check for degradation upstream (temperatures, dead spots)'],
      tr: ['Kalıp dudaklarını yumuşak pirinç aletlerle temizle', 'Dudakları çizik için kontrol et, gerekirse parlat', 'Öncesinde bozunma olup olmadığını kontrol et (sıcaklıklar, ölü bölgeler)'],
    },
    relatedTests: [], relatedTerms: ['thermal-degradation', 'purging'], relatedCalculators: [],
  },
  {
    slug: 'gels', process: ex, review: 'reviewed',
    name: { en: 'Gels and fish-eyes', tr: 'Jel ve balık gözü' },
    symptoms: {
      en: ['Small, clear or hazy lumps in film or sheet, often with a tail'],
      tr: ['Film veya levhada küçük, şeffaf veya bulanık topaklar, çoğu zaman kuyruklu'],
    },
    causes: {
      en: ['Cross-linked or degraded polymer from dead spots or long residence', 'Unmelted high-molecular-weight particles', 'Poorly dispersed additives or masterbatch', 'Contaminated or mixed recycled material'],
      tr: ['Ölü bölgelerden veya uzun kalma süresinden gelen çapraz bağlanmış veya bozunmuş polimer', 'Erimemiş yüksek molekül ağırlıklı parçacıklar', 'İyi dağılmamış katkı veya masterbatch', 'Kirli veya karışık geri dönüştürülmüş malzeme'],
    },
    actions: {
      en: ['Use a finer screen pack', 'Improve mixing (back pressure, mixing elements)', 'Remove dead spots and purge regularly', 'Check the masterbatch carrier suits the base polymer'],
      tr: ['Daha ince elek paketi kullan', 'Karıştırmayı iyileştir (karşı basınç, karıştırma elemanları)', 'Ölü bölgeleri gider ve düzenli temizle', 'Masterbatch taşıyıcısının ana polimere uygun olduğunu kontrol et'],
    },
    relatedTests: ['ftir', 'mfi-mfr'], relatedTerms: ['cross-linking', 'carrier-resin', 'masterbatch', 'purging'], relatedCalculators: ['masterbatch'],
  },
  {
    slug: 'bubbles-extrusion', process: ex, review: 'reviewed',
    name: { en: 'Bubbles and voids', tr: 'Kabarcık ve boşluklar' },
    symptoms: {
      en: ['Bubbles on the surface or inside the profile', 'Voids in the centre of thick profiles or rods'],
      tr: ['Yüzeyde veya profilin içinde kabarcıklar', 'Kalın profil veya çubukların merkezinde boşluklar'],
    },
    causes: {
      en: ['Moisture in the material', 'Volatiles not removed (vent blocked or not used)', 'Thick sections cooled too fast from outside, so the core shrinks away'],
      tr: ['Malzemede nem', 'Uçucular uzaklaştırılmamış (gaz alma tıkalı veya kullanılmıyor)', 'Kalın kesitler dışarıdan çok hızlı soğuyor, çekirdek çekerek boşluk bırakıyor'],
    },
    actions: {
      en: ['Dry the material and check moisture', 'Use and clean the vent zone', 'Cool thick sections more slowly and evenly'],
      tr: ['Malzemeyi kurut, nemi kontrol et', 'Gaz alma bölgesini kullan ve temizle', 'Kalın kesitleri daha yavaş ve dengeli soğut'],
    },
    relatedTests: ['tga'], relatedTerms: ['hygroscopic', 'drying', 'shrinkage'], relatedCalculators: ['moisture'],
  },
  {
    slug: 'dimensions-off', process: ex, review: 'reviewed',
    name: { en: 'Dimensions out of tolerance', tr: 'Boyutların tolerans dışı olması' },
    symptoms: {
      en: ['Diameter, wall thickness or width out of tolerance', 'Ovality in pipes, uneven wall around the circumference'],
      tr: ['Çap, et kalınlığı veya genişlik tolerans dışında', 'Borularda ovallik, çevre boyunca düzensiz et kalınlığı'],
    },
    causes: {
      en: ['Haul-off speed not matched to output (draw-down)', 'Die swell changed with temperature or material lot', 'Die not centred', 'Uneven cooling or vacuum in the calibrator'],
      tr: ['Çekici hızı kapasiteyle uyumsuz (çekme oranı)', 'Kalıp şişmesi sıcaklık veya malzeme partisiyle değişmiş', 'Kalıp merkezlenmemiş', 'Kalibratörde düzensiz soğutma veya vakum'],
    },
    actions: {
      en: ['Stabilise output first (see surging), then adjust haul-off speed', 'Centre the die using wall-thickness measurements around the circumference', 'Check cooling water and calibrator vacuum', 'Compare MFR of the new lot with the previous one'],
      tr: ['Önce çıkışı sabitle (bkz. dalgalanma), sonra çekici hızını ayarla', 'Çevre boyunca et kalınlığı ölçerek kalıbı merkezle', 'Soğutma suyunu ve kalibratör vakumunu kontrol et', 'Yeni partinin MFR’sini öncekiyle karşılaştır'],
    },
    relatedTests: ['mfi-mfr', 'density'], relatedTerms: ['shrinkage', 'die-swell', 'draw-down', 'melt-volume-rate'], relatedCalculators: ['mfr'],
  },
];

export const getDefect = (slug: string) => PROCESS_DEFECTS.find((x) => x.slug === slug);
