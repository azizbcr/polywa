import type { Bi, ReviewState } from './types';
import { MARKET_SCENES } from './market-scenes';
import { PROCESS_DEEP_DIVES } from './process-deep';
import { POLYMER_PROCESSING_MORE } from './polymer-processing-2';

/** How much a polymer needs drying before melt processing (qualitative; the grade's datasheet has the numbers). */
export type DryingNeed = 'must' | 'recommended' | 'usually-not';

/** Shop-floor processing notes for one polymer: drying, what to keep in mind, which defects it is prone to. */
export interface PolymerProcessing {
  slug: string;
  review: ReviewState;
  drying: DryingNeed;
  dryingNote: Bi<string>;
  tips: Bi<string[]>;
  /** Defect guides (PROCESS_DEFECTS slugs) this polymer is often linked with, and why. */
  prone: { defect: string; why: Bi<string> }[];
}

const d = 'draft' as const;
const tips = (en: string[], tr: string[]): Bi<string[]> => ({ en, tr });

const PE_LIKE = (slug: string, extraEn: string, extraTr: string): PolymerProcessing => ({
  slug,
  review: ['hdpe', 'ldpe', 'lldpe'].includes(slug) ? 'reviewed' : d, // approved by aziz: hdpe 2026-12-11, ldpe and lldpe 2026-12-22
  drying: 'usually-not',
  dryingNote: {
    en: 'Polyethylene takes up almost no water, so it is normally run without drying. Damp regrind, wet fillers or condensation on cold pellets brought into a warm hall can still cause bubbles.',
    tr: 'Polietilen neredeyse hiç su almaz, bu yüzden normalde kurutulmadan işlenir. Nemli kırma, ıslak dolgular ya da soğuk granülün sıcak salona getirilince yoğuşma yapması yine de kabarcığa yol açabilir.',
  },
  tips: tips(
    [
      'It is semi-crystalline, so it shrinks a lot and unevenly: keep wall thickness even and cool both mould halves the same way.',
      'It is tough and slippery, which is why it is easy to eject but hard to glue or print on without surface treatment.',
      extraEn,
    ],
    [
      'Yarı kristalin olduğu için çok ve düzensiz çeker: et kalınlığını eşit tut ve iki kalıp yarısını da aynı şekilde soğut.',
      'Tok ve kaygandır; bu yüzden kalıptan kolay çıkar ama yüzey işlemi yapılmadan yapıştırılması veya üzerine baskı yapılması zordur.',
      extraTr,
    ],
  ),
  prone: [
    { defect: 'warpage', why: { en: 'High, direction-dependent shrinkage.', tr: 'Yüksek ve yöne bağlı çekme.' } },
    { defect: 'gels', why: { en: 'Unmelted or crosslinked particles show up clearly in film.', tr: 'Erimemiş ya da çapraz bağlanmış tanecikler filmde açıkça görünür.' } },
    { defect: 'melt-fracture', why: { en: 'Especially linear grades (LLDPE, HDPE) at high output through narrow die gaps.', tr: 'Özellikle doğrusal tiplerde (LLDPE, HDPE), dar kalıp aralıklarından yüksek debide.' } },
  ],
});

