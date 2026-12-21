import type { Bi } from './types';

/**
 * Standards, specimen preparation and conditioning for each test method.
 *
 * Rules for this file:
 * - Every standard number and title was looked up in the publisher's own catalogue
 *   (iso.org, store.astm.org, webstore.iec.ch, ul.com) on CHECKED_ON. The `title` is the
 *   official English title; the `covers` note is our own short summary, never standard text.
 * - Edition years are left out on purpose: the link always opens the current edition.
 * - Numbers here are test conditions or specimen geometry stated by a standard (and
 *   checked against its catalogue entry or published preview), never material property values.
 */
export const STANDARDS_CHECKED_ON = '2026-12-12';

export type StandardBody = 'ISO' | 'ASTM' | 'IEC' | 'UL';

export interface StandardRef {
  body: StandardBody;
  /** e.g. "ISO 527-2", "ASTM D638". */
  code: string;
  /** Official English title as listed in the publisher's catalogue. */
  title: string;
  /** Our own one-line summary of what it is used for. */
  covers: Bi<string>;
  url: string;
}

export interface TestStandards {
  slug: string;
  standards: StandardRef[];
  /** Shown when no general standard covers the technique. */
  noStandardNote?: Bi<string>;
  specimen: Bi<string[]>;
  conditioning: Bi<string[]>;
  /** Preparation mistakes that silently change the result. */
  pitfalls: Bi<string[]>;
}

const iso = (code: string, title: string, url: string, en: string, tr: string): StandardRef => ({ body: 'ISO', code, title, url, covers: { en, tr } });
const astm = (code: string, title: string, url: string, en: string, tr: string): StandardRef => ({ body: 'ASTM', code, title, url, covers: { en, tr } });

/* Shared preparation and conditioning standards (also used by the preparation guide). */
export const PREP_STANDARDS = {
  iso291: iso('ISO 291', 'Plastics — Standard atmospheres for conditioning and testing', 'https://www.iso.org/standard/50572.html',
    'Standard atmospheres (23/50 and 27/65), tolerance classes and minimum conditioning times.',
    'Standart atmosferler (23/50 ve 27/65), tolerans sınıfları ve en kısa kondisyonlama süreleri.'),
  astmD618: astm('ASTM D618', 'Standard Practice for Conditioning Plastics for Testing', 'https://store.astm.org/d0618-21.html',
    'ASTM conditioning procedures; the material specification takes precedence over it.',
    'ASTM kondisyonlama prosedürleri; malzeme spesifikasyonu bu pratiğin önüne geçer.'),
  iso1110: iso('ISO 1110', 'Plastics — Polyamides — Accelerated conditioning of test specimens', 'https://www.iso.org/standard/76395.html',
    'Faster way to bring polyamide specimens to a moisture state close to equilibrium.',
    'Poliamid numuneleri dengeye yakın nem durumuna daha hızlı getirme yöntemi.'),
  iso20753: iso('ISO 20753', 'Plastics — Test specimens', 'https://www.iso.org/standard/72818.html',
    'Defines the specimen family: A1 multipurpose (moulded), A2 (machined), B2 bar, D plates and more.',
    'Numune ailesini tanımlar: A1 çok amaçlı (kalıplanmış), A2 (işlenmiş), B2 çubuk, D plakalar ve diğerleri.'),
  iso294: iso('ISO 294-1', 'Plastics — Injection moulding of test specimens of thermoplastic materials — Part 1: General principles, and moulding of multipurpose and bar test specimens', 'https://www.iso.org/standard/25185.html',
    'How to injection-mould multipurpose specimens and bars so that results are comparable.',
    'Sonuçlar karşılaştırılabilsin diye çok amaçlı numune ve çubukların nasıl enjeksiyonla kalıplanacağı.'),
  iso293: iso('ISO 293', 'Plastics — Compression moulding of test specimens of thermoplastic materials', 'https://www.iso.org/standard/83779.html',
    'Compression-moulded plaques and sheets with a controlled cooling history.',
    'Soğuma geçmişi kontrollü, pres ile kalıplanmış plaka ve levhalar.'),
  astmD4703: astm('ASTM D4703', 'Standard Practice for Compression Molding Thermoplastic Materials into Test Specimens, Plaques, or Sheets', 'https://store.astm.org/standards/d4703',
    'ASTM counterpart for compression-moulded test plaques and sheets.',
    'Preste kalıplanmış test plakaları ve levhaları için ASTM karşılığı.'),
  iso2818: iso('ISO 2818', 'Plastics — Preparation of test specimens by machining', 'https://www.iso.org/standard/70414.html',
    'Machining specimens and notches from sheets or parts without overheating or damaging them.',
    'Numune ve çentikleri levha veya parçalardan, ısıtmadan ve hasar vermeden işleme.'),
};
const P = PREP_STANDARDS;

const STD_CONDITIONING: Bi<string[]> = {
  en: ['Condition and test in a standard atmosphere, normally 23 °C / 50 % RH (ISO 291) or as the material specification or ASTM D618 says.', 'Report the conditioning and the test atmosphere with every result.'],
  tr: ['Numuneyi standart atmosferde kondisyonlayın ve test edin; normalde 23 °C / %50 bağıl nem (ISO 291) ya da malzeme spesifikasyonunun veya ASTM D618’in belirttiği koşul.', 'Her sonuçla birlikte kondisyonlamayı ve test atmosferini raporlayın.'],
};
const PA_NOTE: Bi<string> = {
  en: 'Polyamides: "dry as moulded" and "conditioned" results differ a lot. Say which one you report; ISO 1110 describes accelerated conditioning.',
  tr: 'Poliamidler: "kalıptan çıktığı gibi kuru" ve "kondisyonlanmış" sonuçlar çok farklıdır. Hangisini raporladığınızı belirtin; ISO 1110 hızlandırılmış kondisyonlamayı tarif eder.',
};
const withPa = (b: Bi<string[]>): Bi<string[]> => ({ en: [...b.en, PA_NOTE.en], tr: [...b.tr, PA_NOTE.tr] });

const MOULDED_BAR: Bi<string> = {
  en: 'ISO bar type B2 (80 × 10 × 4 mm) is cut from the central part of the A1 multipurpose specimen (ISO 20753), moulded per ISO 294-1.',
  tr: 'ISO B2 tipi çubuk (80 × 10 × 4 mm), ISO 294-1’e göre kalıplanmış A1 çok amaçlı numunenin (ISO 20753) orta kısmından kesilir.',
};

