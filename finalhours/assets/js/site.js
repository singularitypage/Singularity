(function () {
  'use strict';
  var doc = document.documentElement;
  var body = document.body;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var clamp = function (v, lo, hi) { lo = lo === undefined ? 0 : lo; hi = hi === undefined ? 1 : hi; return Math.min(hi, Math.max(lo, v)); };
  var smoothstep = function (a, b, v) { var x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  function setHeroStage(stage) { if (heroStep === stage) return; heroStep = stage; heroSteps.forEach(function (item) { item.classList.toggle("is-active", Number(item.getAttribute("data-hero-step")) === stage); }); }
  var I18N = window.FH_I18N || { ru: {}, en: {} };
  var TICKER = window.FH_TICKER || { ru: [], en: [] };
  var lang = doc.dataset.lang === "en" ? "en" : "ru";
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pinMQ = window.matchMedia("(min-width: 1100px) and (min-height: 640px)");
  var hoverMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
  var header = $("#site-head");
  var hero = $(".fh-hero");
  var heroCue = $(".fh-scroll-cue");
  var heroPin = $(".fh-hero__pin");
  var heroSpot = $("#hero-spotlight");
  var heroSteps = $$("[data-hero-step]");
  var heroStep = -1;
  var artCards = $$(".fh-art");
  var archive = $("#archive");
  var archiveTrack = $("#archive-track");
  var archiveViewport = $("#archive-viewport");
  var archiveCurrent = $("#archive-current");
  var archiveTicks = $$(".fh-archive__ticks li");
  var archiveSheets = $$(".fh-sheet", archiveTrack || document);
  var navLinks = $$(".desk-nav a[data-nav]");
  var tickerTrack = $("#ticker-track");
  var langPicker = $("#lang-picker");
  var langTrigger = $("#lang-trigger");
  var langMenu = $("#lang-menu");
  var langCurrent = $("#lang-current");
  var menuToggle = $("#menu-toggle");
  var mobileMenu = $("#mobile-menu");
  var menuOpen = false;
  var langMenuOpen = false;
  var activeSheet = -1;
  var scrollRaf = 0;

  function getText(key) {
    return (I18N[lang] && I18N[lang][key]) || (I18N.ru && I18N.ru[key]) || "";
  }

  function renderTicker() {
    if (!tickerTrack) return;
    var items = TICKER[lang] || TICKER.ru || [];
    tickerTrack.textContent = "";
    for (var g = 0; g < 2; g++) {
      var group = document.createElement("span");
      group.className = "fh-ticker__group";
      if (g === 1) group.setAttribute("aria-hidden", "true");
      for (var i = 0; i < items.length; i++) {
        var b = document.createElement("b"); b.textContent = items[i]; group.appendChild(b);
        var star = document.createElement("i"); star.textContent = "✦"; star.setAttribute("aria-hidden", "true"); group.appendChild(star);
      }
      tickerTrack.appendChild(group);
    }
  }

  function updateMenuLabel() {
    if (!menuToggle) return;
    menuToggle.setAttribute("aria-label", getText(menuOpen ? "a11y.menuClose" : "a11y.menuOpen"));
  }

  function setLangMenu(open) {
    if (!langPicker || !langTrigger || !langMenu) return;
    langMenuOpen = !!open;
    langPicker.classList.toggle("is-open", langMenuOpen);
    langTrigger.setAttribute("aria-expanded", String(langMenuOpen));
    langMenu.hidden = !langMenuOpen;
  }

  function setMenu(open, restoreFocus) {
    if (!menuToggle || !mobileMenu) return;
    open = !!open;
    if (menuOpen === open) { updateMenuLabel(); return; }
    menuOpen = open;
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
    updateMenuLabel();
    if (open) {
      setLangMenu(false);
      window.setTimeout(function () { var first = $("a", mobileMenu); if (first && menuOpen) first.focus({ preventScroll: true }); }, 60);
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute("content", value);
  }

  function syncUrlLang() {
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("lang", lang);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  function applyLanguage(next, persist) {
    lang = next === "en" ? "en" : "ru";
    doc.lang = lang; doc.dataset.lang = lang;
    var dict = I18N[lang] || {};
    $$("[data-i18n]").forEach(function (el) { var key = el.getAttribute("data-i18n"); if (dict[key] !== undefined) el.textContent = dict[key]; });
    $$("[data-i18n-aria-label]").forEach(function (el) { var key = el.getAttribute("data-i18n-aria-label"); if (dict[key] !== undefined) el.setAttribute("aria-label", dict[key]); });
    $$("[data-i18n-alt]").forEach(function (el) { var key = el.getAttribute("data-i18n-alt"); if (dict[key] !== undefined) el.setAttribute("alt", dict[key]); });
    if (dict["meta.title"]) document.title = dict["meta.title"];
    if (dict["meta.description"]) setMeta('meta[name="description"]', dict["meta.description"]);
    if (dict["meta.title"]) setMeta('meta[property="og:title"]', dict["meta.title"]);
    if (dict["meta.description"]) setMeta('meta[property="og:description"]', dict["meta.description"]);
    setMeta('meta[property="og:locale"]', lang === "ru" ? "ru_RU" : "en_US");
    if (langCurrent) langCurrent.textContent = lang.toUpperCase();
    $$(".lang-option", langMenu || document).forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === lang;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
    renderTicker();
    updateMenuLabel();
    if (persist) {
      try { localStorage.setItem("finalhours.lang", lang); } catch (e) {}
      syncUrlLang();
    }
    requestScrollUpdate();
  }

  function setupLanguagePicker() {
    if (!langPicker || !langTrigger || !langMenu) return;
    langTrigger.addEventListener("click", function () { setLangMenu(langMenu.hidden); });
    langTrigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); setLangMenu(true);
        var opts = $$(".lang-option", langMenu);
        var selected = opts.filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0] || opts[0];
        if (selected) selected.focus();
      }
    });
    $$(".lang-option", langMenu).forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLanguage(btn.getAttribute("data-set-lang"), true);
        setLangMenu(false);
        langTrigger.focus();
      });
    });
    langMenu.addEventListener("keydown", function (e) {
      var opts = $$(".lang-option", langMenu);
      var idx = opts.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); opts[(idx + 1 + opts.length) % opts.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); opts[(idx - 1 + opts.length) % opts.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); opts[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); opts[opts.length - 1].focus(); }
      else if (e.key === "Escape") { e.preventDefault(); setLangMenu(false); langTrigger.focus(); }
      else if (e.key === "Tab") { setLangMenu(false); }
    });
    document.addEventListener("click", function (e) {
      if (langMenuOpen && !langPicker.contains(e.target)) setLangMenu(false);
    });
  }

  function setupMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.addEventListener("click", function () { setMenu(!menuOpen); });
    $$("a", mobileMenu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    var wide = window.matchMedia("(min-width: 1101px)");
    var onWide = function (e) { if (e.matches && menuOpen) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (langMenuOpen) { setLangMenu(false); if (langTrigger) langTrigger.focus(); }
        else if (menuOpen) setMenu(false, true);
        return;
      }
      if (e.key === "Tab" && menuOpen && mobileMenu) {
        var focusables = $$("a[href], button:not([disabled])", mobileMenu).filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !mobileMenu.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !mobileMenu.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function setupReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;
    if (!("IntersectionObserver" in window) || reduceMQ.matches) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function setupTilt() {
    var stage = $("#book-stage");
    if (!stage || !hoverMQ.matches) return;
    var baseRx = 2.5, baseRy = -15, nxTarget = 0, nyTarget = 0, tiltRaf = 0;
    function apply() {
      tiltRaf = 0;
      stage.style.setProperty("--rx", (baseRx - nyTarget * 7).toFixed(2));
      stage.style.setProperty("--ry", (baseRy + nxTarget * 10).toFixed(2));
    }
    function queue() { if (!tiltRaf) tiltRaf = window.requestAnimationFrame(apply); }
    stage.addEventListener("pointermove", function (e) {
      if (reduceMQ.matches) return;
      var r = stage.getBoundingClientRect();
      nxTarget = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      nyTarget = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      queue();
    });
    stage.addEventListener("pointerleave", function () { nxTarget = 0; nyTarget = 0; queue(); });
    stage.addEventListener("pointercancel", function () { nxTarget = 0; nyTarget = 0; queue(); });
  }

  function setupEmbers() {
    var canvas = $("#hero-embers");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, particles = [], raf = 0, last = 0, visible = true;
    function makeSprite(rgb) {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, "rgba(255,248,225,1)");
      grd.addColorStop(.2, "rgba(" + rgb + ",.95)");
      grd.addColorStop(.55, "rgba(" + rgb + ",.26)");
      grd.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = grd; g.fillRect(0, 0, 32, 32); return c;
    }
    var gold = makeSprite("255,193,92"), ice = makeSprite("129,228,255");
    function spawn(p, initial) {
      p.x = W * .5 + (Math.random() + Math.random() - 1) * W * .37;
      p.y = initial ? Math.random() * H * .96 : H + 10 + Math.random() * 50;
      p.size = (W < 600 ? 10 : 14) + Math.random() * (W < 600 ? 16 : 26);
      p.speed = 10 + Math.random() * 24; p.drift = 5 + Math.random() * 13;
      p.phase = Math.random() * Math.PI * 2; p.alpha = .14 + Math.random() * .5;
      p.sprite = Math.random() < .77 ? gold : ice;
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = []; var count = W < 600 ? 14 : 30;
      for (var i = 0; i < count; i++) { var p = {}; spawn(p, true); particles.push(p); }
      if (reduceMQ.matches) ctx.clearRect(0, 0, W, H);
    }
    function frame(t) {
      raf = 0;
      if (reduceMQ.matches || !visible) return;
      if (!last) last = t;
      var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i]; p.y -= p.speed * dt; p.phase += dt * .42; p.x += Math.sin(p.phase) * p.drift * dt;
        var lift = clamp(p.y / (H * .35), 0, 1);
        ctx.globalAlpha = p.alpha * lift;
        ctx.drawImage(p.sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        if (p.y < H * .12) spawn(p, false);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      raf = window.requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && !reduceMQ.matches) { last = 0; raf = window.requestAnimationFrame(frame); } }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) kick(); else if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: .01 }).observe(hero);
    }
    resize(); kick();
    window.addEventListener("resize", resize, { passive: true });
    var onReduce = function () { if (reduceMQ.matches) { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } ctx.clearRect(0, 0, W, H); } else kick(); };
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onReduce); else if (reduceMQ.addListener) reduceMQ.addListener(onReduce);
  }

  function updateScroll() {
    var vh = window.innerHeight || doc.clientHeight;
    var y = window.pageYOffset || doc.scrollTop || 0;
    var maxScroll = Math.max(1, doc.scrollHeight - vh);
    var progress = clamp(y / maxScroll);
    doc.style.setProperty("--progress", progress.toFixed(5));
    if (header) header.classList.toggle("is-scrolled", y > 26);

    if (hero) {
      if (reduceMQ.matches) {
        hero.classList.remove("is-entered");
        hero.style.setProperty("--hp", "0"); hero.style.setProperty("--boy", "1"); hero.style.setProperty("--girl", "1");
        hero.style.setProperty("--cap-in", "1"); hero.style.setProperty("--cue-out", "1");
        setHeroStage(2);
      } else {
        var pinSpan = Math.max(1, hero.offsetHeight - vh);
        var hp = clamp(-hero.getBoundingClientRect().top / pinSpan);
        var cueOut = smoothstep(.02, .13, hp);
        hero.style.setProperty("--hp", hp.toFixed(4));
        hero.style.setProperty("--boy", smoothstep(.30, .60, hp).toFixed(4));
        hero.style.setProperty("--girl", smoothstep(.50, .80, hp).toFixed(4));
        hero.style.setProperty("--cue-out", cueOut.toFixed(4));
        hero.style.setProperty("--cap-in", smoothstep(.78, .96, hp).toFixed(4));
        hero.classList.toggle("is-entered", hp >= .14);
        if (heroCue) heroCue.style.pointerEvents = cueOut > .85 ? "none" : "";
        setHeroStage(hp < .30 ? 0 : hp < .50 ? 1 : 2);
      }
    }

    if (archive && archiveTrack && archiveViewport) {
      var pinned = pinMQ.matches && !reduceMQ.matches;
      if (pinned) {
        var span = Math.max(1, archive.offsetHeight - vh);
        var raw = clamp(-archive.getBoundingClientRect().top / span);
        var ap = clamp((raw - .035) / .90);
        var maxShift = Math.max(0, archiveTrack.scrollWidth - archiveViewport.clientWidth);
        archiveTrack.style.transform = "translate3d(" + (-maxShift * ap).toFixed(2) + "px,0,0)";
        var idx = Math.min(archiveSheets.length - 1, Math.max(0, Math.round(ap * (archiveSheets.length - 1))));
        if (idx !== activeSheet) {
          activeSheet = idx;
          archiveSheets.forEach(function (s, i) { s.classList.toggle("is-current", i === idx); });
          if (archiveCurrent) archiveCurrent.textContent = String(idx + 1).padStart(2, "0");
          archiveTicks.forEach(function (tick, i) { tick.classList.toggle("is-active", i === idx); });
        }
      } else if (activeSheet !== -2) {
        activeSheet = -2;
        archiveTrack.style.transform = "";
        archiveSheets.forEach(function (s) { s.classList.remove("is-current"); });
        if (archiveCurrent) archiveCurrent.textContent = "01";
        archiveTicks.forEach(function (tick, i) { tick.classList.toggle("is-active", i === 0); });
      }
    }

    var activeId = "";
    for (var n = 0; n < navLinks.length; n++) {
      var id = (navLinks[n].getAttribute("href") || "").slice(1);
      var target = document.getElementById(id);
      if (!target) continue;
      var r = target.getBoundingClientRect();
      if (r.top <= vh * .46 && r.bottom > vh * .46) { activeId = id; break; }
    }
    for (var k = 0; k < navLinks.length; k++) {
      var on = navLinks[k].getAttribute("href") === "#" + activeId;
      navLinks[k].classList.toggle("is-active", on);
      if (on) navLinks[k].setAttribute("aria-current", "location"); else navLinks[k].removeAttribute("aria-current");
    }
    updateArtParallax(vh);
  }

  function updateArtParallax(vh) {
    if (!artCards.length) return;
    if (reduceMQ.matches) {
      artCards.forEach(function (el) { if (el.style.getPropertyValue("--py")) el.style.removeProperty("--py"); });
      return;
    }
    for (var i = 0; i < artCards.length; i++) {
      var rect = artCards[i].getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) continue;
      var center = rect.top + rect.height * .5;
      var n = clamp((vh * .5 - center) / vh, -1.2, 1.2);
      artCards[i].style.setProperty("--py", (n * 12).toFixed(1) + "px");
    }
  }

  function setupHeroSpotlight() {
    if (!heroPin || !heroSpot || !hoverMQ.matches) return;
    heroPin.addEventListener("pointermove", function (e) {
      if (reduceMQ.matches) return;
      var r = heroPin.getBoundingClientRect();
      heroSpot.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      heroSpot.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    });
  }

  function setupRipple() {
    if (reduceMQ.matches || !hoverMQ.matches) return;
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        var r = btn.getBoundingClientRect();
        var size = Math.max(r.width, r.height) * 2.1;
        var rp = document.createElement("span"); rp.className = "fh-ripple";
        rp.style.width = size + "px"; rp.style.height = size + "px";
        rp.style.left = (e.clientX - r.left) + "px"; rp.style.top = (e.clientY - r.top) + "px";
        btn.appendChild(rp);
        window.setTimeout(function () { if (rp.parentNode) rp.parentNode.removeChild(rp); }, 720);
      });
    });
  }

  function requestScrollUpdate() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () { scrollRaf = 0; updateScroll(); });
  }

  // Start
  applyLanguage(lang, false);
  setupLanguagePicker();
  setupMobileMenu();
  setupReveals();
  setupTilt();
  setupEmbers();
  setupHeroSpotlight();
  setupRipple();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  window.addEventListener("load", function () { requestScrollUpdate(); });
  if (pinMQ.addEventListener) pinMQ.addEventListener("change", requestScrollUpdate); else if (pinMQ.addListener) pinMQ.addListener(requestScrollUpdate);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", requestScrollUpdate); else if (reduceMQ.addListener) reduceMQ.addListener(requestScrollUpdate);
  requestScrollUpdate();
})();
