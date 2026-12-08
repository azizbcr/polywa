import type { Bi, RecycledPolymerGuide, RecyclingProblem, RecyclingQcCheck, RecyclingTopic } from './types';

/**
 * Module 8: plastics recycling. Qualitative starter content (draft): no numbers, no standards,
 * no references. Steps of the mechanical chain are listed in process order.
 */
const d = 'draft' as const;
const bi = (en: string[], tr: string[]): Bi<string[]> => ({ en, tr });

export const RECYCLING_TOPICS: RecyclingTopic[] = [
  {
    slug: 'mechanical-recycling', kind: 'route', review: d,
    name: { en: 'Mechanical recycling', tr: 'Mekanik geri dönüşüm' },
    summary: {
      en: 'Plastic waste is sorted, cleaned, ground and remelted into pellets without changing its chemical structure. It is the most common and usually the lowest-energy route, but each cycle adds heat history and the quality depends heavily on how clean and uniform the input is.',
      tr: 'Plastik atık kimyasal yapısı değiştirilmeden ayrıştırılır, temizlenir, öğütülür ve yeniden eritilerek granül yapılır. En yaygın ve genellikle en düşük enerjili yoldur; ama her döngü ısıl geçmiş ekler ve kalite büyük ölçüde girdinin ne kadar temiz ve homojen olduğuna bağlıdır.',
    },
    points: bi(
      ['Works best on single-polymer, well-sorted streams', 'Post-industrial scrap (regrind) is usually cleaner and more consistent than post-consumer waste', 'Output quality is set by sorting, washing and melt filtration', 'Restabilisation and upgrading with additives are common'],
      ['En iyi tek polimerli, iyi ayrıştırılmış akışlarda çalışır', 'Endüstriyel hurda (kırma) genellikle tüketici sonrası atıktan daha temiz ve tutarlıdır', 'Çıktı kalitesini ayrıştırma, yıkama ve eriyik filtrasyonu belirler', 'Yeniden stabilizasyon ve katkılarla iyileştirme yaygındır'],
    ),
    watchOut: bi(
      ['Mixed polymers do not blend: brittle, delaminating parts', 'Contaminants and legacy additives cannot be removed by remelting', 'Chain scission or crosslinking with each cycle'],
      ['Karışık polimerler birbirine karışmaz: gevrek, katmanlaşan parçalar', 'Kirleticiler ve eski katkılar yeniden eritmeyle uzaklaştırılamaz', 'Her döngüde zincir kopması veya çapraz bağlanma'],
    ),
    relatedTests: ['mfi-mfr', 'ftir', 'dsc', 'ash-content'],
  },
  {
    slug: 'chemical-recycling', kind: 'route', review: d,
    name: { en: 'Chemical recycling', tr: 'Kimyasal geri dönüşüm' },
    summary: {
      en: 'The polymer is broken down into monomers, oligomers or hydrocarbon feedstock and rebuilt into new polymer. Depolymerisation suits condensation polymers like PET and PA; pyrolysis and gasification take mixed polyolefin waste back to oils or gas. Dissolution-based purification keeps the polymer chain but removes additives and contaminants.',
      tr: 'Polimer monomer, oligomer veya hidrokarbon hammaddeye parçalanır ve yeniden polimere dönüştürülür. Depolimerizasyon PET ve PA gibi kondensasyon polimerlerine uygundur; piroliz ve gazlaştırma karışık poliolefin atığını yağ veya gaza dönüştürür. Çözündürme bazlı saflaştırma polimer zincirini korur ama katkı ve kirleticileri uzaklaştırır.',
    },
    points: bi(
      ['Can handle streams that mechanical recycling cannot (mixed, multilayer, heavily contaminated)', 'Output can reach virgin-like quality', 'Higher energy use and investment; still scaling up', 'Mass balance and certification are used to track recycled content'],
      ['Mekanik geri dönüşümün işleyemediği akışları işleyebilir (karışık, çok katmanlı, çok kirli)', 'Çıktı ilk üretim (virgin) kalitesine yaklaşabilir', 'Daha yüksek enerji kullanımı ve yatırım; hâlâ ölçek büyütülüyor', 'Geri dönüşüm içeriğini izlemek için kütle dengesi ve sertifikasyon kullanılır'],
    ),
    watchOut: bi(
      ['Yield and energy balance vary strongly by technology', 'Claims of recycled content depend on the accounting method', 'Feedstock still needs pre-treatment (halogens and metals are a problem)'],
      ['Verim ve enerji dengesi teknolojiye göre çok değişir', 'Geri dönüşüm içeriği beyanları hesaplama yöntemine bağlıdır', 'Hammadde yine ön işlem ister (halojenler ve metaller sorun yaratır)'],
    ),
    relatedTests: ['ftir', 'tga'],
  },
  {
    slug: 'collection-sorting', kind: 'step', review: d,
    name: { en: 'Collection and sorting', tr: 'Toplama ve ayrıştırma' },
    summary: {
      en: 'Waste is separated by polymer type and often by colour. Near-infrared sorting, density separation (sink–float), manual picking, magnets and eddy-current separators are combined. Sorting quality sets the ceiling for everything that follows.',
      tr: 'Atık polimer tipine ve çoğu zaman renge göre ayrılır. Yakın kızılötesi ayrıştırma, yoğunluk ayrımı (batma–yüzme), elle seçme, mıknatıslar ve girdap akımı ayırıcılar birlikte kullanılır. Ayrıştırma kalitesi sonraki tüm adımların üst sınırını belirler.',
    },
    points: bi(
      ['Remove metals, glass, paper and other non-plastics first', 'Near-infrared identifies most polymers but struggles with black parts', 'Sink–float separates polyolefins (float in water) from heavier polymers', 'Colour sorting adds value for transparent and light streams'],
      ['Önce metal, cam, kâğıt ve diğer plastik olmayanları ayırın', 'Yakın kızılötesi çoğu polimeri tanır ama siyah parçalarda zorlanır', 'Batma–yüzme, poliolefinleri (suda yüzer) daha ağır polimerlerden ayırır', 'Renk ayrıştırma şeffaf ve açık renkli akışlara değer katar'],
    ),
    watchOut: bi(
      ['Carbon-black parts are hard to identify automatically', 'Multilayer packaging and labels bring foreign polymers', 'Filled grades change density and can end up in the wrong fraction'],
      ['Karbon siyahlı parçaların otomatik tanınması zordur', 'Çok katmanlı ambalaj ve etiketler yabancı polimer getirir', 'Dolgulu grade’ler yoğunluğu değiştirir ve yanlış fraksiyona düşebilir'],
    ),
    relatedTests: ['ftir', 'density'],
  },
  {
    slug: 'size-reduction', kind: 'step', review: d,
    name: { en: 'Shredding and grinding', tr: 'Parçalama ve öğütme' },
    summary: {
      en: 'Parts, film and bottles are shredded and then ground into flakes or regrind. Size reduction often happens before washing, so that dirt and labels can be removed from the open surfaces.',
      tr: 'Parçalar, filmler ve şişeler önce parçalanır, sonra pul (flake) veya kırma haline öğütülür. Kir ve etiketlerin açılan yüzeylerden temizlenebilmesi için öğütme çoğu zaman yıkamadan önce yapılır.',
    },
    points: bi(
      ['Keep flake size uniform for stable feeding and drying', 'Sharp blades and the right screen reduce fines and heat', 'Dust and fines degrade faster in the extruder: remove them'],
      ['Kararlı besleme ve kurutma için pul boyutunu homojen tutun', 'Keskin bıçak ve doğru elek ince tozu ve ısınmayı azaltır', 'Toz ve ince parçalar ekstrüderde daha hızlı bozunur: ayırın'],
    ),
    watchOut: bi(
      ['Blunt blades heat and smear the material', 'Metal pieces damage the mill', 'Film and light flakes bridge in hoppers: use force feeding or densifying'],
      ['Körelmiş bıçaklar malzemeyi ısıtır ve sıvar', 'Metal parçalar değirmene zarar verir', 'Film ve hafif pullar besleme hunisinde köprü yapar: zorlamalı besleme veya sıkıştırma kullanın'],
    ),
  },
  {
    slug: 'washing', kind: 'step', review: d,
    name: { en: 'Washing', tr: 'Yıkama' },
    summary: {
      en: 'Cold or hot washing with friction removes dirt, labels, glue, food residues and paper. Hot caustic washing is standard for bottle-grade PET. Washing is often combined with sink–float separation.',
      tr: 'Sürtünmeli soğuk veya sıcak yıkama kir, etiket, yapıştırıcı, gıda kalıntısı ve kâğıdı uzaklaştırır. Şişe kalitesi PET için sıcak kostik yıkama standarttır. Yıkama çoğu zaman batma–yüzme ayrımı ile birleştirilir.',
    },
    points: bi(
      ['Friction washers and hot washing remove glue and organic residues', 'Rinse well: leftover detergent or caustic damages the melt', 'Water treatment is a large part of the cost'],
      ['Sürtünmeli yıkayıcılar ve sıcak yıkama yapıştırıcı ve organik kalıntıları uzaklaştırır', 'İyi durulayın: kalan deterjan veya kostik eriyiğe zarar verir', 'Su arıtma maliyetin büyük bir kısmıdır'],
    ),
    watchOut: bi(
      ['Odour from absorbed contents is not removed by washing alone', 'Paper fibres end up as specks in the product', 'Poor washing means more screen changes later'],
      ['Emilmiş içeriklerden gelen koku tek başına yıkamayla gitmez', 'Kâğıt lifleri üründe nokta olarak kalır', 'Kötü yıkama ileride daha sık elek değişimi demektir'],
    ),
  },
  {
    slug: 'drying', kind: 'step', review: d,
    name: { en: 'Drying', tr: 'Kurutma' },
    summary: {
      en: 'Washed flakes are mechanically dewatered and then dried. Hygroscopic polymers such as PET and PA must also be dried with desiccant dryers before melting, otherwise they lose molecular weight by hydrolysis.',
      tr: 'Yıkanmış pullar mekanik olarak suyu alınır ve sonra kurutulur. PET ve PA gibi higroskopik polimerler eritilmeden önce kurutucu (desikant) kurutucularla da kurutulmalıdır; aksi halde hidroliz ile molekül ağırlığı kaybederler.',
    },
    points: bi(
      ['Centrifugal and thermal dryers remove surface water', 'Desiccant drying is needed for PET, PA, PC and PBT', 'Flake size and bulk density affect drying time'],
      ['Santrifüj ve ısıl kurutucular yüzey suyunu alır', 'PET, PA, PC ve PBT için kurutucu (desikant) kurutma gerekir', 'Pul boyutu ve yığın yoğunluğu kurutma süresini etkiler'],
    ),
    watchOut: bi(
      ['Residual moisture: bubbles, splay, foaming and viscosity loss', 'Overdrying or too hot drying causes yellowing', 'Film flakes hold water in folds'],
      ['Kalan nem: kabarcık, gümüş çizgi, köpürme ve viskozite kaybı', 'Aşırı veya çok sıcak kurutma sararmaya yol açar', 'Film pulları kıvrımlarında su tutar'],
    ),
  },
  {
    slug: 'extrusion-filtration', kind: 'step', review: d,
    name: { en: 'Extrusion, degassing and melt filtration', tr: 'Ekstrüzyon, gaz alma ve eriyik filtrasyonu' },
    summary: {
      en: 'Flakes are melted in a single- or twin-screw extruder. Vacuum vents remove moisture and volatiles, and continuous screen changers or laser filters remove solid contaminants. Additives such as stabilisers or compatibilizers can be dosed at this step.',
      tr: 'Pullar tek veya çift vidalı ekstrüderde eritilir. Vakum bacaları nem ve uçucuları, sürekli elek değiştiriciler veya lazer filtreler ise katı kirleticileri uzaklaştırır. Stabilizan veya uyumlaştırıcı gibi katkılar bu adımda dozajlanabilir.',
    },
    points: bi(
      ['Vacuum degassing reduces odour, bubbles and moisture', 'Melt filtration removes paper, metal, wood and unmelted particles', 'Keep melt temperature and residence time as low as practical', 'Dose restabilisers here to protect the next life cycle'],
      ['Vakumlu gaz alma koku, kabarcık ve nemi azaltır', 'Eriyik filtrasyonu kâğıt, metal, tahta ve erimemiş tanecikleri tutar', 'Eriyik sıcaklığını ve kalış süresini mümkün olduğunca düşük tutun', 'Sonraki kullanım ömrünü korumak için yeniden stabilizanları burada dozajlayın'],
    ),
    watchOut: bi(
      ['Pressure build-up and frequent screen changes from dirty input', 'Overheating degrades the melt: colour change and flow change', 'Higher-melting contaminants (for example PA or PET in polyolefins) pass as unmelted particles or block screens'],
      ['Kirli girdiden kaynaklı basınç artışı ve sık elek değişimi', 'Aşırı ısınma eriyiği bozar: renk ve akış değişimi', 'Daha yüksek erime noktalı kirleticiler (örneğin poliolefinde PA veya PET) erimemiş tanecik olarak geçer veya elekleri tıkar'],
    ),
    relatedTests: ['mfi-mfr', 'rheology'],
  },
  {
    slug: 'pelletizing', kind: 'step', review: d,
    name: { en: 'Pelletising and homogenising', tr: 'Granülasyon ve homojenizasyon' },
    summary: {
      en: 'The filtered melt is cut into pellets by strand, water-ring or underwater pelletisers. Pellets from different batches are blended in silos to even out lot-to-lot variation before testing and shipping.',
      tr: 'Filtrelenmiş eriyik şerit, su halkası veya su altı granülatörlerle granül haline kesilir. Farklı partilerden gelen granüller, test ve sevkiyattan önce partiler arası farkı azaltmak için silolarda harmanlanır.',
    },
    points: bi(
      ['Uniform pellet size helps stable feeding at the customer', 'Homogenising silos reduce MFI and colour variation', 'Sample every lot for the agreed QC checks'],
      ['Homojen granül boyutu müşteride kararlı beslemeye yardım eder', 'Homojenizasyon siloları MFI ve renk farkını azaltır', 'Her partiden anlaşılan kalite kontrol testleri için numune alın'],
    ),
    watchOut: bi(
      ['Wet pellets from water pelletising: dry before bagging', 'Fines and tails cause feeding problems', 'Unblended lots make customer processing unstable'],
      ['Su ile granülasyondan gelen ıslak granüller: torbalamadan önce kurutun', 'Toz ve kuyruklu granüller besleme sorunlarına yol açar', 'Harmanlanmamış partiler müşterinin prosesini kararsız yapar'],
    ),
    relatedTests: ['mfi-mfr', 'density', 'color-measurement'],
  },
];

