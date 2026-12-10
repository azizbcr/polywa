import type { Bi, ReviewState } from './types';
import { CAR_AREAS, CAR_PARTS } from './car-parts';

/** A part shown on a sector's clickable scene, with the polymers it is commonly made from (qualitative). */
export interface ScenePartContent {
  key: string;
  area: string;
  name: Bi<string>;
  why: Bi<string>;
  polymers: string[];
  review: ReviewState;
}

export interface MarketScene {
  title: Bi<string>;
  lead: Bi<string>;
  areas: { key: string; name: Bi<string> }[];
  parts: ScenePartContent[];
}

const d = 'draft' as const;
const p = (key: string, area: string, en: string, tr: string, whyEn: string, whyTr: string, polymers: string[]): ScenePartContent => ({
  key, area, name: { en, tr }, why: { en: whyEn, tr: whyTr }, polymers, review: d,
});

const PACKAGING: MarketScene = {
  title: { en: 'Which plastic is in which package?', tr: 'Hangi ambalaj hangi plastikten?' },
  lead: {
    en: 'A kitchen counter, a bathroom shelf and a pallet in the warehouse. Tap a number to see what each package is made of and why.',
    tr: 'Bir mutfak tezgâhı, bir banyo rafı ve depodaki bir palet. Numaralara dokun, her ambalajın neyden yapıldığını ve nedenini gör.',
  },
  areas: [
    { key: 'food', name: { en: 'Food and drink', tr: 'Gıda ve içecek' } },
    { key: 'home', name: { en: 'Home and personal care', tr: 'Ev ve kişisel bakım' } },
    { key: 'transport', name: { en: 'Transport packaging', tr: 'Taşıma ambalajı' } },
  ],
  parts: [
    p('water-bottle', 'food', 'Water and soft-drink bottle', 'Su ve meşrubat şişesi',
      'Glass-clear, light and strong enough for carbonation once the PET is stretched during blowing. Widely collected and recycled.',
      'Şişirme sırasında gerdirilen PET cam gibi şeffaf, hafif ve gazlı içeceğe dayanacak kadar güçlüdür. Yaygın olarak toplanır ve geri dönüştürülür.', ['pet']),
    p('cap', 'food', 'Bottle cap', 'Şişe kapağı',
      'Must seal tightly, open with a click and survive the capping machine; tough, slightly flexible polyolefins do this well.',
      'Sıkı kapatmalı, tık sesiyle açılmalı ve kapak makinesine dayanmalı; tok ve hafif esnek poliolefinler bunu iyi yapar.', ['hdpe', 'pp']),
    p('milk', 'food', 'Milk jug', 'Süt şişesi',
      'Blow-moulded with a handle in one piece; HDPE is light, tough, food-safe and easy to recycle.',
      'Kulpuyla birlikte tek parça şişirilir; HDPE hafif, tok, gıdaya uygun ve kolay geri dönüştürülebilir.', ['hdpe']),
    p('yoghurt', 'food', 'Yoghurt cup', 'Yoğurt kabı',
      'Thermoformed at high speed from thin sheet; PP handles warm filling, PS breaks off cleanly in multipacks.',
      'İnce levhadan yüksek hızda termoform edilir; PP sıcak dolumu kaldırır, PS çoklu paketlerde temizce kopar.', ['pp', 'ps']),
    p('tray', 'food', 'Meat tray with barrier lid', 'Bariyerli et tepsisi',
      'A clear or coloured tray with a thin barrier layer keeps oxygen out so the meat stays fresh in a modified atmosphere.',
      'İnce bir bariyer katmanlı şeffaf veya renkli tepsi oksijeni dışarıda tutar; et, değiştirilmiş atmosferde taze kalır.', ['pet', 'evoh', 'pp']),
    p('snack', 'food', 'Snack bag', 'Cips paketi',
      'Several thin layers: oriented PP for print and stiffness, a metallised or barrier layer against light and oxygen, a PE sealing layer.',
      'Birkaç ince katman: baskı ve rijitlik için yönlendirilmiş PP, ışığa ve oksijene karşı metalize veya bariyer katman, PE kaynak katmanı.', ['pp', 'pet', 'ldpe']),
    p('cling', 'food', 'Cling film', 'Streç film (mutfak)',
      'Thin, clingy and stretchy film that sticks to itself and the bowl.',
      'Kendine ve kaba yapışan, ince ve esnek film.', ['ldpe', 'lldpe', 'pvc']),
    p('shampoo', 'home', 'Shampoo and detergent bottle', 'Şampuan ve deterjan şişesi',
      'Blow-moulded, resistant to surfactants and squeezable; often coloured with masterbatch.',
      'Şişirilerek üretilir, yüzey aktif maddelere dayanıklı ve sıkılabilir; çoğunlukla masterbatch ile renklendirilir.', ['hdpe', 'pp']),
    p('tube', 'home', 'Toothpaste and cream tube', 'Diş macunu ve krem tüpü',
      'A laminate or co-extruded tube that springs back, keeps aroma in and is sealed at the end.',
      'Geri esneyen, aromayı içinde tutan ve ucundan kaynatılan laminat veya ko-ekstrüde tüp.', ['ldpe', 'hdpe', 'evoh']),
    p('blister', 'home', 'Blister pack', 'Blister ambalaj',
      'Thermoformed clear film with small pockets, sealed to foil or card; must protect tablets from moisture.',
      'Küçük gözlü, folyo veya kartona yapıştırılan şeffaf termoform film; tabletleri nemden korumalıdır.', ['pvc', 'pet']),
    p('stretch', 'transport', 'Pallet stretch wrap', 'Palet streç filmi',
      'Very thin, very stretchy film that holds a load together by its own tension.',
      'Yükü kendi gerginliğiyle bir arada tutan, çok ince ve çok esnek film.', ['lldpe']),
    p('crate', 'transport', 'Crate and pallet', 'Kasa ve palet',
      'Injection-moulded, tough in the cold, easy to wash and used for years.',
      'Enjeksiyonla üretilir; soğukta tok, kolay yıkanır ve yıllarca kullanılır.', ['hdpe', 'pp']),
    p('foam', 'transport', 'Protective foam', 'Koruyucu köpük',
      'Light, shock-absorbing foam blocks and loose fill.',
      'Hafif, darbe sönümleyen köpük bloklar ve dolgu parçaları.', ['eps', 'ldpe']),
  ],
};