export const TEST_STANDARDS: TestStandards[] = [
  {
    slug: 'mfi-mfr',
    standards: [
      iso('ISO 1133-1', 'Plastics — Determination of the melt mass-flow rate (MFR) and melt volume-flow rate (MVR) of thermoplastics — Part 1: Standard method', 'https://www.iso.org/standard/83905.html',
        'The general MFR/MVR method.', 'Genel MFR/MVR yöntemi.'),
      iso('ISO 1133-2', 'Plastics — Determination of the melt mass-flow rate (MFR) and melt volume-flow rate (MVR) of thermoplastics — Part 2: Method for materials sensitive to time-temperature history and/or moisture', 'https://www.iso.org/standard/44274.html',
        'Stricter procedure for moisture- and heat-sensitive polymers such as PA, PET and PBT.', 'PA, PET ve PBT gibi neme ve ısıya hassas polimerler için daha sıkı prosedür.'),
      astm('ASTM D1238', 'Standard Test Method for Melt Flow Rates of Thermoplastics by Extrusion Plastometer', 'https://store.astm.org/standards/d1238',
        'ASTM melt flow method.', 'ASTM eriyik akış yöntemi.'),
    ],
    specimen: {
      en: ['Pellets, powder, regrind or small pieces cut from film or sheet: anything that can be loaded into the barrel.', 'Dry moisture-sensitive polymers before testing and keep them sealed until loading.', 'The test temperature and load are not free choices: take them from the material specification or datasheet for that polymer family.', 'For regrind or recycled material, mix the sample well and test several charges.'],
      tr: ['Granül, toz, kırma veya film ve levhadan kesilmiş küçük parçalar: silindire doldurulabilen her form.', 'Neme hassas polimerleri testten önce kurutun ve doldurana kadar kapalı tutun.', 'Test sıcaklığı ve yük serbestçe seçilmez: o polimer ailesinin malzeme spesifikasyonundan veya teknik föyünden alın.', 'Kırma veya geri dönüştürülmüş malzemede numuneyi iyice karıştırın ve birkaç dolum test edin.'],
    },
    conditioning: {
      en: ['No specimen conditioning in the usual sense: what matters is the moisture state of the granules and the preheat time in the barrel.'],
      tr: ['Alışılmış anlamda numune kondisyonlaması yoktur: önemli olan granülün nem durumu ve silindirdeki ön ısıtma süresidir.'],
    },
    pitfalls: {
      en: ['Wet PA, PET or PC gives a falsely high MFR because the melt degrades in the barrel.', 'A dirty die or barrel, or a die that is not at temperature, shifts results between operators.'],
      tr: ['Islak PA, PET veya PC, eriyik silindirde bozunduğu için yanıltıcı derecede yüksek MFR verir.', 'Kirli bir kalıp veya silindir ya da sıcaklığa gelmemiş bir kalıp, operatörler arasında sonucu kaydırır.'],
    },
  },
  {
    slug: 'density',
    standards: [
      iso('ISO 1183-1', 'Plastics — Methods for determining the density of non-cellular plastics — Part 1: Immersion method, liquid pycnometer method and titration method', 'https://www.iso.org/standard/74990.html',
        'Immersion (Archimedes), liquid pycnometer and titration methods.', 'Daldırma (Arşimet), sıvı piknometre ve titrasyon yöntemleri.'),
      iso('ISO 1183-2', 'Plastics — Methods for determining the density of non-cellular plastics — Part 2: Density gradient column method', 'https://www.iso.org/standard/74991.html',
        'Density gradient column, for small pieces and fine differences.', 'Yoğunluk gradyan kolonu; küçük parçalar ve ince farklar için.'),
      astm('ASTM D792', 'Standard Test Methods for Density and Specific Gravity (Relative Density) of Plastics by Displacement', 'https://store.astm.org/standards/d792',
        'ASTM immersion (displacement) method.', 'ASTM daldırma (yer değiştirme) yöntemi.'),
      astm('ASTM D1505', 'Standard Test Method for Density of Plastics by the Density-Gradient Technique', 'https://store.astm.org/standards/d1505',
        'ASTM density gradient method.', 'ASTM yoğunluk gradyan yöntemi.'),
    ],
    specimen: {
      en: ['Small pieces cut from a part, sheet or pellets, free of voids, sink marks and trapped bubbles.', 'Smooth cut edges help air bubbles leave the surface when the piece is immersed.', 'Density of semi-crystalline polymers depends on how the piece cooled; compression-moulded plaques (ISO 293, ASTM D4703) give a repeatable thermal history, which is why PE density is usually measured on them.'],
      tr: ['Parçadan, levhadan veya granülden kesilmiş; boşluk, çöküntü ve hapsolmuş kabarcık içermeyen küçük parçalar.', 'Düzgün kesilmiş kenarlar, numune daldırıldığında hava kabarcıklarının yüzeyden ayrılmasını kolaylaştırır.', 'Yarı kristalin polimerlerde yoğunluk numunenin nasıl soğuduğuna bağlıdır; preste kalıplanmış plakalar (ISO 293, ASTM D4703) tekrarlanabilir ısıl geçmiş sağlar. PE yoğunluğunun genellikle bunlarda ölçülmesinin nedeni budur.'],
    },
    conditioning: {
      en: ['Measure at a controlled, reported temperature: the density of the immersion liquid changes with temperature.', 'Condition per ISO 291 where the material specification asks for it.'],
      tr: ['Kontrollü ve raporlanan bir sıcaklıkta ölçün: daldırma sıvısının yoğunluğu sıcaklıkla değişir.', 'Malzeme spesifikasyonu istiyorsa ISO 291’e göre kondisyonlayın.'],
    },
    pitfalls: {
      en: ['Air bubbles stuck to the surface make the result too low.', 'Pieces that absorb the liquid or float need another liquid or method.'],
      tr: ['Yüzeye yapışan hava kabarcıkları sonucu olduğundan düşük gösterir.', 'Sıvıyı emen veya yüzen numuneler için başka bir sıvı veya yöntem gerekir.'],
    },
  },
  {
    slug: 'tensile',
    standards: [
      iso('ISO 527-1', 'Plastics — Determination of tensile properties — Part 1: General principles', 'https://www.iso.org/standard/527-1',
        'General principles: definitions, machine, calculation of modulus, stress and strain.', 'Genel ilkeler: tanımlar, cihaz, modül, gerilme ve uzama hesabı.'),
      iso('ISO 527-2', 'Plastics — Determination of tensile properties — Part 2: Test conditions for moulding and extrusion plastics', 'https://www.iso.org/standard/527-2',
        'Specimens and speeds for moulding and extrusion grades.', 'Enjeksiyon ve ekstrüzyon grade’leri için numuneler ve hızlar.'),
      astm('ASTM D638', 'Standard Test Method for Tensile Properties of Plastics', 'https://store.astm.org/d0638-14.html',
        'ASTM dumbbell tensile test for plastics up to 14 mm thick.', '14 mm kalınlığa kadar plastikler için ASTM köpek kemiği çekme testi.'),
      astm('ASTM D882', 'Standard Test Method for Tensile Properties of Thin Plastic Sheeting', 'https://store.astm.org/standards/d882',
        'Thin sheeting and film; ASTM D638 sends film under 1 mm here.', 'İnce levha ve film; ASTM D638 1 mm altındaki filmi buraya yönlendirir.'),
    ],
    specimen: {
      en: ['ISO: the A1 multipurpose specimen (ISO 20753), injection moulded per ISO 294-1. A2 is the same shape machined from a sheet or part (ISO 2818).', 'ISO 527-2 in its 2025 edition renamed the old types 1A and 1B to A1 and A2, so older reports still use the old names.', 'ASTM D638 defines several dumbbell types (Type I to Type V) for different thicknesses and stiffnesses. Material thicker than 14 mm is machined down; film under 1 mm goes to ASTM D882.', 'Record the flow direction: moulded bars are oriented along the flow, and glass-fibre grades differ strongly along and across flow.'],
      tr: ['ISO: ISO 294-1’e göre enjeksiyonla kalıplanmış A1 çok amaçlı numune (ISO 20753). A2, aynı şeklin levha veya parçadan işlenmiş halidir (ISO 2818).', 'ISO 527-2’nin 2025 baskısı eski 1A ve 1B tiplerinin adını A1 ve A2 olarak değiştirdi; eski raporlarda hâlâ eski adlar geçer.', 'ASTM D638 farklı kalınlık ve rijitlikler için birkaç köpek kemiği tipi tanımlar (Tip I–Tip V). 14 mm’den kalın malzeme işlenerek inceltilir; 1 mm altı film ASTM D882’ye gider.', 'Akış yönünü kaydedin: kalıplanmış çubuklar akış yönünde yönlenmiştir; cam elyaflı grade’lerde akış yönü ile dik yön arasında büyük fark olur.'],
    },
    conditioning: withPa(STD_CONDITIONING),
    pitfalls: {
      en: ['Sink marks, voids, burrs or a scratch at the edge make the bar break early and lower elongation at break.', 'Specimens from a mould that is not to the standard (different gate or thickness) give numbers that cannot be compared with datasheets.'],
      tr: ['Çöküntü, boşluk, çapak veya kenardaki bir çizik çubuğun erken kopmasına ve kopma uzamasının düşmesine yol açar.', 'Standarda uymayan bir kalıptan (farklı yolluk veya kalınlık) çıkan numuneler teknik föylerle karşılaştırılamayan sonuçlar verir.'],
    },
  },
  {
    slug: 'flexural',
    standards: [
      iso('ISO 178', 'Plastics — Determination of flexural properties', 'https://www.iso.org/standard/70513.html',
        'Three-point bending of a freely supported bar loaded at midspan.', 'Ortasından yüklenen, serbest mesnetli çubuğun üç nokta eğmesi.'),
      astm('ASTM D790', 'Standard Test Methods for Flexural Properties of Unreinforced and Reinforced Plastics and Electrical Insulating Materials', 'https://store.astm.org/standards/d790',
        'ASTM three-point bending.', 'ASTM üç nokta eğme.'),
    ],
    specimen: {
      en: [MOULDED_BAR.en, 'Only the central 64 mm of the bar is loaded in bending, so marks and labels go outside it (ISO 20753).', 'ASTM D790 uses a rectangular bar with the support span set in proportion to its thickness.'],
      tr: [MOULDED_BAR.tr, 'Çubuğun yalnızca ortadaki 64 mm’lik kısmı eğmede yüklenir; işaret ve etiketler bunun dışına konur (ISO 20753).', 'ASTM D790 dikdörtgen bir çubuk kullanır; mesnet açıklığı kalınlığa oranla belirlenir.'],
    },
    conditioning: withPa(STD_CONDITIONING),
    pitfalls: {
      en: ['A bar that is not flat or has uneven thickness gives a wrong modulus, because thickness enters the calculation to the third power.'],
      tr: ['Düz olmayan veya kalınlığı değişken bir çubuk yanlış modül verir; çünkü kalınlık hesaba küpüyle girer.'],
    },
  },
  {
    slug: 'izod',
    standards: [
      iso('ISO 180', 'Plastics — Determination of Izod impact strength', 'https://www.iso.org/standard/84394.html',
        'Izod impact; result as energy per cross-section area.', 'Izod darbe; sonuç kesit alanı başına enerji.'),
      astm('ASTM D256', 'Standard Test Methods for Determining the Izod Pendulum Impact Resistance of Plastics', 'https://store.astm.org/d0256-24.html',
        'ASTM Izod; result as energy per specimen width.', 'ASTM Izod; sonuç numune genişliği başına enerji.'),
    ],
    specimen: {
      en: [MOULDED_BAR.en, 'The notch is normally machined after moulding (ISO 2818), not moulded in. The notch type is part of the result code.', 'ISO reports kJ/m² (per area) and ASTM D256 reports J/m (per width), so ISO and ASTM numbers cannot be converted into each other directly.'],
      tr: [MOULDED_BAR.tr, 'Çentik normalde kalıplamadan sonra işlenir (ISO 2818), kalıpta oluşturulmaz. Çentik tipi sonuç kodunun bir parçasıdır.', 'ISO kJ/m² (alan başına), ASTM D256 J/m (genişlik başına) raporlar; bu yüzden ISO ve ASTM sonuçları doğrudan birbirine çevrilemez.'],
    },
    conditioning: withPa({ en: ['Notch first, then condition, so the notch root reaches the same state as the rest of the bar.', ...STD_CONDITIONING.en], tr: ['Önce çentik açın, sonra kondisyonlayın; böylece çentik dibi de çubuğun geri kalanıyla aynı duruma gelir.', ...STD_CONDITIONING.tr] }),
    pitfalls: {
      en: ['A worn cutter or too fast a feed heats and blunts the notch root, so the material looks tougher than it is. Check the notch under a projector or microscope.', 'Using too large a pendulum for a brittle material, or too small for a tough one, puts the result outside the valid energy range.'],
      tr: ['Aşınmış bıçak veya hızlı ilerleme çentik dibini ısıtır ve köreltir; malzeme olduğundan tok görünür. Çentiği projektör veya mikroskopla kontrol edin.', 'Gevrek malzemede çok büyük, tok malzemede çok küçük sarkaç kullanmak sonucu geçerli enerji aralığının dışına çıkarır.'],
    },
  },
  {
    slug: 'charpy',
    standards: [
      iso('ISO 179-1', 'Plastics — Determination of Charpy impact properties — Part 1: Non-instrumented impact test', 'https://www.iso.org/standard/91071.html',
        'Charpy impact, notched or unnotched, edgewise or flatwise.', 'Charpy darbe; çentikli veya çentiksiz, kenardan veya yüzeyden.'),
      astm('ASTM D6110', 'Standard Test Method for Determining the Charpy Impact Resistance of Notched Specimens of Plastics', 'https://store.astm.org/standards/d6110',
        'ASTM Charpy for notched specimens.', 'Çentikli numuneler için ASTM Charpy.'),
    ],
    specimen: {
      en: ['Type 1 specimen (80 × 10 × 4 mm), cut from the A1 multipurpose specimen (ISO 20753).', 'The result code tells the set-up: "e" edgewise blow, "f" flatwise blow, notch type A, B or C, "U" unnotched. Example: ISO 179-1/1eA is a type 1 bar, struck edgewise, with notch A.', 'Edgewise notched tests strike directly opposite the notch.'],
      tr: ['Tip 1 numune (80 × 10 × 4 mm), A1 çok amaçlı numuneden (ISO 20753) kesilir.', 'Sonuç kodu düzeneği anlatır: "e" kenardan darbe, "f" yüzeyden darbe, A, B veya C çentik tipi, "U" çentiksiz. Örnek: ISO 179-1/1eA, kenardan vurulan, A çentikli tip 1 çubuktur.', 'Kenardan çentikli testlerde darbe çentiğin tam karşısına gelir.'],
    },
    conditioning: withPa({ en: ['For low-temperature tests, cool the bars in a chamber and strike them within a few seconds of taking them out.', ...STD_CONDITIONING.en], tr: ['Düşük sıcaklık testlerinde çubukları kabinde soğutun ve çıkardıktan sonra birkaç saniye içinde vurun.', ...STD_CONDITIONING.tr] }),
    pitfalls: {
      en: ['Notch quality decides the result, as in Izod.', 'Mixing edgewise and flatwise results in one comparison.'],
      tr: ['Izod’da olduğu gibi sonucu çentik kalitesi belirler.', 'Kenardan ve yüzeyden darbe sonuçlarını aynı karşılaştırmada kullanmak.'],
    },
  },
  ...(['shore-a', 'shore-d'] as const).map((slug): TestStandards => ({
    slug,
    standards: [
      iso('ISO 868', 'Plastics and ebonite — Determination of indentation hardness by means of a durometer (Shore hardness)', 'https://www.iso.org/standard/34804.html',
        'Shore hardness of plastics.', 'Plastiklerin Shore sertliği.'),
      iso('ISO 48-4', 'Rubber, vulcanized or thermoplastic — Determination of hardness — Part 4: Indentation hardness by durometer method (Shore hardness)', 'https://www.iso.org/standard/74969.html',
        'Shore hardness of rubbers and thermoplastic elastomers.', 'Kauçuk ve termoplastik elastomerlerin Shore sertliği.'),
      astm('ASTM D2240', 'Standard Test Method for Rubber Property—Durometer Hardness', 'https://store.astm.org/d2240-15r21.html',
        'ASTM durometer method, used for rubbers and many plastics.', 'Kauçuklar ve birçok plastik için kullanılan ASTM durometre yöntemi.'),
    ],
    specimen: {
      en: ['A flat piece with parallel faces and at least the minimum thickness the standard sets; thin sheets may be stacked only where the standard allows it.', 'Measure away from edges and from earlier indentations.', 'Moulded plaques or flat areas of a part; curved or textured surfaces give low readings.'],
      tr: ['Yüzeyleri paralel, standardın belirttiği en az kalınlıkta düz bir parça; ince levhalar yalnızca standart izin veriyorsa üst üste konabilir.', 'Kenarlardan ve önceki batma izlerinden uzakta ölçün.', 'Kalıplanmış plakalar veya parçanın düz bölgeleri; kavisli veya dokulu yüzeyler düşük okuma verir.'],
    },
    conditioning: {
      en: ['Soft materials are very temperature sensitive: condition and test in the standard atmosphere (ISO 291).', 'Fresh mouldings can still change hardness for some time after moulding; wait before testing.'],
      tr: ['Yumuşak malzemeler sıcaklığa çok hassastır: standart atmosferde kondisyonlayın ve test edin (ISO 291).', 'Yeni kalıplanmış parçaların sertliği bir süre daha değişebilir; testten önce bekleyin.'],
    },
    pitfalls: {
      en: ['Readings taken at different times after contact (instant vs delayed) cannot be compared.', 'Hand-held readings vary more than readings on a test stand with a fixed load.'],
      tr: ['Temastan sonra farklı sürelerde alınan okumalar (anlık ve gecikmeli) karşılaştırılamaz.', 'Elde yapılan ölçümler, sabit yüklü test standındaki ölçümlerden daha fazla saçılır.'],
    },
  })),
  {
    slug: 'dsc',
    standards: [
      iso('ISO 11357-1', 'Plastics — Differential scanning calorimetry (DSC) — Part 1: General principles', 'https://www.iso.org/standard/83904.html',
        'General principles, calibration and procedure.', 'Genel ilkeler, kalibrasyon ve prosedür.'),
      iso('ISO 11357-3', 'Plastics — Differential scanning calorimetry (DSC) — Part 3: Determination of temperature and enthalpy of melting and crystallization', 'https://www.iso.org/standard/11357-3',
        'Melting and crystallisation temperatures and enthalpies.', 'Erime ve kristalleşme sıcaklıkları ve entalpileri.'),
      astm('ASTM D3418', 'Standard Test Method for Transition Temperatures and Enthalpies of Fusion and Crystallization of Polymers by Differential Scanning Calorimetry', 'https://store.astm.org/standards/d3418',
        'ASTM DSC method for transitions.', 'Geçişler için ASTM DSC yöntemi.'),
    ],
    specimen: {
      en: ['A few milligrams cut cleanly with a scalpel, not torn, so the piece lies flat on the bottom of the pan.', 'Take the piece from the region you want to know about: skin and core of a moulded part can crystallise differently.', 'The first heating shows the processing history; the second heating, after controlled cooling, shows the material itself.'],
      tr: ['Neşterle temiz kesilmiş, koparılmamış birkaç miligram; böylece parça kabın tabanına düz oturur.', 'Parçayı merak ettiğiniz bölgeden alın: kalıplanmış parçanın yüzeyi ve çekirdeği farklı kristalleşmiş olabilir.', 'Birinci ısıtma işleme geçmişini, kontrollü soğutmadan sonraki ikinci ısıtma ise malzemenin kendisini gösterir.'],
    },
    conditioning: {
      en: ['Dry hygroscopic samples if water evaporation would hide a transition, and say so in the report.'],
      tr: ['Su buharlaşması bir geçişi örtecekse higroskopik numuneleri kurutun ve raporda belirtin.'],
    },
    pitfalls: {
      en: ['A thick or curled piece gives poor heat contact and broad, shifted peaks.'],
      tr: ['Kalın veya kıvrılmış bir parça kötü ısı teması ve geniş, kaymış pikler verir.'],
    },
  },
  {
    slug: 'tga',
    standards: [
      iso('ISO 11358-1', 'Plastics — Thermogravimetry (TG) of polymers — Part 1: General principles', 'https://www.iso.org/standard/79999.html',
        'General principles of thermogravimetry for polymers.', 'Polimerler için termogravimetrinin genel ilkeleri.'),
      astm('ASTM E1131', 'Standard Test Method for Compositional Analysis by Thermogravimetry', 'https://store.astm.org/standards/e1131',
        'Splitting a sample into volatiles, polymer, carbon black and inert residue.', 'Numuneyi uçucular, polimer, karbon siyahı ve inert kalıntıya ayırma.'),
    ],
    specimen: {
      en: ['A representative piece; fillers and fibres are rarely spread evenly, so test more than one piece for filled compounds.', 'Similar size and shape between runs: powder and a single chunk decompose differently.'],
      tr: ['Temsil edici bir parça; dolgu ve elyaflar nadiren eşit dağılır, bu yüzden dolgulu kompaundlarda birden fazla parça test edin.', 'Deneyler arasında benzer boyut ve şekil: toz ile tek parça farklı bozunur.'],
    },
    conditioning: {
      en: ['Moisture shows up as the first mass-loss step; dry the sample if you only want the composition.'],
      tr: ['Nem ilk kütle kaybı basamağı olarak görünür; yalnızca bileşimi istiyorsanız numuneyi kurutun.'],
    },
    pitfalls: {
      en: ['Some fillers lose mass themselves when heated (carbonates, hydroxide flame retardants), which reads as extra polymer.'],
      tr: ['Bazı dolgular ısıtıldığında kendileri de kütle kaybeder (karbonatlar, hidroksit alev geciktiriciler); bu fazladan polimer gibi okunur.'],
    },
  },
  {
    slug: 'ftir',
    standards: [
      astm('ASTM E1252', 'Standard Practice for General Techniques for Obtaining Infrared Spectra for Qualitative Analysis', 'https://store.astm.org/standards/e1252',
        'General techniques for recording infrared spectra for identification.', 'Tanımlama amaçlı kızılötesi spektrum almanın genel teknikleri.'),
    ],
    noStandardNote: {
      en: 'There is no single ISO test standard for identifying a polymer by FTIR; labs follow general spectroscopy practice and their own reference libraries.',
      tr: 'Polimeri FTIR ile tanımlamak için tek bir ISO test standardı yoktur; laboratuvarlar genel spektroskopi pratiğini ve kendi referans kütüphanelerini izler.',
    },
    specimen: {
      en: ['ATR needs firm, even contact between sample and crystal; clean the surface first.', 'The surface may not be the bulk: coatings, bloomed additives or oxidation sit on top, so cut a fresh face to see underneath.', 'For transmission, press a thin film or use a microtome slice.'],
      tr: ['ATR, numune ile kristal arasında sıkı ve düzgün temas ister; önce yüzeyi temizleyin.', 'Yüzey kütleyi temsil etmeyebilir: kaplama, yüzeye çıkmış katkı veya oksidasyon üstte durur; altını görmek için taze bir yüzey kesin.', 'Geçirgenlik ölçümü için ince bir film presleyin veya mikrotom kesiti kullanın.'],
    },
    conditioning: { en: ['No conditioning needed; keep samples clean and dry.'], tr: ['Kondisyonlama gerekmez; numuneleri temiz ve kuru tutun.'] },
    pitfalls: {
      en: ['Fingerprints and mould release on the surface show up in the spectrum.'],
      tr: ['Yüzeydeki parmak izi ve kalıp ayırıcı spektrumda görünür.'],
    },
  },
  {
    slug: 'sem',
    standards: [],
    noStandardNote: {
      en: 'SEM imaging of polymers has no single product test standard; preparation and settings are set by the lab and must be reported.',
      tr: 'Polimerlerin SEM ile görüntülenmesi için tek bir ürün test standardı yoktur; hazırlama ve ayarları laboratuvar belirler ve raporlanmalıdır.',
    },
    specimen: {
      en: ['Fracture ductile polymers after cooling in liquid nitrogen (cryo-fracture), so the surface is not smeared.', 'Coat with a thin conductive layer (gold or carbon); use carbon when you need EDS element analysis.', 'Keep the real fracture surface of a failed part untouched and clean.'],
      tr: ['Sünek polimerleri sıvı azotta soğuttuktan sonra kırın (kriyo-kırma); böylece yüzey sıvanmaz.', 'İnce iletken bir tabakayla kaplayın (altın veya karbon); EDS element analizi gerekiyorsa karbon kullanın.', 'Hasarlı bir parçanın gerçek kırılma yüzeyine dokunmayın ve temiz tutun.'],
    },
    conditioning: { en: ['Dry samples before they go into the vacuum chamber.'], tr: ['Numuneleri vakum odasına girmeden önce kurutun.'] },
    pitfalls: {
      en: ['Too strong a beam can melt or crack the polymer and create features that were not there.'],
      tr: ['Fazla güçlü demet polimeri eritebilir veya çatlatabilir ve aslında olmayan izler oluşturabilir.'],
    },
  },
  {
    slug: 'ash-content',
    standards: [
      iso('ISO 3451-1', 'Plastics — Determination of ash — Part 1: General methods', 'https://www.iso.org/standard/71205.html',
        'General ashing methods; other parts cover specific polymers.', 'Genel kül yöntemleri; diğer bölümler belirli polimerleri kapsar.'),
      astm('ASTM D5630', 'Standard Test Method for Ash Content in Plastics', 'https://store.astm.org/d5630-22.html',
        'ASTM ash content method.', 'ASTM kül içeriği yöntemi.'),
    ],
    specimen: {
      en: ['Representative pellets or pieces; for filled compounds test several portions.', 'Pre-heat empty crucibles to constant mass before weighing in the sample.'],
      tr: ['Temsil edici granül veya parçalar; dolgulu kompaundlarda birkaç porsiyon test edin.', 'Numuneyi tartmadan önce boş krozeleri sabit kütleye gelene kadar ısıtın.'],
    },
    conditioning: { en: ['Dry the sample so moisture is not counted as polymer loss.'], tr: ['Nem polimer kaybı gibi sayılmasın diye numuneyi kurutun.'] },
    pitfalls: {
      en: ['Lifting the lid too early lets light ash blow away; cool crucibles in a desiccator before weighing.'],
      tr: ['Kapağı erken açmak hafif külün uçmasına yol açar; krozeleri tartmadan önce desikatörde soğutun.'],
    },
  },
  {
    slug: 'color-measurement',
    standards: [
      { body: 'ISO', code: 'ISO/CIE 11664-4', title: 'Colorimetry — Part 4: CIE 1976 L*a*b* colour space', url: 'https://www.iso.org/standard/74166.html', covers: { en: 'Defines the L*, a*, b* colour space.', tr: 'L*, a*, b* renk uzayını tanımlar.' } },
      { body: 'ISO', code: 'ISO/CIE 11664-6', title: 'Colorimetry — Part 6: CIEDE2000 colour-difference formula', url: 'https://www.iso.org/standard/82662.html', covers: { en: 'The CIEDE2000 colour-difference formula.', tr: 'CIEDE2000 renk farkı formülü.' } },
      astm('ASTM D2244', 'Standard Practice for Calculation of Color Tolerances and Color Differences from Instrumentally Measured Color Coordinates', 'https://store.astm.org/standards/d2244',
        'How to calculate colour differences and tolerances.', 'Renk farkı ve toleransların nasıl hesaplanacağı.'),
    ],
    specimen: {
      en: ['Plaques with the same thickness, gloss and texture as the standard they are compared with.', 'Thin or translucent plaques are measured over a defined backing, or stacked to opacity.', 'Let fresh mouldings settle before measuring; colour can still drift while the part cools and absorbs moisture.'],
      tr: ['Karşılaştırıldıkları standartla aynı kalınlıkta, parlaklıkta ve dokuda plakalar.', 'İnce veya yarı saydam plakalar tanımlı bir arka plan üzerinde ya da opak olana kadar üst üste konarak ölçülür.', 'Yeni kalıplanmış parçaları ölçmeden önce bekletin; parça soğurken ve nem alırken renk hâlâ kayabilir.'],
    },
    conditioning: { en: ['Measure at room temperature; some pigments change shade with temperature.'], tr: ['Oda sıcaklığında ölçün; bazı pigmentlerin tonu sıcaklıkla değişir.'] },
    pitfalls: {
      en: ['Comparing ΔE values calculated with different formulas or illuminants.'],
      tr: ['Farklı formül veya aydınlatıcıyla hesaplanmış ΔE değerlerini karşılaştırmak.'],
    },
  },
  {
    slug: 'rheology',
    standards: [
      iso('ISO 11443', 'Plastics — Determination of the fluidity of plastics using capillary and slit-die rheometers', 'https://www.iso.org/standard/80003.html',
        'Capillary and slit-die viscosity at processing shear rates.', 'İşleme kayma hızlarında kapiler ve yarık kalıp viskozitesi.'),
      iso('ISO 6721-10', 'Plastics — Determination of dynamic mechanical properties — Part 10: Complex shear viscosity using a parallel-plate and a cone-and-plate oscillatory rheometer', 'https://www.iso.org/standard/84510.html',
        'Oscillatory plate–plate and cone–plate melt rheology.', 'Salınımlı plaka–plaka ve koni–plaka eriyik reolojisi.'),
      astm('ASTM D3835', 'Standard Test Method for Determination of Properties of Polymeric Materials by Means of a Capillary Rheometer', 'https://store.astm.org/standards/d3835',
        'ASTM capillary rheometry.', 'ASTM kapiler reometri.'),
      astm('ASTM D4440', 'Standard Test Method for Plastics: Dynamic Mechanical Properties Melt Rheology', 'https://store.astm.org/standards/d4440',
        'ASTM oscillatory melt rheology.', 'ASTM salınımlı eriyik reolojisi.'),
    ],
    specimen: {
      en: ['Capillary: dried granules, loaded and packed in steps to drive out air.', 'Plate–plate: bubble-free discs, usually compression moulded (ISO 293, ASTM D4703).'],
      tr: ['Kapiler: kurutulmuş granül, havayı çıkarmak için adım adım doldurulup sıkıştırılır.', 'Plaka–plaka: kabarcıksız diskler, genellikle preste kalıplanır (ISO 293, ASTM D4703).'],
    },
    conditioning: { en: ['Dry moisture-sensitive polymers; use a nitrogen purge for polymers that oxidise during long tests.'], tr: ['Neme hassas polimerleri kurutun; uzun testlerde oksitlenen polimerler için azot süpürmesi kullanın.'] },
    pitfalls: {
      en: ['Long residence at temperature degrades or cross-links the melt; run a time sweep to check stability.'],
      tr: ['Sıcaklıkta uzun bekleme eriyiği bozar veya çapraz bağlar; kararlılığı kontrol etmek için zaman taraması yapın.'],
    },
  },
  {
    slug: 'hdt',
    standards: [
      iso('ISO 75-1', 'Plastics — Determination of temperature of deflection under load — Part 1: General test method', 'https://www.iso.org/standard/77576.html',
        'General method and apparatus.', 'Genel yöntem ve cihaz.'),
      iso('ISO 75-2', 'Plastics — Determination of temperature of deflection under load — Part 2: Plastics and ebonite', 'https://www.iso.org/standard/55653.html',
        'Method A (1.80 MPa), B (0.45 MPa) and C (8.00 MPa) flexural stress.', 'A (1,80 MPa), B (0,45 MPa) ve C (8,00 MPa) eğilme gerilmesi yöntemleri.'),
      astm('ASTM D648', 'Standard Test Method for Deflection Temperature of Plastics Under Flexural Load in the Edgewise Position', 'https://store.astm.org/standards/d648',
        'ASTM HDT with the bar loaded edgewise.', 'Çubuğun kenarından yüklendiği ASTM HDT.'),
    ],
    specimen: {
      en: [MOULDED_BAR.en, 'Say whether the bar was tested flatwise or edgewise and under which stress (method A, B or C); results from different set-ups are not comparable.'],
      tr: [MOULDED_BAR.tr, 'Çubuğun yüzeyden mi kenardan mı ve hangi gerilmede (A, B veya C yöntemi) test edildiğini belirtin; farklı düzeneklerin sonuçları karşılaştırılamaz.'],
    },
    conditioning: {
      en: [...STD_CONDITIONING.en, 'Annealing raises HDT of many semi-crystalline polymers; if bars were annealed, report how.'],
      tr: [...STD_CONDITIONING.tr, 'Tavlama birçok yarı kristalin polimerin HDT değerini yükseltir; çubuklar tavlandıysa nasıl yapıldığını raporlayın.'],
    },
    pitfalls: {
      en: ['Moulded-in stress relaxes as the bar heats and adds extra deflection, so moulding conditions affect the result.'],
      tr: ['Kalıplamadan kalan iç gerilme çubuk ısınırken gevşer ve ek sehim yaratır; bu yüzden kalıplama koşulları sonucu etkiler.'],
    },
  },
  {
    slug: 'vicat',
    standards: [
      iso('ISO 306', 'Plastics — Thermoplastic materials — Determination of Vicat softening temperature (VST)', 'https://www.iso.org/standard/82176.html',
        'Methods A50, B50, A120 and B120: 10 N or 50 N force, 50 or 120 °C/h heating.', 'A50, B50, A120 ve B120 yöntemleri: 10 N veya 50 N kuvvet, 50 veya 120 °C/sa ısıtma.'),
      astm('ASTM D1525', 'Standard Test Method for Vicat Softening Temperature of Plastics', 'https://store.astm.org/standards/d1525',
        'ASTM Vicat method.', 'ASTM Vicat yöntemi.'),
    ],
    specimen: {
      en: ['A flat piece with parallel, smooth faces, at least as thick as the standard requires, cut from a moulded plaque, bar or part.', 'Report the method code (for example B50), because force and heating rate change the result.'],
      tr: ['Kalıplanmış plaka, çubuk veya parçadan kesilmiş; yüzeyleri paralel ve düzgün, standardın istediği kalınlıkta düz bir parça.', 'Yöntem kodunu (örneğin B50) raporlayın; kuvvet ve ısıtma hızı sonucu değiştirir.'],
    },
    conditioning: STD_CONDITIONING,
    pitfalls: {
      en: ['A rough or curved surface lets the needle sink early and lowers the result.'],
      tr: ['Pürüzlü veya kavisli yüzey iğnenin erken batmasına izin verir ve sonucu düşürür.'],
    },
  },
  {
    slug: 'water-absorption',
    standards: [
      iso('ISO 62', 'Plastics — Determination of water absorption', 'https://www.iso.org/standard/41672.html',
        'Water uptake after immersion or humid exposure.', 'Daldırma veya nemli ortam sonrası su alımı.'),
      astm('ASTM D570', 'Standard Test Method for Water Absorption of Plastics', 'https://store.astm.org/standards/d570',
        'ASTM water absorption method.', 'ASTM su emme yöntemi.'),
    ],
    specimen: {
      en: ['Discs or squares of the size the standard sets, with clean machined edges.', 'Dry the specimens to constant mass before the test, then weigh them after immersion or humid exposure.'],
      tr: ['Standardın belirttiği boyutta, kenarları temiz işlenmiş disk veya kareler.', 'Numuneleri testten önce sabit kütleye kadar kurutun, sonra daldırma veya nemli ortamdan sonra tartın.'],
    },
    conditioning: {
      en: ['Report whether the value is after a fixed time or at saturation; the two can differ greatly for polyamides.'],
      tr: ['Değerin sabit bir süre sonunda mı yoksa doygunlukta mı olduğunu raporlayın; poliamidlerde ikisi arasında büyük fark olabilir.'],
    },
    pitfalls: {
      en: ['Water left on the surface when weighing makes the result too high; blot all specimens the same way.'],
      tr: ['Tartarken yüzeyde kalan su sonucu yüksek gösterir; tüm numuneleri aynı şekilde kurulayın.'],
    },
  },
  {
    slug: 'moisture-content',
    standards: [
      iso('ISO 15512', 'Plastics — Determination of water content', 'https://www.iso.org/standard/70025.html',
        'Water content of plastics, including Karl Fischer methods.', 'Plastiklerin su içeriği, Karl Fischer yöntemleri dahil.'),
      astm('ASTM D6980', 'Standard Test Method for Determination of Moisture in Plastics by Loss in Weight', 'https://store.astm.org/standards/d6980',
        'Moisture by loss in weight on heating.', 'Isıtmayla kütle kaybından nem.'),
    ],
    specimen: {
      en: ['Take granules straight from the dryer or hopper into a dry, sealed container and test quickly.', 'Loss-in-weight methods also count other volatiles as moisture; Karl Fischer responds to water only.'],
      tr: ['Granülü doğrudan kurutucudan veya hazneden kuru, kapalı bir kaba alın ve hemen test edin.', 'Kütle kaybı yöntemleri diğer uçucuları da nem olarak sayar; Karl Fischer yalnızca suya tepki verir.'],
    },
    conditioning: { en: ['None: the point is to measure the moisture as it is.'], tr: ['Yok: amaç nemi olduğu gibi ölçmektir.'] },
    pitfalls: {
      en: ['A few minutes in humid air is enough for PA or PET to pick up water and spoil the result.'],
      tr: ['PA veya PET’in nem alıp sonucu bozması için nemli havada birkaç dakika yeterlidir.'],
    },
  },
  {
    slug: 'flammability-ul94',
    standards: [
      { body: 'UL', code: 'UL 94', title: 'Tests for Flammability of Plastic Materials for Parts in Devices and Appliances', url: 'https://standardscatalog.ul.com/ProductDetail.aspx?productId=UL94',
        covers: { en: 'Classes HB, V-0, V-1, V-2, 5VA, 5VB, plus VTM for thin films and HF/HBF for foams.', tr: 'HB, V-0, V-1, V-2, 5VA, 5VB sınıfları; ince filmler için VTM, köpükler için HF/HBF.' } },
      { body: 'IEC', code: 'IEC 60695-11-10', title: 'Fire hazard testing — Part 11-10: Test flames — 50 W horizontal and vertical flame test methods', url: 'https://webstore.iec.ch/en/publication/2938',
        covers: { en: 'IEC horizontal and vertical 50 W flame tests, the counterpart of UL 94 HB and V.', tr: 'UL 94 HB ve V’nin karşılığı olan IEC yatay ve dikey 50 W alev testleri.' } },
    ],
    specimen: {
      en: ['Moulded bars at each thickness you want rated: a rating applies to the thickness, and often the colour, that was tested.', 'Bars are tested both after standard conditioning and after oven ageing.'],
      tr: ['Sınıflandırılmasını istediğiniz her kalınlıkta kalıplanmış çubuklar: sınıf yalnızca test edilen kalınlık ve çoğu zaman renk için geçerlidir.', 'Çubuklar hem standart kondisyonlamadan hem de fırında yaşlandırmadan sonra test edilir.'],
    },
    conditioning: STD_CONDITIONING,
    pitfalls: {
      en: ['A UL 94 class is a material screening result, not a fire rating of the finished product.', 'Recycled content, a new colour or a new supplier can change the class.'],
      tr: ['UL 94 sınıfı bir malzeme tarama sonucudur, bitmiş ürünün yangın sınıfı değildir.', 'Geri dönüşüm oranı, yeni bir renk veya yeni bir tedarikçi sınıfı değiştirebilir.'],
    },
  },
  {
    slug: 'dma',
    standards: [
      iso('ISO 6721-1', 'Plastics — Determination of dynamic mechanical properties — Part 1: General principles', 'https://www.iso.org/standard/73142.html',
        'General principles of dynamic mechanical analysis.', 'Dinamik mekanik analizin genel ilkeleri.'),
      iso('ISO 6721-11', 'Plastics — Determination of dynamic mechanical properties — Part 11: Glass transition temperature', 'https://www.iso.org/standard/74988.html',
        'How to read the glass transition temperature from DMA.', 'Camsı geçiş sıcaklığının DMA’dan nasıl okunacağı.'),
      astm('ASTM D4065', 'Standard Practice for Plastics: Dynamic Mechanical Properties: Determination and Report of Procedures', 'https://store.astm.org/standards/d4065',
        'How to run and report DMA tests.', 'DMA testlerinin nasıl yapılacağı ve raporlanacağı.'),
    ],
    specimen: {
      en: ['Rectangular bars of even thickness, moulded or machined; films are tested in tension.', 'Choose the clamp to suit the stiffness: dual cantilever, three-point bending or tension.'],
      tr: ['Kalınlığı düzgün, kalıplanmış veya işlenmiş dikdörtgen çubuklar; filmler çekmede test edilir.', 'Bağlama düzenini rijitliğe göre seçin: çift konsol, üç nokta eğme veya çekme.'],
    },
    conditioning: withPa(STD_CONDITIONING),
    pitfalls: {
      en: ['Tg depends on frequency and on which signal you read (storage modulus onset, loss modulus peak or tan δ peak); always say which.'],
      tr: ['Tg frekansa ve hangi sinyalin okunduğuna (depolama modülü başlangıcı, kayıp modülü piki veya tan δ piki) bağlıdır; hangisi olduğunu her zaman belirtin.'],
    },
  },
  {
    slug: 'puncture-impact',
    standards: [
      iso('ISO 6603-2', 'Plastics — Determination of puncture impact behaviour of rigid plastics — Part 2: Instrumented impact testing', 'https://www.iso.org/standard/82175.html',
        'Instrumented falling-weight puncture of plates.', 'Plakaların enstrümanlı düşen ağırlık delme testi.'),
      astm('ASTM D3763', 'Standard Test Method for High Speed Puncture Properties of Plastics Using Load and Displacement Sensors', 'https://store.astm.org/standards/d3763',
        'ASTM high-speed instrumented puncture.', 'ASTM yüksek hızlı enstrümanlı delme.'),
    ],
    specimen: {
      en: ['Flat plates or discs; ISO 20753 defines square plates of 1 mm (D1) and 2 mm (D2) thickness for such tests.', 'Report clamping, striker size and whether the striker was lubricated.'],
      tr: ['Düz plaka veya diskler; ISO 20753 bu tür testler için 1 mm (D1) ve 2 mm (D2) kalınlığında kare plakalar tanımlar.', 'Sıkıştırmayı, vurucu boyutunu ve vurucunun yağlanıp yağlanmadığını raporlayın.'],
    },
    conditioning: STD_CONDITIONING,
    pitfalls: {
      en: ['Report the failure mode (ductile or brittle) with the energy; the same energy can hide very different behaviour.'],
      tr: ['Enerjiyle birlikte kırılma türünü (sünek veya gevrek) raporlayın; aynı enerji çok farklı davranışları gizleyebilir.'],
    },
  },
];

