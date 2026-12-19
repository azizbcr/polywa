/**
 * Everything the personal site says, in Turkish and English. One source for the desktop, the phone home
 * screen and the classic (indexable) CV view, so the three can never drift apart.
 *
 * Rules (from aziz's brief, 2026-12-19): nothing invented. Facts come from the brief and from the CV
 * page that was already approved (public/azizbicer.html before this rewrite). Unknown numbers and screenshots
 * are written as [DOLDURULACAK]. Demo data is labelled "temsili" / "representative".
 */
export type Lang = 'tr' | 'en';
export const TODO = '[DOLDURULACAK]';

export const CONTACT = {
  email: 'azizbicer1@gmail.com',
  phone: '+90 543 545 65 11',
  tel: '+905435456511',
  linkedin: 'https://www.linkedin.com/in/azizbicer',
  medium: 'https://medium.com/@azizbicer1',
  polywa: 'https://polywa.vercel.app',
  pdf: { tr: '/cv/Aziz_Bicer_CV_Kalite_Muhendisi.pdf', en: '/cv/Aziz_Bicer_CV_Quality_Engineer_EN.pdf' },
  pages: { tr: ['/cv/cv-tr-1.jpg', '/cv/cv-tr-2.jpg'], en: ['/cv/cv-en-1.jpg', '/cv/cv-en-2.jpg'] },
} as const;

export type AppId = 'me' | 'finder' | 'terminal' | 'dsc' | 'notes' | 'preview' | 'polywa' | 'mail' | 'learn' | 'trash' | 'about';

/** Placeholders ([DOLDURULACAK]) stay in the data for aziz to fill in, but are never shown to visitors. */
export const shown = (s: string) => !s.includes(TODO);

export interface Project {
  id: string;
  group: 'plant' | 'rnd' | 'side';
  name: string;
  tag: string;
  when: string;
  problem: string;
  did: string[];
  changed: string[];
  /** Real images that exist in public/. Empty = screenshot still to come. */
  shots: { src: string; alt: string }[];
  /** Opens another app (a live demo) from the project folder. */
  demo?: AppId;
  link?: string;
}

export interface Article { title: string; date: string; url: string; lead: string; heads: string[] }
export interface Note { title: string; body: string[]; sources: { label: string; url: string }[] }
export interface Job { role: string; org: string; when: string; where: string; li: string[] }
export interface Learning { name: string; kind: string; steps: { label: string; done: boolean }[]; next: string }
export interface Lesson { file: string; rule: string; why: string }

export interface Copy {
  lang: Lang;
  name: string;
  role: string;
  /** The one sentence every part of the site has to prove. */
  thesis: string;
  now: string;
  location: string;
  label: { no: string; material: string; grade: string; status: string; note: string; tryDsc: string; cv: string; classic: string };
  apps: Record<AppId, string>;
  menu: { file: string; window: string; help: string; about: string; classic: string; calm: string; calmOff: string; restart: string; closeAll: string; noWindows: string; helpText: string; skip: string; booting: string };
  win: { close: string; min: string; max: string };
  finder: { groups: Record<Project['group'], string>; problem: string; did: string; changed: string; shots: string; noShot: string; openDemo: string; visit: string; back: string; items: string };
  projects: Project[];
  ash: { title: string; crucible: string; sample: string; after: string; ash: string; minutes: string; ok: string; warn: string; late: string; note: string };
  jobs: Job[];
  education: Job[];
  skills: [string, string[]][];
  languages: [string, string][];
  articles: Article[];
  notes: Note[];
  notesUi: { medium: string; tech: string; read: string; contents: string; published: string };
  learning: Learning[];
  learnUi: { process: string; kind: string; state: string; running: string; next: string; milestones: string; note: string };
  mail: { to: string; subject: string; body: string; name: string; send: string; sendNote: string; copy: string; copied: string; elsewhere: string; open: string };
  preview: { download: string; open: string; page: string; dl: { title: string; intro: string; name: string; company: string; kvkk: string; go: string; cancel: string; busy: string } };
  polywaApp: { lead: string; points: string[]; stack: string; visit: string; shots: string };
  trash: { folder: string; intro: string; empty: string };
  lessons: Lesson[];
  about: { title: string; rows: [string, string][]; foot: string };
  term: { welcome: string; help: [string, string][]; notFound: string; opening: string; sudo: string; langSet: string; hint: string };
  dsc: {
    title: string; sample: string; samples: string[]; hint: string; peak: string; onset: string; area: string; xc: string; dh0: string;
    filler: string; fillerHint: string; comp: string; compHint: string; reset: string; csv: string; rep: string; xAxis: string; yAxis: string;
    formula: string; source: string; pick: string; drag: string;
  };
  classic: { desktop: string; download: string; proof: string; experience: string; education: string; skills: string; writing: string; learning: string; contact: string; languages: string; skip: string };
  phone: { swipe: string; close: string };
  /** The macOS-style shell: lock screen, menus, Spotlight, Control Center, widgets, notification, About Me app. */
  os: {
    lockHint: string; lockGo: string; desktop: string;
    view: string; go: string; dark: string; wall: string; walls: [string, string, string]; lock: string; spotlight: string; control: string;
    spot: { placeholder: string; apps: string; projects: string; articles: string; jobs: string; empty: string; hint: string };
    cc: { dark: string; motion: string; lang: string; wall: string; on: string; off: string };
    widget: { city: string; latest: string; open: string; cv: string; classic: string; learning: string };
    notif: { from: string; now: string; body: string; open: string; close: string };
    ctx: { wall: string; arrange: string };
    me: { overview: string; experience: string; education: string; skills: string; contact: string; now: string; where: string; school: string; langs: string; schoolVal: string; cv: string; mail: string; open: string };
  };
}