const CONSTRUCTION: MarketScene = {
  title: { en: 'Where is plastic in a house?', tr: 'Bir evde plastik nerede?' },
  lead: {
    en: 'A cut through a house: roof, walls, windows, pipes and cables. Tap a number to see the polymers and why they are used.',
    tr: 'Bir evin kesiti: çatı, duvarlar, pencereler, borular ve kablolar. Numaralara dokun, kullanılan polimerleri ve nedenini gör.',
  },
  areas: [
    { key: 'envelope', name: { en: 'Roof, walls and windows', tr: 'Çatı, duvar ve pencereler' } },
    { key: 'services', name: { en: 'Pipes and cables', tr: 'Borular ve kablolar' } },
    { key: 'inside', name: { en: 'Inside', tr: 'İç mekân' } },
  ],
  parts: [
    p('roof-membrane', 'envelope', 'Roof membrane', 'Çatı membranı',
      'Flat roofs need a waterproof sheet that stays flexible in sun and frost for decades.',
      'Düz çatılar, güneşte ve donda yıllarca esnek kalan su geçirmez bir örtü ister.', ['tpo', 'pvc', 'epdm']),
    p('insulation-roof', 'envelope', 'Roof and wall insulation boards', 'Çatı ve duvar yalıtım levhaları',
      'Closed-cell foams trap gas and slow heat flow; boards are light and easy to cut.',
      'Kapalı hücreli köpükler gazı hapseder ve ısı akışını yavaşlatır; levhalar hafiftir ve kolay kesilir.', ['pir', 'pur', 'eps']),
    p('perimeter', 'envelope', 'Foundation and perimeter insulation', 'Temel ve perimetre yalıtımı',
      'In contact with soil and water: needs a foam that takes compression and absorbs little water.',
      'Toprak ve suyla temas eder: basınca dayanan ve az su emen bir köpük gerekir.', ['xps']),
    p('window', 'envelope', 'Window frames', 'Pencere profilleri',
      'Extruded hollow profiles with steel inserts; rigid PVC insulates well and needs no painting.',
      'Çelik takviyeli, ekstrüde içi boş profiller; sert PVC iyi yalıtır ve boya gerektirmez.', ['pvc-u']),
    p('skylight', 'envelope', 'Skylights and roof sheets', 'Çatı ışıklığı ve şeffaf çatı levhaları',
      'Multiwall sheets let light through, take hail impact and insulate better than single glass.',
      'Çok cidarlı levhalar ışık geçirir, dolu darbesine dayanır ve tek camdan daha iyi yalıtır.', ['pc', 'pmma']),
    p('gutter', 'envelope', 'Gutters and downpipes', 'Oluk ve yağmur iniş boruları',
      'Weather-resistant extruded profiles that do not rust.',
      'Paslanmayan, hava koşullarına dayanıklı ekstrüde profiller.', ['pvc-u']),
    p('drain', 'services', 'Drain and sewer pipes', 'Atık su ve kanalizasyon boruları',
      'Smooth, chemical-resistant pipes that are light to lay and easy to join.',
      'Döşemesi kolay ve hafif, iç yüzeyi pürüzsüz, kimyasala dayanıklı borular.', ['pvc-u', 'pp', 'hdpe']),
    p('hot-water', 'services', 'Hot and cold water pipes', 'Sıcak ve soğuk su boruları',
      'Must carry hot water under pressure for decades and resist chlorine; cross-linked or random-copolymer grades do this.',
      'Yıllarca basınç altında sıcak suyu taşımalı ve klora dayanmalıdır; çapraz bağlı veya random kopolimer tipler bunu sağlar.', ['pe-x', 'pp-r', 'pe-rt']),
    p('underfloor', 'services', 'Underfloor heating pipes', 'Yerden ısıtma boruları',
      'Long flexible coils with an oxygen barrier layer to protect the boiler.',
      'Kazanı korumak için oksijen bariyer katmanlı, uzun esnek kangallar.', ['pe-x', 'pe-rt', 'evoh']),
    p('mains', 'services', 'Water and gas mains', 'Şebeke su ve doğalgaz boruları',
      'Buried pressure pipes joined by fusion welding into one leak-free line.',
      'Füzyon kaynağıyla tek parça, sızdırmaz bir hatta birleştirilen gömülü basınçlı borular.', ['hdpe']),
    p('cables', 'services', 'Cables and conduits', 'Kablolar ve kablo kanalları',
      'Insulation must not conduct and must behave safely in a fire; conduits protect cables in walls.',
      'Yalıtım iletken olmamalı ve yangında güvenli davranmalıdır; kanallar duvardaki kabloları korur.', ['pvc', 'pe-x', 'pp']),
    p('floor', 'inside', 'Vinyl and laminate flooring', 'Vinil ve laminat zemin',
      'Hard-wearing, water-resistant and easy to clean surfaces.',
      'Aşınmaya dayanıklı, suya karşı dirençli ve kolay temizlenen yüzeyler.', ['pvc']),
    p('dpm', 'inside', 'Vapour barrier and damp-proof membrane', 'Buhar kesici ve nem bariyeri',
      'Thin PE films stop moisture moving through floors and walls.',
      'İnce PE filmler nemin döşeme ve duvarlardan geçmesini engeller.', ['ldpe']),
  ],
};

