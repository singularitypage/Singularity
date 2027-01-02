/* Singularity — official one-page experience. Original interactive systems, no dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LANGS = ["ru", "en", "pl", "uk", "be", "es", "de", "fr", "it", "pt", "nl", "tr", "id", "vi", "hi", "ar", "zh", "ja", "ko"];
  var state = { lang: LANGS.indexOf(root.dataset.lang) >= 0 ? root.dataset.lang : 'ru', menuOpen: false, langOpen: false };
  var COPY = {
    ru: {
      title: 'Сингулярность — официальный сайт',
      menuOpen: 'Открыть меню', menuClose: 'Закрыть меню', menuLabel: 'Навигация по сайту',
      langLabel: 'Выбор языка', progress: 'Прогресс чтения',
      ostLabel: "Официальный саундтрек", play: 'Включить саундтрек', pause: 'Поставить саундтрек на паузу',
      next: 'Следующий трек', volume: 'Громкость саундтрека',
      tracks: ['Сингулярность · главная тема', 'Виктория · ночной город'],
      handLabel: "Активировать гравитационную пушку", verbsLabel: 'Темы цикла и связанные истории',
      parallaxLabel: 'Сингулярность 2: Параллакс'
    },
    en: {
      title: 'Singularity — Official Website',
      menuOpen: 'Open menu', menuClose: 'Close menu', menuLabel: 'Site navigation',
      langLabel: 'Choose language', progress: 'Reading progress',
      ostLabel: "Official soundtrack", play: 'Play soundtrack', pause: 'Pause soundtrack',
      next: 'Next track', volume: 'Soundtrack volume',
      tracks: ['Singularity · Main Theme', 'Victoria · Night City'],
      handLabel: "Activate gravity gun", verbsLabel: 'Themes of the cycle and related stories',
      parallaxLabel: 'Singularity 2: Parallax'
    },
    pl: {
      title: 'Singularność — oficjalna strona',
      menuOpen: 'Otwórz menu', menuClose: 'Zamknij menu', menuLabel: 'Nawigacja po stronie',
      langLabel: 'Wybór języka', progress: 'Postęp czytania',
      ostLabel: "Oficjalna ścieżka dźwiękowa", play: 'Włącz ścieżkę dźwiękową', pause: 'Wstrzymaj ścieżkę dźwiękową',
      next: 'Następny utwór', volume: 'Głośność ścieżki dźwiękowej',
      tracks: ['Singularność · motyw główny', 'Wiktoria · nocne miasto'],
      handLabel: "Aktywuj działo grawitacyjne", verbsLabel: 'Motywy cyklu i powiązane historie',
      parallaxLabel: 'Singularność 2: Paralaksa'
    },
    uk: {
      title: 'Сингулярність — офіційний сайт',
      menuOpen: 'Відкрити меню', menuClose: 'Закрити меню', menuLabel: 'Навігація сайтом',
      langLabel: 'Вибір мови', progress: 'Прогрес читання',
      ostLabel: "Офіційний саундтрек", play: 'Увімкнути саундтрек', pause: 'Поставити саундтрек на паузу',
      next: 'Наступний трек', volume: 'Гучність саундтреку',
      tracks: ['Сингулярність · головна тема', 'Вікторія · нічне місто'],
      handLabel: "Активувати гравітаційну гармату", verbsLabel: 'Теми циклу та пов’язані історії',
      parallaxLabel: 'Сингулярність 2: Паралакс'
    },
    be: {
      title: 'Сінгулярнасць — афіцыйны сайт',
      menuOpen: 'Адкрыць меню', menuClose: 'Закрыць меню', menuLabel: 'Навігацыя па сайце',
      langLabel: 'Выбар мовы', progress: 'Прагрэс чытання',
      ostLabel: "Афіцыйны саўндтрэк", play: 'Уключыць саўндтрэк', pause: 'Паставіць саўндтрэк на паўзу',
      next: 'Наступны трэк', volume: 'Гучнасць саўндтрэка',
      tracks: ['Сінгулярнасць · галоўная тэма', 'Вікторыя · начны горад'],
      handLabel: "Актываваць гравітацыйную гармату", verbsLabel: 'Тэмы цыклу і звязаныя гісторыі',
      parallaxLabel: 'Сінгулярнасць 2: Паралакс'
    },
    es: {
      title: "Singularidad — Sitio web oficial",
      menuOpen: "abrir menú", menuClose: "Cerrar menú", menuLabel: "Navegación del sitio",
      langLabel: "Elige idioma", progress: "Progreso de lectura",
      ostLabel: "Banda sonora oficial", play: "Reproducir banda sonora", pause: "Pausar banda sonora",
      next: "Siguiente pista", volume: "Volumen de la banda sonora",
      tracks: ["Singularidad · Tema principal", "Victoria · Ciudad Nocturna"],
      handLabel: "Activar pistola de gravedad", verbsLabel: "Temas del ciclo e historias relacionadas.",
      parallaxLabel: "Singularidad 2: Paralaje"
    },
    de: {
      title: "Singularität – Offizielle Website",
      menuOpen: "Menü öffnen", menuClose: "Menü schließen", menuLabel: "Site-Navigation",
      langLabel: "Sprache wählen", progress: "Lesefortschritt",
      ostLabel: "Offizieller Soundtrack", play: "Soundtrack abspielen", pause: "Soundtrack anhalten",
      next: "Nächster Titel", volume: "Soundtrack-Lautstärke",
      tracks: ["Singularität · Hauptthema", "Victoria · Nachtstadt"],
      handLabel: "Schwerkraftpistole aktivieren", verbsLabel: "Themen des Zyklus und verwandte Geschichten",
      parallaxLabel: "Singularität 2: Parallaxe"
    },
    fr: {
      title: "Singularité — Site officiel",
      menuOpen: "Ouvrir le menu", menuClose: "Fermer le menu", menuLabel: "Navigation sur les sites",
      langLabel: "Choisir la langue", progress: "Progression de la lecture",
      ostLabel: "Bande originale officielle", play: "Jouer la bande-son", pause: "Mettre la bande-son en pause",
      next: "Piste suivante", volume: "Volume de la bande son",
      tracks: ["Singularité · Thème principal", "Victoria · Ville de nuit"],
      handLabel: "Activer le pistolet à gravité", verbsLabel: "Thèmes du cycle et histoires associées",
      parallaxLabel: "Singularité 2 : Parallaxe"
    },
    it: {
      title: "Singolarità — Sito ufficiale",
      menuOpen: "Apri il menu", menuClose: "Chiudi menù", menuLabel: "Navigazione del sito",
      langLabel: "Scegli la lingua", progress: "Progresso della lettura",
      ostLabel: "Colonna sonora ufficiale", play: "Riproduci la colonna sonora", pause: "Metti in pausa la colonna sonora",
      next: "Traccia successiva", volume: "Volume della colonna sonora",
      tracks: ["Singolarità · Tema principale", "Victoria · Città Notturna"],
      handLabel: "Attiva la pistola gravitazionale", verbsLabel: "Temi del ciclo e storie correlate",
      parallaxLabel: "Singolarità 2: Parallasse"
    },
    pt: {
      title: "Singularidade — Site Oficial",
      menuOpen: "Abrir menu", menuClose: "Fechar menu", menuLabel: "Navegação no site",
      langLabel: "Escolha o idioma", progress: "Progresso da leitura",
      ostLabel: "Trilha sonora oficial", play: "Reproduzir trilha sonora", pause: "Pausar trilha sonora",
      next: "Próxima faixa", volume: "Volume da trilha sonora",
      tracks: ["Singularidade · Tema Principal", "Victoria · Cidade Noturna"],
      handLabel: "Ativar arma de gravidade", verbsLabel: "Temas do ciclo e histórias relacionadas",
      parallaxLabel: "Singularidade 2: Paralaxe"
    },
    nl: {
      title: "Singulariteit — Officiële website",
      menuOpen: "Menu openen", menuClose: "Menu sluiten", menuLabel: "Sitenavigatie",
      langLabel: "Kies taal", progress: "Vooruitgang lezen",
      ostLabel: "Officiële soundtrack", play: "Speel soundtrack af", pause: "Pauzeer de soundtrack",
      next: "Volgende nummer", volume: "Soundtrackvolume",
      tracks: ["Singulariteit · Hoofdthema", "Victoria · Nachtstad"],
      handLabel: "Activeer het zwaartekrachtpistool", verbsLabel: "Thema's van de cyclus en aanverwante verhalen",
      parallaxLabel: "Singulariteit 2: Parallax"
    },
    tr: {
      title: "Tekillik — Resmi Web Sitesi",
      menuOpen: "Menüyü aç", menuClose: "Menüyü kapat", menuLabel: "Sitede gezinme",
      langLabel: "Dil seçin", progress: "Okuma ilerlemesi",
      ostLabel: "Resmî film müziği", play: "Film müziğini çal", pause: "Film müziğini duraklat",
      next: "Sonraki parça", volume: "Film müziği ses düzeyi",
      tracks: ["Tekillik · Ana Tema", "Victoria · Gece Şehri"],
      handLabel: "Yerçekimi tabancasını etkinleştir", verbsLabel: "Döngünün temaları ve ilgili hikayeler",
      parallaxLabel: "Tekillik 2: Paralaks"
    },
    id: {
      title: "Singularitas — Situs Resmi",
      menuOpen: "Buka menunya", menuClose: "Tutup menunya", menuLabel: "Navigasi situs",
      langLabel: "Pilih bahasa", progress: "Kemajuan membaca",
      ostLabel: "Soundtrack resmi", play: "Putar soundtrack", pause: "Jeda soundtrack",
      next: "Lagu berikutnya", volume: "Volume trek suara",
      tracks: ["Singularitas · Tema Utama", "Victoria · Kota Malam"],
      handLabel: "Aktifkan senjata gravitasi", verbsLabel: "Tema siklus dan cerita terkait",
      parallaxLabel: "Singularitas 2: Paralaks"
    },
    vi: {
      title: "Điểm kỳ dị — Trang web chính thức",
      menuOpen: "Mở trình đơn", menuClose: "Đóng trình đơn", menuLabel: "Điều hướng trang web",
      langLabel: "Chọn ngôn ngữ", progress: "Tiến trình đọc",
      ostLabel: "Nhạc phim chính thức", play: "Phát nhạc phim", pause: "Tạm dừng nhạc phim",
      next: "Bài hát tiếp theo", volume: "Âm lượng nhạc phim",
      tracks: ["Điểm kỳ dị · Chủ đề chính", "Victoria · Thành phố về đêm"],
      handLabel: "Kích hoạt súng trọng lực", verbsLabel: "Chủ đề của chu kỳ và những câu chuyện liên quan",
      parallaxLabel: "Điểm kỳ dị 2: Thị sai"
    },
    hi: {
      title: "विलक्षणता - आधिकारिक वेबसाइट",
      menuOpen: "मेनू खोलें", menuClose: "मेनू बंद करें", menuLabel: "साइट नेविगेशन",
      langLabel: "भाषा चुनें", progress: "पढ़ने की प्रगति",
      ostLabel: "आधिकारिक साउंडट्रैक", play: "साउंडट्रैक चलायें", pause: "साउंडट्रैक रोकें",
      next: "अगला ट्रैक", volume: "साउंडट्रैक वॉल्यूम",
      tracks: ["विलक्षणता · मुख्य विषयवस्तु", "विक्टोरिया · नाइट सिटी"],
      handLabel: "गुरुत्वाकर्षण बंदूक सक्रिय करें", verbsLabel: "चक्र के विषय और संबंधित कहानियाँ",
      parallaxLabel: "विलक्षणता 2: लंबन"
    },
    ar: {
      title: "التفرد – الموقع الرسمي",
      menuOpen: "فتح القائمة", menuClose: "إغلاق القائمة", menuLabel: "التنقل في الموقع",
      langLabel: "اختر اللغة", progress: "تقدم القراءة",
      ostLabel: "الموسيقى التصويرية الرسمية", play: "تشغيل الموسيقى التصويرية", pause: "إيقاف الموسيقى التصويرية مؤقتًا",
      next: "المسار التالي", volume: "حجم الموسيقى التصويرية",
      tracks: ["التفرد · الموضوع الرئيسي", "فيكتوريا · نايت سيتي"],
      handLabel: "تفعيل بندقية الجاذبية", verbsLabel: "موضوعات الدورة والقصص المرتبطة بها",
      parallaxLabel: "التفرد 2: المنظر"
    },
    zh: {
      title: "奇点 — 官方网站",
      menuOpen: "打开菜单", menuClose: "关闭菜单", menuLabel: "站点导航",
      langLabel: "选择语言", progress: "阅读进度",
      ostLabel: "官方原声带", play: "播放原声带", pause: "暂停配乐",
      next: "下一曲目", volume: "配乐音量",
      tracks: ["奇点·主旋律", "维多利亚·夜之城"],
      handLabel: "启动重力枪", verbsLabel: "该周期的主题和相关故事",
      parallaxLabel: "奇点2：视差"
    },
    ja: {
      title: "シンギュラリティ — 公式ウェブサイト",
      menuOpen: "メニューを開く", menuClose: "メニューを閉じる", menuLabel: "サイトナビゲーション",
      langLabel: "言語を選択してください", progress: "読書の進捗状況",
      ostLabel: "公式サウンドトラック", play: "サウンドトラックを再生する", pause: "サウンドトラックを一時停止する",
      next: "次のトラック", volume: "サウンドトラックの音量",
      tracks: ["シンギュラリティ・メインテーマ", "ビクトリア・ナイトシティ"],
      handLabel: "重力砲を起動する", verbsLabel: "サイクルのテーマと関連するストーリー",
      parallaxLabel: "特異点 2: 視差"
    },
    ko: {
      title: "특이점 — 공식 웹사이트",
      menuOpen: "메뉴 열기", menuClose: "메뉴 닫기", menuLabel: "사이트 탐색",
      langLabel: "언어를 선택하세요", progress: "읽기 진행 상황",
      ostLabel: "공식 사운드트랙", play: "사운드트랙 재생", pause: "사운드트랙 일시중지",
      next: "다음 트랙", volume: "사운드트랙 볼륨",
      tracks: ["특이점 · 메인 테마", "빅토리아 · 나이트 시티"],
      handLabel: "중력 총 활성화", verbsLabel: "주기의 주제와 관련 이야기",
      parallaxLabel: "특이점 2: 시차"
    }
  };
  // Repeat-one control on the main dock, available in every site language.
  var REPEAT_COPY = {
    ru: 'Повторять один трек', en: 'Repeat one track', pl: 'Powtarzaj jeden utwór', uk: 'Повторювати один трек', be: 'Паўтараць адзін трэк',
    es: 'Repetir una pista', de: 'Einen Titel wiederholen', fr: 'Répéter un titre', it: 'Ripeti un brano', pt: 'Repetir uma faixa',
    nl: 'Eén nummer herhalen', tr: 'Bir parçayı tekrarla', id: 'Ulangi satu trek', vi: 'Lặp lại một bài hát', hi: 'एक ट्रैक दोहराएं',
    ar: 'تكرار المقطع نفسه', zh: '单曲循环', ja: '1曲をリピート', ko: '한 곡 반복'
  };
  Object.keys(REPEAT_COPY).forEach(function (lang) { COPY[lang].repeatOne = REPEAT_COPY[lang]; });
  var OST_EXTRA_COPY = {
    ru:{seek:'Перемотка трека', collapse:'Свернуть плеер', expand:'Развернуть плеер'},
    en:{seek:'Seek track', collapse:'Collapse player', expand:'Expand player'},
    pl:{seek:'Przewijanie utworu', collapse:'Zwiń odtwarzacz', expand:'Rozwiń odtwarzacz'},
    uk:{seek:'Перемотування треку', collapse:'Згорнути програвач', expand:'Розгорнути програвач'},
    be:{seek:'Перамотка трэка', collapse:'Згарнуць прайгравальнік', expand:'Разгарнуць прайгравальнік'},
    es:{seek:'Avanzar pista', collapse:'Contraer reproductor', expand:'Expandir reproductor'},
    de:{seek:'Titel spulen', collapse:'Player einklappen', expand:'Player ausklappen'},
    fr:{seek:'Avancer dans le titre', collapse:'Réduire le lecteur', expand:'Développer le lecteur'},
    it:{seek:'Scorri il brano', collapse:'Comprimi lettore', expand:'Espandi lettore'},
    pt:{seek:'Avançar faixa', collapse:'Recolher player', expand:'Expandir player'},
    nl:{seek:'Nummer doorspoelen', collapse:'Speler inklappen', expand:'Speler uitklappen'},
    tr:{seek:'Parçada ilerle', collapse:'Oynatıcıyı daralt', expand:'Oynatıcıyı genişlet'},
    id:{seek:'Geser trek', collapse:'Ciutkan pemutar', expand:'Bentangkan pemutar'},
    vi:{seek:'Tua bài hát', collapse:'Thu gọn trình phát', expand:'Mở rộng trình phát'},
    hi:{seek:'ट्रैक में आगे बढ़ें', collapse:'प्लेयर संकुचित करें', expand:'प्लेयर विस्तारित करें'},
    ar:{seek:'التنقل في المقطع', collapse:'طي المشغّل', expand:'توسيع المشغّل'},
    zh:{seek:'定位曲目', collapse:'收起播放器', expand:'展开播放器'},
    ja:{seek:'曲をシーク', collapse:'プレーヤーを折りたたむ', expand:'プレーヤーを展開'},
    ko:{seek:'트랙 탐색', collapse:'플레이어 접기', expand:'플레이어 펼치기'}
  };
  Object.keys(OST_EXTRA_COPY).forEach(function (lang) { if (COPY[lang]) { COPY[lang].seek = OST_EXTRA_COPY[lang].seek; COPY[lang].collapse = OST_EXTRA_COPY[lang].collapse; COPY[lang].expand = OST_EXTRA_COPY[lang].expand; } });
  function copy() { return COPY[state.lang]; }

  // ── Soft snow on desktop only. Phones skip the 25 composited flakes entirely.
  var snow = $('.snowfall');
  if (snow && !reduceMotion) {
    var count = window.innerWidth < 721 ? 0 : (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 16 : 26);
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var flake = document.createElement('i');
      flake.className = 'snowflake';
      flake.style.setProperty('--x', (Math.random() * 104 - 2).toFixed(2) + 'vw');
      flake.style.setProperty('--s', (1.4 + Math.random() * 4.2).toFixed(2) + 'px');
      flake.style.setProperty('--o', (.22 + Math.random() * .58).toFixed(2));
      flake.style.setProperty('--dur', (13 + Math.random() * 18).toFixed(1) + 's');
      flake.style.setProperty('--delay', (-Math.random() * 28).toFixed(1) + 's');
      flake.style.setProperty('--drift', (Math.random() * 210 - 105).toFixed(0) + 'px');
      flake.style.setProperty('--spin', (Math.random() * 380 - 190).toFixed(0) + 'deg');
      frag.appendChild(flake);
    }
    snow.appendChild(frag);
  }

  // Mobile efficiency: CSS-only effects outside the viewport are paused, then
  // resumed when their chapter approaches. The rule lives inside the ≤720px
  // media query, so the desktop composition is untouched.
  var liteTargets = $$('main > section:not(#finalhours), main > .ticker, main > footer').concat($$('#finalhours > *'));
  if (liteTargets.length && 'IntersectionObserver' in window) {
    var liteObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle('effects-paused', !entry.isIntersecting); });
    }, { rootMargin: '0px', threshold: 0 });
    liteTargets.forEach(function (el) { liteObserver.observe(el); });
  }

  // ── Header: glass on scroll, progress line, active chapter.
  var head = $('.site-head');
  var navLinks = $$('[data-nav]');
  var sections = $$('main > section[id], main > footer[id]');
  var progressFill = $('.reading-progress span');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      head.classList.toggle('is-scrolled', y > 28);
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressFill) progressFill.style.transform = 'scaleX(' + Math.min(1, Math.max(0, y / max)).toFixed(4) + ')';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        entry.target.classList.add('is-active');
        navLinks.forEach(function (link) { link.classList.toggle('is-active', link.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  // ── Reveal on scroll. All content stays visible without JS / in reduced motion.
  var reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: .12 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  // ── Mobile / tablet full-screen menu.
  var menuToggle = $('.menu-toggle');
  var mobileMenu = $('#site-mobile-menu');
  function syncMenu() {
    root.classList.toggle('menu-open', state.menuOpen);
    document.body.classList.toggle('menu-locked', state.menuOpen);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', state.menuOpen ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', state.menuOpen ? copy().menuClose : copy().menuOpen);
    }
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', state.menuOpen ? 'false' : 'true');
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      state.langOpen = false; syncLangMenu();
      state.menuOpen = !state.menuOpen; syncMenu();
      if (state.menuOpen) { var first = $('.mobile-nav a'); if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 80); }
    });
  }
  $$('.mobile-nav a').forEach(function (a) { a.addEventListener('click', function () { state.menuOpen = false; syncMenu(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.langOpen) { e.stopPropagation(); closeLangMenu(true); return; } if (e.key === 'Escape' && state.menuOpen) { state.menuOpen = false; syncMenu(); if (menuToggle) menuToggle.focus({ preventScroll: true }); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1120 && state.menuOpen) { state.menuOpen = false; syncMenu(); } }, { passive: true });
  syncMenu();

  // ── Story films: load lazily when their chapter approaches, play while in view.
  var trailers = $$('video[data-scene-video]');
  function hydrate(video) {
    if (video.getAttribute('src')) return;
    var src = video.getAttribute('data-src');
    if (src) { video.setAttribute('src', src); video.load(); }
  }
  function playScene(video) {
    hydrate(video);
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var filmObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) playScene(v); else v.pause();
      });
    // Phones hydrate only films that are almost on screen; desktop keeps a
    // wider anticipation margin for smoother scene entrances.
    }, { rootMargin: window.innerWidth < 721 ? '9% 0px 9% 0px' : '18% 0px 18% 0px', threshold: .08 });
    trailers.forEach(function (v) { filmObserver.observe(v); });
  } else {
    trailers.forEach(function (v) { v.autoplay = false; hydrate(v); });
  }

  // ── Main soundtrack dock: two full themes + all fourteen Parallax OST cues.
  //    Every row in #playlist carries data-track and drives this same audio element.
  var dock = $('#ost-dock');
  var audio = $('#ost-audio');
  var ostToggle = $('#ost-toggle');
  var ostNext = $('#ost-next');
  var ostRepeat = $('#ost-repeat');
  var ostArtist = $('#ost-artist');
  var ostVolume = $('#ost-volume');
  var ostPercent = $('#ost-percent');
  var ostTitle = $('#ost-title');
  var ostSeek = $('#ost-seek');
  var ostCurrent = $('#ost-current');
  var ostDuration = $('#ost-duration');
  var ostCollapse = $('#ost-collapse');
  var ostSeeking = false;
  var ostCollapsed = true; // v13.8.22 — the player starts collapsed; only an explicit stored '0' expands it.
  var ostMorphBusy = false;
  try { if (localStorage.getItem('singularity.ostCollapsed') === '0') ostCollapsed = false; } catch (e) {}
  var tracks = [
    { id: 'main', src: 'assets/music.mp3', ru: 'Сингулярность · главная тема', en: 'Singularity · Main Theme', pl: 'Singularność · motyw główny', uk: 'Сингулярність · головна тема', be: 'Сінгулярнасць · галоўная тэма' },
    { id: 'victoria', src: 'assets/victoria_intro_music.mp3', ru: 'Виктория · ночной город', en: 'Victoria · Night City', pl: 'Wiktoria · nocne miasto', uk: 'Вікторія · нічне місто', be: 'Вікторыя · начны горад' },
    { id: 'px-destroy', src: 'assets/parallax-ost/01-destroy.mp3', title: 'Destroy', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-heart', src: 'assets/parallax-ost/02-heart.mp3', title: 'Heart', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-neon-pulse', src: 'assets/parallax-ost/03-neon-pulse.mp3', title: 'Neon Pulse', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-play-hack-go', src: 'assets/parallax-ost/04-play-hack-go.mp3', title: 'Play Hack Go', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-superposition', src: 'assets/parallax-ost/05-superposition.mp3', title: 'Superposition', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-echo-war', src: 'assets/parallax-ost/06-echo-war.mp3', title: 'Echo War', artist: 'Arthur Shakirov & Semen Hananaev', series: 'parallax' },
    { id: 'px-outro-1', src: 'assets/parallax-ost/07-outro-1.mp3', title: 'Outro 1', artist: 'Arthur Shakirov feat. Finna', series: 'parallax' },
    { id: 'px-play', src: 'assets/parallax-ost/08-play.mp3', title: 'Play', artist: 'Arthur Shakirov feat. Selena Gomez', series: 'parallax' },
    { id: 'px-emotional-parallax', src: 'assets/parallax-ost/09-emotional-parallax.mp3', title: 'Emotional Parallax', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-memory', src: 'assets/parallax-ost/10-memory.mp3', title: 'Memory', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-the-abyss', src: 'assets/parallax-ost/11-the-abyss.mp3', title: 'The Abyss', artist: 'Arthur Shakirov feat. The Weeknd', series: 'parallax' },
    { id: 'px-paranoia', src: 'assets/parallax-ost/12-paranoia.mp3', title: 'Paranoia', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-pulse', src: 'assets/parallax-ost/13-pulse.mp3', title: 'Pulse', artist: 'Arthur Shakirov', series: 'parallax' },
    { id: 'px-tanec', src: 'assets/parallax-ost/14-tanec-na-cypochkah.mp3', title: 'Dance on Tiptoe', titles: {"ru":"Танец на цыпочках","en":"Dance on Tiptoe","pl":"Taniec na palcach","uk":"Танець навшпиньках","be":"Танец на дыбачках","es":"Bailar de puntillas","de":"Tanzen Sie auf Zehenspitzen","fr":"Danse sur la pointe des pieds","it":"Danza in punta di piedi","pt":"Dançar na ponta dos pés","nl":"Dans op je tenen","tr":"Parmak uçlarında dans et","id":"Menari berjinjit","vi":"Khiêu vũ nhón chân","hi":"टिपटो पर नृत्य","ar":"الرقص على رؤوس الأصابع","zh":"踮起脚尖跳舞","ja":"つま先立ちでダンス","ko":"발끝으로 춤을 추다"}, artist: 'Arthur Shakirov feat. Yulia Volkova & Nastya Polakova', series: 'parallax' },
    { id: 'fh-main', src: 'finalhours/assets/audio/the-last-ray.mp3', title: 'The Last Ray', titles: {"ru":"Последний луч","en":"The Last Ray","pl":"Ostatni promień","uk":"Останній промінь","be":"Апошні прамень","es":"El último rayo","de":"Der letzte Strahl","fr":"Le dernier rayon","it":"L'ultimo raggio","pt":"O último raio","nl":"De laatste straal","tr":"Son Işın","id":"Sinar terakhir","vi":"Tia cuối cùng","hi":"अंतिम किरण","ar":"الشعاع الأخير","zh":"最后一道光","ja":"最後の光線","ko":"마지막 광선"}, series: 'finalhours' }
  ];
  var ostIndex = 0;
  var storedVol = .7;
  try { storedVol = parseFloat(localStorage.getItem('singularity.volume')); } catch (e) {}
  if (!isFinite(storedVol)) storedVol = .7;
  storedVol = Math.min(1, Math.max(0, storedVol));
  audio.volume = storedVol;
  // Keep the native thumb and the painted fill on the same stored value at first
  // paint. Previously only audio.volume was restored while the input stayed at
  // its markup value, so an untouched slider could show a gap at the thumb.
  if (ostVolume) ostVolume.value = String(storedVol);
  function syncVolumeFill() {
    if (!ostVolume) return;
    var ratio = Math.min(1, Math.max(0, Number(ostVolume.value) || 0));
    var width = ostVolume.clientWidth || 66;
    var thumb = 12; // matches the 12px WebKit thumb defined in CSS
    var centre = thumb / 2 + ratio * Math.max(1, width - thumb);
    ostVolume.style.setProperty('--fill', (centre / width * 100).toFixed(3) + '%');
  }
  // Repeat-one is on by default (preserving the old loop attribute) and sticky:
  // it stays on, across reloads too, until the listener explicitly turns it off.
  var repeatOne = true;
  try { if (localStorage.getItem('singularity.repeatOne') === '0') repeatOne = false; } catch (e) {}
  audio.loop = repeatOne;
  function track() { return tracks[ostIndex]; }
  function formatOSTTime(value) {
    if (!isFinite(value) || value < 0) value = 0;
    var total = Math.floor(value), m = Math.floor(total / 60), s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function syncSeek() {
    if (!ostSeek) return;
    var d = audio.duration, ok = isFinite(d) && d > 0;
    var cur = isFinite(audio.currentTime) ? Math.max(0, audio.currentTime) : 0;
    if (ok && cur > d) cur = d;
    var ratio = ok ? Math.min(1, Math.max(0, cur / d)) : 0;
    if (!ostSeeking) ostSeek.value = String(Math.round(ratio * 1000));
    var pct = (ratio * 100).toFixed(2) + '%';
    ostSeek.style.setProperty('--seek', pct);
    dock.style.setProperty('--seek', pct);
    if (ostCurrent) ostCurrent.textContent = formatOSTTime(cur);
    if (ostDuration) ostDuration.textContent = formatOSTTime(ok ? d : 0);
    ostSeek.setAttribute('aria-valuetext', formatOSTTime(cur) + ' / ' + formatOSTTime(ok ? d : 0));
  }
  function syncCollapseUI() {
    if (!ostCollapse) return;
    if (!ostMorphBusy) dock.classList.toggle('is-collapsed', ostCollapsed);
    ostCollapse.setAttribute('aria-expanded', String(!ostCollapsed));
    var label = copy()[ostCollapsed ? 'expand' : 'collapse'];
    if (label) { ostCollapse.setAttribute('aria-label', label); ostCollapse.title = label; }
  }
  function ostMorphParts() {
    return $$('.ost-row > .ost-info, .ost-row > .ost-eq, .ost-row > .ost-volume, .ost-row > .ost-percent, .ost-row > .ost-repeat, .ost-row > .ost-next, .ost-progress', dock).filter(function (el) { return el.getClientRects().length > 0; });
  }
  function toggleOSTCollapsed() {
    if (ostMorphBusy) return;
    ostCollapsed = !ostCollapsed;
    try { localStorage.setItem('singularity.ostCollapsed', ostCollapsed ? '1' : '0'); } catch (e) {}
    if (reduceMotion || !dock.animate) { syncCollapseUI(); return; }
    ostMorphBusy = true;
    dock.setAttribute('aria-busy', 'true');
    syncCollapseUI();
    var oldRect = dock.getBoundingClientRect(), collapsing = ostCollapsed, fades = [], timer = 0;
    function finishMorph() {
      if (!ostMorphBusy) return;
      if (timer) { clearTimeout(timer); timer = 0; }
      fades.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      ostMorphBusy = false;
      dock.classList.remove('is-morphing');
      dock.removeAttribute('aria-busy');
      syncCollapseUI();
    }
    function morphDock(newRect, duration) {
      var m = dock.animate([
        { width: oldRect.width + 'px', height: oldRect.height + 'px' },
        { width: newRect.width + 'px', height: newRect.height + 'px' }
      ], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)' });
      m.addEventListener('finish', finishMorph);
      m.addEventListener('cancel', finishMorph);
    }
    if (collapsing) {
      ostMorphParts().forEach(function (el) {
        fades.push(el.animate([
          { opacity: 1, transform: 'translateX(0)' },
          { opacity: 0, transform: 'translateX(-12px)' }
        ], { duration: 140, easing: 'cubic-bezier(.4,0,.9,1)', fill: 'forwards' }));
      });
      timer = setTimeout(function () {
        timer = 0;
        dock.classList.add('is-collapsed', 'is-morphing');
        morphDock(dock.getBoundingClientRect(), 380);
      }, 140);
    } else {
      dock.classList.remove('is-collapsed');
      dock.classList.add('is-morphing');
      var newRect = dock.getBoundingClientRect();
      ostMorphParts().forEach(function (el, i) {
        fades.push(el.animate([
          { opacity: 0, transform: 'translateX(-12px)' },
          { opacity: 1, transform: 'translateX(0)' }
        ], { duration: 240, delay: 90 + i * 12, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
      });
      morphDock(newRect, 420);
    }
  }
  function syncOST() {
    var playing = !audio.paused && !audio.ended;
    var t = track();
    dock.classList.toggle('is-playing', playing);
    dock.dataset.track = t.id;
    dock.dataset.series = t.series || 'official';
    dock.setAttribute('aria-label', copy().ostLabel);
    ostToggle.setAttribute('aria-label', playing ? copy().pause : copy().play);
    ostToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    ostNext.setAttribute('aria-label', copy().next);
    ostNext.title = copy().next;
    ostVolume.setAttribute('aria-label', copy().volume);
    ostTitle.textContent = t.titles ? (t.titles[state.lang] || t.titles.en) : (t.title || t[state.lang] || copy().tracks[ostIndex] || t.id);
    if (ostArtist) ostArtist.textContent = t.series === 'parallax' ? t.artist : '';
    if (ostRepeat) {
      ostRepeat.setAttribute('aria-label', copy().repeatOne);
      ostRepeat.title = copy().repeatOne;
      ostRepeat.setAttribute('aria-pressed', repeatOne ? 'true' : 'false');
    }
    var percent = Math.round(audio.volume * 100) + '%';
    ostPercent.textContent = percent;
    syncVolumeFill();
    ostVolume.setAttribute('aria-valuetext', percent);
    if (ostSeek) ostSeek.setAttribute('aria-label', copy().seek || 'Seek');
    syncSeek();
    syncCollapseUI();
    $$('[data-track]').forEach(function (btn) {
      if (btn === dock) return;
      btn.setAttribute('aria-pressed', (playing && t.id === btn.dataset.track) ? 'true' : 'false');
    });
  }
  function loadTrack(index) {
    ostIndex = (index + tracks.length) % tracks.length;
    var t = track();
    audio.pause();
    audio.setAttribute('src', t.src);
    audio.load();
    syncOST();
  }
  function playOST() {
    var t = track();
    if (!audio.getAttribute('src')) { audio.setAttribute('src', t.src); audio.load(); }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { syncOST(); });
  }
  // v13.8.16 — if the previous visit left the player at 0% (or muted), an explicit
  // press on play must not produce a silent "playing" state. Restore a sensible 70%.
  function ensureAudiblePlayback() {
    if (!audio.muted && audio.volume > .05) return;
    audio.muted = false;
    audio.volume = .7;
    if (ostVolume) ostVolume.value = String(audio.volume);
    try { localStorage.setItem('singularity.volume', String(audio.volume)); } catch (e) {}
    syncOST();
  }
    if (ostToggle) {
      ostToggle.addEventListener('click', function () {
        if (audio.paused) { ensureAudiblePlayback(); playOST(); } else audio.pause();
      });
      ostNext.addEventListener('click', function () { loadTrack(ostIndex + 1); ensureAudiblePlayback(); playOST(); });
      if (ostRepeat) ostRepeat.addEventListener('click', function () {
        repeatOne = !repeatOne;
        audio.loop = repeatOne;
        try { localStorage.setItem('singularity.repeatOne', repeatOne ? '1' : '0'); } catch (e) {}
        syncOST();
      });
      ostVolume.addEventListener('input', function () {
        audio.volume = Math.min(1, Math.max(0, Number(ostVolume.value)));
        try { localStorage.setItem('singularity.volume', String(audio.volume)); } catch (e) {}
        syncOST();
      });
      if (ostCollapse) ostCollapse.addEventListener('click', toggleOSTCollapsed);
      if (ostSeek) {
        ostSeek.addEventListener('pointerdown', function () { ostSeeking = true; });
        ostSeek.addEventListener('input', function () {
          var d = audio.duration;
          if (!isFinite(d) || d <= 0) return;
          audio.currentTime = (Number(ostSeek.value) / 1000) * d;
          syncSeek();
        });
        var endSeeking = function () { if (!ostSeeking) return; ostSeeking = false; syncSeek(); };
        ostSeek.addEventListener('change', endSeeking);
        window.addEventListener('pointerup', endSeeking, { passive: true });
        window.addEventListener('pointercancel', endSeeking, { passive: true });
        ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked', 'emptied'].forEach(function (evt) {
          audio.addEventListener(evt, function () { if (evt !== 'timeupdate' || !ostSeeking) syncSeek(); });
        });
      }
      syncOST();
      syncCollapseUI();
      syncSeek();
      ['play', 'playing', 'pause', 'ended', 'volumechange', 'error'].forEach(function (evt) { audio.addEventListener(evt, syncOST); });
      // With repeat-one off, reaching the end rolls on to the next track in the
      // whole library. With it on, native audio.loop restarts the same one forever.
      audio.addEventListener('ended', function () {
        if (!repeatOne) { loadTrack(ostIndex + 1); playOST(); }
      });
      $$('[data-track]').forEach(function (btn) {
      if (btn === dock) return;
      btn.addEventListener('click', function () {
        var wanted = btn.dataset.track;
        var idx = tracks.findIndex(function (t) { return t.id === wanted; });
        if (idx < 0) return;
        if (ostIndex === idx && !audio.paused) audio.pause();
        else { if (ostIndex !== idx || !audio.getAttribute('src')) loadTrack(idx); ensureAudiblePlayback(); playOST(); }
      });
    });
  }

  // ── Language: every text node is translated; a planet opens the glass list.
  var langPicker = $('#lang-picker');
  var langTrigger = $('#lang-trigger');
  var langMenu = $('#language-menu');
  var langOptions = $$('.lang-option');
  function syncLangMenu() {
    if (!langPicker || !langTrigger || !langMenu) return;
    langPicker.classList.toggle('is-open', state.langOpen);
    langTrigger.setAttribute('aria-expanded', state.langOpen ? 'true' : 'false');
    langMenu.setAttribute('aria-hidden', state.langOpen ? 'false' : 'true');
  }
  function closeLangMenu(focusTrigger) {
    if (!state.langOpen) return;
    state.langOpen = false; syncLangMenu();
    if (focusTrigger && langTrigger) langTrigger.focus({ preventScroll: true });
  }
  function applyLanguage(lang) {
    state.lang = LANGS.indexOf(lang) >= 0 ? lang : 'ru';
    root.dataset.lang = state.lang;
    root.lang = state.lang;
    root.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = copy().title;
    langOptions.forEach(function (b) { var on = b.dataset.lang === state.lang; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    $$('[data-ph-ru]').forEach(function (el) { el.placeholder = el.getAttribute('data-ph-' + state.lang) || el.getAttribute('data-ph-en') || ''; });
    if (menuToggle) menuToggle.setAttribute('aria-label', state.menuOpen ? copy().menuClose : copy().menuOpen);
    if (mobileMenu) mobileMenu.setAttribute('aria-label', copy().menuLabel);
    if (langTrigger) { langTrigger.setAttribute('aria-label', copy().langLabel); langTrigger.title = copy().langLabel; }
    if (langMenu) langMenu.setAttribute('aria-label', copy().langLabel);
    var pr = $('.reading-progress'); if (pr) pr.setAttribute('aria-label', copy().progress);
    $$('.desk-nav, .mobile-nav').forEach(function (nav) { nav.setAttribute('aria-label', copy().menuLabel); });
    var handBtn = $('#magic-hand'); if (handBtn) { handBtn.setAttribute('aria-label', copy().handLabel); handBtn.title = copy().handLabel; }
    var verbs = $('.verbs'); if (verbs) verbs.setAttribute('aria-label', copy().verbsLabel);
    var parallaxTitle = $('#parallax-title'); if (parallaxTitle) parallaxTitle.setAttribute('aria-label', copy().parallaxLabel);
    try { localStorage.setItem('singularity.lang', state.lang); } catch (e) {}
    syncOST();
  }
  if (langTrigger) {
    langTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      state.langOpen = !state.langOpen;
      if (state.langOpen && state.menuOpen) { state.menuOpen = false; syncMenu(); }
      syncLangMenu();
      if (state.langOpen) { var current = $('.lang-option.is-active'); if (current) current.focus({ preventScroll: true }); }
    });
  }
  langOptions.forEach(function (option) {
    option.addEventListener('click', function () {
      applyLanguage(option.dataset.lang);
      state.langOpen = false; syncLangMenu();
      if (langTrigger) langTrigger.focus({ preventScroll: true });
    });
  });
  document.addEventListener('click', function (e) { if (state.langOpen && langPicker && !langPicker.contains(e.target)) closeLangMenu(false); });
  if (langPicker) {
    langPicker.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.langOpen) { e.stopPropagation(); closeLangMenu(true); return; }
      if (!state.langOpen || !langOptions.length) return;
      var at = langOptions.indexOf(document.activeElement), next = -1;
      if (e.key === 'ArrowDown') next = (at + 1) % langOptions.length;
      else if (e.key === 'ArrowUp') next = (at - 1 + langOptions.length) % langOptions.length;
      else if (e.key === 'Home') next = 0; else if (e.key === 'End') next = langOptions.length - 1;
      if (next >= 0) { e.preventDefault(); langOptions[next].focus(); }
    });
  }
  syncLangMenu();
  applyLanguage(state.lang);


  // ═══════════════════════════════════════════════════════════════════════
  // Parallax · the Gravity Gun of Time, release twelve.
  // Clicking the little hand only arms the glove. The site stays intact.
  // Pull any element out: it detaches, falls under gravity and lies at the
  // bottom. Grab a lying object again to pick it up, drag it and throw it.
  // ═══════════════════════════════════════════════════════════════════════
  var chaos = false;
  var chaosBodies = [];
  var heldBody = null;
  var chaosRaf = 0;
  var chaosLast = 0;
  var pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, vx: 0, vy: 0 };
  var lastPointer = { x: pointer.x, y: pointer.y, t: 0 };
  var cursorEl = $('#magic-cursor');
  var handButton = $('#magic-hand');
  var resetButton = $('#chaos-reset');
  var physicsLayer = $('#physics-layer');
  var portalEl = $('#chaos-portal');
  var chaosReturning = false;
  var chaosReturn = null;
  var portalPulling = false;
  var portalSuckFlip = false;
  var GRAVITY = 1750;
  // Objects may lean by at most two degrees in motion. They keep their shape,
  // never tumble freely, and settle exactly at their original orientation.
  var MAX_TILT = .035;
  var CANDIDATES = 'h1,h2,h3,p,li,summary,label.field,button,input,textarea,a.btn,.scroll-cue,.store,.contact-card,.support-card,.verb,.platform,.platforms,.ticker,.book-photo-img,.terms-foot,.hero-count,.parallax-frame';

  // ── Generous aim assist: a left click picks the nearest grabbable object
  //    within ~96px of the cursor, even when the pointer misses its outline.
  var GRAB_REACH = 96;
  function rectGap(rect, x, y) {
    var dx = Math.max(rect.left - x, 0, x - rect.right);
    var dy = Math.max(rect.top - y, 0, y - rect.bottom);
    return Math.sqrt(dx * dx + dy * dy);
  }
  function nearestChaosTarget(x, y) {
    var best = null, bestD = GRAB_REACH;
    $$(CANDIDATES, $('main')).forEach(function (el) {
      if (el.closest('.chaos-ui, #ost-dock, .site-head, .physics-origin, .physics-body, #magic-hand')) return;
      if (el.getClientRects().length === 0) return;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < .08) return;
      var r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      var d = rectGap(r, x, y);
      if (d <= bestD) { bestD = d; best = { kind: 'origin', el: el, d: d }; }
    });
    // Already-extracted objects can be caught again with the same forgiving reach.
    chaosBodies.forEach(function (b) {
      if (b.absorbed || b.absorbing) return;
      var d = rectGap(b.el.getBoundingClientRect(), x, y);
      if (d < bestD) { bestD = d; best = { kind: 'body', body: b, d: d }; }
    });
    return best;
  }

  // ── Quiet gravity-gun foley (desktop easter egg only). Small local files,
  //    low volumes so each cue sits well under the music. v13.8.12: levels
  //    lowered ~45% after loudness reports; WAV peaks tamed to .72 with fades.
  var GUN_SFX = {
    equip:   { src: 'assets/gravity-gun/ammo_pickup.mp3?v=2',            volume: .10 },
    press:   { src: 'assets/gravity-gun/physcannon_drop.wav?v=2',        volume: .06 },
    grab:    { src: 'assets/gravity-gun/physcannon_claws_close.wav?v=2', volume: .11 },
    release: { src: 'assets/gravity-gun/physcannon_claws_open.wav?v=2',  volume: .07 },
    gaussOff:{ src: 'assets/gravity-gun/gauss_off.ogg?v=1',              volume: .16 },
    suck1:   { src: 'assets/gravity-gun/portal_suck_1.wav?v=1',         volume: .13 },
    suck2:   { src: 'assets/gravity-gun/portal_suck_2.wav?v=1',         volume: .12 }
  };
  var gunAudio = {};
  function gunChannel(name) {
    if (!gunAudio[name]) {
      var a = new Audio(GUN_SFX[name].src);
      a.preload = 'auto';
      a.volume = GUN_SFX[name].volume;
      gunAudio[name] = a;
    }
    return gunAudio[name];
  }
  function gunSound(name) {
    if (window.innerWidth <= 720) return;
    var def = GUN_SFX[name];
    if (!def) return;
    var a = gunChannel(name);
    try { a.pause(); a.currentTime = 0; a.volume = def.volume; } catch (e) {}
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }
  function stopGunSounds() {
    Object.keys(gunAudio).forEach(function (name) {
      try { gunAudio[name].pause(); gunAudio[name].currentTime = 0; } catch (e) {}
    });
  }
  // Do not fetch the whole foley set on page load. Warm it only when the
  // user shows intent by hovering, focusing, or pressing the gravity-gun
  // control; phones still never fetch it until it is actually used.
  if (handButton) {
    var warmGun = function () { Object.keys(GUN_SFX).forEach(gunChannel); };
    handButton.addEventListener('pointerenter', warmGun, { once: true, passive: true });
    handButton.addEventListener('focus', warmGun, { once: true });
    handButton.addEventListener('click', warmGun, { once: true });
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pointerMove(e) {
    var now = performance.now();
    var dt = Math.max(8, now - lastPointer.t);
    if (lastPointer.t && dt < 130) {
      pointer.vx = pointer.vx * .42 + ((e.clientX - lastPointer.x) / dt * 1000) * .58;
      pointer.vy = pointer.vy * .42 + ((e.clientY - lastPointer.y) / dt * 1000) * .58;
    } else if (!lastPointer.t || dt >= 130) { pointer.vx = 0; pointer.vy = 0; }
    pointer.x = e.clientX; pointer.y = e.clientY;
    lastPointer.x = e.clientX; lastPointer.y = e.clientY; lastPointer.t = now;
    if (cursorEl) {
      cursorEl.style.setProperty('--cx', e.clientX + 'px');
      cursorEl.style.setProperty('--cy', e.clientY + 'px');
    }
  }
  window.addEventListener('pointermove', pointerMove, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') pointerMove(e);
  }, { passive: true, capture: true });

  function toneOf(el, cs) {
    var section = el.closest('#universe, #book, #terms');
    if (!section) return '';
    var color = cs.color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!color) return '';
    var lum = (.2126 * +color[1] + .7152 * +color[2] + .0722 * +color[3]) / 255;
    var bg = cs.backgroundColor.match(/rgba?\([^)]*,\s*([\d.]+)\)/);
    var transparent = cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === 'transparent' || (bg && +bg[1] < .06);
    if (lum < .48 && transparent && cs.backgroundImage === 'none') return 'tone-' + section.id;
    return '';
  }

  function beginChaos() {
    if (chaos) return;
    if (window.innerWidth <= 720) return;
    chaos = true;
    chaosReturning = false;
    chaosReturn = null;
    root.classList.remove('is-rewinding', 'gun-home');
    root.classList.add('hand-mode');
    gunSound('equip');
    if (portalEl) portalEl.classList.remove('is-pulling');
    if (handButton) { handButton.setAttribute('aria-pressed', 'true'); handButton.setAttribute('aria-label', copy().handLabel); handButton.title = copy().handLabel; }
    if (resetButton) resetButton.disabled = false;
    chaosLast = performance.now();
    chaosRaf = window.requestAnimationFrame(chaosTick);
  }

  // v13.13.0: elements and the gun are pulled home by a glowing gravity
  // well instead of disappearing. Absorbed objects come back out of the portal.
  function restoreChaosState(restoreFocus) {
    chaos = false;
    chaosReturning = false;
    chaosReturn = null;
    window.cancelAnimationFrame(chaosRaf);
    chaosRaf = 0;
    heldBody = null;
    chaosBodies.forEach(function (b) {
      if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
      var o = b.origin;
      if (!o) return;
      o.classList.remove('physics-origin');
      if (b.originalTab === null) o.removeAttribute('tabindex'); else o.setAttribute('tabindex', b.originalTab);
      if (b.originalAria === null) o.removeAttribute('aria-hidden'); else o.setAttribute('aria-hidden', b.originalAria);
    });
    chaosBodies = [];
    if (cursorEl) {
      cursorEl.classList.remove('is-grabbing');
      cursorEl.style.removeProperty('transform');
      cursorEl.style.removeProperty('opacity');
    }
    if (portalEl) portalEl.classList.remove('is-pulling');
    root.classList.remove('hand-mode', 'is-rewinding', 'gun-home');
    if (handButton) handButton.setAttribute('aria-pressed', 'false');
    if (resetButton) resetButton.disabled = true;
    stopGunSounds();
    if (restoreFocus && handButton) handButton.focus({ preventScroll: true });
  }

  function portalCenter() {
    if (!portalEl) return null;
    var r = portalEl.getBoundingClientRect();
    if (!r.width) return null;
    return { x: r.left + r.width * .5, y: r.top + r.height * .5, r: portalEl.offsetWidth * .5 };
  }

  function prefersCalm() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function spawnReturnEmber(x, y, power) {
    if (window.innerWidth <= 720 || !document.body || prefersCalm()) return;
    var e = document.createElement('i');
    e.className = 'chaos-return-ember';
    var size = 2.5 + Math.random() * 4.2 * (power || 1);
    e.style.width = size.toFixed(1) + 'px';
    e.style.height = size.toFixed(1) + 'px';
    e.style.left = (x + (Math.random() - .5) * 18).toFixed(1) + 'px';
    e.style.top = (y + (Math.random() - .5) * 18).toFixed(1) + 'px';
    document.body.appendChild(e);
    var anim = e.animate([
      { transform: 'translate3d(0,0,0) scale(1)', opacity: .92 },
      { transform: 'translate3d(' + ((Math.random() - .5) * 34).toFixed(1) + 'px,' + ((Math.random() - .5) * 34).toFixed(1) + 'px,0) scale(.12)', opacity: 0 }
    ], { duration: 380 + Math.random() * 180, easing: 'ease-out' });
    anim.finished.catch(function () {}).then(function () { if (e.parentNode) e.parentNode.removeChild(e); });
  }

  function spawnReturnRing(x, y, large) {
    if (window.innerWidth <= 720 || !document.body || prefersCalm()) return;
    var e = document.createElement('i');
    e.className = 'chaos-return-ring';
    e.style.left = x.toFixed(1) + 'px';
    e.style.top = y.toFixed(1) + 'px';
    document.body.appendChild(e);
    var anim = e.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: .86 },
      { transform: 'translate(-50%,-50%) scale(' + (large ? 2.5 : 1.8) + ')', opacity: 0 }
    ], { duration: large ? 680 : 500, easing: 'cubic-bezier(.2,.72,.3,1)' });
    anim.finished.catch(function () {}).then(function () { if (e.parentNode) e.parentNode.removeChild(e); });
  }

  function spawnReturnFlash() {
    if (window.innerWidth <= 720 || !document.body || prefersCalm()) return;
    var e = document.createElement('div');
    e.className = 'chaos-return-flash';
    document.body.appendChild(e);
    var anim = e.animate([
      { opacity: 0 }, { opacity: .62, offset: .28 }, { opacity: 0 }
    ], { duration: 620, easing: 'ease-out' });
    anim.finished.catch(function () {}).then(function () { if (e.parentNode) e.parentNode.removeChild(e); });
  }

  var ABSORB_MS = 560;
  function beginAbsorb(b, now, p) {
    if (!p || b.absorbed || b.absorbing) return;
    var cx = b.x + b.w * .5, cy = b.y + b.h * .5;
    b.absorbing = true;
    b.absorbStarted = now;
    b.absorbP = p;
    b.absorbR0 = Math.max(1, Math.hypot(cx - p.x, cy - p.y));
    b.absorbA0 = Math.atan2(cy - p.y, cx - p.x);
    b.absorbAngle = b.a;
    b.absorbScale = b.scale == null ? 1 : b.scale;
    b.absorbNextEmber = now;
    b.held = false;
    if (heldBody === b) heldBody = null;
    if (cursorEl) cursorEl.classList.remove('is-grabbing');
    b.el.classList.remove('is-held');
    b.el.classList.add('is-portal-bound');
    b.el.style.setProperty('z-index', '2050', 'important');
    portalPulling = true;
    portalSuckFlip = !portalSuckFlip;
    gunSound(portalSuckFlip ? 'suck1' : 'suck2');
    if (portalEl && !prefersCalm()) {
      try {
        portalEl.animate([{ transform: 'translateY(-50%) scale(1)' }, { transform: 'translateY(-50%) scale(1.11)' }, { transform: 'translateY(-50%) scale(1)' }],
          { duration: 420, easing: 'ease-out' });
      } catch (e) {}
    }
  }

  function stepAbsorb(b, now) {
    var t = clamp((now - b.absorbStarted) / ABSORB_MS, 0, 1);
    var e = t * t; // accelerates towards the singularity
    var swirl = 1.75 * e;
    var r = b.absorbR0 * (1 - e);
    var ang = b.absorbA0 + swirl;
    var cx = b.absorbP.x + Math.cos(ang) * r;
    var cy = b.absorbP.y + Math.sin(ang) * r;
    b.x = cx - b.w * .5;
    b.y = cy - b.h * .5;
    b.a = b.absorbAngle + 2.5 * e;
    b.scale = b.absorbScale * (1 - .97 * e);
    b.el.style.setProperty('transform', 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) rotate(' + b.a.toFixed(4) + 'rad) scale(' + b.scale.toFixed(4) + ')', 'important');
    b.el.style.setProperty('opacity', String(clamp(1 - Math.pow(t, 2.4), 0, 1)), 'important');
    var glow = Math.sin(Math.PI * t);
    b.el.style.setProperty('filter', 'brightness(' + (1 + .28 * glow).toFixed(3) + ') drop-shadow(0 0 ' + (10 + 12 * glow).toFixed(1) + 'px rgba(255,144,61,' + (.55 * glow).toFixed(3) + '))', 'important');
    if (now >= b.absorbNextEmber) {
      b.absorbNextEmber = now + 46;
      spawnReturnEmber(cx, cy, 1.1);
    }
    if (t >= 1) {
      b.absorbing = false;
      b.absorbed = true;
      b.el.style.setProperty('transform', 'translate3d(' + (b.absorbP.x - b.w * .5).toFixed(2) + 'px,' + (b.absorbP.y - b.h * .5).toFixed(2) + 'px,0) rotate(' + b.a.toFixed(4) + 'rad) scale(.03)', 'important');
      b.el.style.setProperty('opacity', '0', 'important');
      b.el.style.setProperty('filter', 'none', 'important');
    }
  }

  function portalGap(b, p) {
    // Use the rectangle, not only its centre: a wide paragraph held against
    // the right edge must still fall into the portal even if its centre is far.
    var nx = clamp(p.x, b.x, b.x + b.w);
    var ny = clamp(p.y, b.y, b.y + b.h);
    return Math.hypot(p.x - nx, p.y - ny);
  }

  function portalAttract(b, p, dt) {
    if (!p) return 0;
    var gap = portalGap(b, p);
    var reach = p.r * 2.35;
    if (gap >= reach) return 0;
    var f = 1 - gap / reach;
    var dx = p.x - (b.x + b.w * .5), dy = p.y - (b.y + b.h * .5);
    var d = Math.hypot(dx, dy) || 1;
    var accel = 18000 * f * f;
    b.vx += (dx / d) * accel * dt;
    b.vy += (dy / d) * accel * dt;
    var swirl = accel * .34;
    b.vx += (-dy / d) * swirl * dt;
    b.vy += (dx / d) * swirl * dt;
    return f;
  }

  // gauss_off.ogg is 3.668 s and peaks around 3.45 s. Its envelope rises
  // steadily, so the return follows a matching accelerating curve.
  function easeReturn(t) {
    t = clamp(t, 0, 1);
    return Math.pow(t, 1.55);
  }

  function returnChaos(restoreFocus) {
    if (!chaos || chaosReturning) return;
    chaosReturning = true;
    if (heldBody) {
      heldBody.held = false;
      heldBody.el.classList.remove('is-held');
      heldBody = null;
      if (cursorEl) cursorEl.classList.remove('is-grabbing');
    }
    if (resetButton) resetButton.disabled = true;
    if (portalEl) portalEl.classList.remove('is-pulling');
    root.classList.add('is-rewinding');

    var reduced = prefersCalm();
    var now = performance.now();
    stopGunSounds();
    gunSound('gaussOff');
    var gaussTrack = gunChannel('gaussOff');
    // Decoded length is 3.668 s. HTMLAudio.duration can briefly report an
    // incomplete estimate while the Vorbis stream is still loading, so use
    // the measured value for reliable sync.
    var gaussMs = 3668;
    var returnMs = reduced ? 220 : Math.round(gaussMs * .955);
    var elementStartMs = reduced ? 0 : 2000;
    var maxDur = 0;
    chaosBodies.forEach(function (b, index) {
      if (b.el.getAnimations) b.el.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} });
      var target = b.origin.getBoundingClientRect();
      var wasAbsorbed = !!b.absorbed;
      var sx = b.x, sy = b.y, sa = b.a, ss = b.scale == null ? 1 : b.scale;
      b.absorbing = false;
      b.absorbed = false;
      var distance = Math.hypot(target.left - sx, target.top - sy);
      var delay = reduced ? 0 : elementStartMs + Math.min(110, index * 16);
      var dur = reduced ? 220 : Math.max(1, returnMs - delay);
      b.rewind = {
        sx: sx, sy: sy, sa: sa, ss: ss,
        tx: target.left, ty: target.top, ta: b.a0,
        dur: dur, delay: delay,
        sign: index % 2 ? -1 : 1,
        dist: distance, wasAbsorbed: wasAbsorbed,
        arrived: false, nextEmber: now + 70 + index * 24,
        emberGap: reduced ? 0 : Math.max(80, dur / 24)
      };
      b.scale = ss;
      b.el.classList.add('is-rewinding');
      b.el.style.setProperty('z-index', '2600', 'important');
      b.el.style.setProperty('opacity', wasAbsorbed ? '0' : '1', 'important');
      maxDur = Math.max(maxDur, dur + delay);
    });

    var cur = null;
    if (cursorEl && handButton) {
      var cr = cursorEl.getBoundingClientRect(), hr = handButton.getBoundingClientRect();
      if (cr.width && hr.width) {
        var mat = getComputedStyle(cursorEl).transform;
        var mm = null;
        try { mm = new DOMMatrixReadOnly(mat === 'none' ? 'matrix(1,0,0,1,0,0)' : mat); } catch (e) {}
        var mx = mm ? mm.m41 : pointer.x;
        var my = mm ? mm.m42 : pointer.y;
        cur = {
          sx: mx, sy: my,
          tx: mx + (hr.left + hr.width * .5 - (cr.left + cr.width * .5)),
          ty: my + (hr.top + hr.height * .5 - (cr.top + cr.height * .5)),
          scale: Math.max(.3, Math.min(1, hr.width / cr.width)),
          dur: reduced ? 220 : 300
        };
        maxDur = Math.max(maxDur, cur.dur);
      }
    }
    chaosReturn = { started: now, maxDur: maxDur, restoreFocus: !!restoreFocus, reduced: reduced, cursor: cur, gauss: gaussTrack, audioOffset: null, finishAt: reduced ? 220 : gaussMs, celebrated: false, gunHome: false };
    chaosLast = now;
  }

  function stepChaosReturn(now) {
    var ret = chaosReturn;
    if (!ret) return;
    var elapsed = now - ret.started;
    if (ret.audioOffset === null && ret.gauss && ret.gauss.currentTime > 0) {
      // Align to the actual audio clock instead of the click time: playback
      // starts a little later than the button press.
      ret.audioOffset = Math.max(0, elapsed - ret.gauss.currentTime * 1000);
    }
    var clock = elapsed - (ret.audioOffset || 0);
    var allDone = true;
    for (var i = 0; i < chaosBodies.length; i++) {
      var b = chaosBodies[i], rw = b.rewind;
      if (!rw) continue;
      var t = clamp((clock - rw.delay) / rw.dur, 0, 1);
      if (t < 1) allDone = false;
      var u = easeReturn(t);
      var bell = Math.sin(Math.PI * t);
      var x = rw.sx + (rw.tx - rw.sx) * u;
      var y = rw.sy + (rw.ty - rw.sy) * u;
      if (rw.dist > 1 && !ret.reduced) {
        var arc = Math.min(170, rw.dist * .16) * rw.sign * bell;
        x += -(rw.ty - rw.sy) / rw.dist * arc;
        y += (rw.tx - rw.sx) / rw.dist * arc;
      }
      var a = rw.sa + (rw.ta - rw.sa) * u + (ret.reduced ? 0 : rw.sign * 1.15 * bell);
      var sc = rw.ss + (1 - rw.ss) * u;
      if (!ret.reduced) sc += Math.sin(Math.PI * t) * .04;
      b.x = x; b.y = y; b.a = a; b.scale = sc;
      b.el.style.setProperty('transform', 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + a.toFixed(4) + 'rad) scale(' + sc.toFixed(4) + ')', 'important');
      var strength = ret.reduced ? 0 : bell;
      b.el.style.setProperty('filter', 'brightness(' + (1 + .22 * strength).toFixed(3) + ') drop-shadow(0 0 ' + (10 + 18 * strength).toFixed(1) + 'px rgba(255,157,65,' + (.7 * strength).toFixed(3) + '))', 'important');
      b.el.style.setProperty('opacity', rw.wasAbsorbed ? String(clamp(t * 5, 0, 1)) : '1', 'important');
      if (!rw.arrived && t >= 1) {
        rw.arrived = true;
        if (!ret.reduced) spawnReturnRing(rw.tx + b.w * .5, rw.ty + b.h * .5, rw.wasAbsorbed);
      }
      if (!ret.reduced && t > .06 && t < .92 && now >= rw.nextEmber) {
        rw.nextEmber = now + rw.emberGap;
        spawnReturnEmber(x + b.w * .5, y + b.h * .5, 1);
      }
    }

    if (ret.cursor && cursorEl) {
      var ct = clamp(elapsed / ret.cursor.dur, 0, 1);
      if (ct < 1) allDone = false;
      var cu = easeReturn(ct), cb = Math.sin(Math.PI * ct);
      var cx = ret.cursor.sx + (ret.cursor.tx - ret.cursor.sx) * cu;
      var cy = ret.cursor.sy + (ret.cursor.ty - ret.cursor.sy) * cu - (ret.reduced ? 0 : Math.min(150, Math.hypot(ret.cursor.tx - ret.cursor.sx, ret.cursor.ty - ret.cursor.sy) * .14) * cb);
      var cs = 1 + (ret.cursor.scale - 1) * cu;
      var ca = ret.reduced ? 0 : -11 * cb;
      cursorEl.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0) scale(' + cs.toFixed(3) + ') rotate(' + ca.toFixed(2) + 'deg)';
      if (ct >= 1 && !ret.gunHome) {
        ret.gunHome = true;
        cursorEl.style.opacity = '0';
        root.classList.add('gun-home');
        if (handButton && handButton.animate) {
          try { handButton.animate([{ filter: 'brightness(1.85)' }, { filter: 'brightness(1)' }], { duration: 420, easing: 'ease-out' }); } catch (e) {}
        }
      }
    }

    if (allDone) {
      if (!ret.celebrated) {
        ret.celebrated = true;
        if (!ret.reduced) spawnReturnFlash();
      }
      // Let gauss_off.ogg finish its short tail instead of cutting it off.
      if (clock >= ret.finishAt) restoreChaosState(ret.restoreFocus);
    }
  }

  // The gravity-gun easter egg is desktop-only. Below 721px it is removed from
  // the tab order and pointer interaction; rotating down while armed disarms it.
  function syncHandAvailability() {
    if (!handButton) return;
    var phone = window.innerWidth <= 720;
    if (phone) {
      handButton.disabled = true;
      handButton.tabIndex = -1;
      handButton.setAttribute('aria-hidden', 'true');
      if (chaos) restoreChaosState(false);
    } else {
      handButton.disabled = false;
      handButton.removeAttribute('tabindex');
      handButton.removeAttribute('aria-hidden');
    }
  }

  // Detach exactly one chosen element. Its original stays hidden in flow, so
  // nothing on the site shifts by itself; the visitor decides what falls.
  function extractElement(origin) {
    if (!origin || !physicsLayer || !origin.closest('main')) return null;
    var cs = getComputedStyle(origin);
    var r = origin.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) return null;
    var tone = toneOf(origin, cs);
    var baseAngle = 0;
    try {
      var matrix = new DOMMatrixReadOnly(cs.transform === 'none' ? 'matrix(1,0,0,1,0,0)' : cs.transform);
      baseAngle = Math.atan2(matrix.b, matrix.a);
    } catch (e) {}
    // Layout size, not the rotated bounding box, preserves the object's real
    // proportions when its original design already has a small rotation.
    var w = origin.offsetWidth || r.width, h = origin.offsetHeight || r.height;
    var xStart = r.left + r.width * .5 - w * .5;
    var yStart = r.top + r.height * .5 - h * .5;
    var clone = origin.cloneNode(true);
    var from = [origin].concat(Array.prototype.slice.call(origin.querySelectorAll('*')));
    var to = [clone].concat(Array.prototype.slice.call(clone.querySelectorAll('*')));
    for (var i = 0; i < from.length; i++) {
      var src = from[i], dst = to[i];
      if (!dst) continue;
      if (dst.id) dst.removeAttribute('id');
      var computed = getComputedStyle(src);
      for (var p = 0; p < computed.length; p++) {
        var prop = computed[p];
        dst.style.setProperty(prop, computed.getPropertyValue(prop), computed.getPropertyPriority(prop));
      }
      if (src.tagName === 'INPUT' || src.tagName === 'TEXTAREA') dst.value = src.value;
    }
    clone.removeAttribute('id');
    clone.classList.add('physics-body');
    if (tone) clone.classList.add(tone);
    clone.setAttribute('aria-hidden', 'true');
    clone.style.setProperty('position', 'fixed', 'important');
    clone.style.setProperty('left', '0px', 'important');
    clone.style.setProperty('top', '0px', 'important');
    clone.style.setProperty('right', 'auto', 'important');
    clone.style.setProperty('bottom', 'auto', 'important');
    clone.style.setProperty('width', w + 'px', 'important');
    clone.style.setProperty('height', h + 'px', 'important');
    clone.style.setProperty('margin', '0px', 'important');
    clone.style.setProperty('z-index', String(1000 + Math.floor(Math.random() * 700)), 'important');
    clone.style.setProperty('transform-origin', 'center center', 'important');
    clone.style.setProperty('transition', 'none', 'important');
    clone.style.setProperty('animation', 'none', 'important');
    clone.style.setProperty('opacity', '1', 'important');
    clone.style.setProperty('visibility', 'visible', 'important');
    clone.style.setProperty('transform', 'translate3d(' + xStart.toFixed(2) + 'px,' + yStart.toFixed(2) + 'px,0) rotate(' + baseAngle.toFixed(4) + 'rad)', 'important');
    physicsLayer.appendChild(clone);
    var originalTab = origin.getAttribute('tabindex');
    var originalAria = origin.getAttribute('aria-hidden');
    origin.classList.add('physics-origin');
    origin.setAttribute('aria-hidden', 'true');
    if (originalTab !== null) origin.setAttribute('tabindex', '-1');
    var body = { el: clone, origin: origin, x: xStart, y: yStart, w: w, h: h, vx: 0, vy: 0, a: baseAngle, a0: baseAngle, va: 0, scale: 1, mass: Math.max(10, Math.sqrt(w * h)), held: true, grabDX: 0, grabDY: 0, sleepUntil: 0, originalTab: originalTab, originalAria: originalAria };
    chaosBodies.push(body);
    return body;
  }

  function holdBody(b, e) {
    b.sleepUntil = 0; b.held = true; b.va = 0;
    b.grabDX = pointer.x - b.x; b.grabDY = pointer.y - b.y;
    b.vx = 0; b.vy = 0;
    b.el.classList.add('is-held');
    heldBody = b;
    if (cursorEl) cursorEl.classList.add('is-grabbing');
  }

  function separate(a, b) {
    var dx = (a.x + a.w * .5) - (b.x + b.w * .5);
    var dy = (a.y + a.h * .5) - (b.y + b.h * .5);
    var overlapX = (a.w + b.w) * .5 - Math.abs(dx);
    if (overlapX <= 0) return;
    var overlapY = (a.h + b.h) * .5 - Math.abs(dy);
    if (overlapY <= 0) return;
    var invA = a.held ? 0 : 1 / a.mass, invB = b.held ? 0 : 1 / b.mass;
    var totalInv = invA + invB;
    if (!totalInv) return;
    if (overlapX < overlapY) {
      var nx = dx >= 0 ? 1 : -1;
      var correction = Math.max(0, overlapX - .05) * .72 / totalInv;
      a.x += nx * correction * invA; b.x -= nx * correction * invB;
      var rvx = (a.vx - b.vx) * nx;
      if (rvx < 0) {
        var jx = -(1.28) * rvx / totalInv;
        a.vx += nx * jx * invA; b.vx -= nx * jx * invB;
        a.va += clamp(-rvx * .0008 * invB * 40, -1.8, 1.8);
        b.va -= clamp(-rvx * .0008 * invA * 40, -1.8, 1.8);
      }
    } else {
      var ny = dy >= 0 ? 1 : -1;
      var cy = Math.max(0, overlapY - .05) * .72 / totalInv;
      a.y += ny * cy * invA; b.y -= ny * cy * invB;
      var rvy = (a.vy - b.vy) * ny;
      if (rvy < 0) {
        var jy = -(1.2) * rvy / totalInv;
        a.vy += ny * jy * invA; b.vy -= ny * jy * invB;
        a.vx *= .986; b.vx *= .986;
        a.va += clamp((b.vx - a.vx) * .0008, -1.7, 1.7);
        b.va -= clamp((b.vx - a.vx) * .0008, -1.7, 1.7);
      }
    }
  }

  // Extents of the rotated rectangle on screen: a resting tilted object must
  // lie entirely above the floor, never sink through the bottom of the view.
  function extents(b) {
    var c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a));
    return { x: (b.w * c + b.h * s) * .5, y: (b.w * s + b.h * c) * .5 };
  }

  function simulateChaos(dt, now) {
    var W = window.innerWidth, H = window.innerHeight;
    var b, i, j;
    var p = portalCenter();
    portalPulling = false;
    for (i = 0; i < chaosBodies.length; i++) {
      b = chaosBodies[i];
      if (b.absorbed) continue;
      if (b.absorbing) { stepAbsorb(b, now); portalPulling = true; continue; }
      if (b.held) {
        if (p) {
          var heldGap = portalGap(b, p);
          if (heldGap < p.r * 1.9) portalPulling = true;
          if (heldGap < p.r * .54) { beginAbsorb(b, now, p); portalPulling = true; continue; }
        }
        var e = extents(b);
        var halfX = Math.min(e.x, W * .5 - 2), halfY = Math.min(e.y, H * .5 - 2);
        var wantX = pointer.x + b.w * .5 - b.grabDX;
        var wantY = pointer.y + b.h * .5 - b.grabDY;
        var tx = clamp(wantX, halfX + 3, W - halfX - 3) - b.w * .5;
        var ty = clamp(wantY, halfY + 3, H - halfY - 3) - b.h * .5;
        var ease = Math.min(1, dt * 23);
        var nx = b.x + (tx - b.x) * ease, ny = b.y + (ty - b.y) * ease;
        var pvx = (nx - b.x) / Math.max(dt, .001), pvy = (ny - b.y) / Math.max(dt, .001);
        b.vx = b.vx * .26 + pvx * .74; b.vy = b.vy * .26 + pvy * .74;
        b.x = nx; b.y = ny;
        // Dragging tilts a body only a little; the shape never behaves like a rag.
        b.a = b.a0 + clamp((b.a - b.a0) * Math.pow(.88, dt * 60) + b.vx * dt * .00004, -MAX_TILT, MAX_TILT);
        b.va = 0;
        continue;
      }
      var well = p ? portalAttract(b, p, dt) : 0;
      if (well) { portalPulling = true; b.sleepUntil = 0; }
      if (now < b.sleepUntil) continue;
      b.vy += GRAVITY * dt;
      b.vx *= Math.pow(.9968, dt * 60);
      b.vy *= Math.pow(.9992, dt * 60);
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx = clamp(b.vx, -3100, 3100); b.vy = clamp(b.vy, -3300, 3300);
      b.va *= Math.pow(.992, dt * 60); b.va = clamp(b.va, -.65, .65);
      b.a += b.va * dt;
      if (b.a > b.a0 + MAX_TILT) { b.a = b.a0 + MAX_TILT; b.va = Math.min(0, b.va) * .22; }
      else if (b.a < b.a0 - MAX_TILT) { b.a = b.a0 - MAX_TILT; b.va = Math.max(0, b.va) * .22; }
      if (p && portalGap(b, p) < p.r * .54) { beginAbsorb(b, now, p); portalPulling = true; continue; }
      var bounds = extents(b);
      var cx = b.x + b.w * .5, cy = b.y + b.h * .5;
      if (cx - bounds.x < 0) { b.x = bounds.x - b.w * .5; if (b.vx < 0) { b.vx = -b.vx * .5; b.va += b.vy * .00014; } }
      if (cx + bounds.x > W) { b.x = W - bounds.x - b.w * .5; if (b.vx > 0) { b.vx = -b.vx * .5; b.va -= b.vy * .00014; } }
      if (cy - bounds.y < 0) { b.y = bounds.y - b.h * .5; if (b.vy < 0) b.vy = -b.vy * .34; }
      var fresh = extents(b);
      var cyNow = b.y + b.h * .5;
      if (cyNow + fresh.y > H) {
        b.y = H - fresh.y - b.h * .5;
        if (well > .22 && p && p.y < cyNow) {
          // The portal wins over the floor: let the well lift the object.
          b.vx *= Math.pow(.992, dt * 60);
        } else {
          if (b.vy > 100) { b.va += clamp(b.vx * .00012, -.14, .14); b.vy = -b.vy * .43; b.vx *= .91; }
          else b.vy = 0;
          b.vx *= Math.pow(.79, dt * 60); b.va *= Math.pow(.72, dt * 60);
          if (Math.abs(b.vx) < 4) b.vx = 0;
          if (Math.abs(b.va) < .015) b.va = 0;
          // On contact with the floor, the body levels itself smoothly back to
          // its designed orientation. It never stays wedged at a crooked angle.
          b.a = b.a0 + (b.a - b.a0) * Math.pow(.88, dt * 60);
          if (Math.abs(b.a - b.a0) < .00035) b.a = b.a0;
        }
      }
    }
    for (var pass = 0; pass < 2; pass++) {
      for (i = 0; i < chaosBodies.length - 1; i++) {
        var a = chaosBodies[i];
        if (a.absorbed || a.absorbing || a.sleepUntil > now) continue;
        for (j = i + 1; j < chaosBodies.length; j++) {
          var c = chaosBodies[j];
          if (c.absorbed || c.absorbing || c.sleepUntil > now) continue;
          if (Math.abs(a.x + a.w * .5 - c.x - c.w * .5) > (a.w + c.w) * .5) continue;
          if (Math.abs(a.y + a.h * .5 - c.y - c.h * .5) > (a.h + c.h) * .5) continue;
          separate(a, c);
        }
      }
    }
    for (i = 0; i < chaosBodies.length; i++) {
      b = chaosBodies[i];
      if (b.absorbed || b.absorbing) continue;
      b.el.style.setProperty('transform', 'translate3d(' + b.x.toFixed(2) + 'px,' + b.y.toFixed(2) + 'px,0) rotate(' + b.a.toFixed(4) + 'rad)', 'important');
    }
    if (portalEl) portalEl.classList.toggle('is-pulling', portalPulling);
  }

  function chaosTick(now) {
    if (!chaos) return;
    var dt = Math.min(.032, Math.max(.001, (now - chaosLast) / 1000));
    chaosLast = now;
    if (chaosReturning) stepChaosReturn(now);
    else if (dt > .018) { simulateChaos(dt / 2, now); simulateChaos(dt / 2, now); } else simulateChaos(dt, now);
    if (chaos) chaosRaf = window.requestAnimationFrame(chaosTick);
  }

  if (handButton) {
    handButton.addEventListener('click', function () {
      if (window.innerWidth <= 720) return;
      if (chaos) returnChaos(true);
      else beginChaos();
    });
  }
  if (resetButton) resetButton.addEventListener('click', function () { returnChaos(true); });
  document.addEventListener('pointerdown', function (e) {
    if (!chaos || chaosReturning) return;
    if (e.target.closest && e.target.closest('.chaos-ui, #ost-dock, .site-head, #magic-hand')) return;
    if (e.button !== undefined && e.button !== 0) return;
    if (e.pointerType !== 'touch') gunSound('press');
    if (e.pointerType === 'touch') pointerMove(e);
    var existing = e.target.closest ? e.target.closest('.physics-body') : null;
    var body = null;
    if (existing) {
      for (var i = 0; i < chaosBodies.length; i++) if (chaosBodies[i].el === existing) body = chaosBodies[i];
    }
    if (!body) {
      var origin = e.target.closest ? e.target.closest(CANDIDATES) : null;
      if (origin && (!origin.closest('main') || origin.closest('.chaos-ui, #ost-dock, .physics-origin, #magic-hand'))) origin = null;
      if (!origin) {
        var near = nearestChaosTarget(e.clientX, e.clientY);
        if (near && near.kind === 'body') body = near.body;
        else if (near) origin = near.el;
      }
      if (!body) {
        if (!origin) return;
        e.preventDefault(); e.stopPropagation();
        body = extractElement(origin);
      }
    }
    if (!body) return;
    e.preventDefault(); e.stopPropagation();
    holdBody(body, e);
    gunSound('grab');
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!chaos || !heldBody || e.target.closest && e.target.closest('.chaos-ui, #ost-dock')) return;
    e.preventDefault();
  }, { capture: true, passive: false });
  window.addEventListener('pointerup', function () {
    if (!heldBody) return;
    var b = heldBody; heldBody = null; b.held = false; b.el.classList.remove('is-held');
    if (cursorEl) cursorEl.classList.remove('is-grabbing');
    gunSound('release');
    var fresh = performance.now() - lastPointer.t < 145;
    var vx = fresh ? clamp(pointer.vx, -2900, 2900) : 0;
    var vy = fresh ? clamp(pointer.vy, -2900, 2900) : 0;
    b.vx = vx; b.vy = vy;
    b.va = clamp(vx * .00025 + vy * .00012 + (Math.random() - .5) * .05, -.65, .65);
  }, { passive: true });
  window.addEventListener('pointercancel', function () {
    if (!heldBody) return;
    heldBody.held = false; heldBody.el.classList.remove('is-held'); heldBody = null;
    if (cursorEl) cursorEl.classList.remove('is-grabbing');
    gunSound('release');
  }, { passive: true });
  document.addEventListener('click', function (e) {
    if (!chaos) return;
    if (e.target.closest && e.target.closest('.chaos-ui, #ost-dock, .site-head, #magic-hand')) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && chaos) returnChaos(true); });
  syncHandAvailability();
  window.addEventListener('resize', function () {
    pointer.x = Math.min(pointer.x, window.innerWidth); pointer.y = Math.min(pointer.y, window.innerHeight);
    syncHandAvailability(); syncVolumeFill();
  }, { passive: true });
})();

/* ── v13 · “Beyond the Edge” — small living streams of code ─────────
   Only side lanes are populated, so the title and the film remain the
   focus. Everything is local, decorative and paused for reduced motion. */