const tr: Copy = {
  lang: 'tr',
  name: 'Aziz Ahmet Biçer',
  role: 'Polimer Malzeme Mühendisi',
  thesis: 'Laboratuvarda ölçüm yapan, sahada hat yöneten ve ihtiyaç duyduğu aracı kendi yazan bir malzeme mühendisiyim.',
  now: 'Kalite Mühendisi · Burpol · dört ekstrüzyon hattı',
  location: 'Bursa, Türkiye',
  label: {
    no: 'Numune no', material: 'Malzeme', grade: 'Sınıf', status: 'Durum', note: 'Not',
    tryDsc: 'DSC analizini dene', cv: 'Özgeçmiş (PDF)', classic: 'Klasik görünüm',
  },
  apps: { me: 'Hakkımda', finder: 'Projeler', terminal: 'Terminal', dsc: 'DSC Analyzer', notes: 'Notlar', preview: 'Özgeçmiş.pdf', polywa: 'Polywa', mail: 'Posta', learn: 'Öğreniyorum', trash: 'Çöp', about: 'Bu masaüstü hakkında' },
  menu: {
    file: 'Dosya', window: 'Pencere', help: 'Yardım', about: 'Bu masaüstü hakkında', classic: 'Klasik görünüm', calm: 'Hareketi durdur', calmOff: 'Hareketi aç',
    restart: 'Yeniden başlat', closeAll: 'Tüm pencereleri kapat', noWindows: 'Açık pencere yok',
    helpText: 'Simgeye çift tıkla ya da Dock’tan bir uygulama aç. Pencereleri başlıktan sürükle, köşeden boyutlandır. Esc odaktaki pencereyi kapatır. Acelen varsa sağ üstte “Klasik görünüm” var.',
    skip: 'Atla', booting: 'Kristalleniyor',
  },
  win: { close: 'Kapat', min: 'Küçült', max: 'Büyüt' },
  finder: {
    groups: { plant: 'Fabrika araçları', rnd: 'Ar-Ge', side: 'Yan proje' },
    problem: 'Problem ne idi', did: 'Ne yaptım', changed: 'Ne değişti', shots: 'Ekran görüntüleri',
    noShot: `Ekran görüntüsü ${TODO}: şirket verisi içermeyen bir görüntü eklenecek.`,
    openDemo: 'Web demosunu aç', visit: 'Siteye git', back: 'Projeler', items: 'öğe',
  },
  projects: [
    {
      id: 'dsc', group: 'plant', name: 'DSC Analyzer', tag: 'Fabrika içi uygulama · Burpol', when: '2025 –',
      problem: 'Gelen hammaddenin bileşimini üretim onayından önce DSC ile doğruluyorum. Ölçümden sonuca giden pik, entalpi ve kristallik hesabı her numunede yeniden yapılıyordu.',
      did: ['DSC-60 Plus çıktısındaki pik sıcaklığı ve entalpiden bileşimi hesaplayan bir uygulama yazdım.', 'Kristallik hesabı ve kalibrasyon ekranı ekledim; sıcaklık aralığı → malzeme eşleşmeleri ayarlardan değişiyor.', 'Analiz geçmişi tutuluyor, sonuç Excel ve PDF olarak çıkıyor.'],
      changed: ['Sonuç doğrudan bileşim olarak okunuyor, ör. %98 PP · %2 PE.', `Numune başına kazanılan süre: ${TODO}`],
      shots: [], demo: 'dsc',
    },
    {
      id: 'ash', group: 'plant', name: 'Kül / Dolgu Takip', tag: 'Fabrika içi uygulama · Burpol', when: '2025 –',
      problem: 'Kalite laboratuvarındaki kül ve dolgu oranı ölçümleri defterde tutuluyordu.',
      did: ['Çevrimdışı çalışan, tek dosyalık bir uygulama yazdım.', 'Kül % = (yakma sonrası − boş kroze) / numune × 100 hesabı kendiliğinden yapılıyor.', 'Vardiyalar satır rengiyle ayrılıyor; fırın süresi 35–40 dk arası sarı, 40 dk üstü kırmızı uyarı veriyor.', 'Makine filtresiyle (M1, M2 …) geçmiş ölçümler süzülüyor.'],
      changed: ['Ölçümler defterden bilgisayara taşındı ve geriye dönük aranabiliyor.', `Etkisi (hata, süre): ${TODO}`],
      shots: [],
    },
    {
      id: 'pallet', group: 'plant', name: 'Palet ve Lot Takip', tag: 'Fabrika içi uygulama · Burpol', when: '2025 –',
      problem: 'PP sevkiyatlarında son giden palet numarası Not Defteri’nde elle tutuluyordu.',
      did: ['Ortak klasörden çalışan küçük bir takip uygulaması yazdım.', 'Tarih bazlı lot kuralı: yeni lotta sayaç 1’den başlıyor.'],
      changed: ['Fabrikadaki bütün bilgisayarlar aynı listeyi görüyor.', `Etkisi: ${TODO}`],
      shots: [],
    },
    {
      id: 'blend', group: 'plant', name: 'Karışım İş Emri Otomasyonu', tag: 'Excel otomasyonu · Burpol', when: '2025 –',
      problem: 'Karışım iş emri formu üretim Excel’inden elle kopyala-yapıştırla dolduruluyordu.',
      did: ['Seçilip kopyalanan satırlardan formu dolduran bir otomasyon kurdum.', 'Müşteri, lot ve palet numaraları kendiliğinden yazılıyor; kg yapıştırılan palet sayısından hesaplanıyor.', 'Form siyah-beyaz yazdırmaya göre düzenlendi.'],
      changed: ['Elle kopyala-yapıştır adımı kalktı.', `Form başına kazanılan süre: ${TODO}`],
      shots: [],
    },
    {
      id: 'tubitak', group: 'rnd', name: 'TÜBİTAK 2209-B', tag: 'Ar-Ge projesi · proje yürütücüsü', when: '2023 – 2025',
      problem: 'Keten tohumu yağının PC/ABS sistemlerin özelliklerine etkisi. Amaç, PC/ABS parçaların işlenebilirliğini ve enerji verimliliğini artırmaktı.',
      did: ['Projeyi yürütücü olarak planladım ve deneyleri tasarladım.', 'SEM ile yüzey morfolojisi, DSC ve TGA ile termal davranış, FTIR ile kimyasal yapı, çekme ve darbe testleriyle mekanik performans inceledim.', 'Demo Plastik’teki staj döneminde başladı, bitirme projesi olarak sürdü.'],
      changed: [`Bulgular: ${TODO}`],
      shots: [],
    },
    {
      id: 'plasma', group: 'rnd', name: 'Plazma yüzey işlemi', tag: 'Uzun dönem Ar-Ge stajı · Demo Plastik', when: 'Ağu 2023 – Oca 2024',
      problem: 'Kaplamaların parça yüzeyine yapışmasının artırılması gerekiyordu.',
      did: ['Plazma yüzey işlemi deneyleri tasarlayıp uyguladım.', 'Kaplamaların yüzey enerjisini laboratuvarda ölçtüm ve sonuçları süreç iyileştirmesinde kullandım.', 'Gelen malzemelerde MFI, yanmazlık, kül ve yoğunluk testleri yaptım; patent ve literatür taraması yaptım.'],
      changed: [`Yapışmadaki değişim: ${TODO}`],
      shots: [],
    },
    {
      id: 'polywa', group: 'side', name: 'Polywa', tag: 'Web + mobil uygulama · geliştiriliyor', when: '2025 –',
      problem: 'Polimerlerle çalışan mühendislerin Tg, Tm, kalıp sıcaklığı gibi verilere ve test yöntemlerinin ayrıntılarına hızlı ve kaynaklı ulaşacağı Türkçe bir yer yoktu.',
      did: ['Next.js (web), Flutter (mobil) ve Supabase ile iki dilli bir polimer mühendisliği platformu geliştiriyorum.', 'Malzeme kütüphanesi, karşılaştırma, Malzeme Önerici, ISO/ASTM test yöntemleri, üretim hataları animasyonları ve hesaplayıcılar.', 'Kural: özellik değerleri yalnızca doğrulanmış kaynaklardan.'],
      changed: ['Web sürümü yayında; mobil uygulama geliştiriliyor.', `Kullanıcı sayısı: ${TODO}`],
      shots: [
        { src: '/app/home.webp', alt: 'Polywa mobil ana ekranı' },
        { src: '/app/test-mfi.webp', alt: 'Polywa’da MFI test yöntemi sayfası' },
        { src: '/app/calc-filler.webp', alt: 'Polywa dolgu hesaplayıcısı' },
      ],
      demo: 'polywa', link: CONTACT.polywa,
    },
  ],
  ash: {
    title: 'Mini demo: kül hesabı (temsili veri)', crucible: 'Boş kroze (g)', sample: 'Numune (g)', after: 'Yakma sonrası (g)', ash: 'Kül', minutes: 'Fırında geçen süre (dk)',
    ok: 'süre normal', warn: '35–40 dk: kontrol et', late: '40 dk üstü: fırından al', note: 'Gerçek uygulama vardiya, makine ve geçmiş kayıt da tutuyor.',
  },
  jobs: [
    {
      role: 'Kalite Mühendisi', org: 'Burpol Polimer Plastik San. Tic. A.Ş.', when: 'Ekim 2025 – devam ediyor', where: 'Bursa',
      li: [
        'Dört ekstrüzyon hattında üretilen malzemenin kalitesinden ve proses kararlılığından sorumluyum.',
        'MFI (ISO 1133), yoğunluk (ISO 1183), kül (ISO 3451), Shore D (ISO 868), Izod (ISO 180), çekme (ISO 527) ve üç nokta eğme (ISO 178) testleri; renk spektrofotometresi.',
        'Test numunelerini standartlara uygun olarak enjeksiyonla basıp hazırlıyorum.',
        'Sonuçlara göre katkı ilavesine ya da çıkarılmasına karar veriyor, gerektiğinde reçeteyi müşteri şartına göre düzeltiyorum.',
        'Gelen PP’de PE, PA gibi yabancı polimer ve metal kontaminasyonu kontrolü; üretim onayından önce bileşimi DSC ile doğrulama.',
        'Laboratuvar ve sevkiyat için fabrika içi uygulamalar yazıyorum.',
      ],
    },
    {
      role: 'Uzun Dönem Ar-Ge Stajyeri', org: 'Demo Plastik Ürünleri San. Tic. A.Ş.', when: 'Ağustos 2023 – Ocak 2024', where: 'Bursa',
      li: [
        'TÜBİTAK 2209-B projesinin yürütücüsü: PC/ABS sistemlerinde keten tohumu yağının etkisi.',
        'Enjeksiyon ve ekstrüzyon süreçlerini inceleyip iyileştirme fırsatları belirledim.',
        'Plazma yüzey işlemi deneyleri ve yüzey enerjisi ölçümleri.',
        'Gelen malzemede MFI, yanmazlık, kül ve yoğunluk testleri; patent ve literatür taraması.',
      ],
    },
  ],
  education: [
    { role: 'Polimer Malzeme Mühendisliği, lisans', org: 'Bursa Teknik Üniversitesi', when: 'Eylül 2020 – Şubat 2025', where: 'Bursa', li: ['Bölümün %30’u İngilizce.', 'Bitirme projesi: TÜBİTAK 2209-B çalışmasının devamı.', 'Kalıp tasarımı dersleri ve projeleri (SolidWorks, akademik düzeyde).'] },
    { role: 'İngilizce Hazırlık', org: 'Bursa Teknik Üniversitesi', when: 'Eylül 2019 – Haziran 2020', where: 'Bursa', li: ['98/100 ile tamamladım.'] },
  ],
  skills: [
    ['Malzemeler', ['Geri dönüşüm PP', 'ABS compound', 'PA compound', 'PC/ABS', 'Cam elyaf takviyeli sistemler', 'Mineral (talk) dolgulu sistemler']],
    ['Test ve analiz', ['MFI', 'DSC', 'FTIR', 'TGA', 'SEM', 'Çekme', 'Üç nokta eğme', 'Izod darbe', 'Shore D', 'Yoğunluk', 'Kül / dolgu', 'Renk spektrofotometresi']],
    ['Proses', ['Ekstrüzyon', 'Enjeksiyon (test numunesi)', 'Hammadde kalifikasyonu', 'Plazma yüzey işlemi']],
    ['Yazılım', ['Fabrika içi uygulamalar', 'Excel otomasyonu', 'Next.js', 'Flutter', 'Supabase', 'SolidWorks (akademik)']],
    ['İlgi alanları', ['Ar-Ge', 'Malzeme geliştirme', 'Kompozitler', 'İleri malzemeler', 'Otomotiv', 'Savunma sanayii']],
  ],
  languages: [['Türkçe', 'Ana dil'], ['İngilizce', 'Hazırlık 98/100 · hedef C1 / IELTS']],
  articles: [
    { title: 'Türkiye’de Kompozit Malzemelerin Savunma Sanayindeki Rolü', date: '9 Ağustos 2025', url: 'https://medium.com/@azizbicer1/t%C3%BCrkiyede-kompozit-malzemelerin-savunma-sanayindeki-rol%C3%BC-0c67cde9afb2', lead: 'Türkiye’nin savunma sanayii son yıllarda büyük bir dönüşüm geçiriyor. Bu dönüşümün merkezinde, kompozit malzemeler gibi ileri malzeme teknolojileri yer alıyor.', heads: ['Kompozit Malzeme Nedir? Temel Tanım ve Türleri', 'Savunma Sanayiinde Kompozit Malzemelerin Avantajları', 'Türkiye’de Kompozit Malzemelerin Kullanıldığı Önemli Projeler', 'Yerli Üretim Kapasitesi, Teknoloji Transferi ve Ar-Ge Faaliyetleri'] },
    { title: 'Polimerlerin Gizemli Dünyasını Aydınlatmak: Karakterizasyon Tekniklerine Samimi Bir Bakış', date: '25 Temmuz 2025', url: 'https://medium.com/@azizbicer1/polimerlerin-gizemli-d%C3%BCnyas%C4%B1n%C4%B1-ayd%C4%B1nlatmak-karakterizasyon-tekniklerine-samimi-bir-bak%C4%B1%C5%9F-ec3a2f2bf580', lead: 'Hayatımızın her yerinde polimerler var, değil mi? Kullandığımız plastik su şişelerinden, giydiğimiz kıyafetlere, hatta tıbbi cihazlara kadar her yerdeler.', heads: ['Polimerlerin Kalbini Dinlemek: Termal Analiz Yöntemleri', 'Kimyasal Parmak İzleri: Spektroskopik Yöntemler', 'Boyutları Anlamak: Kromatografik Yöntemler', 'Yüzeyleri Keşfetmek: Mikroskobik Yöntemler', 'Güç ve Esneklik: Mekanik Testler'] },
    { title: 'Kompozitler ve Otomotiv Sektörü', date: '18 Temmuz 2025', url: 'https://medium.com/@azizbicer1/kompozitler-ve-otomotiv-sekt%C3%B6r%C3%BC-b98ebca1ae38', lead: 'Otomotiv dünyası, günümüzde büyük bir dönüşümün eşiğinde durur.', heads: ['Kompozit Malzemeler Nedir? Temel Bilgiler', 'Neden Otomotiv? Kompozitlerin Avantajları ve Getirileri', 'Otomotivde Kullanılan Başlıca Kompozit Türleri ve Uygulamaları', 'Kompozitlerin Zorlukları ve Çözüm Arayışları'] },
    { title: 'Polimer Geri Dönüşümü ve Sürdürülebilirlik', date: '11 Temmuz 2025', url: 'https://medium.com/@azizbicer1/polimer-geri-d%C3%B6n%C3%BC%C5%9F%C3%BCm%C3%BC-ve-s%C3%BCrd%C3%BCr%C3%BClebilirlik-f8ce1e37534d', lead: 'Günlük yaşantımızın adeta görünmez kahramanları olan polimerler, aslında plastikler, kauçuklar ve fiberler…', heads: ['Geri Dönüşüm Yöntemleri: Çeşitlilik ve Potansiyel', 'Geleceğin Teknolojileri: İnovasyonla Gelen Umut', 'Döngüsel Ekonomi ve Yaşam Döngüsü Değerlendirmesi (LCA)', 'Rakamlarla Geri Dönüşüm: Küresel ve Yerel Durum'] },
    { title: '3D Baskıda Polimer Seçimi: PLA mı, ABS mi?', date: '6 Temmuz 2025', url: 'https://medium.com/@azizbicer1/3d-bask%C4%B1da-polimer-se%C3%A7imi-pla-m%C4%B1-abs-mi-bir-polimer-m%C3%BChendisinin-kapsaml%C4%B1-k%C4%B1lavuzu-31b2d63c75d2', lead: '', heads: [] },
  ],
  notes: [
    {
      title: 'Kristallik bu demoda nasıl hesaplanıyor',
      body: [
        'Erime pikinin altındaki alan, doğrusal taban çizgisine göre entegre edilir: ΔHm (J/g).',
        'Kristallik: Xc = ΔHm / (ΔH°m · w). ΔH°m, %100 kristal polimerin erime entalpisidir; w polimerin kütle oranıdır.',
        'Dolgulu bir malzemede w = 1 − dolgu oranı. %30 talklı bir PP’de bu düzeltme yapılmazsa kristallik olduğundan düşük çıkar.',
        'Kullanılan ΔH°m değerleri: PP 207 J/g, PE 293 J/g.',
      ],
      sources: [{ label: 'TA Instruments TN048, Polymer Heats of Fusion (Wunderlich, Thermal Analysis, 1990)', url: 'https://www.tainstruments.com/pdf/literature/TN048.pdf' }],
    },
    {
      title: 'Neden ikinci ısıtma',
      body: [
        'İlk ısıtma, numunenin geçmişini gösterir: nasıl soğutulduğu, nasıl depolandığı. Hammaddeyi tanımak için bu bilgi gürültüdür.',
        'Kontrollü bir soğutmadan sonra yapılan ikinci ısıtma, malzemeleri aynı geçmişle karşılaştırmayı sağlar.',
        'Yöntem ve raporlama: ISO 11357-3.',
      ],
      sources: [{ label: 'ISO 11357-3', url: 'https://www.iso.org/standard/11357-3' }],
    },
  ],
  notesUi: { medium: 'Medium yazıları', tech: 'Teknik notlar', read: 'Medium’da oku', contents: 'Başlıklar', published: 'Yayın' },
  learning: [
    { name: 'CATIA', kind: 'Tasarım', steps: [{ label: 'SolidWorks ile kalıp tasarımı (üniversite)', done: true }, { label: 'CATIA temel modelleme', done: false }, { label: `Hedef proje: ${TODO}`, done: false }], next: TODO },
    { name: 'İngilizce · IELTS', kind: 'Dil', steps: [{ label: 'Hazırlık programı, 98/100', done: true }, { label: 'C1 seviyesi', done: false }, { label: `IELTS sınavı, tarih: ${TODO}`, done: false }], next: TODO },
    { name: 'İşaret dili', kind: 'Dil', steps: [{ label: 'Başladım', done: true }, { label: `Seviye: ${TODO}`, done: false }], next: TODO },
  ],
  learnUi: { process: 'Süreç', kind: 'Tür', state: 'Durum', running: 'çalışıyor', next: 'Sonraki adım', milestones: 'Kilometre taşları', note: 'Yüzde yok: ilerlemeyi bitirdiğim adımlarla gösteriyorum.' },
  mail: {
    to: 'Kime', subject: 'Konu', body: 'Mesaj', name: 'Adın', send: 'Gönder', sendNote: 'Gönder, e-posta uygulamanda hazır bir taslak açar.',
    copy: 'Adresi kopyala', copied: 'Kopyalandı', elsewhere: 'Başka yerlerde', open: 'Kalite, proses, Ar-Ge ve kompozit malzeme pozisyonları için konuşmaya açığım.',
  },
  preview: {
    download: 'PDF indir', open: 'Yeni sekmede aç', page: 'Sayfa',
    dl: { title: 'Özgeçmişi indir', intro: 'İndirmeden önce adını yazar mısın? Kimlerin indirdiğini görmek istiyorum.', name: 'Ad Soyad', company: 'Şirket (isteğe bağlı)', kvkk: 'Adın ve şirketin yalnızca özgeçmişimi kimin indirdiğini görmem için saklanır; başka amaçla kullanılmaz, kimseyle paylaşılmaz (KVKK).', go: 'İndir', cancel: 'Vazgeç', busy: 'Hazırlanıyor…' },
  },
  polywaApp: {
    lead: 'Polimerlerle çalışan mühendisler ve teknisyenler için iki dilli bir polimer mühendisliği platformu. Fabrikada aradığım ama bulamadığım şeyi yapıyorum.',
    points: ['Malzeme kütüphanesi ve karşılaştırma', 'Malzeme Önerici: istenen özelliklerden malzemeye', 'ISO/ASTM test yöntemleri, numune hazırlama, koşullandırma', 'Üretim hataları için animasyonlu anlatımlar', 'Kaynaksız değer yok'],
    stack: 'Next.js · Flutter · Supabase', visit: 'polywa sitesine git', shots: 'Mobil uygulamadan ekranlar',
  },
  trash: { folder: 'Başarısız ilk numuneler', intro: 'Her biri bir kural olarak kaldı.', empty: 'Başka çöp yok.' },
  lessons: [
    { file: 'kurutulmamis_PA.txt', rule: 'PA’yı kurutmadan numune basmıyorum.', why: 'PA nem çeker. Nemli eriyikte hidroliz zincirleri kısaltır, MFI yükselir, yüzeyde gümüş çizgiler çıkar. Sonuç malzemeyi değil nemi ölçer.' },
    { file: 'ilk_isitma.dsc', rule: 'Hammaddeyi ikinci ısıtmayla karşılaştırıyorum.', why: 'İlk ısıtma numunenin geçmişini taşır. Aynı malzeme farklı soğutulduysa farklı pik verir.' },
    { file: 'sabit_tartim.xlsx', rule: 'Krozeyi sabit tartıma gelmeden kullanmıyorum.', why: 'Kül sonucu birkaç miligramlık farklarla oynar. Nem alan bir kroze dolgu oranını olduğundan yüksek gösterir.' },
    { file: 'akis_yonu.jpg', rule: 'Numunede akış yönünü not ediyorum.', why: 'Cam elyaflı malzemede akış yönünde ve dik yönde ölçülen mukavemet çok farklıdır. Yön yazılmayan sonuç karşılaştırılamaz.' },
  ],
  about: {
    title: 'Bu masaüstü hakkında',
    rows: [['Sürüm', '2026 · Kalite Mühendisi'], ['İşlemci', '4 ekstrüzyon hattı'], ['Bellek', 'PP, ABS, PA, cam elyaf, mineral dolgu'], ['Sensörler', 'MFI · DSC · FTIR'], ['Seri no', 'BTÜ 2020 – 2025'], ['Güncelleme', 'CATIA, IELTS, işaret dili · yükleniyor']],
    foot: 'Duvar kâğıtları kodla çizildi; Denetim Merkezi’nden değiştirebilirsin. Bu masaüstü Next.js ile yazıldı ve Polywa’nın içinde çalışıyor.',
  },
  term: {
    welcome: 'aziz@masaustu: komut listesi için help yaz.',
    help: [['whoami', 'ben kimim'], ['experience', 'iş deneyimi'], ['education', 'eğitim'], ['skills', 'malzemeler, testler, yazılım'], ['projects', 'projeler'], ['learning', 'şu an öğrendiklerim'], ['contact', 'iletişim'], ['open <uygulama>', 'dsc, projeler, cv, notlar, posta, polywa'], ['lang en|tr', 'dili değiştir'], ['classic', 'klasik görünüm'], ['date', 'İstanbul saati'], ['clear', 'ekranı temizle']],
    notFound: 'komut bulunamadı', opening: 'açılıyor', sudo: 'Bu masaüstünde yetki kalite onayından geçer. Talebin kayda alındı.', langSet: 'Dil değişti.', hint: 'Tab tamamlar, ↑ önceki komut.',
  },
  dsc: {
    title: 'DSC Analyzer · web demosu', sample: 'Numune', samples: ['PP, PE izli geri dönüşüm (temsili)', 'PP homopolimer (temsili)', '%30 talk dolgulu PP (temsili)'],
    hint: 'Bir pike tıkla ya da eğri üzerinde sürükleyerek integrasyon aralığını seç.', peak: 'Pik', onset: 'Başlangıç', area: 'ΔHm', xc: 'Kristallik',
    dh0: 'ΔH°m (%100 kristal)', filler: 'Dolgu oranı', fillerHint: 'Kül sonucundan', comp: 'PE izi (kalibrasyonla)', compHint: 'temsili kalibrasyon: saf PE referansı',
    reset: 'Sıfırla', csv: 'CSV indir', rep: 'Temsili veri · 10 °C/dk · ikinci ısıtma', xAxis: 'Sıcaklık (°C)', yAxis: 'Isı akışı (W/g) · endo aşağı',
    formula: 'Xc = ΔHm / (ΔH°m · (1 − dolgu))', source: 'ΔH°m: TA Instruments TN048 (Wunderlich)', pick: 'Pik seçili', drag: 'Aralık',
  },
  classic: {
    desktop: 'Masaüstü görünümü', download: 'Özgeçmiş (PDF)', proof: 'Sahada yazdığım araçlar', experience: 'Deneyim', education: 'Eğitim', skills: 'Malzemeler, testler, yazılım',
    writing: 'Yazılar', learning: 'Şu an öğrendiklerim', contact: 'İletişim', languages: 'Diller', skip: 'İçeriğe geç',
  },
  phone: { swipe: 'Kapatmak için yukarı kaydır', close: 'Kapat' },
  os: {
    lockHint: 'Giriş yapmak için tıkla ya da Enter’a bas', lockGo: 'Giriş yap', desktop: 'Masaüstü',
    view: 'Görünüm', go: 'Git', dark: 'Karanlık görünüm', wall: 'Duvar kâğıdı', walls: ['Gün batımı', 'Okyanus', 'Grafit'], lock: 'Ekranı kilitle', spotlight: 'Spotlight’ta ara', control: 'Denetim Merkezi',
    spot: { placeholder: 'Spotlight’ta ara', apps: 'Uygulamalar', projects: 'Projeler', articles: 'Yazılar', jobs: 'Deneyim ve eğitim', empty: 'Sonuç yok', hint: '↑ ↓ gez · ↵ aç · esc kapat' },
    cc: { dark: 'Karanlık Mod', motion: 'Hareket', lang: 'Dil', wall: 'Duvar kâğıdı', on: 'Açık', off: 'Kapalı' },
    widget: { city: 'Bursa', latest: 'Son yazı', open: 'Hakkımda', cv: 'Özgeçmiş', classic: 'Klasik görünüm', learning: 'Şu an öğreniyorum' },
    notif: { from: 'Aziz Ahmet Biçer', now: 'şimdi', body: 'Masaüstüme hoş geldin! Simgelere çift tıkla, Dock’u kullan ya da ⌘K ile ara.', open: 'Aç', close: 'Kapat' },
    ctx: { wall: 'Duvar kâğıdını değiştir', arrange: 'Tüm pencereleri kapat' },
    me: { overview: 'Genel bakış', experience: 'Deneyim', education: 'Eğitim', skills: 'Yetenekler', contact: 'İletişim', now: 'Şu an', where: 'Konum', school: 'Eğitim', langs: 'Diller', schoolVal: 'Polimer Malzeme Müh. · BTÜ', cv: 'Özgeçmişi aç', mail: 'E-posta yaz', open: 'Açık olduğum roller' },
  },
};

