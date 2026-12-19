/**
 * Everything the personal site (/azizbicer) says, in Turkish and English.
 *
 * Rules (from aziz's brief, 2026-12-19): facts only from his CV and his own message; anything we do not
 * know is written as FILL so he can see and fill it; no percentages for skills, no invented results,
 * no customer names, recipes or real measurements. Demo data in the DSC app is labelled "temsili".
 */
export const FILL = '[DOLDURULACAK]';

export type Lang = 'tr' | 'en';

export type AppId = 'projects' | 'terminal' | 'dsc' | 'notes' | 'preview' | 'polywa' | 'mail' | 'activity' | 'trash' | 'profile';

export const LINKS = {
  email: 'azizbicer1@gmail.com',
  linkedin: 'https://www.linkedin.com/in/azizbicer',
  medium: 'https://medium.com/@azizbicer1',
  polywa: 'https://polywa.vercel.app',
  pdf: { tr: '/cv/Aziz_Bicer_CV_Kalite_Muhendisi.pdf', en: '/cv/Aziz_Bicer_CV_Quality_Engineer_EN.pdf' },
  /** Page images of the same PDFs, for browsers that can't show a PDF inside a page. */
  pages: { tr: ['/cv/cv-tr-1.jpg', '/cv/cv-tr-2.jpg'], en: ['/cv/cv-en-1.jpg', '/cv/cv-en-2.jpg'] },
} as const;

export interface Project {
  id: string;
  name: string;
  kind: string;
  when: string;
  /** Problem → what I did → what changed. */
  problem: string;
  did: string[];
  changed: string[];
  tags: string[];
  /** Real screenshots only; a missing one is shown as a labelled empty frame. */
  shots: { src?: string; caption: string }[];
  link?: { href: string; label: string };
}

export interface Job {
  title: string;
  org: string;
  when: string;
  place: string;
  points: string[];
}