(function () {
  'use strict';
  var rain = document.querySelector('[data-syngame-rain]');
  if (!rain || !window.matchMedia) return;
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pool = '01{}[]<>/\\=+*#;$%_01011010ABCDEF';
  var builtFor = -1;
  var resizeTimer = 0;

  function makeColumn(index, leftLane, laneCount) {
    var column = document.createElement('i');
    var duration = 15 + Math.random() * 17;
    var delay = -(Math.random() * duration);
    var alpha = (0.10 + Math.random() * 0.19).toFixed(3);
    var laneLength = Math.max(1, laneCount - 1);
    var x = leftLane
      ? 1.2 + (index / laneLength) * 21.4
      : 76.2 + (index / laneLength) * 21.6;
    var length = 150 + Math.floor(Math.random() * 80);
    var text = '';
    for (var n = 0; n < length; n++) text += pool.charAt(Math.floor(Math.random() * pool.length));
    column.style.setProperty('--x', x.toFixed(2) + '%');
    column.style.setProperty('--dur', duration.toFixed(1) + 's');
    column.style.setProperty('--delay', delay.toFixed(1) + 's');
    column.style.setProperty('--o', alpha);
    column.style.setProperty('--fs', (window.innerWidth < 720 ? 7.5 : window.innerWidth < 1100 ? 8.5 : 10) + 'px');
    column.textContent = text;
    return column;
  }

  function buildRain() {
    var width = window.innerWidth;
    if (width === builtFor) return;
    builtFor = width;
    rain.replaceChildren();
    if (motion.matches) return;
    // Phones get four lighter lanes; tablets twelve; desktop keeps eighteen.
    var total = width < 720 ? 4 : width < 1100 ? 12 : 18;
    var half = Math.floor(total / 2);
    for (var i = 0; i < half; i++) rain.appendChild(makeColumn(i, true, half));
    for (var j = 0; j < total - half; j++) rain.appendChild(makeColumn(j, false, total - half));
  }

  buildRain();
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(buildRain, 160);
  }, { passive: true });
  if (motion.addEventListener) motion.addEventListener('change', buildRain);
})();

