import type { Bi, ReviewState } from './types';
import type { QualityTable } from './quality-tools';

/**
 * Worked quality cases from plastics manufacturing. ALL CASES ARE FICTIONAL: companies, parts,
 * counts and ratings are invented for teaching. They show how the tools fit together; they are
 * not data about any real material, product or supplier.
 */
export type FishboneCategory = 'man' | 'machine' | 'method' | 'material' | 'measurement' | 'environment';
export type CauseStatus = 'root' | 'contributor' | 'ruled-out';

export interface FishboneCause { text: Bi<string>; status: CauseStatus; evidence: Bi<string> }
export interface Fishbone { problem: Bi<string>; bones: { cat: FishboneCategory; causes: FishboneCause[] }[] }
export interface WhyChain { kind: 'occurrence' | 'escape' | 'systemic'; question: Bi<string>; whys: Bi<string[]>; action: Bi<string> }
export interface ParetoData { title: Bi<string>; items: { label: Bi<string>; count: number }[]; drill?: { title: Bi<string>; items: { label: Bi<string>; count: number }[] } }
export type EightDStep = 'D0' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6' | 'D7' | 'D8';

export interface QualityCase {
  slug: string;
  title: Bi<string>;
  part: Bi<string>;
  process: Bi<string>;
  summary: Bi<string>;
  /** What the customer reported, as it arrived. */
  complaint: Bi<string>;
  tools: string[];
  isIsNot?: QualityTable;
  pareto?: ParetoData;
  fishbone?: Fishbone;
  whys: WhyChain[];
  eightD?: { step: EightDStep; points: Bi<string[]> }[];
  results?: QualityTable;
  lessons: Bi<string[]>;
  relatedTerms: string[];
  review: ReviewState;
}

const d = 'draft' as const;
const bi = (en: string, tr: string): Bi<string> => ({ en, tr });
const cause = (status: CauseStatus, en: string, tr: string, evEn: string, evTr: string): FishboneCause => ({ status, text: { en, tr }, evidence: { en: evEn, tr: evTr } });