export const getTestStandards = (slug: string) => TEST_STANDARDS.find((t) => t.slug === slug);

/* ---------- Specimen preparation guide (one page for all tests) ---------- */

export interface PrepStep {
  key: string;
  title: Bi<string>;
  body: Bi<string[]>;
  standards: StandardRef[];
}

export const SPECIMEN_PREP_STEPS: PrepStep[] = [
  {
    key: 'material',
    title: { en: 'Get the material into a known state', tr: 'Malzemeyi bilinen bir duruma getirin' },
    body: {
      en: ['Take a representative sample of the batch and note grade, batch number and any regrind or masterbatch.', 'Dry moisture-sensitive polymers (PA, PET, PBT, PC and others) the way the supplier datasheet says, and record it.'],
      tr: ['Partiden temsil edici bir numune alın; grade, parti numarası ve varsa kırma veya masterbatch’i not edin.', 'Neme hassas polimerleri (PA, PET, PBT, PC ve diğerleri) tedarikçinin teknik föyünde yazdığı gibi kurutun ve kaydedin.'],
    },
    standards: [],
  },
  {
    key: 'moulding',
    title: { en: 'Make the specimens', tr: 'Numuneleri üretin' },
    body: {
      en: ['Injection moulding (ISO 294-1) gives multipurpose specimens and bars that match datasheet values.', 'Compression moulding (ISO 293, ASTM D4703) gives plaques with a controlled cooling history, used for density, plates and sheets to machine from.', 'Machining (ISO 2818) cuts specimens from sheets or real parts. Use sharp tools and slow feeds so the edges do not melt or crack.'],
      tr: ['Enjeksiyon kalıplama (ISO 294-1), teknik föy değerleriyle uyumlu çok amaçlı numune ve çubuklar verir.', 'Pres kalıplama (ISO 293, ASTM D4703), soğuma geçmişi kontrollü plakalar verir; yoğunluk ölçümü ve işlenecek plaka ile levhalar için kullanılır.', 'Talaşlı işleme (ISO 2818), levhalardan veya gerçek parçalardan numune keser. Kenarlar erimesin veya çatlamasın diye keskin takım ve yavaş ilerleme kullanın.'],
    },
    standards: [P.iso294, P.iso293, P.astmD4703, P.iso2818],
  },
  {
    key: 'geometry',
    title: { en: 'Use the standard specimen shapes', tr: 'Standart numune şekillerini kullanın' },
    body: {
      en: ['A1: the injection-moulded multipurpose specimen, the same as type 1A of ISO 527-2:2012. A2: the same shape machined.', 'B2: an 80 × 10 × 4 mm bar cut from the centre of A1, used for flexural, Izod, Charpy and HDT tests.', 'D1 and D2: square plates 1 mm and 2 mm thick, for puncture impact and similar tests.'],
      tr: ['A1: enjeksiyonla kalıplanmış çok amaçlı numune; ISO 527-2:2012’deki tip 1A ile aynıdır. A2: aynı şeklin işlenmiş hali.', 'B2: A1’in ortasından kesilen 80 × 10 × 4 mm çubuk; eğilme, Izod, Charpy ve HDT testlerinde kullanılır.', 'D1 ve D2: 1 mm ve 2 mm kalınlığında kare plakalar; delme darbe ve benzeri testler için.'],
    },
    standards: [P.iso20753],
  },
  {
    key: 'notching',
    title: { en: 'Notch, then check the notch', tr: 'Çentik açın, sonra çentiği kontrol edin' },
    body: {
      en: ['Machine notches after moulding with a sharp cutter, before conditioning.', 'Check the notch geometry under a projector or microscope; a blunt notch makes the material look tougher.'],
      tr: ['Çentikleri kalıplamadan sonra, kondisyonlamadan önce keskin bir bıçakla işleyin.', 'Çentik geometrisini projektör veya mikroskopla kontrol edin; kör bir çentik malzemeyi olduğundan tok gösterir.'],
    },
    standards: [P.iso2818],
  },
  {
    key: 'conditioning',
    title: { en: 'Condition the specimens', tr: 'Numuneleri kondisyonlayın' },
    body: {
      en: ['ISO 291 standard atmospheres: 23 °C / 50 % RH, required for comparable data such as databases, and 27 °C / 65 % RH for tropical countries.', 'Tolerance class 1 is ±1 °C and ±5 % RH; class 2 is ±2 °C and ±10 % RH.', 'Minimum conditioning time in these atmospheres is 88 hours; conditioning at ambient laboratory temperature (18 to 28 °C) needs at least 4 hours.', 'ASTM work follows ASTM D618 unless the material specification says otherwise. For polyamides, ISO 1110 gives accelerated conditioning.'],
      tr: ['ISO 291 standart atmosferleri: veri tabanları gibi karşılaştırmalı veriler için zorunlu olan 23 °C / %50 bağıl nem ve tropik ülkeler için 27 °C / %65 bağıl nem.', 'Tolerans sınıfı 1: ±1 °C ve ±%5 bağıl nem; sınıf 2: ±2 °C ve ±%10 bağıl nem.', 'Bu atmosferlerde en kısa kondisyonlama süresi 88 saattir; laboratuvar ortam sıcaklığında (18–28 °C) kondisyonlama için en az 4 saat gerekir.', 'ASTM çalışmalarında, malzeme spesifikasyonu aksini söylemedikçe ASTM D618 izlenir. Poliamidler için ISO 1110 hızlandırılmış kondisyonlama verir.'],
    },
    standards: [P.iso291, P.astmD618, P.iso1110],
  },
  {
    key: 'records',
    title: { en: 'Label and record everything', tr: 'Her şeyi etiketleyin ve kaydedin' },
    body: {
      en: ['Mark specimens outside the tested zone (for bars, outside the central 64 mm).', 'Record flow direction, gate side, moulding or machining conditions, drying and conditioning. These are the first questions when results look odd.'],
      tr: ['Numuneleri test edilen bölgenin dışında işaretleyin (çubuklarda ortadaki 64 mm’nin dışında).', 'Akış yönünü, yolluk tarafını, kalıplama veya işleme koşullarını, kurutmayı ve kondisyonlamayı kaydedin. Sonuçlar tuhaf göründüğünde ilk sorulan sorular bunlardır.'],
    },
    standards: [],
  },
];

