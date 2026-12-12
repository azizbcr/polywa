import type { Bi, ReviewState } from './types';

/**
 * Quality management section: management-system standards, core tools, problem solving.
 *
 * Rules for these files:
 * - Standard numbers, titles, editions and publishers were checked on QUALITY_CHECKED_ON in the
 *   publisher's own catalogue (iso.org, aiag.org, webshop.vda.de) or in news from the publisher.
 *   Edition years are only given where they were checked; otherwise links open the current edition.
 * - No clause numbers and no standard text: every summary is our own wording.
 * - Acceptance thresholds (Cpk, gauge R&R) are quoted only where a named manual states them,
 *   and always with "check your customer's requirements".
 * - Example cases are fictional and labelled as such.
 */
export const QUALITY_CHECKED_ON = '2026-12-12';

export type QualitySourceKey =
  | 'iso9001' | 'iso9000' | 'iso14001' | 'iso45001' | 'iso19011' | 'iso17025' | 'iso13485' | 'iso15378' | 'iso2859'
  | 'iatf' | 'vda63' | 'cqi23' | 'aiagApqp' | 'aiagPubs' | 'aiagVdaSpc';

export interface QualitySource {
  key: QualitySourceKey;
  /** As the publisher writes it. */
  name: string;
  publisher: string;
  url: string;
  /** What we checked there, our own words. */
  note: Bi<string>;
}

export const QUALITY_SOURCES: QualitySource[] = [
  { key: 'iso9001', name: 'ISO 9001:2026 — Quality management systems — Requirements', publisher: 'ISO', url: 'https://www.iso.org/standard/9001',
    note: { en: 'Sixth edition, published 16 September 2026; replaces ISO 9001:2015 and its 2024 amendment.', tr: 'Altıncı baskı, 16 Eylül 2026’da yayımlandı; ISO 9001:2015’in ve 2024 tadilinin yerini aldı.' } },
  { key: 'iso9000', name: 'ISO 9000:2026 — Quality management — Fundamentals and vocabulary', publisher: 'ISO', url: 'https://www.iso.org/standard/9000',
    note: { en: 'Fifth edition, published May 2026: the vocabulary behind ISO 9001.', tr: 'Beşinci baskı, Mayıs 2026’da yayımlandı: ISO 9001’in arkasındaki terimler sözlüğü.' } },
  { key: 'iso14001', name: 'ISO 14001:2026 — Environmental management systems', publisher: 'ISO', url: 'https://www.iso.org/standard/14001',
    note: { en: 'New edition published 15 April 2026 (ISO news).', tr: 'Yeni baskı 15 Nisan 2026’da yayımlandı (ISO haberi).' } },
  { key: 'iso45001', name: 'ISO 45001:2018 — Occupational health and safety management systems', publisher: 'ISO', url: 'https://www.iso.org/standard/45001',
    note: { en: 'Current edition 2018, confirmed in 2024; a revision is in progress.', tr: 'Güncel baskı 2018, 2024’te teyit edildi; revizyonu sürüyor.' } },
  { key: 'iso19011', name: 'ISO 19011:2026 — Guidelines for auditing management systems', publisher: 'ISO', url: 'https://www.iso.org/standard/19011',
    note: { en: 'Fourth edition, published May 2026.', tr: 'Dördüncü baskı, Mayıs 2026’da yayımlandı.' } },
  { key: 'iso17025', name: 'ISO/IEC 17025:2017 — General requirements for the competence of testing and calibration laboratories', publisher: 'ISO/IEC', url: 'https://www.iso.org/standard/17025',
    note: { en: 'Third edition 2017, confirmed in 2023.', tr: 'Üçüncü baskı 2017, 2023’te teyit edildi.' } },
  { key: 'iso13485', name: 'ISO 13485:2016 — Medical devices — Quality management systems — Requirements for regulatory purposes', publisher: 'ISO', url: 'https://www.iso.org/standard/13485',
    note: { en: 'Third edition 2016, confirmed in 2025.', tr: 'Üçüncü baskı 2016, 2025’te teyit edildi.' } },
  { key: 'iso15378', name: 'ISO 15378:2017 — Primary packaging materials for medicinal products — Particular requirements for the application of ISO 9001:2015, with reference to good manufacturing practice (GMP)', publisher: 'ISO', url: 'https://www.iso.org/standard/70729.html',
    note: { en: 'ISO 9001 plus GMP requirements for primary pharmaceutical packaging.', tr: 'Birincil ilaç ambalajı için ISO 9001 artı GMP gereklilikleri.' } },
  { key: 'iso2859', name: 'ISO 2859-1 — Sampling procedures for inspection by attributes — Part 1', publisher: 'ISO', url: 'https://www.iso.org/standard/2859-1',
    note: { en: 'AQL-indexed sampling schemes for lot-by-lot inspection.', tr: 'Partiden partiye muayene için AQL’ye göre düzenlenmiş örnekleme planları.' } },
  { key: 'iatf', name: 'IATF 16949:2016 — Quality management system requirements for automotive production and relevant service parts organizations', publisher: 'International Automotive Task Force (IATF)', url: 'https://www.iatfglobaloversight.org/',
    note: { en: 'Current edition 2016. In July 2026 the IATF announced a second edition in development, with publication indicated for mid-2027.', tr: 'Güncel baskı 2016. IATF Temmuz 2026’da ikinci baskının hazırlandığını duyurdu; yayın için 2027 ortası öngörülüyor.' } },
  { key: 'vda63', name: 'VDA 6.3 — Process Audit (Edition 2023)', publisher: 'VDA QMC', url: 'https://webshop.vda.de/QMC/en/volume-06-part-03-edition-2023_en',
    note: { en: 'German automotive process-audit questionnaire, 2023 edition.', tr: 'Alman otomotiv proses denetimi soru kataloğu, 2023 baskısı.' } },
  { key: 'cqi23', name: 'CQI-23 Special Process: Molding System Assessment (Version 3)', publisher: 'AIAG', url: 'https://aiag.org/quality/special-process-assessments/molding',
    note: { en: 'Version 3 published June 2026: self-assessment of moulding operations for automotive suppliers.', tr: 'Sürüm 3, Haziran 2026’da yayımlandı: otomotiv tedarikçileri için kalıplama operasyonlarının öz değerlendirmesi.' } },
  { key: 'aiagApqp', name: 'AIAG APQP 3rd Edition and Control Plan 1st Edition', publisher: 'AIAG', url: 'https://aiag.org/quality/quality-core-tools/apqp',
    note: { en: 'Both released in March 2024; the control plan became a manual of its own.', tr: 'İkisi de Mart 2024’te yayımlandı; kontrol planı ayrı bir el kitabı oldu.' } },
  { key: 'aiagPubs', name: 'AIAG core tools manuals: PPAP 4th Edition, AIAG & VDA FMEA Handbook, MSA 4th Edition, CQI-20 Effective Problem Solving, CQI-8 Layered Process Audit', publisher: 'AIAG', url: 'https://aiag.org/store/quality/publications',
    note: { en: 'Editions as listed in the AIAG store: PPAP-4, AIAG & VDA FMEA Handbook 1st edition, MSA-4, CQI-20 version 2, CQI-8 version 2.', tr: 'AIAG mağazasındaki baskılar: PPAP-4, AIAG & VDA FMEA El Kitabı 1. baskı, MSA-4, CQI-20 sürüm 2, CQI-8 sürüm 2.' } },
  { key: 'aiagVdaSpc', name: 'AIAG & VDA SPC Manual (1st Edition)', publisher: 'AIAG / VDA QMC', url: 'https://webshop.vda.de/QMC/en/aiag-vda-spc-handbook_englisch',
    note: { en: 'Joint statistical process control manual published in July 2026; replaces the separate AIAG SPC manual and VDA volume.', tr: 'Temmuz 2026’da yayımlanan ortak istatistiksel proses kontrol el kitabı; ayrı AIAG SPC el kitabı ve VDA cildinin yerini alıyor.' } },
];