export const RECYCLED_POLYMERS: RecycledPolymerGuide[] = [
  {
    slug: 'rpp', polymers: ['pp'], review: d,
    name: { en: 'Recycled PP (rPP)', tr: 'Geri dönüştürülmüş PP (rPP)' },
    summary: {
      en: 'PP is widely recycled from packaging, crates, automotive parts and industrial scrap. Recycled PP is often a mix of homopolymer, copolymer and filled grades, so flow and impact vary more than in virgin PP.',
      tr: 'PP ambalaj, kasa, otomotiv parçaları ve endüstriyel hurdadan yaygın olarak geri dönüştürülür. Geri dönüştürülmüş PP çoğu zaman homopolimer, kopolimer ve dolgulu grade’lerin karışımıdır; bu yüzden akış ve darbe ilk üretim PP’ye göre daha çok değişir.',
    },
    sources: bi(
      ['Post-industrial regrind and production scrap', 'Rigid packaging (tubs, caps, crates)', 'Automotive bumpers and battery cases'],
      ['Endüstriyel kırma ve üretim hurdası', 'Sert ambalaj (kap, kapak, kasa)', 'Otomotiv tamponları ve akü kutuları'],
    ),
    challenges: bi(
      ['PE contamination (both float in water): lower stiffness and possible delamination', 'Mixed melt flow from injection, extrusion and thermoforming grades', 'Odour from food and detergent packaging', 'Grey or dark colour from mixed colours', 'Talc and other fillers from automotive parts'],
      ['PE kontaminasyonu (ikisi de suda yüzer): daha düşük rijitlik ve olası katmanlaşma', 'Enjeksiyon, ekstrüzyon ve termoform grade’lerinden gelen karışık eriyik akışı', 'Gıda ve deterjan ambalajından gelen koku', 'Karışık renklerden gelen gri veya koyu renk', 'Otomotiv parçalarından gelen talk ve diğer dolgular'],
    ),
    processingTips: bi(
      ['Restabilise with antioxidants', 'Use impact modifiers or a PP copolymer to recover toughness', 'Use talc to recover stiffness lost to PE', 'Blend with virgin PP for demanding parts'],
      ['Antioksidanlarla yeniden stabilize edin', 'Tokluğu geri kazanmak için darbe modifiyeri veya PP kopolimeri kullanın', 'PE nedeniyle kaybolan rijitliği talk ile telafi edin', 'Zorlu parçalar için ilk üretim PP ile harmanlayın'],
    ),
    qcFocus: bi(
      ['Melt flow lot to lot', 'PE content by thermal analysis (two melting peaks)', 'Filler content by ash', 'Impact and flexural modulus', 'Odour and colour'],
      ['Partiden partiye eriyik akışı', 'Isıl analiz ile PE içeriği (iki erime piki)', 'Kül ile dolgu içeriği', 'Darbe ve eğilme modülü', 'Koku ve renk'],
    ),
    relatedTests: ['mfi-mfr', 'dsc', 'ash-content', 'izod', 'flexural', 'color-measurement'],
  },
  {
    slug: 'rpe', polymers: ['hdpe', 'ldpe', 'lldpe', 'pe'], review: d,
    name: { en: 'Recycled PE (rHDPE, rLDPE)', tr: 'Geri dönüştürülmüş PE (rHDPE, rLDPE)' },
    summary: {
      en: 'HDPE bottles and containers and LDPE/LLDPE films are among the most recycled plastics. rHDPE goes into bottles, pipes and crates; recycled film often goes into bags, refuse sacks and construction film.',
      tr: 'HDPE şişe ve kaplar ile LDPE/LLDPE filmler en çok geri dönüştürülen plastikler arasındadır. rHDPE şişe, boru ve kasalara; geri dönüştürülmüş film çoğu zaman poşet, çöp torbası ve inşaat filmine gider.',
    },
    sources: bi(
      ['Detergent and milk bottles, canisters', 'Stretch and shrink film from logistics', 'Agricultural film', 'Industrial scrap'],
      ['Deterjan ve süt şişeleri, bidonlar', 'Lojistikten streç ve shrink film', 'Tarım filmi', 'Endüstriyel hurda'],
    ),
    challenges: bi(
      ['Different PE types (blow, injection, film) in one stream give mixed flow', 'PP contamination', 'Gels and unmelted particles in film', 'Odour from contents and inks', 'Printing inks and labels on film'],
      ['Tek akışta farklı PE tipleri (şişirme, enjeksiyon, film) karışık akış verir', 'PP kontaminasyonu', 'Filmde jel ve erimemiş tanecikler', 'İçerik ve mürekkeplerden gelen koku', 'Filmde baskı mürekkebi ve etiketler'],
    ),
    processingTips: bi(
      ['Fine melt filtration for film applications', 'Vacuum degassing for printed film', 'Sort by grade family where possible', 'Restabilise and check for crosslinking'],
      ['Film uygulamaları için ince eriyik filtrasyonu', 'Baskılı film için vakumlu gaz alma', 'Mümkünse grade ailesine göre ayırın', 'Yeniden stabilize edin ve çapraz bağlanmayı kontrol edin'],
    ),
    qcFocus: bi(
      ['Melt flow and density lot to lot', 'Gel count in film', 'PP content by thermal analysis', 'Odour and colour'],
      ['Partiden partiye eriyik akışı ve yoğunluk', 'Filmde jel sayısı', 'Isıl analiz ile PP içeriği', 'Koku ve renk'],
    ),
    relatedTests: ['mfi-mfr', 'density', 'dsc', 'ftir', 'color-measurement'],
  },
  {
    slug: 'rpet', polymers: ['pet'], review: d,
    name: { en: 'Recycled PET (rPET)', tr: 'Geri dönüştürülmüş PET (rPET)' },
    summary: {
      en: 'Bottle PET is the best-established recycling stream. Washed flakes go into fibre, sheet, strapping and, after decontamination and solid-state polycondensation, back into food-contact bottles.',
      tr: 'Şişe PET en oturmuş geri dönüşüm akışıdır. Yıkanmış pullar elyaf, levha, çember ve dekontaminasyon ile katı hal polikondensasyonundan sonra tekrar gıda temaslı şişeye gider.',
    },
    sources: bi(
      ['Beverage bottles', 'Thermoformed trays (harder to recycle)', 'Fibre and sheet production scrap'],
      ['İçecek şişeleri', 'Termoform tepsiler (geri dönüşümü daha zor)', 'Elyaf ve levha üretim hurdası'],
    ),
    challenges: bi(
      ['Hydrolysis: moisture during melting lowers intrinsic viscosity', 'PVC contamination causes black specks and degradation even at trace levels', 'Yellowing from repeated heat history', 'Coloured bottles and barrier layers', 'Acetaldehyde for food contact'],
      ['Hidroliz: eritme sırasında nem intrinsik viskoziteyi düşürür', 'PVC kontaminasyonu eser miktarda bile siyah nokta ve bozunmaya yol açar', 'Tekrarlanan ısıl geçmişten sararma', 'Renkli şişeler ve bariyer katmanları', 'Gıda teması için asetaldehit'],
    ),
    processingTips: bi(
      ['Dry thoroughly with desiccant dryers before every melt step', 'Solid-state polycondensation or chain extenders to restore viscosity', 'Strict PVC and PET-G removal in sorting', 'Food contact requires an approved decontamination process'],
      ['Her eritme adımından önce kurutucu (desikant) kurutucularla iyice kurutun', 'Viskoziteyi geri kazanmak için katı hal polikondensasyonu veya zincir uzatıcılar', 'Ayrıştırmada PVC ve PET-G’nin titizlikle ayrılması', 'Gıda teması onaylı bir dekontaminasyon prosesi gerektirir'],
    ),
    qcFocus: bi(
      ['Intrinsic viscosity (or melt flow)', 'Moisture before processing', 'Colour (yellowness)', 'Contaminant particles (PVC, paper, metal)', 'Thermal behaviour (crystallinity, melting)'],
      ['İntrinsik viskozite (veya eriyik akışı)', 'İşleme öncesi nem', 'Renk (sarılık)', 'Kirletici tanecikler (PVC, kâğıt, metal)', 'Isıl davranış (kristallik, erime)'],
    ),
    relatedTests: ['mfi-mfr', 'dsc', 'color-measurement', 'ftir'],
  },
  {
    slug: 'rabs', polymers: ['abs'], review: d,
    name: { en: 'Recycled ABS (rABS)', tr: 'Geri dönüştürülmüş ABS (rABS)' },
    summary: {
      en: 'ABS is recovered mainly from electrical and electronic waste and from production scrap. It is often mixed with HIPS, PC/ABS and flame-retardant grades, so careful sorting is the key to good properties.',
      tr: 'ABS esas olarak elektrik-elektronik atıklarından ve üretim hurdasından geri kazanılır. Sıklıkla HIPS, PC/ABS ve alev geciktiricili grade’lerle karışık gelir; bu yüzden iyi özelliklerin anahtarı dikkatli ayrıştırmadır.',
    },
    sources: bi(
      ['Housings from electrical and electronic equipment', 'Automotive interior parts', 'Injection moulding scrap'],
      ['Elektrik ve elektronik cihaz muhafazaları', 'Otomotiv iç parçaları', 'Enjeksiyon hurdası'],
    ),
    challenges: bi(
      ['Mixing with HIPS and PC/ABS: incompatibility and lower impact', 'Restricted legacy flame retardants in old electronics must be separated', 'Ageing of the rubber phase: loss of impact', 'Mixed and dark colours'],
      ['HIPS ve PC/ABS ile karışma: uyumsuzluk ve düşük darbe', 'Eski elektroniklerdeki kısıtlı alev geciktiriciler ayrılmalı', 'Kauçuk fazın yaşlanması: darbe kaybı', 'Karışık ve koyu renkler'],
    ),
    processingTips: bi(
      ['Density and spectroscopic sorting to separate ABS, HIPS and flame-retardant grades', 'Dry before processing', 'Add impact modifier or virgin ABS to recover toughness', 'Restabilise against further ageing'],
      ['ABS, HIPS ve alev geciktiricili grade’leri ayırmak için yoğunluk ve spektroskopik ayrıştırma', 'İşlemeden önce kurutun', 'Tokluğu geri kazanmak için darbe modifiyeri veya ilk üretim ABS ekleyin', 'Daha fazla yaşlanmaya karşı yeniden stabilize edin'],
    ),
    qcFocus: bi(
      ['Polymer identity and foreign polymers', 'Impact strength', 'Melt flow', 'Presence of restricted substances', 'Colour'],
      ['Polimer kimliği ve yabancı polimerler', 'Darbe dayanımı', 'Eriyik akışı', 'Kısıtlı maddelerin varlığı', 'Renk'],
    ),
    relatedTests: ['ftir', 'izod', 'charpy', 'mfi-mfr', 'density'],
  },
  {
    slug: 'rpa', polymers: ['pa6', 'pa66'], review: d,
    name: { en: 'Recycled PA (rPA6, rPA66)', tr: 'Geri dönüştürülmüş PA (rPA6, rPA66)' },
    summary: {
      en: 'Polyamide is recycled from production scrap, fishing nets, carpets and automotive parts. Much of the automotive stream is glass-fibre reinforced, and PA6 can also be chemically recycled back to its monomer.',
      tr: 'Poliamid üretim hurdası, balık ağları, halılar ve otomotiv parçalarından geri dönüştürülür. Otomotiv akışının büyük kısmı cam elyaf takviyelidir; PA6 ayrıca kimyasal olarak monomerine geri dönüştürülebilir.',
    },
    sources: bi(
      ['Industrial scrap and off-spec material', 'Fishing nets and textile fibre waste', 'Automotive parts (often glass-fibre reinforced)'],
      ['Endüstriyel hurda ve spesifikasyon dışı malzeme', 'Balık ağları ve tekstil elyaf atıkları', 'Otomotiv parçaları (çoğu zaman cam elyaf takviyeli)'],
    ),
    challenges: bi(
      ['Moisture uptake and hydrolysis during melting', 'Mixing PA6 and PA66 (different melting behaviour)', 'Unknown and varying glass-fibre content', 'Fibre breakage on regrinding lowers stiffness and strength', 'Yellowing from oxidation'],
      ['Nem çekme ve eritme sırasında hidroliz', 'PA6 ve PA66’nın karışması (farklı erime davranışı)', 'Bilinmeyen ve değişken cam elyaf oranı', 'Yeniden öğütmede elyaf kırılması rijitlik ve dayanımı düşürür', 'Oksidasyondan kaynaklı sararma'],
    ),
    processingTips: bi(
      ['Dry carefully with desiccant dryers', 'Measure and adjust glass-fibre content per lot', 'Use heat stabilisers and chain extenders where needed', 'Keep PA6 and PA66 streams separate'],
      ['Kurutucu (desikant) kurutucularla dikkatle kurutun', 'Her partide cam elyaf oranını ölçün ve ayarlayın', 'Gerektiğinde ısı stabilizanları ve zincir uzatıcılar kullanın', 'PA6 ve PA66 akışlarını ayrı tutun'],
    ),
    qcFocus: bi(
      ['Moisture content', 'Glass-fibre content by ash', 'Melting peaks to detect PA6/PA66 mix', 'Viscosity or melt flow', 'Tensile and impact'],
      ['Nem içeriği', 'Kül ile cam elyaf oranı', 'PA6/PA66 karışımını görmek için erime pikleri', 'Viskozite veya eriyik akışı', 'Çekme ve darbe'],
    ),
    relatedTests: ['ash-content', 'dsc', 'mfi-mfr', 'tensile', 'izod'],
  },
];