/** Which specimen goes to which test (summary table on the guide page). */
export const SPECIMEN_MAP: { specimen: Bi<string>; tests: string[] }[] = [
  { specimen: { en: 'A1 multipurpose specimen (moulded)', tr: 'A1 çok amaçlı numune (kalıplanmış)' }, tests: ['tensile'] },
  { specimen: { en: 'B2 bar, 80 × 10 × 4 mm', tr: 'B2 çubuk, 80 × 10 × 4 mm' }, tests: ['flexural', 'izod', 'charpy', 'hdt'] },
  { specimen: { en: 'D1 / D2 square plates', tr: 'D1 / D2 kare plakalar' }, tests: ['puncture-impact'] },
  { specimen: { en: 'Flat plaques or pieces', tr: 'Düz plaka veya parçalar' }, tests: ['shore-a', 'shore-d', 'vicat', 'water-absorption', 'color-measurement', 'dma'] },
  { specimen: { en: 'Small cut pieces or granules', tr: 'Küçük kesilmiş parçalar veya granül' }, tests: ['density', 'dsc', 'tga', 'ash-content', 'ftir', 'mfi-mfr', 'moisture-content', 'rheology'] },
];

/**
 * Nominal dimensions (mm) used to draw the specimens on the specimen guide and the tensile page.
 * Only values stated by the standard and confirmed in two independent places are listed here;
 * the fillet radius is drawn but not labelled because we could not confirm it for the current editions.
 * - ISO 527-2 type 1A = ISO 20753 type A1 (ISO 20753:2023 table 1): Shimadzu ISO 527 specification page
 *   (l3 170, l1 80, L0 75, b1 10, b2 20, h 4, L 115) and Instron ISO 527-2 page (b1 10, h 4, preferred L0 75).
 * - ASTM D638 type I: Shimadzu ASTM D638 page (165, 57, 50, 13, 19, 115) and Instron ASTM D638 page
 *   (165, 57, 50, 13, 19, thickness ≤ 7).
 * - ISO B2 bar 80 × 10 × 4 and D1/D2 plate thicknesses: see PREP_STANDARDS / SPECIMEN_PREP_STEPS above.
 */
