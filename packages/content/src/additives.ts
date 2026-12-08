import type { AdditiveEffect, AdditiveGuide, Bi, EffectArea, EffectTrend } from './types';

/**
 * Module 7: additives and compounding. Qualitative starter content (draft).
 * Effects are TYPICAL TENDENCIES versus the same polymer without the additive. The real effect
 * always depends on the grade, loading, dispersion, coupling and processing, so every guide
 * carries a `dependsOn` list and no numbers.
 */
const d = 'draft' as const;
const e = (area: EffectArea, trend: EffectTrend, en: string, tr: string): AdditiveEffect => ({ area, trend, note: { en, tr } });
const bi = (en: string[], tr: string[]): Bi<string[]> => ({ en, tr });

export const ADDITIVES: AdditiveGuide[] = [
  {
    slug: 'glass-fiber', group: 'reinforcement', review: d,
    name: { en: 'Glass fibre', tr: 'Cam elyaf' },
    summary: {
      en: 'Short or long glass fibres are compounded into thermoplastics to make them stiffer, stronger and more heat resistant. It is the most widely used reinforcement in engineering plastics.',
      tr: 'Kısa veya uzun cam elyaflar termoplastiklere kompaundlanarak malzemeyi daha rijit, daha dayanıklı ve ısıya daha dirençli hale getirir. Mühendislik plastiklerinde en yaygın kullanılan takviyedir.',
    },
    whyUsed: bi(
      ['Replace metal in structural and under-the-hood parts', 'Raise stiffness and strength of PA, PP, PBT and similar polymers', 'Keep shape at higher service temperatures', 'Reduce creep under constant load'],
      ['Yapısal ve motor bölmesi parçalarında metalin yerini almak', 'PA, PP, PBT gibi polimerlerin rijitliğini ve dayanımını artırmak', 'Daha yüksek kullanım sıcaklıklarında şekli korumak', 'Sabit yük altında sürünmeyi azaltmak'],
    ),
    effects: [
      e('stiffness', 'up', 'Modulus rises strongly; the main reason to add glass fibre.', 'Modül belirgin şekilde artar; cam elyaf eklemenin ana nedenidir.'),
      e('tensile', 'up', 'Tensile and flexural strength rise if the fibre is well coupled to the matrix.', 'Elyaf matrise iyi bağlanmışsa çekme ve eğilme dayanımı artar.'),
      e('impact', 'mixed', 'Notched impact can improve in brittle matrices but elongation at break drops; parts fail in a more brittle way.', 'Kırılgan matrislerde çentikli darbe iyileşebilir ama kopma uzaması düşer; parça daha gevrek kırılır.'),
      e('heat', 'up', 'Heat deflection temperature rises markedly, especially in semi-crystalline polymers.', 'Özellikle yarı kristalin polimerlerde ısıl eğilme sıcaklığı belirgin şekilde yükselir.'),
      e('density', 'up', 'Glass is much denser than polymers, so the compound gets heavier.', 'Cam polimerlerden çok daha yoğun olduğu için kompaund ağırlaşır.'),
      e('processing', 'down', 'Melt flow drops and the material becomes abrasive to screws, barrels and moulds.', 'Eriyik akışı düşer ve malzeme vida, kovan ve kalıplar için aşındırıcı hale gelir.'),
      e('dimensional', 'mixed', 'Overall shrinkage drops but becomes anisotropic: different along and across the flow, which can cause warpage.', 'Toplam çekme azalır ama yöne bağlı hale gelir: akış yönünde ve dik yönde farklıdır, bu da çarpılmaya yol açabilir.'),
      e('chemical', 'little', 'Mostly set by the base polymer; poor fibre–matrix bonding can let moisture and chemicals creep along the interface.', 'Çoğunlukla ana polimer belirler; zayıf elyaf–matris bağı nem ve kimyasalların arayüz boyunca ilerlemesine izin verebilir.'),
    ],
    dependsOn: bi(
      ['Fibre loading and the fibre length left in the part after processing', 'Sizing and coupling agent matched to the polymer', 'Fibre orientation set by gate position and flow path', 'Base polymer grade and moisture state (PA when dry vs conditioned)'],
      ['Elyaf oranı ve prosesten sonra parçada kalan elyaf boyu', 'Polimere uygun haşıl (sizing) ve bağlayıcı ajan', 'Giriş konumu ve akış yolunun belirlediği elyaf yönlenmesi', 'Ana polimer grade’i ve nem durumu (PA kuru ve kondisyonlu)'],
    ),
    watchOut: bi(
      ['Fibre breakage from high shear, small gates or regrind', 'Visible fibres and rough surface on aesthetic parts', 'Warpage from anisotropic shrinkage', 'Weak weld lines where fibres do not cross the joint', 'Wear on screws, check rings and gates'],
      ['Yüksek kayma, küçük giriş veya kırma (regrind) kaynaklı elyaf kırılması', 'Görünür parçalarda yüzeyde elyaf ve pürüzlü yüzey', 'Yöne bağlı çekmeden kaynaklı çarpılma', 'Elyafların birleşme hattını geçmediği yerlerde zayıf birleşme izi', 'Vida, çek valf ve girişlerde aşınma'],
    ),
    typicalPolymers: ['pa6', 'pa66', 'pp', 'pbt', 'pet', 'pc', 'pps', 'pei', 'peek', 'pom', 'abs'],
    relatedTests: ['tensile', 'flexural', 'izod', 'charpy', 'ash-content', 'density'],
    relatedCalculators: ['glass-fiber', 'filler', 'density', 'formulation'],
    relatedTerms: ['reinforcement', 'coupling-agent'],
  },
  {
    slug: 'carbon-fiber', group: 'reinforcement', review: d,
    name: { en: 'Carbon fibre', tr: 'Karbon elyaf' },
    summary: {
      en: 'Carbon fibre gives the highest stiffness for its weight among common reinforcements and also makes the compound electrically conductive. It is used where low weight and high stiffness justify its cost.',
      tr: 'Karbon elyaf, yaygın takviyeler arasında ağırlığına göre en yüksek rijitliği verir ve kompaundu elektriksel olarak iletken yapar. Düşük ağırlık ve yüksek rijitliğin maliyeti karşıladığı yerlerde kullanılır.',
    },
    whyUsed: bi(
      ['Lightweight, very stiff structural parts', 'Antistatic or conductive parts (ESD protection, shielding)', 'Low-wear and low-friction parts in high-performance polymers'],
      ['Hafif ve çok rijit yapısal parçalar', 'Antistatik veya iletken parçalar (ESD koruması, ekranlama)', 'Yüksek performanslı polimerlerde düşük aşınmalı ve düşük sürtünmeli parçalar'],
    ),
    effects: [
      e('stiffness', 'up', 'Very large rise in modulus, usually more than the same loading of glass fibre.', 'Modülde çok büyük artış; genellikle aynı oranda cam elyaftan fazladır.'),
      e('tensile', 'up', 'Strength rises when fibres are well bonded and not broken during processing.', 'Elyaflar iyi bağlanmış ve proseste kırılmamışsa dayanım artar.'),
      e('impact', 'mixed', 'Elongation drops; impact behaviour depends strongly on matrix and fibre length.', 'Uzama düşer; darbe davranışı büyük ölçüde matrise ve elyaf boyuna bağlıdır.'),
      e('heat', 'up', 'Heat deflection temperature rises, similar to other fibrous reinforcements.', 'Diğer elyaf takviyeler gibi ısıl eğilme sıcaklığı yükselir.'),
      e('density', 'up', 'Denser than the polymer but lighter than glass, so weight rises less for the same stiffness gain.', 'Polimerden yoğun ama camdan hafiftir; aynı rijitlik artışı için ağırlık daha az artar.'),
      e('processing', 'down', 'Flow drops, abrasion is high and fibres break easily under shear.', 'Akış düşer, aşındırıcılık yüksektir ve elyaflar kayma altında kolay kırılır.'),
      e('dimensional', 'mixed', 'Lower and strongly direction-dependent shrinkage; warpage risk on flat parts.', 'Daha düşük ve yöne çok bağlı çekme; düz parçalarda çarpılma riski.'),
      e('chemical', 'little', 'Set mainly by the base polymer.', 'Çoğunlukla ana polimer belirler.'),
    ],
    dependsOn: bi(
      ['Fibre type, length and sizing', 'Loading and dispersion', 'Orientation in the part', 'Processing shear (fibre attrition)'],
      ['Elyaf tipi, boyu ve haşılı', 'Oran ve dağılım', 'Parçadaki yönlenme', 'Proses kayması (elyaf kırılması)'],
    ),
    watchOut: bi(
      ['High cost: check whether glass fibre is enough', 'Conductivity can be uneven if fibres are poorly dispersed', 'Black colour only', 'Strong wear on processing equipment'],
      ['Yüksek maliyet: cam elyafın yetip yetmediğini kontrol edin', 'Elyaflar iyi dağılmazsa iletkenlik düzensiz olabilir', 'Sadece siyah renk', 'İşleme ekipmanında güçlü aşınma'],
    ),
    typicalPolymers: ['pa6', 'pa66', 'peek', 'pps', 'pei', 'pc', 'pbt', 'pp', 'epoxy'],
    relatedTests: ['tensile', 'flexural', 'density', 'tga'],
    relatedCalculators: ['filler', 'density', 'formulation'],
    relatedTerms: ['reinforcement'],
  },
  {
    slug: 'talc', group: 'filler', review: d,
    name: { en: 'Talc', tr: 'Talk' },
    summary: {
      en: 'Talc is a platy mineral filler. The plates raise stiffness and heat resistance, and talc is also a strong nucleating agent in polypropylene. Talc-filled PP is a standard material in automotive interiors and appliances.',
      tr: 'Talk, plaka şeklinde bir mineral dolgudur. Plakalar rijitliği ve ısı direncini artırır; talk ayrıca polipropilende güçlü bir çekirdeklendiricidir. Talk dolgulu PP, otomotiv iç trim ve beyaz eşyada standart bir malzemedir.',
    },
    whyUsed: bi(
      ['Raise stiffness of PP at a lower cost than glass fibre', 'Improve dimensional stability and reduce warpage', 'Raise heat deflection temperature', 'Speed up crystallisation (shorter cycle times)'],
      ['PP’nin rijitliğini cam elyaftan daha düşük maliyetle artırmak', 'Boyutsal kararlılığı iyileştirmek ve çarpılmayı azaltmak', 'Isıl eğilme sıcaklığını yükseltmek', 'Kristalleşmeyi hızlandırmak (daha kısa çevrim süresi)'],
    ),
    effects: [
      e('stiffness', 'up', 'Clear rise in modulus thanks to the platy shape.', 'Plaka şekli sayesinde modülde belirgin artış.'),
      e('tensile', 'little', 'Tensile strength changes little; elongation at break drops.', 'Çekme dayanımı az değişir; kopma uzaması düşer.'),
      e('impact', 'down', 'Impact usually drops, so talc-filled PP is often combined with an impact copolymer or an elastomer.', 'Darbe genellikle düşer; bu yüzden talk dolgulu PP çoğu zaman darbe kopolimeri veya elastomer ile birlikte kullanılır.'),
      e('heat', 'up', 'Heat deflection temperature rises.', 'Isıl eğilme sıcaklığı yükselir.'),
      e('density', 'up', 'Mineral fillers are denser than polyolefins; parts get heavier.', 'Mineral dolgular poliolefinlerden yoğundur; parçalar ağırlaşır.'),
      e('processing', 'mixed', 'Melt flow drops somewhat, but faster crystallisation can shorten the cooling time.', 'Eriyik akışı bir miktar düşer, ama hızlı kristalleşme soğuma süresini kısaltabilir.'),
      e('dimensional', 'up', 'Lower and more even shrinkage than unfilled PP; less warpage.', 'Dolgusuz PP’ye göre daha düşük ve daha dengeli çekme; daha az çarpılma.'),
      e('chemical', 'little', 'Set mainly by the base polymer; talc impurities can affect long-term heat ageing.', 'Çoğunlukla ana polimer belirler; talk içindeki safsızlıklar uzun süreli ısıl yaşlanmayı etkileyebilir.'),
    ],
    dependsOn: bi(
      ['Particle size, aspect ratio and purity of the talc grade', 'Loading', 'Dispersion and any surface treatment', 'Base PP type (homopolymer or impact copolymer)'],
      ['Talk grade’inin tane boyutu, en-boy oranı ve saflığı', 'Dolgu oranı', 'Dağılım ve varsa yüzey işlemi', 'Ana PP tipi (homopolimer veya darbe kopolimeri)'],
    ),
    watchOut: bi(
      ['Scratch whitening on textured interior parts', 'Agglomerates from poor dispersion: weak spots and surface defects', 'Moisture picked up by the filler', 'Can reduce the effect of some stabilisers: check heat ageing'],
      ['Desenli iç trim parçalarında çizilme beyazlaşması', 'Kötü dağılımdan kaynaklı topaklar: zayıf noktalar ve yüzey hataları', 'Dolgunun çektiği nem', 'Bazı stabilizanların etkisini azaltabilir: ısıl yaşlanmayı kontrol edin'],
    ),
    typicalPolymers: ['pp', 'hdpe', 'pa6', 'pa66', 'pbt'],
    relatedTests: ['flexural', 'izod', 'charpy', 'ash-content', 'density', 'dsc'],
    relatedCalculators: ['talc', 'filler', 'density', 'formulation'],
    relatedTerms: ['filler', 'nucleating-agent'],
  },
  {
    slug: 'calcium-carbonate', group: 'filler', review: d,
    name: { en: 'Calcium carbonate (CaCO₃)', tr: 'Kalsiyum karbonat (CaCO₃)' },
    summary: {
      en: 'Calcium carbonate is a low-cost, roughly spherical mineral filler. It is mainly used to reduce cost and adjust stiffness in polyolefins and PVC, and fine coated grades are used in film and pipe.',
      tr: 'Kalsiyum karbonat düşük maliyetli, yaklaşık küresel bir mineral dolgudur. Esas olarak poliolefin ve PVC’de maliyeti düşürmek ve rijitliği ayarlamak için kullanılır; ince ve kaplanmış grade’ler film ve boruda kullanılır.',
    },
    whyUsed: bi(
      ['Reduce raw material cost', 'Moderately raise stiffness', 'Improve printability and opacity of film', 'Standard filler in rigid PVC profiles and pipes'],
      ['Hammadde maliyetini düşürmek', 'Rijitliği orta düzeyde artırmak', 'Filmin baskı kabiliyetini ve opaklığını iyileştirmek', 'Sert PVC profil ve borularda standart dolgu'],
    ),
    effects: [
      e('stiffness', 'up', 'Modulus rises, but less than with talc because the particles are not platy.', 'Modül artar, ama tanecikler plaka şeklinde olmadığı için talktan daha az.'),
      e('tensile', 'down', 'Tensile strength and elongation tend to drop as loading rises.', 'Dolgu oranı arttıkça çekme dayanımı ve uzama düşme eğilimindedir.'),
      e('impact', 'mixed', 'Fine, coated, well-dispersed grades can keep or even improve impact; coarse or agglomerated grades lower it.', 'İnce, kaplanmış ve iyi dağılmış grade’ler darbeyi koruyabilir hatta iyileştirebilir; iri veya topaklanmış grade’ler düşürür.'),
      e('heat', 'little', 'Small rise in heat deflection temperature.', 'Isıl eğilme sıcaklığında küçük bir artış.'),
      e('density', 'up', 'Clear rise in density; fewer parts per kilogram of compound.', 'Yoğunlukta belirgin artış; kilogram başına daha az parça.'),
      e('processing', 'mixed', 'Can raise thermal conductivity and speed cooling; very high loadings reduce flow.', 'Isıl iletkenliği artırıp soğumayı hızlandırabilir; çok yüksek oranlar akışı düşürür.'),
      e('dimensional', 'up', 'Lower shrinkage and more isotropic behaviour than fibre fillers.', 'Elyaf dolgulara göre daha düşük ve yönden bağımsız çekme.'),
      e('chemical', 'down', 'Reacts with acids; not for parts in contact with acidic media.', 'Asitlerle reaksiyona girer; asidik ortamla temas eden parçalar için uygun değildir.'),
    ],
    dependsOn: bi(
      ['Particle size and surface coating (e.g. stearic acid treatment)', 'Loading', 'Dispersion, often via a filler masterbatch', 'Moisture content of the filler'],
      ['Tane boyutu ve yüzey kaplaması (örneğin stearik asit işlemi)', 'Dolgu oranı', 'Dağılım, çoğunlukla dolgu masterbatch’i ile', 'Dolgunun nem içeriği'],
    ),
    watchOut: bi(
      ['Real cost saving must be checked per part volume, not per kilogram, because density rises', 'Moisture in the filler causes bubbles and streaks', 'Agglomerates cause holes in film and weak spots', 'Acid sensitivity'],
      ['Yoğunluk arttığı için gerçek tasarruf kilogram başına değil parça hacmi başına kontrol edilmeli', 'Dolgudaki nem kabarcık ve çizgilere neden olur', 'Topaklar filmde delik ve zayıf noktalara yol açar', 'Asit hassasiyeti'],
    ),
    typicalPolymers: ['pp', 'hdpe', 'ldpe', 'lldpe', 'pvc', 'unsaturated-polyester'],
    relatedTests: ['ash-content', 'density', 'tensile', 'izod'],
    relatedCalculators: ['calcium-carbonate', 'filler', 'density', 'masterbatch'],
    relatedTerms: ['filler', 'masterbatch'],
  },
  {
    slug: 'epdm-modifier', group: 'impact_modifier', review: d,
    name: { en: 'EPDM / EPR rubber as impact modifier', tr: 'Darbe modifiyeri olarak EPDM / EPR kauçuk' },
    summary: {
      en: 'Ethylene–propylene rubbers are blended into polypropylene to make it tougher, especially at low temperature. The rubber forms small dispersed domains that stop cracks from running through the part.',
      tr: 'Etilen–propilen kauçuklar polipropilene karıştırılarak özellikle düşük sıcaklıkta daha tok hale getirilir. Kauçuk küçük dağılmış bölgeler oluşturur ve çatlakların parça boyunca ilerlemesini durdurur.',
    },
    whyUsed: bi(
      ['Cold impact resistance of PP bumpers and exterior trim', 'Base for TPO (thermoplastic polyolefin) compounds', 'Balance stiffness lost to rubber with talc'],
      ['PP tampon ve dış trimlerde soğuk darbe dayanımı', 'TPO (termoplastik poliolefin) kompaundlarının temeli', 'Kauçuk nedeniyle kaybolan rijitliği talk ile dengelemek'],
    ),
    effects: [
      e('stiffness', 'down', 'Modulus drops as rubber content rises.', 'Kauçuk oranı arttıkça modül düşer.'),
      e('tensile', 'down', 'Yield strength drops; elongation usually rises.', 'Akma dayanımı düşer; uzama genellikle artar.'),
      e('impact', 'up', 'Strong improvement in notched and low-temperature impact; the main reason to add it.', 'Çentikli ve düşük sıcaklık darbe dayanımında güçlü iyileşme; eklenmesinin ana nedeni.'),
      e('heat', 'down', 'Heat deflection temperature drops.', 'Isıl eğilme sıcaklığı düşer.'),
      e('density', 'little', 'Close to PP, little change.', 'PP’ye yakındır, az değişim.'),
      e('processing', 'mixed', 'Melt viscosity can rise; the rubber domain size depends on mixing.', 'Eriyik viskozitesi artabilir; kauçuk faz boyutu karışıma bağlıdır.'),
      e('dimensional', 'mixed', 'Shrinkage behaviour changes; often tuned together with mineral fillers.', 'Çekme davranışı değişir; genellikle mineral dolgularla birlikte ayarlanır.'),
      e('chemical', 'little', 'Similar to PP; rubber phase can swell in some oils and solvents.', 'PP’ye benzer; kauçuk faz bazı yağ ve çözücülerde şişebilir.'),
    ],
    dependsOn: bi(
      ['Rubber type, ethylene content and viscosity', 'Rubber content', 'Domain size and dispersion from compounding', 'Moulding conditions that orient or coalesce the rubber'],
      ['Kauçuk tipi, etilen içeriği ve viskozitesi', 'Kauçuk oranı', 'Kompaundlamada oluşan faz boyutu ve dağılım', 'Kauçuğu yönlendiren veya birleştiren kalıplama koşulları'],
    ),
    watchOut: bi(
      ['Stiffness and heat resistance trade-off', 'Paint adhesion on TPO may need surface treatment', 'Poor dispersion gives inconsistent impact results'],
      ['Rijitlik ve ısı direnci ile denge kurmak gerekir', 'TPO’da boya yapışması yüzey işlemi gerektirebilir', 'Kötü dağılım tutarsız darbe sonuçları verir'],
    ),
    typicalPolymers: ['pp', 'hdpe'],
    relatedTests: ['izod', 'charpy', 'flexural', 'mfi-mfr', 'sem'],
    relatedCalculators: ['formulation', 'batch'],
    relatedTerms: [],
  },
  {
    slug: 'eva', group: 'impact_modifier', review: d,
    name: { en: 'EVA (ethylene–vinyl acetate)', tr: 'EVA (etilen–vinil asetat)' },
    summary: {
      en: 'EVA copolymers are soft, flexible and polar compared with polyethylene. They are blended into polyolefins for flexibility and toughness, and are widely used as carrier resins for masterbatches and as the base of hot-melt adhesives.',
      tr: 'EVA kopolimerleri polietilene göre yumuşak, esnek ve polardır. Esneklik ve tokluk için poliolefinlere karıştırılır; masterbatch taşıyıcı reçinesi ve sıcak eriyik yapıştırıcıların temeli olarak yaygın kullanılır.',
    },
    whyUsed: bi(
      ['Flexibility and toughness in PE films and cable compounds', 'Carrier for colour and additive masterbatches', 'Better filler acceptance in highly filled (for example flame-retardant) cable compounds'],
      ['PE filmlerde ve kablo kompaundlarında esneklik ve tokluk', 'Renk ve katkı masterbatch’leri için taşıyıcı', 'Yüksek dolgulu (örneğin alev geciktirici) kablo kompaundlarında dolguyu daha iyi kabul etme'],
    ),
    effects: [
      e('stiffness', 'down', 'Makes the blend softer and more flexible.', 'Karışımı daha yumuşak ve esnek yapar.'),
      e('tensile', 'mixed', 'Strength may drop while elongation rises.', 'Dayanım düşebilirken uzama artar.'),
      e('impact', 'up', 'Toughness and low-temperature flexibility improve.', 'Tokluk ve düşük sıcaklık esnekliği iyileşir.'),
      e('heat', 'down', 'Lower softening point; less heat resistant.', 'Daha düşük yumuşama noktası; ısıya daha az dayanıklı.'),
      e('density', 'little', 'Small change.', 'Küçük değişim.'),
      e('processing', 'mixed', 'Lower processing temperatures needed; acetic acid can be released if overheated.', 'Daha düşük işleme sıcaklıkları gerekir; aşırı ısınırsa asetik asit açığa çıkabilir.'),
      e('dimensional', 'little', 'Minor effect at low additions.', 'Düşük ilavelerde küçük etki.'),
      e('chemical', 'mixed', 'More polar: better adhesion and filler wetting, but different solvent resistance from PE.', 'Daha polar: daha iyi yapışma ve dolgu ıslatma, ama PE’den farklı çözücü direnci.'),
    ],
    dependsOn: bi(
      ['Vinyl acetate content of the EVA grade', 'Amount added', 'Compatibility with the base polymer', 'Processing temperature'],
      ['EVA grade’inin vinil asetat içeriği', 'Eklenen miktar', 'Ana polimerle uyum', 'İşleme sıcaklığı'],
    ),
    watchOut: bi(
      ['Thermal degradation releases acetic acid: corrosion and odour', 'Blocking (sticking) of films', 'Masterbatch carrier must be compatible with the end polymer'],
      ['Isıl bozunma asetik asit açığa çıkarır: korozyon ve koku', 'Filmlerde yapışma (blocking)', 'Masterbatch taşıyıcısı son polimerle uyumlu olmalı'],
    ),
    typicalPolymers: ['ldpe', 'lldpe', 'hdpe', 'pp'],
    relatedTests: ['shore-a', 'mfi-mfr', 'dsc', 'tensile'],
    relatedCalculators: ['masterbatch', 'formulation'],
    relatedTerms: ['carrier-resin', 'masterbatch'],
  },
  {
    slug: 'impact-modifiers', group: 'impact_modifier', review: d,
    name: { en: 'Impact modifiers (general)', tr: 'Darbe modifiyerleri (genel)' },
    summary: {
      en: 'Impact modifiers are rubbery additives that make brittle polymers tougher. Families include polyolefin elastomers, styrenic block copolymers, core–shell acrylic or MBS particles and functionalised (grafted) rubbers. The right type depends on the base polymer.',
      tr: 'Darbe modifiyerleri, kırılgan polimerleri daha tok hale getiren kauçuksu katkılardır. Poliolefin elastomerleri, stirenik blok kopolimerler, çekirdek–kabuk akrilik veya MBS tanecikler ve fonksiyonelleştirilmiş (aşılanmış) kauçuklar başlıca ailelerdir. Doğru tip ana polimere bağlıdır.',
    },
    whyUsed: bi(
      ['Toughen PP, PA, PBT, PC blends, PVC and PLA', 'Improve low-temperature impact', 'Compensate the toughness lost when adding fillers or recycled material'],
      ['PP, PA, PBT, PC karışımları, PVC ve PLA’yı toklaştırmak', 'Düşük sıcaklık darbe dayanımını iyileştirmek', 'Dolgu veya geri dönüşüm malzemesi eklerken kaybolan tokluğu telafi etmek'],
    ),
    effects: [
      e('stiffness', 'down', 'Almost always lowers modulus.', 'Neredeyse her zaman modülü düşürür.'),
      e('tensile', 'down', 'Lowers yield strength; elongation usually rises.', 'Akma dayanımını düşürür; uzama genellikle artar.'),
      e('impact', 'up', 'Main purpose; works only when the rubber is well dispersed and bonded to the matrix.', 'Ana amaçtır; kauçuk iyi dağılmış ve matrise bağlanmışsa işe yarar.'),
      e('heat', 'down', 'Heat resistance usually drops.', 'Isı direnci genellikle düşer.'),
      e('density', 'little', 'Usually small change.', 'Genellikle küçük değişim.'),
      e('processing', 'mixed', 'Viscosity may rise; reactive grades can change flow noticeably.', 'Viskozite artabilir; reaktif grade’ler akışı belirgin şekilde değiştirebilir.'),
      e('dimensional', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('chemical', 'mixed', 'The rubber phase can be the weak point against some oils or solvents.', 'Kauçuk faz bazı yağ veya çözücülere karşı zayıf nokta olabilir.'),
    ],
    dependsOn: bi(
      ['Choosing a modifier family that suits the base polymer (polar vs non-polar)', 'Functional groups (for example maleic anhydride grafts for polyamides)', 'Loading, particle size and dispersion', 'Moisture and processing temperature'],
      ['Ana polimere uygun modifiyer ailesi seçimi (polar ve apolar)', 'Fonksiyonel gruplar (örneğin poliamidler için maleik anhidrit aşılı)', 'Oran, tane boyutu ve dağılım', 'Nem ve işleme sıcaklığı'],
    ),
    watchOut: bi(
      ['Ductile–brittle transition: a small change can flip the failure mode', 'Loss of stiffness and heat resistance', 'Some modifiers reduce transparency or weathering resistance'],
      ['Sünek–gevrek geçiş: küçük bir değişiklik kırılma şeklini değiştirebilir', 'Rijitlik ve ısı direnci kaybı', 'Bazı modifiyerler şeffaflığı veya hava koşullarına dayanımı azaltır'],
    ),
    typicalPolymers: ['pp', 'pa6', 'pa66', 'pbt', 'pc', 'pvc', 'pla', 'pet', 'pom'],
    relatedTests: ['izod', 'charpy', 'flexural', 'sem', 'dsc'],
    relatedCalculators: ['formulation'],
    relatedTerms: ['compatibilizer'],
  },
  {
    slug: 'compatibilizers', group: 'compatibilizer', review: d,
    name: { en: 'Compatibilizers', tr: 'Uyumlaştırıcılar' },
    summary: {
      en: 'Most polymer pairs do not mix; their blends separate into coarse phases with weak interfaces. Compatibilizers sit at the interface, shrink the dispersed phase and bond the phases together. They are also used to couple fillers and fibres to polyolefins.',
      tr: 'Polimer çiftlerinin çoğu birbirine karışmaz; karışımları zayıf arayüzlü iri fazlara ayrılır. Uyumlaştırıcılar arayüzde konumlanır, dağılmış fazı küçültür ve fazları birbirine bağlar. Dolgu ve elyafları poliolefinlere bağlamak için de kullanılır.',
    },
    whyUsed: bi(
      ['Make blends such as PP/PA, PA/ABS or PC/ABS behave as one material', 'Recover properties of mixed recycled plastics', 'Couple glass fibre or natural fibres to PP (maleic-anhydride-grafted PP)'],
      ['PP/PA, PA/ABS veya PC/ABS gibi karışımların tek malzeme gibi davranmasını sağlamak', 'Karışık geri dönüşüm plastiklerinin özelliklerini geri kazandırmak', 'Cam elyaf veya doğal elyafları PP’ye bağlamak (maleik anhidrit aşılı PP)'],
    ),
    effects: [
      e('stiffness', 'mixed', 'Depends on the blend; mainly improves consistency.', 'Karışıma bağlıdır; asıl olarak tutarlılığı iyileştirir.'),
      e('tensile', 'up', 'Better stress transfer between phases raises strength and elongation compared with the uncompatibilised blend.', 'Fazlar arası daha iyi gerilme aktarımı, uyumlaştırılmamış karışıma göre dayanım ve uzamayı artırır.'),
      e('impact', 'up', 'Usually the biggest gain: no delamination at weak interfaces.', 'Genellikle en büyük kazanç: zayıf arayüzlerde katmanlaşma olmaz.'),
      e('heat', 'little', 'Mostly set by the blend partners.', 'Çoğunlukla karışım bileşenleri belirler.'),
      e('density', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('processing', 'mixed', 'Reactive compatibilizers can raise viscosity; morphology depends on mixing.', 'Reaktif uyumlaştırıcılar viskoziteyi artırabilir; morfoloji karışıma bağlıdır.'),
      e('dimensional', 'up', 'More stable morphology gives more repeatable parts.', 'Daha kararlı morfoloji daha tekrarlanabilir parçalar verir.'),
      e('chemical', 'little', 'Set by the blend partners.', 'Karışım bileşenleri belirler.'),
    ],
    dependsOn: bi(
      ['Matching the chemistry to both phases (graft or block type, functional group)', 'Amount: too little leaves coarse phases, too much can soften the blend', 'Mixing intensity and residence time for reactive types', 'Moisture for polyamide-containing blends'],
      ['Kimyanın her iki faza uygun olması (aşı veya blok tipi, fonksiyonel grup)', 'Miktar: az olursa fazlar iri kalır, fazlası karışımı yumuşatabilir', 'Reaktif tiplerde karıştırma şiddeti ve kalış süresi', 'Poliamid içeren karışımlarda nem'],
    ),
    watchOut: bi(
      ['No universal compatibilizer: each blend needs its own', 'Morphology can coarsen again on reprocessing', 'Check results with microscopy, not only with mechanical tests'],
      ['Evrensel uyumlaştırıcı yoktur: her karışım kendi uyumlaştırıcısını ister', 'Yeniden işlemede morfoloji tekrar irileşebilir', 'Sonuçları sadece mekanik testle değil mikroskopla da kontrol edin'],
    ),
    typicalPolymers: ['pp', 'pa6', 'pa66', 'abs', 'pc', 'hdpe', 'pet'],
    relatedTests: ['sem', 'izod', 'tensile', 'dsc'],
    relatedCalculators: ['formulation'],
    relatedTerms: ['compatibilizer', 'coupling-agent'],
  },
  {
    slug: 'antioxidants', group: 'stabilizer', review: d,
    name: { en: 'Antioxidants (heat stabilisers)', tr: 'Antioksidanlar (ısı stabilizanları)' },
    summary: {
      en: 'Antioxidants slow down oxidation of the polymer during processing and in service. Primary antioxidants (typically hindered phenols) trap radicals; secondary ones (typically phosphites, thioesters) break down hydroperoxides. They are usually used together.',
      tr: 'Antioksidanlar polimerin işleme sırasında ve kullanımda oksitlenmesini yavaşlatır. Birincil antioksidanlar (tipik olarak engelli fenoller) radikalleri yakalar; ikincil olanlar (tipik olarak fosfitler, tiyoesterler) hidroperoksitleri parçalar. Genellikle birlikte kullanılır.',
    },
    whyUsed: bi(
      ['Protect the melt during compounding and moulding', 'Extend service life at elevated temperature', 'Restabilise recycled material whose original stabilisers are consumed'],
      ['Kompaundlama ve kalıplama sırasında eriyiği korumak', 'Yüksek sıcaklıkta kullanım ömrünü uzatmak', 'Orijinal stabilizanları tükenmiş geri dönüşüm malzemesini yeniden stabilize etmek'],
    ),
    effects: [
      e('stiffness', 'little', 'No direct effect.', 'Doğrudan etkisi yok.'),
      e('tensile', 'little', 'Helps keep mechanical properties after ageing rather than changing them.', 'Mekanik özellikleri değiştirmekten çok yaşlanmadan sonra korunmalarına yardım eder.'),
      e('impact', 'little', 'Indirect: prevents embrittlement from oxidation.', 'Dolaylı: oksidasyon kaynaklı gevrekleşmeyi önler.'),
      e('heat', 'up', 'Longer resistance to heat ageing (long-term thermal stability).', 'Isıl yaşlanmaya daha uzun dayanım (uzun süreli ısıl kararlılık).'),
      e('density', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('processing', 'up', 'More stable melt flow; less chain scission or crosslinking during processing.', 'Daha kararlı eriyik akışı; işleme sırasında daha az zincir kopması veya çapraz bağlanma.'),
      e('dimensional', 'little', 'No direct effect.', 'Doğrudan etkisi yok.'),
      e('chemical', 'little', 'Can be extracted by some liquids, which shortens protection.', 'Bazı sıvılarla ekstrakte olabilir; bu koruma süresini kısaltır.'),
    ],
    dependsOn: bi(
      ['Antioxidant type and the primary/secondary combination', 'Amount and how much is consumed in processing', 'Interaction with fillers, pigments and metal contamination', 'Service temperature and contact media'],
      ['Antioksidan tipi ve birincil/ikincil kombinasyonu', 'Miktar ve proseste ne kadarının tükendiği', 'Dolgu, pigment ve metal kontaminasyonu ile etkileşim', 'Kullanım sıcaklığı ve temas ortamı'],
    ),
    watchOut: bi(
      ['Discolouration (yellowing, pinking) from some phenolic antioxidants with gas fumes or other additives', 'Blooming to the surface at too high levels', 'Food-contact and regulatory status of each grade', 'Copper and other metals accelerate oxidation: metal deactivators may be needed'],
      ['Bazı fenolik antioksidanlarda gaz dumanı veya diğer katkılarla renk değişimi (sararma, pembeleşme)', 'Fazla miktarda yüzeye göç (blooming)', 'Her grade’in gıda teması ve mevzuat durumu', 'Bakır ve diğer metaller oksidasyonu hızlandırır: metal deaktivatörü gerekebilir'],
    ),
    typicalPolymers: ['pp', 'hdpe', 'ldpe', 'lldpe', 'abs', 'pa6', 'pa66', 'pom', 'tpe'],
    relatedTests: ['dsc', 'mfi-mfr', 'color-measurement', 'tga'],
    relatedCalculators: ['masterbatch', 'formulation'],
    relatedTerms: ['antioxidant'],
  },
  {
    slug: 'uv-stabilizers', group: 'stabilizer', review: d,
    name: { en: 'UV stabilisers', tr: 'UV stabilizanları' },
    summary: {
      en: 'Sunlight breaks polymer chains at the surface, which leads to chalking, colour change, cracking and loss of strength. UV absorbers take up the radiation, and hindered amine light stabilisers (HALS) trap the radicals it creates. Carbon black is also a very effective UV screen.',
      tr: 'Güneş ışığı yüzeydeki polimer zincirlerini koparır; bu tebeşirlenme, renk değişimi, çatlama ve dayanım kaybına yol açar. UV absorplayıcılar ışınımı soğurur, engelli amin ışık stabilizanları (HALS) ise oluşan radikalleri yakalar. Karbon siyahı da çok etkili bir UV perdesidir.',
    },
    whyUsed: bi(
      ['Outdoor parts: furniture, agricultural film, automotive exterior, pipes above ground', 'Keep colour and gloss', 'Slow down embrittlement of polyolefins outdoors'],
      ['Dış mekân parçaları: bahçe mobilyası, tarım filmi, otomotiv dış parçaları, toprak üstü borular', 'Renk ve parlaklığı korumak', 'Poliolefinlerin dış ortamda gevrekleşmesini yavaşlatmak'],
    ),
    effects: [
      e('stiffness', 'little', 'No direct effect.', 'Doğrudan etkisi yok.'),
      e('tensile', 'little', 'Keeps tensile properties longer outdoors rather than changing them.', 'Çekme özelliklerini değiştirmekten çok dış ortamda daha uzun korur.'),
      e('impact', 'little', 'Indirect: delays surface cracking that starts brittle failure.', 'Dolaylı: gevrek kırılmayı başlatan yüzey çatlaklarını geciktirir.'),
      e('heat', 'little', 'Some HALS also help long-term heat stability.', 'Bazı HALS türleri uzun süreli ısıl kararlılığa da katkı verir.'),
      e('density', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('processing', 'little', 'Usually added via masterbatch; little effect on flow.', 'Genellikle masterbatch ile eklenir; akışa etkisi az.'),
      e('dimensional', 'little', 'No direct effect.', 'Doğrudan etkisi yok.'),
      e('chemical', 'mixed', 'Some HALS are deactivated by acids, for example in agricultural film exposed to pesticides.', 'Bazı HALS türleri asitlerle etkisizleşir, örneğin pestisitlere maruz tarım filminde.'),
    ],
    dependsOn: bi(
      ['Stabiliser type and combination (absorber, HALS, pigments)', 'Part thickness: absorbers protect thick parts better than thin films', 'Climate and exposure', 'Pigments and fillers that absorb or interact'],
      ['Stabilizan tipi ve kombinasyonu (absorplayıcı, HALS, pigmentler)', 'Parça kalınlığı: absorplayıcılar kalın parçaları ince filmlerden daha iyi korur', 'İklim ve maruziyet', 'Işığı soğuran veya etkileşen pigment ve dolgular'],
    ),
    watchOut: bi(
      ['Accelerated weathering only ranks materials; it does not predict real lifetime exactly', 'Some HALS interact badly with acidic flame retardants or halogen sources', 'Light colours need more protection than black'],
      ['Hızlandırılmış yaşlandırma malzemeleri sadece sıralar; gerçek ömrü tam olarak öngörmez', 'Bazı HALS türleri asidik alev geciktiriciler veya halojen kaynaklarıyla kötü etkileşir', 'Açık renkler siyaha göre daha fazla koruma ister'],
    ),
    typicalPolymers: ['pp', 'hdpe', 'ldpe', 'lldpe', 'pc', 'abs', 'pmma', 'pvc', 'tpu'],
    relatedTests: ['color-measurement', 'tensile', 'ftir'],
    relatedCalculators: ['masterbatch'],
    relatedTerms: ['uv-stabilizer'],
  },
  {
    slug: 'flame-retardants', group: 'flame_retardant', review: d,
    name: { en: 'Flame retardants', tr: 'Alev geciktiriciler' },
    summary: {
      en: 'Flame retardants make a polymer harder to ignite and slow down flame spread. Main families are halogenated systems (often with an antimony synergist), phosphorus-based systems, mineral hydroxides (aluminium and magnesium hydroxide) and intumescent systems that form a protective char.',
      tr: 'Alev geciktiriciler polimerin tutuşmasını zorlaştırır ve alevin yayılmasını yavaşlatır. Başlıca aileler halojenli sistemler (çoğunlukla antimon sinerjisti ile), fosfor bazlı sistemler, mineral hidroksitler (alüminyum ve magnezyum hidroksit) ve koruyucu kömürleşmiş tabaka oluşturan şişen (intumesan) sistemlerdir.',
    },
    whyUsed: bi(
      ['Electrical and electronic housings and connectors', 'Cables and building products', 'Transport interiors with fire safety requirements'],
      ['Elektrik ve elektronik muhafazalar ve konnektörler', 'Kablolar ve yapı ürünleri', 'Yangın güvenliği gereksinimi olan taşıt iç mekânları'],
    ),
    effects: [
      e('stiffness', 'mixed', 'Mineral flame retardants at high loading raise stiffness; others have smaller effects.', 'Yüksek oranlı mineral alev geciktiriciler rijitliği artırır; diğerlerinin etkisi daha küçüktür.'),
      e('tensile', 'down', 'Strength and especially elongation often drop at the high loadings needed.', 'Gereken yüksek oranlarda dayanım ve özellikle uzama sıklıkla düşer.'),
      e('impact', 'down', 'Impact usually drops; impact modifiers are often added.', 'Darbe genellikle düşer; sıklıkla darbe modifiyeri eklenir.'),
      e('heat', 'mixed', 'Better fire behaviour, but some systems lower the heat deflection temperature or limit processing temperature.', 'Yanma davranışı iyileşir, ama bazı sistemler ısıl eğilme sıcaklığını düşürür veya işleme sıcaklığını sınırlar.'),
      e('density', 'up', 'Usually rises, strongly with mineral hydroxides.', 'Genellikle artar; mineral hidroksitlerde belirgin şekilde.'),
      e('processing', 'down', 'Narrow processing window: mineral hydroxides release water and some systems decompose if overheated.', 'Dar işleme penceresi: mineral hidroksitler su açığa çıkarır, bazı sistemler aşırı ısınırsa bozunur.'),
      e('dimensional', 'little', 'Depends on loading and type.', 'Oran ve tipe bağlıdır.'),
      e('chemical', 'mixed', 'Some flame retardants can migrate, bloom or hydrolyse.', 'Bazı alev geciktiriciler göç edebilir, yüzeye çıkabilir veya hidrolize olabilir.'),
    ],
    dependsOn: bi(
      ['Choosing a system matched to the base polymer', 'Loading and synergists', 'Part thickness (fire tests are thickness-dependent)', 'Dispersion and processing temperature'],
      ['Ana polimere uygun sistem seçimi', 'Oran ve sinerjistler', 'Parça kalınlığı (yangın testleri kalınlığa bağlıdır)', 'Dağılım ve işleme sıcaklığı'],
    ),
    watchOut: bi(
      ['Fire classification belongs to a tested material at a stated thickness: never assume it for a new formulation', 'Regulatory restrictions on some halogenated flame retardants', 'Corrosion of moulds and screws, smoke and toxicity', 'Recycled material containing flame retardants needs special handling'],
      ['Yangın sınıfı belirli bir kalınlıkta test edilmiş malzemeye aittir: yeni bir formülasyon için asla varsaymayın', 'Bazı halojenli alev geciktiricilere mevzuat kısıtlamaları', 'Kalıp ve vidalarda korozyon, duman ve toksisite', 'Alev geciktirici içeren geri dönüşüm malzemesi özel işlem gerektirir'],
    ),
    typicalPolymers: ['pa6', 'pa66', 'pbt', 'pc', 'abs', 'pp', 'hdpe', 'ldpe', 'epoxy', 'unsaturated-polyester'],
    relatedTests: ['tga', 'density', 'tensile', 'izod'],
    relatedCalculators: ['filler', 'formulation'],
    relatedTerms: ['flame-retardant'],
  },
  {
    slug: 'lubricants', group: 'processing', review: d,
    name: { en: 'Lubricants and slip agents', tr: 'Kaydırıcılar ve kayganlaştırıcılar' },
    summary: {
      en: 'Internal lubricants reduce friction between polymer chains and lower melt viscosity; external lubricants reduce sticking between the melt and metal surfaces. Slip and antiblock agents reduce friction and sticking of films. Waxes, metal stearates and fatty amides are common examples.',
      tr: 'İç kaydırıcılar polimer zincirleri arasındaki sürtünmeyi ve eriyik viskozitesini azaltır; dış kaydırıcılar eriyiğin metal yüzeylere yapışmasını azaltır. Kaydırıcı (slip) ve antiblok ajanlar filmlerin sürtünmesini ve birbirine yapışmasını azaltır. Mumlar, metal stearatlar ve yağ asidi amidleri yaygın örneklerdir.',
    },
    whyUsed: bi(
      ['Smoother flow and lower torque in extrusion (especially rigid PVC)', 'Easier mould release and less sticking', 'Film handling: lower friction, no blocking on the roll', 'Better filler and pigment dispersion'],
      ['Ekstrüzyonda daha düzgün akış ve daha düşük tork (özellikle sert PVC)', 'Kalıptan daha kolay ayrılma ve daha az yapışma', 'Film işleme: daha düşük sürtünme, ruloda yapışma olmaması', 'Daha iyi dolgu ve pigment dağılımı'],
    ),
    effects: [
      e('stiffness', 'little', 'No meaningful change at normal levels.', 'Normal seviyelerde anlamlı değişim yok.'),
      e('tensile', 'little', 'Excess can weaken interfaces or weld lines.', 'Fazlası arayüzleri veya birleşme izlerini zayıflatabilir.'),
      e('impact', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('heat', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('density', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('processing', 'up', 'Main purpose: easier flow, release and handling.', 'Ana amaç: daha kolay akış, kalıptan ayrılma ve işleme.'),
      e('dimensional', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('chemical', 'little', 'Can migrate to the surface over time.', 'Zamanla yüzeye göç edebilir.'),
    ],
    dependsOn: bi(
      ['Lubricant type and its compatibility with the polymer', 'Internal/external balance (critical in PVC)', 'Amount', 'Processing temperature and time'],
      ['Kaydırıcı tipi ve polimerle uyumu', 'İç/dış denge (PVC’de kritik)', 'Miktar', 'İşleme sıcaklığı ve süresi'],
    ),
    watchOut: bi(
      ['Too much causes plate-out on tools, screw slip and poor printing, gluing or welding', 'Blooming changes surface feel and appearance', 'Slip agents can interfere with sealing and printing of films'],
      ['Fazlası takımlarda birikme (plate-out), vida kayması ve kötü baskı, yapıştırma veya kaynak yapar', 'Yüzeye göç yüzey hissini ve görünümünü değiştirir', 'Kaydırıcılar filmlerde yapıştırma ve baskıyı engelleyebilir'],
    ),
    typicalPolymers: ['pvc', 'ldpe', 'lldpe', 'hdpe', 'pp', 'ps', 'abs', 'pa6'],
    relatedTests: ['mfi-mfr', 'rheology', 'ftir'],
    relatedCalculators: ['masterbatch', 'formulation'],
    relatedTerms: [],
  },
  {
    slug: 'plasticizers', group: 'plasticizer', review: d,
    name: { en: 'Plasticizers', tr: 'Plastifiyanlar' },
    summary: {
      en: 'Plasticizers are low-volatility liquids or soft solids that sit between polymer chains and make a rigid polymer soft and flexible. PVC is by far the main user: the same resin becomes rigid pipe or soft cable sheath depending on how much plasticizer it contains.',
      tr: 'Plastifiyanlar, polimer zincirleri arasına yerleşerek sert bir polimeri yumuşak ve esnek yapan düşük uçuculuklu sıvılar veya yumuşak katılardır. Ana kullanıcı açık ara PVC’dir: aynı reçine, içerdiği plastifiyan miktarına göre sert boru veya yumuşak kablo kılıfı olur.',
    },
    whyUsed: bi(
      ['Flexible PVC: cable, hoses, flooring, coated fabrics', 'Lower the glass transition temperature for flexibility at room or low temperature', 'Easier processing of some polymers (for example cellulose-based or PLA blends)'],
      ['Esnek PVC: kablo, hortum, yer kaplaması, kaplı kumaş', 'Oda veya düşük sıcaklıkta esneklik için camsı geçiş sıcaklığını düşürmek', 'Bazı polimerlerin (örneğin selüloz bazlı veya PLA karışımları) daha kolay işlenmesi'],
    ),
    effects: [
      e('stiffness', 'down', 'Large drop in modulus and hardness; the main reason to add it.', 'Modül ve sertlikte büyük düşüş; eklenmesinin ana nedeni.'),
      e('tensile', 'down', 'Strength drops; elongation rises strongly.', 'Dayanım düşer; uzama belirgin şekilde artar.'),
      e('impact', 'up', 'Much more flexible and tough, also at lower temperature.', 'Daha düşük sıcaklıkta da çok daha esnek ve tok.'),
      e('heat', 'down', 'Softens at lower temperature; glass transition moves down.', 'Daha düşük sıcaklıkta yumuşar; camsı geçiş aşağı kayar.'),
      e('density', 'mixed', 'Depends on the plasticizer type.', 'Plastifiyan tipine bağlıdır.'),
      e('processing', 'up', 'Lower melt viscosity and processing temperature.', 'Daha düşük eriyik viskozitesi ve işleme sıcaklığı.'),
      e('dimensional', 'down', 'Loss of plasticizer over time causes shrinkage and stiffening.', 'Zamanla plastifiyan kaybı çekme ve sertleşmeye yol açar.'),
      e('chemical', 'down', 'Can be extracted by oils, fuels and solvents, or migrate into contacting materials.', 'Yağlar, yakıtlar ve çözücülerle ekstrakte olabilir veya temas eden malzemelere göç edebilir.'),
    ],
    dependsOn: bi(
      ['Plasticizer family (for example phthalates, non-phthalate alternatives, polymeric types)', 'Amount, usually given in phr', 'Compatibility with the polymer', 'Service temperature and contact media'],
      ['Plastifiyan ailesi (örneğin ftalatlar, ftalat dışı alternatifler, polimerik tipler)', 'Miktar, genellikle phr olarak verilir', 'Polimerle uyum', 'Kullanım sıcaklığı ve temas ortamı'],
    ),
    watchOut: bi(
      ['Regulatory restrictions on some phthalates, especially in toys, medical and food contact', 'Migration: sticky surfaces, staining of contact materials', 'Fogging in car interiors from volatile components'],
      ['Özellikle oyuncak, tıbbi ve gıda teması uygulamalarında bazı ftalatlara mevzuat kısıtlamaları', 'Göç: yapışkan yüzeyler, temas eden malzemelerde lekelenme', 'Uçucu bileşenlerden kaynaklı araç içi buğulanma (fogging)'],
    ),
    typicalPolymers: ['pvc', 'pla', 'nbr', 'tpu'],
    relatedTests: ['shore-a', 'tensile', 'dsc', 'tga'],
    relatedCalculators: ['formulation', 'batch'],
    relatedTerms: ['plasticizer', 'phr'],
  },
  {
    slug: 'processing-aids', group: 'processing', review: d,
    name: { en: 'Processing aids', tr: 'Proses yardımcıları' },
    summary: {
      en: 'Processing aids are added in small amounts to make the melt behave better rather than to change the final properties. Examples are fluoropolymer additives that remove melt fracture in polyolefin film, and acrylic processing aids that help rigid PVC fuse and build melt strength.',
      tr: 'Proses yardımcıları son özellikleri değiştirmekten çok eriyiğin daha iyi davranması için küçük miktarlarda eklenir. Poliolefin filmde eriyik kırılmasını gideren florlu polimer katkılar ve sert PVC’nin jelleşmesine ve eriyik dayanımı kazanmasına yardım eden akrilik proses yardımcıları örnektir.',
    },
    whyUsed: bi(
      ['Remove sharkskin and melt fracture at high output', 'Reduce die build-up and the need for cleaning stops', 'Faster, more even fusion of PVC dry blends', 'More melt strength for thermoforming or foaming'],
      ['Yüksek kapasitede köpek balığı derisi ve eriyik kırılmasını gidermek', 'Kalıp ağzı birikimini ve temizlik duruşlarını azaltmak', 'PVC kuru karışımlarının daha hızlı ve düzgün jelleşmesi', 'Isıl şekillendirme veya köpükleme için daha fazla eriyik dayanımı'],
    ),
    effects: [
      e('stiffness', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('tensile', 'little', 'Better fusion in PVC can improve properties indirectly.', 'PVC’de daha iyi jelleşme özellikleri dolaylı olarak iyileştirebilir.'),
      e('impact', 'little', 'Indirect only.', 'Sadece dolaylı.'),
      e('heat', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('density', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
      e('processing', 'up', 'Main purpose: wider and more stable processing window.', 'Ana amaç: daha geniş ve kararlı işleme penceresi.'),
      e('dimensional', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('chemical', 'little', 'No meaningful change.', 'Anlamlı değişim yok.'),
    ],
    dependsOn: bi(
      ['Type matched to the polymer and process', 'Conditioning time: fluoropolymer aids need time to coat the die', 'Interaction with fillers and antiblock agents that can scrub them off'],
      ['Polimer ve prosese uygun tip', 'Şartlanma süresi: florlu yardımcıların kalıbı kaplaması zaman alır', 'Onları sıyırabilen dolgu ve antiblok ajanlarla etkileşim'],
    ),
    watchOut: bi(
      ['Results take time to appear and disappear after a change', 'Regulatory status of some fluorinated additives is changing: check current rules'],
      ['Değişiklikten sonra sonuçların görünmesi ve kaybolması zaman alır', 'Bazı florlu katkıların mevzuat durumu değişiyor: güncel kuralları kontrol edin'],
    ),
    typicalPolymers: ['lldpe', 'ldpe', 'hdpe', 'pp', 'pvc'],
    relatedTests: ['rheology', 'mfi-mfr'],
    relatedCalculators: ['masterbatch'],
    relatedTerms: [],
  },
  {
    slug: 'masterbatches', group: 'colour', review: d,
    name: { en: 'Masterbatches', tr: 'Masterbatch’ler' },
    summary: {
      en: 'A masterbatch is a concentrate of pigments or additives in a carrier resin, supplied as pellets. It is dosed into the natural polymer at the machine at a let-down ratio, which is cleaner and easier than handling powders.',
      tr: 'Masterbatch, pigment veya katkıların taşıyıcı reçine içinde granül halinde hazırlanmış konsantresidir. Makinede doğal polimere belirli bir seyreltme (let-down) oranında dozajlanır; toz kullanmaktan daha temiz ve kolaydır.',
    },
    whyUsed: bi(
      ['Colour natural resin at the machine', 'Add UV, antistatic, slip, antiblock, flame-retardant or other additives without compounding', 'White and black masterbatches for opacity and UV protection', 'Filler masterbatches (for example CaCO₃) in film and injection moulding'],
      ['Doğal reçineyi makinede renklendirmek', 'Kompaundlama yapmadan UV, antistatik, kaydırıcı, antiblok, alev geciktirici veya diğer katkıları eklemek', 'Opaklık ve UV koruması için beyaz ve siyah masterbatch’ler', 'Film ve enjeksiyonda dolgu masterbatch’leri (örneğin CaCO₃)'],
    ),
    effects: [
      e('stiffness', 'little', 'Small at usual let-down ratios; filler masterbatches act like the filler they carry.', 'Olağan seyreltme oranlarında küçük; dolgu masterbatch’leri taşıdıkları dolgu gibi davranır.'),
      e('tensile', 'little', 'Small if the carrier is compatible; an incompatible carrier can weaken parts.', 'Taşıyıcı uyumluysa küçük; uyumsuz taşıyıcı parçaları zayıflatabilir.'),
      e('impact', 'mixed', 'Some pigments (and poorly dispersed ones) can reduce impact.', 'Bazı pigmentler (ve kötü dağılmış olanlar) darbeyi azaltabilir.'),
      e('heat', 'little', 'Usually minor.', 'Genellikle küçük.'),
      e('density', 'mixed', 'Pigment and filler masterbatches can raise density slightly.', 'Pigment ve dolgu masterbatch’leri yoğunluğu biraz artırabilir.'),
      e('processing', 'mixed', 'Carrier flow and melting behaviour must suit the process.', 'Taşıyıcının akışı ve erime davranışı prosese uygun olmalı.'),
      e('dimensional', 'mixed', 'Some pigments nucleate semi-crystalline polymers and change shrinkage and warpage by colour.', 'Bazı pigmentler yarı kristalin polimerleri çekirdeklendirir; çekme ve çarpılma renge göre değişir.'),
      e('chemical', 'little', 'Set by the base polymer.', 'Ana polimer belirler.'),
    ],
    dependsOn: bi(
      ['Let-down ratio and dosing accuracy', 'Carrier resin compatibility with the end polymer', 'Pigment loading and dispersion quality', 'Mixing in the screw (back pressure, screw design)'],
      ['Seyreltme oranı ve dozaj hassasiyeti', 'Taşıyıcı reçinenin son polimerle uyumu', 'Pigment oranı ve dağılım kalitesi', 'Vidada karışım (geri basınç, vida tasarımı)'],
    ),
    watchOut: bi(
      ['Streaks and colour variation from poor mixing or dosing drift', 'Colour-dependent warpage in PP, PA and other semi-crystalline polymers', 'Carrier mismatch (for example a PE carrier in an engineering polymer)', 'Real additive content depends on the let-down ratio: calculate it'],
      ['Kötü karışım veya dozaj sapmasından kaynaklı çizgiler ve renk farkı', 'PP, PA ve diğer yarı kristalin polimerlerde renge bağlı çarpılma', 'Taşıyıcı uyumsuzluğu (örneğin mühendislik polimerinde PE taşıyıcı)', 'Gerçek katkı içeriği seyreltme oranına bağlıdır: hesaplayın'],
    ),
    typicalPolymers: ['pp', 'hdpe', 'ldpe', 'lldpe', 'abs', 'ps', 'pa6', 'pc', 'pet'],
    relatedTests: ['color-measurement', 'ash-content', 'mfi-mfr'],
    relatedCalculators: ['masterbatch', 'color', 'batch'],
    relatedTerms: ['masterbatch', 'let-down-ratio', 'carrier-resin'],
  },
];

export const ADDITIVE_GROUPS: AdditiveGuide['group'][] = ['reinforcement', 'filler', 'impact_modifier', 'compatibilizer', 'stabilizer', 'flame_retardant', 'processing', 'plasticizer', 'colour'];
export const EFFECT_AREAS: EffectArea[] = ['stiffness', 'impact', 'tensile', 'heat', 'density', 'processing', 'dimensional', 'chemical'];
