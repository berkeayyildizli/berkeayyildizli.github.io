/* Turkish and English. The English text lives in index.html; the Turkish text is below,
   matched by each element's data-t. The choice is remembered, and ?lang=tr opens the site in Turkish. */
(() => {
  const TR = {
    'skip': 'Deneyime geç',
    'nav.about': 'Hakkımda',
    'nav.work': 'Deneyim',
    'nav.research': 'Araştırma',
    'nav.projects': 'Projeler',
    'nav.contact': 'İletişim',
    'role': '<span>Bilgisayar Mühendisi</span> <span>&amp; AI Araştırmacısı</span>',
    'about.lead': 'Vodafone’da full-stack mühendisim, Koç Üniversitesi’nde yüksek lisans yapıyorum.',
    'about.1': 'Sabancı Üniversitesi’nden mezun olduktan sonra Vodafone’a katıldım. Mobil uygulamanın arka tarafında başladım, şimdi insanların internetten müşteri olduğu dijital müşteri kazanımı web kanalındayım. KUIS Yapay Zekâ Merkezi’nde de finans için federe öğrenme araştırıyorum: bankalar, müşteri verilerini paylaşmadan ortak bir modeli nasıl eğitebilir?',
    'about.2': 'En sevdiğim yer ikisinin buluştuğu nokta: insanların her gün kullandığı ürünler ve onlardan öğrenen modeller.',
    'cv': 'CV’yi indir',
    'mail': 'E-posta gönder',
    'work': 'Deneyim',
    'vf.when': 'Temmuz 2025’ten bugüne',
    'vf.pos': 'Full-stack Yazılım Mühendisi',
    'vf.what': 'İnsanların internetten Vodafone müşterisi olduğu dijital müşteri kazanımı web kanalında çalışıyor, numara taşıma ve SIM kart teslimatı adımlarının geliştirilmesine katkı veriyorum. Öncesinde Vodafone Yanımda mobil uygulamasının arkasındaki Java ve Spring mikroservislerini geliştirdim, Java ve Spring sürüm yükseltmelerine destek verdim, teknik çalışmaları mühendislik yöneticilerine ve üst düzey paydaşlara sundum.',
    'su.when': 'Ekim 2024 – Ocak 2025',
    'su.name': 'Sabancı Üniversitesi',
    'su.pos': 'Ders Asistanı',
    'su.what': 'CS303 dijital mantık dersinde haftalık ofis saatleri, iki haftada bir yapılan laboratuvarlar, tekrar oturumları ve sınav değerlendirmesiyle öğrencilere destek oldum.',
    'tf.when': 'Temmuz – Eylül 2024',
    'tf.pos': 'Bilgi Teknolojileri Stajyeri',
    'tf.what': 'Android akıllı saatler için Connected Operator uygulamasını geliştirdim. Arka tarafında Java, Spring ve Oracle DB var.',
    'it.when': 'Haziran – Temmuz 2024',
    'it.pos': 'Yazılım Mühendisi Stajyeri',
    'it.what': 'Bir ekiple birlikte Azure AI Studio, Python ve React kullanarak bir yapay zekâ yatırım asistanı geliştirdim.',
    'edu': 'Eğitim',
    'ku.name': 'Koç Üniversitesi',
    'ku.meta': 'Bilgisayar Bilimi ve Mühendisliği, yüksek lisans<br>Eylül 2025 – Haziran 2027',
    'ku.text': 'Not ortalaması 3,65. Finans için makine öğrenmesi ve federe öğrenme üzerine araştırma yapıyorum.',
    'sb.name': 'Sabancı Üniversitesi',
    'sb.meta': 'Bilgisayar Bilimi ve Mühendisliği, lisans<br>Eylül 2021 – Haziran 2025',
    'sb.text': 'Not ortalaması 3,14, onur öğrencisi olarak mezun oldum. Karar ve Davranış yandalında psikoloji, örgütsel davranış ve çatışma çözümü dersleri aldım.',
    'sk.1': 'Programlama dilleri',
    'sk.2': 'Framework’ler ve araçlar',
    'sk.3': 'Veri tabanları',
    'res': 'Araştırma',
    'fl.name': 'Finans için federe öğrenme',
    'fl.text': 'Yüksek lisans araştırmam dolandırıcılık tespiti ve kredi skorlama üzerine. Federe öğrenmede her kurum verisini kendinde tutar, dışarıya yalnızca model güncellemeleri çıkar. KKB ve KUIS Yapay Zekâ Merkezi ile finansta gizliliği koruyan yapay zekâ üzerine çalışıyorum.',
    'de.name': '3B yazıcıyla üretilen metalde kusur bulmak',
    'de.text': 'Lazerle basılan metal parçaların içinde küçük gözenekler gizlenebilir. Bitirme projemizde bunları bulmak için üretim sürecinin termal görüntülerini kullandık. 1.564 karenin yaklaşık %4,5’inde kusur vardı. Karşılaştırdığımız modeller içinde en iyi sonucu 0,89 F1 skoruyla Random Forest verdi.',
    'de.paper': 'Makaleyi oku',
    'de.code': 'Koda bak',
    'pro': 'Projeler',
    'p1': 'Altı kişilik bir ekiple yaptığımız çevrim içi giyim mağazası. Scrum Master bendim; sprintleri planladım ve teslimatı koordine ettim.',
    'p2': 'FPGA kartında çalışan, donanım seviyesinde yazılmış dijital bir buz hokeyi oyunu.',
    'p3n': 'URL kısaltıcı',
    'p3': 'Üç kişilik bir ekiple Google Cloud üzerinde kısa bağlantılar: Kubernetes’te çalışan bir yönlendirme API’si ve bağlantıları üreten bir bulut fonksiyonu.',
    'p4': 'Dört kişilik bir ekiple geliştirdiğimiz, kendi arka ucu olan bir Android döviz çevirici.',
    'p5n': 'Hata önem derecesi tahmini',
    'p5': 'Bir yazılım hatasının ne kadar ciddi olduğunu yazılı açıklamasından tahmin eder. Beş kişilik ekipte modeller üzerinde çalıştım.',
    'more': 'GitHub’daki tüm projelerim',
    'con': 'İletişim',
    'con.text': 'İş, araştırma ya da burada gördüğün herhangi bir şey için bana yazabilirsin.',
    'back': 'Martılara dön',
  };
  const TITLE = { tr: 'Berke Ayyıldızlı, Bilgisayar Mühendisi & AI Araştırmacısı', en: document.title };
  const LABELS = [ /* names read out by screen readers */
    ['.top nav', 'Bölümler', 'Sections'],
    ['.lang', 'Dil', 'Language'],
    ['.about', 'Hakkımda', 'About'],
  ];

  const root = document.documentElement;
  const nodes = [...document.querySelectorAll('[data-t]')];
  const en = new Map(nodes.map(n => [n, n.innerHTML]));
  const buttons = [...document.querySelectorAll('.lang button')];

  function show(lang) {
    root.lang = lang;
    document.title = TITLE[lang];
    for (const n of nodes) n.innerHTML = lang === 'tr' ? TR[n.dataset.t] : en.get(n);
    for (const n of document.querySelectorAll('[data-only]')) n.hidden = n.dataset.only !== lang;
    for (const [where, tr, eng] of LABELS) document.querySelector(where).setAttribute('aria-label', lang === 'tr' ? tr : eng);
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.lang === lang);
    dispatchEvent(new Event('langchange')); /* the scene and the timeline measure the text again */
  }

  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch { /* storage is off: the choice lasts for this visit */ }
  const asked = new URLSearchParams(location.search).get('lang');
  const first = [asked, saved].find(l => l === 'tr' || l === 'en');
  if (first === 'tr') show('tr');

  for (const b of buttons) {
    b.addEventListener('click', () => {
      if (root.lang === b.dataset.lang) return;
      show(b.dataset.lang);
      try { localStorage.setItem('lang', b.dataset.lang); } catch { /* same as above */ }
    });
  }
})();
