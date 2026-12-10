import type { DryingNeed, PolymerProcessing } from './polymer-processing';

type Prone = [defect: string, en: string, tr: string];
const p = (slug: string, drying: DryingNeed, dry: [string, string], tips: [string, string][], prone: Prone[]): PolymerProcessing => ({
  slug,
  review: 'draft',
  drying,
  dryingNote: { en: dry[0], tr: dry[1] },
  tips: { en: tips.map((t) => t[0]), tr: tips.map((t) => t[1]) },
  prone: prone.map(([defect, en, tr]) => ({ defect, why: { en, tr } })),
});

const SPLAY: Prone = ['splay', 'Moisture left in the pellets.', 'Granülde kalan nem.'];
const POLYAMIDE_DRY: [string, string] = [
  'Like every polyamide it takes up water from the air. Run it dry from a sealed bag or dry it first; damp material foams, streaks and loses toughness.',
  'Her poliamid gibi havadan su alır. Kapalı torbadan kuru işle ya da önce kurut; nemli malzeme köpürür, gümüş çizgi yapar ve tokluğunu kaybeder.',
];
const POLYESTER_DRY: [string, string] = [
  'A polyester: wet melt hydrolyses and loses molecular weight, so it must be dried before processing, ideally in a dry-air dryer.',
  'Bir polyesterdir: ıslak eriyik hidrolize olur ve molekül ağırlığı düşer; bu yüzden işlemeden önce, tercihen kuru havalı kurutucuda mutlaka kurutulmalıdır.',
];

