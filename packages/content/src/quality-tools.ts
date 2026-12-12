import type { Bi, ReviewState } from './types';
import type { QualitySourceKey } from './quality';

/**
 * Quality tools and methods for SQAs and quality engineers, explained with plastics examples.
 * Our own wording; no clause numbers or manual text. Thresholds are quoted with their manual.
 */
export type QualityToolGroup = 'core-tools' | 'problem-solving' | 'prevention';

/** Interactive figure shown on the page (web components of the same name). */
export type QualityWidget = 'cpk' | 'control-chart' | 'pdca' | 'fishbone' | 'pareto' | 'five-why' | 'eight-d';

export interface QualityTable {
  caption: Bi<string>;
  head: Bi<string[]>;
  /** Each row has as many cells as head. */
  rows: Bi<string[][]>;
}

export interface QualityTool {
  slug: string;
  group: QualityToolGroup;
  /** Short label for cards, e.g. "PPAP". */
  abbr: string;
  name: Bi<string>;
  /** One line: what it is in plain words. */
  tagline: Bi<string>;
  /** A short paragraph: what it is and why it exists. */
  what: Bi<string>;
  whenToUse: Bi<string[]>;
  /** Ordered steps; each item is "Title: explanation". */
  steps: Bi<string[]>;
  /** What you hold in your hand at the end. */
  outputs: Bi<string[]>;
  /** A short scenario from a plastics plant (illustrative). */
  plasticsExample: Bi<string>;
  pitfalls: Bi<string[]>;
  /** Practical advice from a supplier quality point of view. */
  sqaTips: Bi<string[]>;
  table?: QualityTable;
  widget?: QualityWidget;
  sources: QualitySourceKey[];
  relatedTerms: string[];
  /** Worked example cases that use this tool. */
  cases?: string[];
  review: ReviewState;
}

const d = 'draft' as const;