const ELECTRICAL: MarketScene = {
  title: { en: 'What is inside a laptop and a wall socket?', tr: 'Dizüstü bilgisayarda ve prizde neler var?' },
  lead: {
    en: 'A laptop, its charger and the socket on the wall. Tap a number to see which polymers do which job.',
    tr: 'Bir dizüstü bilgisayar, şarj aleti ve duvardaki priz. Numaralara dokun, hangi polimerin hangi işi yaptığını gör.',
  },
  areas: [
    { key: 'device', name: { en: 'Device', tr: 'Cihaz' } },
    { key: 'power', name: { en: 'Power and wiring', tr: 'Güç ve kablolama' } },
  ],
  parts: [
    p('housing', 'device', 'Housing', 'Gövde',
      'Thin walls, a good surface, toughness when dropped and often flame retardancy.',
      'İnce cidar, iyi yüzey, düştüğünde tokluk ve çoğunlukla alev geciktiricilik.', ['pc-abs', 'pc', 'abs']),
    p('keys', 'device', 'Keycaps', 'Klavye tuşları',
      'Must keep their print and not become shiny with wear.',
      'Baskısını korumalı ve kullandıkça parlamamalıdır.', ['abs', 'pbt']),
    p('screen', 'device', 'Display films and light guide', 'Ekran filmleri ve ışık kılavuzu',
      'Optical films and a clear plate spread the backlight evenly over the screen.',
      'Optik filmler ve şeffaf bir plaka arka ışığı ekrana eşit yayar.', ['pmma', 'pet', 'pc']),
    p('board', 'device', 'Circuit board', 'Devre kartı',
      'Glass-fibre fabric in a cured epoxy resin: stiff, insulating and stable when soldered.',
      'Kürlenmiş epoksi reçine içinde cam elyaf kumaş: rijit, yalıtkan ve lehimlemede kararlı.', ['epoxy']),
    p('flex', 'device', 'Flexible circuits', 'Esnek devreler',
      'Very thin films that bend thousands of times and survive soldering heat.',
      'Binlerce kez bükülen ve lehim ısısına dayanan çok ince filmler.', ['pi']),
    p('connector', 'device', 'Internal connectors', 'İç konnektörler',
      'Small precise parts with thin walls that must keep their shape in reflow soldering.',
      'Reflow lehimlemede şeklini koruması gereken, ince cidarlı küçük hassas parçalar.', ['pa66', 'pbt', 'pps']),
    p('fan', 'device', 'Cooling fan', 'Soğutma fanı',
      'Light, stiff and balanced blades, often glass-filled.',
      'Hafif, rijit ve dengeli kanatlar; çoğunlukla cam elyaf katkılı.', ['pbt', 'pa66']),
    p('charger', 'power', 'Charger housing', 'Şarj aleti gövdesi',
      'Must stay safe when hot and not spread a flame.',
      'Isındığında güvenli kalmalı ve alevi yaymamalıdır.', ['pc', 'pc-abs']),
    p('cable', 'power', 'Charging cable', 'Şarj kablosu',
      'Soft, flexible jackets that survive bending and pulling.',
      'Bükülmeye ve çekmeye dayanan yumuşak, esnek kılıflar.', ['tpe', 'pvc', 'tpu']),
    p('socket', 'power', 'Wall socket and switch', 'Priz ve anahtar',
      'Must insulate, resist tracking and not ignite when a contact overheats.',
      'Yalıtmalı, yüzey kaçağına dayanmalı ve bir kontak aşırı ısındığında tutuşmamalıdır.', ['pa66', 'pbt', 'pc']),
    p('breaker', 'power', 'Circuit breaker housing', 'Sigorta gövdesi',
      'Withstands the heat and arc when the breaker trips.',
      'Sigorta attığında oluşan ısıya ve arka dayanır.', ['pa66', 'pbt', 'epoxy']),
  ],
};

