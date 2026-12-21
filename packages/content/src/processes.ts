import type { ProcessGuide } from './types';

const d = 'draft' as const;

export const PROCESSES: ProcessGuide[] = [
  {
    slug: 'injection-molding', review: 'reviewed',
    name: { en: 'Injection moulding', tr: 'Enjeksiyon kalıplama' },
    summary: {
      en: 'Pellets are melted in a heated barrel by a reciprocating screw, injected into a closed steel mould, packed, cooled and ejected. It is the workhorse process for complex, high-volume plastic parts.',
      tr: 'Granüller ısıtılan kovanda ileri geri hareket eden bir vida ile eritilir, kapalı çelik kalıba enjekte edilir, ütülenir, soğutulur ve çıkarılır. Karmaşık ve yüksek adetli plastik parçalar için temel prosestir.',
    },
    steps: {
      en: ['Dry the material if it is hygroscopic', 'Plasticise: the screw rotates and builds a shot of melt', 'Inject: the screw moves forward and fills the cavity', 'Pack and hold: pressure compensates for shrinkage until the gate freezes', 'Cool: the part solidifies in the closed mould', 'Open and eject'],
      tr: ['Malzeme nem çekiyorsa kurut', 'Plastikleştirme: vida dönerek bir atımlık eriyik hazırlar', 'Enjeksiyon: vida ileri giderek kalıp gözünü doldurur', 'Ütüleme: giriş donana kadar basınç çekmeyi telafi eder', 'Soğutma: parça kapalı kalıpta katılaşır', 'Kalıbı aç ve parçayı çıkar'],
    },
    goodFor: {
      en: ['Complex 3D shapes with ribs, bosses and clips', 'High volumes with short cycle times', 'Tight, repeatable dimensions'],
      tr: ['Nervür, bos ve klips içeren karmaşık 3B şekiller', 'Kısa çevrim süreli yüksek adetler', 'Dar toleranslı, tekrarlanabilir boyutlar'],
    },
    watchOut: {
      en: ['Short shots, flash and sink marks', 'Warpage from uneven wall thickness or cooling', 'Weld lines around holes and inserts', 'High mould cost: only pays back at volume'],
      tr: ['Eksik baskı, çapak ve çökme izleri', 'Düzensiz et kalınlığı veya soğumadan kaynaklı çarpılma', 'Delik ve insertlerin çevresinde birleşme izleri', 'Yüksek kalıp maliyeti: ancak yüksek adette amorti olur'],
    },
    typicalPolymers: ['pp', 'abs', 'pa6', 'pa66', 'pc', 'pom', 'pbt', 'hdpe', 'ps', 'pmma', 'tpe', 'peek'],
    relatedCalculators: ['clamp-force', 'cooling-time', 'part-cost', 'part-weight', 'shrinkage', 'moisture', 'masterbatch', 'batch'],
  },
  {
    slug: 'extrusion', review: 'reviewed',
    name: { en: 'Extrusion', tr: 'Ekstrüzyon' },
    summary: {
      en: 'A screw continuously melts the polymer and pushes it through a shaped die. The emerging profile is cooled and cut or wound. Pipes, profiles, sheet, film and cable insulation are made this way.',
      tr: 'Bir vida polimeri sürekli olarak eritir ve şekilli bir kalıptan geçirir. Çıkan profil soğutulur, kesilir veya sarılır. Boru, profil, levha, film ve kablo izolasyonu bu yöntemle üretilir.',
    },
    steps: {
      en: ['Feed pellets (and masterbatch) into the hopper', 'Convey, melt and homogenise along the screw', 'Filter the melt through a screen pack', 'Shape through the die', 'Calibrate and cool (water bath, rolls or air)', 'Haul off, then cut or wind'],
      tr: ['Granülleri (ve masterbatch’i) besleme hunisine ver', 'Vida boyunca taşı, erit ve homojenleştir', 'Eriyiği elek paketinden süz', 'Kalıpta şekillendir', 'Kalibre et ve soğut (su banyosu, merdane veya hava)', 'Çekici ile çek, sonra kes veya sar'],
    },
    goodFor: {
      en: ['Continuous products with a constant cross-section', 'Very high output per line', 'Co-extrusion of several layers'],
      tr: ['Sabit kesitli sürekli ürünler', 'Hat başına çok yüksek kapasite', 'Birden fazla katmanın birlikte ekstrüzyonu (ko-ekstrüzyon)'],
    },
    watchOut: {
      en: ['Die swell and draw-down change the final dimensions', 'Surging: output fluctuates with unstable feeding', 'Gels and black specks from degraded material', 'Melt fracture at high output'],
      tr: ['Kalıp şişmesi ve çekme son boyutları değiştirir', 'Dalgalanma: düzensiz beslemede çıkış miktarı oynar', 'Bozunmuş malzemeden kaynaklı jel ve siyah noktalar', 'Yüksek kapasitede eriyik kırılması'],
    },
    typicalPolymers: ['pvc', 'hdpe', 'ldpe', 'lldpe', 'pp', 'ps', 'pet', 'pa6', 'tpe'],
    relatedCalculators: ['masterbatch', 'batch', 'mfr', 'mass-volume'],
  },
  {
    slug: 'twin-screw-compounding', review: d,
    name: { en: 'Twin-screw compounding', tr: 'Çift vidalı kompaundlama' },
    summary: {
      en: 'Two intermeshing screws melt a base polymer and mix in fillers, fibres, pigments or additives, usually followed by strand or underwater pelletising. This is how filled, reinforced and coloured grades and masterbatches are made.',
      tr: 'Birbirine geçen iki vida ana polimeri eritir; dolgu, elyaf, pigment veya katkıları karıştırır; ardından genellikle şerit veya su altı granülasyon yapılır. Dolgulu, takviyeli ve renkli grade’ler ile masterbatch’ler bu yolla üretilir.',
    },
    steps: {
      en: ['Dose each ingredient with gravimetric feeders', 'Melt the polymer in the first kneading zone', 'Side-feed fillers or fibres into the melt', 'Disperse and distribute in mixing zones', 'Vent or vacuum-degas volatiles and moisture', 'Pelletise, cool and dry the pellets'],
      tr: ['Her bileşeni gravimetrik besleyicilerle dozajla', 'Polimeri ilk yoğurma bölgesinde erit', 'Dolgu veya elyafı yan besleyici ile eriyiğe ver', 'Karıştırma bölgelerinde dağıt ve homojenleştir', 'Uçucu ve nemi atmosferik veya vakumlu gaz alma ile uzaklaştır', 'Granüle et, granülleri soğut ve kurut'],
    },
    goodFor: {
      en: ['Filled and reinforced compounds', 'Colour and additive masterbatches', 'Polymer blends with compatibilizers'],
      tr: ['Dolgulu ve takviyeli kompaundlar', 'Renk ve katkı masterbatch’leri', 'Uyumlaştırıcılı polimer karışımları'],
    },
    watchOut: {
      en: ['Poor dispersion: agglomerates and streaks', 'Fibre breakage from too much shear', 'Overheating from high screw speed', 'Feeder drift changes the real composition'],
      tr: ['Kötü dağılım: topaklanma ve çizgiler', 'Aşırı kaymadan dolayı elyaf kırılması', 'Yüksek vida devrinden kaynaklı aşırı ısınma', 'Besleyici sapması gerçek bileşimi değiştirir'],
    },
    typicalPolymers: ['pp', 'pa6', 'pa66', 'pbt', 'pc', 'abs', 'hdpe', 'ldpe'],
    relatedCalculators: ['formulation', 'filler', 'glass-fiber', 'talc', 'calcium-carbonate', 'density'],
  },
  {
    slug: 'blow-molding', review: 'reviewed',
    name: { en: 'Blow moulding', tr: 'Şişirme kalıplama' },
    summary: {
      en: 'A hollow preform or parison is inflated with air against a cooled mould. Extrusion blow moulding is used for canisters and tanks; injection stretch blow moulding is used for PET bottles.',
      tr: 'İçi boş bir ön form (preform) veya parison, soğutulmuş bir kalıba karşı hava ile şişirilir. Bidon ve tanklarda ekstrüzyon şişirme, PET şişelerde enjeksiyon gerdirme şişirme kullanılır.',
    },
    steps: {
      en: ['Form a parison (extrusion) or injection-mould a preform', 'Reheat the preform if needed (stretch blow)', 'Close the mould around it', 'Stretch and inflate with compressed air', 'Cool against the mould wall', 'Open, eject and trim flash'],
      tr: ['Parison oluştur (ekstrüzyon) veya preform’u enjeksiyonla bas', 'Gerekirse preform’u yeniden ısıt (gerdirme şişirme)', 'Kalıbı üzerine kapat', 'Basınçlı hava ile gerdir ve şişir', 'Kalıp duvarına temas ederek soğut', 'Kalıbı aç, çıkar ve çapağı kes'],
    },
    goodFor: {
      en: ['Bottles, containers, fuel tanks and ducts', 'Hollow parts in one piece'],
      tr: ['Şişe, kap, yakıt deposu ve kanallar', 'Tek parça içi boş ürünler'],
    },
    watchOut: {
      en: ['Uneven wall thickness from parison sag', 'Weak pinch-off seams', 'Limited detail on the inner surface'],
      tr: ['Parison sarkmasından kaynaklı düzensiz et kalınlığı', 'Zayıf kapanma (pinch-off) dikişleri', 'İç yüzeyde sınırlı detay'],
    },
    typicalPolymers: ['hdpe', 'pet', 'pp', 'pvc', 'ldpe'],
    relatedCalculators: ['masterbatch', 'mass-volume'],
  },
  {
    slug: 'thermoforming', review: d,
    name: { en: 'Thermoforming', tr: 'Termoform' },
    summary: {
      en: 'An extruded sheet is heated until soft and then drawn over or into a single-sided mould by vacuum, pressure or a plug. Used for trays, cups, blister packs and large panels.',
      tr: 'Ekstrüde edilmiş bir levha yumuşayana kadar ısıtılır, ardından vakum, basınç veya zımba ile tek taraflı bir kalıba çekilir. Tepsi, bardak, blister ambalaj ve büyük paneller için kullanılır.',
    },
    steps: {
      en: ['Clamp the sheet', 'Heat it evenly to forming temperature', 'Pre-stretch with a plug if the draw is deep', 'Form with vacuum and/or air pressure', 'Cool on the mould', 'Trim the part from the web'],
      tr: ['Levhayı sabitle', 'Şekillendirme sıcaklığına homojen olarak ısıt', 'Derin çekmelerde zımba ile ön gerdirme yap', 'Vakum ve/veya hava basıncı ile şekillendir', 'Kalıp üzerinde soğut', 'Parçayı levhadan kes'],
    },
    goodFor: {
      en: ['Thin-walled packaging at high speed', 'Large parts with low tooling cost', 'Short runs and prototypes'],
      tr: ['Yüksek hızda ince cidarlı ambalaj', 'Düşük kalıp maliyetiyle büyük parçalar', 'Kısa seriler ve prototipler'],
    },
    watchOut: {
      en: ['Thinning in corners and deep draws', 'Only one side has defined geometry', 'Trim scrap must be recycled'],
      tr: ['Köşelerde ve derin çekmelerde incelme', 'Yalnızca bir yüzey tanımlı geometriye sahiptir', 'Kesim artığının geri dönüştürülmesi gerekir'],
    },
    typicalPolymers: ['ps', 'pet', 'petg', 'pp', 'abs', 'pvc', 'pmma', 'pc', 'pla'],
    relatedCalculators: ['shrinkage', 'mass-volume'],
  },
  {
    slug: 'rotational-molding', review: d,
    name: { en: 'Rotational moulding', tr: 'Rotasyonel kalıplama' },
    summary: {
      en: 'Polymer powder is placed in a hollow mould that is heated while rotating about two axes, so the melt coats the inside. Used for large, stress-free hollow parts such as tanks and kayaks.',
      tr: 'Polimer tozu, iki eksende dönerken ısıtılan içi boş bir kalıba konur ve eriyik iç yüzeyi kaplar. Tank ve kano gibi büyük, iç gerilmesiz içi boş parçalar için kullanılır.',
    },
    steps: {
      en: ['Load a weighed amount of powder', 'Close the mould and rotate biaxially in the oven', 'Powder sinters and melts onto the mould wall', 'Cool while still rotating', 'Open and demould'],
      tr: ['Tartılmış miktarda tozu kalıba koy', 'Kalıbı kapat ve fırında iki eksende döndür', 'Toz kalıp duvarında sinterlenir ve erir', 'Dönmeye devam ederken soğut', 'Kalıbı aç ve parçayı çıkar'],
    },
    goodFor: {
      en: ['Very large hollow parts', 'Low tooling cost and low pressure', 'Uniform wall thickness, including corners'],
      tr: ['Çok büyük içi boş parçalar', 'Düşük kalıp maliyeti ve düşük basınç', 'Köşeler dahil düzgün et kalınlığı'],
    },
    watchOut: {
      en: ['Long cycle times', 'Under- or over-cured parts (bubbles or degradation)', 'Limited choice of materials and fine details'],
      tr: ['Uzun çevrim süreleri', 'Az veya aşırı pişmiş parçalar (kabarcık veya bozunma)', 'Sınırlı malzeme seçeneği ve ince detay'],
    },
    typicalPolymers: ['lldpe', 'hdpe', 'pe'],
    relatedCalculators: ['mass-volume', 'masterbatch'],
  },
  {
    slug: 'compression-molding', review: d,
    name: { en: 'Compression moulding', tr: 'Basınçlı kalıplama (kompresyon)' },
    summary: {
      en: 'A pre-measured charge of material is placed in an open, heated mould, which is then closed under pressure until the part takes shape and cures. Common for thermosets, rubber and sheet moulding compounds.',
      tr: 'Önceden ölçülmüş bir malzeme şarjı açık ve ısıtılmış bir kalıba konur; kalıp basınç altında kapatılır ve parça şekil alıp kürlenene kadar bekletilir. Termosetler, kauçuk ve SMC için yaygındır.',
    },
    steps: {
      en: ['Weigh or pre-form the charge', 'Place it in the heated mould', 'Close the press and apply pressure', 'Hold until cured (or cooled for thermoplastics)', 'Open, eject and deflash'],
      tr: ['Şarjı tart veya ön şekillendir', 'Isıtılmış kalıba yerleştir', 'Presi kapat ve basınç uygula', 'Kürlenene (termoplastiklerde soğuyana) kadar beklet', 'Aç, çıkar ve çapağını al'],
    },
    goodFor: {
      en: ['Large, flat or gently shaped parts', 'Thermosets and rubber goods', 'Long fibre composites with little fibre damage'],
      tr: ['Büyük, düz veya hafif kavisli parçalar', 'Termoset ve kauçuk ürünler', 'Elyafa az zarar veren uzun elyaflı kompozitler'],
    },
    watchOut: {
      en: ['Flash at the parting line', 'Incomplete cure or porosity', 'Charge weight variation changes part thickness'],
      tr: ['Ayrım çizgisinde çapak', 'Eksik kür veya gözeneklilik', 'Şarj ağırlığındaki değişim parça kalınlığını değiştirir'],
    },
    typicalPolymers: ['phenolic', 'unsaturated-polyester', 'epoxy', 'epdm', 'nbr', 'sbr'],
    relatedCalculators: ['formulation', 'mass-volume'],
  },
  {
    slug: 'transfer-molding', review: d,
    name: { en: 'Transfer moulding', tr: 'Transfer kalıplama' },
    summary: {
      en: 'A thermoset or rubber charge is heated in a separate pot and forced by a plunger through runners into a closed mould. It sits between compression and injection moulding and is used for encapsulating inserts and electronics.',
      tr: 'Termoset veya kauçuk şarjı ayrı bir haznede ısıtılır ve bir piston ile yolluklardan kapalı kalıba basılır. Kompresyon ile enjeksiyon arasında bir yöntemdir; insert ve elektronik bileşenlerin kapsüllenmesinde kullanılır.',
    },
    steps: {
      en: ['Place inserts in the closed mould', 'Load the charge into the transfer pot', 'Plunger forces softened material into the cavities', 'Hold under pressure until cured', 'Open, eject and remove the cull'],
      tr: ['İnsertleri kapalı kalıba yerleştir', 'Şarjı transfer haznesine koy', 'Piston yumuşamış malzemeyi kalıp gözlerine basar', 'Kürlenene kadar basınç altında beklet', 'Aç, çıkar ve hazne artığını (cull) ayır'],
    },
    goodFor: {
      en: ['Encapsulating delicate inserts', 'Thermoset parts with better dimensional control than compression'],
      tr: ['Hassas insertlerin kapsüllenmesi', 'Kompresyona göre daha iyi boyut kontrolüne sahip termoset parçalar'],
    },
    watchOut: {
      en: ['Material lost in the cull and runners', 'Premature curing before the cavity is full', 'Voids around inserts'],
      tr: ['Hazne artığı ve yolluklarda malzeme kaybı', 'Göz dolmadan erken kürlenme', 'İnsertlerin çevresinde boşluklar'],
    },
    typicalPolymers: ['epoxy', 'phenolic', 'epdm', 'nbr'],
    relatedCalculators: ['formulation'],
  },
  {
    slug: 'composite-processing', review: d,
    name: { en: 'Composite processing', tr: 'Kompozit üretimi' },
    summary: {
      en: 'Fibre-reinforced composites are built by combining reinforcement (glass, carbon or natural fibre) with a resin matrix. Methods range from hand lay-up and spray-up to resin infusion, RTM, pultrusion, filament winding and prepreg curing.',
      tr: 'Elyaf takviyeli kompozitler, takviyenin (cam, karbon veya doğal elyaf) bir reçine matrisi ile birleştirilmesiyle üretilir. Yöntemler el yatırması ve püskürtmeden reçine infüzyonu, RTM, pultrüzyon, filament sarma ve prepreg kürlemeye kadar uzanır.',
    },
    steps: {
      en: ['Prepare and release-coat the mould', 'Lay up or place the dry fibre or prepreg', 'Impregnate with resin (unless prepreg)', 'Consolidate: rollers, vacuum bag, press or autoclave', 'Cure at the specified schedule', 'Demould and trim'],
      tr: ['Kalıbı hazırla ve kalıp ayırıcı uygula', 'Kuru elyafı veya prepreg’i yerleştir', 'Reçine ile emdir (prepreg değilse)', 'Sıkıştır: rulo, vakum torbası, pres veya otoklav', 'Belirlenen programla kürle', 'Kalıptan çıkar ve kes'],
    },
    goodFor: {
      en: ['Very high stiffness and strength for the weight', 'Large structures such as boats, blades and panels', 'Tailoring properties by fibre orientation'],
      tr: ['Ağırlığına göre çok yüksek rijitlik ve mukavemet', 'Tekne, kanat ve panel gibi büyük yapılar', 'Elyaf yönlenmesiyle özelliklerin ayarlanması'],
    },
    watchOut: {
      en: ['Voids and dry spots', 'Wrong fibre/resin ratio', 'Styrene and solvent exposure in open moulding'],
      tr: ['Boşluklar ve kuru bölgeler', 'Yanlış elyaf/reçine oranı', 'Açık kalıplamada stiren ve çözücü maruziyeti'],
    },
    typicalPolymers: ['epoxy', 'unsaturated-polyester', 'phenolic'],
    relatedCalculators: ['glass-fiber', 'formulation', 'density'],
  },
];