export const POLYMER_PROCESSING_MORE: PolymerProcessing[] = [
  p('pa12', 'recommended', [
    'PA12 takes up much less water than PA6 or PA66, but drying is still advised, especially for tubing and thin films where bubbles show at once.',
    'PA12, PA6 ya da PA66’dan çok daha az su alır, yine de kurutma önerilir; özellikle kabarcıkların hemen göründüğü hortum ve ince filmlerde.',
  ], [
    ['Low water uptake keeps its dimensions and stiffness steady across humid and dry seasons, which is why it is used for fuel and air-brake lines.', 'Düşük su alımı boyutlarını ve rijitliğini nemli ve kuru mevsimlerde sabit tutar; yakıt ve havalı fren hatlarında bu yüzden kullanılır.'],
    ['Plasticised grades for tubing are soft and flexible; the plasticiser can migrate out over time in hot fluids.', 'Hortum için plastifiyanlı tipler yumuşak ve esnektir; plastifiyan sıcak akışkanlarda zamanla dışarı göç edebilir.'],
    ['It is a common powder for laser sintering, so many printed prototypes are already PA12.', 'Lazer sinterlemede yaygın bir tozdur; bu yüzden basılan birçok prototip zaten PA12’dir.'],
  ], [SPLAY, ['bubbles-extrusion', 'Damp material in tube and film extrusion.', 'Hortum ve film ekstrüzyonunda nemli malzeme.']]),
  p('pa11', 'recommended', [
    'Like PA12 it takes up little water, but it is still dried before processing to avoid bubbles and streaks.',
    'PA12 gibi az su alır, ama kabarcık ve çizgi olmaması için işlemeden önce yine de kurutulur.',
  ], [
    ['It is made from castor oil, so it is often chosen when a bio-based engineering polymer is wanted.', 'Hint yağından üretilir; biyo bazlı bir mühendislik polimeri istendiğinde sık seçilir.'],
    ['Processing is close to PA12: tubing, cable sheathing, powder coating and sports goods.', 'İşlenmesi PA12’ye yakındır: hortum, kablo kılıfı, toz boya ve spor ürünleri.'],
  ], [SPLAY]),
  p('pa46', 'must', POLYAMIDE_DRY, [
    ['It melts and crystallises at higher temperatures than PA66, so it needs a hotter barrel and mould and stays stiff closer to its melting point.', 'PA66’dan daha yüksek sıcaklıklarda erir ve kristallenir; daha sıcak kovan ve kalıp ister, erime noktasına yakın sıcaklıklarda da rijit kalır.'],
    ['It crystallises fast, which suits thin walls and short cycles in engine-bay and electrical parts.', 'Hızlı kristallenir; motor bölmesi ve elektrik parçalarında ince cidar ve kısa çevrimlere uygundur.'],
  ], [SPLAY, ['flash', 'Very low melt viscosity in thin gaps.', 'İnce aralıklarda çok düşük eriyik viskozitesi.']]),
  p('pa610', 'recommended', [
    'It takes up less water than PA6 or PA66 but is still dried before moulding or extrusion.',
    'PA6 ya da PA66’dan daha az su alır ama kalıplama veya ekstrüzyondan önce yine de kurutulur.',
  ], [
    ['Its lower water uptake gives steadier dimensions than PA6 and PA66; common in brush bristles, monofilament and tubing.', 'Daha düşük su alımı PA6 ve PA66’dan daha kararlı boyut sağlar; fırça kılı, monofilament ve hortumda yaygındır.'],
  ], [SPLAY]),
  p('ppa', 'must', POLYAMIDE_DRY, [
    ['Polyphthalamides need a hot mould to crystallise fully; a cold mould leaves a weaker, less heat-resistant skin and parts that keep shrinking later.', 'Poliftalamidler tam kristallenmek için sıcak kalıp ister; soğuk kalıp daha zayıf, ısıya daha az dayanıklı bir dış kabuk ve sonradan çekmeye devam eden parçalar bırakır.'],
    ['Most grades are glass filled: watch fibre orientation and gate position for flat parts.', 'Çoğu tip cam elyaflıdır: düz parça için elyaf yönlenmesine ve giriş konumuna dikkat et.'],
  ], [SPLAY, ['warpage', 'Glass-fibre orientation and post-crystallisation.', 'Cam elyaf yönlenmesi ve sonradan kristallenme.']]),
  p('peek', 'must', [
    'PEEK takes up only a little water, but it is always dried before processing because moisture causes bubbles and surface marks at its high melt temperature.',
    'PEEK çok az su alır, ama yüksek eriyik sıcaklığında nem kabarcık ve yüzey izleri yaptığı için işlemeden önce her zaman kurutulur.',
  ], [
    ['It needs a high-temperature barrel, heated mould and tools that stand the heat; a standard machine set-up is not enough.', 'Yüksek sıcaklık kovanı, ısıtılmış kalıp ve sıcağa dayanan takımlar ister; standart makine kurulumu yetmez.'],
    ['A hot mould gives the full crystallinity and its chemical and heat resistance; a cold mould gives a darker, amorphous skin with lower properties.', 'Sıcak kalıp tam kristalliği, dolayısıyla kimyasal ve ısıl dayanımını verir; soğuk kalıp daha koyu, amorf ve özellikleri düşük bir dış kabuk verir.'],
    ['Purge carefully before and after: other polymers degrade at PEEK temperatures and leave black specks.', 'Öncesinde ve sonrasında dikkatle temizle: diğer polimerler PEEK sıcaklıklarında bozunur ve siyah nokta bırakır.'],
  ], [
    ['black-specks-molding', 'Degraded residue from earlier materials or long residence.', 'Önceki malzemelerden ya da uzun beklemeden kalan bozunmuş artık.'],
    ['warpage', 'Uneven crystallinity between a hot and a cold area of the mould.', 'Kalıbın sıcak ve soğuk bölgeleri arasında eşit olmayan kristallik.'],
  ]),
  p('pekk', 'must', [
    'Like PEEK it is dried before processing to avoid bubbles at its high melt temperature.',
    'PEEK gibi, yüksek eriyik sıcaklığında kabarcık olmaması için işlemeden önce kurutulur.',
  ], [
    ['It crystallises more slowly than PEEK, which makes it easier to print and to weld but asks for a controlled hot mould or an annealing step.', 'PEEK’ten daha yavaş kristallenir; bu basmayı ve kaynatmayı kolaylaştırır ama kontrollü sıcak kalıp ya da tavlama adımı ister.'],
  ], [['warpage', 'Uneven crystallisation in thick printed or moulded parts.', 'Kalın basılmış ya da kalıplanmış parçalarda eşit olmayan kristallenme.']]),
  p('pps', 'recommended', [
    'PPS takes up very little water; drying is still advised because it also drives off volatiles that would otherwise cause gas marks.',
    'PPS çok az su alır; yine de kurutma önerilir, çünkü aksi hâlde gaz izine yol açacak uçucuları da uzaklaştırır.',
  ], [
    ['Its melt is very fluid: it fills thin walls easily but also creeps into the smallest gaps, so tight mould shut-offs matter.', 'Eriyiği çok akışkandır: ince cidarları kolay doldurur ama en küçük aralıklara da sızar; bu yüzden kalıp kapanma yüzeylerinin sıkı olması önemlidir.'],
    ['A hot mould gives full crystallinity and a good surface; a cold mould gives a dull, weaker part that may shrink later in service.', 'Sıcak kalıp tam kristallik ve iyi yüzey verir; soğuk kalıp mat, daha zayıf ve kullanımda sonradan çekebilecek bir parça verir.'],
    ['It gives off corrosive gases when overheated: vent the mould well and use corrosion-resistant steel.', 'Aşırı ısınınca korozif gaz salar: kalıbı iyi havalandır ve korozyona dayanıklı çelik kullan.'],
  ], [
    ['flash', 'Very low melt viscosity.', 'Çok düşük eriyik viskozitesi.'],
    ['burn-marks', 'Trapped gas at the end of fill.', 'Dolum sonunda hapsolan gaz.'],
  ]),
  p('psu', 'must', [
    'Polysulfone takes up water and must be dried; damp material gives silver streaks and bubbles in otherwise clear parts.',
    'Polisülfon su alır ve mutlaka kurutulmalıdır; nemli malzeme şeffaf parçalarda gümüş çizgi ve kabarcık yapar.',
  ], [
    ['Amorphous and stiff in the melt: it needs high melt temperature, high injection pressure and a hot mould.', 'Amorftur ve eriyik hâlinde serttir: yüksek eriyik sıcaklığı, yüksek enjeksiyon basıncı ve sıcak kalıp ister.'],
    ['Moulded-in stress makes it sensitive to chemicals; generous radii and annealing help.', 'Kalıpta kalan gerilim onu kimyasallara duyarlı yapar; geniş radyuslar ve tavlama yardımcı olur.'],
  ], [SPLAY, ['brittle-parts', 'Residual stress, then contact with solvents or cleaners.', 'Kalıntı gerilim, ardından çözücü veya temizleyicilerle temas.']]),
  p('ppsu', 'must', [
    'Like polysulfone it must be dried before processing; moisture shows as streaks and bubbles.',
    'Polisülfon gibi işlemeden önce mutlaka kurutulmalıdır; nem çizgi ve kabarcık olarak görünür.',
  ], [
    ['It is chosen for parts that are steam sterilised again and again, such as medical trays and instrument handles.', 'Tekrar tekrar buharla sterilize edilen parçalar için seçilir; tıbbi tepsiler ve alet sapları gibi.'],
    ['High melt viscosity: use generous gates and runners, a hot mould and high injection pressure.', 'Yüksek eriyik viskozitesi: geniş giriş ve yolluklar, sıcak kalıp ve yüksek enjeksiyon basıncı kullan.'],
  ], [SPLAY, ['weld-lines', 'Stiff melt fronts that fuse poorly.', 'İyi kaynaşmayan sert eriyik cepheleri.']]),
  p('pei', 'must', [
    'PEI takes up water and must be dried before moulding; damp material gives splay and bubbles.',
    'PEI su alır ve kalıplamadan önce mutlaka kurutulmalıdır; nemli malzeme gümüş çizgi ve kabarcık yapar.',
  ], [
    ['Amorphous with high heat resistance: it needs a hot barrel, a hot mould and high injection pressure.', 'Isıya dayanımı yüksek, amorf bir malzemedir: sıcak kovan, sıcak kalıp ve yüksek enjeksiyon basıncı ister.'],
    ['Inherently flame retardant and low smoke, which is why it appears in aircraft interiors.', 'Doğal olarak alev geciktirici ve az dumanlıdır; bu yüzden uçak iç donanımlarında görülür.'],
  ], [SPLAY, ['weld-lines', 'Stiff melt fronts meeting behind holes.', 'Deliklerin arkasında buluşan sert eriyik cepheleri.']]),
  p('pvdf', 'usually-not', [
    'PVDF takes up almost no water and is normally run without drying.',
    'PVDF neredeyse hiç su almaz ve normalde kurutulmadan işlenir.',
  ], [
    ['Overheating releases corrosive gas: keep residence time short and use corrosion-resistant barrel and mould steel.', 'Aşırı ısınma korozif gaz açığa çıkarır: bekleme süresini kısa tut ve korozyona dayanıklı kovan ve kalıp çeliği kullan.'],
    ['Never let it sit in a hot barrel during breaks; purge or lower the temperature.', 'Molalarda sıcak kovanda bekletme; temizle ya da sıcaklığı düşür.'],
  ], [
    ['black-specks-molding', 'Degradation from overheating or long residence.', 'Aşırı ısınma ya da uzun beklemeden bozunma.'],
    ['bubbles-extrusion', 'Gas from degradation in pipe and sheet.', 'Boru ve levhada bozunmadan gelen gaz.'],
  ]),
  p('pfa', 'usually-not', [
    'Fluoropolymers like PFA take up practically no water, so drying is not needed.',
    'PFA gibi floropolimerler pratikte hiç su almaz; kurutma gerekmez.',
  ], [
    ['Unlike PTFE it melts and can be injection moulded or extruded, but the melt is very stiff and corrosive.', 'PTFE’den farklı olarak erir, enjeksiyonla kalıplanabilir veya ekstrüde edilebilir; ama eriyiği çok serttir ve korozyon yapar.'],
    ['Use corrosion-resistant alloys in the barrel, screw and die.', 'Kovan, vida ve kalıpta korozyona dayanıklı alaşımlar kullan.'],
  ], [['melt-fracture', 'Very stiff melt at high output.', 'Yüksek debide çok sert eriyik.']]),
  p('tpu', 'must', [
    'TPU takes up water quickly and must be dried, and kept dry in the hopper. Damp TPU foams, streaks and runs too thin.',
    'TPU suyu hızla alır; mutlaka kurutulmalı ve hunide de kuru tutulmalıdır. Nemli TPU köpürür, çizgi yapar ve fazla akışkan olur.',
  ], [
    ['Soft grades stick to the mould and to each other: use draft, a textured surface and enough cooling before ejection.', 'Yumuşak tipler kalıba ve birbirine yapışır: kalıp açısı, dokulu yüzey ve kalıptan çıkmadan önce yeterli soğuma kullan.'],
    ['Shear and overheating break it down quickly; keep the screw speed moderate.', 'Kesme ve aşırı ısınma onu hızla bozar; vida hızını ılımlı tut.'],
  ], [
    SPLAY,
    ['bubbles-extrusion', 'Moisture in tube, film and profile.', 'Hortum, film ve profilde nem.'],
    ['flash', 'Damp material becomes very fluid.', 'Nemli malzeme çok akışkanlaşır.'],
  ]),
  p('tpe', 'usually-not', [
    'Styrenic TPEs take up little water and usually run undried; grades with fillers or hygroscopic components may need a short drying.',
    'Stirenik TPE’ler az su alır ve genellikle kurutulmadan işlenir; dolgulu ya da nem çeken bileşenli tipler kısa kurutma isteyebilir.',
  ], [
    ['For overmoulding, the TPE grade must be matched to the hard substrate (PP, ABS, PC, PA) to bond.', 'Üst kalıplamada TPE tipi, yapışması için sert alt parçaya (PP, ABS, PC, PA) uygun seçilmelidir.'],
    ['Soft parts tear on ejection if they are pulled out too early; give them draft and air-assisted ejection.', 'Yumuşak parçalar erken çekilirse çıkarırken yırtılır; kalıp açısı ve hava destekli itme ver.'],
  ], [['flash', 'Soft, fluid melt in thin gaps.', 'İnce aralıklarda yumuşak, akışkan eriyik.']]),
  p('tpv', 'recommended', [
    'TPV contains some ingredients that pick up water; a short drying is usually advised for good surfaces.',
    'TPV’de nem çeken bazı bileşenler vardır; iyi yüzey için genellikle kısa bir kurutma önerilir.',
  ], [
    ['It behaves like vulcanised rubber in use but processes like a thermoplastic, so scrap can be reground.', 'Kullanımda vulkanize kauçuk gibi davranır ama termoplastik gibi işlenir; bu yüzden hurda kırılıp geri kullanılabilir.'],
    ['Common in seals and profiles extruded next to rigid PP.', 'Sert PP yanında ekstrüde edilen conta ve profillerde yaygındır.'],
  ], [['splay', 'Moisture picked up from the air.', 'Havadan alınan nem.']]),
  p('san', 'recommended', [
    'SAN takes up some water; drying gives clear parts without streaks.',
    'SAN bir miktar su alır; kurutma çizgisiz şeffaf parça verir.',
  ], [
    ['Clear, stiff and more chemical resistant than PS, but brittle: avoid sharp corners and notches.', 'Şeffaf, rijit ve PS’ten daha kimyasal dayanımlıdır, ama kırılgandır: keskin köşe ve çentiklerden kaçın.'],
  ], [SPLAY, ['brittle-parts', 'Notches and moulded-in stress.', 'Çentikler ve kalıpta kalan gerilim.']]),
  p('asa', 'recommended', [
    'ASA takes up some water; drying avoids splay on the visible, often glossy surfaces it is used for.',
    'ASA bir miktar su alır; kurutma, sıklıkla parlak ve görünür olan yüzeylerinde gümüş çizgiyi önler.',
  ], [
    ['Processes much like ABS but keeps its colour and gloss outdoors, so it is used for exterior trim and garden products.', 'ABS’ye çok benzer işlenir ama dış ortamda rengini ve parlaklığını korur; dış trim ve bahçe ürünlerinde kullanılır.'],
    ['Often coextruded as a thin weather-resistant cap layer over ABS or PVC.', 'Sıklıkla ABS ya da PVC üzerine ince, hava koşullarına dayanıklı bir kapak katmanı olarak birlikte ekstrüde edilir.'],
  ], [SPLAY]),
  p('hips', 'usually-not', [
    'HIPS takes up little water and usually runs undried; damp regrind or storage in a humid place can still cause splay.',
    'HIPS az su alır ve genellikle kurutulmadan işlenir; nemli kırma ya da nemli yerde depolama yine de gümüş çizgi yapabilir.',
  ], [
    ['Easy to mould and thermoform; the rubber phase makes it tougher but opaque.', 'Kalıplaması ve ısıl şekillendirmesi kolaydır; kauçuk faz onu daha tok ama opak yapar.'],
    ['Sensitive to fats and oils (environmental stress cracking), which matters for food packaging.', 'Yağlara karşı hassastır (çevresel gerilme çatlaması); bu gıda ambalajında önemlidir.'],
  ], [['sink-marks', 'Thick sections in housings.', 'Gövdelerdeki kalın bölgeler.']]),
  p('pla', 'must', [
    'PLA hydrolyses in the melt when wet, losing molecular weight and strength. It must be dried and kept dry; this applies to printer filament too.',
    'PLA ıslakken eriyikte hidrolize olur, molekül ağırlığını ve dayanımını kaybeder. Mutlaka kurutulmalı ve kuru tutulmalıdır; bu yazıcı filamanı için de geçerlidir.',
  ], [
    ['Amorphous grades soften at a low temperature; a cold mould is used for them, while crystallising grades need a hot mould and a longer cycle for better heat resistance.', 'Amorf tipler düşük sıcaklıkta yumuşar; bunlar için soğuk kalıp kullanılır. Kristallenen tipler daha iyi ısı dayanımı için sıcak kalıp ve daha uzun çevrim ister.'],
    ['Keep residence time short; long stays in a hot barrel degrade it.', 'Bekleme süresini kısa tut; sıcak kovanda uzun kalmak onu bozar.'],
  ], [SPLAY, ['brittle-parts', 'Molecular weight lost through hydrolysis.', 'Hidrolizle kaybedilen molekül ağırlığı.']]),
  p('petg', 'must', POLYESTER_DRY, [
    ['Amorphous and clear; it does not crystallise like PET, so thick clear parts and sheets are possible.', 'Amorf ve şeffaftır; PET gibi kristallenmez, bu yüzden kalın şeffaf parça ve levha mümkündür.'],
    ['It sticks to hot steel: keep the mould cool and polish it for a clean release.', 'Sıcak çeliğe yapışır: kalıbı soğuk tut ve temiz ayrılma için parlat.'],
  ], [SPLAY]),
  p('pctg', 'must', POLYESTER_DRY, [
    ['Similar to PETG but tougher; used for clear housings, bottles and medical parts.', 'PETG’ye benzer ama daha toktur; şeffaf gövde, şişe ve tıbbi parçalarda kullanılır.'],
  ], [SPLAY]),
  p('pc-abs', 'must', [
    'The PC phase takes up water and hydrolyses, so PC/ABS must be dried before moulding.',
    'PC fazı su alır ve hidrolize olur; bu yüzden PC/ABS kalıplamadan önce mutlaka kurutulmalıdır.',
  ], [
    ['Easier to mould than PC with better low-temperature toughness than ABS; a common choice for housings and car interiors.', 'PC’den daha kolay kalıplanır, düşük sıcaklıkta ABS’den daha toktur; gövdeler ve araç iç parçaları için yaygın bir seçimdir.'],
    ['Overheating the ABS phase yellows the part and leaves streaks.', 'ABS fazının aşırı ısınması parçayı sarartır ve çizgi bırakır.'],
  ], [SPLAY, ['jetting-flow-marks', 'Visible flow patterns on glossy housings.', 'Parlak gövdelerde görünen akış desenleri.']]),
  p('pc-pbt', 'must', [
    'Both phases are polyesters or carbonates that hydrolyse when wet, so the blend must be dried.',
    'İki faz da ıslakken hidrolize olan polyester ya da karbonattır; bu yüzden harman mutlaka kurutulmalıdır.',
  ], [
    ['Chosen for painted exterior car parts that need both impact strength and fuel resistance.', 'Hem darbe dayanımı hem yakıt dayanımı gereken boyalı dış araç parçaları için seçilir.'],
  ], [SPLAY, ['warpage', 'The semi-crystalline PBT phase shrinks more than the PC phase.', 'Yarı kristalin PBT fazı PC fazından daha çok çeker.']]),
  p('lcp', 'must', [
    'LCP takes up very little water, but drying is still advised to avoid blisters at its high melt temperature.',
    'LCP çok az su alır, ama yüksek eriyik sıcaklığında kabarma olmaması için kurutma yine de önerilir.',
  ], [
    ['The melt is extremely fluid and fills very thin walls, which is why it is used in fine-pitch connectors.', 'Eriyiği son derece akışkandır ve çok ince cidarları doldurur; bu yüzden sık aralıklı konnektörlerde kullanılır.'],
    ['Molecules line up strongly with the flow: properties differ along and across flow, and weld lines are weak.', 'Moleküller akış yönünde güçlü biçimde dizilir: özellikler akış yönünde ve dik yönde farklıdır, birleşme izleri zayıftır.'],
  ], [
    ['weld-lines', 'Strong flow orientation means fronts barely fuse.', 'Güçlü akış yönlenmesi, cephelerin zor kaynaşması demektir.'],
    ['flash', 'Very low melt viscosity.', 'Çok düşük eriyik viskozitesi.'],
  ]),
  p('eva', 'usually-not', [
    'EVA takes up little water and is usually run undried.',
    'EVA az su alır ve genellikle kurutulmadan işlenir.',
  ], [
    ['It processes at low temperatures; overheating releases acetic acid, which smells and corrodes steel.', 'Düşük sıcaklıklarda işlenir; aşırı ısınma asetik asit açığa çıkarır, bu koku yapar ve çeliği aşındırır.'],
    ['Soft and tacky: cool well before ejection and use anti-block additives for film.', 'Yumuşak ve yapışkandır: çıkarmadan önce iyi soğut ve filmde blok önleyici katkı kullan.'],
  ], [['gels', 'Crosslinked particles from overheating show up in film.', 'Aşırı ısınmadan gelen çapraz bağlı tanecikler filmde görünür.']]),
  p('cpvc', 'usually-not', [
    'CPVC takes up little water and usually needs no drying, but it must be kept away from heat until it is processed.',
    'CPVC az su alır ve genellikle kurutma gerektirmez, ama işlenene kadar ısıdan uzak tutulmalıdır.',
  ], [
    ['Like PVC, but with a narrower processing window: too much heat or shear quickly turns it brown and releases corrosive gas.', 'PVC gibidir ama işleme aralığı daha dardır: fazla ısı veya kesme onu hızla kahverengileştirir ve korozif gaz açığa çıkarır.'],
    ['Used for hot-water and industrial pipe; use chrome-plated or corrosion-resistant tooling.', 'Sıcak su ve endüstriyel boruda kullanılır; krom kaplı ya da korozyona dayanıklı takım kullan.'],
  ], [['burn-marks', 'Thermal degradation from heat or shear.', 'Isı veya kesmeden termal bozunma.'], ['die-lines', 'Degraded material building up in the die.', 'Kalıpta biriken bozunmuş malzeme.']]),
];