const MEDICAL: MarketScene = {
  title: { en: 'Plastics at the hospital bedside', tr: 'Hastane yatağının başında plastikler' },
  lead: {
    en: 'An IV stand, a syringe tray and a few devices. Tap a number to see the polymers and why they suit medical use.',
    tr: 'Bir serum askısı, bir şırınga tepsisi ve birkaç cihaz. Numaralara dokun, polimerleri ve medikal kullanıma neden uyduklarını gör.',
  },
  areas: [
    { key: 'disposables', name: { en: 'Disposables', tr: 'Tek kullanımlıklar' } },
    { key: 'devices', name: { en: 'Devices and implants', tr: 'Cihaz ve implantlar' } },
  ],
  parts: [
    p('iv-bag', 'disposables', 'IV bag', 'Serum torbası',
      'Soft, clear, sterilisable film that collapses as it empties.',
      'Boşaldıkça büzülen, sterilize edilebilen yumuşak ve şeffaf film.', ['pvc', 'pp']),
    p('tubing', 'disposables', 'Tubing', 'Hortumlar',
      'Clear, kink-resistant and soft; must not release harmful substances into the fluid.',
      'Şeffaf, kıvrılmaya dayanıklı ve yumuşak; sıvıya zararlı madde salmamalıdır.', ['pvc', 'tpe', 'vmq']),
    p('syringe', 'disposables', 'Syringe', 'Şırınga',
      'Clear barrel with precise markings, made in huge numbers and sterilised.',
      'Hassas işaretli, şeffaf gövde; çok büyük adetlerde üretilir ve sterilize edilir.', ['pp']),
    p('connectors', 'disposables', 'Connectors and valves', 'Konnektör ve valfler',
      'Clear, tough and resistant to disinfectants and lipid drugs.',
      'Şeffaf, tok ve dezenfektanlara ve lipit içeren ilaçlara dayanıklı.', ['pc', 'abs']),
    p('catheter', 'disposables', 'Catheters', 'Kateterler',
      'Thin, flexible tubes that soften at body temperature.',
      'Vücut sıcaklığında yumuşayan, ince ve esnek tüpler.', ['tpu', 'ptfe']),
    p('gloves', 'disposables', 'Gloves', 'Eldivenler',
      'Thin, stretchy barrier; synthetic rubber avoids latex allergy.',
      'İnce ve esnek bariyer; sentetik kauçuk lateks alerjisini önler.', ['nbr', 'nr']),
    p('labware', 'disposables', 'Petri dishes and sample tubes', 'Petri kapları ve numune tüpleri',
      'Glass-clear, rigid and cheap enough to throw away.',
      'Cam gibi şeffaf, rijit ve atılabilecek kadar ucuz.', ['ps', 'pp']),
    p('monitor', 'devices', 'Monitor and pump housings', 'Monitör ve pompa gövdeleri',
      'Must survive daily wiping with aggressive disinfectants.',
      'Agresif dezenfektanlarla her gün silinmeye dayanmalıdır.', ['pc-abs', 'pc']),
    p('implant-spine', 'devices', 'Spinal and trauma implants', 'Omurga ve travma implantları',
      'Biocompatible, strong and invisible to X-ray artefacts like metal.',
      'Biyouyumlu, dayanıklı ve metal gibi röntgen artefaktı yapmaz.', ['peek']),
    p('implant-joint', 'devices', 'Joint replacement liners', 'Eklem protezi yatakları',
      'Very low friction and wear against the metal or ceramic head.',
      'Metal veya seramik başa karşı çok düşük sürtünme ve aşınma.', ['uhmwpe']),
  ],
};

export const MARKET_SCENES: Record<string, MarketScene> = {
  automotive: {
    title: { en: 'Which plastic goes where in a car?', tr: 'Bir otomobilde hangi plastik nerede?' },
    lead: {
      en: 'Tap a number to see which polymers a part is made of and why they are chosen. The interior and under-the-hood views show the car like an x-ray.',
      tr: 'Numaralara dokun: her parçanın hangi polimerlerden yapıldığını ve neden onların seçildiğini gör. İç ve motor bölmesi görünümleri aracı röntgen gibi gösterir.',
    },
    areas: CAR_AREAS,
    parts: CAR_PARTS,
  },
  packaging: PACKAGING,
  construction: CONSTRUCTION,
  electrical: ELECTRICAL,
  medical: MEDICAL,
};