export const QUALITY_CASES: QualityCase[] = [
  /* ───────────────────────── Case 1: flash ───────────────────────── */
  {
    slug: 'flash-pp-cover', review: d,
    title: bi('Flash on a PP cover: 8D with fishbone and 5 Why', 'PP kapakta çapak: balık kılçığı ve 5 Neden ile 8D'),
    part: bi('Injection-moulded PP cover with snap clips, four-cavity mould', 'Geçme klipsli enjeksiyon PP kapak, dört gözlü kalıp'),
    process: bi('Injection moulding', 'Enjeksiyon kalıplama'),
    summary: bi(
      'An assembly plant finds flash on the clip edge that stops the cover from snapping in. The team contains the stock, proves the defect comes from one damaged cavity, and also finds why the press check did not catch it.',
      'Montaj tesisi, kapağın yerine oturmasını engelleyen klips kenarında çapak buluyor. Ekip stoğu güvenceye alıyor, hatanın tek bir hasarlı gözden geldiğini kanıtlıyor ve pres kontrolünün neden yakalamadığını da buluyor.',
    ),
    complaint: bi(
      'Customer complaint: covers from two deliveries do not snap into the housing at the assembly line. Thin flash on one clip edge. Line stopped twice; 37 rejected parts sent back with photos.',
      'Müşteri şikâyeti: iki teslimattan gelen kapaklar montaj hattında gövdeye oturmuyor. Bir klips kenarında ince çapak. Hat iki kez durdu; fotoğraflarıyla 37 reddedilmiş parça geri gönderildi.',
    ),
    tools: ['8d', 'is-is-not', 'pareto', 'ishikawa', 'five-why', 'control-plan', 'fmea', 'poka-yoke'],
    isIsNot: {
      caption: bi('D2 — Is / is not (illustrative)', 'D2 — Var / yok (temsili)'),
      head: { en: ['Question', 'IS', 'IS NOT', 'Clue'], tr: ['Soru', 'VAR', 'YOK', 'İpucu'] },
      rows: {
        en: [
          ['What', 'Flash on clip edge of the cover', 'Flash on other edges; other part numbers', 'One local spot'],
          ['Where (cavity)', 'Cavity 2 (cavity number moulded in the part)', 'Cavities 1, 3, 4', 'Something specific to cavity 2'],
          ['When', 'Lots from week 18 onwards', 'Lots before week 18', 'Event in week 18?'],
          ['How many', 'About one in ten cavity-2 parts, not all', 'Every shot', 'Intermittent: local damage or venting, not a global setting'],
        ],
        tr: [
          ['Ne', 'Kapağın klips kenarında çapak', 'Diğer kenarlarda çapak; diğer parça numaraları', 'Tek bir lokal nokta'],
          ['Nerede (göz)', '2. göz (göz numarası parçada kalıplı)', '1., 3., 4. gözler', '2. göze özgü bir şey'],
          ['Ne zaman', '18. haftadan itibaren lotlar', '18. haftadan önceki lotlar', '18. haftada bir olay?'],
          ['Kaç tane', '2. göz parçalarının yaklaşık onda biri, hepsi değil', 'Her baskı', 'Aralıklı: genel ayar değil, lokal hasar veya havalandırma'],
        ],
      },
    },
    pareto: {
      title: bi('Internal rejects on this mould, weeks 18–19 (illustrative counts)', 'Bu kalıpta iç retler, 18–19. haftalar (temsili sayılar)'),
      items: [
        { label: bi('Flash', 'Çapak'), count: 412 },
        { label: bi('Short shot', 'Eksik baskı'), count: 96 },
        { label: bi('Black specks', 'Siyah nokta'), count: 61 },
        { label: bi('Sink marks', 'Çöküntü'), count: 38 },
        { label: bi('Scratches', 'Çizik'), count: 22 },
        { label: bi('Other', 'Diğer'), count: 9 },
      ],
      drill: {
        title: bi('Flash by cavity', 'Göz bazında çapak'),
        items: [
          { label: bi('Cavity 2', '2. göz'), count: 371 },
          { label: bi('Cavity 3', '3. göz'), count: 17 },
          { label: bi('Cavity 1', '1. göz'), count: 12 },
          { label: bi('Cavity 4', '4. göz'), count: 12 },
        ],
      },
    },
    fishbone: {
      problem: bi('Flash on clip edge, cavity 2', 'Klips kenarında çapak, 2. göz'),
      bones: [
        { cat: 'machine', causes: [
          cause('root', 'Parting line dented next to the clip on cavity 2', '2. gözde klips yanında ayırma çizgisi ezilmiş', 'Mould shop found a dent with a feeler gauge; blueing showed no contact at that spot. Repairing it removed the flash; it was the only cavity with a dent.', 'Kalıphane sentil ile bir ezik buldu; boya testi o noktada temas olmadığını gösterdi. Onarım çapağı giderdi; ezik olan tek göz buydu.'),
          cause('ruled-out', 'Clamp force too low', 'Kapama kuvveti düşük', 'Clamp force log unchanged; low clamp force would flash all cavities, not one.', 'Kapama kuvveti kaydı değişmemiş; düşük kapama tüm gözlerde çapak yapardı, tek gözde değil.'),
          cause('ruled-out', 'Platens not parallel', 'Plakalar paralel değil', 'Parallelism check within the machine maker’s tolerance.', 'Paralellik kontrolü makine üreticisinin toleransı içinde.'),
        ] },
        { cat: 'method', causes: [
          cause('contributor', 'Stuck parts removed with a steel screwdriver', 'Takılan parçalar çelik tornavidayla çıkarılmış', 'Shift log of week 18 shows a stuck part on cavity 2; no brass tool at the press; no written procedure for stuck parts.', '18. hafta vardiya kaydı 2. gözde takılan parça gösteriyor; preste pirinç alet yok; takılan parça için yazılı prosedür yok.'),
          cause('ruled-out', 'Holding pressure raised by the setter', 'Ayarcı ütüleme basıncını artırmış', 'Setting sheet and machine audit trail unchanged since PPAP.', 'Ayar föyü ve makine kayıt geçmişi PPAP’tan beri değişmemiş.'),
        ] },
        { cat: 'material', causes: [
          cause('ruled-out', 'New resin lot flows more easily', 'Yeni hammadde lotu daha akışkan', 'Certificate and incoming melt-flow check within specification; same lot ran on cavities without flash.', 'Sertifika ve giriş akış kontrolü spesifikasyon içinde; aynı lot çapaksız gözlerde de çalıştı.'),
        ] },
        { cat: 'measurement', causes: [
          cause('root', 'Press check did not look at every cavity', 'Pres kontrolü her göze bakmıyordu', 'Control plan: one part per hour, no cavity rule. Operators took the part nearest to them, usually from cavities 1 and 3.', 'Kontrol planı: saatte bir parça, göz kuralı yok. Operatörler en yakındaki parçayı, genelde 1. ve 3. gözden alıyordu.'),
          cause('contributor', 'No boundary sample for clip-edge flash', 'Klips kenarı çapağı için sınır numunesi yok', 'Inspectors could not say how much flash was acceptable.', 'Kontrolörler ne kadar çapağın kabul edilebilir olduğunu söyleyemiyordu.'),
        ] },
        { cat: 'man', causes: [
          cause('ruled-out', 'Untrained operator', 'Eğitimsiz operatör', 'All three shifts had the defect; training records complete. The method, not the person, was missing.', 'Üç vardiyada da hata vardı; eğitim kayıtları tam. Eksik olan kişi değil yöntemdi.'),
        ] },
        { cat: 'environment', causes: [
          cause('ruled-out', 'Mould temperature too high', 'Kalıp sıcaklığı yüksek', 'Temperature controller log stable; would affect all cavities.', 'Termoregülatör kaydı kararlı; tüm gözleri etkilerdi.'),
        ] },
      ],
    },
    whys: [
      {
        kind: 'occurrence',
        question: bi('Why was there flash on cavity 2?', '2. gözde neden çapak vardı?'),
        whys: {
          en: ['The parting line next to the clip did not seal.', 'The parting line was dented.', 'A stuck part was pried out with a steel screwdriver in week 18.', 'There was no soft tool at the press and no procedure for stuck parts.', 'The PFMEA had no failure mode for damage when removing stuck parts, so no prevention was planned.'],
          tr: ['Klips yanındaki ayırma çizgisi sızdırmazlık sağlamadı.', 'Ayırma çizgisi ezilmişti.', '18. haftada takılan bir parça çelik tornavidayla zorlanarak çıkarıldı.', 'Preste yumuşak alet ve takılan parça prosedürü yoktu.', 'PFMEA’da takılan parçayı çıkarırken oluşan hasar için hata türü yoktu; bu yüzden önleme planlanmamıştı.'],
        },
        action: bi('Repair the parting line; brass tools at every press; stuck-part procedure with mould-shop call; PFMEA line added.', 'Ayırma çizgisini onar; her prese pirinç alet; kalıphaneyi çağıran takılan parça prosedürü; PFMEA’ya satır ekle.'),
      },
      {
        kind: 'escape',
        question: bi('Why did flash parts reach the customer?', 'Çapaklı parçalar neden müşteriye ulaştı?'),
        whys: {
          en: ['The hourly press check did not find them.', 'The checked part was rarely from cavity 2.', 'The control plan had no rule to check each cavity.', 'The control plan was copied from a single-cavity part.', 'Control plan reviews did not ask how multi-cavity moulds are sampled.'],
          tr: ['Saatlik pres kontrolü onları bulmadı.', 'Kontrol edilen parça nadiren 2. gözdendi.', 'Kontrol planında her gözün kontrolü kuralı yoktu.', 'Kontrol planı tek gözlü bir parçadan kopyalanmıştı.', 'Kontrol planı gözden geçirmeleri çok gözlü kalıpların nasıl örneklendiğini sormuyordu.'],
        },
        action: bi('One shot per cavity at each check; boundary sample for clip-edge flash; camera check on the clip edge after the robot.', 'Her kontrolde göz başına bir baskı; klips kenarı çapağı için sınır numunesi; robottan sonra klips kenarına kamera kontrolü.'),
      },
      {
        kind: 'systemic',
        question: bi('Why did the system allow it?', 'Sistem buna neden izin verdi?'),
        whys: {
          en: ['Templates for control plans and PFMEAs did not cover multi-cavity risks.', 'Lessons from earlier mould-damage events were not fed back into the templates.'],
          tr: ['Kontrol planı ve PFMEA şablonları çok gözlü kalıp risklerini kapsamıyordu.', 'Önceki kalıp hasarı olaylarının dersleri şablonlara geri beslenmemişti.'],
        },
        action: bi('Update the templates; read across to all multi-cavity moulds in the plant.', 'Şablonları güncelle; tesisteki tüm çok gözlü kalıplara yatay yaygınlaştır.'),
      },
    ],
    eightD: [
      { step: 'D0', points: { en: ['Customer line at risk: emergency response the same day.', 'Quality alert at the press and in the warehouse.'], tr: ['Müşteri hattı risk altında: aynı gün acil müdahale.', 'Pres başında ve depoda kalite alarmı.'] } },
      { step: 'D1', points: { en: ['Team: quality engineer (lead), process engineer, mould-shop lead, shift leader, logistics; plant manager as sponsor.'], tr: ['Ekip: kalite mühendisi (lider), proses mühendisi, kalıphane şefi, vardiya amiri, lojistik; sponsor fabrika müdürü.'] } },
      { step: 'D2', points: { en: ['Flash on the clip edge of cavity 2 only, from week 18 lots, about one in ten cavity-2 parts.', 'Is / is not table and Pareto by cavity attached.'], tr: ['Yalnızca 2. gözün klips kenarında çapak, 18. hafta lotlarından itibaren, 2. göz parçalarının yaklaşık onda biri.', 'Var / yok tablosu ve göz bazında Pareto ekli.'] } },
      { step: 'D3', points: { en: ['Sort all stock: plant, warehouse, in transit and at the customer (by a sorting team).', 'Certified parts marked with a green dot on the box label.', 'Cavity 2 blocked in the mould until repair; production on three cavities.'], tr: ['Tüm stoğu ayıkla: tesis, depo, yoldaki ve müşterideki (ayıklama ekibiyle).', 'Onaylı parçalar kutu etiketinde yeşil noktayla işaretlendi.', 'Onarıma kadar kalıpta 2. göz kapatıldı; üç gözle üretim.'] } },
      { step: 'D4', points: { en: ['Occurrence: dented parting line on cavity 2, verified by blueing and by repair removing the flash.', 'Escape: press check without a cavity rule.', 'Systemic: templates without multi-cavity risks.'], tr: ['Oluş: 2. gözde ezik ayırma çizgisi; boya testi ve onarımın çapağı gidermesiyle doğrulandı.', 'Kaçış: göz kuralı olmayan pres kontrolü.', 'Sistemik: çok gözlü kalıp riskleri olmayan şablonlar.'] } },
      { step: 'D5', points: { en: ['Repair the parting line; brass tools and stuck-part procedure.', 'Control plan: one shot per cavity; boundary sample.', 'Camera check on the clip edge.'], tr: ['Ayırma çizgisini onar; pirinç alet ve takılan parça prosedürü.', 'Kontrol planı: göz başına bir baskı; sınır numunesi.', 'Klips kenarına kamera kontrolü.'] } },
      { step: 'D6', points: { en: ['After repair: no flash in three weeks of production with 100 % check (containment kept running during validation).', 'Containment lifted with customer agreement.'], tr: ['Onarımdan sonra: %100 kontrolle üç haftalık üretimde çapak yok (doğrulama boyunca ara önlem devam etti).', 'Ara önlem müşteri onayıyla kaldırıldı.'] } },
      { step: 'D7', points: { en: ['PFMEA: new failure mode for damage when removing stuck parts.', 'Templates for control plans updated with a cavity rule.', 'Read across: 23 multi-cavity moulds checked; two other control plans corrected.'], tr: ['PFMEA: takılan parça çıkarırken oluşan hasar için yeni hata türü.', 'Kontrol planı şablonları göz kuralıyla güncellendi.', 'Yatay yaygınlaştırma: 23 çok gözlü kalıp kontrol edildi; iki kontrol planı daha düzeltildi.'] } },
      { step: 'D8', points: { en: ['Team recognised at the monthly quality meeting; case added to the lessons-learned library.'], tr: ['Ekip aylık kalite toplantısında takdir edildi; vaka öğrenilmiş dersler kütüphanesine eklendi.'] } },
    ],
    results: {
      caption: bi('Before and after (illustrative)', 'Önce ve sonra (temsili)'),
      head: { en: ['Measure', 'Before', 'After'], tr: ['Ölçüt', 'Önce', 'Sonra'] },
      rows: {
        en: [['Flash rejects per week', 'about 200', '0–2'], ['Customer complaints', '2 in two weeks', 'none in the following quarter'], ['Cavities checked per round', '1 (random)', '4 (each cavity)']],
        tr: [['Haftalık çapak reti', 'yaklaşık 200', '0–2'], ['Müşteri şikâyeti', 'iki haftada 2', 'sonraki çeyrekte yok'], ['Kontrol turu başına bakılan göz', '1 (rastgele)', '4 (her göz)']],
      },
    },
    lessons: {
      en: ['Mark the cavity number in every part and use it in every analysis.', 'A defect on one cavity points to the mould, not to settings.', 'Always find the escape cause as well as the occurrence cause.', 'Fix the template, not just the one document.'],
      tr: ['Her parçaya göz numarasını kalıplayın ve her analizde kullanın.', 'Tek gözdeki hata ayara değil kalıba işaret eder.', 'Oluş nedeninin yanında kaçış nedenini de mutlaka bulun.', 'Yalnızca tek dokümanı değil şablonu düzeltin.'],
    },
    relatedTerms: ['flash', 'parting-line', '8d', 'containment', 'root-cause', 'escape-point', 'boundary-sample', 'read-across'],
  },

  /* ───────────────────────── Case 2: brittle PA66 clips ───────────────────────── */
  {
    slug: 'brittle-pa66-clips', review: d,
    title: bi('Brittle glass-filled PA66 clips: a muted dryer alarm', 'Kırılgan cam elyaflı PA66 klipsler: susturulmuş kurutucu alarmı'),
    part: bi('Glass-fibre-reinforced PA66 fastening clip', 'Cam elyaf takviyeli PA66 bağlantı klipsi'),
    process: bi('Injection moulding with desiccant dryer', 'Nem alıcı kurutuculu enjeksiyon kalıplama'),
    summary: bi(
      'Clips break when they are pressed in at the customer. Is / is not points to one line and to Monday mornings; the fishbone and 5 Why lead to a dryer whose alarm was muted after maintenance.',
      'Klipsler müşteride bastırılırken kırılıyor. Var / yok tek bir hatta ve pazartesi sabahlarına işaret ediyor; balık kılçığı ve 5 Neden bakımdan sonra alarmı susturulmuş bir kurutucuya götürüyor.',
    ),
    complaint: bi(
      'Customer complaint: clips crack during assembly, several per box, on lots from one week. Parts look normal; fracture surface is smooth and shiny.',
      'Müşteri şikâyeti: klipsler montajda çatlıyor, bir haftaya ait lotlarda kutu başına birkaç tane. Parçalar normal görünüyor; kırılma yüzeyi düz ve parlak.',
    ),
    tools: ['8d', 'is-is-not', 'ishikawa', 'five-why', 'fmea', 'poka-yoke'],
    isIsNot: {
      caption: bi('D2 — Is / is not (illustrative)', 'D2 — Var / yok (temsili)'),
      head: { en: ['Question', 'IS', 'IS NOT', 'Clue'], tr: ['Soru', 'VAR', 'YOK', 'İpucu'] },
      rows: {
        en: [
          ['Which line', 'Line 3', 'Line 1 with the same resin lot', 'Equipment on line 3'],
          ['When', 'Parts made on Monday morning', 'Parts made later in the week', 'Start-up after weekend stop'],
          ['Since', 'After dryer maintenance on line 3', 'Before maintenance', 'What changed in maintenance?'],
          ['Defect', 'Brittle fracture, smooth surface', 'Ductile fracture with whitening', 'Material degraded, not geometry'],
        ],
        tr: [
          ['Hangi hat', '3. hat', 'Aynı hammadde lotuyla 1. hat', '3. hattaki ekipman'],
          ['Ne zaman', 'Pazartesi sabahı üretilen parçalar', 'Hafta içinde daha sonra üretilenler', 'Hafta sonu duruşu sonrası devreye alma'],
          ['Ne zamandan beri', '3. hatta kurutucu bakımından sonra', 'Bakımdan önce', 'Bakımda ne değişti?'],
          ['Hata', 'Gevrek kırılma, düz yüzey', 'Beyazlamalı sünek kırılma', 'Geometri değil, malzeme bozulmuş'],
        ],
      },
    },
    fishbone: {
      problem: bi('Brittle clips from line 3', '3. hattan kırılgan klipsler'),
      bones: [
        { cat: 'machine', causes: [
          cause('root', 'Dryer running without reaching its dew point', 'Kurutucu çiğ noktasına ulaşmadan çalışıyor', 'Dryer log: dew point far above setpoint every Monday morning; alarm muted. Moisture analyser on hopper samples confirmed wet granules.', 'Kurutucu kaydı: her pazartesi sabahı çiğ noktası ayarın çok üstünde; alarm susturulmuş. Hunideki numunelerde nem ölçer ıslak granülü doğruladı.'),
          cause('ruled-out', 'Worn screw causing long residence time', 'Aşınmış vida, uzun bekleme süresi', 'Screw measured last month; same symptom would appear all week.', 'Vida geçen ay ölçüldü; aynı belirti tüm hafta görülürdü.'),
        ] },
        { cat: 'method', causes: [
          cause('contributor', 'Start-up after weekend without dryer check', 'Hafta sonu sonrası kurutucu kontrolsüz devreye alma', 'Start-up checklist has no dryer step; press started as soon as the barrel was hot.', 'Devreye alma listesinde kurutucu adımı yok; kovan ısınır ısınmaz pres başlatılmış.'),
        ] },
        { cat: 'material', causes: [
          cause('ruled-out', 'Resin lot with low molecular weight', 'Düşük molekül ağırlıklı hammadde lotu', 'Same lot moulded fine on line 1.', 'Aynı lot 1. hatta sorunsuz kalıplandı.'),
          cause('ruled-out', 'Too much regrind', 'Fazla kırma', 'Regrind ratio logged and within the work instruction.', 'Kırma oranı kayıtlı ve iş talimatı içinde.'),
        ] },
        { cat: 'measurement', causes: [
          cause('root', 'No moisture or toughness check at start-up', 'Devreye almada nem veya tokluk kontrolü yok', 'Control plan has a weekly impact test only; no moisture check at the hopper.', 'Kontrol planında yalnızca haftalık darbe testi var; huniden nem kontrolü yok.'),
        ] },
        { cat: 'man', causes: [
          cause('contributor', 'Maintenance technician muted the alarm during service', 'Bakım teknisyeni servis sırasında alarmı susturmuş', 'Done to work on the unit; the maintenance checklist has no step to re-enable alarms.', 'Ünite üzerinde çalışmak için yapılmış; bakım listesinde alarmları yeniden açma adımı yok.'),
        ] },
        { cat: 'environment', causes: [
          cause('contributor', 'Humid weekend, hopper left open', 'Nemli hafta sonu, huni açık bırakılmış', 'Granules in the hopper picked up moisture over the weekend stop.', 'Hunideki granüller hafta sonu duruşunda nem çekmiş.'),
        ] },
      ],
    },
    whys: [
      {
        kind: 'occurrence',
        question: bi('Why were the clips brittle?', 'Klipsler neden kırılgandı?'),
        whys: {
          en: ['The PA66 was moulded wet and degraded by hydrolysis.', 'The dryer did not reach its dew point on Monday mornings.', 'Nobody noticed because the dew-point alarm was muted.', 'It was muted during maintenance and not re-enabled.', 'The maintenance checklist has no step to re-enable and test alarms.'],
          tr: ['PA66 nemli kalıplandı ve hidrolizle bozuldu.', 'Kurutucu pazartesi sabahları çiğ noktasına ulaşmadı.', 'Çiğ noktası alarmı susturulduğu için kimse fark etmedi.', 'Bakım sırasında susturuldu ve yeniden açılmadı.', 'Bakım kontrol listesinde alarmları yeniden açma ve test etme adımı yok.'],
        },
        action: bi('Checklist step to re-enable and test alarms; dryer alarm interlocked with the press; hopper lid rule.', 'Alarmları yeniden açma ve test adımı; kurutucu alarmının pres kilidine bağlanması; huni kapağı kuralı.'),
      },
      {
        kind: 'escape',
        question: bi('Why were brittle clips not caught?', 'Kırılgan klipsler neden yakalanmadı?'),
        whys: {
          en: ['The parts looked normal and passed the visual and dimensional checks.', 'Toughness was tested only weekly.', 'The control plan relied on drying settings, not on proof of dryness.'],
          tr: ['Parçalar normal görünüyordu ve gözle ve boyut kontrollerinden geçti.', 'Tokluk yalnızca haftalık test ediliyordu.', 'Kontrol planı kuruluk kanıtına değil kurutma ayarlarına güveniyordu.'],
        },
        action: bi('Moisture check at the hopper at every start-up; snap-in test on the first parts of each shift.', 'Her devreye almada huniden nem kontrolü; her vardiyanın ilk parçalarında takma testi.'),
      },
    ],
    eightD: [
      { step: 'D0', points: { en: ['Customer sorting started; suspect lots identified by date code.'], tr: ['Müşteride ayıklama başladı; şüpheli lotlar tarih koduyla belirlendi.'] } },
      { step: 'D1', points: { en: ['Team: quality, process, maintenance, materials lab, shift leader.'], tr: ['Ekip: kalite, proses, bakım, malzeme laboratuvarı, vardiya amiri.'] } },
      { step: 'D2', points: { en: ['Brittle clips only from line 3, Monday morning production, since dryer maintenance.'], tr: ['Kırılgan klipsler yalnızca 3. hattan, pazartesi sabahı üretimi, kurutucu bakımından beri.'] } },
      { step: 'D3', points: { en: ['Block all line 3 lots since the maintenance date; snap-in test of each box before release.', 'Replacement parts from line 1.'], tr: ['Bakım tarihinden beri tüm 3. hat lotlarını blokla; sevkten önce her kutuda takma testi.', 'Yedek parçalar 1. hattan.'] } },
      { step: 'D4', points: { en: ['Occurrence: wet resin from a dryer with muted alarm, verified by dryer log and hopper moisture checks.', 'Escape: no proof of dryness and only weekly toughness test.'], tr: ['Oluş: alarmı susturulmuş kurutucudan nemli hammadde; kurutucu kaydı ve huni nem kontrolleriyle doğrulandı.', 'Kaçış: kuruluk kanıtı yok ve yalnızca haftalık tokluk testi.'] } },
      { step: 'D5', points: { en: ['Re-enable alarms; interlock dryer alarm with the press.', 'Start-up checklist: dryer at dew point before first shot.', 'Hopper moisture check and snap-in test in the control plan.'], tr: ['Alarmları yeniden aç; kurutucu alarmını pres kilidine bağla.', 'Devreye alma listesi: ilk baskıdan önce kurutucu çiğ noktasında.', 'Kontrol planına huni nem kontrolü ve takma testi.'] } },
      { step: 'D6', points: { en: ['Interlock tested with a forced alarm (red-rabbit style).', 'Six weeks without brittle clips; containment lifted.'], tr: ['Kilit, zorla tetiklenen alarmla test edildi (kırmızı tavşan mantığı).', 'Altı hafta kırılgan klips yok; ara önlem kaldırıldı.'] } },
      { step: 'D7', points: { en: ['Maintenance checklists for all dryers updated; PFMEA drying step re-rated.', 'Read across: all hygroscopic materials (PA, PBT, PC, PET) in the plant.'], tr: ['Tüm kurutucuların bakım listeleri güncellendi; PFMEA kurutma adımı yeniden puanlandı.', 'Yatay yaygınlaştırma: tesisteki tüm higroskopik malzemeler (PA, PBT, PC, PET).'] } },
      { step: 'D8', points: { en: ['Closed with customer; lessons shared with sister plants.'], tr: ['Müşteriyle kapatıldı; dersler kardeş tesislerle paylaşıldı.'] } },
    ],
    lessons: {
      en: ['For hygroscopic resins, check the dryness, not only the dryer setting.', 'A muted alarm is a missing control: treat alarm bypasses like error-proofing bypasses.', 'Brittle parts can look perfect: plan a functional check where the risk is high.'],
      tr: ['Higroskopik hammaddelerde yalnızca kurutucu ayarını değil kuruluğu kontrol edin.', 'Susturulmuş alarm eksik bir kontroldür: alarm atlamalarını hata önleme atlamaları gibi ele alın.', 'Kırılgan parçalar kusursuz görünebilir: riskin yüksek olduğu yerde fonksiyon kontrolü planlayın.'],
    },
    relatedTerms: ['drying', 'hygroscopic', 'hydrolysis', 'poka-yoke', 'red-rabbit', 'escape-point'],
  },

  /* ───────────────────────── Case 3: pipe wall Cpk ───────────────────────── */
  {
    slug: 'pipe-wall-cpk', review: d,
    title: bi('Low Cpk on pipe wall thickness: fix the gauge before the process', 'Boru et kalınlığında düşük Cpk: prosesten önce ölçümü düzelt'),
    part: bi('Extruded PE pipe, wall thickness as a special characteristic', 'Ekstrüde PE boru, özel karakteristik olarak et kalınlığı'),
    process: bi('Pipe extrusion', 'Boru ekstrüzyonu'),
    summary: bi(
      'The customer asks for capability on wall thickness and the result is poor. Instead of changing the line, the team first runs a gauge R&R, finds the ultrasonic method is the main source of variation, fixes it, and then uses SPC to catch a real drift.',
      'Müşteri et kalınlığı için yeterlilik istiyor ve sonuç kötü. Ekip hattı değiştirmek yerine önce gage R&R yapıyor, ultrasonik yöntemin ana varyasyon kaynağı olduğunu buluyor, düzeltiyor ve sonra SPC ile gerçek bir kaymayı yakalıyor.',
    ),
    complaint: bi(
      'Customer request: capability study for wall thickness before renewing the supply contract. First study shows Ppk below the required level.',
      'Müşteri talebi: tedarik sözleşmesini yenilemeden önce et kalınlığı için yeterlilik çalışması. İlk çalışma Ppk’nın istenen seviyenin altında olduğunu gösteriyor.',
    ),
    tools: ['msa', 'capability', 'spc', 'ishikawa', 'pdca'],
    fishbone: {
      problem: bi('Wide spread of wall-thickness readings', 'Et kalınlığı ölçümlerinde geniş dağılım'),
      bones: [
        { cat: 'measurement', causes: [
          cause('root', 'Probe angle and couplant amount differ by operator', 'Prob açısı ve jel miktarı operatöre göre değişiyor', 'Gauge R&R: reproducibility dominated; two operators differed systematically.', 'Gage R&R: tekrar üretilebilirlik baskın; iki operatör sistematik olarak farklı ölçtü.'),
          cause('contributor', 'Measuring position on the circumference not defined', 'Çevre üzerinde ölçüm konumu tanımsız', 'Readings mixed thin and thick sectors of the same section.', 'Ölçümler aynı kesitin ince ve kalın sektörlerini karıştırıyordu.'),
        ] },
        { cat: 'machine', causes: [
          cause('contributor', 'Haul-off speed drifts slowly', 'Çekme hızı yavaşça kayıyor', 'Seen on the control chart after the gauge was fixed; corrected by maintenance of the haul-off drive.', 'Ölçüm düzeltildikten sonra kontrol kartında görüldü; çekici tahrik bakımıyla düzeltildi.'),
          cause('ruled-out', 'Die not centred', 'Kalıp merkezlenmemiş', 'Thickness profile around the pipe within the usual pattern.', 'Boru çevresindeki kalınlık profili olağan desen içinde.'),
        ] },
        { cat: 'material', causes: [
          cause('ruled-out', 'Melt-flow variation between lots', 'Lotlar arası akış farkı', 'Certificates and incoming checks stable over the study period.', 'Çalışma süresince sertifikalar ve giriş kontrolleri kararlı.'),
        ] },
        { cat: 'method', causes: [
          cause('contributor', 'Samples measured warm, straight after cutting', 'Numuneler kesimden hemen sonra sıcak ölçülüyor', 'Thickness changed while samples cooled; rule added to measure at room temperature.', 'Numuneler soğurken kalınlık değişti; oda sıcaklığında ölçme kuralı eklendi.'),
        ] },
        { cat: 'man', causes: [cause('contributor', 'No hands-on training for the ultrasonic gauge', 'Ultrasonik ölçer için uygulamalı eğitim yok', 'Operators learnt from each other; techniques differed.', 'Operatörler birbirinden öğrenmiş; teknikler farklı.')] },
        { cat: 'environment', causes: [cause('ruled-out', 'Hall temperature', 'Salon sıcaklığı', 'No link between readings and hall temperature log.', 'Ölçümlerle salon sıcaklığı kaydı arasında bağ yok.')] },
      ],
    },
    whys: [
      {
        kind: 'occurrence',
        question: bi('Why was the capability poor?', 'Yeterlilik neden kötüydü?'),
        whys: {
          en: ['The measured spread was wide.', 'Much of the spread came from the measuring system, not the pipe.', 'Operators used different probe angles, couplant amounts and positions.', 'There was no fixture and no written measuring method.'],
          tr: ['Ölçülen dağılım genişti.', 'Dağılımın büyük kısmı borudan değil ölçüm sisteminden geliyordu.', 'Operatörler farklı prob açısı, jel miktarı ve konum kullanıyordu.', 'Fikstür ve yazılı ölçüm yöntemi yoktu.'],
        },
        action: bi('V-block fixture, marked positions, couplant rule, cooled samples, training; repeat gauge R&R, then capability.', 'V-blok fikstür, işaretli konumlar, jel kuralı, soğutulmuş numune, eğitim; gage R&R’yi tekrarla, sonra yeterlilik.'),
      },
    ],
    results: {
      caption: bi('Study results (illustrative numbers)', 'Çalışma sonuçları (temsili sayılar)'),
      head: { en: ['Step', '%GRR (of tolerance)', 'Ppk', 'Comment'], tr: ['Adım', '%GRR (toleransa göre)', 'Ppk', 'Yorum'] },
      rows: {
        en: [
          ['First study', '41 %', '0.92', 'Gauge not acceptable: capability number meaningless'],
          ['After fixing the method', '12 %', '1.38', 'Gauge acceptable with customer agreement'],
          ['After haul-off repair found by SPC', '12 %', '1.71', 'Meets the requirement; chart kept at the line'],
        ],
        tr: [
          ['İlk çalışma', '%41', '0,92', 'Ölçüm kabul edilemez: yeterlilik sayısı anlamsız'],
          ['Yöntem düzeltildikten sonra', '%12', '1,38', 'Ölçüm müşteri onayıyla kabul edilebilir'],
          ['SPC’nin bulduğu çekici onarımından sonra', '%12', '1,71', 'Gereksinimi karşılıyor; kart hatta tutuluyor'],
        ],
      },
    },
    lessons: {
      en: ['Never start a capability study before the gauge passes MSA.', 'Fixing the measurement often “improves” capability more than changing the process.', 'Once the gauge is good, the control chart shows the real process signals.'],
      tr: ['Ölçüm MSA’dan geçmeden yeterlilik çalışmasına başlamayın.', 'Ölçümü düzeltmek çoğu zaman yeterliliği prosesi değiştirmekten daha çok “iyileştirir”.', 'Ölçüm iyi olunca kontrol kartı gerçek proses sinyallerini gösterir.'],
    },
    relatedTerms: ['msa', 'gauge-rr', 'process-performance', 'spc', 'special-characteristic'],
  },

  /* ───────────────────────── Case 4: masterbatch change ───────────────────────── */
  {
    slug: 'masterbatch-colour-shift', review: d,
    title: bi('Colour shift on ABS housings after an unannounced masterbatch change', 'Habersiz masterbatch değişikliği sonrası ABS gövdelerde renk kayması'),
    part: bi('Grey ABS appliance housing, visible surface', 'Gri ABS beyaz eşya gövdesi, görünür yüzey'),
    process: bi('Injection moulding with masterbatch colouring', 'Masterbatch ile renklendirmeli enjeksiyon'),
    summary: bi(
      'Housings from the new lot look slightly greener than the master sample. The cause is a pigment change at the masterbatch supplier that nobody was told about. The case shows change management, PPAP and supplier control.',
      'Yeni lottan gelen gövdeler master numuneden biraz daha yeşil görünüyor. Neden, masterbatch tedarikçisinde kimseye haber verilmemiş bir pigment değişikliği. Vaka değişiklik yönetimini, PPAP’ı ve tedarikçi kontrolünü gösteriyor.',
    ),
    complaint: bi(
      'Customer complaint: colour mismatch between our housing and their painted front panel; parts rejected at final inspection.',
      'Müşteri şikâyeti: gövdemizle boyalı ön panelleri arasında renk uyumsuzluğu; parçalar final kontrolde reddedildi.',
    ),
    tools: ['8d', 'ppap', 'sampling', 'five-why'],
    whys: [
      {
        kind: 'occurrence',
        question: bi('Why did the colour shift?', 'Renk neden kaydı?'),
        whys: {
          en: ['The new masterbatch lot had a different shade.', 'The supplier replaced one pigment with an equivalent from another source.', 'The supplier saw it as a minor change and did not notify us.', 'Our purchase agreement did not define which changes must be notified.'],
          tr: ['Yeni masterbatch lotu farklı tondaydı.', 'Tedarikçi bir pigmenti başka kaynaktan eşdeğeriyle değiştirdi.', 'Tedarikçi bunu küçük bir değişiklik saydı ve bize bildirmedi.', 'Satın alma sözleşmemiz hangi değişikliklerin bildirileceğini tanımlamıyordu.'],
        },
        action: bi('Change-notification clause in the supply agreement (raw material, pigment source, site, process); supplier 8D.', 'Tedarik sözleşmesine değişiklik bildirim maddesi (hammadde, pigment kaynağı, tesis, proses); tedarikçiden 8D.'),
      },
      {
        kind: 'escape',
        question: bi('Why did incoming inspection not catch it?', 'Giriş kontrolü neden yakalamadı?'),
        whys: {
          en: ['Incoming inspection checked only the certificate and the label.', 'There was no colour check on a moulded plaque against the master plaque.', 'Colour was assumed stable because the supplier was approved.'],
          tr: ['Giriş kontrolü yalnızca sertifika ve etiketi kontrol ediyordu.', 'Master plakaya karşı kalıplanmış plakada renk kontrolü yoktu.', 'Tedarikçi onaylı olduğu için rengin kararlı olduğu varsayıldı.'],
        },
        action: bi('Plaque colour check per lot under standard light, with the measuring method agreed with the customer.', 'Lot başına, standart ışık altında, ölçüm yöntemi müşteriyle kararlaştırılmış plaka renk kontrolü.'),
      },
    ],
    eightD: [
      { step: 'D0', points: { en: ['Stop using the new masterbatch lot; quality alert at the presses.'], tr: ['Yeni masterbatch lotunun kullanımını durdur; preslerde kalite alarmı.'] } },
      { step: 'D1', points: { en: ['Team: quality, purchasing, supplier quality (SQA), colour lab, the masterbatch supplier.'], tr: ['Ekip: kalite, satın alma, tedarikçi kalite (SQA), renk laboratuvarı, masterbatch tedarikçisi.'] } },
      { step: 'D2', points: { en: ['Only parts with masterbatch lot X; all presses; shade greener than master sample under standard light.'], tr: ['Yalnızca X masterbatch lotlu parçalar; tüm presler; standart ışık altında master numuneden daha yeşil ton.'] } },
      { step: 'D3', points: { en: ['Traceability by masterbatch lot to finished goods; suspect parts blocked and replaced from stock made with the previous lot.'], tr: ['Masterbatch lotundan mamule izlenebilirlik; şüpheli parçalar bloke edildi ve önceki lotla üretilmiş stoktan değiştirildi.'] } },
      { step: 'D4', points: { en: ['Occurrence: unannounced pigment change at the supplier.', 'Escape: no colour check at incoming inspection.'], tr: ['Oluş: tedarikçide habersiz pigment değişikliği.', 'Kaçış: giriş kontrolünde renk kontrolü yok.'] } },
      { step: 'D5', points: { en: ['Supplier returns to the approved pigment; any future change goes through PPAP with colour approval.', 'Plaque colour check per lot.'], tr: ['Tedarikçi onaylı pigmente döner; gelecekteki her değişiklik renk onaylı PPAP’tan geçer.', 'Lot başına plaka renk kontrolü.'] } },
      { step: 'D6', points: { en: ['Three lots checked and matched to the master plaque; customer accepts.'], tr: ['Üç lot kontrol edildi ve master plakayla eşleşti; müşteri kabul etti.'] } },
      { step: 'D7', points: { en: ['Change-notification clause added to all colourant and resin agreements.', 'Supplier audit includes their change-management process.'], tr: ['Tüm renklendirici ve hammadde sözleşmelerine değişiklik bildirim maddesi eklendi.', 'Tedarikçi denetimi onların değişiklik yönetim prosesini de kapsıyor.'] } },
      { step: 'D8', points: { en: ['Closed; case used in SQA training.'], tr: ['Kapatıldı; vaka SQA eğitiminde kullanılıyor.'] } },
    ],
    lessons: {
      en: ['Define in the contract which changes the supplier must notify; “minor” is not the supplier’s decision.', 'For visible parts, check colour per lot, not per certificate.', 'Keep traceability by colourant lot, not only by resin lot.'],
      tr: ['Tedarikçinin hangi değişiklikleri bildirmesi gerektiğini sözleşmede tanımlayın; “küçük” kararını tedarikçi vermez.', 'Görünür parçalarda rengi sertifikaya göre değil lot bazında kontrol edin.', 'İzlenebilirliği yalnızca hammadde lotuyla değil renklendirici lotuyla da tutun.'],
    },
    relatedTerms: ['masterbatch', 'change-management', 'ppap', 'incoming-inspection', 'traceability', 'master-sample'],
  },
];

export const getQualityCase = (slug: string) => QUALITY_CASES.find((c) => c.slug === slug);
export const FISHBONE_CATEGORIES: FishboneCategory[] = ['man', 'machine', 'method', 'material', 'measurement', 'environment'];