export const getQualitySource = (k: QualitySourceKey) => QUALITY_SOURCES.find((s) => s.key === k)!;

/* ───────────────────────────── Management-system standards ───────────────────────────── */

export type StandardFamily = 'quality' | 'automotive' | 'environment-safety' | 'sector' | 'audit-lab';

export interface QmsStandard {
  slug: string;
  /** Short code shown on cards, e.g. "ISO 9001". */
  code: string;
  family: StandardFamily;
  name: Bi<string>;
  /** One line: what it is. */
  tagline: Bi<string>;
  /** Who in the plastics industry meets it. */
  whoNeedsIt: Bi<string>;
  /** Main ideas, our own words, no clause numbers. */
  keyIdeas: Bi<string[]>;
  /** What an auditor typically asks to see in a plastics plant. */
  auditorAsks: Bi<string[]>;
  /** Certifiable by a third party? */
  certifiable: boolean;
  source: QualitySourceKey;
  relatedTopics?: string[];
  relatedTerms?: string[];
  review: ReviewState;
}

const d = 'draft' as const;

export const QMS_STANDARDS: QmsStandard[] = [
  {
    slug: 'iso-9001', code: 'ISO 9001', family: 'quality', certifiable: true, source: 'iso9001', review: d,
    name: { en: 'ISO 9001 — Quality management systems', tr: 'ISO 9001 — Kalite yönetim sistemleri' },
    tagline: {
      en: 'The base standard for a quality management system in any sector; the 2026 edition is now current.',
      tr: 'Her sektör için kalite yönetim sisteminin temel standardı; artık 2026 baskısı geçerli.',
    },
    whoNeedsIt: {
      en: 'Almost every compounder, moulder, extruder and film producer. Many customers will not open a supplier account without it, and it is the base that IATF 16949, ISO 13485 and ISO 15378 build on.',
      tr: 'Neredeyse her kompaund üreticisi, enjeksiyoncu, ekstrüzyoncu ve film üreticisi. Birçok müşteri bu belge olmadan tedarikçi kaydı açmaz; IATF 16949, ISO 13485 ve ISO 15378 de bunun üzerine kurulur.',
    },
    keyIdeas: {
      en: [
        'Process approach: the plant is a chain of linked processes (sales, design, purchasing, production, shipping) with owners, inputs, outputs and measures.',
        'Risk-based thinking: risks and opportunities are planned for before problems happen. In the 2026 edition risks and opportunities are handled as separate topics.',
        'Leadership: top management owns the quality policy and objectives; the 2026 edition puts more weight on quality culture and ethical behaviour.',
        'PDCA: plan, do, check, act at every level, from the management review down to a single machine.',
        'Documented information: keep what you need to prove control (work instructions, records, calibration, training), not paper for its own sake.',
        'Customer focus and continual improvement: complaints, returns and delivery performance are measured and acted on.',
      ],
      tr: [
        'Proses yaklaşımı: fabrika; sahibi, girdisi, çıktısı ve ölçütü olan birbirine bağlı proseslerden oluşan bir zincirdir (satış, tasarım, satın alma, üretim, sevkiyat).',
        'Risk temelli düşünce: riskler ve fırsatlar, sorun çıkmadan önce planlanır. 2026 baskısında riskler ve fırsatlar ayrı başlıklar olarak ele alınır.',
        'Liderlik: kalite politikası ve hedeflerinin sahibi üst yönetimdir; 2026 baskısı kalite kültürüne ve etik davranışa daha fazla ağırlık verir.',
        'PUKÖ (PDCA): yönetimin gözden geçirmesinden tek bir makineye kadar her seviyede planla, uygula, kontrol et, önlem al.',
        'Dokümante bilgi: kontrolü kanıtlamak için gerekeni tutun (iş talimatı, kayıt, kalibrasyon, eğitim); kâğıt için kâğıt değil.',
        'Müşteri odağı ve sürekli iyileştirme: şikâyet, iade ve teslimat performansı ölçülür ve buna göre aksiyon alınır.',
      ],
    },
    auditorAsks: {
      en: [
        'Quality policy, objectives and the latest management review with decisions and actions.',
        'How a customer complaint is handled end to end: record, containment, root cause, closure.',
        'Calibration status of gauges used at the press or the line.',
        'Training records and competence of operators and inspectors.',
        'Supplier evaluation for resin, masterbatch and packaging suppliers.',
        'Internal audit programme and how findings were closed.',
      ],
      tr: [
        'Kalite politikası, hedefler ve kararları ile aksiyonlarıyla son yönetimin gözden geçirmesi.',
        'Bir müşteri şikâyetinin baştan sona nasıl işlendiği: kayıt, ara önlem, kök neden, kapanış.',
        'Pres veya hat başında kullanılan ölçüm aletlerinin kalibrasyon durumu.',
        'Operatör ve kontrolörlerin eğitim kayıtları ve yetkinlikleri.',
        'Hammadde, masterbatch ve ambalaj tedarikçilerinin değerlendirmesi.',
        'İç denetim programı ve bulguların nasıl kapatıldığı.',
      ],
    },
    relatedTopics: ['pdca', 'internal-audit', '8d'],
    relatedTerms: ['qms', 'nonconformity', 'corrective-action', 'internal-audit'],
  },
  {
    slug: 'iatf-16949', code: 'IATF 16949', family: 'automotive', certifiable: true, source: 'iatf', review: d,
    name: { en: 'IATF 16949 — Automotive quality management', tr: 'IATF 16949 — Otomotiv kalite yönetimi' },
    tagline: {
      en: 'ISO 9001 plus automotive requirements; used together with the AIAG/VDA core tools and each OEM’s customer-specific requirements.',
      tr: 'ISO 9001 artı otomotiv gereklilikleri; AIAG/VDA temel araçları ve her OEM’in müşteriye özel gereklilikleriyle birlikte uygulanır.',
    },
    whoNeedsIt: {
      en: 'Plastics suppliers of production parts to car makers and their tier suppliers: bumpers, interior trim, under-the-hood PA parts, fuel and fluid lines, connectors. Pure material distributors are usually outside its scope.',
      tr: 'Otomobil üreticilerine ve onların kademeli tedarikçilerine seri üretim parçası veren plastik firmaları: tampon, iç trim, motor bölmesi PA parçaları, yakıt ve sıvı hatları, konnektörler. Yalnızca hammadde dağıtıcıları genellikle kapsam dışıdır.',
    },
    keyIdeas: {
      en: [
        'It is not a stand-alone standard: it is applied together with ISO 9001 and the customer-specific requirements (CSRs) of each car maker.',
        'Core tools are expected in practice: APQP, PPAP, FMEA, control plans, MSA and SPC.',
        'Product safety, special characteristics and traceability get explicit attention.',
        'Contingency plans, total productive maintenance and tooling management matter a lot for moulding plants (moulds are customer-owned assets in many cases).',
        'Problem solving must be structured (8D or similar) and must also explain why the defect was not detected.',
        'Second-party audits of your own suppliers (resin, masterbatch, inserts) are part of the job.',
      ],
      tr: [
        'Tek başına bir standart değildir: ISO 9001 ve her otomobil üreticisinin müşteriye özel gereklilikleri (CSR) ile birlikte uygulanır.',
        'Uygulamada temel araçlar beklenir: APQP, PPAP, FMEA, kontrol planı, MSA ve SPC.',
        'Ürün güvenliği, özel karakteristikler ve izlenebilirlik açıkça ele alınır.',
        'Acil durum planları, toplam verimli bakım ve kalıp yönetimi kalıplama tesisleri için çok önemlidir (kalıplar çoğu zaman müşteri mülküdür).',
        'Problem çözme yapılandırılmış olmalıdır (8D veya benzeri) ve hatanın neden yakalanmadığını da açıklamalıdır.',
        'Kendi tedarikçilerinizin (hammadde, masterbatch, insert) ikinci taraf denetimi de işin parçasıdır.',
      ],
    },
    auditorAsks: {
      en: [
        'The customer-specific requirements list for each OEM and how each one is met.',
        'PFMEA and control plan of a running part, and whether they match what happens at the press.',
        'MSA studies for the gauges listed in the control plan.',
        'Capability (Cpk/Ppk) of special characteristics.',
        'Mould maintenance records and spare-part strategy for critical moulds.',
        'A closed 8D, including the escape point and the lessons learned spread to similar parts.',
      ],
      tr: [
        'Her OEM için müşteriye özel gereklilik listesi ve her birinin nasıl karşılandığı.',
        'Çalışan bir parçanın PFMEA’sı ve kontrol planı; preste olanla örtüşüp örtüşmediği.',
        'Kontrol planında geçen ölçüm aletleri için MSA çalışmaları.',
        'Özel karakteristiklerin proses yeterliliği (Cpk/Ppk).',
        'Kritik kalıpların bakım kayıtları ve yedek parça stratejisi.',
        'Kaçış noktası ve benzer parçalara yayılan öğrenilmiş derslerle birlikte kapatılmış bir 8D.',
      ],
    },
    relatedTopics: ['apqp', 'ppap', 'fmea', 'control-plan', 'msa', 'spc'],
    relatedTerms: ['csr', 'special-characteristic', 'core-tools', 'apqp', 'ppap'],
  },
  {
    slug: 'iso-14001', code: 'ISO 14001', family: 'environment-safety', certifiable: true, source: 'iso14001', review: d,
    name: { en: 'ISO 14001 — Environmental management', tr: 'ISO 14001 — Çevre yönetimi' },
    tagline: {
      en: 'Environmental management system with the same structure as ISO 9001; the 2026 edition is current.',
      tr: 'ISO 9001 ile aynı yapıda çevre yönetim sistemi; 2026 baskısı geçerli.',
    },
    whoNeedsIt: {
      en: 'Plants that customers or permits push towards measured environmental performance: waste, regrind and scrap, energy, emissions from drying and compounding.',
      tr: 'Müşterilerin veya izinlerin ölçülebilir çevre performansı istediği tesisler: atık, kırma ve hurda, enerji, kurutma ve kompaundlamadan kaynaklı emisyonlar.',
    },
    keyIdeas: {
      en: [
        'Environmental aspects (what your activities release or consume) and their impacts are listed and ranked.',
        'Legal compliance obligations are tracked.',
        'Life-cycle view: what happens to your product and packaging after it leaves the plant.',
        'The 2026 edition puts more weight on climate change, biodiversity and resource efficiency.',
      ],
      tr: [
        'Çevre boyutları (faaliyetlerin neyi saldığı veya tükettiği) ve etkileri listelenir ve önceliklendirilir.',
        'Yasal uyum yükümlülükleri takip edilir.',
        'Yaşam döngüsü bakışı: ürününüz ve ambalajınız fabrikadan çıktıktan sonra ne oluyor?',
        '2026 baskısı iklim değişikliği, biyoçeşitlilik ve kaynak verimliliğine daha fazla ağırlık verir.',
      ],
    },
    auditorAsks: {
      en: ['Aspect/impact register including scrap, regrind and purge waste.', 'Waste records and licensed waste contractors.', 'Spill kits and how oil and masterbatch spills are handled.'],
      tr: ['Hurda, kırma ve pürj atığı dahil boyut/etki kaydı.', 'Atık kayıtları ve lisanslı atık firmaları.', 'Döküntü kitleri; yağ ve masterbatch dökülmelerinin nasıl yönetildiği.'],
    },
    relatedTerms: ['qms'],
  },
  {
    slug: 'iso-45001', code: 'ISO 45001', family: 'environment-safety', certifiable: true, source: 'iso45001', review: d,
    name: { en: 'ISO 45001 — Occupational health and safety', tr: 'ISO 45001 — İş sağlığı ve güvenliği' },
    tagline: {
      en: 'Health and safety management system, same high-level structure as ISO 9001.',
      tr: 'İş sağlığı ve güvenliği yönetim sistemi; ISO 9001 ile aynı üst yapı.',
    },
    whoNeedsIt: {
      en: 'Any plant with presses, extruders, hot runners, granulators and robots: crushing, burns, noise and dust are the typical hazards.',
      tr: 'Pres, ekstrüder, sıcak yolluk, kırıcı ve robot bulunan her tesis: ezilme, yanık, gürültü ve toz tipik tehlikelerdir.',
    },
    keyIdeas: {
      en: ['Hazard identification and risk assessment with worker participation.', 'Hierarchy of controls: eliminate, substitute, engineer, administer, protect.', 'Incident investigation uses the same root-cause tools as quality problems.'],
      tr: ['Çalışan katılımıyla tehlike tanımlama ve risk değerlendirmesi.', 'Kontrol hiyerarşisi: ortadan kaldır, ikame et, mühendislik önlemi, idari önlem, kişisel koruyucu.', 'Olay incelemesinde kalite problemlerindeki kök neden araçlarının aynısı kullanılır.'],
    },
    auditorAsks: {
      en: ['Safety-gate and interlock checks on presses.', 'Lock-out/tag-out during mould changes.', 'Near-miss reports and actions.'],
      tr: ['Preslerde güvenlik kapısı ve kilit kontrolleri.', 'Kalıp değişiminde kilitleme/etiketleme (LOTO).', 'Ramak kala bildirimleri ve aksiyonları.'],
    },
    relatedTopics: ['five-why'],
  },
  {
    slug: 'iso-13485', code: 'ISO 13485', family: 'sector', certifiable: true, source: 'iso13485', review: d,
    name: { en: 'ISO 13485 — Medical devices QMS', tr: 'ISO 13485 — Tıbbi cihaz KYS' },
    tagline: { en: 'Quality management for medical device makers and their suppliers, aimed at regulatory compliance.', tr: 'Tıbbi cihaz üreticileri ve tedarikçileri için mevzuata uyum odaklı kalite yönetimi.' },
    whoNeedsIt: {
      en: 'Moulders of syringes, catheters, housings for diagnostic devices and other medical plastics parts, often in clean rooms.',
      tr: 'Şırınga, kateter, teşhis cihazı gövdeleri ve diğer tıbbi plastik parçaları üreten, çoğu zaman temiz odada çalışan enjeksiyoncular.',
    },
    keyIdeas: {
      en: ['Process validation (installation, operational and performance qualification) for moulding and assembly.', 'Strict change control: a resin grade or masterbatch change may need customer and regulatory review.', 'Cleanliness, contamination control and full traceability by lot.'],
      tr: ['Kalıplama ve montaj için proses validasyonu (kurulum, operasyonel ve performans kalifikasyonu: IQ/OQ/PQ).', 'Sıkı değişiklik kontrolü: hammadde kalitesi veya masterbatch değişikliği müşteri ve mevzuat incelemesi gerektirebilir.', 'Temizlik, kontaminasyon kontrolü ve lot bazında tam izlenebilirlik.'],
    },
    auditorAsks: {
      en: ['IQ/OQ/PQ reports for a moulding process.', 'Clean-room monitoring records.', 'Change control records for any material or process change.'],
      tr: ['Bir kalıplama prosesinin IQ/OQ/PQ raporları.', 'Temiz oda izleme kayıtları.', 'Her malzeme veya proses değişikliğinin değişiklik kontrol kayıtları.'],
    },
    relatedTerms: ['traceability', 'change-management'],
  },
  {
    slug: 'iso-15378', code: 'ISO 15378', family: 'sector', certifiable: true, source: 'iso15378', review: d,
    name: { en: 'ISO 15378 — Primary packaging for medicines', tr: 'ISO 15378 — İlaç birincil ambalajı' },
    tagline: { en: 'ISO 9001 plus good manufacturing practice (GMP) for packaging that touches the medicine.', tr: 'İlaçla temas eden ambalaj için ISO 9001 artı iyi üretim uygulamaları (GMP).' },
    whoNeedsIt: {
      en: 'Producers of blister film, bottles, closures, droppers and other plastics packaging that is in direct contact with medicinal products.',
      tr: 'Blister filmi, şişe, kapak, damlalık gibi ilaçla doğrudan temas eden plastik ambalajları üretenler.',
    },
    keyIdeas: {
      en: ['GMP hygiene and line clearance between jobs to avoid mix-ups.', 'Validation of processes and cleaning.', 'Risk management focused on patient safety.'],
      tr: ['İşler arasında karışıklığı önlemek için GMP hijyeni ve hat temizliği (line clearance).', 'Proses ve temizlik validasyonu.', 'Hasta güvenliğine odaklı risk yönetimi.'],
    },
    auditorAsks: {
      en: ['Line clearance checklists.', 'Pest control and hygiene zoning.', 'Batch records with full material traceability.'],
      tr: ['Hat temizliği kontrol listeleri.', 'Haşere kontrolü ve hijyen bölgeleri.', 'Tam malzeme izlenebilirliğiyle parti kayıtları.'],
    },
    relatedTerms: ['traceability'],
  },
  {
    slug: 'iso-iec-17025', code: 'ISO/IEC 17025', family: 'audit-lab', certifiable: false, source: 'iso17025', review: d,
    name: { en: 'ISO/IEC 17025 — Testing and calibration laboratories', tr: 'ISO/IEC 17025 — Deney ve kalibrasyon laboratuvarları' },
    tagline: { en: 'Competence of a laboratory; it leads to accreditation, not certification.', tr: 'Laboratuvarın yetkinliği; belgelendirme değil akreditasyon ile sonuçlanır.' },
    whoNeedsIt: {
      en: 'Polymer test labs (MFI, tensile, impact, HDT, ash content) and calibration labs. Automotive customers often require external test labs to be accredited for the tests they perform.',
      tr: 'Polimer test laboratuvarları (MFI, çekme, darbe, HDT, kül içeriği) ve kalibrasyon laboratuvarları. Otomotiv müşterileri dış laboratuvarların yaptıkları testler için akredite olmasını sıklıkla ister.',
    },
    keyIdeas: {
      en: ['Validated methods and stated measurement uncertainty.', 'Traceable calibration of instruments.', 'Impartiality and technical records that let a test be repeated.'],
      tr: ['Valide edilmiş yöntemler ve belirtilmiş ölçüm belirsizliği.', 'Cihazların izlenebilir kalibrasyonu.', 'Tarafsızlık ve testin tekrarlanmasını sağlayan teknik kayıtlar.'],
    },
    auditorAsks: {
      en: ['Measurement uncertainty budget for a test.', 'Proficiency testing (inter-laboratory comparison) results.', 'Specimen conditioning records.'],
      tr: ['Bir test için ölçüm belirsizliği bütçesi.', 'Yeterlilik testi (laboratuvarlar arası karşılaştırma) sonuçları.', 'Numune kondisyonlama kayıtları.'],
    },
    relatedTopics: ['msa'],
    relatedTerms: ['calibration'],
  },
  {
    slug: 'iso-19011', code: 'ISO 19011', family: 'audit-lab', certifiable: false, source: 'iso19011', review: d,
    name: { en: 'ISO 19011 — Auditing management systems', tr: 'ISO 19011 — Yönetim sistemleri denetimi' },
    tagline: { en: 'Guidance on how to plan and run audits; the 2026 edition is current.', tr: 'Denetimlerin nasıl planlanıp yürütüleceğine dair kılavuz; 2026 baskısı geçerli.' },
    whoNeedsIt: { en: 'Internal auditors and supplier auditors (SQAs) who audit resin, masterbatch and component suppliers.', tr: 'İç denetçiler ve hammadde, masterbatch, bileşen tedarikçilerini denetleyen tedarikçi kalite mühendisleri (SQA).' },
    keyIdeas: {
      en: ['Audit programme based on risk.', 'Evidence-based findings: what you saw, where, against which requirement.', 'Auditor competence and independence.'],
      tr: ['Riske dayalı denetim programı.', 'Kanıta dayalı bulgular: ne gördünüz, nerede, hangi gerekliliğe karşı.', 'Denetçi yetkinliği ve bağımsızlığı.'],
    },
    auditorAsks: { en: ['Not certifiable; it shapes how your own audit programme looks.'], tr: ['Belgelendirilmez; kendi denetim programınızın nasıl görüneceğini şekillendirir.'] },
    relatedTopics: ['internal-audit'],
    relatedTerms: ['internal-audit', 'nonconformity'],
  },
  {
    slug: 'vda-6-3', code: 'VDA 6.3', family: 'automotive', certifiable: false, source: 'vda63', review: d,
    name: { en: 'VDA 6.3 — Process audit', tr: 'VDA 6.3 — Proses denetimi' },
    tagline: { en: 'German automotive questionnaire for auditing a product’s process from potential analysis to series production.', tr: 'Bir ürünün prosesini potansiyel analizden seri üretime kadar denetlemek için Alman otomotiv soru kataloğu.' },
    whoNeedsIt: { en: 'Suppliers to German car makers and their tiers; customers use it for potential analyses and process audits on site.', tr: 'Alman otomobil üreticilerine ve kademelerine tedarik yapanlar; müşteriler sahada potansiyel analizi ve proses denetimi için kullanır.' },
    keyIdeas: {
      en: ['Questions are scored and give a percentage and a grade; some questions can downgrade the result on their own.', 'It looks at the real process on the shop floor, not only at documents.', 'Commonly used together with VDA 2 (production process and product approval, PPA).'],
      tr: ['Sorular puanlanır, sonuç bir yüzde ve bir not verir; bazı sorular tek başına sonucu düşürebilir.', 'Yalnızca dokümanlara değil, sahadaki gerçek prosese bakar.', 'Genellikle VDA 2 (üretim prosesi ve ürün onayı, PPA) ile birlikte kullanılır.'],
    },
    auditorAsks: { en: ['Material flow, labelling and FIFO at the press.', 'Handling of non-conforming and suspect parts.', 'Process parameters vs. the released setting sheet.'], tr: ['Pres başında malzeme akışı, etiketleme ve FIFO.', 'Uygunsuz ve şüpheli parçaların yönetimi.', 'Proses parametrelerinin onaylı ayar föyü ile karşılaştırılması.'] },
    relatedTopics: ['internal-audit', 'ppap'],
    relatedTerms: ['process-audit'],
  },
  {
    slug: 'cqi-23', code: 'CQI-23', family: 'automotive', certifiable: false, source: 'cqi23', review: d,
    name: { en: 'CQI-23 — Molding system assessment', tr: 'CQI-23 — Kalıplama sistemi değerlendirmesi' },
    tagline: { en: 'AIAG special-process assessment written for plastics moulding operations.', tr: 'Plastik kalıplama operasyonları için yazılmış AIAG özel proses değerlendirmesi.' },
    whoNeedsIt: { en: 'Automotive plastics moulders whose customers ask for a yearly CQI-23 self-assessment (check each OEM’s CSRs).', tr: 'Müşterisi yıllık CQI-23 öz değerlendirmesi isteyen otomotiv plastik kalıpçıları (her OEM’in CSR’ını kontrol edin).' },
    keyIdeas: {
      en: ['Management responsibility, floor and material handling, and equipment are assessed in turn.', 'Process tables ask for evidence that drying, moulding parameters and tool maintenance are controlled.', 'It complements IATF 16949 and customer-specific requirements; version 3 appeared in June 2026.'],
      tr: ['Yönetim sorumluluğu, saha ve malzeme yönetimi ve ekipman sırayla değerlendirilir.', 'Proses tabloları kurutma, kalıplama parametreleri ve kalıp bakımının kontrol altında olduğuna dair kanıt ister.', 'IATF 16949 ve müşteriye özel gereklilikleri tamamlar; sürüm 3 Haziran 2026’da yayımlandı.'],
    },
    auditorAsks: { en: ['Dryer verification records (dew point, time, temperature).', 'Regrind policy and how the ratio is controlled.', 'Process parameter monitoring and alarms.'], tr: ['Kurutucu doğrulama kayıtları (çiğ noktası, süre, sıcaklık).', 'Kırma politikası ve oranın nasıl kontrol edildiği.', 'Proses parametresi izleme ve alarmlar.'] },
    relatedTopics: ['control-plan', 'spc'],
    relatedTerms: ['regrind', 'drying'],
  },
];