export const QUALITY_TOOLS: QualityTool[] = [
  /* ───────────── Core tools ───────────── */
  {
    slug: 'apqp', group: 'core-tools', abbr: 'APQP', review: d, sources: ['aiagApqp'],
    name: { en: 'APQP — Advanced product quality planning', tr: 'APQP — İleri ürün kalite planlaması' },
    tagline: { en: 'The project plan that takes a new part from quotation to a stable series launch.', tr: 'Yeni bir parçayı tekliften kararlı bir seri üretim başlangıcına taşıyan proje planı.' },
    what: {
      en: 'APQP is a structured way to plan a new product and its process so that quality problems are found on paper and in trials, not at the customer. It links the other core tools: FMEA finds risks, the control plan fixes how they are controlled, MSA proves the gauges, SPC and capability prove the process, and PPAP is the evidence package at the end.',
      tr: 'APQP, kalite problemlerinin müşteride değil kâğıt üzerinde ve denemelerde bulunması için yeni bir ürünü ve prosesini planlamanın yapılandırılmış yoludur. Diğer temel araçları birbirine bağlar: FMEA riskleri bulur, kontrol planı nasıl kontrol edileceklerini belirler, MSA ölçüm aletlerini kanıtlar, SPC ve yeterlilik prosesi kanıtlar, PPAP ise sondaki kanıt paketidir.',
    },
    whenToUse: {
      en: ['A new part or a new mould.', 'A big change: new resin grade, new plant, new press, new supplier.', 'Moving a mould to another plant or another press size.'],
      tr: ['Yeni parça veya yeni kalıp.', 'Büyük değişiklik: yeni hammadde kalitesi, yeni tesis, yeni pres, yeni tedarikçi.', 'Kalıbın başka bir tesise veya farklı tonajda bir prese taşınması.'],
    },
    steps: {
      en: [
        'Plan and define: customer requirements, volumes, special characteristics, feasibility and a cross-functional team.',
        'Product design and development: drawing, DFMEA, material choice, design reviews; for a moulder often done with the customer’s design team.',
        'Process design and development: process flow, PFMEA, mould design and flow simulation, gauges and fixtures, pre-launch control plan.',
        'Product and process validation: trial runs, measurement system analysis, initial capability, run-at-rate, PPAP submission.',
        'Launch, feedback and improvement: safe-launch controls, lessons learned, reducing variation in series production.',
      ],
      tr: [
        'Planla ve tanımla: müşteri gereklilikleri, hacimler, özel karakteristikler, fizibilite ve fonksiyonlar arası ekip.',
        'Ürün tasarımı ve geliştirme: teknik resim, DFMEA, malzeme seçimi, tasarım gözden geçirmeleri; enjeksiyoncu için çoğu zaman müşterinin tasarım ekibiyle birlikte.',
        'Proses tasarımı ve geliştirme: proses akışı, PFMEA, kalıp tasarımı ve akış simülasyonu, ölçüm aletleri ve fikstürler, seri öncesi kontrol planı.',
        'Ürün ve proses doğrulama: deneme üretimleri, ölçüm sistemi analizi, ilk yeterlilik, run-at-rate, PPAP sunumu.',
        'Devreye alma, geri bildirim ve iyileştirme: güvenli devreye alma kontrolleri, öğrenilmiş dersler, seri üretimde varyasyonun azaltılması.',
      ],
    },
    outputs: {
      en: ['Timing plan with gates', 'Feasibility commitment', 'DFMEA / PFMEA', 'Process flow diagram', 'Control plans', 'MSA and capability studies', 'PPAP package'],
      tr: ['Kapılı zaman planı', 'Fizibilite taahhüdü', 'DFMEA / PFMEA', 'Proses akış diyagramı', 'Kontrol planları', 'MSA ve yeterlilik çalışmaları', 'PPAP paketi'],
    },
    plasticsExample: {
      en: 'A glass-filled PA66 bracket for an engine bay: the team flags hole position and warpage as special characteristics, runs a flow simulation to place the gate away from the load path, plans dryer verification in the PFMEA and agrees a conditioned-state measuring rule with the customer before the first trial.',
      tr: 'Motor bölmesi için cam elyaf takviyeli PA66 braket: ekip delik pozisyonu ve çarpılmayı özel karakteristik olarak işaretler, yolluk girişini yük yolundan uzağa koymak için akış simülasyonu yapar, PFMEA’ya kurutucu doğrulamasını ekler ve ilk denemeden önce müşteriyle kondisyonlanmış durumda ölçüm kuralında anlaşır.',
    },
    pitfalls: {
      en: ['Treating APQP as paperwork done after the mould is built.', 'Feasibility signed without a mould-flow or tolerance review.', 'No measuring rule for parts that change with moisture or time after moulding.'],
      tr: ['APQP’yi kalıp yapıldıktan sonra doldurulan evrak gibi görmek.', 'Kalıp akış veya tolerans incelemesi yapılmadan imzalanan fizibilite.', 'Nemle veya kalıplamadan sonra zamanla değişen parçalar için ölçüm kuralının olmaması.'],
    },
    sqaTips: {
      en: ['Ask for the timing plan with gate dates early and follow the red items, not the green ones.', 'Check that special characteristics on the drawing appear in the PFMEA and the control plan with the same symbol.', 'Insist on a run-at-rate at the planned cycle time with the series mould, material and operators.'],
      tr: ['Kapı tarihleriyle zaman planını erken isteyin; yeşilleri değil kırmızı maddeleri takip edin.', 'Teknik resimdeki özel karakteristiklerin PFMEA ve kontrol planında aynı sembolle yer aldığını kontrol edin.', 'Seri kalıp, malzeme ve operatörlerle, planlanan çevrim süresinde run-at-rate yapılmasında ısrar edin.'],
    },
    relatedTerms: ['apqp', 'feasibility', 'special-characteristic', 'run-at-rate', 'core-tools', 'safe-launch'],
  },
  {
    slug: 'ppap', group: 'core-tools', abbr: 'PPAP', review: d, sources: ['aiagPubs'],
    name: { en: 'PPAP — Production part approval process', tr: 'PPAP — Üretim parçası onay prosesi' },
    tagline: { en: 'The evidence package that proves your series process makes good parts at the quoted rate.', tr: 'Seri prosesinizin teklif edilen hızda iyi parça ürettiğini kanıtlayan dosya.' },
    what: {
      en: 'PPAP is how an automotive customer approves a part before series deliveries. The supplier submits a set of records made from a significant production run with the series mould, material, press, operators and gauges. The signed part submission warrant (PSW) is the summary page. In German supply chains the counterpart is the VDA production process and product approval (PPA).',
      tr: 'PPAP, otomotiv müşterisinin seri teslimattan önce parçayı onaylama yoludur. Tedarikçi; seri kalıp, malzeme, pres, operatör ve ölçüm aletleriyle yapılmış anlamlı bir üretimden çıkan kayıtları sunar. İmzalı parça sunum garantisi (PSW) özet sayfadır. Alman tedarik zincirlerindeki karşılığı VDA üretim prosesi ve ürün onayıdır (PPA).',
    },
    whenToUse: {
      en: ['New part.', 'Engineering change on the drawing.', 'Change of resin grade, masterbatch, or material supplier.', 'New or refurbished mould, additional cavities, mould moved to another press or plant.', 'Process change: new sub-supplier, new method, after a long tooling inactivity (check customer rules).'],
      tr: ['Yeni parça.', 'Teknik resimde mühendislik değişikliği.', 'Hammadde kalitesi, masterbatch veya malzeme tedarikçisi değişikliği.', 'Yeni veya yenilenmiş kalıp, ek göz, kalıbın başka prese veya tesise taşınması.', 'Proses değişikliği: yeni alt tedarikçi, yeni yöntem, uzun süre kullanılmayan kalıp (müşteri kurallarına bakın).'],
    },
    steps: {
      en: [
        'Agree the submission level with the customer (level 3, full package with samples, is the usual default).',
        'Run a significant production run under series conditions and keep the parts identified by cavity.',
        'Measure every characteristic on the drawing, for every cavity, and fill the dimensional results.',
        'Complete material and performance test results with the laboratory’s qualification.',
        'Collect MSA, initial process studies (capability), PFMEA, control plan and process flow.',
        'Sign the PSW, submit, and keep a master sample and the full file on site.',
      ],
      tr: [
        'Sunum seviyesini müşteriyle belirleyin (numuneli tam paket olan seviye 3 olağan varsayılandır).',
        'Seri koşullarda anlamlı bir üretim yapın; parçaları göz numarasına göre tanımlı tutun.',
        'Teknik resimdeki her karakteristiği her göz için ölçün ve boyut sonuçlarını doldurun.',
        'Malzeme ve performans test sonuçlarını laboratuvarın yeterlilik belgesiyle tamamlayın.',
        'MSA, ilk proses çalışmaları (yeterlilik), PFMEA, kontrol planı ve proses akışını toplayın.',
        'PSW’yi imzalayın, sunun; master numuneyi ve tam dosyayı tesiste saklayın.',
      ],
    },
    outputs: {
      en: ['Signed PSW', 'Full PPAP file kept on site', 'Master sample', 'Approved checking aids'],
      tr: ['İmzalı PSW', 'Tesiste saklanan tam PPAP dosyası', 'Master numune', 'Onaylı kontrol aparatları'],
    },
    plasticsExample: {
      en: 'An eight-cavity cap mould: the dimensional report shows all eight cavities separately. One cavity is near the upper limit on thread diameter, so the supplier corrects the steel before submission instead of asking for a deviation.',
      tr: 'Sekiz gözlü kapak kalıbı: boyut raporu sekiz gözü ayrı ayrı gösterir. Bir göz diş çapında üst sınıra yakındır; tedarikçi sapma izni istemek yerine sunumdan önce kalıp çeliğini düzeltir.',
    },
    pitfalls: {
      en: ['Measuring only one cavity of a multi-cavity mould.', 'Running the PPAP batch with trial settings or the toolmaker’s technician instead of the series crew.', 'Changing resin or masterbatch later without telling the customer: this voids the approval.'],
      tr: ['Çok gözlü bir kalıbın yalnızca tek gözünü ölçmek.', 'PPAP partisini seri ekip yerine deneme ayarlarıyla veya kalıpçının teknisyeniyle üretmek.', 'Sonradan müşteriye haber vermeden hammadde veya masterbatch değiştirmek: bu onayı geçersiz kılar.'],
    },
    sqaTips: {
      en: ['Read the dimensional report against the drawing balloon by balloon; missing balloons are the most common gap.', 'Check that the material certificate matches the exact grade and colour on the drawing.', 'Keep a change-notification rule in the supply agreement so that you hear about 4M changes before they happen.'],
      tr: ['Boyut raporunu teknik resimle balon balon karşılaştırın; eksik balonlar en sık görülen boşluktur.', 'Malzeme sertifikasının teknik resimdeki tam kalite ve renkle eşleştiğini kontrol edin.', '4M değişikliklerini olmadan önce duymak için tedarik sözleşmesinde değişiklik bildirimi kuralı bulundurun.'],
    },
    table: {
      caption: { en: 'The 18 PPAP elements (AIAG PPAP manual, 4th edition) and what they mean for a plastics part', tr: '18 PPAP elemanı (AIAG PPAP el kitabı, 4. baskı) ve plastik parça için anlamları' },
      head: { en: ['#', 'Element', 'For a moulded part, think of…'], tr: ['#', 'Eleman', 'Kalıplanmış parça için…'] },
      rows: {
        en: [
          ['1', 'Design records', 'Released drawing and CAD, material callout'],
          ['2', 'Authorized engineering change documents', 'Changes not yet on the drawing'],
          ['3', 'Customer engineering approval', 'Test or trial approval if the customer requires it'],
          ['4', 'Design FMEA', 'If you are design-responsible'],
          ['5', 'Process flow diagram', 'Drying, moulding, degating, assembly, packing'],
          ['6', 'Process FMEA', 'Risks of each step, incl. drying and regrind'],
          ['7', 'Control plan', 'What is checked, how often, and the reaction plan'],
          ['8', 'Measurement system analysis studies', 'Gauge R&R for gauges in the control plan'],
          ['9', 'Dimensional results', 'Every balloon, every cavity'],
          ['10', 'Records of material / performance test results', 'Material certificate, lab tests, functional tests'],
          ['11', 'Initial process studies', 'Capability of special characteristics'],
          ['12', 'Qualified laboratory documentation', 'Lab scope or accreditation'],
          ['13', 'Appearance approval report', 'Colour, gloss, grain for visible parts'],
          ['14', 'Sample production parts', 'From the significant production run'],
          ['15', 'Master sample', 'Kept and identified'],
          ['16', 'Checking aids', 'Fixtures and gauges with their certification'],
          ['17', 'Customer-specific requirements', 'Records each OEM asks for'],
          ['18', 'Part submission warrant (PSW)', 'The signed summary'],
        ],
        tr: [
          ['1', 'Tasarım kayıtları', 'Onaylı teknik resim ve CAD, malzeme tanımı'],
          ['2', 'Onaylı mühendislik değişiklik dokümanları', 'Henüz teknik resme işlenmemiş değişiklikler'],
          ['3', 'Müşteri mühendislik onayı', 'Müşteri istiyorsa test veya deneme onayı'],
          ['4', 'Tasarım FMEA', 'Tasarım sorumluluğunuz varsa'],
          ['5', 'Proses akış diyagramı', 'Kurutma, kalıplama, yolluk kesme, montaj, paketleme'],
          ['6', 'Proses FMEA', 'Kurutma ve kırma dahil her adımın riskleri'],
          ['7', 'Kontrol planı', 'Ne, ne sıklıkla kontrol ediliyor ve reaksiyon planı'],
          ['8', 'Ölçüm sistemi analizi çalışmaları', 'Kontrol planındaki aletler için gage R&R'],
          ['9', 'Boyut sonuçları', 'Her balon, her göz'],
          ['10', 'Malzeme / performans test sonuçları', 'Malzeme sertifikası, laboratuvar ve fonksiyon testleri'],
          ['11', 'İlk proses çalışmaları', 'Özel karakteristiklerin yeterliliği'],
          ['12', 'Yeterli laboratuvar dokümantasyonu', 'Laboratuvar kapsamı veya akreditasyonu'],
          ['13', 'Görünüş onay raporu', 'Görünür parçalar için renk, parlaklık, doku'],
          ['14', 'Numune üretim parçaları', 'Anlamlı üretim partisinden'],
          ['15', 'Master numune', 'Saklanan ve tanımlanan'],
          ['16', 'Kontrol aparatları', 'Sertifikalarıyla fikstür ve mastarlar'],
          ['17', 'Müşteriye özel gereklilikler', 'Her OEM’in istediği kayıtlar'],
          ['18', 'Parça sunum garantisi (PSW)', 'İmzalı özet'],
        ],
      },
    },
    relatedTerms: ['ppap', 'psw', 'significant-production-run', 'master-sample', 'change-management', 'deviation'],
    cases: ['masterbatch-colour-shift'],
  },
  {
    slug: 'fmea', group: 'core-tools', abbr: 'FMEA', review: d, sources: ['aiagPubs'],
    name: { en: 'FMEA — Failure mode and effects analysis', tr: 'FMEA — Hata türleri ve etkileri analizi' },
    tagline: { en: 'A team method to find what can go wrong, how bad it is, and what prevents or detects it, before it happens.', tr: 'Ne ters gidebilir, ne kadar kötü olur, neyle önlenir veya yakalanır sorularını iş başa gelmeden cevaplayan ekip yöntemi.' },
    what: {
      en: 'Design FMEA looks at the part (a wall that is too thin, a wrong material), process FMEA looks at the manufacturing steps (wet resin, worn mould, wrong setting). The AIAG & VDA FMEA Handbook describes seven steps and replaces the old risk priority number (RPN) with an action priority (AP: high, medium, low) taken from tables that weigh severity first, then occurrence, then detection.',
      tr: 'Tasarım FMEA’sı parçaya bakar (çok ince et kalınlığı, yanlış malzeme); proses FMEA’sı üretim adımlarına bakar (nemli hammadde, aşınmış kalıp, yanlış ayar). AIAG & VDA FMEA El Kitabı yedi adım tarif eder ve eski risk öncelik sayısının (RPN) yerine önce şiddeti, sonra oluşu, sonra tespiti ağırlıklandıran tablolardan okunan aksiyon önceliğini (AP: yüksek, orta, düşük) koyar.',
    },
    whenToUse: {
      en: ['During APQP for every new part and process.', 'Before any process change.', 'After every customer complaint: was the failure mode in the PFMEA, and were the ratings honest?'],
      tr: ['APQP sırasında her yeni parça ve proses için.', 'Her proses değişikliğinden önce.', 'Her müşteri şikâyetinden sonra: hata türü PFMEA’da var mıydı ve puanlar dürüst müydü?'],
    },
    steps: {
      en: [
        'Planning and preparation: scope, team, timing, which earlier FMEA to start from.',
        'Structure analysis: break the process into steps and the 4M elements (man, machine, material, environment).',
        'Function analysis: what each step must achieve (e.g. dry resin to the specified moisture).',
        'Failure analysis: failure chain of effect, failure mode and cause (e.g. short shot ← wet resin ← dryer filter clogged).',
        'Risk analysis: current prevention and detection controls; rate severity, occurrence, detection; read the action priority.',
        'Optimization: actions to lower occurrence or improve detection, with owner and date; re-rate after the action is done.',
        'Results documentation: share with the team and the customer; feed the control plan.',
      ],
      tr: [
        'Planlama ve hazırlık: kapsam, ekip, zamanlama, hangi önceki FMEA’dan başlanacağı.',
        'Yapı analizi: prosesi adımlara ve 4M elemanlarına (insan, makine, malzeme, çevre) ayırın.',
        'Fonksiyon analizi: her adımın ne sağlaması gerektiği (ör. hammaddeyi belirtilen neme kadar kurutmak).',
        'Hata analizi: etki, hata türü ve neden zinciri (ör. eksik baskı ← nemli hammadde ← kurutucu filtresi tıkalı).',
        'Risk analizi: mevcut önleme ve tespit kontrolleri; şiddet, oluş, tespit puanları; aksiyon önceliğini okuyun.',
        'Optimizasyon: oluşu düşüren veya tespiti iyileştiren aksiyonlar, sorumlu ve tarihle; aksiyon bitince yeniden puanlayın.',
        'Sonuç dokümantasyonu: ekip ve müşteriyle paylaşın; kontrol planını besleyin.',
      ],
    },
    outputs: {
      en: ['Ranked list of risks with action priority', 'Actions with owners', 'Inputs for the control plan and work instructions'],
      tr: ['Aksiyon önceliğine göre sıralanmış risk listesi', 'Sorumlusu belli aksiyonlar', 'Kontrol planı ve iş talimatları için girdiler'],
    },
    plasticsExample: {
      en: 'Step “drying PA66”: failure mode “resin not dry enough”, effect “brittle clips break at assembly” (high severity), cause “dryer dew point drifts after desiccant ageing”. Prevention: desiccant change interval, dew-point alarm. Detection: moisture analyser check at the hopper at start-up. The team adds an interlock that stops the press when the dew-point alarm is active.',
      tr: '“PA66 kurutma” adımı: hata türü “hammadde yeterince kuru değil”, etki “kırılgan klipsler montajda kırılır” (yüksek şiddet), neden “nem alıcı yaşlandıkça kurutucu çiğ noktası kayar”. Önleme: nem alıcı değişim periyodu, çiğ noktası alarmı. Tespit: devreye almada huniden nem ölçüm cihazıyla kontrol. Ekip, çiğ noktası alarmı aktifken presi durduran bir kilit ekler.',
    },
    pitfalls: {
      en: ['Copying an old FMEA without walking the real line.', 'Low occurrence ratings with no data behind them.', 'Visual inspection rated as strong detection.', 'FMEA never updated after complaints.'],
      tr: ['Gerçek hattı gezmeden eski FMEA’yı kopyalamak.', 'Arkasında veri olmayan düşük oluş puanları.', 'Gözle kontrolün güçlü tespit diye puanlanması.', 'Şikâyetlerden sonra hiç güncellenmeyen FMEA.'],
    },
    sqaTips: {
      en: ['Pick one complaint from last year and look for its failure mode in the supplier’s PFMEA: this tells you how alive the document is.', 'Check that every high-priority item has an action with a date, or a written reason why not.'],
      tr: ['Geçen yıldan bir şikâyet seçin ve hata türünü tedarikçinin PFMEA’sında arayın: dokümanın ne kadar canlı olduğunu bu söyler.', 'Her yüksek öncelikli maddenin tarihli bir aksiyonu veya neden olmadığına dair yazılı bir gerekçesi olduğunu kontrol edin.'],
    },
    table: {
      caption: { en: 'Example PFMEA lines for an injection-moulded part (illustrative ratings, not from a real study; the action priority is read from the AIAG & VDA tables)', tr: 'Enjeksiyon parçası için örnek PFMEA satırları (temsili puanlar, gerçek bir çalışmadan değil; aksiyon önceliği AIAG & VDA tablolarından okunur)' },
      head: { en: ['Step', 'Failure mode', 'Cause', 'Prevention', 'Detection', 'S', 'O', 'D'], tr: ['Adım', 'Hata türü', 'Neden', 'Önleme', 'Tespit', 'Ş', 'O', 'T'] },
      rows: {
        en: [
          ['Drying', 'Resin too wet', 'Dew point drifts', 'Desiccant plan', 'Moisture check at start', '8', '4', '5'],
          ['Moulding', 'Flash on parting line', 'Parting line damaged', 'Mould maintenance by shot count', 'Visual check per cavity', '6', '3', '6'],
          ['Moulding', 'Short shot', 'Blocked vent', 'Vent cleaning plan', 'Part weight monitoring', '7', '3', '3'],
          ['Packing', 'Mixed parts', 'Leftover parts at changeover', 'Line clearance checklist', 'Label scan', '7', '2', '4'],
        ],
        tr: [
          ['Kurutma', 'Hammadde fazla nemli', 'Çiğ noktası kayıyor', 'Nem alıcı planı', 'Başlangıçta nem ölçümü', '8', '4', '5'],
          ['Kalıplama', 'Ayırma çizgisinde çapak', 'Ayırma çizgisi hasarlı', 'Baskı sayısına göre kalıp bakımı', 'Göz bazında gözle kontrol', '6', '3', '6'],
          ['Kalıplama', 'Eksik baskı', 'Tıkalı havalandırma', 'Hava kanalı temizlik planı', 'Parça ağırlığı izleme', '7', '3', '3'],
          ['Paketleme', 'Karışık parça', 'Değişimde kalan parçalar', 'Hat temizliği kontrol listesi', 'Etiket okutma', '7', '2', '4'],
        ],
      },
    },
    relatedTerms: ['fmea', 'action-priority', 'severity', 'occurrence', 'detection', 'failure-mode'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips'],
  },
  {
    slug: 'control-plan', group: 'core-tools', abbr: 'CP', review: d, sources: ['aiagApqp'],
    name: { en: 'Control plan', tr: 'Kontrol planı' },
    tagline: { en: 'The one table that says what is checked, how, how often, by whom, and what to do when it is wrong.', tr: 'Neyin, nasıl, ne sıklıkla, kim tarafından kontrol edildiğini ve hatalıysa ne yapılacağını söyleyen tek tablo.' },
    what: {
      en: 'The control plan turns the FMEA into daily practice. Each line is a product or process characteristic with its specification, measuring method, sample size and frequency, control method and reaction plan. Since 2024 AIAG publishes it as a manual of its own, separate from APQP. Typical phases are prototype, pre-launch (often with extra “safe launch” checks) and production.',
      tr: 'Kontrol planı FMEA’yı günlük uygulamaya çevirir. Her satır; spesifikasyonu, ölçüm yöntemi, numune büyüklüğü ve sıklığı, kontrol yöntemi ve reaksiyon planıyla bir ürün veya proses karakteristiğidir. AIAG 2024’ten beri bunu APQP’den ayrı bir el kitabı olarak yayımlıyor. Tipik fazlar prototip, seri öncesi (çoğu zaman ek “güvenli devreye alma” kontrolleriyle) ve seri üretimdir.',
    },
    whenToUse: {
      en: ['Every part in series production must have one.', 'Update after process changes, complaints and FMEA changes.'],
      tr: ['Seri üretimdeki her parçanın bir kontrol planı olmalıdır.', 'Proses değişikliği, şikâyet ve FMEA değişikliğinden sonra güncelleyin.'],
    },
    steps: {
      en: [
        'Start from the process flow and the PFMEA: every high-priority cause needs a control.',
        'List product characteristics (dimensions, appearance, weight) and process characteristics (melt temperature, holding pressure, dryer dew point).',
        'Mark special characteristics with the customer’s symbol.',
        'Choose the evaluation method and prove it with MSA.',
        'Set sample size and frequency based on risk and capability.',
        'Write a reaction plan an operator can follow at 3 a.m.: stop, segregate back to the last good check, call, record.',
      ],
      tr: [
        'Proses akışı ve PFMEA’dan başlayın: yüksek öncelikli her nedenin bir kontrolü olmalı.',
        'Ürün karakteristiklerini (boyut, görünüş, ağırlık) ve proses karakteristiklerini (eriyik sıcaklığı, ütüleme basıncı, kurutucu çiğ noktası) listeleyin.',
        'Özel karakteristikleri müşterinin sembolüyle işaretleyin.',
        'Değerlendirme yöntemini seçin ve MSA ile kanıtlayın.',
        'Numune büyüklüğü ve sıklığı riske ve yeterliliğe göre belirleyin.',
        'Gece üçte bir operatörün uygulayabileceği bir reaksiyon planı yazın: durdur, son iyi kontrole kadar geri ayır, haber ver, kaydet.',
      ],
    },
    outputs: { en: ['Control plan per part and phase', 'Inspection instructions at the workstation'], tr: ['Parça ve faz bazında kontrol planı', 'İş istasyonunda kontrol talimatları'] },
    plasticsExample: {
      en: 'For a PP cover the line “parting-line flash” says: visual against boundary sample, five shots per cavity at start-up and after every mould stop, then one shot per cavity every two hours; reaction: stop, quarantine back to the last good check, inform the shift leader and mould shop.',
      tr: 'Bir PP kapak için “ayırma çizgisi çapağı” satırı şöyledir: sınır numunesine göre gözle; devreye almada ve her kalıp duruşundan sonra göz başına beş baskı, sonra iki saatte bir göz başına bir baskı; reaksiyon: durdur, son iyi kontrole kadar karantinaya al, vardiya amirine ve kalıphaneye haber ver.',
    },
    pitfalls: {
      en: ['Frequencies copied from another part with no link to risk.', 'Reaction plan says only “inform quality”.', 'Checks that exist in the plan but not on the shop floor (or the other way round).'],
      tr: ['Riskle bağı olmadan başka parçadan kopyalanan sıklıklar.', 'Reaksiyon planında yalnızca “kaliteye haber ver” yazması.', 'Planda olup sahada olmayan kontroller (veya tersi).'],
    },
    sqaTips: {
      en: ['Take the control plan to the press and compare line by line with what the operator really does.', 'Ask what happens to parts made since the last good check when a check fails: the answer shows whether the reaction plan works.'],
      tr: ['Kontrol planını prese götürün ve operatörün gerçekte yaptığıyla satır satır karşılaştırın.', 'Bir kontrol başarısız olduğunda son iyi kontrolden beri üretilen parçalara ne olduğunu sorun: cevap reaksiyon planının işleyip işlemediğini gösterir.'],
    },
    table: {
      caption: { en: 'Example control plan lines for an injection-moulded PP cover (illustrative)', tr: 'Enjeksiyon PP kapak için örnek kontrol planı satırları (temsili)' },
      head: { en: ['Characteristic', 'Type', 'Specification', 'Method', 'Sample / frequency', 'Reaction'], tr: ['Karakteristik', 'Tür', 'Spesifikasyon', 'Yöntem', 'Numune / sıklık', 'Reaksiyon'] },
      rows: {
        en: [
          ['Dryer dew point', 'Process', 'Per material datasheet', 'Dryer display + alarm', 'Continuous; log per shift', 'Stop press, re-dry, check last parts'],
          ['Parting-line flash', 'Product', 'No flash beyond boundary sample', 'Visual vs boundary sample', '1 shot per cavity / 2 h', 'Stop, quarantine to last good check'],
          ['Clip height', 'Product (special)', 'Per drawing', 'Height gauge (MSA done)', '5 parts / shift, SPC chart', 'Stop, adjust, 100 % sort suspect lot'],
          ['Part weight', 'Process', 'Window set at PPAP', 'Scale', 'Every shot (automatic)', 'Automatic reject, alarm'],
        ],
        tr: [
          ['Kurutucu çiğ noktası', 'Proses', 'Malzeme bilgi föyüne göre', 'Kurutucu ekranı + alarm', 'Sürekli; vardiyada kayıt', 'Presi durdur, tekrar kurut, son parçaları kontrol et'],
          ['Ayırma çizgisi çapağı', 'Ürün', 'Sınır numunesinin ötesinde çapak yok', 'Sınır numunesine göre gözle', 'Göz başına 1 baskı / 2 saat', 'Durdur, son iyi kontrole kadar karantina'],
          ['Klips yüksekliği', 'Ürün (özel)', 'Teknik resme göre', 'Yükseklik mastarı (MSA yapıldı)', '5 parça / vardiya, SPC kartı', 'Durdur, ayarla, şüpheli partiyi %100 ayıkla'],
          ['Parça ağırlığı', 'Proses', 'PPAP’ta belirlenen aralık', 'Terazi', 'Her baskı (otomatik)', 'Otomatik ret, alarm'],
        ],
      },
    },
    relatedTerms: ['control-plan', 'reaction-plan', 'special-characteristic', 'boundary-sample', 'safe-launch'],
    cases: ['flash-pp-cover'],
  },
  {
    slug: 'msa', group: 'core-tools', abbr: 'MSA', review: d, sources: ['aiagPubs', 'iso17025'],
    name: { en: 'MSA — Measurement system analysis', tr: 'MSA — Ölçüm sistemi analizi' },
    tagline: { en: 'Before you trust a measurement, prove the gauge and the people using it.', tr: 'Bir ölçüme güvenmeden önce aleti ve onu kullanan kişileri kanıtlayın.' },
    what: {
      en: 'Every measurement contains the part’s real variation plus the variation of the measuring system (gauge, fixture, operator, method, environment). MSA quantifies the second part. The best-known study is the gauge repeatability and reproducibility (gauge R&R): several operators measure the same parts several times. Attribute studies do the same for go/no-go checks and visual inspection.',
      tr: 'Her ölçüm, parçanın gerçek varyasyonuna ek olarak ölçüm sisteminin (alet, fikstür, operatör, yöntem, ortam) varyasyonunu içerir. MSA ikinci kısmı sayısallaştırır. En bilinen çalışma tekrarlanabilirlik ve tekrar üretilebilirlik (gage R&R) çalışmasıdır: birkaç operatör aynı parçaları birkaç kez ölçer. Öznitelik çalışmaları aynısını geçer/geçmez kontroller ve gözle muayene için yapar.',
    },
    whenToUse: {
      en: ['For every gauge listed in the control plan, before capability studies and PPAP.', 'After a gauge repair, a new fixture or a new measuring method.', 'When capability looks poor: first check whether the gauge is the problem.'],
      tr: ['Kontrol planında geçen her ölçüm aleti için, yeterlilik çalışmalarından ve PPAP’tan önce.', 'Alet tamiri, yeni fikstür veya yeni ölçüm yönteminden sonra.', 'Yeterlilik kötü göründüğünde: önce sorunun alet olup olmadığına bakın.'],
    },
    steps: {
      en: [
        'Check bias and resolution: the gauge should read in steps no larger than about a tenth of the tolerance (a common rule of thumb).',
        'Pick parts that span the real process range, not ten identical parts.',
        'Have operators measure each part repeatedly in random order, without seeing earlier results.',
        'Calculate repeatability (equipment variation), reproducibility (appraiser variation) and %GRR.',
        'Judge against the criteria your customer uses, and look at the number of distinct categories (ndc).',
        'If it fails, fix the method first: fixture, clamping, measuring point, temperature, training.',
      ],
      tr: [
        'Sapma ve çözünürlüğü kontrol edin: alet, toleransın yaklaşık onda birinden büyük olmayan adımlarla okumalıdır (yaygın bir pratik kural).',
        'Gerçek proses aralığını kapsayan parçalar seçin; birbirinin aynı on parça değil.',
        'Operatörler her parçayı rastgele sırayla, önceki sonuçları görmeden tekrar tekrar ölçsün.',
        'Tekrarlanabilirliği (ekipman varyasyonu), tekrar üretilebilirliği (operatör varyasyonu) ve %GRR’yi hesaplayın.',
        'Müşterinizin kullandığı kriterlere göre değerlendirin; ayırt edilebilir kategori sayısına (ndc) bakın.',
        'Başarısızsa önce yöntemi düzeltin: fikstür, sıkma, ölçüm noktası, sıcaklık, eğitim.',
      ],
    },
    outputs: { en: ['Gauge R&R report per gauge', 'Attribute agreement report for visual checks', 'Improved measuring instructions'], tr: ['Alet başına gage R&R raporu', 'Gözle kontroller için öznitelik uyum raporu', 'İyileştirilmiş ölçüm talimatları'] },
    plasticsExample: {
      en: 'Wall thickness of an extruded pipe measured with an ultrasonic gauge: operators place the probe at different angles and use different amounts of couplant. %GRR is far too high. A V-block fixture, a marked measuring position and a written couplant rule bring it into the acceptable range, and the “poor capability” disappears with it.',
      tr: 'Ekstrüde borunun et kalınlığı ultrasonik ölçerle ölçülüyor: operatörler probu farklı açılarla yerleştiriyor ve farklı miktarda jel kullanıyor. %GRR çok yüksek. V-blok fikstür, işaretli ölçüm konumu ve yazılı jel kuralı onu kabul edilebilir aralığa getiriyor; “kötü yeterlilik” de onunla birlikte kayboluyor.',
    },
    pitfalls: {
      en: ['Running the study with parts that are all the same size.', 'Ignoring time-dependent shrinkage: measuring some parts hot and some cold.', 'Treating calibration as MSA: calibration checks accuracy against a standard, not variation in use.'],
      tr: ['Çalışmayı hepsi aynı boyutta parçalarla yapmak.', 'Zamana bağlı çekmeyi göz ardı etmek: bazı parçaları sıcak, bazılarını soğuk ölçmek.', 'Kalibrasyonu MSA sanmak: kalibrasyon bir referansa karşı doğruluğu kontrol eder, kullanımdaki varyasyonu değil.'],
    },
    sqaTips: {
      en: ['Ask how long after moulding the parts are measured and whether that matches the drawing’s condition.', 'For visual checks, ask for an attribute agreement study with boundary samples, including borderline parts.'],
      tr: ['Parçaların kalıplamadan ne kadar sonra ölçüldüğünü ve bunun teknik resimdeki koşulla uyuşup uyuşmadığını sorun.', 'Gözle kontroller için sınır numuneleri ve sınırda parçalar içeren bir öznitelik uyum çalışması isteyin.'],
    },
    table: {
      caption: { en: 'Gauge R&R decision guidelines as given in the AIAG MSA manual (4th edition). Your customer may use other limits.', tr: 'AIAG MSA el kitabında (4. baskı) verilen gage R&R karar kılavuzu. Müşteriniz farklı sınırlar kullanabilir.' },
      head: { en: ['%GRR', 'Decision'], tr: ['%GRR', 'Karar'] },
      rows: {
        en: [
          ['Under 10 %', 'Generally acceptable'],
          ['10 % to 30 %', 'May be acceptable depending on the application, gauge cost and repair cost; needs customer agreement'],
          ['Over 30 %', 'Not acceptable: improve the measurement system'],
          ['ndc', 'Should be 5 or more'],
        ],
        tr: [
          ['%10’un altı', 'Genel olarak kabul edilebilir'],
          ['%10 ile %30 arası', 'Uygulamaya, alet ve onarım maliyetine göre kabul edilebilir; müşteri onayı gerekir'],
          ['%30’un üstü', 'Kabul edilemez: ölçüm sistemini iyileştirin'],
          ['ndc', '5 veya daha fazla olmalı'],
        ],
      },
    },
    relatedTerms: ['msa', 'gauge-rr', 'repeatability', 'reproducibility', 'calibration', 'ndc'],
    cases: ['pipe-wall-cpk'],
  },
  {
    slug: 'spc', group: 'core-tools', abbr: 'SPC', review: d, widget: 'control-chart', sources: ['aiagVdaSpc'],
    name: { en: 'SPC — Statistical process control', tr: 'SPC — İstatistiksel proses kontrol' },
    tagline: { en: 'Watch the process with control charts and react to signals, not to every single point.', tr: 'Prosesi kontrol kartlarıyla izleyin; her tek noktaya değil, sinyallere tepki verin.' },
    what: {
      en: 'Every process varies. Common causes give the normal, random spread; special causes (a worn screw, a new resin lot, a cold mould after a stop) give signals. A control chart draws the process average and control limits calculated from the process itself, not from the drawing. Points outside the limits or non-random patterns are signals to investigate. In July 2026 AIAG and VDA published a joint SPC manual.',
      tr: 'Her proses değişkenlik gösterir. Genel nedenler normal, rastgele dağılımı verir; özel nedenler (aşınmış vida, yeni hammadde lotu, duruş sonrası soğuk kalıp) sinyal verir. Kontrol kartı, proses ortalamasını ve teknik resimden değil prosesin kendisinden hesaplanan kontrol sınırlarını çizer. Sınır dışındaki noktalar veya rastgele olmayan desenler incelenmesi gereken sinyallerdir. AIAG ve VDA Temmuz 2026’da ortak bir SPC el kitabı yayımladı.',
    },
    whenToUse: {
      en: ['Special characteristics and key process parameters.', 'Characteristics with a history of complaints.', 'When you want to reduce inspection: a stable, capable process needs fewer checks.'],
      tr: ['Özel karakteristikler ve kilit proses parametreleri.', 'Şikâyet geçmişi olan karakteristikler.', 'Kontrolü azaltmak istediğinizde: kararlı ve yeterli bir proses daha az kontrol gerektirir.'],
    },
    steps: {
      en: [
        'Choose the characteristic and the chart: X̄-R or X̄-s for subgroups, I-MR for single values, p/np for defective fractions, c/u for defect counts.',
        'Define rational subgroups, e.g. five consecutive shots, one per cavity group, or one sample per hour.',
        'Collect enough subgroups from a stable period and calculate the centre line and control limits.',
        'Plot in real time at the press or line; an operator should see the chart, not only quality.',
        'React to signals with the out-of-control action plan (OCAP) and note the cause on the chart.',
        'Recalculate limits only after a real, documented process change.',
      ],
      tr: [
        'Karakteristiği ve kartı seçin: alt gruplar için X̄-R veya X̄-s, tekil değerler için I-MR, hatalı oranı için p/np, hata sayısı için c/u.',
        'Mantıklı alt gruplar tanımlayın; ör. art arda beş baskı, göz grubu başına bir tane veya saatte bir numune.',
        'Kararlı bir dönemden yeterli alt grup toplayın; merkez çizgiyi ve kontrol sınırlarını hesaplayın.',
        'Pres veya hat başında gerçek zamanlı işaretleyin; kartı yalnızca kalite değil operatör de görmeli.',
        'Sinyallere kontrol dışı aksiyon planıyla (OCAP) tepki verin ve nedeni kartın üzerine not edin.',
        'Sınırları yalnızca gerçek, belgelenmiş bir proses değişikliğinden sonra yeniden hesaplayın.',
      ],
    },
    outputs: { en: ['Control charts at the workstation', 'Out-of-control action plan', 'Data for capability studies'], tr: ['İş istasyonunda kontrol kartları', 'Kontrol dışı aksiyon planı', 'Yeterlilik çalışmaları için veri'] },
    plasticsExample: {
      en: 'An I-MR chart of part weight on an eight-cavity mould shows a run of points below the centre line every Monday morning. The cause is a cold mould after the weekend stop: the first shots are lighter. The fix is a warm-up rule and automatic rejection of the first shots after a stop.',
      tr: 'Sekiz gözlü bir kalıpta parça ağırlığının I-MR kartı her pazartesi sabahı merkez çizginin altında bir nokta dizisi gösteriyor. Neden hafta sonu duruşundan sonra soğuk kalıp: ilk baskılar daha hafif. Çözüm bir ısınma kuralı ve duruş sonrası ilk baskıların otomatik reddi.',
    },
    pitfalls: {
      en: ['Drawing the tolerance limits as control limits.', 'Mixing cavities in one subgroup, which hides a bad cavity.', 'Charts filled at the end of the shift from memory.', 'Adjusting the machine after every point (over-control).'],
      tr: ['Tolerans sınırlarını kontrol sınırı olarak çizmek.', 'Gözleri tek alt grupta karıştırıp kötü bir gözü gizlemek.', 'Vardiya sonunda hafızadan doldurulan kartlar.', 'Her noktadan sonra makineyi ayarlamak (aşırı müdahale).'],
    },
    sqaTips: {
      en: ['Ask what the last signal was and what was done about it: a chart with no annotations is decoration.', 'Check that control limits come from data, not from the specification.'],
      tr: ['Son sinyalin ne olduğunu ve ne yapıldığını sorun: üzerinde not olmayan kart süs eşyasıdır.', 'Kontrol sınırlarının spesifikasyondan değil veriden geldiğini kontrol edin.'],
    },
    table: {
      caption: { en: 'Which control chart?', tr: 'Hangi kontrol kartı?' },
      head: { en: ['Data', 'Chart', 'Plastics example'], tr: ['Veri', 'Kart', 'Plastik örneği'] },
      rows: {
        en: [
          ['Measured, subgroups of 2–9', 'X̄-R', 'Clip height, five shots per hour'],
          ['Measured, larger subgroups', 'X̄-s', 'Film thickness profile points'],
          ['Measured, one value at a time', 'I-MR', 'Batch MFI, part weight per shot'],
          ['Defective parts, fraction', 'p / np', 'Share of rejected caps per lot'],
          ['Number of defects', 'c / u', 'Black specks per square metre of film'],
        ],
        tr: [
          ['Ölçülen, 2–9’luk alt gruplar', 'X̄-R', 'Klips yüksekliği, saatte beş baskı'],
          ['Ölçülen, daha büyük alt gruplar', 'X̄-s', 'Film kalınlık profili noktaları'],
          ['Ölçülen, her seferinde tek değer', 'I-MR', 'Parti MFI değeri, baskı başına parça ağırlığı'],
          ['Hatalı parça, oran', 'p / np', 'Lot başına reddedilen kapak oranı'],
          ['Hata sayısı', 'c / u', 'Metrekare film başına siyah nokta'],
        ],
      },
    },
    relatedTerms: ['spc', 'control-chart', 'control-limits', 'common-cause', 'special-cause', 'ocap'],
    cases: ['pipe-wall-cpk'],
  },
  {
    slug: 'capability', group: 'core-tools', abbr: 'Cpk', review: d, widget: 'cpk', sources: ['aiagPubs', 'aiagVdaSpc'],
    name: { en: 'Process capability — Cp, Cpk, Pp, Ppk', tr: 'Proses yeterliliği — Cp, Cpk, Pp, Ppk' },
    tagline: { en: 'How well the process spread fits inside the tolerance, and how well it is centred.', tr: 'Proses dağılımının toleransın içine ne kadar iyi sığdığı ve ne kadar iyi ortalandığı.' },
    what: {
      en: 'Cp compares the tolerance width with six standard deviations of the process; it ignores centring. Cpk takes the distance from the mean to the nearer limit, divided by three standard deviations, so an off-centre process scores lower. Cp/Cpk use the short-term (within-subgroup) standard deviation of a stable process; Pp/Ppk use the overall standard deviation of all data and are typical for initial studies. Capability only means something for a stable process and a capable measurement system.',
      tr: 'Cp, tolerans genişliğini prosesin altı standart sapmasıyla karşılaştırır; ortalamayı dikkate almaz. Cpk, ortalamadan yakın sınıra olan mesafeyi üç standart sapmaya böler; bu yüzden merkezden kaymış bir proses daha düşük çıkar. Cp/Cpk kararlı bir prosesin kısa dönem (alt grup içi) standart sapmasını, Pp/Ppk ise tüm verinin toplam standart sapmasını kullanır ve ilk çalışmalarda tipiktir. Yeterlilik yalnızca kararlı bir proses ve yeterli bir ölçüm sistemi için anlam taşır.',
    },
    whenToUse: {
      en: ['Initial process studies for PPAP.', 'Ongoing monitoring of special characteristics.', 'Deciding whether inspection can be reduced or must be increased.'],
      tr: ['PPAP için ilk proses çalışmaları.', 'Özel karakteristiklerin sürekli izlenmesi.', 'Kontrolün azaltılıp azaltılamayacağına veya artırılması gerekip gerekmediğine karar vermek.'],
    },
    steps: {
      en: [
        'Prove the gauge first (MSA).',
        'Check stability on a control chart; remove nothing without a documented special cause.',
        'Check the distribution shape: shrinkage-driven dimensions and flatness are often not normal.',
        'Calculate Pp/Ppk (overall) and, for a stable process, Cp/Cpk (within).',
        'Compare Cp with Cpk: a big gap means centring is the problem, which is often a quick fix (holding pressure, steel adjustment).',
        'Compare against the customer’s requirement and decide: accept, improve, or add containment.',
      ],
      tr: [
        'Önce ölçüm aletini kanıtlayın (MSA).',
        'Kararlılığı kontrol kartında kontrol edin; belgelenmiş özel neden olmadan hiçbir veriyi çıkarmayın.',
        'Dağılım şeklini kontrol edin: çekmeye bağlı boyutlar ve düzlemsellik çoğu zaman normal dağılmaz.',
        'Pp/Ppk (toplam) ve kararlı proses için Cp/Cpk (alt grup içi) hesaplayın.',
        'Cp ile Cpk’yı karşılaştırın: büyük fark sorunun ortalamada olduğunu gösterir; bu çoğu zaman hızlı düzelir (ütüleme basıncı, kalıp çeliği düzeltmesi).',
        'Müşteri gereksinimiyle karşılaştırın ve karar verin: kabul et, iyileştir veya ara önlem ekle.',
      ],
    },
    outputs: { en: ['Capability report with histogram and control chart', 'Decision on inspection level'], tr: ['Histogram ve kontrol kartıyla yeterlilik raporu', 'Kontrol seviyesi kararı'] },
    plasticsExample: {
      en: 'A snap-fit width has Cp well above the requirement but a much lower Cpk: the mean sits close to the upper limit. Lowering holding pressure slightly moves the mean to the centre; Cpk rises close to Cp without any change to the mould.',
      tr: 'Bir geçme (snap-fit) genişliğinde Cp gereksinimin oldukça üzerinde ama Cpk çok daha düşük: ortalama üst sınıra yakın. Ütüleme basıncını biraz düşürmek ortalamayı merkeze getiriyor; kalıpta hiçbir değişiklik yapmadan Cpk, Cp’ye yaklaşıyor.',
    },
    pitfalls: {
      en: ['Calculating Cpk from 30 parts of one cavity and reporting it for the whole mould.', 'Capability on an unstable process: the number is meaningless.', 'Ignoring non-normal data.', 'Hiding a bad cavity by pooling all cavities.'],
      tr: ['Tek gözden 30 parçayla Cpk hesaplayıp bunu tüm kalıp için raporlamak.', 'Kararsız bir proseste yeterlilik: sayı anlamsızdır.', 'Normal olmayan veriyi görmezden gelmek.', 'Tüm gözleri birleştirerek kötü bir gözü gizlemek.'],
    },
    sqaTips: {
      en: ['Always ask for the histogram and the control chart next to the index.', 'Ask for capability per cavity on multi-cavity moulds.'],
      tr: ['İndeksin yanında her zaman histogramı ve kontrol kartını isteyin.', 'Çok gözlü kalıplarda göz bazında yeterlilik isteyin.'],
    },
    table: {
      caption: { en: 'Initial-study acceptance levels commonly quoted from the AIAG PPAP manual (4th edition). Customer-specific requirements may differ; always check them.', tr: 'AIAG PPAP el kitabından (4. baskı) yaygın olarak aktarılan ilk çalışma kabul seviyeleri. Müşteriye özel gereklilikler farklı olabilir; her zaman kontrol edin.' },
      head: { en: ['Index result', 'Interpretation'], tr: ['İndeks sonucu', 'Yorum'] },
      rows: {
        en: [
          ['Above 1.67', 'Meets the acceptance criteria'],
          ['1.33 to 1.67', 'May be acceptable; contact the customer'],
          ['Below 1.33', 'Does not meet the criteria; containment and improvement needed'],
        ],
        tr: [
          ['1,67’nin üstü', 'Kabul kriterlerini karşılıyor'],
          ['1,33 ile 1,67 arası', 'Kabul edilebilir olabilir; müşteriyle görüşün'],
          ['1,33’ün altı', 'Kriterleri karşılamıyor; ara önlem ve iyileştirme gerekli'],
        ],
      },
    },
    relatedTerms: ['process-capability', 'process-performance', 'specification-limits', 'standard-deviation', 'spc'],
    cases: ['pipe-wall-cpk'],
  },

  /* ───────────── Problem solving ───────────── */
  {
    slug: '8d', group: 'problem-solving', abbr: '8D', review: d, widget: 'eight-d', sources: ['aiagPubs'],
    name: { en: '8D — Eight disciplines problem solving', tr: '8D — Sekiz disiplinli problem çözme' },
    tagline: { en: 'The standard report format for customer complaints: contain fast, find the real cause, stop it coming back.', tr: 'Müşteri şikâyetleri için standart rapor formatı: hızlı ara önlem al, gerçek nedeni bul, tekrarını engelle.' },
    what: {
      en: '8D is a team-based method and a report format. It separates the quick protection of the customer (containment) from the permanent fix, and it asks for two root causes: why the defect was made (occurrence) and why it was not caught (escape or non-detection). Automotive customers usually set deadlines, for example containment within a day or two and the full report within weeks; check your customer’s rules. AIAG CQI-20 describes effective problem solving in more depth.',
      tr: '8D hem ekip tabanlı bir yöntem hem de bir rapor formatıdır. Müşterinin hızlı korunmasını (ara önlem) kalıcı çözümden ayırır ve iki kök neden ister: hata neden üretildi (oluş) ve neden yakalanmadı (kaçış veya tespit edilememe). Otomotiv müşterileri genellikle süreler koyar; örneğin bir iki gün içinde ara önlem ve haftalar içinde tam rapor. Müşterinizin kurallarına bakın. AIAG CQI-20 etkili problem çözmeyi daha derin anlatır.',
    },
    whenToUse: {
      en: ['Customer complaints and returns.', 'Repeated internal defects with significant cost.', 'Supplier problems: ask your supplier for an 8D.'],
      tr: ['Müşteri şikâyetleri ve iadeler.', 'Maliyeti önemli, tekrarlayan iç hatalar.', 'Tedarikçi problemleri: tedarikçinizden 8D isteyin.'],
    },
    steps: {
      en: [
        'D0 Prepare: is an 8D needed? Emergency response if the customer’s line is at risk.',
        'D1 Team: a small cross-functional team with a leader and a sponsor; include the people who run the process.',
        'D2 Describe the problem: 5W2H and is / is not, with photos, quantities, lot numbers, cavities.',
        'D3 Containment: protect the customer now: sort stock at all locations, in transit and at the customer; mark certified parts.',
        'D4 Root cause: for occurrence and for escape; use fishbone, 5 Why, data and tests; verify by switching the cause on and off where possible.',
        'D5 Permanent corrective actions: choose actions that remove each verified root cause; prove they work before full roll-out.',
        'D6 Implement and validate: implement, remove containment only when the data shows the fix works.',
        'D7 Prevent recurrence: update PFMEA, control plan, work instructions and standards; spread to similar parts and moulds (read across).',
        'D8 Close and recognise the team.',
      ],
      tr: [
        'D0 Hazırlık: 8D gerekli mi? Müşterinin hattı risk altındaysa acil müdahale.',
        'D1 Ekip: lideri ve sponsoru olan küçük, fonksiyonlar arası bir ekip; prosesi çalıştıran kişileri dahil edin.',
        'D2 Problemi tanımla: 5N2K ve var / yok (is / is not), fotoğraf, miktar, lot numarası, göz numarasıyla.',
        'D3 Ara önlem: müşteriyi şimdi koruyun: tüm lokasyonlarda, yoldaki ve müşterideki stoğu ayıklayın; onaylı parçaları işaretleyin.',
        'D4 Kök neden: oluş ve kaçış için ayrı ayrı; balık kılçığı, 5 Neden, veri ve testler kullanın; mümkünse nedeni açıp kapatarak doğrulayın.',
        'D5 Kalıcı düzeltici faaliyetler: doğrulanmış her kök nedeni ortadan kaldıran aksiyonları seçin; tam yaygınlaştırmadan önce işe yaradığını kanıtlayın.',
        'D6 Uygula ve doğrula: uygulayın; ara önlemi ancak veri çözümün işe yaradığını gösterdiğinde kaldırın.',
        'D7 Tekrarı önle: PFMEA, kontrol planı, iş talimatları ve standartları güncelleyin; benzer parça ve kalıplara yayın (yatay yaygınlaştırma).',
        'D8 Kapat ve ekibi takdir et.',
      ],
    },
    outputs: { en: ['8D report', 'Updated PFMEA and control plan', 'Lessons-learned entry'], tr: ['8D raporu', 'Güncellenmiş PFMEA ve kontrol planı', 'Öğrenilmiş dersler kaydı'] },
    plasticsExample: {
      en: 'See the worked case on parting-line flash: containment is a sort of all stock, the occurrence cause is a damaged parting line on one cavity, and the escape cause is a check that did not look at every cavity.',
      tr: 'Ayırma çizgisi çapağı örnek vakasına bakın: ara önlem tüm stoğun ayıklanması, oluş nedeni tek gözdeki hasarlı ayırma çizgisi, kaçış nedeni ise her göze bakmayan bir kontrol.',
    },
    pitfalls: {
      en: ['“Operator error” as root cause.', '“Retrain operator” as the only corrective action.', 'No escape root cause.', 'Containment removed before the fix is proven.', 'D7 left empty.'],
      tr: ['Kök neden olarak “operatör hatası”.', 'Tek düzeltici faaliyet olarak “operatör yeniden eğitildi”.', 'Kaçış kök nedeninin olmaması.', 'Çözüm kanıtlanmadan ara önlemin kaldırılması.', 'D7’nin boş bırakılması.'],
    },
    sqaTips: {
      en: ['Reject an 8D whose root cause cannot be switched on and off, or that is not supported by data.', 'Check that D3 covers stock in transit and at your own warehouse, not only at the supplier.', 'Ask for evidence of D7: the updated PFMEA line, not a promise.'],
      tr: ['Kök nedeni açılıp kapatılamayan veya veriyle desteklenmeyen bir 8D’yi reddedin.', 'D3’ün yalnızca tedarikçideki stoğu değil, yoldaki ve sizin deponuzdaki stoğu da kapsadığını kontrol edin.', 'D7 için kanıt isteyin: söz değil, güncellenmiş PFMEA satırı.'],
    },
    relatedTerms: ['8d', 'containment', 'root-cause', 'escape-point', 'read-across', 'five-w-two-h', 'corrective-action'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips', 'masterbatch-colour-shift'],
  },
  {
    slug: 'five-why', group: 'problem-solving', abbr: '5 Why', review: d, widget: 'five-why', sources: ['aiagPubs'],
    name: { en: '5 Why analysis', tr: '5 Neden analizi' },
    tagline: { en: 'Ask “why?” until you reach a cause you can act on in the system, not a person to blame.', tr: 'Suçlanacak bir kişiye değil, sistemde aksiyon alınabilecek bir nedene ulaşana kadar “neden?” diye sorun.' },
    what: {
      en: 'Each answer becomes the next question. Five is a guide, not a rule: stop when the answer points to a process, standard or design you can change, and when fixing it would have prevented the problem. In an 8D it is common to run separate chains for occurrence, escape and, when useful, the systemic cause (why the system allowed it).',
      tr: 'Her cevap bir sonraki soru olur. Beş bir kılavuzdur, kural değil: cevap değiştirebileceğiniz bir prosese, standarda veya tasarıma işaret ettiğinde ve onu düzeltmek problemi önleyecek olduğunda durun. 8D’de oluş, kaçış ve gerektiğinde sistemik neden (sistem buna neden izin verdi) için ayrı zincirler çalıştırmak yaygındır.',
    },
    whenToUse: { en: ['After the fishbone has narrowed down the likely causes.', 'Simple problems where the chain of cause and effect is clear.'], tr: ['Balık kılçığı olası nedenleri daralttıktan sonra.', 'Neden-sonuç zincirinin net olduğu basit problemler.'] },
    steps: {
      en: ['Write the problem as a fact (what, where, how many), not as a guess.', 'Ask why it happened; answer only with what you can prove or test.', 'Repeat with each answer.', 'Check the chain backwards: “therefore” must make sense from the root to the problem.', 'Act on the last cause; if you would not act on it, go one level deeper.'],
      tr: ['Problemi tahmin olarak değil, olgu olarak yazın (ne, nerede, kaç tane).', 'Neden olduğunu sorun; yalnızca kanıtlayabileceğiniz veya test edebileceğiniz şeylerle cevap verin.', 'Her cevapla tekrarlayın.', 'Zinciri geriye doğru kontrol edin: “bu yüzden” bağı kökten probleme kadar anlamlı olmalı.', 'Son nedene göre aksiyon alın; aksiyon almayacaksanız bir seviye daha inin.'],
    },
    outputs: { en: ['Verified cause chain', 'Action on the root cause'], tr: ['Doğrulanmış neden zinciri', 'Kök nedene yönelik aksiyon'] },
    plasticsExample: {
      en: 'Why are clips brittle? Resin was moulded wet. Why? The dryer ran without reaching the dew point. Why? The alarm had been muted after maintenance. Why? The maintenance checklist has no step to re-enable alarms. Action: checklist step plus a press interlock on the dryer alarm.',
      tr: 'Klipsler neden kırılgan? Hammadde nemli kalıplandı. Neden? Kurutucu çiğ noktasına ulaşmadan çalıştı. Neden? Bakımdan sonra alarm susturulmuştu. Neden? Bakım kontrol listesinde alarmları yeniden açma adımı yok. Aksiyon: kontrol listesine adım ve kurutucu alarmına bağlı pres kilidi.',
    },
    pitfalls: {
      en: ['Ending at a person (“operator forgot”).', 'Jumping to a favourite cause with no evidence.', 'One chain for a problem that has several causes.'],
      tr: ['Bir kişide bitirmek (“operatör unuttu”).', 'Kanıt olmadan sevilen bir nedene atlamak.', 'Birden fazla nedeni olan bir problem için tek zincir.'],
    },
    sqaTips: { en: ['Read the chain backwards with “therefore”; if it breaks, the analysis is not finished.'], tr: ['Zinciri geriye doğru “bu yüzden” ile okuyun; kopuyorsa analiz bitmemiştir.'] },
    relatedTerms: ['five-why', 'root-cause', 'systemic-cause'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips'],
  },
  {
    slug: 'ishikawa', group: 'problem-solving', abbr: '6M', review: d, widget: 'fishbone', sources: ['aiagPubs'],
    name: { en: 'Ishikawa (fishbone) diagram', tr: 'Ishikawa (balık kılçığı) diyagramı' },
    tagline: { en: 'Collect all possible causes in categories so nothing is forgotten, then test them one by one.', tr: 'Hiçbir şey unutulmasın diye tüm olası nedenleri kategorilere toplayın, sonra tek tek test edin.' },
    what: {
      en: 'The problem is the head of the fish; the bones are cause categories. In manufacturing the 6M set is common: Man (people), Machine, Method, Material, Measurement, Mother nature (environment). The diagram is a brainstorming map, not proof: every cause on it must be marked as verified, ruled out, or still to be tested.',
      tr: 'Problem balığın başıdır; kılçıklar neden kategorileridir. Üretimde 6M seti yaygındır: İnsan, Makine, Metot, Malzeme, Ölçüm, Çevre (doğa). Diyagram bir beyin fırtınası haritasıdır, kanıt değildir: üzerindeki her neden doğrulandı, elendi veya test edilecek olarak işaretlenmelidir.',
    },
    whenToUse: { en: ['At the start of D4 to open up the search.', 'When the team jumps to one favourite cause.'], tr: ['D4’ün başında aramayı genişletmek için.', 'Ekip tek bir favori nedene atladığında.'] },
    steps: {
      en: ['Write the problem statement from D2 in the head.', 'Brainstorm causes per category at the machine, with operators, setters and maintenance.', 'Use is / is not to cross out causes that cannot explain the pattern (e.g. a cause that would affect all cavities when only one is bad).', 'Plan a test for each remaining cause.', 'Mark results on the diagram; take verified causes into 5 Why.'],
      tr: ['D2’deki problem tanımını başa yazın.', 'Makinenin başında operatör, ayarcı ve bakımla birlikte her kategori için nedenleri beyin fırtınasıyla toplayın.', 'Deseni açıklayamayan nedenleri var / yok ile eleyin (ör. yalnızca bir göz kötüyken tüm gözleri etkileyecek bir neden).', 'Kalan her neden için bir test planlayın.', 'Sonuçları diyagramda işaretleyin; doğrulanan nedenleri 5 Neden’e taşıyın.'],
    },
    outputs: { en: ['Fishbone with each cause marked', 'Test plan'], tr: ['Her nedeni işaretlenmiş balık kılçığı', 'Test planı'] },
    plasticsExample: {
      en: 'For parting-line flash: Machine (clamp force, platen parallelism), Method (holding pressure raised by setter), Material (new lot with higher melt flow), Mould (damaged parting line, worn vents), Measurement (no cavity-wise check), Environment (mould temperature). Only one cavity flashes, so causes that act on the whole shot are ruled out first.',
      tr: 'Ayırma çizgisi çapağı için: Makine (kapama kuvveti, plaka paralelliği), Metot (ayarcının artırdığı ütüleme basıncı), Malzeme (daha yüksek akışlı yeni lot), Kalıp (hasarlı ayırma çizgisi, aşınmış hava kanalları), Ölçüm (göz bazında kontrol yok), Çevre (kalıp sıcaklığı). Yalnızca bir göz çapak yapıyor; bu yüzden tüm baskıyı etkileyen nedenler ilk önce elenir.',
    },
    pitfalls: {
      en: ['Treating the diagram as the answer.', 'Ten causes on one bone, none tested.', 'Brainstorming in a meeting room without seeing the parts.'],
      tr: ['Diyagramı cevap sanmak.', 'Bir kılçıkta on neden, hiçbiri test edilmemiş.', 'Parçaları görmeden toplantı odasında beyin fırtınası.'],
    },
    sqaTips: { en: ['Ask the supplier to show which bone each tested cause sits on and how it was tested.'], tr: ['Tedarikçiden test edilen her nedenin hangi kılçıkta olduğunu ve nasıl test edildiğini göstermesini isteyin.'] },
    relatedTerms: ['ishikawa', 'six-m', 'root-cause', 'is-is-not'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips'],
  },
  {
    slug: 'pareto', group: 'problem-solving', abbr: 'Pareto', review: d, widget: 'pareto', sources: ['aiagVdaSpc'],
    name: { en: 'Pareto analysis', tr: 'Pareto analizi' },
    tagline: { en: 'Sort problems by size so the team works on the few that matter most.', tr: 'Ekip en önemli birkaç probleme odaklansın diye problemleri büyüklüğüne göre sıralayın.' },
    what: {
      en: 'A Pareto chart shows categories as bars from largest to smallest with a cumulative line. Often a few categories cause most of the scrap or complaints (the “80/20” idea, which is a tendency, not a law). Sort by cost or customer impact when counts alone would mislead.',
      tr: 'Pareto grafiği kategorileri büyükten küçüğe çubuklar olarak ve kümülatif bir çizgiyle gösterir. Çoğu zaman birkaç kategori hurdanın veya şikâyetlerin çoğuna neden olur (“80/20” fikri; bu bir eğilimdir, yasa değil). Sayılar tek başına yanıltacaksa maliyete veya müşteri etkisine göre sıralayın.',
    },
    whenToUse: { en: ['Choosing which scrap reason to attack first.', 'Showing before/after results of an improvement.'], tr: ['Önce hangi hurda nedenine saldırılacağını seçmek.', 'Bir iyileştirmenin önce/sonra sonuçlarını göstermek.'] },
    steps: { en: ['Collect data with clear defect categories for a fixed period.', 'Sort descending and add the cumulative percentage.', 'Pick the top bars; drill down (by cavity, shift, lot) with a second-level Pareto.', 'Repeat after the improvement to show the effect.'], tr: ['Belirli bir dönem için net hata kategorileriyle veri toplayın.', 'Büyükten küçüğe sıralayın ve kümülatif yüzdeyi ekleyin.', 'En üstteki çubukları seçin; ikinci seviye Pareto ile detaylandırın (göz, vardiya, lot bazında).', 'Etkisini göstermek için iyileştirmeden sonra tekrarlayın.'] },
    outputs: { en: ['Pareto chart', 'Priority list'], tr: ['Pareto grafiği', 'Öncelik listesi'] },
    plasticsExample: {
      en: 'Weekly scrap on a cover mould: flash, short shots, black specks, sink marks, scratches. Flash is the largest bar; a second-level Pareto by cavity shows almost all of it comes from one cavity.',
      tr: 'Bir kapak kalıbında haftalık hurda: çapak, eksik baskı, siyah nokta, çöküntü, çizik. En büyük çubuk çapak; göz bazında ikinci seviye Pareto neredeyse tamamının tek bir gözden geldiğini gösteriyor.',
    },
    pitfalls: { en: ['A huge “other” bar.', 'Categories that overlap.', 'Counting parts when the cost per defect differs a lot.'], tr: ['Kocaman bir “diğer” çubuğu.', 'Birbiriyle örtüşen kategoriler.', 'Hata başına maliyet çok farklıyken parça saymak.'] },
    sqaTips: { en: ['Ask for the Pareto by cavity and by shift, not only by defect type.'], tr: ['Pareto’yu yalnızca hata türüne göre değil, göz ve vardiya bazında da isteyin.'] },
    relatedTerms: ['pareto', 'ppm', 'scrap-rate'],
    cases: ['flash-pp-cover'],
  },
  {
    slug: 'is-is-not', group: 'problem-solving', abbr: 'IS/IS NOT', review: d, sources: ['aiagPubs'],
    name: { en: 'Is / Is not and 5W2H', tr: 'Var / Yok (Is / Is not) ve 5N2K' },
    tagline: { en: 'Describe the problem so sharply that most possible causes rule themselves out.', tr: 'Problemi o kadar keskin tanımlayın ki olası nedenlerin çoğu kendiliğinden elensin.' },
    what: {
      en: '5W2H asks what, where, when, who, why (only as an observation, not a guess), how and how many. Is / is not puts next to each fact what could have happened but did not: which cavity has the defect and which does not, which lots, which shifts, since when. The contrast points to what changed.',
      tr: '5N2K; ne, nerede, ne zaman, kim, neden (tahmin değil, gözlem olarak), nasıl ve kaç tane sorularını sorar. Var / yok her olgunun yanına olabilecek ama olmayanı koyar: hangi gözde hata var, hangisinde yok; hangi lotlar, hangi vardiyalar, ne zamandan beri. Bu karşıtlık neyin değiştiğine işaret eder.',
    },
    whenToUse: { en: ['D2 of every 8D.', 'Before any brainstorming.'], tr: ['Her 8D’nin D2 adımı.', 'Her beyin fırtınasından önce.'] },
    steps: { en: ['Fill what / where / when / how many for “is”.', 'For each, write the closest “is not”.', 'Ask: what is different or changed between is and is not?', 'Use the differences to test fishbone causes.'], tr: ['“Var” için ne / nerede / ne zaman / kaç tane doldurun.', 'Her biri için en yakın “yok”u yazın.', 'Sorun: var ile yok arasında ne farklı veya ne değişti?', 'Farkları balık kılçığı nedenlerini test etmek için kullanın.'] },
    outputs: { en: ['Problem statement', 'Is / is not table'], tr: ['Problem tanımı', 'Var / yok tablosu'] },
    plasticsExample: {
      en: 'Brittle clips: IS lots from line 3, made on Monday mornings, after the dryer was serviced. IS NOT line 1 with the same resin, IS NOT parts made later in the week. The difference points to the dryer on line 3 and the start-up after a weekend stop.',
      tr: 'Kırılgan klipsler: VAR 3. hattan gelen lotlarda, pazartesi sabahları üretilenlerde, kurutucu bakımından sonra. YOK aynı hammaddeyle 1. hatta, YOK hafta içinde daha sonra üretilenlerde. Fark 3. hattaki kurutucuya ve hafta sonu duruşu sonrası devreye almaya işaret ediyor.',
    },
    pitfalls: { en: ['Leaving the “is not” column empty.', 'Writing guesses as facts.'], tr: ['“Yok” sütununu boş bırakmak.', 'Tahminleri olgu gibi yazmak.'] },
    sqaTips: { en: ['A good D2 lets an outsider picture the defect without seeing a part.'], tr: ['İyi bir D2, dışarıdan biri parçayı görmeden hatayı gözünde canlandırabilsin diye yazılır.'] },
    table: {
      caption: { en: 'Is / is not template', tr: 'Var / yok şablonu' },
      head: { en: ['Question', 'IS', 'IS NOT', 'What is different?'], tr: ['Soru', 'VAR', 'YOK', 'Ne farklı?'] },
      rows: {
        en: [
          ['What part / defect?', 'Cover, flash on clip edge', 'Other edges, other part numbers', 'Only one edge of one part'],
          ['Where on the part / which cavity?', 'Cavity 2', 'Cavities 1, 3, 4', 'Something local to cavity 2'],
          ['When first seen / which lots?', 'From lot of week 18', 'Earlier lots', 'What happened in week 18?'],
          ['How many?', 'About one in ten of cavity 2 parts', 'Not every shot', 'Intermittent: parting-line damage, not setting'],
        ],
        tr: [
          ['Hangi parça / hata?', 'Kapak, klips kenarında çapak', 'Diğer kenarlar, diğer parça numaraları', 'Tek parçanın tek kenarı'],
          ['Parçanın neresinde / hangi göz?', '2. göz', '1., 3., 4. gözler', '2. göze özgü bir şey'],
          ['İlk ne zaman / hangi lotlar?', '18. hafta lotundan itibaren', 'Önceki lotlar', '18. haftada ne oldu?'],
          ['Kaç tane?', '2. göz parçalarının yaklaşık onda biri', 'Her baskı değil', 'Aralıklı: ayar değil, ayırma çizgisi hasarı'],
        ],
      },
    },
    relatedTerms: ['is-is-not', 'five-w-two-h'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips'],
  },
  {
    slug: 'pdca', group: 'problem-solving', abbr: 'PDCA', review: d, widget: 'pdca', sources: ['iso9001'],
    name: { en: 'PDCA cycle (Plan–Do–Check–Act)', tr: 'PUKÖ döngüsü (Planla–Uygula–Kontrol et–Önlem al)' },
    tagline: { en: 'The improvement loop behind every quality system: plan, try, measure, standardise, repeat.', tr: 'Her kalite sisteminin arkasındaki iyileştirme döngüsü: planla, dene, ölç, standartlaştır, tekrarla.' },
    what: {
      en: 'Plan: understand the problem and plan a change. Do: try it on a small scale. Check: compare results with the plan. Act: standardise what worked, or start a new cycle. ISO 9001 is built around this loop; 8D and kaizen are PDCA with more structure. The “wedge” behind the wheel is the standard that stops it from rolling back.',
      tr: 'Planla: problemi anla ve bir değişiklik planla. Uygula: küçük ölçekte dene. Kontrol et: sonuçları planla karşılaştır. Önlem al: işe yarayanı standartlaştır veya yeni bir döngü başlat. ISO 9001 bu döngü etrafında kurulmuştur; 8D ve kaizen daha yapılandırılmış PUKÖ’dür. Çarkın arkasındaki “takoz”, geri yuvarlanmasını engelleyen standarttır.',
    },
    whenToUse: { en: ['Any improvement, from a scrap-reduction project to a management review.'], tr: ['Hurda azaltma projesinden yönetimin gözden geçirmesine kadar her iyileştirme.'] },
    steps: { en: ['Plan: measure the current state, set a target, choose the change.', 'Do: run a trial on one press or one shift.', 'Check: compare with the baseline using the same measurement.', 'Act: update the setting sheet, work instruction, control plan; or plan again.'], tr: ['Planla: mevcut durumu ölç, hedef koy, değişikliği seç.', 'Uygula: tek preste veya tek vardiyada deneme yap.', 'Kontrol et: aynı ölçümle başlangıç durumuyla karşılaştır.', 'Önlem al: ayar föyünü, iş talimatını, kontrol planını güncelle; ya da yeniden planla.'] },
    outputs: { en: ['Standardised improvement', 'Next improvement target'], tr: ['Standartlaşmış iyileştirme', 'Bir sonraki iyileştirme hedefi'] },
    plasticsExample: {
      en: 'Cycle-time reduction on a PP crate: plan a shorter cooling time with a check on warpage; try on one shift; check flatness and weight; act by updating the setting sheet and the control plan.',
      tr: 'PP kasada çevrim süresi azaltma: çarpılma kontrolüyle daha kısa soğutma süresi planla; tek vardiyada dene; düzlemselliği ve ağırlığı kontrol et; ayar föyünü ve kontrol planını güncelleyerek önlem al.',
    },
    pitfalls: { en: ['Skipping Check: changes declared successful without data.', 'Skipping Act: the improvement fades after the project ends.'], tr: ['Kontrol’ü atlamak: değişiklikler veri olmadan başarılı ilan edilir.', 'Önlem al’ı atlamak: iyileştirme proje bitince söner.'] },
    sqaTips: { en: ['In audits, look for the “Act”: what changed in the standard after the last improvement?'], tr: ['Denetimlerde “Önlem al”ı arayın: son iyileştirmeden sonra standartta ne değişti?'] },
    relatedTerms: ['pdca', 'kaizen', 'continual-improvement'],
  },

  /* ───────────── Prevention and audits ───────────── */
  {
    slug: 'poka-yoke', group: 'prevention', abbr: 'Poka-yoke', review: d, sources: ['aiagPubs'],
    name: { en: 'Poka-yoke (error proofing)', tr: 'Poka-yoke (hata önleme)' },
    tagline: { en: 'Design the process so the mistake cannot be made, or is caught at once.', tr: 'Prosesi hata yapılamayacak ya da hemen yakalanacak şekilde tasarlayın.' },
    what: {
      en: 'Error proofing prefers physical prevention (a part only fits one way) over detection (a sensor stops the press), and detection over people looking for defects. Error-proofing devices must be checked regularly with a known bad part (a “red rabbit”) to prove they still work.',
      tr: 'Hata önleme, fiziksel önlemeyi (parça yalnızca tek yönde oturur) tespite (sensör presi durdurur), tespiti de insanların hata aramasına tercih eder. Hata önleme düzenekleri, hâlâ çalıştıklarını kanıtlamak için bilinen kötü bir parçayla (“kırmızı tavşan”) düzenli olarak kontrol edilmelidir.',
    },
    whenToUse: { en: ['High-severity failure modes in the PFMEA.', 'Repeat complaints caused by human mistakes.'], tr: ['PFMEA’daki yüksek şiddetli hata türleri.', 'İnsan hatasından kaynaklanan tekrarlayan şikâyetler.'] },
    steps: { en: ['Pick the failure mode and where it can be stopped earliest.', 'Prefer prevention, then detection at the source.', 'Validate with bad parts; add a daily check to the control plan.'], tr: ['Hata türünü ve en erken nerede durdurulabileceğini seçin.', 'Önce önleme, sonra kaynakta tespit tercih edin.', 'Kötü parçalarla doğrulayın; kontrol planına günlük kontrol ekleyin.'] },
    outputs: { en: ['Error-proofing device and its verification record'], tr: ['Hata önleme düzeneği ve doğrulama kaydı'] },
    plasticsExample: {
      en: 'Mould-protection camera that compares each open mould with a reference image and blocks closing if a part is stuck; cavity-pressure sensors that reject short shots automatically; a dryer alarm that interlocks the press.',
      tr: 'Her açık kalıbı referans görüntüyle karşılaştırıp parça takılı kalmışsa kapanmayı engelleyen kalıp koruma kamerası; eksik baskıları otomatik reddeden göz içi basınç sensörleri; presi kilitleyen kurutucu alarmı.',
    },
    pitfalls: { en: ['Devices bypassed because of false alarms.', 'No regular check that the device still works.'], tr: ['Yanlış alarmlar yüzünden devre dışı bırakılan düzenekler.', 'Düzeneğin hâlâ çalıştığına dair düzenli kontrol olmaması.'] },
    sqaTips: { en: ['Ask to see a bypassed device list and the red-rabbit check record for the last week.'], tr: ['Devre dışı bırakılmış düzenek listesini ve son haftanın kırmızı tavşan kontrol kaydını görmek isteyin.'] },
    relatedTerms: ['poka-yoke', 'red-rabbit'],
    cases: ['flash-pp-cover', 'brittle-pa66-clips'],
  },
  {
    slug: 'internal-audit', group: 'prevention', abbr: 'Audit', review: d, sources: ['iso19011', 'vda63', 'cqi23', 'aiagPubs'],
    name: { en: 'Audits: system, process, product and layered audits', tr: 'Denetimler: sistem, proses, ürün ve katmanlı denetimler' },
    tagline: { en: 'Different audits answer different questions; a strong plant uses all of them.', tr: 'Farklı denetimler farklı sorulara cevap verir; güçlü bir tesis hepsini kullanır.' },
    what: {
      en: 'A system audit checks the QMS against the standard (e.g. ISO 9001, IATF 16949). A process audit (e.g. VDA 6.3) checks how one product’s process really runs. A product audit takes finished, packed parts and checks them against all requirements as the customer would. Layered process audits (AIAG CQI-8) are short, frequent checks by several management levels on the shop floor. Special-process assessments such as CQI-23 look at moulding in depth.',
      tr: 'Sistem denetimi KYS’yi standarda (ör. ISO 9001, IATF 16949) göre kontrol eder. Proses denetimi (ör. VDA 6.3) bir ürünün prosesinin gerçekte nasıl çalıştığını kontrol eder. Ürün denetimi bitmiş, paketlenmiş parçaları alır ve müşterinin yapacağı gibi tüm gerekliliklere göre kontrol eder. Katmanlı proses denetimleri (AIAG CQI-8) farklı yönetim seviyelerinin sahada yaptığı kısa ve sık kontrollerdir. CQI-23 gibi özel proses değerlendirmeleri kalıplamaya derinlemesine bakar.',
    },
    whenToUse: { en: ['Yearly audit programme based on risk and complaints.', 'Supplier selection and development (second-party audits).'], tr: ['Risk ve şikâyetlere göre yıllık denetim programı.', 'Tedarikçi seçimi ve geliştirme (ikinci taraf denetimleri).'] },
    steps: { en: ['Plan by risk: complaint history, new parts, changed processes.', 'Prepare a checklist but follow the evidence.', 'Write findings with requirement, evidence and location.', 'Agree corrective actions and verify their effectiveness.'], tr: ['Riske göre planlayın: şikâyet geçmişi, yeni parçalar, değişen prosesler.', 'Bir kontrol listesi hazırlayın ama kanıtı takip edin.', 'Bulguları gereklilik, kanıt ve yerle birlikte yazın.', 'Düzeltici faaliyetlerde anlaşın ve etkinliklerini doğrulayın.'] },
    outputs: { en: ['Audit report', 'Findings with corrective actions'], tr: ['Denetim raporu', 'Düzeltici faaliyetli bulgular'] },
    plasticsExample: {
      en: 'Layered audit card at a press: Is the setting sheet at the machine and does it match the screen? Is the dryer at temperature with no alarm? Are boundary samples present and signed? Is regrind labelled and within the allowed ratio? Are suspect parts in the red box?',
      tr: 'Pres başında katmanlı denetim kartı: Ayar föyü makinede mi ve ekranla eşleşiyor mu? Kurutucu sıcaklıkta ve alarmsız mı? Sınır numuneleri yerinde ve imzalı mı? Kırma etiketli ve izin verilen oranda mı? Şüpheli parçalar kırmızı kutuda mı?',
    },
    pitfalls: { en: ['Audits that only read documents.', 'Same findings every year: actions not effective.'], tr: ['Yalnızca doküman okuyan denetimler.', 'Her yıl aynı bulgular: aksiyonlar etkili değil.'] },
    sqaTips: { en: ['Walk the process from goods-in to shipping following one lot; most gaps show up at hand-overs.'], tr: ['Bir lotu mal kabulden sevkiyata kadar takip ederek prosesi yürüyün; boşlukların çoğu el değiştirme noktalarında ortaya çıkar.'] },
    relatedTerms: ['internal-audit', 'process-audit', 'product-audit', 'layered-process-audit', 'nonconformity'],
  },
  {
    slug: 'sampling', group: 'prevention', abbr: 'AQL', review: d, sources: ['iso2859'],
    name: { en: 'Acceptance sampling and AQL', tr: 'Kabul örneklemesi ve AQL' },
    tagline: { en: 'How many parts to check from a lot, and how many defects you may find before rejecting it.', tr: 'Bir lottan kaç parça kontrol edileceği ve reddetmeden önce kaç hata bulunabileceği.' },
    what: {
      en: 'Sampling plans such as ISO 2859-1 give a sample size and accept/reject numbers based on lot size, inspection level and the acceptable quality limit (AQL). Sampling does not prove a lot is good: it controls the risk of accepting bad lots. Many automotive customers expect zero-defect plans (accept on zero) and treat AQL plans with care.',
      tr: 'ISO 2859-1 gibi örnekleme planları; lot büyüklüğü, muayene seviyesi ve kabul edilebilir kalite sınırına (AQL) göre numune büyüklüğü ile kabul/ret sayıları verir. Örnekleme bir lotun iyi olduğunu kanıtlamaz: kötü lotları kabul etme riskini kontrol eder. Birçok otomotiv müşterisi sıfır hata planları (sıfırda kabul) bekler ve AQL planlarına temkinli yaklaşır.',
    },
    whenToUse: { en: ['Incoming inspection of resin, masterbatch, inserts and packaging.', 'Final inspection when 100 % checking is not possible.'], tr: ['Hammadde, masterbatch, insert ve ambalajın giriş kontrolü.', '%100 kontrolün mümkün olmadığı final kontrol.'] },
    steps: { en: ['Agree the plan (standard, level, AQL or zero-acceptance) with the customer or supplier.', 'Take a random sample across the whole lot, not from the top box.', 'Inspect against the specification and boundary samples.', 'Accept or reject the lot; record and react to rejects.'], tr: ['Planı (standart, seviye, AQL veya sıfır kabul) müşteri veya tedarikçiyle kararlaştırın.', 'Numuneyi üst kutudan değil, tüm lottan rastgele alın.', 'Spesifikasyona ve sınır numunelerine göre kontrol edin.', 'Lotu kabul veya reddedin; retleri kaydedin ve aksiyon alın.'] },
    outputs: { en: ['Inspection record per lot', 'Supplier performance data'], tr: ['Lot başına kontrol kaydı', 'Tedarikçi performans verisi'] },
    plasticsExample: {
      en: 'Incoming masterbatch: each lot is checked for colour on a moulded plaque against the master plaque under a standard light, plus a certificate check. A colour shift is caught before it reaches the presses.',
      tr: 'Gelen masterbatch: her lot standart ışık altında kalıplanmış bir plakada master plakaya karşı renk açısından ve sertifika kontrolüyle incelenir. Renk kayması preslere ulaşmadan yakalanır.',
    },
    pitfalls: { en: ['Treating an accepted sample as proof that every part is good.', 'Sampling only from the most accessible box.'], tr: ['Kabul edilen numuneyi her parçanın iyi olduğunun kanıtı saymak.', 'Yalnızca en erişilebilir kutudan numune almak.'] },
    sqaTips: { en: ['For critical characteristics, ask for process control (SPC, error proofing) instead of more sampling.'], tr: ['Kritik karakteristikler için daha fazla örnekleme yerine proses kontrolü (SPC, hata önleme) isteyin.'] },
    relatedTerms: ['aql', 'incoming-inspection', 'ppm'],
    cases: ['masterbatch-colour-shift'],
  },
];

export const getQualityTool = (slug: string) => QUALITY_TOOLS.find((t) => t.slug === slug);
export const QUALITY_TOOL_GROUPS: QualityToolGroup[] = ['core-tools', 'problem-solving', 'prevention'];