/* ── v13.3.0 · Version badge surprise ─────────────────────────────────
   Ten clicks on the footer version in a rolling ten-second window summon
   the supplied sofa portrait: a calm approach, two up/down bobs, the
   supplied OGG at the arrived mark, then a slow fade. One lightweight
   RGBA WebP and one tiny OGG are fetched only after the first badge click. */
(function () {
  'use strict';
  var badge = document.querySelector('.site-footer-version');
  var guest = document.querySelector('#version-guest');
  if (!badge || !guest) return;
  var actor = guest.querySelector('.version-guest__actor');
  var figure = guest.querySelector('.version-guest__figure');
  var WINDOW_MS = 10000, NEED_CLICKS = 10;
  var APPROACH_MS = 3600, BOB_MS = 520, FADE_MS = 2900, VOLUME = .68;
  var stamps = [], runId = 0, guestAudio = null, audioEpoch = 0;
  var calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function guestChannel() {
    if (!guestAudio) {
      guestAudio = new Audio('assets/version-easter/version-guest.ogg');
      guestAudio.preload = 'auto';
      guestAudio.volume = VOLUME;
    }
    return guestAudio;
  }
  // Unlock the tiny clip inside the tenth click's user gesture without
  // making a sound early: play silently for an instant, pause at zero.
  function primeGuestAudio() {
    var a = guestChannel(), epoch = ++audioEpoch;
    try {
      a.pause(); a.currentTime = 0; a.volume = 0;
      var p = a.play();
      if (p && p.then) p.then(function () {
        if (epoch !== audioEpoch) return;
        a.pause(); a.currentTime = 0; a.volume = VOLUME;
      }).catch(function () { a.volume = VOLUME; });
      else { a.pause(); a.currentTime = 0; a.volume = VOLUME; }
    } catch (e) { a.volume = VOLUME; }
  }
  function playGuestSound() {
    var a = guestChannel(); ++audioEpoch;
    try {
      a.pause(); a.currentTime = 0; a.volume = VOLUME;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function cancelGuestAnimations() {
    try { guest.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); } catch (e) {}
  }
  async function summonGuest() {
    var run = ++runId;
    cancelGuestAnimations();
    guest.hidden = false;
    guest.style.opacity = '';
    actor.style.transform = 'translate3d(0,0,0)';
    figure.style.opacity = '0';
    var reduced = calm.matches;
    var arrival = figure.animate(
      reduced
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { transform: 'translate3d(0, 11vh, 0) scale(.16)', opacity: 0 },
            { opacity: 1, offset: .1 },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
          ],
      { duration: reduced ? 420 : APPROACH_MS, easing: reduced ? 'ease' : 'cubic-bezier(.37,0,.63,1)', fill: 'both' }
    );
    try { await arrival.finished; } catch (e) { return; }
    if (run !== runId) return;
    playGuestSound(); // he has arrived → supplied OGG
    if (!reduced) {
      var bob = actor.animate(
        [{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(0, -24px, 0)' }],
        { duration: BOB_MS, iterations: 4, direction: 'alternate', easing: 'ease-in-out', fill: 'both' }
      );
      // four alternating halves = up → down → up → down
      try { await bob.finished; } catch (e) { return; }
      if (run !== runId) return;
    }
    var fade = guest.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'cubic-bezier(.37,0,.63,1)', fill: 'forwards' });
    try { await fade.finished; } catch (e) { return; }
    if (run !== runId) return;
    guest.hidden = true;
    cancelGuestAnimations();
    actor.style.transform = '';
    figure.style.opacity = '';
    guest.style.opacity = '';
  }
  badge.addEventListener('click', function () {
    var now = performance.now();
    stamps = stamps.filter(function (t) { return now - t <= WINDOW_MS; });
    // Warm the tiny OGG on the first click of a streak; the WebP stays lazy.
    if (!stamps.length) { var warmed = guestChannel(); try { warmed.load(); } catch (e) {} }
    stamps.push(now);
    if (stamps.length >= NEED_CLICKS) {
      stamps = [];
      primeGuestAudio();
      summonGuest();
    }
  });
  badge.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); badge.click(); }
  });
})();

/* v13.4.0 · Archive door: remember that this browser chose the old site. */
(function () {
  'use strict';
  var links = document.querySelectorAll('[data-classic-switch]');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function () {
      try { localStorage.setItem('singularity.edition', 'classic'); } catch (e) {}
    });
  }
})();
