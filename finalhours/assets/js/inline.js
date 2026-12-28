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
  var heroBeam = $(".fh-hero__beam");
  var heroBgImg = $(".fh-hero__bg img");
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

  // v13.16.8 — end the hero light beam on the tip of the tower in the background crop.
  // The background uses object-fit: cover + parallax, so its tip Y is calculated from the
  // actual rendered image box instead of relying on a fixed percentage of the viewport.
  function syncHeroBeam() {
    if (!hero || !heroBeam || !heroBgImg) return;
    var rect = heroBgImg.getBoundingClientRect();
    var bw = heroBgImg.clientWidth, bh = heroBgImg.clientHeight;
    if (!bw || !bh || !rect.height) return;
    var nw = heroBgImg.naturalWidth || 1536;
    var nh = heroBgImg.naturalHeight || 2304;
    var renderedH = Math.max(bh, bw * nh / nw);
    var pos = (window.getComputedStyle(heroBgImg).objectPosition || "50% 50%").split(/\s+/);
    var posY = parseFloat(pos[1]) / 100;
    if (!isFinite(posY)) posY = .5;
    var localTip = (bh - renderedH) * posY + (1118 / 2304) * renderedH;
    var tipY = rect.top + (localTip / bh) * rect.height;
    var beamTop = heroBeam.getBoundingClientRect().top;
    var h = tipY - beamTop;
    if (isFinite(h)) hero.style.setProperty("--fh-beam-height", Math.max(0, h).toFixed(2) + "px");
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

  // v13.8.22 — richer particle field: bokeh embers + stardust + twinkling stars +
  // falling ash + rare shooting stars. The 30fps cap, visibility observer, DPR cap 2 and
  // reduced-motion guard are shared with the original ember layer.
  function setupEmbers() {
    var canvas = $("#fh-hero-embers");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, particles = [], dust = [], ash = [], stars = [], streak = null, nextStreak = 0, raf = 0, last = 0, visible = true;
    function makeSprite(rgb) {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grd.addColorStop(0, "rgba(255,248,225,1)");
      grd.addColorStop(.2, "rgba(" + rgb + ",.95)");
      grd.addColorStop(.55, "rgba(" + rgb + ",.26)");
      grd.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = grd; g.fillRect(0, 0, 32, 32); return c;
    }
    function makeStarSprite() {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,.98)");
      gr.addColorStop(.25, "rgba(183,235,255,.58)");
      gr.addColorStop(1, "rgba(110,205,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      g.strokeStyle = "rgba(228,248,255,.9)"; g.lineWidth = 1.6; g.lineCap = "round";
      g.beginPath(); g.moveTo(16, 2); g.lineTo(16, 30); g.moveTo(2, 16); g.lineTo(30, 16); g.stroke();
      return c;
    }
    function makeAshSprite() {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(229,239,246,.74)");
      gr.addColorStop(.5, "rgba(158,181,199,.3)");
      gr.addColorStop(1, "rgba(126,150,170,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
    }
    var gold = makeSprite("255,193,92"), ice = makeSprite("129,228,255");
    var pale = makeSprite("183,233,255"), ashSprite = makeAshSprite(), starSprite = makeStarSprite();
    function spawn(p, initial) {
      p.x = W * .5 + (Math.random() + Math.random() - 1) * W * .37;
      p.y = initial ? Math.random() * H * .96 : H + 10 + Math.random() * 50;
      p.size = (W < 600 ? 10 : 14) + Math.random() * (W < 600 ? 16 : 26);
      p.speed = 10 + Math.random() * 24; p.drift = 5 + Math.random() * 13;
      p.phase = Math.random() * Math.PI * 2; p.alpha = .14 + Math.random() * .5;
      p.sprite = Math.random() < .77 ? gold : ice;
    }
    function spawnDust(p, initial) {
      p.x = Math.random() * W;
      p.y = initial ? Math.random() * H : H + 8 + Math.random() * 46;
      p.size = 1.8 + Math.random() * 4.6;
      p.speed = 8 + Math.random() * 22; p.drift = 4 + Math.random() * 12;
      p.phase = Math.random() * Math.PI * 2; p.alpha = .12 + Math.random() * .38;
      p.sprite = Math.random() < .56 ? pale : (Math.random() < .6 ? gold : ice);
    }
    function spawnAsh(p, initial) {
      p.x = Math.random() * W;
      p.y = initial ? Math.random() * H : -12 - Math.random() * H * .18;
      p.size = 1.4 + Math.random() * 3.4;
      p.vx = 3 + Math.random() * 11; p.vy = 8 + Math.random() * 18;
      p.sway = 3 + Math.random() * 10; p.phase = Math.random() * Math.PI * 2;
      p.alpha = .11 + Math.random() * .28;
    }
    function seedStars() {
      stars = [];
      var count = W < 600 ? 22 : 40;
      for (var i = 0; i < count; i++) {
        stars.push({ x: Math.random() * W, y: Math.random() * H * .62, size: 1.7 + Math.random() * 3.4, tw: .5 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2, alpha: .3 + Math.random() * .48 });
      }
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var narrow = W < 600;
      particles = []; var count = narrow ? 10 : 18;
      for (var i = 0; i < count; i++) { var p = {}; spawn(p, true); particles.push(p); }
      dust = []; var dcount = narrow ? 18 : 32;
      for (var d = 0; d < dcount; d++) { var q = {}; spawnDust(q, true); dust.push(q); }
      ash = []; var acount = narrow ? 10 : 20;
      for (var a = 0; a < acount; a++) { var f = {}; spawnAsh(f, true); ash.push(f); }
      seedStars();
      streak = null; nextStreak = 0;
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
      if (!streak) {
        if (!nextStreak) nextStreak = t + (W < 600 ? 1500 : 900);
        if (t >= nextStreak) {
          var life = .7 + Math.random() * .35;
          var ang = .34 + Math.random() * .15;
          var speed = (W * .32 + Math.random() * W * .16) / life;
          streak = { x: W * (.58 + Math.random() * .36), y: H * (.05 + Math.random() * .29), dx: -Math.cos(ang), dy: Math.sin(ang), speed: speed, length: W * (.10 + Math.random() * .08), life: life, age: 0, alpha: .45 + Math.random() * .35 };
        }
      }
      if (streak) {
        streak.age += dt;
        streak.x += streak.dx * streak.speed * dt; streak.y += streak.dy * streak.speed * dt;
        var su = Math.min(1, streak.age / streak.life), sfade = Math.sin(Math.PI * su);
        if (sfade > .01) {
          var tx = streak.x - streak.dx * streak.length, ty = streak.y - streak.dy * streak.length;
          var grad = ctx.createLinearGradient(tx, ty, streak.x, streak.y);
          grad.addColorStop(0, "rgba(130,220,255,0)"); grad.addColorStop(.72, "rgba(178,232,255,.35)"); grad.addColorStop(1, "rgba(255,246,208,.95)");
          ctx.globalAlpha = streak.alpha * sfade; ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.2, W / 520); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(streak.x, streak.y); ctx.stroke();
          ctx.drawImage(starSprite, streak.x - 7, streak.y - 7, 14, 14);
        }
        if (streak.age >= streak.life) { streak = null; nextStreak = t + (W < 600 ? 5200 : 3600) + Math.random() * 4200; }
      }
      for (var si = 0; si < stars.length; si++) {
        var st = stars[si];
        var tw = .22 + .78 * Math.pow(.5 + .5 * Math.sin(ts * st.tw + st.phase), 3);
        ctx.globalAlpha = st.alpha * tw;
        ctx.drawImage(starSprite, st.x - st.size * .5, st.y - st.size * .5, st.size, st.size);
      }
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i]; p.y -= p.speed * dt; p.phase += dt * .42; p.x += Math.sin(p.phase) * p.drift * dt;
        var lift = clamp(p.y / (H * .35), 0, 1);
        ctx.globalAlpha = p.alpha * lift;
        ctx.drawImage(p.sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        if (p.y < H * .12) spawn(p, false);
      }
      for (var di = 0; di < dust.length; di++) {
        var d = dust[di]; d.y -= d.speed * dt; d.phase += dt * .72; d.x += Math.sin(d.phase) * d.drift * dt;
        if (d.y < -14) spawnDust(d, false);
        ctx.globalAlpha = d.alpha * (.4 + .6 * Math.abs(Math.sin(d.phase * .7)));
        ctx.drawImage(d.sprite, d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
      }
      ctx.globalCompositeOperation = "source-over";
      for (var ai = 0; ai < ash.length; ai++) {
        var f = ash[ai]; f.phase += dt * .9; f.x += (f.vx + Math.sin(f.phase) * f.sway) * dt; f.y += f.vy * dt;
        if (f.y > H + 14 || f.x > W + 16) spawnAsh(f, false);
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(ashSprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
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

  // v13.8.22 — ruins: more sparks with short glow trails + slow ash drifting above the fires.
  function setupRuinSparks() {
    var canvas = $("#fh-ruin-sparks");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 1, H = 1, dpr = 1, raf = 0, last = 0, visible = true, narrow = false;
    var sparks = [], ashes = [];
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
    var ashSprite = document.createElement("canvas"); ashSprite.width = 32; ashSprite.height = 32;
    var ag = ashSprite.getContext("2d"), agr = ag.createRadialGradient(16, 16, 0, 16, 16, 16);
    agr.addColorStop(0, "rgba(230,240,247,.72)"); agr.addColorStop(.5, "rgba(155,179,197,.28)"); agr.addColorStop(1, "rgba(125,149,169,0)");
    ag.fillStyle = agr; ag.fillRect(0, 0, 32, 32);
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
    function resetAsh(a, seed) {
      a.x = Math.random() * W;
      a.y = seed ? Math.random() * H : -8 - Math.random() * H * .16;
      a.size = 1.2 + Math.random() * 3.2;
      a.vx = 4 + Math.random() * 12; a.vy = 10 + Math.random() * 17;
      a.sway = 4 + Math.random() * 10; a.phase = Math.random() * Math.PI * 2;
      a.alpha = .1 + Math.random() * .25;
    }
    function resize() {
      narrow = window.matchMedia("(max-width: 720px)").matches;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sparks = []; var count = narrow ? 12 : 24;
      for (var i = 0; i < count; i++) { var p = {}; reset(p, true); sparks.push(p); }
      ashes = []; var acount = narrow ? 8 : 16;
      for (var a = 0; a < acount; a++) { var f = {}; resetAsh(f, true); ashes.push(f); }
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
        var a = p.alpha * Math.sin(Math.PI * u) * (.8 + .2 * Math.sin(p.phase + p.age * 3.1));
        ctx.globalAlpha = a * .28;
        ctx.drawImage(p.sprite, x - p.size * .3, y - p.size * .06, p.size * .6, p.size * 2.1);
        ctx.globalAlpha = a;
        ctx.drawImage(p.sprite, x - p.size / 2, y - p.size / 2, p.size, p.size);
      }
      ctx.globalCompositeOperation = "source-over";
      for (var ai = 0; ai < ashes.length; ai++) {
        var c = ashes[ai]; c.phase += dt * .9; c.x += (c.vx + Math.sin(c.phase) * c.sway) * dt; c.y += c.vy * dt;
        if (c.y > H + 12 || c.x > W + 14) resetAsh(c, false);
        ctx.globalAlpha = c.alpha;
        ctx.drawImage(ashSprite, c.x - c.size / 2, c.y - c.size / 2, c.size, c.size);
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

  // v13.16.3/13.16.4 — the FH 06 release and FH 01 manifesto blocks share a falling-particle field:
  // glowing embers with short trails, ash, twinkling stardust and rare light streaks.
  function setupSceneParticles(canvasSelector, hostSelector, config) {
    var canvas = $(canvasSelector);
    var host = $(hostSelector);
    if (!canvas || !host) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var W = 0, H = 0, dpr = 1, embers = [], ashes = [], glints = [], streak = null, nextStreak = 0, raf = 0, last = 0, visible = true;
    function makeSprite(rgb) {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,248,225,1)");
      gr.addColorStop(.2, "rgba(" + rgb + ",.95)");
      gr.addColorStop(.55, "rgba(" + rgb + ",.26)");
      gr.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
    }
    function makeStarSprite() {
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      var g = c.getContext("2d"); var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,.98)");
      gr.addColorStop(.25, "rgba(183,235,255,.58)");
      gr.addColorStop(1, "rgba(110,205,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      g.strokeStyle = "rgba(228,248,255,.9)"; g.lineWidth = 1.6; g.lineCap = "round";
      g.beginPath(); g.moveTo(16, 2); g.lineTo(16, 30); g.moveTo(2, 16); g.lineTo(30, 16); g.stroke();
      return c;
    }
    var gold = makeSprite("255,190,95"), ice = makeSprite("125,225,255"), orange = makeSprite("255,142,75"), ashSprite = makeSprite("196,211,222"), starSprite = makeStarSprite();
    function resetEmber(p, seed) {
      p.size = 2.4 + Math.random() * 6.4;
      p.x = Math.random() * W;
      p.y = seed ? Math.random() * H : -p.size - Math.random() * 30;
      p.vy = 20 + Math.random() * 34; p.vx = -3 - Math.random() * 10; p.sway = 2 + Math.random() * 8;
      p.phase = Math.random() * Math.PI * 2; p.alpha = .25 + Math.random() * .5;
      p.sprite = Math.random() < .45 ? gold : (Math.random() < .6 ? orange : ice);
    }
    function resetAsh(p, seed) {
      p.size = 1.5 + Math.random() * 3.5;
      p.x = Math.random() * W;
      p.y = seed ? Math.random() * H : -p.size - Math.random() * 20;
      p.vy = 12 + Math.random() * 22; p.vx = -2 - Math.random() * 8; p.sway = 4 + Math.random() * 12;
      p.phase = Math.random() * Math.PI * 2; p.alpha = .14 + Math.random() * .3;
    }
    function resetGlint(p, seed) {
      p.size = 1.4 + Math.random() * 3.2;
      p.x = Math.random() * W;
      p.y = seed ? Math.random() * H : -p.size - Math.random() * 20;
      p.vy = 7 + Math.random() * 16; p.vx = -2 + Math.random() * 5; p.sway = 2 + Math.random() * 7;
      p.tw = .5 + Math.random() * 1.8; p.phase = Math.random() * Math.PI * 2; p.alpha = .18 + Math.random() * .5;
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var narrow = W < 600, i, p;
      embers = []; var ec = narrow ? config.embers[0] : config.embers[1];
      for (i = 0; i < ec; i++) { p = {}; resetEmber(p, true); embers.push(p); }
      ashes = []; var ac = narrow ? config.ashes[0] : config.ashes[1];
      for (i = 0; i < ac; i++) { p = {}; resetAsh(p, true); ashes.push(p); }
      glints = []; var gc = narrow ? config.glints[0] : config.glints[1];
      for (i = 0; i < gc; i++) { p = {}; resetGlint(p, true); glints.push(p); }
      streak = null; nextStreak = 0;
      if (reduceMQ.matches) ctx.clearRect(0, 0, W, H);
    }
    function frame(t) {
      raf = 0;
      if (reduceMQ.matches || !visible) return;
      if (!last) last = t;
      if (t - last < 32) { raf = window.requestAnimationFrame(frame); return; }
      var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
      var ts = t * .001, i, p;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      if (!streak) {
        if (!nextStreak) nextStreak = t + 900;
        if (t >= nextStreak) {
          var life = .65 + Math.random() * .45;
          var sx = W * (.5 + Math.random() * .45), sy = H * (.04 + Math.random() * .22);
          streak = { sx: sx, sy: sy, ex: sx - W * (.16 + Math.random() * .15), ey: sy + H * (.12 + Math.random() * .1), life: life, age: 0, alpha: .55 + Math.random() * .35 };
        }
      }
      if (streak) {
        streak.age += dt;
        var su = Math.min(1, streak.age / streak.life), sfade = Math.sin(Math.PI * su);
        var x = streak.sx + (streak.ex - streak.sx) * su, y = streak.sy + (streak.ey - streak.sy) * su;
        var pu = Math.max(0, su - .12), px = streak.sx + (streak.ex - streak.sx) * pu, py = streak.sy + (streak.ey - streak.sy) * pu;
        if (sfade > .01) {
          var sg = ctx.createLinearGradient(px, py, x, y);
          sg.addColorStop(0, "rgba(255,228,164,0)"); sg.addColorStop(.7, "rgba(255,219,148,.4)"); sg.addColorStop(1, "rgba(255,247,222,.95)");
          ctx.globalAlpha = streak.alpha * sfade; ctx.strokeStyle = sg; ctx.lineWidth = Math.max(1.2, W / 560); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
          ctx.drawImage(starSprite, x - 7, y - 7, 14, 14);
        }
        if (streak.age >= streak.life) { streak = null; nextStreak = t + (W < 600 ? config.streak[0] : config.streak[1]) + Math.random() * 4000; }
      }
      for (i = 0; i < glints.length; i++) {
        p = glints[i]; p.y += p.vy * dt; p.phase += dt * .8; p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
        if (p.y > H + p.size) resetGlint(p, false);
        ctx.globalAlpha = p.alpha * (.25 + .75 * Math.pow(.5 + .5 * Math.sin(ts * p.tw + p.phase), 2));
        ctx.drawImage(starSprite, p.x - p.size * .5, p.y - p.size * .5, p.size, p.size);
      }
      for (i = 0; i < embers.length; i++) {
        p = embers[i]; p.y += p.vy * dt; p.phase += dt * .8; p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
        if (p.y > H + p.size || p.x < -20) resetEmber(p, false);
        ctx.globalAlpha = p.alpha * .24;
        ctx.drawImage(p.sprite, p.x - p.size * .28, p.y - p.size * 1.7, p.size * .56, p.size * 2.2);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(p.sprite, p.x - p.size * .5, p.y - p.size * .5, p.size, p.size);
      }
      ctx.globalCompositeOperation = "source-over";
      for (i = 0; i < ashes.length; i++) {
        p = ashes[i]; p.y += p.vy * dt; p.phase += dt * .9; p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
        if (p.y > H + p.size || p.x < -12) resetAsh(p, false);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(ashSprite, p.x - p.size * .5, p.y - p.size * .5, p.size, p.size);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      raf = window.requestAnimationFrame(frame);
    }
    function kick() { if (!raf && visible && !reduceMQ.matches) { last = 0; raf = window.requestAnimationFrame(frame); } }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) kick(); else if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: .01 }).observe(host);
    }
    resize(); kick();
    if ("ResizeObserver" in window) new ResizeObserver(function () { resize(); }).observe(canvas);
    window.addEventListener("resize", resize, { passive: true });
    var onReduce = function () { if (reduceMQ.matches) { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } ctx.clearRect(0, 0, W, H); } else kick(); };
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onReduce); else if (reduceMQ.addListener) reduceMQ.addListener(onReduce);
  }

  function setupReleaseParticles() {
    setupSceneParticles("#fh-release-particles", "#fh-release", { embers: [12, 24], ashes: [12, 22], glints: [20, 36], streak: [4200, 2600] });
  }

  function setupManifestoParticles() {
    setupSceneParticles("#fh-manifesto-particles", "#fh-manifesto", { embers: [14, 26], ashes: [8, 14], glints: [18, 30], streak: [5200, 3400] });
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
  setupReleaseParticles();
  setupManifestoParticles();
  setupHeroSpotlight();
  setupRipple();
  syncHeroBeam();
  if (heroBgImg) heroBgImg.addEventListener("load", syncHeroBeam);
  window.addEventListener("resize", syncHeroBeam, { passive: true });
  window.addEventListener("load", syncHeroBeam);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", syncHeroBeam); else if (reduceMQ.addListener) reduceMQ.addListener(syncHeroBeam);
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
