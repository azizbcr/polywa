import type { PolymerTip } from './types';

const d = 'draft' as const;

/** Short qualitative facts and shop-floor tips for the home screen. No numbers, no standards. */
export const POLYMER_TIPS: PolymerTip[] = [
  {
    slug: 'mfi-is-grade', kind: 'fact', review: d, link: { type: 'test', slug: 'mfi-mfr' },
    title: { en: 'MFI belongs to the grade', tr: 'MFI grade’e aittir' },
    body: { en: 'The same polymer is sold in many flow grades. A higher MFI means an easier-flowing melt, usually from shorter chains, which often costs some toughness.', tr: 'Aynı polimer birçok akış grade’iyle satılır. Yüksek MFI daha kolay akan bir eriyik demektir; genellikle daha kısa zincirlerden gelir ve çoğu zaman tokluktan biraz götürür.' },
  },
  {
    slug: 'dry-hygroscopic', kind: 'tip', review: d, link: { type: 'term', slug: 'hygroscopic' },
    title: { en: 'Dry PET, PA and PC first', tr: 'PET, PA ve PC’yi önce kurutun' },
    body: { en: 'Hygroscopic polymers pick up moisture from the air. Processed wet, polyesters and polycarbonate hydrolyse and lose molecular weight; the damage cannot be undone.', tr: 'Higroskopik polimerler havadan nem çeker. Islak işlenirse polyesterler ve polikarbonat hidrolize olur ve molekül ağırlığı düşer; bu hasar geri alınamaz.' },
  },
  {
    slug: 'living-hinge', kind: 'fact', review: d, link: { type: 'polymer', slug: 'pp' },
    title: { en: 'Why caps use PP', tr: 'Kapaklar neden PP’den' },
    body: { en: 'Polypropylene survives repeated folding, so a thin moulded web can act as a hinge for the life of the part. This is called a living hinge.', tr: 'Polipropilen tekrarlanan katlanmaya dayanır; bu yüzden ince kalıplanmış bir bölge parçanın ömrü boyunca menteşe görevi görebilir. Buna film menteşe denir.' },
  },
  {
    slug: 'notch', kind: 'tip', review: d, link: { type: 'term', slug: 'notch-sensitivity' },
    title: { en: 'Round your corners', tr: 'Köşeleri yuvarlatın' },
    body: { en: 'Sharp inside corners act like a notch. Notch-sensitive materials such as PC and PMMA can crack from them even when the unnotched material is tough.', tr: 'Keskin iç köşeler çentik gibi davranır. PC ve PMMA gibi çentiğe duyarlı malzemeler, çentiksiz hâlde tok olsalar bile buradan çatlayabilir.' },
  },
  {
    slug: 'amorphous-vs-semi', kind: 'fact', review: d, link: { type: 'term', slug: 'semi-crystalline' },
    title: { en: 'Clear or cloudy?', tr: 'Berrak mı bulanık mı?' },
    body: { en: 'Amorphous polymers like PS, PC and PMMA can be glass-clear. Semi-crystalline ones like PE and PP scatter light at their crystals and look milky unless made very thin or specially nucleated.', tr: 'PS, PC ve PMMA gibi amorf polimerler cam kadar berrak olabilir. PE ve PP gibi yarı kristal olanlar ışığı kristallerinde saçar ve çok ince değilse ya da özel çekirdeklendirilmemişse süt beyazı görünür.' },
  },
  {
    slug: 'shrinkage', kind: 'tip', review: d, link: { type: 'term', slug: 'shrinkage' },
    title: { en: 'Semi-crystalline parts shrink more', tr: 'Yarı kristal parçalar daha çok çeker' },
    body: { en: 'Crystals pack chains tightly, so semi-crystalline polymers shrink more than amorphous ones, and glass fibres make shrinkage differ with flow direction. Plan the mould for it.', tr: 'Kristaller zincirleri sıkı paketler; bu yüzden yarı kristal polimerler amorf olanlardan daha çok çeker, cam elyaf ise çekmeyi akış yönüne göre farklılaştırır. Kalıbı buna göre tasarlayın.' },
  },
  {
    slug: 'pvc-heat', kind: 'tip', review: d, link: { type: 'polymer', slug: 'pvc' },
    title: { en: 'Never overheat PVC', tr: 'PVC’yi asla aşırı ısıtmayın' },
    body: { en: 'PVC degrades and releases hydrogen chloride if it sits too hot or too long in the barrel. Purge with a suitable compound and keep residence time short.', tr: 'PVC silindirde fazla sıcak ya da uzun kalırsa bozunur ve hidrojen klorür açığa çıkarır. Uygun bir temizleme malzemesiyle temizleyin ve bekleme süresini kısa tutun.' },
  },
  {
    slug: 'thermoset-vs-thermoplastic', kind: 'fact', review: d, link: { type: 'term', slug: 'thermoset' },
    title: { en: 'Thermosets do not remelt', tr: 'Termosetler yeniden erimez' },
    body: { en: 'Thermoplastics soften every time they are heated. Thermosets cross-link while curing into one network, so they char instead of melting.', tr: 'Termoplastikler her ısıtıldığında yumuşar. Termosetler kürlenirken çapraz bağlanarak tek bir ağ oluşturur; bu yüzden erimek yerine kömürleşir.' },
  },
  {
    slug: 'masterbatch', kind: 'tip', review: d, link: { type: 'term', slug: 'masterbatch' },
    title: { en: 'Check the carrier of your masterbatch', tr: 'Masterbatch’in taşıyıcısını kontrol edin' },
    body: { en: 'A masterbatch should use a carrier resin compatible with your base polymer. A mismatched carrier can show as streaks, poor dispersion or weaker parts.', tr: 'Masterbatch, ana polimerinizle uyumlu bir taşıyıcı reçine kullanmalıdır. Uyumsuz taşıyıcı çizgilenme, kötü dağılım veya daha zayıf parça olarak kendini gösterebilir.' },
  },
  {
    slug: 'ptfe-not-moulded', kind: 'fact', review: d, link: { type: 'polymer', slug: 'ptfe' },
    title: { en: 'PTFE is not injection moulded', tr: 'PTFE enjeksiyonla kalıplanmaz' },
    body: { en: 'PTFE’s melt is far too viscous to flow like other thermoplastics, so it is pressed and sintered or paste-extruded instead.', tr: 'PTFE’nin eriyiği diğer termoplastikler gibi akamayacak kadar viskozdur; bu yüzden preslenip sinterlenir veya pasta ekstrüzyonuyla işlenir.' },
  },
  {
    slug: 'regrind', kind: 'tip', review: d, link: { type: 'term', slug: 'regrind' },
    title: { en: 'Regrind changes flow', tr: 'Kırma malzeme akışı değiştirir' },
    body: { en: 'Every heat history can shorten chains. If you add regrind, check the MFI of the blend now and then: a rising value is a sign of degradation.', tr: 'Her ısıl geçmiş zincirleri kısaltabilir. Kırma malzeme katıyorsanız karışımın MFI’ını ara ara kontrol edin: artan değer bozunmanın işaretidir.' },
  },
  {
    slug: 'epdm-oil', kind: 'fact', review: d, link: { type: 'polymer', slug: 'epdm' },
    title: { en: 'EPDM for weather, NBR for oil', tr: 'Hava için EPDM, yağ için NBR' },
    body: { en: 'EPDM shrugs off ozone and weather but swells in mineral oil. NBR is the opposite: very good with oils and fuels, weak outdoors unless protected.', tr: 'EPDM ozon ve hava koşullarına dayanır ama mineral yağda şişer. NBR tam tersidir: yağ ve yakıtlarla çok iyidir, korunmazsa dış ortamda zayıftır.' },
  },
];