const tr = {
  name: 'Aziz Ahmet Biçer',
  role: 'Polimer Malzeme Mühendisi',
  now: 'Kalite Mühendisi · Burpol',
  place: 'Bursa, Türkiye',
  /** The one sentence every part of the site has to prove. */
  thesis: 'Laboratuvarda ölçüm yapan, sahada hat yöneten ve ihtiyaç duyduğu aracı kendi yazan bir malzeme mühendisi.',
  proof: [
    ['4', 'ekstrüzyon hattının kalitesi'],
    ['MFI · DSC · FTIR', 'her gün kullandığım testler'],
    ['4 + 1', 'kendi yazdığım fabrika aracı + Polywa'],
  ] as [string, string][],

  ui: {
    skip: 'Atla',
    booting: 'Masaüstü hazırlanıyor',
    classic: 'Klasik görünüm',
    classicHint: 'Tek sayfa, hızlı okunan CV',
    desktopView: 'Masaüstü görünümü',
    lang: 'EN',
    langName: 'English',
    close: 'Kapat',
    minimize: 'Küçült',
    zoom: 'Büyüt',
    open: 'Aç',
    home: 'Ana ekran',
    swipeHint: 'Kapatmak için yukarı kaydır',
    openDsc: 'DSC demosunu aç',
    openCv: 'CV’yi aç',
    closeAll: 'Tüm pencereleri kapat',
    about: 'Bu profil hakkında',
    desk: 'Masaüstü',
    dockLabel: 'Uygulamalar',
    iconsLabel: 'Masaüstü dosyaları',
    widgetTag: 'NUMUNE ETİKETİ · AB-01',
    keyboard: 'Klavye: Tab ile gez, Enter ile aç, Esc ile pencereyi kapat.',
    days: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
    months: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  },

  apps: {
    projects: 'Projeler',
    terminal: 'Terminal',
    dsc: 'DSC Analyzer',
    notes: 'Notlar',
    preview: 'Özgeçmiş.pdf',
    polywa: 'Polywa',
    mail: 'Posta',
    activity: 'Öğreniyorum',
    trash: 'Çöp',
    profile: 'Bu profil hakkında',
  } satisfies Record<AppId, string>,

  projects: [
    {
      id: 'dsc',
      name: 'DSC pik ve entalpi analizi',
      kind: 'Fabrika içi uygulama · Burpol',
      when: '2025–',
      problem: 'Gelen PP hammaddesinin bileşimini üretim onayından önce DSC ile doğruluyorum. Cihazdan okunan pik sıcaklığı ve entalpi değerlerinden bileşim ve kristallik hesabı elle yapılıyordu.',
      did: [
        'Pik sıcaklığı ve entalpiden bileşimi ve kristalliği hesaplayan bir masaüstü uygulaması yazdım.',
        'Sıcaklık aralığı → malzeme eşleşmeleri ve kalibrasyon ayarlardan değiştirilebiliyor.',
        'Sonuçlar analiz geçmişine kaydediliyor; Excel ve PDF rapor olarak alınabiliyor.',
      ],
      changed: [`Analiz başına süre: ${FILL}`, 'Sonuç doğrudan bileşim olarak okunuyor (ör. %98 PP · %2 PE).', 'Bu sitedeki DSC Analyzer, uygulamanın temsili veriyle çalışan web demosu.'],
      tags: ['DSC', 'ISO 11357', 'kristallik', 'Excel/PDF çıktı'],
      shots: [{ caption: `Uygulamanın ekran görüntüsü: ${FILL}` }],
    },
    {
      id: 'ash',
      name: 'Kül / dolgu oranı takibi',
      kind: 'Fabrika içi uygulama · Burpol',
      when: '2025–',
      problem: 'Kalite laboratuvarındaki kül ve dolgu ölçümleri defterle tutuluyordu; fırın süresi de akılda takip ediliyordu.',
      did: [
        'Ölçümleri bilgisayara taşıyan, çevrimdışı çalışan tek dosyalık bir uygulama yazdım.',
        'Kül % = (yakma sonrası − boş kroze) / numune × 100 hesabı girişte yapılıyor (ISO 3451).',
        'Vardiyalar satır rengiyle ayrılıyor; makine filtresiyle (M1, M2…) geçmiş süzülüyor.',
        'Fırın zamanlayıcısı: 35–40 dakikada sarı, 40 dakikanın üstünde kırmızı uyarı.',
      ],
      changed: [`Defterden kayda geçen ölçüm sayısı: ${FILL}`, 'Geçmiş ölçümler makineye ve vardiyaya göre aranabiliyor.'],
      tags: ['ISO 3451', 'çevrimdışı', 'vardiya kaydı'],
      shots: [{ caption: `Uygulamanın ekran görüntüsü: ${FILL}` }],
    },
    {
      id: 'pallet',
      name: 'Palet ve lot takibi',
      kind: 'Fabrika içi uygulama · Burpol',
      when: '2025–',
      problem: 'PP sevkiyatlarında son giden palet numarası Not Defteri’nde elle tutuluyordu; farklı bilgisayarlardaki listeler birbirini tutmayabiliyordu.',
      did: [
        'Ortak klasörden çalışan, kendi penceresinde açılan küçük bir takip aracı yazdım.',
        'Tarihe bağlı lot kuralı: yeni lotta sayaç 1’den başlıyor.',
      ],
      changed: ['Fabrikadaki bütün bilgisayarlar aynı listeyi görüyor.', `Ayda karşılanan sevkiyat sayısı: ${FILL}`],
      tags: ['lot kuralı', 'ortak klasör'],
      shots: [{ caption: `Uygulamanın ekran görüntüsü: ${FILL}` }],
    },
    {
      id: 'blend',
      name: 'Karışım iş emri otomasyonu',
      kind: 'Excel otomasyonu · Burpol',
      when: '2025–',
      problem: 'Karışım iş emri formu, üretim Excel’inden satırlar elle kopyalanıp yapıştırılarak dolduruluyordu.',
      did: [
        'Seçilip kopyalanan satırlardan formu otomatik dolduran bir çalışma kurdum.',
        'Müşteri, lot ve palet numaraları kendiliğinden yazılıyor; kg, yapıştırılan palet sayısından hesaplanıyor.',
        'Form, siyah-beyaz çıktıya uygun düzenlendi.',
      ],
      changed: ['Elle kopyala-yapıştır adımı kalktı.', `İş emri başına kazanılan süre: ${FILL}`],
      tags: ['Excel', 'iş emri'],
      shots: [{ caption: `Form görüntüsü: ${FILL}` }],
    },
    {
      id: 'tubitak',
      name: 'Keten tohumu yağı ve PC/ABS',
      kind: 'TÜBİTAK 2209-B · proje yürütücüsü',
      when: '2023–2025',
      problem: 'PC/ABS parçaların işlenebilirliğini ve enerji verimliliğini iyileştirmek: keten tohumu yağı PC/ABS sistemlerinin özelliklerini nasıl etkiliyor?',
      did: [
        'Projeyi Demo Plastik’teki Ar-Ge stajında yürüttüm, bitirme projesi olarak sürdürdüm.',
        'Yüzey morfolojisini SEM, termal davranışı DSC ve TGA, kimyasal yapıyı FTIR ile inceledim.',
        'Mekanik performansı çekme ve darbe testleriyle değerlendirdim.',
      ],
      changed: [`Bulgular: ${FILL}`, `Rapor ya da yayın bağlantısı: ${FILL}`],
      tags: ['PC/ABS', 'SEM', 'DSC', 'TGA', 'FTIR', 'ISO 527', 'darbe'],
      shots: [{ caption: `SEM görüntüsü ya da grafik: ${FILL}` }],
    },
    {
      id: 'polywa',
      name: 'Polywa',
      kind: 'Web + mobil uygulama · geliştiriyorum',
      when: '2026–',
      problem: 'Tg, Tm, MFR gibi polimer verileri dağınık ve çoğu zaman kaynaksız; laboratuvardaki hesaplar da formülü ve standardı yazılmadan yapılıyor.',
      did: [
        'Türkçe ve İngilizce bir polimer mühendisliği platformu kuruyorum: malzeme kütüphanesi, test yöntemleri, hata rehberi, hesaplayıcılar.',
        'Kural: kaynaksız değer yok. Her değer kaynağı, standardı ve koşuluyla.',
        'Web: Next.js. Mobil: Flutter. Veritabanı: Supabase.',
      ],
      changed: ['Web sürümü yayında; mobil uygulama geliştiriliyor.', `Kullanıcı sayısı: ${FILL}`],
      tags: ['Next.js', 'Flutter', 'Supabase', 'TR/EN'],
      shots: [
        { src: '/app/home.webp', caption: 'Ana ekran' },
        { src: '/app/calc-mfr.webp', caption: 'MFR hesabı, ara adımlarıyla' },
        { src: '/app/test-mfi.webp', caption: 'MFI test yöntemi sayfası' },
      ],
      link: { href: LINKS.polywa, label: 'polywa.vercel.app' },
    },
  ] as Project[],

  jobs: [
    {
      title: 'Kalite Mühendisi',
      org: 'Burpol Polimer Plastik',
      when: 'Ekim 2025 – devam ediyor',
      place: 'Bursa',
      points: [
        'Dört ekstrüzyon hattında üretilen malzemelerin kalitesinden sorumluyum; geri dönüşüm PP, ABS ve PA compound’lar, cam elyaf takviyeli ve mineral dolgulu sistemler.',
        'MFI (ISO 1133), yoğunluk (ISO 1183), kül (ISO 3451), Shore D (ISO 868), Izod (ISO 180), çekme (ISO 527), üç nokta eğme (ISO 178) ve renk ölçümleri.',
        'Test numunelerini standarda uygun olarak enjeksiyonla basıp hazırlıyorum.',
        'Sonuçlara göre katkı ekleme ya da çıkarma kararı veriyor, gerekince reçeteyi müşteri gereksinimine göre düzeltiyorum.',
        'Gelen PP’de PE, PA gibi yabancı polimer ve metal kontaminasyonunu kontrol ediyor, bileşimi üretim onayından önce DSC ile doğruluyorum.',
        'Laboratuvar ve sevkiyat için fabrika içi küçük uygulamalar yazıyorum.',
      ],
    },
    {
      title: 'Ar-Ge Stajyeri (uzun dönem)',
      org: 'Demo Plastik',
      when: 'Ağustos 2023 – Ocak 2024',
      place: 'Bursa',
      points: [
        'TÜBİTAK 2209-B projesini yürüttüm: keten tohumu yağının PC/ABS sistemlerine etkisi.',
        'Enjeksiyon ve ekstrüzyon süreçlerini inceleyip iyileştirme fırsatlarını çıkardım.',
        'Gelen malzemede MFI, yanmazlık, kül ve yoğunluk testleri yaptım.',
        'Kaplama yapışması için plazma yüzey işlemi deneyleri tasarlayıp uyguladım; yüzey enerjisini ölçtüm.',
        'Patent araştırması ve literatür taraması yaptım.',
      ],
    },
  ] as Job[],

  education: [
    { title: 'Polimer Malzeme Mühendisliği, lisans', org: 'Bursa Teknik Üniversitesi', when: 'Eylül 2020 – Şubat 2025', note: 'Bitirme projesi: TÜBİTAK 2209-B çalışmasının devamı.' },
  ],

  skills: [
    ['Malzemeler', ['Geri dönüşüm PP', 'ABS compound’lar', 'PA compound’lar', 'PC/ABS', 'Cam elyaf takviyeli sistemler', 'Mineral dolgulu sistemler']],
    ['Test yöntemleri', ['MFI', 'DSC', 'FTIR', 'TGA', 'SEM', 'Çekme', 'Üç nokta eğme', 'Izod darbe', 'Shore D', 'Yoğunluk', 'Kül / dolgu', 'Renk ölçümü']],
    ['Proses', ['Ekstrüzyon', 'Enjeksiyonla numune basma', 'Plazma yüzey işlemi', 'Hammadde kalifikasyonu']],
    ['Yazılım', ['Fabrika içi masaüstü uygulamaları', 'Excel otomasyonu', 'Next.js', 'Flutter', 'SolidWorks (akademik)']],
  ] as [string, string[]][],

  interests: ['Ar-Ge', 'Malzeme geliştirme', 'Kompozitler', 'İleri malzemeler', 'Otomotiv', 'Savunma sanayii'],

  learning: [
    { name: 'CATIA', goal: 'Parça ve kalıp tasarımında SolidWorks’ün yanına ikinci araç', stage: FILL },
    { name: 'İngilizce · IELTS', goal: 'C1', stage: FILL },
    { name: 'İşaret dili', goal: 'Günlük konuşma', stage: FILL },
  ],
  learningStages: ['Başladım', 'Düzenli çalışıyorum', 'Sınav / belge'],
  learningNote: 'Aşama bilgisini Aziz dolduracak; burada uydurma yüzde yok.',

  languages: [['Türkçe', 'Ana dil'], ['İngilizce', 'Profesyonel çalışma düzeyi · hedef C1 (IELTS)']] as [string, string][],

  notes: {
    mediumTitle: 'Medium yazıları',
    mediumIntro: 'Mühendislik ve teknoloji üzerine teknik yazılar yazıyorum.',
    posts: [FILL, FILL, FILL],
    items: [
      {
        title: 'Her gün açık duran standartlar',
        date: '2026',
        body: ['ISO 1133 — MFR/MVR', 'ISO 1183 — yoğunluk', 'ISO 3451 — kül', 'ISO 868 — Shore sertlik', 'ISO 180 — Izod darbe', 'ISO 527 — çekme', 'ISO 178 — eğme', 'ISO 11357 — DSC'],
      },
      {
        title: 'Giriş kontrolünde neye bakıyorum',
        date: '2026',
        body: ['Geri dönüşüm PP’de yabancı polimer: DSC’de PP erime pikinin yanında ikinci bir pik var mı?', 'Metal kontaminasyonu.', 'MFI ve kül: lotun önceki lotlarla tutarlı olup olmadığı.'],
      },
    ],
  },

  trash: {
    folder: 'Başarısız ilk numuneler',
    intro: 'Her numune doğru çıkmadı. Buradakiler ne olduğu ve ne öğrendiğimle birlikte duruyor.',
    files: [
      { file: 'numune_01.txt', what: FILL, lesson: FILL },
      { file: 'numune_02.txt', what: FILL, lesson: FILL },
      { file: 'numune_03.txt', what: FILL, lesson: FILL },
    ],
    whatLabel: 'Ne oldu',
    lessonLabel: 'Ne öğrendim',
  },

  mail: {
    title: 'Bana yaz',
    intro: 'Kalite, proses, Ar-Ge ya da kompozit malzeme pozisyonları için konuşmaya açığım.',
    name: 'Adın',
    from: 'E-posta adresin',
    subject: 'Konu',
    body: 'Mesaj',
    send: 'E-posta uygulamasında aç',
    note: 'Form hiçbir şey kaydetmez; mesajın senin e-posta uygulamanda hazır açılır.',
  },

  preview: {
    download: 'PDF indir',
    page: 'Sayfa',
    dlTitle: 'CV’yi indir',
    dlIntro: 'İndirmeden önce adını yazar mısın? CV’mi kimlerin indirdiğini görmek istiyorum.',
    dlName: 'Ad Soyad',
    dlCompany: 'Şirket (isteğe bağlı)',
    dlKvkk: 'Adın ve şirketin yalnızca CV’mi kimlerin indirdiğini görmem için saklanır; başka amaçla kullanılmaz, kimseyle paylaşılmaz (KVKK).',
    dlGo: 'İndir',
    dlCancel: 'Vazgeç',
    dlBusy: 'Hazırlanıyor…',
  },

  polywa: {
    lead: 'Polywa, polimer laboratuvarı ve üretim hattı için bir cep uygulaması. Formüller, standartlar ve kaynaklı malzeme verisi tek yerde.',
    cta: 'polywa’ya git',
    why: 'Neden yazdım',
    whyText: 'Sahada ihtiyaç duyduğum araçları zaten tek tek yazıyordum. Polywa, bunları başka mühendislerin de kullanabileceği bir yere toplama denemesi.',
  },

  profile: [
    ['Model', 'Polimer Malzeme Mühendisi'],
    ['İşlemci', '4 ekstrüzyon hattı'],
    ['Bellek', 'PP · ABS · PA · cam elyaf · mineral dolgu'],
    ['Sensörler', 'MFI · DSC · FTIR · mekanik · termal'],
    ['Seri no', 'BTÜ 2020–2025'],
    ['Konum', 'Bursa, Türkiye'],
    ['Güncelleme', 'CATIA, IELTS ve işaret dili indiriliyor…'],
  ] as [string, string][],

  terminal: {
    welcome: 'aziz@lab · Türkçe',
    hint: 'Komut listesi için help yaz.',
    help: [
      ['whoami', 'kim olduğum'],
      ['skills', 'malzemeler, testler, yazılım'],
      ['experience', 'iş deneyimi'],
      ['education', 'eğitim'],
      ['projects', 'projeler'],
      ['learning', 'şu an öğrendiklerim'],
      ['contact', 'iletişim'],
      ['open <uygulama>', 'pencere aç: projects, dsc, notes, cv, polywa, mail'],
      ['lang en', 'dili değiştir'],
      ['classic', 'klasik CV görünümü'],
      ['clear', 'ekranı temizle'],
    ] as [string, string][],
    notFound: (c: string) => `komut bulunamadı: ${c}. help yazabilirsin.`,
    sudo: 'sudo: kalite onayı olmadan yetki yükseltilemez.',
    opening: (a: string) => `${a} açılıyor…`,
    placeholder: 'komut yaz',
  },

  dsc: {
    title: 'DSC Analyzer',
    sample: 'Numune: geri dönüşüm PP granül, 2. ısıtma, 10 K/dk, N₂',
    demo: 'Temsili veri. Gerçek ölçüm ya da müşteri verisi değil.',
    pick: 'Pik seç',
    range: 'İntegral sınırları',
    drag: 'Grafikteki iki tutamacı sürükleyerek integral aralığını değiştir.',
    peak: 'Pik sıcaklığı',
    onset: 'Başlangıç (onset)',
    enthalpy: 'Erime entalpisi ΔHm',
    ref: 'ΔH°m (%100 kristal)',
    cryst: 'Kristallik Xc',
    formula: 'Xc = ΔHm / ΔH°m × 100',
    refSrc: 'ΔH°m literatür değeri: Wunderlich, Thermal Analysis of Polymeric Materials (2005).',
    export: 'Sonucu CSV indir',
    flag: 'Eğride PP erimesinden önce ikinci bir erime var (~128 °C). Bu, geri dönüşüm PP’de PE kalıntısının tipik izi: yabancı polimer kontrolü önerilir.',
    peaks: { pe: 'PE pikleri (~128 °C)', pp: 'PP piki (~163 °C)' },
    axisX: 'Sıcaklık (°C)',
    axisY: 'Isı akışı (W/g, endo ↓)',
  },
};