export const getQmsStandard = (slug: string) => QMS_STANDARDS.find((s) => s.slug === slug);

/* ───────────────────────────── Abbreviations ───────────────────────────── */

export interface QualityAbbreviation {
  abbr: string;
  /** What the letters stand for (English original). */
  expansion: string;
  /** Meaning in plain words. */
  meaning: Bi<string>;
  /** Glossary term or quality page to open. */
  term?: string;
  page?: string;
}

const ab = (abbr: string, expansion: string, en: string, tr: string, link: { term?: string; page?: string } = {}): QualityAbbreviation => ({ abbr, expansion, meaning: { en, tr }, ...link });

/** Abbreviations an SQA meets every day, alphabetical. */
export const QUALITY_ABBREVIATIONS: QualityAbbreviation[] = [
  ab('8D', 'Eight Disciplines', 'Structured problem-solving report for complaints', 'Şikâyetler için yapılandırılmış problem çözme raporu', { term: '8d', page: '8d' }),
  ab('5W2H', 'What, Where, When, Who, Why, How, How many', 'Questions for a complete problem description', 'Eksiksiz problem tanımı için sorular (5N2K)', { term: 'five-w-two-h', page: 'is-is-not' }),
  ab('AIAG', 'Automotive Industry Action Group', 'North American body that publishes the core tools manuals', 'Temel araç el kitaplarını yayımlayan Kuzey Amerika kuruluşu'),
  ab('AP', 'Action Priority', 'High / medium / low priority in the AIAG & VDA FMEA', 'AIAG & VDA FMEA’da yüksek / orta / düşük öncelik', { term: 'action-priority', page: 'fmea' }),
  ab('APQP', 'Advanced Product Quality Planning', 'Project plan from quotation to series launch', 'Tekliften seri üretime proje planı', { term: 'apqp', page: 'apqp' }),
  ab('AQL', 'Acceptable Quality Limit', 'Quality level that indexes sampling plans', 'Örnekleme planlarını düzenleyen kalite seviyesi', { term: 'aql', page: 'sampling' }),
  ab('COPQ', 'Cost of Poor Quality', 'Money lost to scrap, rework, sorting and claims', 'Hurda, yeniden işleme, ayıklama ve taleplere giden para', { term: 'cost-of-poor-quality' }),
  ab('CP', 'Control Plan', 'What is checked, how, how often, and the reaction', 'Neyin, nasıl, ne sıklıkla kontrol edildiği ve reaksiyon', { term: 'control-plan', page: 'control-plan' }),
  ab('Cp / Cpk', 'Process capability indices', 'Short-term capability; Cpk includes centring', 'Kısa dönem yeterlilik; Cpk ortalamayı da hesaba katar', { term: 'process-capability', page: 'capability' }),
  ab('CS1 / CS2', 'Controlled Shipping level 1 / 2', 'Extra inspection before shipping, by supplier or third party', 'Sevkiyat öncesi tedarikçi veya üçüncü tarafça ek kontrol', { term: 'controlled-shipping' }),
  ab('CSR', 'Customer-Specific Requirements', 'Each customer’s extra rules on top of the standard', 'Her müşterinin standart üstündeki ek kuralları', { term: 'csr' }),
  ab('DFMEA / PFMEA', 'Design / Process FMEA', 'Risk analysis of the design / of the process', 'Tasarımın / prosesin risk analizi', { term: 'fmea', page: 'fmea' }),
  ab('FMEA', 'Failure Mode and Effects Analysis', 'Team risk analysis before problems happen', 'Problemler olmadan önce ekip risk analizi', { term: 'fmea', page: 'fmea' }),
  ab('GRR', 'Gauge Repeatability & Reproducibility', 'How much variation the measuring system adds', 'Ölçüm sisteminin eklediği varyasyon', { term: 'gauge-rr', page: 'msa' }),
  ab('IATF', 'International Automotive Task Force', 'Car-maker group that owns IATF 16949', 'IATF 16949’un sahibi otomobil üreticileri grubu', { page: 'iatf-16949' }),
  ab('KYS / QMS', 'Quality Management System', 'How a company organises quality', 'Şirketin kaliteyi nasıl organize ettiği', { term: 'qms', page: 'iso-9001' }),
  ab('LPA', 'Layered Process Audit', 'Short shop-floor audits by several management levels', 'Farklı yönetim seviyelerinin kısa saha denetimleri', { term: 'layered-process-audit', page: 'internal-audit' }),
  ab('MSA', 'Measurement System Analysis', 'Proving gauges and methods before trusting data', 'Veriye güvenmeden önce alet ve yöntemi kanıtlamak', { term: 'msa', page: 'msa' }),
  ab('ndc', 'Number of Distinct Categories', 'How many part groups a gauge can tell apart', 'Aletin ayırt edebildiği parça grubu sayısı', { term: 'ndc', page: 'msa' }),
  ab('OCAP', 'Out-of-Control Action Plan', 'What to do when the control chart signals', 'Kontrol kartı sinyal verince yapılacaklar', { term: 'ocap', page: 'spc' }),
  ab('OEM', 'Original Equipment Manufacturer', 'The car or appliance maker at the top of the chain', 'Zincirin en üstündeki otomobil veya cihaz üreticisi'),
  ab('PDCA / PUKÖ', 'Plan, Do, Check, Act', 'The improvement loop', 'İyileştirme döngüsü', { term: 'pdca', page: 'pdca' }),
  ab('Pp / Ppk', 'Process performance indices', 'Capability with overall variation, for initial studies', 'Toplam varyasyonla yeterlilik, ilk çalışmalar için', { term: 'process-performance', page: 'capability' }),
  ab('PPA', 'Production Process and Product Approval (VDA 2)', 'German counterpart of PPAP', 'PPAP’ın Alman karşılığı', { page: 'ppap' }),
  ab('PPAP', 'Production Part Approval Process', 'Evidence package for customer part approval', 'Müşteri parça onayı için kanıt paketi', { term: 'ppap', page: 'ppap' }),
  ab('PPM', 'Parts Per Million', 'Defective parts per million delivered', 'Teslim edilen milyon parçada hatalı', { term: 'ppm' }),
  ab('PSW', 'Part Submission Warrant', 'Signed one-page PPAP summary', 'İmzalı tek sayfalık PPAP özeti', { term: 'psw', page: 'ppap' }),
  ab('SPC', 'Statistical Process Control', 'Watching the process with control charts', 'Prosesi kontrol kartlarıyla izlemek', { term: 'spc', page: 'spc' }),
  ab('SQA / SQE', 'Supplier Quality Assurance / Engineer', 'Approves, audits and develops suppliers', 'Tedarikçileri onaylar, denetler ve geliştirir', { term: 'sqa' }),
  ab('UCL / LCL', 'Upper / Lower Control Limit', 'Process limits on a control chart', 'Kontrol kartındaki proses sınırları', { term: 'control-limits', page: 'spc' }),
  ab('USL / LSL', 'Upper / Lower Specification Limit', 'Tolerance limits from the drawing', 'Teknik resimdeki tolerans sınırları', { term: 'specification-limits', page: 'capability' }),
  ab('VDA', 'Verband der Automobilindustrie', 'German automotive association; publishes VDA volumes', 'Alman otomotiv birliği; VDA ciltlerini yayımlar', { page: 'vda-6-3' }),
];