const en: Copy = {
  lang: 'en',
  name: 'Aziz Ahmet Biçer',
  role: 'Polymer Materials Engineer',
  thesis: 'I measure in the lab, run extrusion lines on the shop floor, and write the tools I need myself.',
  now: 'Quality Engineer · Burpol · four extrusion lines',
  location: 'Bursa, Türkiye',
  label: {
    no: 'Sample no', material: 'Material', grade: 'Grade', status: 'Status', note: 'Note',
    tryDsc: 'Try the DSC analysis', cv: 'Résumé (PDF)', classic: 'Classic view',
  },
  apps: { me: 'About Me', finder: 'Projects', terminal: 'Terminal', dsc: 'DSC Analyzer', notes: 'Notes', preview: 'Resume.pdf', polywa: 'Polywa', mail: 'Mail', learn: 'Learning', trash: 'Trash', about: 'About this desktop' },
  menu: {
    file: 'File', window: 'Window', help: 'Help', about: 'About this desktop', classic: 'Classic view', calm: 'Stop motion', calmOff: 'Allow motion',
    restart: 'Restart', closeAll: 'Close all windows', noWindows: 'No open windows',
    helpText: 'Double-click an icon or open an app from the Dock. Drag windows by the title bar, resize from the corner. Esc closes the focused window. In a hurry? “Classic view” is at the top right.',
    skip: 'Skip', booting: 'Crystallising',
  },
  win: { close: 'Close', min: 'Minimise', max: 'Zoom' },
  finder: {
    groups: { plant: 'Plant tools', rnd: 'R&D', side: 'Side project' },
    problem: 'The problem', did: 'What I did', changed: 'What changed', shots: 'Screenshots',
    noShot: `Screenshot ${TODO}: an image without company data will be added.`,
    openDemo: 'Open the web demo', visit: 'Visit site', back: 'Projects', items: 'items',
  },
  projects: [
    {
      id: 'dsc', group: 'plant', name: 'DSC Analyzer', tag: 'In-house tool · Burpol', when: '2025 –',
      problem: 'I verify the composition of incoming raw material by DSC before production approval. The peak, enthalpy and crystallinity arithmetic from measurement to result was redone for every sample.',
      did: ['I wrote an app that works out composition from the peak temperature and enthalpy of the DSC-60 Plus output.', 'Added crystallinity and a calibration screen; temperature range → material matches are editable in settings.', 'It keeps an analysis history and exports to Excel and PDF.'],
      changed: ['The result reads directly as a composition, e.g. 98% PP · 2% PE.', `Time saved per sample: ${TODO}`],
      shots: [], demo: 'dsc',
    },
    {
      id: 'ash', group: 'plant', name: 'Ash / Filler Tracker', tag: 'In-house tool · Burpol', when: '2025 –',
      problem: 'The quality lab kept its ash and filler measurements in a paper notebook.',
      did: ['I wrote a single-file app that works offline.', 'Ash % = (after burning − empty crucible) / sample × 100 is calculated as you type.', 'Shifts are told apart by row colour; furnace time turns yellow at 35–40 min and red above 40 min.', 'A machine filter (M1, M2 …) narrows past measurements.'],
      changed: ['Measurements moved from paper to the computer and can be searched back.', `Effect (errors, time): ${TODO}`],
      shots: [],
    },
    {
      id: 'pallet', group: 'plant', name: 'Pallet and Lot Tracker', tag: 'In-house tool · Burpol', when: '2025 –',
      problem: 'For PP shipments, the last pallet number shipped was kept by hand in Notepad.',
      did: ['I wrote a small tracker that runs from a shared folder.', 'Date-based lot rule: the counter restarts at 1 for a new lot.'],
      changed: ['Every computer in the plant sees the same list.', `Effect: ${TODO}`],
      shots: [],
    },
    {
      id: 'blend', group: 'plant', name: 'Blend Work Order Automation', tag: 'Excel automation · Burpol', when: '2025 –',
      problem: 'The blend work order form was filled in by copy-pasting from the production spreadsheet.',
      did: ['I built an automation that fills the form from the rows you copy.', 'Customer, lot and pallet numbers are written for you; kg follows from the number of pallets pasted.', 'The layout is made for black-and-white printing.'],
      changed: ['The manual copy-paste step is gone.', `Time saved per form: ${TODO}`],
      shots: [],
    },
    {
      id: 'tubitak', group: 'rnd', name: 'TÜBİTAK 2209-B', tag: 'R&D project · project lead', when: '2023 – 2025',
      problem: 'The effect of linseed oil on PC/ABS systems. The aim was better processability and energy efficiency for PC/ABS parts.',
      did: ['I planned the project as its lead and designed the experiments.', 'Studied surface morphology by SEM, thermal behaviour by DSC and TGA, chemical structure by FTIR, and mechanical performance by tensile and impact tests.', 'Started during my internship at Demo Plastik and continued as my graduation project.'],
      changed: [`Findings: ${TODO}`],
      shots: [],
    },
    {
      id: 'plasma', group: 'rnd', name: 'Plasma surface treatment', tag: 'Long-term R&D internship · Demo Plastik', when: 'Aug 2023 – Jan 2024',
      problem: 'Coatings needed to adhere better to the part surface.',
      did: ['I designed and ran plasma surface-treatment experiments.', 'Measured coating surface energy in the lab and fed the results into process improvements.', 'Tested incoming material for MFI, flammability, ash and density; did patent and literature searches.'],
      changed: [`Change in adhesion: ${TODO}`],
      shots: [],
    },
    {
      id: 'polywa', group: 'side', name: 'Polywa', tag: 'Web + mobile app · in development', when: '2025 –',
      problem: 'Engineers who work with polymers had no Turkish place to find Tg, Tm, mould temperatures and test-method details quickly, with sources.',
      did: ['I am building a bilingual polymer engineering platform with Next.js (web), Flutter (mobile) and Supabase.', 'Materials library, comparison, a material recommender, ISO/ASTM test methods, animated moulding defects and calculators.', 'Rule: property values only from verified sources.'],
      changed: ['The web version is live; the mobile app is in development.', `Users: ${TODO}`],
      shots: [
        { src: '/app/home.webp', alt: 'Polywa mobile home screen' },
        { src: '/app/test-mfi.webp', alt: 'MFI test method page in Polywa' },
        { src: '/app/calc-filler.webp', alt: 'Polywa filler calculator' },
      ],
      demo: 'polywa', link: CONTACT.polywa,
    },
  ],
  ash: {
    title: 'Mini demo: ash calculation (representative data)', crucible: 'Empty crucible (g)', sample: 'Sample (g)', after: 'After burning (g)', ash: 'Ash', minutes: 'Time in furnace (min)',
    ok: 'time normal', warn: '35–40 min: check', late: 'over 40 min: take it out', note: 'The real app also tracks shift, machine and history.',
  },
  jobs: [
    {
      role: 'Quality Engineer', org: 'Burpol Polimer Plastik San. Tic. A.Ş.', when: 'Oct 2025 – present', where: 'Bursa',
      li: [
        'Responsible for material quality and process stability on four extrusion lines.',
        'MFI (ISO 1133), density (ISO 1183), ash (ISO 3451), Shore D (ISO 868), Izod (ISO 180), tensile (ISO 527) and three-point bending (ISO 178); colour spectrophotometry.',
        'Mould test specimens by injection to the relevant standards.',
        'Decide on adding or removing additives from the results and, when needed, correct the recipe to the customer’s specification.',
        'Check incoming PP for foreign polymers (PE, PA) and metal; verify composition by DSC before production approval.',
        'Write in-house apps for the lab and shipping.',
      ],
    },
    {
      role: 'Long-Term R&D Intern', org: 'Demo Plastik Ürünleri San. Tic. A.Ş.', when: 'Aug 2023 – Jan 2024', where: 'Bursa',
      li: [
        'Project lead of a TÜBİTAK 2209-B project: the effect of linseed oil on PC/ABS systems.',
        'Analysed injection moulding and extrusion processes for improvement opportunities.',
        'Plasma surface-treatment experiments and surface-energy measurements.',
        'MFI, flammability, ash and density tests on incoming material; patent and literature searches.',
      ],
    },
  ],
  education: [
    { role: 'B.Sc. Polymer Materials Engineering', org: 'Bursa Technical University', when: 'Sep 2020 – Feb 2025', where: 'Bursa', li: ['30% of the programme taught in English.', 'Graduation project: continuation of the TÜBİTAK 2209-B study.', 'Mould design courses and projects (SolidWorks, academic level).'] },
    { role: 'English Preparatory Programme', org: 'Bursa Technical University', when: 'Sep 2019 – Jun 2020', where: 'Bursa', li: ['Completed with 98/100.'] },
  ],
  skills: [
    ['Materials', ['Recycled PP', 'ABS compounds', 'PA compounds', 'PC/ABS', 'Glass-fibre-reinforced grades', 'Mineral (talc) filled grades']],
    ['Testing and analysis', ['MFI', 'DSC', 'FTIR', 'TGA', 'SEM', 'Tensile', 'Three-point bending', 'Izod impact', 'Shore D', 'Density', 'Ash / filler', 'Colour spectrophotometry']],
    ['Process', ['Extrusion', 'Injection (test specimens)', 'Raw-material qualification', 'Plasma surface treatment']],
    ['Software', ['In-house plant apps', 'Excel automation', 'Next.js', 'Flutter', 'Supabase', 'SolidWorks (academic)']],
    ['Interests', ['R&D', 'Materials development', 'Composites', 'Advanced materials', 'Automotive', 'Defence']],
  ],
  languages: [['Turkish', 'Native'], ['English', 'Prep programme 98/100 · aiming for C1 / IELTS']],
  articles: tr.articles,
  notes: [
    {
      title: 'How crystallinity is calculated in this demo',
      body: [
        'The area under the melting peak is integrated against a straight baseline: ΔHm (J/g).',
        'Crystallinity: Xc = ΔHm / (ΔH°m · w). ΔH°m is the melting enthalpy of a 100% crystalline polymer; w is the polymer’s mass fraction.',
        'In a filled grade w = 1 − filler fraction. Skip that correction on a 30% talc PP and the crystallinity comes out too low.',
        'ΔH°m values used: PP 207 J/g, PE 293 J/g.',
      ],
      sources: [{ label: 'TA Instruments TN048, Polymer Heats of Fusion (Wunderlich, Thermal Analysis, 1990)', url: 'https://www.tainstruments.com/pdf/literature/TN048.pdf' }],
    },
    {
      title: 'Why the second heating',
      body: [
        'The first heating shows the sample’s history: how it was cooled, how it was stored. To identify a raw material, that is noise.',
        'A second heating after controlled cooling lets you compare materials with the same history.',
        'Method and reporting: ISO 11357-3.',
      ],
      sources: [{ label: 'ISO 11357-3', url: 'https://www.iso.org/standard/11357-3' }],
    },
  ],
  notesUi: { medium: 'Medium articles (Turkish)', tech: 'Technical notes', read: 'Read on Medium', contents: 'Sections', published: 'Published' },
  learning: [
    { name: 'CATIA', kind: 'Design', steps: [{ label: 'Mould design in SolidWorks (university)', done: true }, { label: 'CATIA basic modelling', done: false }, { label: `Target project: ${TODO}`, done: false }], next: TODO },
    { name: 'English · IELTS', kind: 'Language', steps: [{ label: 'Prep programme, 98/100', done: true }, { label: 'C1 level', done: false }, { label: `IELTS exam, date: ${TODO}`, done: false }], next: TODO },
    { name: 'Sign language', kind: 'Language', steps: [{ label: 'Started', done: true }, { label: `Level: ${TODO}`, done: false }], next: TODO },
  ],
  learnUi: { process: 'Process', kind: 'Kind', state: 'State', running: 'running', next: 'Next step', milestones: 'Milestones', note: 'No percentages: progress is shown by the steps I have finished.' },
  mail: {
    to: 'To', subject: 'Subject', body: 'Message', name: 'Your name', send: 'Send', sendNote: 'Send opens a ready draft in your email app.',
    copy: 'Copy address', copied: 'Copied', elsewhere: 'Elsewhere', open: 'Open to conversations about quality, process, R&D and composite-materials roles.',
  },
  preview: {
    download: 'Download PDF', open: 'Open in new tab', page: 'Page',
    dl: { title: 'Download my résumé', intro: 'Before you download, could you tell me your name? I’d like to know who downloads it.', name: 'Full name', company: 'Company (optional)', kvkk: 'Your name and company are stored only so I can see who downloaded my résumé. They are not used for anything else or shared (KVKK / GDPR).', go: 'Download', cancel: 'Cancel', busy: 'Preparing…' },
  },
  polywaApp: {
    lead: 'A bilingual polymer engineering platform for engineers and technicians who work with plastics. I am building what I looked for on the shop floor and could not find.',
    points: ['Materials library and comparison', 'Material recommender: from required properties to a material', 'ISO/ASTM test methods, specimen preparation, conditioning', 'Animated explanations of moulding defects', 'No value without a source'],
    stack: 'Next.js · Flutter · Supabase', visit: 'Go to polywa', shots: 'Screens from the mobile app',
  },
  trash: { folder: 'Failed first specimens', intro: 'Each one stayed with me as a rule.', empty: 'Nothing else in the trash.' },
  lessons: [
    { file: 'undried_PA.txt', rule: 'I don’t mould PA specimens without drying.', why: 'PA absorbs moisture. In a wet melt, hydrolysis shortens the chains, MFI rises and silver streaks show on the surface. The result measures water, not the material.' },
    { file: 'first_heating.dsc', rule: 'I compare raw materials on the second heating.', why: 'The first heating carries the sample’s history. The same material cooled differently gives a different peak.' },
    { file: 'constant_mass.xlsx', rule: 'I don’t use a crucible before it reaches constant mass.', why: 'Ash results move by a few milligrams. A crucible that has picked up moisture reads the filler content too high.' },
    { file: 'flow_direction.jpg', rule: 'I record the flow direction on every specimen.', why: 'In glass-fibre grades, strength along and across the flow differs a lot. A result without a direction can’t be compared.' },
  ],
  about: {
    title: 'About this desktop',
    rows: [['Version', '2026 · Quality Engineer'], ['Processor', '4 extrusion lines'], ['Memory', 'PP, ABS, PA, glass fibre, mineral fill'], ['Sensors', 'MFI · DSC · FTIR'], ['Serial no', 'BTU 2020 – 2025'], ['Updates', 'CATIA, IELTS, sign language · installing']],
    foot: 'The wallpapers are drawn in code; switch them in Control Center. This desktop is written in Next.js and runs inside Polywa.',
  },
  term: {
    welcome: 'aziz@desktop: type help for the command list.',
    help: [['whoami', 'who I am'], ['experience', 'work experience'], ['education', 'education'], ['skills', 'materials, tests, software'], ['projects', 'projects'], ['learning', 'what I am learning'], ['contact', 'contact'], ['open <app>', 'dsc, projects, cv, notes, mail, polywa'], ['lang en|tr', 'switch language'], ['classic', 'classic view'], ['date', 'Istanbul time'], ['clear', 'clear the screen']],
    notFound: 'command not found', opening: 'opening', sudo: 'On this desktop, privileges go through quality approval. Your request has been logged.', langSet: 'Language changed.', hint: 'Tab completes, ↑ recalls.',
  },
  dsc: {
    title: 'DSC Analyzer · web demo', sample: 'Sample', samples: ['Recycled PP with a PE trace (representative)', 'PP homopolymer (representative)', 'PP with 30% talc (representative)'],
    hint: 'Click a peak, or drag along the curve to set the integration range.', peak: 'Peak', onset: 'Onset', area: 'ΔHm', xc: 'Crystallinity',
    dh0: 'ΔH°m (100% crystalline)', filler: 'Filler fraction', fillerHint: 'From the ash result', comp: 'PE trace (calibrated)', compHint: 'representative calibration: pure PE reference',
    reset: 'Reset', csv: 'Download CSV', rep: 'Representative data · 10 °C/min · second heating', xAxis: 'Temperature (°C)', yAxis: 'Heat flow (W/g) · endo down',
    formula: 'Xc = ΔHm / (ΔH°m · (1 − filler))', source: 'ΔH°m: TA Instruments TN048 (Wunderlich)', pick: 'Peak selected', drag: 'Range',
  },
  classic: {
    desktop: 'Desktop view', download: 'Résumé (PDF)', proof: 'Tools I wrote on the shop floor', experience: 'Experience', education: 'Education', skills: 'Materials, tests, software',
    writing: 'Writing', learning: 'Currently learning', contact: 'Contact', languages: 'Languages', skip: 'Skip to content',
  },
  phone: { swipe: 'Swipe up to close', close: 'Close' },
  os: {
    lockHint: 'Click or press Enter to log in', lockGo: 'Log in', desktop: 'Desktop',
    view: 'View', go: 'Go', dark: 'Dark appearance', wall: 'Wallpaper', walls: ['Sunset', 'Ocean', 'Graphite'], lock: 'Lock screen', spotlight: 'Search with Spotlight', control: 'Control Center',
    spot: { placeholder: 'Spotlight Search', apps: 'Applications', projects: 'Projects', articles: 'Writing', jobs: 'Experience and education', empty: 'No results', hint: '↑ ↓ move · ↵ open · esc close' },
    cc: { dark: 'Dark Mode', motion: 'Motion', lang: 'Language', wall: 'Wallpaper', on: 'On', off: 'Off' },
    widget: { city: 'Bursa', latest: 'Latest article', open: 'About Me', cv: 'Résumé', classic: 'Classic view', learning: 'Currently learning' },
    notif: { from: 'Aziz Ahmet Biçer', now: 'now', body: 'Welcome to my desktop! Double-click an icon, use the Dock, or search with ⌘K.', open: 'Open', close: 'Close' },
    ctx: { wall: 'Change wallpaper', arrange: 'Close all windows' },
    me: { overview: 'Overview', experience: 'Experience', education: 'Education', skills: 'Skills', contact: 'Contact', now: 'Now', where: 'Location', school: 'Education', langs: 'Languages', schoolVal: 'Polymer Materials Eng. · BTU', cv: 'Open résumé', mail: 'Write an email', open: 'Roles I’m open to' },
  },
};

export const COPY: Record<Lang, Copy> = { tr, en };