export const RECYCLING_PROBLEMS: RecyclingProblem[] = [
  {
    slug: 'contamination', review: d,
    name: { en: 'Contamination', tr: 'Kontaminasyon (kirlilik)' },
    symptoms: bi(
      ['Black specks, gels or unmelted particles', 'Rising pressure before the screen changer', 'Holes in film, surface defects in parts'],
      ['Siyah noktalar, jeller veya erimemiş tanecikler', 'Elek değiştiriciden önce artan basınç', 'Filmde delikler, parçalarda yüzey hataları'],
    ),
    causes: bi(
      ['Paper, wood, metal, glass or sand left after sorting and washing', 'Higher-melting polymers in the stream', 'Degraded material from dead spots in the extruder'],
      ['Ayrıştırma ve yıkamadan sonra kalan kâğıt, tahta, metal, cam veya kum', 'Akışta daha yüksek erime noktalı polimerler', 'Ekstrüderdeki ölü bölgelerden gelen bozunmuş malzeme'],
    ),
    actions: bi(
      ['Improve sorting and washing upstream', 'Use finer or continuous melt filtration', 'Clean the extruder and remove dead spots', 'Identify foreign particles before guessing the source'],
      ['Önceki adımlarda ayrıştırma ve yıkamayı iyileştirin', 'Daha ince veya sürekli eriyik filtrasyonu kullanın', 'Ekstrüderi temizleyin ve ölü bölgeleri giderin', 'Kaynağı tahmin etmeden önce yabancı tanecikleri tanımlayın'],
    ),
    relatedTests: ['ftir', 'sem', 'ash-content'],
  },
  {
    slug: 'incompatibility', review: d,
    name: { en: 'Polymer incompatibility', tr: 'Polimer uyumsuzluğu' },
    symptoms: bi(
      ['Brittle parts with low elongation', 'Delamination or flaking at the surface', 'Pearl-like streaks or a layered fracture surface'],
      ['Düşük uzamalı gevrek parçalar', 'Yüzeyde katmanlaşma veya pul pul kalkma', 'Sedef gibi çizgiler veya katmanlı kırılma yüzeyi'],
    ),
    causes: bi(
      ['Mixed polymers that do not blend (for example PE in PP, PS in ABS, PET in PE)', 'Multilayer packaging', 'Mislabelled or mis-sorted parts'],
      ['Birbirine karışmayan polimerler (örneğin PP içinde PE, ABS içinde PS, PE içinde PET)', 'Çok katmanlı ambalaj', 'Yanlış etiketlenmiş veya yanlış ayrıştırılmış parçalar'],
    ),
    actions: bi(
      ['Identify the foreign polymer first', 'Improve sorting (density, near-infrared)', 'Add a suitable compatibilizer', 'Limit the recycled share in critical parts'],
      ['Önce yabancı polimeri tanımlayın', 'Ayrıştırmayı iyileştirin (yoğunluk, yakın kızılötesi)', 'Uygun bir uyumlaştırıcı ekleyin', 'Kritik parçalarda geri dönüşüm oranını sınırlayın'],
    ),
    relatedTests: ['dsc', 'ftir', 'sem', 'izod'],
  },
  {
    slug: 'degradation', review: d,
    name: { en: 'Degradation', tr: 'Bozunma (degradasyon)' },
    symptoms: bi(
      ['Yellowing or darkening', 'Brittleness, lower impact and elongation', 'Melt flow rises (chain scission) or drops (crosslinking)', 'Burnt odour, smoke at the die'],
      ['Sararma veya koyulaşma', 'Gevreklik, daha düşük darbe ve uzama', 'Eriyik akışı artar (zincir kopması) veya düşer (çapraz bağlanma)', 'Yanık kokusu, kalıp ağzında duman'],
    ),
    causes: bi(
      ['Accumulated heat history from earlier lives', 'Stabilisers used up', 'High melt temperature, long residence time or high shear', 'Moisture in hygroscopic polymers (hydrolysis)', 'Earlier UV exposure in outdoor products'],
      ['Önceki kullanımlardan biriken ısıl geçmiş', 'Tükenmiş stabilizanlar', 'Yüksek eriyik sıcaklığı, uzun kalış süresi veya yüksek kayma', 'Higroskopik polimerlerde nem (hidroliz)', 'Dış mekân ürünlerinde önceki UV maruziyeti'],
    ),
    actions: bi(
      ['Add antioxidants and, for outdoor use, UV stabilisers', 'Lower melt temperature and residence time', 'Dry hygroscopic polymers properly', 'Use chain extenders for PET and PA where suitable'],
      ['Antioksidan ve dış mekân için UV stabilizanı ekleyin', 'Eriyik sıcaklığını ve kalış süresini düşürün', 'Higroskopik polimerleri düzgün kurutun', 'Uygun olduğunda PET ve PA için zincir uzatıcı kullanın'],
    ),
    relatedTests: ['mfi-mfr', 'dsc', 'tga', 'color-measurement', 'ftir'],
  },
  {
    slug: 'mfi-variation', review: d,
    name: { en: 'MFI variation', tr: 'MFI dalgalanması' },
    symptoms: bi(
      ['Short shots in one lot, flash in the next', 'Changing output and thickness in extrusion', 'Customer must keep adjusting the process'],
      ['Bir partide eksik baskı, sonrakinde çapak', 'Ekstrüzyonda değişen kapasite ve kalınlık', 'Müşteri prosesi sürekli ayarlamak zorunda kalır'],
    ),
    causes: bi(
      ['Mixed source grades with very different flow (for example injection and blow-moulding grades)', 'Variable degradation between batches', 'Varying filler or moisture content'],
      ['Akışı çok farklı kaynak grade’lerin karışması (örneğin enjeksiyon ve şişirme grade’leri)', 'Partiler arasında değişken bozunma', 'Değişken dolgu veya nem içeriği'],
    ),
    actions: bi(
      ['Sort input by application or grade family', 'Homogenise in silos before testing', 'Test every lot and adjust with virgin or flow modifiers', 'Agree an MFI window with the customer'],
      ['Girdiyi uygulamaya veya grade ailesine göre ayırın', 'Test etmeden önce silolarda homojenize edin', 'Her partiyi test edin ve ilk üretim malzeme veya akış düzenleyicilerle ayarlayın', 'Müşteriyle bir MFI aralığı üzerinde anlaşın'],
    ),
    relatedTests: ['mfi-mfr', 'rheology', 'ash-content'],
  },
  {
    slug: 'moisture-bubbles', review: d,
    name: { en: 'Moisture, bubbles and voids', tr: 'Nem, kabarcık ve boşluklar' },
    symptoms: bi(
      ['Silver streaks (splay) on parts', 'Bubbles or foamy strands at the die', 'Voids inside thick sections'],
      ['Parçalarda gümüş çizgiler', 'Kalıp ağzında kabarcıklı veya köpüklü şeritler', 'Kalın kesitlerde iç boşluklar'],
    ),
    causes: bi(
      ['Insufficient drying after washing', 'Hygroscopic polymers or fillers that took up moisture', 'Volatiles from residues, inks or degraded additives'],
      ['Yıkamadan sonra yetersiz kurutma', 'Nem çekmiş higroskopik polimerler veya dolgular', 'Kalıntı, mürekkep veya bozunmuş katkılardan gelen uçucular'],
    ),
    actions: bi(
      ['Dry to the level the polymer needs and measure moisture', 'Use vacuum degassing on the extruder', 'Store pellets sealed'],
      ['Polimerin gerektirdiği seviyeye kadar kurutun ve nemi ölçün', 'Ekstrüderde vakumlu gaz alma kullanın', 'Granülleri kapalı ambalajda saklayın'],
    ),
    relatedTests: ['tga', 'density'],
  },
  {
    slug: 'odour', review: d,
    name: { en: 'Odour and volatiles', tr: 'Koku ve uçucular' },
    symptoms: bi(
      ['Noticeable smell from pellets or parts', 'Fogging or complaints in closed spaces such as car interiors'],
      ['Granül veya parçalardan belirgin koku', 'Araç içi gibi kapalı alanlarda buğulanma veya şikâyetler'],
    ),
    causes: bi(
      ['Absorbed contents (detergents, food, oils)', 'Printing inks and adhesives', 'Degradation products from overheating'],
      ['Emilmiş içerikler (deterjan, gıda, yağ)', 'Baskı mürekkepleri ve yapıştırıcılar', 'Aşırı ısınmadan gelen bozunma ürünleri'],
    ),
    actions: bi(
      ['Hot washing and intensive vacuum degassing', 'Post-treatment of pellets with hot air (deodorisation)', 'Odour absorbers as a last step, not as a substitute for cleaning'],
      ['Sıcak yıkama ve yoğun vakumlu gaz alma', 'Granüllerin sıcak hava ile son işlemi (koku giderme)', 'Koku tutucular son adım olarak, temizliğin yerine değil'],
    ),
    relatedTests: ['tga', 'ftir'],
  },
];