export const POLYMER_PROCESSING: PolymerProcessing[] = [
  {
    slug: 'pp',
    review: 'reviewed',
    drying: 'usually-not',
    dryingNote: {
      en: 'PP takes up almost no water and is normally run straight from the bag. Filled grades (talc, glass, natural fibre) and damp regrind can still need a short drying.',
      tr: 'PP neredeyse hiç su almaz ve normalde doğrudan torbadan işlenir. Dolgulu tipler (talk, cam, doğal elyaf) ve nemli kırma yine de kısa bir kurutma isteyebilir.',
    },
    tips: tips(
      [
        'Semi-crystalline with high shrinkage: even walls, balanced cooling and enough packing keep parts flat.',
        'Nucleated grades crystallise faster, which shortens the cycle and makes random copolymers clearer.',
        'PP is the polymer for living hinges: mould the hinge thin and flex it a few times while still warm.',
        'Long residence at high melt temperature oxidises PP; keep the barrel size matched to the shot.',
      ],
      [
        'Yüksek çekmeli yarı kristalin bir malzemedir: eşit et kalınlığı, dengeli soğutma ve yeterli ütüleme parçaları düz tutar.',
        'Çekirdekleyicili tipler daha hızlı kristallenir; bu çevrimi kısaltır ve random kopolimerleri daha şeffaf yapar.',
        'Film menteşe denince akla PP gelir: menteşeyi ince kalıpla ve hâlâ ılıkken birkaç kez esnet.',
        'Yüksek eriyik sıcaklığında uzun bekleme PP’yi oksitler; kovan boyunu baskı hacmine uygun seç.',
      ],
    ),
    prone: [
      { defect: 'warpage', why: { en: 'High, direction-dependent shrinkage, more so with glass fibre.', tr: 'Yüksek ve yöne bağlı çekme; cam elyafla daha da belirgin.' } },
      { defect: 'sink-marks', why: { en: 'Thick ribs and bosses shrink after the skin has frozen.', tr: 'Kalın nervür ve bosslar, dış kabuk donduktan sonra çeker.' } },
    ],
  },
  PE_LIKE('pe', 'HDPE is chosen for stiffness (pipes, bottles, crates), LDPE and LLDPE for flexible film and soft parts.', 'Rijitlik için HDPE (boru, şişe, kasa), esnek film ve yumuşak parçalar için LDPE ve LLDPE seçilir.'),
  PE_LIKE('hdpe', 'For pipe and blow moulding, high-molecular-weight grades give melt strength and crack resistance.', 'Boru ve şişirmede yüksek molekül ağırlıklı tipler eriyik dayanımı ve çatlak direnci sağlar.'),
  PE_LIKE('ldpe', 'Long branches give LDPE good melt strength, so it is easy to blow into film and coats paper well.', 'Uzun dallanmalar LDPE’ye iyi eriyik dayanımı verir; bu yüzden kolayca film olarak şişirilir ve kâğıdı iyi kaplar.'),
  PE_LIKE('lldpe', 'LLDPE gives tougher, more puncture-resistant film than LDPE but is harder to run; it is often blended with LDPE.', 'LLDPE, LDPE’ye göre daha tok ve delinmeye dayanıklı film verir ama işlenmesi daha zordur; çoğunlukla LDPE ile harmanlanır.'),
  {
    slug: 'pvc',
    review: 'reviewed',
    drying: 'usually-not',
    dryingNote: {
      en: 'PVC compounds take up little water; drying is normally not needed, though dry blends are kept covered.',
      tr: 'PVC karışımları az su alır; normalde kurutma gerekmez, ama kuru harmanlar kapalı tutulur.',
    },
    tips: tips(
      [
        'PVC is heat sensitive: once it starts to degrade it releases hydrochloric acid, which discolours the melt and corrodes steel.',
        'Avoid dead spots and long stops in the barrel; purge with a suitable compound before a shutdown.',
        'Never run PVC straight after POM (acetal) without a thorough purge: the two react strongly in the barrel.',
        'Rigid PVC is mostly extruded (pipe, profile); soft PVC gets its flexibility from plasticisers.',
      ],
      [
        'PVC ısıya duyarlıdır: bozunmaya başladığında hidroklorik asit açığa çıkarır; bu eriyiğin rengini bozar ve çeliği aşındırır.',
        'Kovanda ölü bölgelerden ve uzun duruşlardan kaçın; duruştan önce uygun bir malzemeyle temizle (purge).',
        'POM’dan (asetal) hemen sonra iyice temizlemeden asla PVC çalıştırma: ikisi kovanda şiddetli tepkimeye girer.',
        'Sert PVC çoğunlukla ekstrüde edilir (boru, profil); yumuşak PVC esnekliğini plastifiyanlardan alır.',
      ],
    ),
    prone: [
      { defect: 'burn-marks', why: { en: 'Degradation from heat, shear or hold-up time.', tr: 'Isı, kesme veya bekleme süresinden kaynaklanan bozunma.' } },
      { defect: 'black-specks-molding', why: { en: 'Degraded material breaking loose from screw and barrel.', tr: 'Vida ve kovandan kopan bozunmuş malzeme.' } },
      { defect: 'die-lines', why: { en: 'Deposits and degraded material in extrusion dies.', tr: 'Ekstrüzyon kalıplarındaki birikintiler ve bozunmuş malzeme.' } },
    ],
  },
  {
    slug: 'ps',
    review: 'reviewed',
    drying: 'usually-not',
    dryingNote: {
      en: 'Polystyrene takes up very little water; a short drying only helps when pellets carry surface moisture.',
      tr: 'Polistiren çok az su alır; kısa bir kurutma ancak granül yüzeyinde nem varsa yararlıdır.',
    },
    tips: tips(
      [
        'Amorphous with low shrinkage, so parts hold tight dimensions and the mould fills easily.',
        'General-purpose PS is clear and brittle; HIPS adds rubber for toughness and turns opaque.',
        'Oils, fats and some cleaning agents cause stress cracking in moulded-in stress areas.',
      ],
      [
        'Düşük çekmeli amorf bir malzemedir; parçalar dar ölçüleri tutar ve kalıp kolay dolar.',
        'Genel amaçlı PS şeffaf ve gevrektir; HIPS tokluk için kauçuk içerir ve opaklaşır.',
        'Yağlar ve bazı temizlik maddeleri, kalıpta kalan gerilmenin olduğu bölgelerde gerilmeli çatlamaya yol açar.',
      ],
    ),
    prone: [
      { defect: 'brittle-parts', why: { en: 'Frozen-in stress and notches in an already brittle material.', tr: 'Zaten gevrek bir malzemede donmuş gerilme ve çentikler.' } },
      { defect: 'weld-lines', why: { en: 'Clearly visible in transparent parts.', tr: 'Şeffaf parçalarda açıkça görünür.' } },
    ],
  },
  {
    slug: 'abs',
    review: 'reviewed',
    drying: 'recommended',
    dryingNote: {
      en: 'ABS takes up some moisture from the air. Drying is recommended for good surfaces, especially for visible and plated parts.',
      tr: 'ABS havadan bir miktar nem alır. İyi yüzey için, özellikle görünür ve kaplanacak parçalarda kurutma önerilir.',
    },
    tips: tips(
      [
        'Amorphous with moderate shrinkage: good for accurate housings with a glossy or textured surface.',
        'Too much heat or shear yellows ABS and attacks its rubber phase, so impact strength drops.',
        'A warmer mould improves gloss and weld-line strength.',
      ],
      [
        'Orta çekmeli amorf bir malzemedir: parlak ya da dokulu yüzeyli, hassas gövdeler için uygundur.',
        'Fazla ısı veya kesme ABS’yi sarartır ve kauçuk fazına zarar verir; darbe dayanımı düşer.',
        'Daha sıcak bir kalıp parlaklığı ve birleşme çizgisi dayanımını artırır.',
      ],
    ),
    prone: [
      { defect: 'splay', why: { en: 'Moisture in undried pellets.', tr: 'Kurutulmamış granüldeki nem.' } },
      { defect: 'weld-lines', why: { en: 'Visible on glossy and painted surfaces.', tr: 'Parlak ve boyalı yüzeylerde görünür.' } },
      { defect: 'burn-marks', why: { en: 'Trapped air and high shear at the gate.', tr: 'Hapsolan hava ve giriş ağzındaki yüksek kesme.' } },
    ],
  },
  ...(['pa6', 'pa66'] as const).map(
    (slug): PolymerProcessing => ({
      slug,
      review: ['pa6', 'pa66'].includes(slug) ? 'reviewed' : d, // approved by aziz: pa6 2026-12-11, pa66 2026-12-22
      drying: 'must',
      dryingNote: {
        en: 'Polyamides are strongly hygroscopic. Pellets from a sealed bag can often be run directly; an opened bag or regrind must be dried. Over-drying in hot air yellows the material.',
        tr: 'Poliamidler güçlü şekilde nem çeker. Kapalı torbadan gelen granül çoğu zaman doğrudan işlenebilir; açılmış torba ya da kırma mutlaka kurutulmalıdır. Sıcak havada aşırı kurutma malzemeyi sarartır.',
      },
      tips: tips(
        [
          'The melt is very thin once it melts and freezes quickly: watch for flash, and keep the nozzle hot enough not to freeze.',
          'Moulded parts are dry and comparatively brittle; they take up moisture afterwards, becoming tougher and slightly larger.',
          'Glass-fibre grades are stiff and strong but warp if fibres line up one way.',
        ],
        [
          'Eridiğinde eriyik çok akışkandır ve hızlı donar: çapağa dikkat et ve memeyi donmayacak kadar sıcak tut.',
          'Kalıptan çıkan parçalar kurudur ve görece gevrektir; sonradan nem alarak tokluk kazanır ve biraz büyür.',
          'Cam elyaflı tipler rijit ve dayanıklıdır, ama elyaflar tek yönde dizilirse çarpılır.',
        ],
      ),
      prone: [
        { defect: 'splay', why: { en: 'Moisture in pellets or regrind.', tr: 'Granül ya da kırmadaki nem.' } },
        { defect: 'flash', why: { en: 'Very low melt viscosity finds any gap.', tr: 'Çok düşük eriyik viskozitesi her boşluğu bulur.' } },
        { defect: 'brittle-parts', why: { en: 'Dry-as-moulded state, or hydrolysis from wet material.', tr: 'Kalıptan çıktığı kuru hali ya da ıslak malzemeden hidroliz.' } },
      ],
    }),
  ),
  {
    slug: 'pc',
    review: 'reviewed',
    drying: 'must',
    dryingNote: {
      en: 'PC must be dried thoroughly: moisture splits its chains in the melt (hydrolysis), which leaves silver streaks and brittle parts even when they look fine.',
      tr: 'PC mutlaka iyice kurutulmalıdır: nem eriyikte zincirleri böler (hidroliz); bu gümüş çizgiler ve görünüşte sağlam olsa bile gevrek parçalar bırakır.',
    },
    tips: tips(
      [
        'Stiff, viscous melt: it needs high injection pressure, generous gates and a warm mould.',
        'Very tough, but notch sensitive: round internal corners.',
        'Moulded-in stress plus solvents, oils or some cleaners causes stress cracking; anneal critical parts if needed.',
      ],
      [
        'Ağır akan, viskoz bir eriyiktir: yüksek enjeksiyon basıncı, geniş giriş ağızları ve sıcak kalıp ister.',
        'Çok toktur ama çentiğe duyarlıdır: iç köşeleri yuvarlat.',
        'Kalıpta kalan gerilme ile çözücüler, yağlar veya bazı temizlik maddeleri birleşince gerilmeli çatlama olur; gerekirse kritik parçaları tavla.',
      ],
    ),
    prone: [
      { defect: 'splay', why: { en: 'Moisture in pellets.', tr: 'Granüldeki nem.' } },
      { defect: 'brittle-parts', why: { en: 'Hydrolysis from poor drying, or sharp notches.', tr: 'Yetersiz kurutmadan hidroliz ya da keskin çentikler.' } },
      { defect: 'jetting-flow-marks', why: { en: 'Stiff melt through small gates shows on clear parts.', tr: 'Küçük giriş ağızlarından geçen ağır eriyik, şeffaf parçalarda iz bırakır.' } },
    ],
  },
  {
    slug: 'pet',
    review: 'reviewed',
    drying: 'must',
    dryingNote: {
      en: 'PET must be dried very thoroughly, usually in a dehumidifying dryer. Moisture lowers the molecular weight in the melt and the bottle or fibre loses strength.',
      tr: 'PET çok iyi kurutulmalıdır; genellikle nem alıcı kurutucuda. Nem eriyikte molekül ağırlığını düşürür; şişe ya da elyaf dayanımını kaybeder.',
    },
    tips: tips(
      [
        'It crystallises slowly: a cold mould keeps it clear (bottle preforms), a hot mould makes it opaque and heat resistant.',
        'Stretching during blowing orients the chains and gives bottles their strength and gas barrier.',
        'Recycled PET needs the same drying care, and its viscosity varies more from lot to lot.',
      ],
      [
        'Yavaş kristallenir: soğuk kalıp onu şeffaf tutar (şişe preformları), sıcak kalıp opak ve ısıya dayanıklı yapar.',
        'Şişirme sırasında gerdirme zincirleri yönlendirir; şişeye dayanımını ve gaz bariyerini verir.',
        'Geri dönüştürülmüş PET de aynı kurutma özenini ister; viskozitesi partiden partiye daha çok değişir.',
      ],
    ),
    prone: [
      { defect: 'splay', why: { en: 'Moisture in pellets.', tr: 'Granüldeki nem.' } },
      { defect: 'brittle-parts', why: { en: 'Molecular weight lost to hydrolysis.', tr: 'Hidrolizle kaybedilen molekül ağırlığı.' } },
      { defect: 'bubbles-extrusion', why: { en: 'Moisture and volatiles in sheet and fibre extrusion.', tr: 'Levha ve elyaf ekstrüzyonunda nem ve uçucular.' } },
    ],
  },
  {
    slug: 'pmma',
    review: 'reviewed',
    drying: 'recommended',
    dryingNote: {
      en: 'PMMA takes up some moisture; drying is recommended so clear parts stay free of bubbles and streaks.',
      tr: 'PMMA bir miktar nem alır; şeffaf parçaların kabarcık ve çizgisiz kalması için kurutma önerilir.',
    },
    tips: tips(
      [
        'Every speck and streak shows in a clear part: keep hoppers, dryers and regrind clean.',
        'It is stiff and scratch resistant but brittle; moulded-in stress shows as crazing after contact with solvents.',
        'Polish-grade mould steel and slow, even filling give optical surfaces.',
      ],
      [
        'Şeffaf parçada her nokta ve çizgi görünür: huni, kurutucu ve kırmayı temiz tut.',
        'Rijit ve çizilmeye dayanıklıdır ama gevrektir; kalıpta kalan gerilme çözücülerle temastan sonra mikro çatlak (crazing) olarak görünür.',
        'Parlatılabilir kalıp çeliği ile yavaş ve eşit dolum optik yüzeyler verir.',
      ],
    ),
    prone: [
      { defect: 'splay', why: { en: 'Moisture in pellets.', tr: 'Granüldeki nem.' } },
      { defect: 'black-specks-molding', why: { en: 'Any contamination is visible in clear parts.', tr: 'Şeffaf parçalarda her kirlilik görünür.' } },
    ],
  },
  {
    slug: 'pom',
    review: 'reviewed',
    drying: 'usually-not',
    dryingNote: {
      en: 'POM takes up little water and is usually run undried; a short drying helps when pellets have surface moisture.',
      tr: 'POM az su alır ve genellikle kurutulmadan işlenir; granül yüzeyinde nem varsa kısa bir kurutma yararlıdır.',
    },
    tips: tips(
      [
        'Overheating or long hold-up makes POM release formaldehyde: keep residence time short and vent the mould well.',
        'Never run POM and PVC one after the other without a thorough purge.',
        'Highly crystalline with high shrinkage: generous packing and even walls avoid voids and sink.',
      ],
      [
        'Aşırı ısınma ya da uzun bekleme POM’un formaldehit salmasına yol açar: bekleme süresini kısa tut ve kalıbı iyi havalandır.',
        'POM ile PVC’yi iyice temizlemeden asla art arda çalıştırma.',
        'Yüksek kristalli ve çekmesi yüksektir: yeterli ütüleme ve eşit et kalınlığı boşluk ve çöküntüyü önler.',
      ],
    ),
    prone: [
      { defect: 'burn-marks', why: { en: 'Thermal degradation and gas at the end of fill.', tr: 'Termal bozunma ve dolum sonundaki gaz.' } },
      { defect: 'sink-marks', why: { en: 'High crystalline shrinkage in thick sections.', tr: 'Kalın kesitlerde yüksek kristal çekmesi.' } },
      { defect: 'warpage', why: { en: 'Uneven cooling of a highly crystalline part.', tr: 'Yüksek kristalli bir parçanın eşit olmayan soğuması.' } },
    ],
  },
  {
    slug: 'pbt',
    review: 'reviewed',
    drying: 'must',
    dryingNote: {
      en: 'PBT is a polyester and hydrolyses in the melt when wet, so it must be dried before moulding.',
      tr: 'PBT bir polyesterdir ve ıslakken eriyikte hidrolize olur; bu yüzden kalıplamadan önce mutlaka kurutulmalıdır.',
    },
    tips: tips(
      [
        'It crystallises fast, which allows short cycles in thin-walled connectors and housings.',
        'Glass-fibre grades are dimensionally stable but warp if the fibre orientation is uneven.',
        'Flame-retardant grades are sensitive to overheating; keep melt temperature and residence time in check.',
      ],
      [
        'Hızlı kristallenir; ince cidarlı konnektör ve gövdelerde kısa çevrimlere izin verir.',
        'Cam elyaflı tipler boyutça kararlıdır, ama elyaf yönlenmesi düzensizse çarpılır.',
        'Alev geciktiricili tipler aşırı ısınmaya duyarlıdır; eriyik sıcaklığını ve bekleme süresini kontrol altında tut.',
      ],
    ),
    prone: [
      { defect: 'splay', why: { en: 'Moisture in pellets.', tr: 'Granüldeki nem.' } },
      { defect: 'warpage', why: { en: 'Fibre orientation in glass-filled grades.', tr: 'Cam elyaflı tiplerde elyaf yönlenmesi.' } },
      { defect: 'brittle-parts', why: { en: 'Hydrolysis from poor drying.', tr: 'Yetersiz kurutmadan hidroliz.' } },
    ],
  },
];

POLYMER_PROCESSING.push(...POLYMER_PROCESSING_MORE);

export const getPolymerProcessing = (slug: string) => POLYMER_PROCESSING.find((p) => p.slug === slug);

/** Every part on a sector scene that is commonly made of this polymer (derived from MARKET_SCENES). */
export function polymerInScenes(slug: string) {
  return Object.entries(MARKET_SCENES).flatMap(([market, scene]) =>
    scene.parts.filter((p) => p.polymers.includes(slug)).map((p) => ({ market, key: p.key, name: p.name, why: p.why })),
  );
}

/** Every product on a process deep dive that commonly uses this polymer (derived from PROCESS_DEEP_DIVES). */
export function polymerInProcesses(slug: string) {
  return PROCESS_DEEP_DIVES.flatMap((d) => d.products.filter((p) => p.polymers.includes(slug)).map((p) => ({ process: d.slug, key: p.key, name: p.name, how: p.how })));
}