export type SpecimenDims = { overall: number; parallel: number; gauge: number; narrow: number; ends: number; grips: number; thickness: string };
export const SPECIMEN_GEOMETRY = {
  isoA1: { overall: 170, parallel: 80, gauge: 75, narrow: 10, ends: 20, grips: 115, thickness: '4' },
  astmTypeI: { overall: 165, parallel: 57, gauge: 50, narrow: 13, ends: 19, grips: 115, thickness: '≤ 7' },
  isoB2: { length: 80, width: 10, thickness: 4 },
  isoD: { d1: 1, d2: 2 },
} as const satisfies { isoA1: SpecimenDims; astmTypeI: SpecimenDims; isoB2: object; isoD: object };

/** Where the drawn dimensions were checked (spec pages of test-machine makers; standards themselves are paywalled). */
export const SPECIMEN_GEOMETRY_SOURCES = [
  { label: 'Shimadzu: ISO 527 specimen specs', url: 'https://ssi.shimadzu.com/products/materials-testing/uni-ttm-system/tensile-test-methods-for-plastics-iso-527-and-jis-k-7161/spec.html' },
  { label: 'Instron: ISO 527-2', url: 'https://www.instron.com/en/testing-solutions/iso-527-2' },
  { label: 'Shimadzu: ASTM D638 specimen specs', url: 'https://www.shimadzu.com/an/products/materials-testing/uni-ttm-system/tensile-test-methods-for-plastics-astm-d638/spec.html' },
  { label: 'Instron: ASTM D638', url: 'https://www.instron.com/en/testing-solutions/astm-standards/astm-d638' },
] as const;
