(function () {
  "use strict";
  var doc = document.documentElement;
  var root = document.getElementById("finalhours");
  if (!root) return;
  var $ = function (sel, base) { return (base || root).querySelector(sel); };
  var $$ = function (sel, base) { return Array.prototype.slice.call((base || root).querySelectorAll(sel)); };
  var clamp = function (v, lo, hi) { lo = lo === undefined ? 0 : lo; hi = hi === undefined ? 1 : hi; return Math.min(hi, Math.max(lo, v)); };
  var smoothstep = function (a, b, v) { var x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  var I18N = window.FH_I18N || { ru: {}, en: {} };
  var TICKER = window.FH_TICKER || { ru: [], en: [] };
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pinMQ = window.matchMedia("(min-width: 1100px) and (min-height: 640px)");
  var hoverMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
  var hero = $(".fh-hero");
  var heroPin = $(".fh-hero__pin");
  var heroSpot = $("#fh-hero-spotlight");
  var heroCue = $(".fh-scroll-cue");
  var heroSteps = $$("[data-hero-step]");
  var heroStep = -1;
  var artCards = $$(".fh-art");
  var archive = $("#fh-archive");
  var archiveTrack = $("#fh-archive-track");
  var archiveViewport = $("#fh-archive-viewport");
  var archiveCurrent = $("#fh-archive-current");
  var archiveTicks = $$(".fh-archive__ticks li");
  var archiveSheets = archiveTrack ? $$(".fh-sheet", archiveTrack) : [];
  var archiveSpan = 1;
  var archiveMaxShift = 0;
  var archiveLastShift = -1;
  function measureArchive() {
    if (!archive || !archiveTrack || !archiveViewport) return;
    archiveSpan = Math.max(1, archive.offsetHeight - (window.innerHeight || doc.clientHeight));
    archiveMaxShift = Math.max(0, archiveTrack.scrollWidth - archiveViewport.clientWidth);
    archiveLastShift = -1;
  }
  var tickerTrack = $("#fh-ticker-track");
  var activeSheet = -1;
  var scrollRaf = 0;
  var appliedLang = "";
  var heroPrimed = false;
  var heroCache = {};
  var artSection = $("#fh-art");
  var fhTitleTop = $(".fh-title__top");
  var fhTitleMain = $(".fh-title__main");
  var TITLE_LAMBDA = { en: "y", ru: "у", pl: "u", uk: "у", be: "у", es: "u", de: "u", fr: "u", it: "l", pt: "u", nl: "u", tr: "l", id: "u", vi: "ỳ" };

  root.classList.add("js");

  function setHeroStage(stage) {
    if (heroStep === stage) return;
    heroStep = stage;
    heroSteps.forEach(function (item) { item.classList.toggle("is-active", Number(item.getAttribute("data-hero-step")) === stage); });
  }

  function setHeroVar(name, value) {
    if (heroCache[name] === value) return;
    heroCache[name] = value;
    hero.style.setProperty(name, value);
  }

  function renderTicker(lang) {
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

  function renderHeroTitle(lang, dict) {
    if (!fhTitleTop || !fhTitleMain) return;
    fhTitleTop.textContent = dict["hero.titleTop"] || "Final Hours of";
    var main = dict["hero.titleMain"] || "Singularity";
    var letter = TITLE_LAMBDA[lang] || "";
    var at = letter ? main.indexOf(letter) : -1;
    fhTitleMain.textContent = "";
    if (at > -1) {
      fhTitleMain.appendChild(document.createTextNode(main.slice(0, at)));
      var glyph = document.createElement("span");
      glyph.className = "fh-lambda";
      glyph.setAttribute("aria-hidden", "true");
      glyph.textContent = "λ";
      fhTitleMain.appendChild(glyph);
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = letter;
      fhTitleMain.appendChild(sr);
      fhTitleMain.appendChild(document.createTextNode(main.slice(at + letter.length)));
    } else {
      fhTitleMain.textContent = main;
    }
    fhTitleMain.setAttribute("data-sheen", main);
    fitHeroTitle();
  }

  function fitHeroTitle() {
    if (!fhTitleMain) return;
    fhTitleMain.style.removeProperty("font-size");
    var copy = fhTitleMain.closest(".fh-hero__copy");
    if (!copy) return;
    var cs = window.getComputedStyle(copy);
    var avail = copy.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
    var need = fhTitleMain.scrollWidth;
    if (avail > 0 && need > avail) {
      var base = parseFloat(window.getComputedStyle(fhTitleMain).fontSize);
      fhTitleMain.style.fontSize = (base * avail / need * .985).toFixed(2) + "px";
    }
  }

  function applyLanguage() {
    var next = doc.dataset.lang;
    if (!I18N[next]) next = "en";
    if (next === appliedLang) return;
    appliedLang = next;
    root.lang = next;
    root.dir = next === "ar" ? "rtl" : "ltr";
    var dict = I18N[next] || I18N.ru || {};
    $$("[data-i18n]", root).forEach(function (el) {
      var key = el.getAttribute("data-i18n"), value = dict[key];
      if (value === undefined) return;
      if (el.classList.contains("section-code")) value = "FH · " + value;
      el.textContent = value;
    });
    $$("[data-i18n-alt]", root).forEach(function (el) { var v = dict[el.getAttribute("data-i18n-alt")]; if (v !== undefined) el.setAttribute("alt", v); });
    $$("[data-i18n-aria-label]", root).forEach(function (el) { var v = dict[el.getAttribute("data-i18n-aria-label")]; if (v !== undefined) el.setAttribute("aria-label", v); });
    renderHeroTitle(next, dict);
    renderTicker(next);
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
    var stage = $("#fh-book-stage");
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
    var canvas = $("#fh-hero-embers");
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
      particles = []; var count = W < 600 ? 8 : 14;
      for (var i = 0; i < count; i++) { var p = {}; spawn(p, true); particles.push(p); }
      if (reduceMQ.matches) ctx.clearRect(0, 0, W, H);
    }
    function frame(t) {
      raf = 0;
      if (reduceMQ.matches || !visible) return;
      if (!last) last = t;
      if (t - last < 32) { raf = window.requestAnimationFrame(frame); return; }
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

  function setupRuinSparks() {
    var canvas = $("#fh-ruin-sparks");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 1, H = 1, dpr = 1, raf = 0, last = 0, visible = true, narrow = false;
    var sparks = [];
    // Fire centers measured in hero-ruins.webp (desktop, then recomposed mobile art),
    // with relative strength for glow size and particle weighting.
    var fires = [
      [.076, .697, .325, .622, 1.00],
      [.160, .641, .227, .641, .55],
      [.297, .916, .490, .938, .40],
      [.905, .790, .775, .845, .95],
      [.986, .556, .796, .820, .40],
      [.675, .953, .775, .890, .34]
    ];
    var pool = [0,0,0,0, 3,3,3,3, 1,1, 4, 2, 5];
    function makeSpark(rgb) {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,250,230,1)");
      gr.addColorStop(.16, "rgba(" + rgb + ",.95)");
      gr.addColorStop(.45, "rgba(" + rgb + ",.32)");
      gr.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
    }
    var warm = makeSpark("255,168,78"), bright = makeSpark("255,211,134");
    var glow = document.createElement("canvas"); glow.width = 96; glow.height = 96;
    var gg = glow.getContext("2d"); var grd = gg.createRadialGradient(48, 48, 0, 48, 48, 48);
    grd.addColorStop(0, "rgba(255,194,105,.8)");
    grd.addColorStop(.3, "rgba(255,126,57,.34)");
    grd.addColorStop(.68, "rgba(255,88,36,.08)");
    grd.addColorStop(1, "rgba(255,70,24,0)");
    gg.fillStyle = grd; gg.fillRect(0, 0, 96, 96);
    function reset(p, seed) {
      var f = fires[pool[(Math.random() * pool.length) | 0]];
      p.x = (narrow ? f[2] : f[0]) * W + (Math.random() - .5) * W * .026;
      p.y = (narrow ? f[3] : f[1]) * H + (Math.random() - .5) * H * .018;
      p.life = 1.8 + Math.random() * 2.8;
      p.age = seed ? Math.random() * p.life : 0;
      p.rise = H * (.035 + Math.random() * .055);
      p.vx = (Math.random() - .5) * 12;
      p.amp = 2 + Math.random() * 7;
      p.freq = 1.1 + Math.random() * 2.4;
      p.phase = Math.random() * Math.PI * 2;
      p.size = (W < 600 ? 4 : 5) + Math.random() * 7;
      p.alpha = .3 + Math.random() * .45;
      p.sprite = Math.random() < .32 ? bright : warm;
    }
    function resize() {
      narrow = window.matchMedia("(max-width: 720px)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sparks = []; var count = narrow ? 6 : 13;
      for (var i = 0; i < count; i++) { var p = {}; reset(p, true); sparks.push(p); }
      if (reduceMQ.matches) ctx.clearRect(0, 0, W, H);
    }
    function frame(t) {
      raf = 0;
      if (reduceMQ.matches || !visible) return;
      if (!last) last = t;
      if (t - last < 32) { raf = window.requestAnimationFrame(frame); return; }
      var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
      var ts = t * .001;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      for (var i = 0; i < fires.length; i++) {
        var f = fires[i];
        var fl = .52 + .22 * Math.sin(ts * 1.83 + i * 1.7) + .11 * Math.sin(ts * 4.31 + i * .93);
        var fx = (narrow ? f[2] : f[0]) * W, fy = (narrow ? f[3] : f[1]) * H;
        var gw = W * .17 * f[4], gh = H * .30 * f[4];
        ctx.globalAlpha = Math.max(.05, fl) * f[4] * .55;
        ctx.drawImage(glow, fx - gw * .5, fy - gh * .54, gw, gh);
      }
      for (var j = 0; j < sparks.length; j++) {
        var p = sparks[j]; p.age += dt;
        if (p.age >= p.life) reset(p, false);
        var u = p.age / p.life;
        var x = p.x + Math.sin(p.phase + p.age * p.freq) * p.amp * u + p.vx * p.age * u;
        var y = p.y - p.rise * Math.pow(u, .78);
        ctx.globalAlpha = p.alpha * Math.sin(Math.PI * u) * (.8 + .2 * Math.sin(p.phase + p.age * 3.1));
        ctx.drawImage(p.sprite, x - p.size / 2, y - p.size / 2, p.size, p.size);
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
    if ("ResizeObserver" in window) new ResizeObserver(function () { resize(); }).observe(canvas);
    var ruinImg = $(".fh-ruins img");
    if (ruinImg) { ruinImg.addEventListener("load", resize); if (ruinImg.decode) ruinImg.decode().then(resize).catch(function () {}); }
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("load", resize, { passive: true });
    var onReduce = function () { if (reduceMQ.matches) { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } ctx.clearRect(0, 0, W, H); } else kick(); };
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onReduce); else if (reduceMQ.addListener) reduceMQ.addListener(onReduce);
  }

  function updateArtParallax(vh) {
    if (!artCards.length) return;
    if (reduceMQ.matches) { artCards.forEach(function (el) { if (el.style.getPropertyValue("--py")) el.style.removeProperty("--py"); }); return; }
    for (var i = 0; i < artCards.length; i++) {
      var rect = artCards[i].getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) continue;
      var center = rect.top + rect.height * .5;
      var n = clamp((vh * .5 - center) / vh, -1.2, 1.2);
      artCards[i].style.setProperty("--py", (n * 12).toFixed(1) + "px");
    }
  }

  function updateScroll() {
    var vh = window.innerHeight || doc.clientHeight;
    var rootRect = root.getBoundingClientRect();
    if (rootRect.bottom < -100 || rootRect.top > vh + 100) return;
    if (hero) {
      var heroRect = hero.getBoundingClientRect();
      var heroNear = heroRect.bottom > -80 && heroRect.top < vh + 80;
      if (heroNear || !heroPrimed) {
        heroPrimed = true;
        if (reduceMQ.matches) {
          hero.classList.remove("is-entered");
          setHeroVar("--hp", "0"); setHeroVar("--bd", "0"); setHeroVar("--ruin", "1"); setHeroVar("--boy", "1"); setHeroVar("--girl", "1");
          setHeroVar("--cue-out", "1");
          setHeroStage(2);
        } else {
          // v13.8.18 — on mobile, window.innerHeight changes with the address bar (URL bar), while the
          // sticky pin is a fixed 100svh. Using innerHeight made --hp (and --bd/--girl filters) shrink
          // on the way down and snap back on the way up. Derive the span from the pinned element.
          var pinH = heroPin ? heroPin.offsetHeight : vh;
          var pinSpan = Math.max(1, hero.offsetHeight - pinH);
          var hp = clamp(-heroRect.top / pinSpan);
          var cueOut = smoothstep(.02, .13, hp);
          setHeroVar("--hp", hp.toFixed(4));
          setHeroVar("--bd", smoothstep(.02, .82, hp).toFixed(4));
          setHeroVar("--ruin", smoothstep(.12, .30, hp).toFixed(4));
          setHeroVar("--boy", smoothstep(.30, .60, hp).toFixed(4));
          setHeroVar("--girl", smoothstep(.50, .80, hp).toFixed(4));
          setHeroVar("--cue-out", cueOut.toFixed(4));
          hero.classList.toggle("is-entered", hp >= .14);
          if (heroCue) heroCue.style.pointerEvents = cueOut > .85 ? "none" : "";
          setHeroStage(hp < .30 ? 0 : hp < .50 ? 1 : 2);
        }
      }
    }
    if (archive && archiveTrack && archiveViewport) {
      var archiveRect = archive.getBoundingClientRect();
      if (archiveRect.bottom > 0 && archiveRect.top < vh) {
        var pinned = pinMQ.matches && !reduceMQ.matches;
        if (pinned) {
          var raw = clamp(-archiveRect.top / archiveSpan);
          var ap = clamp((raw - .035) / .90);
          var shift = -archiveMaxShift * ap;
          if (Math.abs(shift - archiveLastShift) > .05) {
            archiveLastShift = shift;
            archiveTrack.style.transform = "translate3d(" + shift.toFixed(2) + "px,0,0)";
          }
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
          archiveLastShift = -1;
          archiveSheets.forEach(function (s) { s.classList.remove("is-current"); });
          if (archiveCurrent) archiveCurrent.textContent = "01";
          archiveTicks.forEach(function (tick, i) { tick.classList.toggle("is-active", i === 0); });
        }
      }
    }
    updateArtParallax(vh);
  }

  function updateArtParallax(vh) {
    if (!artCards.length) return;
    if (artSection) {
      var ar = artSection.getBoundingClientRect();
      if (ar.bottom < -100 || ar.top > vh + 100) return;
    }
    if (reduceMQ.matches) { artCards.forEach(function (el) { if (el.style.getPropertyValue("--py")) el.style.removeProperty("--py"); }); return; }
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
    $$(".btn").forEach(function (btn) {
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

  applyLanguage();
  measureArchive();
  setupReveals();
  setupTilt();
  setupEmbers();
  setupRuinSparks();
  setupHeroSpotlight();
  setupRipple();
  if ("MutationObserver" in window) new MutationObserver(applyLanguage).observe(doc, { attributes: true, attributeFilter: ["data-lang"] });
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", fitHeroTitle, { passive: true });
  window.addEventListener("load", function () { measureArchive(); requestScrollUpdate(); });
  window.addEventListener("resize", measureArchive, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureArchive);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroTitle);
  if (pinMQ.addEventListener) pinMQ.addEventListener("change", requestScrollUpdate); else if (pinMQ.addListener) pinMQ.addListener(requestScrollUpdate);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", requestScrollUpdate); else if (reduceMQ.addListener) reduceMQ.addListener(requestScrollUpdate);
  requestScrollUpdate();
})();