export type Content = typeof tr;

const en: Content = {
  name: 'Aziz Ahmet Biçer',
  role: 'Polymer Materials Engineer',
  now: 'Quality Engineer · Burpol',
  place: 'Bursa, Türkiye',
  thesis: 'A materials engineer who measures in the lab, runs lines on the floor and writes the tools he needs himself.',
  proof: [
    ['4', 'extrusion lines whose quality I own'],
    ['MFI · DSC · FTIR', 'the tests I run every day'],
    ['4 + 1', 'plant tools I wrote + Polywa'],
  ],
  ui: {
    skip: 'Skip',
    booting: 'Preparing the desktop',
    classic: 'Classic view',
    classicHint: 'One-page CV, quick to scan',
    desktopView: 'Desktop view',
    lang: 'TR',
    langName: 'Türkçe',
    close: 'Close',
    minimize: 'Minimise',
    zoom: 'Zoom',
    open: 'Open',
    home: 'Home screen',
    swipeHint: 'Swipe up to close',
    openDsc: 'Open the DSC demo',
    openCv: 'Open the CV',
    closeAll: 'Close all windows',
    about: 'About this profile',
    desk: 'Desktop',
    dockLabel: 'Apps',
    iconsLabel: 'Desktop files',
    widgetTag: 'SPECIMEN LABEL · AB-01',
    keyboard: 'Keyboard: Tab to move, Enter to open, Esc to close a window.',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  apps: {
    projects: 'Projects',
    terminal: 'Terminal',
    dsc: 'DSC Analyzer',
    notes: 'Notes',
    preview: 'Resume.pdf',
    polywa: 'Polywa',
    mail: 'Mail',
    activity: 'Learning',
    trash: 'Trash',
    profile: 'About this profile',
  },
  projects: [
    {
      id: 'dsc',
      name: 'DSC peak and enthalpy analysis',
      kind: 'In-house app · Burpol',
      when: '2025–',
      problem: 'I verify the composition of incoming PP by DSC before production approval. Working out composition and crystallinity from the peak temperature and enthalpy read off the instrument was done by hand.',
      did: [
        'I wrote a desktop app that calculates composition and crystallinity from peak temperature and enthalpy.',
        'Temperature range → material matches and calibration are editable in settings.',
        'Results go into an analysis history and export to Excel and PDF reports.',
      ],
      changed: [`Time per analysis: ${FILL}`, 'The result reads directly as a composition (e.g. 98% PP · 2% PE).', 'The DSC Analyzer on this site is a web demo of it, running on representative data.'],
      tags: ['DSC', 'ISO 11357', 'crystallinity', 'Excel/PDF export'],
      shots: [{ caption: `App screenshot: ${FILL}` }],
    },
    {
      id: 'ash',
      name: 'Ash / filler content tracker',
      kind: 'In-house app · Burpol',
      when: '2025–',
      problem: 'Ash and filler measurements in the quality lab were kept in a paper notebook, and furnace time was tracked from memory.',
      did: [
        'I wrote a single-file offline app that moves the measurements onto the computer.',
        'Ash % = (after burning − empty crucible) / sample × 100 is calculated on entry (ISO 3451).',
        'Shifts are told apart by row colour; a machine filter (M1, M2…) narrows the history.',
        'Furnace timer: yellow warning at 35–40 minutes, red above 40 minutes.',
      ],
      changed: [`Measurements moved off paper: ${FILL}`, 'Past results can be searched by machine and shift.'],
      tags: ['ISO 3451', 'offline', 'shift log'],
      shots: [{ caption: `App screenshot: ${FILL}` }],
    },
    {
      id: 'pallet',
      name: 'Pallet and lot tracker',
      kind: 'In-house app · Burpol',
      when: '2025–',
      problem: 'For PP shipments the last pallet number sent was kept by hand in Notepad, and lists on different computers could disagree.',
      did: ['I wrote a small tracker that runs from a shared folder in its own window.', 'Date-based lot rule: the counter restarts at 1 for a new lot.'],
      changed: ['Every computer in the plant sees the same list.', `Shipments handled per month: ${FILL}`],
      tags: ['lot rule', 'shared folder'],
      shots: [{ caption: `App screenshot: ${FILL}` }],
    },
    {
      id: 'blend',
      name: 'Blend work order automation',
      kind: 'Excel automation · Burpol',
      when: '2025–',
      problem: 'The blend work order form was filled in by copying rows out of the production Excel file by hand.',
      did: [
        'I built a workbook that fills the form from the rows you select and copy.',
        'Customer, lot and pallet numbers fill in by themselves; kg is calculated from the number of pallets pasted.',
        'The form is laid out for black-and-white printing.',
      ],
      changed: ['The manual copy-paste step is gone.', `Time saved per work order: ${FILL}`],
      tags: ['Excel', 'work order'],
      shots: [{ caption: `Form image: ${FILL}` }],
    },
    {
      id: 'tubitak',
      name: 'Linseed oil in PC/ABS',
      kind: 'TÜBİTAK 2209-B · project lead',
      when: '2023–2025',
      problem: 'Improving the processability and energy efficiency of PC/ABS parts: how does linseed oil change the properties of PC/ABS systems?',
      did: [
        'I ran the project during my R&D internship at Demo Plastik and continued it as my graduation project.',
        'Surface morphology by SEM, thermal behaviour by DSC and TGA, chemical structure by FTIR.',
        'Mechanical performance by tensile and impact tests.',
      ],
      changed: [`Findings: ${FILL}`, `Report or publication link: ${FILL}`],
      tags: ['PC/ABS', 'SEM', 'DSC', 'TGA', 'FTIR', 'ISO 527', 'impact'],
      shots: [{ caption: `SEM image or chart: ${FILL}` }],
    },
    {
      id: 'polywa',
      name: 'Polywa',
      kind: 'Web + mobile app · in development',
      when: '2026–',
      problem: 'Polymer data such as Tg, Tm and MFR is scattered and often unsourced, and lab calculations are done without the formula or the standard written down.',
      did: [
        'I am building a Turkish/English polymer engineering platform: materials library, test methods, defect guide, calculators.',
        'Rule: no unsourced value. Every value comes with its source, standard and conditions.',
        'Web: Next.js. Mobile: Flutter. Database: Supabase.',
      ],
      changed: ['The web version is live; the mobile app is in development.', `Users: ${FILL}`],
      tags: ['Next.js', 'Flutter', 'Supabase', 'TR/EN'],
      shots: [
        { src: '/app/home.webp', caption: 'Home screen' },
        { src: '/app/calc-mfr.webp', caption: 'MFR calculation with its steps' },
        { src: '/app/test-mfi.webp', caption: 'MFI test method page' },
      ],
      link: { href: LINKS.polywa, label: 'polywa.vercel.app' },
    },
  ],
  jobs: [
    {
      title: 'Quality Engineer',
      org: 'Burpol Polimer Plastik',
      when: 'Oct 2025 – present',
      place: 'Bursa',
      points: [
        'Responsible for the quality of material made on four extrusion lines: recycled PP, ABS and PA compounds, glass-fibre-reinforced and mineral-filled systems.',
        'MFI (ISO 1133), density (ISO 1183), ash (ISO 3451), Shore D (ISO 868), Izod (ISO 180), tensile (ISO 527), three-point bending (ISO 178) and colour measurement.',
        'I mould test specimens by injection to the relevant standards.',
        'I decide which additives to add or remove from the results and, when needed, correct the recipe to the customer’s requirements.',
        'I check incoming PP for foreign polymers (PE, PA) and metal, and verify its composition by DSC before production approval.',
        'I write small in-house apps for the lab and for shipping.',
      ],
    },
    {
      title: 'R&D Intern (long-term)',
      org: 'Demo Plastik',
      when: 'Aug 2023 – Jan 2024',
      place: 'Bursa',
      points: [
        'Led a TÜBİTAK 2209-B project: the effect of linseed oil on PC/ABS systems.',
        'Studied injection moulding and extrusion and listed improvement opportunities.',
        'Ran MFI, flammability, ash and density tests on incoming material.',
        'Designed and ran plasma surface-treatment trials for coating adhesion; measured surface energy.',
        'Patent searches and literature reviews.',
      ],
    },
  ],
  education: [{ title: 'B.Sc. Polymer Materials Engineering', org: 'Bursa Technical University', when: 'Sep 2020 – Feb 2025', note: 'Graduation project: continuation of the TÜBİTAK 2209-B study.' }],
  skills: [
    ['Materials', ['Recycled PP', 'ABS compounds', 'PA compounds', 'PC/ABS', 'Glass-fibre-reinforced systems', 'Mineral-filled systems']],
    ['Test methods', ['MFI', 'DSC', 'FTIR', 'TGA', 'SEM', 'Tensile', 'Three-point bending', 'Izod impact', 'Shore D', 'Density', 'Ash / filler', 'Colour']],
    ['Process', ['Extrusion', 'Moulding test specimens', 'Plasma surface treatment', 'Raw-material qualification']],
    ['Software', ['In-house desktop apps', 'Excel automation', 'Next.js', 'Flutter', 'SolidWorks (academic)']],
  ],
  interests: ['R&D', 'Materials development', 'Composites', 'Advanced materials', 'Automotive', 'Defence'],
  learning: [
    { name: 'CATIA', goal: 'A second tool next to SolidWorks for part and mould design', stage: FILL },
    { name: 'English · IELTS', goal: 'C1', stage: FILL },
    { name: 'Sign language', goal: 'Everyday conversation', stage: FILL },
  ],
  learningStages: ['Started', 'Practising regularly', 'Exam / certificate'],
  learningNote: 'Aziz fills in the stage; no made-up percentages here.',
  languages: [['Turkish', 'Native'], ['English', 'Professional working proficiency · aiming for C1 (IELTS)']],
  notes: {
    mediumTitle: 'Medium articles',
    mediumIntro: 'I write technical articles on engineering and technology.',
    posts: [FILL, FILL, FILL],
    items: [
      {
        title: 'Standards that stay open on my desk',
        date: '2026',
        body: ['ISO 1133 — MFR/MVR', 'ISO 1183 — density', 'ISO 3451 — ash', 'ISO 868 — Shore hardness', 'ISO 180 — Izod impact', 'ISO 527 — tensile', 'ISO 178 — flexural', 'ISO 11357 — DSC'],
      },
      {
        title: 'What I look at in incoming inspection',
        date: '2026',
        body: ['Foreign polymer in recycled PP: is there a second melting peak next to the PP peak in DSC?', 'Metal contamination.', 'MFI and ash: is the lot consistent with earlier lots?'],
      },
    ],
  },
  trash: {
    folder: 'Failed first specimens',
    intro: 'Not every specimen came out right. These stay here with what happened and what I learned.',
    files: [
      { file: 'specimen_01.txt', what: FILL, lesson: FILL },
      { file: 'specimen_02.txt', what: FILL, lesson: FILL },
      { file: 'specimen_03.txt', what: FILL, lesson: FILL },
    ],
    whatLabel: 'What happened',
    lessonLabel: 'What I learned',
  },
  mail: {
    title: 'Write to me',
    intro: 'Open to talking about quality, process, R&D or composite materials roles.',
    name: 'Your name',
    from: 'Your email',
    subject: 'Subject',
    body: 'Message',
    send: 'Open in my mail app',
    note: 'The form stores nothing; your message opens ready in your own mail app.',
  },
  preview: {
    download: 'Download PDF',
    page: 'Page',
    dlTitle: 'Download the CV',
    dlIntro: 'Could you tell me your name first? I’d like to know who downloads my CV.',
    dlName: 'Full name',
    dlCompany: 'Company (optional)',
    dlKvkk: 'Your name and company are kept only so I can see who downloaded my CV; they are not used for anything else or shared.',
    dlGo: 'Download',
    dlCancel: 'Cancel',
    dlBusy: 'Preparing…',
  },
  polywa: {
    lead: 'Polywa is a pocket app for the polymer lab and the production line: formulas, standards and sourced material data in one place.',
    cta: 'Go to Polywa',
    why: 'Why I built it',
    whyText: 'I was already writing the tools I needed on the floor one by one. Polywa is an attempt to put them where other engineers can use them too.',
  },
  profile: [
    ['Model', 'Polymer Materials Engineer'],
    ['Processor', '4 extrusion lines'],
    ['Memory', 'PP · ABS · PA · glass fibre · mineral fill'],
    ['Sensors', 'MFI · DSC · FTIR · mechanical · thermal'],
    ['Serial', 'BTU 2020–2025'],
    ['Location', 'Bursa, Türkiye'],
    ['Update', 'Downloading CATIA, IELTS and sign language…'],
  ],
  terminal: {
    welcome: 'aziz@lab · English',
    hint: 'Type help for the list of commands.',
    help: [
      ['whoami', 'who I am'],
      ['skills', 'materials, tests, software'],
      ['experience', 'work experience'],
      ['education', 'education'],
      ['projects', 'projects'],
      ['learning', 'what I am learning now'],
      ['contact', 'contact'],
      ['open <app>', 'open a window: projects, dsc, notes, cv, polywa, mail'],
      ['lang tr', 'switch language'],
      ['classic', 'classic CV view'],
      ['clear', 'clear the screen'],
    ],
    notFound: (c: string) => `command not found: ${c}. Try help.`,
    sudo: 'sudo: privileges can’t be raised without a quality sign-off.',
    opening: (a: string) => `opening ${a}…`,
    placeholder: 'type a command',
  },
  dsc: {
    title: 'DSC Analyzer',
    sample: 'Sample: recycled PP pellets, 2nd heating, 10 K/min, N₂',
    demo: 'Representative data. Not a real measurement or customer data.',
    pick: 'Pick a peak',
    range: 'Integration limits',
    drag: 'Drag the two handles on the chart to change the integration range.',
    peak: 'Peak temperature',
    onset: 'Onset',
    enthalpy: 'Melting enthalpy ΔHm',
    ref: 'ΔH°m (100 % crystalline)',
    cryst: 'Crystallinity Xc',
    formula: 'Xc = ΔHm / ΔH°m × 100',
    refSrc: 'ΔH°m literature value: Wunderlich, Thermal Analysis of Polymeric Materials (2005).',
    export: 'Download result as CSV',
    flag: 'There is a second melt before the PP melt (~128 °C), the typical trace of PE left in recycled PP: check for a foreign polymer.',
    peaks: { pe: 'PE peak (~128 °C)', pp: 'PP peak (~163 °C)' },
    axisX: 'Temperature (°C)',
    axisY: 'Heat flow (W/g, endo ↓)',
  },
};

export const CONTENT: Record<Lang, Content> = { tr, en };