export const RECYCLING_QC: RecyclingQcCheck[] = [
  { slug: 'qc-mfi', review: d, testMethod: 'mfi-mfr', name: { en: 'Melt flow (MFI/MFR)', tr: 'Eriyik akışı (MFI/MFR)' }, why: { en: 'The quickest check of lot-to-lot consistency and of degradation.', tr: 'Partiler arası tutarlılığın ve bozunmanın en hızlı kontrolü.' } },
  { slug: 'qc-moisture', review: d, name: { en: 'Moisture content', tr: 'Nem içeriği' }, why: { en: 'Critical for PET, PA, PC and PBT; also catches wet pellets from water pelletising.', tr: 'PET, PA, PC ve PBT için kritik; su ile granülasyondan gelen ıslak granülleri de yakalar.' } },
  { slug: 'qc-identity', review: d, testMethod: 'ftir', name: { en: 'Polymer identity and foreign polymers', tr: 'Polimer kimliği ve yabancı polimerler' }, why: { en: 'Confirms the main polymer and finds contaminants and particles.', tr: 'Ana polimeri doğrular, kirletici ve tanecikleri bulur.' } },
  { slug: 'qc-thermal', review: d, testMethod: 'dsc', name: { en: 'Melting behaviour', tr: 'Erime davranışı' }, why: { en: 'Extra melting peaks reveal mixed polymers such as PE in PP or PA6 in PA66.', tr: 'Fazladan erime pikleri PP içinde PE veya PA66 içinde PA6 gibi karışımları gösterir.' } },
  { slug: 'qc-filler', review: d, testMethod: 'ash-content', name: { en: 'Filler and glass content', tr: 'Dolgu ve cam elyaf oranı' }, why: { en: 'Recycled streams carry unknown fillers that change stiffness and density.', tr: 'Geri dönüşüm akışları rijitlik ve yoğunluğu değiştiren bilinmeyen dolgular taşır.' } },
  { slug: 'qc-density', review: d, testMethod: 'density', name: { en: 'Density', tr: 'Yoğunluk' }, why: { en: 'Simple check for fillers and foreign polymers.', tr: 'Dolgu ve yabancı polimerler için basit bir kontrol.' } },
  { slug: 'qc-impact', review: d, testMethod: 'izod', name: { en: 'Impact strength', tr: 'Darbe dayanımı' }, why: { en: 'Most sensitive mechanical property to incompatibility and degradation.', tr: 'Uyumsuzluk ve bozunmaya en hassas mekanik özellik.' } },
  { slug: 'qc-tensile', review: d, testMethod: 'tensile', name: { en: 'Tensile strength and elongation', tr: 'Çekme dayanımı ve uzama' }, why: { en: 'Elongation drops quickly when the material is contaminated or degraded.', tr: 'Malzeme kirlenmiş veya bozunmuşsa uzama hızla düşer.' } },
  { slug: 'qc-colour', review: d, testMethod: 'color-measurement', name: { en: 'Colour', tr: 'Renk' }, why: { en: 'Tracks yellowing and lot-to-lot colour drift.', tr: 'Sararmayı ve partiler arası renk kaymasını izler.' } },
  { slug: 'qc-visual', review: d, name: { en: 'Visual and odour check', tr: 'Görsel ve koku kontrolü' }, why: { en: 'Specks, gels and smell are what customers notice first.', tr: 'Noktalar, jeller ve koku müşterinin ilk fark ettiği şeylerdir.' } },
];
