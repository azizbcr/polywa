import type { GlossaryTerm } from './types';
import { QUALITY_GLOSSARY } from './quality-glossary';

const d = 'draft' as const;

export const GLOSSARY: GlossaryTerm[] = [
  // ── Polymer science ────────────────────────────────────────────────
  {
    slug: 'polymer', category: 'polymer_science', review: d,
    term: { en: 'Polymer', tr: 'Polimer' },
    definition: {
      en: 'A large molecule built from many repeating units (monomers) joined by covalent bonds. Plastics, rubbers, fibres and many adhesives are polymer-based materials.',
      tr: 'Çok sayıda tekrarlayan birimin (monomer) kovalent bağlarla birleşmesiyle oluşan büyük molekül. Plastikler, kauçuklar, lifler ve birçok yapıştırıcı polimer esaslı malzemelerdir.',
    },
    related: ['monomer', 'molecular-weight', 'thermoplastic', 'thermoset'],
  },
  {
    slug: 'monomer', category: 'polymer_science', review: d,
    term: { en: 'Monomer', tr: 'Monomer' },
    definition: {
      en: 'The small molecule that reacts with others of its kind (or with a co-monomer) to form a polymer chain, for example ethylene for polyethylene.',
      tr: 'Kendi türüyle (veya bir komonomerle) tepkimeye girerek polimer zincirini oluşturan küçük molekül; örneğin polietilen için etilen.',
    },
    related: ['polymer', 'copolymer'],
  },
  {
    slug: 'copolymer', category: 'polymer_science', review: d,
    term: { en: 'Copolymer', tr: 'Kopolimer' },
    definition: {
      en: 'A polymer made from two or more different monomers. The arrangement can be random, alternating, block or graft, and it strongly affects the properties.',
      tr: 'İki veya daha fazla farklı monomerden oluşan polimer. Diziliş rastgele, ardışık, blok veya aşı (graft) olabilir ve özellikleri belirgin şekilde etkiler.',
    },
    related: ['monomer', 'homopolymer'],
  },
  {
    slug: 'homopolymer', category: 'polymer_science', review: d,
    term: { en: 'Homopolymer', tr: 'Homopolimer' },
    definition: {
      en: 'A polymer made from a single type of monomer, such as PP homopolymer as opposed to PP random or impact copolymer.',
      tr: 'Tek tip monomerden oluşan polimer; örneğin PP random veya darbe kopolimerinin aksine PP homopolimer.',
    },
    related: ['copolymer'],
  },
  {
    slug: 'thermoplastic', category: 'polymer_science', review: d,
    term: { en: 'Thermoplastic', tr: 'Termoplastik' },
    definition: {
      en: 'A polymer that softens or melts when heated and solidifies again on cooling, so it can be reshaped and, in principle, remelted and recycled.',
      tr: 'Isıtıldığında yumuşayan veya eriyen, soğuyunca yeniden katılaşan polimer. Bu nedenle tekrar şekillendirilebilir ve prensipte yeniden eritilip geri dönüştürülebilir.',
    },
    related: ['thermoset', 'amorphous', 'semi-crystalline'],
  },
  {
    slug: 'thermoset', category: 'polymer_science', review: d,
    term: { en: 'Thermoset', tr: 'Termoset' },
    definition: {
      en: 'A polymer that cures into a permanently cross-linked network. Once cured it does not melt; heating eventually degrades it instead.',
      tr: 'Kürlenerek kalıcı çapraz bağlı bir ağ yapısı oluşturan polimer. Kürlendikten sonra erimez; ısıtıldığında sonunda bozunur.',
    },
    related: ['cross-linking', 'curing', 'thermoplastic'],
  },
  {
    slug: 'elastomer', category: 'polymer_science', review: d,
    term: { en: 'Elastomer', tr: 'Elastomer' },
    definition: {
      en: 'A polymer that can be stretched considerably and returns close to its original shape when released. Conventional rubbers are lightly cross-linked; thermoplastic elastomers use physical cross-links instead.',
      tr: 'Önemli ölçüde uzatılabilen ve bırakıldığında başlangıç şekline büyük ölçüde geri dönen polimer. Klasik kauçuklar hafif çapraz bağlıdır; termoplastik elastomerler ise fiziksel çapraz bağlar kullanır.',
    },
    related: ['vulcanization', 'cross-linking'],
  },
  {
    slug: 'amorphous', category: 'polymer_science', review: d,
    term: { en: 'Amorphous polymer', tr: 'Amorf polimer' },
    definition: {
      en: 'A polymer whose chains have no long-range order. Amorphous polymers soften gradually above their glass transition, are often transparent and tend to shrink less and more uniformly than semi-crystalline ones.',
      tr: 'Zincirleri uzun mesafeli bir düzen göstermeyen polimer. Amorf polimerler camsı geçişin üzerinde kademeli olarak yumuşar, çoğu zaman şeffaftır ve yarı kristal polimerlere göre genellikle daha az ve daha düzgün çeker.',
    },
    related: ['semi-crystalline', 'glass-transition-temperature', 'shrinkage'],
  },
  {
    slug: 'semi-crystalline', category: 'polymer_science', review: d,
    term: { en: 'Semi-crystalline polymer', tr: 'Yarı kristal polimer' },
    definition: {
      en: 'A polymer in which part of the chains pack into ordered crystalline regions while the rest stays amorphous. It has a distinct melting point, usually better chemical resistance and higher, less uniform shrinkage.',
      tr: 'Zincirlerin bir kısmının düzenli kristal bölgeler oluşturduğu, geri kalanının amorf kaldığı polimer. Belirgin bir erime noktası vardır; genellikle kimyasal dayanımı daha iyi, çekmesi daha yüksek ve daha az düzgündür.',
    },
    related: ['crystallinity', 'melting-temperature', 'amorphous'],
  },
  {
    slug: 'crystallinity', category: 'polymer_science', review: d,
    term: { en: 'Degree of crystallinity', tr: 'Kristallik derecesi' },
    definition: {
      en: 'The fraction of a semi-crystalline polymer that is crystalline. It depends on the polymer and on its thermal history, especially the cooling rate, and is commonly estimated by DSC.',
      tr: 'Yarı kristal bir polimerin kristal olan kısmının oranı. Polimere ve ısıl geçmişine, özellikle soğuma hızına bağlıdır; genellikle DSC ile tahmin edilir.',
    },
    related: ['semi-crystalline', 'nucleating-agent'],
  },
  {
    slug: 'molecular-weight', category: 'polymer_science', review: d,
    term: { en: 'Molecular weight', tr: 'Molekül ağırlığı' },
    definition: {
      en: 'The mass of the polymer chains, reported as averages (number-average Mn, weight-average Mw) because every sample contains chains of different lengths. Higher molecular weight generally means higher melt viscosity and toughness.',
      tr: 'Polimer zincirlerinin kütlesi. Her numunede farklı uzunlukta zincirler bulunduğundan ortalamalarla (sayıca ortalama Mn, ağırlıkça ortalama Mw) verilir. Daha yüksek molekül ağırlığı genellikle daha yüksek eriyik viskozitesi ve tokluk demektir.',
    },
    related: ['polydispersity', 'melt-flow-rate'],
  },
  {
    slug: 'polydispersity', category: 'polymer_science', review: d,
    term: { en: 'Polydispersity (dispersity)', tr: 'Polidispersite (dağılım indeksi)' },
    definition: {
      en: 'The ratio Mw/Mn, describing how broad the chain-length distribution is. A broad distribution often processes more easily; a narrow one gives more uniform properties.',
      tr: 'Zincir uzunluğu dağılımının genişliğini gösteren Mw/Mn oranı. Geniş dağılım çoğu zaman daha kolay işlenir; dar dağılım daha düzgün özellikler verir.',
    },
    related: ['molecular-weight'],
  },
  {
    slug: 'cross-linking', category: 'polymer_science', review: d,
    term: { en: 'Cross-linking', tr: 'Çapraz bağlanma' },
    definition: {
      en: 'Formation of chemical bonds between polymer chains, turning them into a network. It raises heat and solvent resistance and removes the ability to melt.',
      tr: 'Polimer zincirleri arasında kimyasal bağ oluşarak bir ağ yapısı meydana gelmesi. Isı ve çözücü dayanımını artırır, erime kabiliyetini ortadan kaldırır.',
    },
    related: ['thermoset', 'curing', 'vulcanization'],
  },
  {
    slug: 'curing', category: 'polymer_science', review: d,
    term: { en: 'Curing', tr: 'Kürleme' },
    definition: {
      en: 'The chemical reaction that converts a thermoset resin from liquid or paste into a solid cross-linked part, triggered by heat, a hardener, a catalyst or radiation.',
      tr: 'Bir termoset reçineyi sıvı veya macun halinden katı, çapraz bağlı parçaya dönüştüren kimyasal tepkime. Isı, sertleştirici, katalizör veya ışınım ile başlatılır.',
    },
    related: ['thermoset', 'cross-linking'],
  },
  {
    slug: 'vulcanization', category: 'polymer_science', review: d,
    term: { en: 'Vulcanization', tr: 'Vulkanizasyon' },
    definition: {
      en: 'Cross-linking of rubber, classically with sulphur systems or peroxides, which turns a soft, sticky compound into an elastic product.',
      tr: 'Kauçuğun genellikle kükürt sistemleri veya peroksitlerle çapraz bağlanması. Yumuşak ve yapışkan karışımı elastik bir ürüne dönüştürür.',
    },
    related: ['elastomer', 'cross-linking'],
  },

  // ── Thermal ────────────────────────────────────────────────────────
  {
    slug: 'glass-transition-temperature', category: 'thermal', review: d,
    term: { en: 'Glass transition temperature (Tg)', tr: 'Camsı geçiş sıcaklığı (Tg)' },
    definition: {
      en: 'The temperature range in which the amorphous part of a polymer changes from a hard, glassy state to a soft, rubbery one. Stiffness drops sharply across Tg. It is a range, not a sharp point, and depends on the measurement method and rate.',
      tr: 'Polimerin amorf kısmının sert, camsı halden yumuşak, kauçuksu hale geçtiği sıcaklık aralığı. Tg boyunca rijitlik belirgin şekilde düşer. Keskin bir nokta değil bir aralıktır ve ölçüm yöntemine ve hızına bağlıdır.',
    },
    related: ['melting-temperature', 'amorphous'],
  },
  {
    slug: 'melting-temperature', category: 'thermal', review: d,
    term: { en: 'Melting temperature (Tm)', tr: 'Erime sıcaklığı (Tm)' },
    definition: {
      en: 'The temperature at which the crystalline regions of a semi-crystalline polymer melt. Amorphous polymers have no Tm. Usually taken as the peak of the melting endotherm in DSC.',
      tr: 'Yarı kristal bir polimerin kristal bölgelerinin eridiği sıcaklık. Amorf polimerlerin Tm değeri yoktur. Genellikle DSC erime endoterminin tepe noktası olarak alınır.',
    },
    related: ['glass-transition-temperature', 'semi-crystalline'],
  },
  {
    slug: 'heat-deflection-temperature', category: 'thermal', review: d,
    term: { en: 'Heat deflection temperature (HDT)', tr: 'Isıl eğilme sıcaklığı (HDT)' },
    definition: {
      en: 'The temperature at which a standard test bar deflects by a set amount under a set load while being heated. It is a comparative ranking value, not a maximum service temperature; always report the load used.',
      tr: 'Standart bir test çubuğunun belirli bir yük altında ısıtılırken belirli bir miktar eğildiği sıcaklık. Karşılaştırma amaçlı bir değerdir, azami kullanım sıcaklığı değildir; kullanılan yük mutlaka belirtilmelidir.',
    },
    related: ['vicat-softening-temperature'],
  },
  {
    slug: 'vicat-softening-temperature', category: 'thermal', review: d,
    term: { en: 'Vicat softening temperature', tr: 'Vicat yumuşama sıcaklığı' },
    definition: {
      en: 'The temperature at which a flat-ended needle penetrates a heated specimen to a set depth under a set load. Like HDT, it is used to compare materials, not to set service limits.',
      tr: 'Düz uçlu bir iğnenin belirli bir yük altında ısıtılan numuneye belirli bir derinliğe kadar battığı sıcaklık. HDT gibi malzemeleri karşılaştırmak için kullanılır, kullanım sınırı belirlemek için değil.',
    },
    related: ['heat-deflection-temperature'],
  },
  {
    slug: 'thermal-degradation', category: 'thermal', review: d,
    term: { en: 'Thermal degradation', tr: 'Isıl bozunma' },
    definition: {
      en: 'Breakdown of polymer chains caused by heat, often accelerated by oxygen and residence time. Signs include discolouration, black specks, odour, gas and a change in melt flow.',
      tr: 'Isının, çoğunlukla oksijen ve bekleme süresiyle hızlanan etkisiyle polimer zincirlerinin parçalanması. Belirtileri renk değişimi, siyah noktalar, koku, gaz ve eriyik akışında değişimdir.',
    },
    related: ['antioxidant', 'residence-time'],
  },

  // ── Rheology ───────────────────────────────────────────────────────
  {
    slug: 'melt-flow-rate', category: 'rheology', review: d,
    term: { en: 'Melt flow rate (MFR / MFI)', tr: 'Eriyik akış hızı (MFR / MFI)' },
    definition: {
      en: 'The mass of molten polymer extruded through a standard die in ten minutes at a specified temperature and load. A higher MFR means an easier-flowing, usually lower molecular weight grade. Always quote it with its temperature and load.',
      tr: 'Belirli sıcaklık ve yükte, standart bir kalıptan on dakikada akan eriyik polimer kütlesi. Daha yüksek MFR daha kolay akan, genellikle daha düşük molekül ağırlıklı bir grade demektir. Her zaman sıcaklık ve yük ile birlikte verilmelidir.',
    },
    related: ['viscosity', 'molecular-weight'],
  },
  {
    slug: 'viscosity', category: 'rheology', review: d,
    term: { en: 'Melt viscosity', tr: 'Eriyik viskozitesi' },
    aliases: { en: ['viscosity'], tr: ['viskozite'] },
    definition: {
      en: 'Resistance of the molten polymer to flow. Most polymer melts are shear-thinning: their viscosity falls as the shear rate rises, which is why processing conditions matter as much as the material.',
      tr: 'Eriyik polimerin akmaya karşı direnci. Çoğu polimer eriyiği kayma ile incelir: kayma hızı arttıkça viskozite düşer. Bu yüzden işleme koşulları malzeme kadar önemlidir.',
    },
    related: ['shear-thinning', 'melt-flow-rate'],
  },
  {
    slug: 'shear-thinning', category: 'rheology', review: d,
    term: { en: 'Shear thinning', tr: 'Kayma ile incelme' },
    definition: {
      en: 'The drop in viscosity as shear rate increases. A single-point value such as MFR cannot describe it; a capillary or rotational rheometer is needed.',
      tr: 'Kayma hızı arttıkça viskozitenin düşmesi. MFR gibi tek noktalı bir değer bunu tanımlayamaz; kapiler veya dönel reometre gerekir.',
    },
    related: ['viscosity'],
  },
  {
    slug: 'residence-time', category: 'processing', review: d,
    term: { en: 'Residence time', tr: 'Bekleme süresi (residence time)' },
    definition: {
      en: 'How long the polymer stays molten inside the machine. Long residence times at high temperature promote degradation, especially with heat-sensitive materials such as PVC or POM.',
      tr: 'Polimerin makine içinde eriyik halde kaldığı süre. Yüksek sıcaklıkta uzun bekleme süresi, özellikle PVC veya POM gibi ısıya duyarlı malzemelerde bozunmayı hızlandırır.',
    },
    related: ['thermal-degradation'],
  },

  // ── Testing ────────────────────────────────────────────────────────
  {
    slug: 'tensile-strength', category: 'testing', review: d,
    term: { en: 'Tensile strength', tr: 'Çekme dayanımı' },
    definition: {
      en: 'The maximum stress a specimen withstands in a tensile test. For many plastics, report whether it is the stress at yield or at break, together with the test speed and specimen type.',
      tr: 'Bir numunenin çekme testinde dayandığı en yüksek gerilme. Birçok plastikte bunun akma mı yoksa kopma gerilmesi mi olduğu, test hızı ve numune tipi ile birlikte belirtilmelidir.',
    },
    related: ['yield-stress', 'elongation-at-break', 'tensile-modulus'],
  },
  {
    slug: 'yield-stress', category: 'testing', review: d,
    term: { en: 'Yield stress', tr: 'Akma gerilmesi' },
    definition: {
      en: 'The stress at which a material starts to deform plastically, seen in many thermoplastics as a local maximum on the stress–strain curve.',
      tr: 'Malzemenin plastik olarak şekil değiştirmeye başladığı gerilme. Birçok termoplastikte gerilme–uzama eğrisinde yerel bir tepe olarak görülür.',
    },
    related: ['tensile-strength'],
  },
  {
    slug: 'elongation-at-break', category: 'testing', review: d,
    term: { en: 'Elongation at break', tr: 'Kopma uzaması' },
    definition: {
      en: 'The strain at which a tensile specimen breaks, expressed as a percentage of its original gauge length. It indicates ductility but is very sensitive to defects and test speed.',
      tr: 'Çekme numunesinin koptuğu andaki uzama; başlangıç ölçü boyunun yüzdesi olarak ifade edilir. Sünekliği gösterir ancak kusurlara ve test hızına çok duyarlıdır.',
    },
    related: ['tensile-strength'],
  },
  {
    slug: 'tensile-modulus', category: 'testing', review: d,
    term: { en: 'Tensile modulus (Young’s modulus)', tr: 'Çekme modülü (Young modülü)' },
    definition: {
      en: 'The stiffness of a material: the slope of the initial, linear part of the stress–strain curve. For polymers it depends on temperature, strain rate and, for hygroscopic materials, moisture content.',
      tr: 'Malzemenin rijitliği: gerilme–uzama eğrisinin başlangıçtaki doğrusal kısmının eğimi. Polimerlerde sıcaklığa, deformasyon hızına ve nem çeken malzemelerde nem içeriğine bağlıdır.',
    },
    related: ['flexural-modulus'],
  },
  {
    slug: 'flexural-modulus', category: 'testing', review: d,
    term: { en: 'Flexural modulus', tr: 'Eğilme modülü' },
    definition: {
      en: 'Stiffness measured in bending. It is often the stiffness value quoted on datasheets and is generally close to, but not the same as, the tensile modulus.',
      tr: 'Eğilmede ölçülen rijitlik. Teknik föylerde sıkça verilen rijitlik değeridir; genellikle çekme modülüne yakındır ama onunla aynı değildir.',
    },
    related: ['tensile-modulus'],
  },
  {
    slug: 'impact-strength', category: 'testing', review: d,
    term: { en: 'Impact strength', tr: 'Darbe dayanımı' },
    definition: {
      en: 'The energy a specimen absorbs when broken by a sudden blow, as in Izod or Charpy tests. Notched and unnotched results are not comparable, and neither are Izod and Charpy values.',
      tr: 'Bir numunenin ani bir darbeyle kırılırken soğurduğu enerji; Izod veya Charpy testlerinde ölçülür. Çentikli ve çentiksiz sonuçlar birbiriyle, Izod ve Charpy değerleri de birbiriyle karşılaştırılamaz.',
    },
    related: ['notch-sensitivity'],
  },
  {
    slug: 'notch-sensitivity', category: 'testing', review: d,
    term: { en: 'Notch sensitivity', tr: 'Çentik hassasiyeti' },
    definition: {
      en: 'The tendency of a material to lose much of its toughness when a sharp corner, notch or scratch is present. Generous radii in part design reduce the risk.',
      tr: 'Bir malzemenin keskin köşe, çentik veya çizik bulunduğunda tokluğunun büyük kısmını kaybetme eğilimi. Parça tasarımında geniş radyüsler bu riski azaltır.',
    },
    related: ['impact-strength'],
  },
  {
    slug: 'hardness-shore', category: 'testing', review: d,
    term: { en: 'Shore hardness', tr: 'Shore sertliği' },
    definition: {
      en: 'Resistance to indentation measured with a durometer. Shore A is used for soft materials such as rubbers and soft TPEs, Shore D for harder plastics. The two scales are not directly convertible.',
      tr: 'Bir durometre ile ölçülen batmaya karşı direnç. Shore A kauçuk ve yumuşak TPE gibi yumuşak malzemeler, Shore D daha sert plastikler için kullanılır. İki skala birbirine doğrudan çevrilemez.',
    },
  },
  {
    slug: 'density', category: 'testing', review: d,
    term: { en: 'Density', tr: 'Yoğunluk' },
    definition: {
      en: 'Mass per unit volume. In plastics it is used to compute part weight and cost per part, to check filler content and to tell similar materials apart (for example PE grades).',
      tr: 'Birim hacim başına kütle. Plastiklerde parça ağırlığını ve parça başı maliyeti hesaplamak, dolgu oranını kontrol etmek ve benzer malzemeleri (örneğin PE türlerini) ayırt etmek için kullanılır.',
    },
    related: ['filler'],
  },

  // ── Additives ──────────────────────────────────────────────────────
  {
    slug: 'filler', category: 'additives', review: d,
    term: { en: 'Filler', tr: 'Dolgu maddesi' },
    definition: {
      en: 'A solid, usually mineral additive such as calcium carbonate, talc or glass beads, added to reduce cost or to change stiffness, shrinkage, density or heat resistance.',
      tr: 'Maliyeti düşürmek veya rijitlik, çekme, yoğunluk ya da ısı dayanımını değiştirmek için eklenen katı, genellikle mineral katkı; örneğin kalsiyum karbonat, talk veya cam küre.',
    },
    related: ['reinforcement', 'coupling-agent'],
  },
  {
    slug: 'reinforcement', category: 'additives', review: d,
    term: { en: 'Reinforcement', tr: 'Takviye' },
    definition: {
      en: 'A fibrous additive such as glass or carbon fibre that raises strength and stiffness. Fibre length and orientation make the part’s properties direction-dependent.',
      tr: 'Mukavemet ve rijitliği artıran cam veya karbon elyaf gibi lifli katkı. Lif boyu ve yönlenmesi, parçanın özelliklerini yöne bağlı hale getirir.',
    },
    related: ['filler', 'anisotropy'],
  },
  {
    slug: 'anisotropy', category: 'processing', review: d,
    term: { en: 'Anisotropy', tr: 'Anizotropi' },
    definition: {
      en: 'Properties that differ by direction. In moulded plastics it comes from molecular and fibre orientation along the flow, and shows up as different shrinkage and strength along and across the flow.',
      tr: 'Özelliklerin yöne göre farklılık göstermesi. Kalıplanmış plastiklerde akış yönündeki molekül ve lif yönlenmesinden kaynaklanır; akış yönünde ve akışa dik yönde farklı çekme ve mukavemet olarak görülür.',
    },
    related: ['shrinkage', 'warpage', 'reinforcement'],
  },
  {
    slug: 'masterbatch', category: 'additives', review: d,
    term: { en: 'Masterbatch', tr: 'Masterbatch' },
    definition: {
      en: 'A concentrated mixture of pigment or additive in a carrier resin, supplied as pellets and let down into the base resin at a small dosage during processing.',
      tr: 'Pigment veya katkının bir taşıyıcı reçine içinde konsantre karışımı. Granül olarak gelir ve işleme sırasında ana reçineye düşük oranda katılır.',
    },
    related: ['let-down-ratio', 'carrier-resin'],
  },
  {
    slug: 'let-down-ratio', category: 'additives', review: d,
    term: { en: 'Let-down ratio (LDR)', tr: 'Seyreltme oranı (LDR)' },
    definition: {
      en: 'The ratio at which a masterbatch is mixed into the base resin, written for example as 1:50 or as a percentage. State clearly whether the percentage refers to the total mix or to the base resin.',
      tr: 'Masterbatch’in ana reçineye karıştırılma oranı; örneğin 1:50 veya yüzde olarak yazılır. Yüzdenin toplam karışıma mı yoksa ana reçineye mi göre olduğu açıkça belirtilmelidir.',
    },
    related: ['masterbatch', 'phr'],
  },
  {
    slug: 'carrier-resin', category: 'additives', review: d,
    term: { en: 'Carrier resin', tr: 'Taşıyıcı reçine' },
    definition: {
      en: 'The polymer in which a masterbatch’s pigment or additive is dispersed. It must be compatible with the base resin, otherwise streaks or weak spots can appear.',
      tr: 'Masterbatch içindeki pigment veya katkının dağıtıldığı polimer. Ana reçine ile uyumlu olmalıdır; aksi halde çizgiler veya zayıf bölgeler oluşabilir.',
    },
    related: ['masterbatch'],
  },
  {
    slug: 'phr', category: 'additives', review: d,
    term: { en: 'phr (parts per hundred resin)', tr: 'phr (yüz birim reçine başına kısım)' },
    definition: {
      en: 'A recipe convention common in rubber and PVC: each ingredient is given in parts by mass per 100 parts of base polymer, so the total exceeds 100. It is not the same as percent of total.',
      tr: 'Kauçuk ve PVC’de yaygın bir reçete gösterimi: her bileşen 100 kısım ana polimer başına kütlece kısım olarak verilir, bu yüzden toplam 100’ü aşar. Toplam içindeki yüzde ile aynı şey değildir.',
    },
    related: ['let-down-ratio'],
  },
  {
    slug: 'compatibilizer', category: 'additives', review: d,
    term: { en: 'Compatibilizer', tr: 'Uyumlaştırıcı' },
    definition: {
      en: 'An additive, often a graft or block copolymer, that improves adhesion between two immiscible polymers in a blend, giving finer morphology and better mechanical properties.',
      tr: 'Bir karışımdaki iki karışmayan polimer arasındaki yapışmayı iyileştiren, çoğunlukla aşı veya blok kopolimer olan katkı. Daha ince morfoloji ve daha iyi mekanik özellikler sağlar.',
    },
    related: ['coupling-agent', 'copolymer'],
  },
  {
    slug: 'coupling-agent', category: 'additives', review: d,
    term: { en: 'Coupling agent', tr: 'Bağlayıcı ajan (coupling agent)' },
    definition: {
      en: 'An additive such as a silane or maleic-anhydride-grafted polymer that bonds the surface of a filler or fibre to the polymer matrix.',
      tr: 'Silan veya maleik anhidrit aşılı polimer gibi, dolgu ya da elyaf yüzeyini polimer matrisine bağlayan katkı.',
    },
    related: ['filler', 'reinforcement', 'compatibilizer'],
  },
  {
    slug: 'plasticizer', category: 'additives', review: d,
    term: { en: 'Plasticizer', tr: 'Plastifiyan' },
    definition: {
      en: 'An additive that makes a polymer softer and more flexible by lowering its glass transition. Flexible PVC is the best-known example. Plasticizers can migrate out over time.',
      tr: 'Camsı geçiş sıcaklığını düşürerek polimeri daha yumuşak ve esnek yapan katkı. En bilinen örnek esnek PVC’dir. Plastifiyanlar zamanla dışarı göç edebilir.',
    },
    related: ['glass-transition-temperature'],
  },
  {
    slug: 'antioxidant', category: 'additives', review: d,
    term: { en: 'Antioxidant', tr: 'Antioksidan' },
    definition: {
      en: 'A stabiliser that slows oxidative degradation during processing (process stabilisers) and during service life (long-term heat stabilisers).',
      tr: 'İşleme sırasında (proses stabilizanları) ve kullanım ömrü boyunca (uzun süreli ısı stabilizanları) oksidatif bozunmayı yavaşlatan stabilizan.',
    },
    related: ['thermal-degradation', 'uv-stabilizer'],
  },
  {
    slug: 'uv-stabilizer', category: 'additives', review: d,
    term: { en: 'UV stabiliser', tr: 'UV stabilizanı' },
    definition: {
      en: 'An additive that protects a polymer from sunlight. UV absorbers filter the radiation; hindered amine light stabilisers (HALS) trap the radicals it creates.',
      tr: 'Polimeri güneş ışığına karşı koruyan katkı. UV soğurucular ışınımı süzer; engelli amin ışık stabilizanları (HALS) oluşan radikalleri yakalar.',
    },
    related: ['antioxidant'],
  },
  {
    slug: 'nucleating-agent', category: 'additives', review: d,
    term: { en: 'Nucleating agent', tr: 'Çekirdeklendirici' },
    definition: {
      en: 'An additive that gives crystals many starting points in a semi-crystalline polymer, speeding crystallisation, shortening cycle time and, with clarifiers, improving transparency.',
      tr: 'Yarı kristal bir polimerde kristallerin başlaması için çok sayıda nokta oluşturan katkı. Kristalleşmeyi hızlandırır, çevrim süresini kısaltır ve berraklaştırıcı türleri şeffaflığı artırır.',
    },
    related: ['crystallinity'],
  },
  {
    slug: 'flame-retardant', category: 'additives', review: d,
    term: { en: 'Flame retardant', tr: 'Alev geciktirici' },
    definition: {
      en: 'An additive that makes a polymer harder to ignite or slows flame spread. Common families are halogen-based, phosphorus-based and mineral hydroxides.',
      tr: 'Polimerin tutuşmasını zorlaştıran veya alev yayılmasını yavaşlatan katkı. Yaygın aileler halojen esaslı, fosfor esaslı ve mineral hidroksitlerdir.',
    },
  },

  // ── Processing ─────────────────────────────────────────────────────
  {
    slug: 'shrinkage', category: 'processing', review: d,
    term: { en: 'Mould shrinkage', tr: 'Kalıp çekmesi' },
    definition: {
      en: 'The difference between mould cavity size and final part size, as a percentage of the cavity size. It depends on the material, wall thickness, flow direction, packing and cooling.',
      tr: 'Kalıp gözü boyutu ile son parça boyutu arasındaki farkın kalıp boyutuna oranı (yüzde). Malzemeye, et kalınlığına, akış yönüne, ütüleme basıncına ve soğumaya bağlıdır.',
    },
    related: ['warpage', 'anisotropy', 'semi-crystalline'],
  },
  {
    slug: 'warpage', category: 'processing', review: d,
    term: { en: 'Warpage', tr: 'Çarpılma' },
    definition: {
      en: 'Distortion of a part after moulding caused by uneven shrinkage, from differences in cooling, wall thickness or orientation.',
      tr: 'Soğuma, et kalınlığı veya yönlenme farklarından doğan düzensiz çekme nedeniyle parçanın kalıptan sonra şeklinin bozulması.',
    },
    related: ['shrinkage', 'anisotropy'],
  },
  {
    slug: 'injection-molding', category: 'processing', review: d,
    term: { en: 'Injection moulding', tr: 'Enjeksiyon kalıplama' },
    definition: {
      en: 'A cyclic process in which molten plastic is injected under pressure into a closed mould, held, cooled and ejected as a finished part.',
      tr: 'Eriyik plastiğin basınç altında kapalı bir kalıba enjekte edildiği, ütülendiği, soğutulduğu ve bitmiş parça olarak çıkarıldığı çevrimsel proses.',
    },
    related: ['shrinkage', 'gate'],
  },
  {
    slug: 'gate', category: 'processing', review: d,
    term: { en: 'Gate', tr: 'Giriş (yolluk ağzı)' },
    definition: {
      en: 'The opening through which melt enters the mould cavity. Its position and size control filling pattern, weld lines, packing and orientation.',
      tr: 'Eriyiğin kalıp gözüne girdiği ağız. Konumu ve boyutu dolum şeklini, birleşme izlerini, ütülemeyi ve yönlenmeyi belirler.',
    },
    related: ['weld-line', 'injection-molding'],
  },
  {
    slug: 'weld-line', category: 'processing', review: d,
    term: { en: 'Weld line', tr: 'Birleşme izi (kaynak çizgisi)' },
    definition: {
      en: 'The line where two melt fronts meet in a mould, for example around a hole. It is often visible and mechanically weaker, especially in filled or fibre-reinforced materials.',
      tr: 'Kalıpta iki eriyik cephesinin buluştuğu çizgi; örneğin bir deliğin çevresinde. Çoğu zaman görünür ve mekanik olarak daha zayıftır, özellikle dolgulu veya elyaf takviyeli malzemelerde.',
    },
    related: ['gate'],
  },
  {
    slug: 'extruder', category: 'processing', review: d,
    term: { en: 'Extruder', tr: 'Ekstrüder' },
    definition: {
      en: 'A machine in which one or two rotating screws convey, melt, mix and pressurise polymer before pushing it through a die.',
      tr: 'Bir veya iki dönen vidanın polimeri taşıdığı, erittiği, karıştırdığı ve basınçlandırarak bir kalıptan geçirdiği makine.',
    },
    related: ['screw-l-d', 'compounding'],
  },
  {
    slug: 'screw-l-d', category: 'processing', review: d,
    term: { en: 'L/D ratio', tr: 'L/D oranı' },
    definition: {
      en: 'Screw length divided by screw diameter. Longer screws allow more melting, mixing and venting zones.',
      tr: 'Vida boyunun vida çapına oranı. Daha uzun vidalar daha fazla eritme, karıştırma ve gaz alma bölgesine imkân verir.',
    },
    related: ['extruder'],
  },
  {
    slug: 'compounding', category: 'processing', review: d,
    term: { en: 'Compounding', tr: 'Kompaundlama' },
    definition: {
      en: 'Melt-mixing a polymer with fillers, fibres, pigments or other additives, usually on a twin-screw extruder, to produce a ready-to-use pelletised material.',
      tr: 'Polimerin dolgu, elyaf, pigment veya diğer katkılarla, genellikle çift vidalı ekstrüderde eriyik halde karıştırılarak kullanıma hazır granül malzeme üretilmesi.',
    },
    related: ['extruder', 'masterbatch'],
  },
  {
    slug: 'drying', category: 'processing', review: d,
    term: { en: 'Drying (pre-drying)', tr: 'Kurutma (ön kurutma)' },
    definition: {
      en: 'Removing absorbed moisture from pellets before processing. Hygroscopic polymers such as PA, PET, PBT and PC can degrade or produce splay marks if processed wet; follow the supplier’s drying conditions.',
      tr: 'İşlemeden önce granüllerin emdiği nemin uzaklaştırılması. PA, PET, PBT ve PC gibi nem çeken polimerler ıslak işlenirse bozunabilir veya gümüşlenme izleri oluşabilir; tedarikçinin kurutma koşullarına uyulmalıdır.',
    },
    related: ['hygroscopic'],
  },
  {
    slug: 'hygroscopic', category: 'processing', review: d,
    term: { en: 'Hygroscopic', tr: 'Higroskopik (nem çeken)' },
    definition: {
      en: 'Able to absorb moisture from the air. For polymers this affects both processing (hydrolysis, splay) and final properties (stiffness, dimensions).',
      tr: 'Havadan nem çekebilen. Polimerlerde hem işlemeyi (hidroliz, gümüşlenme) hem de son özellikleri (rijitlik, boyutlar) etkiler.',
    },
    related: ['drying'],
  },

  // ── Recycling ──────────────────────────────────────────────────────
  {
    slug: 'recycling', category: 'recycling', review: d,
    term: { en: 'Recycling', tr: 'Geri dönüşüm' },
    definition: {
      en: 'Turning used plastic back into material. Mechanical recycling regrinds and remelts it; chemical recycling breaks it down into monomers or feedstocks.',
      tr: 'Kullanılmış plastiğin yeniden malzemeye dönüştürülmesi. Mekanik geri dönüşüm öğütüp yeniden eritir; kimyasal geri dönüşüm ise monomerlere veya hammaddelere ayrıştırır.',
    },
    related: ['regrind', 'pcr'],
  },
  {
    slug: 'regrind', category: 'recycling', review: d,
    term: { en: 'Regrind', tr: 'Kırma (öğütülmüş malzeme)' },
    definition: {
      en: 'Ground-up sprues, runners or reject parts fed back into production. Each pass adds heat history, so the allowed share is usually limited.',
      tr: 'Üretime geri beslenen öğütülmüş yolluk, dağıtıcı veya hatalı parçalar. Her geçiş ısıl geçmiş eklediğinden izin verilen oran genellikle sınırlıdır.',
    },
    related: ['recycling', 'thermal-degradation'],
  },
  {
    slug: 'pcr', category: 'recycling', review: d,
    term: { en: 'Post-consumer recycled (PCR)', tr: 'Tüketici sonrası geri dönüştürülmüş (PCR)' },
    definition: {
      en: 'Recycled material that comes from products that have reached their end of use, as opposed to post-industrial scrap from manufacturing.',
      tr: 'Üretim artığı olan endüstri sonrası hurdanın aksine, kullanım ömrünü tamamlamış ürünlerden elde edilen geri dönüştürülmüş malzeme.',
    },
    related: ['recycling'],
  },
  // ── Processing defects, practice and testing (added 2026-12-09) ─────────
  {
    slug: 'holding-pressure', category: 'processing', review: d,
    term: { en: 'Holding pressure', tr: 'Ütüleme basıncı' },
    definition: {
      en: 'The pressure kept on the melt after the cavity is filled, until the gate freezes. It pushes in extra material to make up for shrinkage and controls sink marks and dimensions.',
      tr: 'Kalıp gözü dolduktan sonra giriş donana kadar eriyiğe uygulanan basınç. Çekmeyi telafi etmek için ek malzeme iter; çökme izlerini ve boyutları kontrol eder.',
    },
    related: ['injection-molding', 'shrinkage', 'gate', 'cushion'],
  },
  {
    slug: 'cushion', category: 'processing', review: d,
    term: { en: 'Cushion', tr: 'Yastık (malzeme yastığı)' },
    definition: {
      en: 'The small amount of melt left in front of the screw at the end of injection and holding. A stable cushion shows the shot is large enough and the check ring seals.',
      tr: 'Enjeksiyon ve ütüleme sonunda vidanın önünde kalan az miktardaki eriyik. Sabit bir yastık, atımın yeterli olduğunu ve çek valfin sızdırmadığını gösterir.',
    },
    related: ['holding-pressure', 'injection-molding'],
  },
  {
    slug: 'back-pressure', category: 'processing', review: d,
    term: { en: 'Back pressure', tr: 'Karşı basınç' },
    definition: {
      en: 'The resistance applied to the screw while it rotates and moves back during plasticising. More back pressure improves mixing and removes air but adds shear heat.',
      tr: 'Plastikleştirme sırasında dönen ve geri giden vidaya uygulanan direnç. Yüksek karşı basınç karışımı iyileştirir ve havayı uzaklaştırır, ancak kayma ısısını artırır.',
    },
    related: ['injection-molding', 'residence-time'],
  },
  {
    slug: 'vent', category: 'processing', review: d,
    term: { en: 'Vent', tr: 'Hava tahliyesi' },
    definition: {
      en: 'A very shallow channel at the parting line or at the end of flow that lets air escape from the cavity while stopping the melt. Blocked vents cause burn marks and short shots.',
      tr: 'Ayırma çizgisinde veya akış sonunda, havanın kalıp gözünden çıkmasına izin veren ama eriyiği durduran çok sığ kanal. Tıkalı tahliyeler yanık izine ve eksik baskıya yol açar.',
    },
    related: ['injection-molding', 'gate'],
  },
  {
    slug: 'hot-runner', category: 'processing', review: d,
    term: { en: 'Hot runner', tr: 'Sıcak yolluk' },
    definition: {
      en: 'A heated manifold and nozzles that keep the melt molten all the way to the gate, so no runner is ejected with the part. It saves material but adds dead spots to keep clean.',
      tr: 'Eriyiği girişe kadar erimiş halde tutan ısıtmalı dağıtıcı ve memeler; parçayla birlikte yolluk atılmaz. Malzeme tasarrufu sağlar ama temiz tutulması gereken ölü bölgeler ekler.',
    },
    related: ['gate', 'injection-molding', 'residence-time'],
  },
  {
    slug: 'short-shot', category: 'processing', review: d,
    term: { en: 'Short shot', tr: 'Eksik baskı' },
    definition: {
      en: 'A moulded part that is not completely filled, usually at the end of flow or in thin features.',
      tr: 'Tamamen dolmamış kalıp parçası; genellikle akış sonunda veya ince detaylarda görülür.',
    },
    related: ['vent', 'holding-pressure', 'viscosity'],
  },
  {
    slug: 'flash', category: 'processing', review: d,
    term: { en: 'Flash', tr: 'Çapak' },
    definition: {
      en: 'A thin, unwanted film of plastic that escapes at the parting line, ejector pins or slides.',
      tr: 'Ayırma çizgisinden, itici pimlerden veya maçalardan taşan ince, istenmeyen plastik tabakası.',
    },
    related: ['injection-molding', 'viscosity'],
  },
  {
    slug: 'sink-mark', category: 'processing', review: d,
    term: { en: 'Sink mark', tr: 'Çökme izi' },
    definition: {
      en: 'A shallow dent on the surface over a thick section, rib or boss, caused by local shrinkage that the holding phase did not compensate.',
      tr: 'Kalın bölge, nervür veya bos üzerindeki yüzeyde oluşan sığ çukur; ütüleme fazının telafi edemediği yerel çekmeden kaynaklanır.',
    },
    related: ['shrinkage', 'holding-pressure'],
  },
  {
    slug: 'jetting', category: 'processing', review: d,
    term: { en: 'Jetting', tr: 'Jetleme' },
    definition: {
      en: 'A snake-like flow mark that starts at the gate when the melt shoots into an open cavity without touching a wall.',
      tr: 'Eriyik duvara değmeden boş kalıp gözüne fışkırdığında girişten başlayan yılan benzeri akış izi.',
    },
    related: ['gate', 'injection-molding'],
  },
  {
    slug: 'splay', category: 'processing', review: d,
    term: { en: 'Splay (silver streaks)', tr: 'Gümüş çizgi (nem izi)' },
    definition: {
      en: 'Silver or white streaks on the surface that point in the flow direction, most often caused by moisture or volatiles in the melt.',
      tr: 'Yüzeyde akış yönünü gösteren gümüş veya beyaz çizgiler; çoğunlukla eriyikteki nem veya uçuculardan kaynaklanır.',
    },
    related: ['drying', 'hygroscopic'],
  },
  {
    slug: 'die-swell', category: 'rheology', review: d,
    term: { en: 'Die swell', tr: 'Kalıp şişmesi' },
    definition: {
      en: 'The increase in cross-section of an extrudate as it leaves the die, caused by the elastic recovery of the melt.',
      tr: 'Eriyiğin elastik geri dönüşü nedeniyle, ürünün kalıptan çıkarken kesitinin büyümesi.',
    },
    related: ['extruder', 'viscosity'],
  },
  {
    slug: 'melt-fracture', category: 'rheology', review: d,
    term: { en: 'Melt fracture', tr: 'Eriyik kırılması' },
    definition: {
      en: 'Surface roughness or distortion of an extrudate when the shear stress at the die wall is too high. The mild form is called sharkskin.',
      tr: 'Kalıp duvarındaki kayma gerilmesi çok yüksek olduğunda ürün yüzeyinde oluşan pürüzlülük veya bozulma. Hafif biçimine köpekbalığı derisi denir.',
    },
    related: ['shear-thinning', 'die-swell', 'viscosity'],
  },
  {
    slug: 'draw-down', category: 'processing', review: d,
    term: { en: 'Draw-down', tr: 'Çekme oranı (draw-down)' },
    definition: {
      en: 'Stretching the extrudate between the die and the haul-off. It thins the product and orients the chains in the machine direction.',
      tr: 'Ürünün kalıp ile çekici arasında gerilmesi. Ürünü inceltir ve zincirleri makine yönünde yönlendirir.',
    },
    related: ['die-swell', 'orientation', 'extruder'],
  },
  {
    slug: 'purging', category: 'processing', review: d,
    term: { en: 'Purging', tr: 'Temizleme (pürj)' },
    definition: {
      en: 'Flushing the barrel and screw with new material or a purging compound to remove old colour, degraded material or a previous polymer.',
      tr: 'Kovan ve vidanın, eski rengi, bozunmuş malzemeyi veya önceki polimeri uzaklaştırmak için yeni malzeme ya da temizleme kompaundu ile yıkanması.',
    },
    related: ['thermal-degradation', 'residence-time'],
  },
  {
    slug: 'orientation', category: 'polymer_science', review: d,
    term: { en: 'Molecular orientation', tr: 'Moleküler yönlenme' },
    definition: {
      en: 'Alignment of polymer chains (or fibres) in one direction during flow or stretching. Properties become stronger along the orientation and weaker across it.',
      tr: 'Akış veya germe sırasında polimer zincirlerinin (veya elyafların) bir yönde hizalanması. Özellikler yönlenme doğrultusunda güçlenir, dik doğrultuda zayıflar.',
    },
    related: ['anisotropy', 'draw-down', 'warpage'],
  },
  {
    slug: 'annealing', category: 'thermal', review: d,
    term: { en: 'Annealing', tr: 'Tavlama' },
    definition: {
      en: 'Holding a part at an elevated temperature below its melting range to relax internal stresses or increase crystallinity, then cooling it slowly.',
      tr: 'İç gerilmeleri gidermek veya kristalliği artırmak için parçayı erime aralığının altında yüksek bir sıcaklıkta tutup yavaşça soğutmak.',
    },
    related: ['crystallinity', 'residual-stress'],
  },
  {
    slug: 'residual-stress', category: 'polymer_science', review: d,
    term: { en: 'Residual stress', tr: 'Kalıntı (iç) gerilme' },
    definition: {
      en: 'Stress frozen into a part during moulding or forming, for example from uneven cooling or high holding pressure. It can cause warpage or cracking later.',
      tr: 'Kalıplama veya şekillendirme sırasında parçaya donmuş gerilme; örneğin düzensiz soğuma veya yüksek ütüleme basıncından. Daha sonra çarpılma veya çatlamaya yol açabilir.',
    },
    related: ['warpage', 'annealing', 'stress-cracking'],
  },
  {
    slug: 'stress-cracking', category: 'testing', review: d,
    term: { en: 'Environmental stress cracking (ESC)', tr: 'Çevresel gerilme çatlaması (ESC)' },
    definition: {
      en: 'Brittle cracking of a plastic under stress when it is in contact with certain chemicals, at stresses it would survive in air.',
      tr: 'Plastiğin belirli kimyasallarla temas halindeyken, havada dayanabileceği gerilmelerde gevrek şekilde çatlaması.',
    },
    related: ['residual-stress', 'amorphous'],
  },
  {
    slug: 'creep', category: 'testing', review: d,
    term: { en: 'Creep', tr: 'Sürünme' },
    definition: {
      en: 'Slow, continuing deformation of a material under a constant load over time. Plastics creep noticeably even at room temperature.',
      tr: 'Sabit yük altında malzemenin zamanla yavaş ve süregelen şekil değiştirmesi. Plastikler oda sıcaklığında bile belirgin şekilde sürünür.',
    },
    related: ['tensile-modulus', 'glass-transition-temperature'],
  },
  {
    slug: 'hydrolysis', category: 'polymer_science', review: d,
    term: { en: 'Hydrolysis', tr: 'Hidroliz' },
    definition: {
      en: 'Breaking of polymer chains by reaction with water, mainly at processing temperatures. Polyesters, polyamides and polycarbonate are sensitive, so they must be dried.',
      tr: 'Polimer zincirlerinin, özellikle işleme sıcaklıklarında, suyla tepkimeye girerek kopması. Polyesterler, poliamidler ve polikarbonat hassastır; bu yüzden kurutulmaları gerekir.',
    },
    related: ['hygroscopic', 'drying', 'thermal-degradation'],
  },
  {
    slug: 'spherulite', category: 'polymer_science', review: d,
    term: { en: 'Spherulite', tr: 'Sferülit' },
    definition: {
      en: 'A roughly spherical crystalline structure that grows from a nucleus in semi-crystalline polymers as they cool from the melt.',
      tr: 'Yarı kristal polimerlerde eriyikten soğurken bir çekirdekten büyüyen, kabaca küresel kristal yapı.',
    },
    related: ['semi-crystalline', 'crystallinity', 'nucleating-agent'],
  },
  {
    slug: 'specific-gravity', category: 'testing', review: d,
    term: { en: 'Specific gravity', tr: 'Özgül ağırlık' },
    definition: {
      en: 'The ratio of a material\'s density to the density of water at a stated temperature. It has no unit and is often printed on data sheets instead of density.',
      tr: 'Bir malzemenin yoğunluğunun, belirtilen sıcaklıktaki suyun yoğunluğuna oranı. Birimsizdir ve veri föylerinde çoğu zaman yoğunluk yerine verilir.',
    },
    related: ['density'],
  },
  {
    slug: 'melt-volume-rate', category: 'rheology', review: d,
    term: { en: 'Melt volume-flow rate (MVR)', tr: 'Eriyik hacim akış hızı (MVR)' },
    definition: {
      en: 'Like the melt flow rate, but reported as the volume of melt extruded in a set time instead of its mass. MVR and MFR differ by the melt density.',
      tr: 'Eriyik akış hızı gibidir, ancak belirli sürede akan eriyiğin kütlesi yerine hacmi olarak verilir. MVR ile MFR eriyik yoğunluğu kadar farklıdır.',
    },
    related: ['melt-flow-rate', 'density'],
  },
  {
    slug: 'toughness', category: 'testing', review: d,
    term: { en: 'Toughness', tr: 'Tokluk' },
    definition: {
      en: 'The ability of a material to absorb energy and deform plastically before it breaks. Impact tests are a practical measure of it.',
      tr: 'Bir malzemenin kırılmadan önce enerji soğurma ve plastik şekil değiştirme yeteneği. Darbe testleri bunun pratik bir ölçüsüdür.',
    },
    related: ['impact-strength', 'notch-sensitivity', 'elongation-at-break'],
  },
  // ── Moulding vocabulary used in the defect guide (added 2026-12-10) ─────
  {
    slug: 'parting-line', category: 'processing', review: d,
    term: { en: 'Parting line', tr: 'Ayırma çizgisi' },
    definition: {
      en: 'The line on the part where the two mould halves meet. A faint witness line there is normal; flash shows up first at this line when the halves are pushed apart.',
      tr: 'Parça üzerinde iki kalıp yarısının birleştiği çizgi. Burada hafif bir iz normaldir; kalıp yarıları birbirinden itildiğinde çapak ilk bu çizgide görünür.',
    },
    aliases: { en: ['parting surface'], tr: ['ayırma yüzey'] },
    related: ['flash', 'clamp-force', 'injection-molding'],
  },
  {
    slug: 'clamp-force', category: 'processing', review: d,
    term: { en: 'Clamp force', tr: 'Kapama kuvveti' },
    definition: {
      en: 'The force the machine uses to hold the mould closed. It must resist the opening force of the melt pressure acting on the projected area of the part; if it cannot, the mould opens slightly and flash forms.',
      tr: 'Makinenin kalıbı kapalı tutmak için uyguladığı kuvvet. Eriyik basıncının parçanın izdüşüm alanına etki ederek oluşturduğu açma kuvvetine karşı koymalıdır; koyamazsa kalıp hafifçe aralanır ve çapak oluşur.',
    },
    aliases: { en: ['clamping force'], tr: ['kilitleme kuvvet'] },
    related: ['projected-area', 'flash', 'injection-molding'],
  },
  {
    slug: 'projected-area', category: 'processing', review: d,
    term: { en: 'Projected area', tr: 'İzdüşüm alanı' },
    definition: {
      en: 'The area of the part, and of the runners, as seen looking along the mould opening direction. Cavity pressure acting on this area is what tries to push the mould open.',
      tr: 'Parçanın ve yollukların, kalıp açılma yönünden bakıldığında görünen alanı. Kalıp gözündeki basınç bu alana etki ederek kalıbı açmaya çalışır.',
    },
    related: ['clamp-force', 'injection-molding'],
  },
  {
    slug: 'switch-over', category: 'processing', review: d,
    term: { en: 'Switch-over (V/P)', tr: 'Ütülemeye geçiş (V/P geçişi)' },
    definition: {
      en: 'The point where the machine stops filling at a set speed and starts holding at a set pressure. Switching too late gives a pressure peak and flash; too early can leave the part short.',
      tr: 'Makinenin belirli bir hızla doldurmayı bırakıp belirli bir basınçla ütülemeye başladığı an. Geç geçiş basınç tepesine ve çapağa, erken geçiş eksik baskıya yol açabilir.',
    },
    aliases: { en: ['switch over', 'switchover'], tr: ['ütülemeye geç', 'geçiş noktası'] },
    related: ['holding-pressure', 'flash', 'short-shot'],
  },
  {
    slug: 'melt-temperature', category: 'processing', review: d,
    term: { en: 'Melt temperature', tr: 'Eriyik sıcaklığı' },
    definition: {
      en: 'The temperature of the plastic melt as it is injected, which is not the same as the barrel set points. Higher melt temperature lowers viscosity and helps filling but raises the risk of flash and degradation.',
      tr: 'Plastik eriyiğin enjekte edilirken sahip olduğu sıcaklık; kovan ayar değerleriyle aynı değildir. Yüksek eriyik sıcaklığı viskoziteyi düşürüp dolumu kolaylaştırır, ama çapak ve bozunma riskini artırır.',
    },
    aliases: { en: ['melt too hot'], tr: ['eriyik çok sıcak'] },
    related: ['viscosity', 'thermal-degradation', 'flash'],
  },
  {
    slug: 'ejector-pin', category: 'processing', review: d,
    term: { en: 'Ejector pin', tr: 'İtici pim' },
    definition: {
      en: 'A pin in the moving mould half that pushes the cooled part out when the mould opens. Pins can leave small round marks, and flash can creep into a worn pin clearance.',
      tr: 'Kalıp açıldığında soğumuş parçayı dışarı iten, hareketli kalıp yarısındaki pim. Parçada küçük yuvarlak izler bırakabilir; aşınmış pim boşluğuna çapak sızabilir.',
    },
    aliases: { en: ['ejector'], tr: ['itici'] },
    related: ['flash', 'injection-molding'],
  },
  ...QUALITY_GLOSSARY,
];
