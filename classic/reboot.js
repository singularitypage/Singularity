/* ═══════════════════════════════════════════════════════════════════
   SINGULARITY v13.4.1 · RESTART SYSTEM
   The exit from the archived site is a short, self-contained reboot:
   a compositor-friendly CSS show + one low-resolution canvas for glyph
   rain + a tiny procedural Web Audio score. No images, video or audio
   files are downloaded for it. Hard runtime: under ten seconds.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.SingularityReboot) return;

  var DURATION = 10400;
  var TERMINAL_AT = 6300;
  var PHASES = [
    { at: 0, key: 'corrupt', accent: '#ff2a6d', label: 'SIGNAL LOST', detail: 'ARCHIVE.EXE // CONNECTION TERMINATED' },
    { at: 950, key: 'kernel', accent: '#b67cff', label: 'KERNEL RESTORE', detail: 'MOUNTING /SINGULARITY/BOOT' },
    { at: 3000, key: 'rebuild', accent: '#11e4ff', label: 'REWRITING MEMORY', detail: 'PACKET STREAM 7.33 TB/S // REBUILDING INTERFACE' },
    { at: 4500, key: 'storm', accent: '#d466ff', label: 'SIGNAL OVERLOAD', detail: 'REALITY BUFFER // OVERFLOW' },
    { at: 6300, key: 'terminal', accent: '#ff304f', label: 'SYSTEM REBOOTING', detail: 'SINGULARITY OS // CORE RECOVERY' }
  ];
  var active = false, complete = false, root = null, canvas = null, ctx2d = null;
  var startedAt = 0, phaseIndex = -1, raf = 0, fallbackTimer = 0;
  var statusEl, detailEl, fillEl, percentEl, flashEl;
  var termPercent, termHeading, termDetail, termSegs = [], termStep = -1;
  var targetHref = '../?edition=modern';
  var audio = null, lastRain = -1000, lastStorm = -1000, stormBars = null;
  var columns = [], glyphs = '01<>{}[]#/\\XNV7:+=*RESTART8777SYSTEM';
  var stormPalette = ['#f4e5ff', '#c89aff', '#8753ff', '#e04cff', '#4fc9ff', '#2a1269', '#160a3e'];

  function calm() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function markup() {
    var log = [
      ['00:01', 'ARCHIVE_EXIT', 'ACCEPTED'],
      ['00:09', 'BOOTROM_HANDSHAKE', 'OK'],
      ['01:24', 'KERNEL_RELOCATE', 'OK'],
      ['02:17', 'MEMORY_REBUILD', 'RUN'],
      ['03:44', 'CHROMA_LOCK', 'SYNC'],
      ['04:51', 'INTERFACE_MOUNT', 'READY']
    ].map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span><em>' + r[2] + '</em></li>'; }).join('');
    return '' +
      '<canvas class="srb__rain" aria-hidden="true"></canvas>' +
      '<div class="srb__halo" aria-hidden="true"></div>' +
      '<div class="srb__grid" aria-hidden="true"></div>' +
      '<div class="srb__rings" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<div class="srb__marquees" aria-hidden="true">' +
        '<div class="srb__marquee srb__marquee--one"><span>SINGULARITY // RESTART SYSTEM // REBUILD THE INTERFACE // ARCHIVE_EXIT ACCEPTED // SINGULARITY // RESTART SYSTEM // REBUILD THE INTERFACE // ARCHIVE_EXIT ACCEPTED // </span></div>' +
        '<div class="srb__marquee srb__marquee--two"><span>NO SIGNAL // KERNEL RESTORE // MEMORY IS PLASTIC // NEW REALITY LOADING // NO SIGNAL // KERNEL RESTORE // MEMORY IS PLASTIC // NEW REALITY LOADING // </span></div>' +
      '</div>' +
      '<div class="srb__tears" aria-hidden="true">' +
        '<i style="--y:12%;--h:2px;--d:1.7s;--delay:-.2s"></i><i style="--y:24%;--h:7px;--d:2.3s;--delay:-1.1s"></i><i style="--y:38%;--h:1px;--d:1.19s;--delay:-.6s"></i><i style="--y:51%;--h:11px;--d:2.7s;--delay:-1.9s"></i><i style="--y:63%;--h:3px;--d:1.43s;--delay:-.8s"></i><i style="--y:74%;--h:5px;--d:2.1s;--delay:-.3s"></i><i style="--y:86%;--h:2px;--d:1.92s;--delay:-1.25s"></i>' +
      '</div>' +
      '<div class="srb__collapse" aria-hidden="true">' +
        '<small>ARCHIVE.EXE // ERR_0x13.4</small>' +
        '<strong data-text="SIGNAL LOST">SIGNAL LOST</strong>' +
        '<span>RECOVERY PROTOCOL STARTED</span>' +
      '</div>' +
      '<div class="srb__storm-code" aria-hidden="true"><span>◈</span> SIGNAL_OVERFLOW // 0xSYS</div>' +
      '<div class="srb__terminal" aria-hidden="true">' +
        '<div class="srb__term-box">' +
          '<div class="srb__term-head"><i>‹</i><strong class="srb__term-heading">SYSTEM REBOOTING</strong><i>›</i></div>' +
          '<p class="srb__term-sub"><span>SINGULARITY OS</span> <b>VER 13.4.1</b> <span>// SYS RECOVERY</span></p>' +
          '<p class="srb__term-process">PROCESS: <b class="srb__term-percent">000%</b></p>' +
          '<div class="srb__term-bar">' +
            '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>' +
            '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>' +
          '</div>' +
          '<p class="srb__term-foot"><span class="srb__term-detail">MOUNTING /SINGULARITY/BOOT</span><span>CORE_RECOVERY.EXE</span></p>' +
        '</div>' +
      '</div>' +
      '<div class="srb__hud" aria-hidden="true">' +
        '<header class="srb__top">' +
          '<span class="srb__brand"><i></i>SINGULARITY <small>// OS 13.04</small></span>' +
          '<span class="srb__topmeta">ARCHIVE_EXIT <i>///</i> RECOVERY NODE 13.04 <i>///</i> REBOOT</span>' +
          '<span class="srb__time">SYS.TIME // <b class="srb__clock">00:00:00</b></span>' +
        '</header>' +
        '<div class="srb__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '<aside class="srb__rail srb__rail--left">' +
          '<p class="srb__label">// BOOT TRACE</p>' +
          '<ol class="srb__log">' + log + '</ol>' +
          '<p class="srb__hex">0x13.04 / NODE_07<br>CHANNEL: ARCHIVE→LIVE<br>PACKETS: 00.13.04.22</p>' +
        '</aside>' +
        '<aside class="srb__rail srb__rail--right">' +
          '<p class="srb__label">// TELEMETRY</p>' +
          '<ul class="srb__meters">' +
            '<li><span>NEURAL</span><i><b style="--v:.92"></b></i><em>92</em></li>' +
            '<li><span>CHROMA</span><i><b style="--v:.74"></b></i><em>74</em></li>' +
            '<li><span>MEMORY</span><i><b style="--v:.61"></b></i><em>61</em></li>' +
            '<li><span>UPLINK</span><i><b style="--v:.83"></b></i><em>83</em></li>' +
          '</ul>' +
          '<div class="srb__scanbox"><span>SCANNING INTERFACE</span><i></i><i></i><i></i><i></i><i></i></div>' +
        '</aside>' +
        '<section class="srb__hero">' +
          '<p class="srb__eyebrow"><span>EMERGENCY BOOT SEQUENCE</span><b>0x13.4</b></p>' +
          '<h1 class="srb__title" aria-label="RESTART SYSTEM">' +
            '<span class="srb__word" data-text="RESTART">RESTART</span>' +
            '<span class="srb__word srb__word--second" data-text="SYSTEM">SYSTEM</span>' +
          '</h1>' +
          '<p class="srb__translit">ПЕРЕЗАГРУЗКА СИСТЕМЫ <i>//</i> ВОЗВРАТ К НОВОЙ ВЕРСИИ</p>' +
        '</section>' +
        '<div class="srb__core">' +
          '<div class="srb__status"><i></i><span class="srb__status-text">SIGNAL LOST</span><small>v13.4.1</small></div>' +
          '<p class="srb__detail">ARCHIVE.EXE // CONNECTION TERMINATED</p>' +
          '<div class="srb__bar"><i></i></div>' +
          '<div class="srb__meta"><span>RESTART_SYSTEM.EXE // DO NOT POWER OFF</span><b class="srb__percent">000%</b></div>' +
        '</div>' +
      '</div>' +
      '<div class="srb__scan" aria-hidden="true"></div>' +
      '<div class="srb__vignette" aria-hidden="true"></div>' +
      '<div class="srb__flash" aria-hidden="true"></div>' +
      '<button class="srb__skip" type="button"><kbd>ESC</kbd><span>SKIP SEQUENCE</span></button>';
  }

  // ── Tiny procedural score: oscillators + filtered white noise only. ──
  function initAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      var ac = new AC();
      var master = ac.createGain();
      var comp = ac.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 16; comp.ratio.value = 5;
      comp.attack.value = .004; comp.release.value = .22;
      master.connect(comp); comp.connect(ac.destination);
      var base = ac.currentTime + .035;
      master.gain.setValueAtTime(.0001, ac.currentTime);
      master.gain.exponentialRampToValueAtTime(.11, base + .12);
      master.gain.setValueAtTime(.11, base + 8.45);
      master.gain.exponentialRampToValueAtTime(.0001, base + 9.55);
      try { ac.resume(); } catch (e) {}

      var noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 1.5), ac.sampleRate);
      var nd = noiseBuf.getChannelData(0);
      for (var n = 0; n < nd.length; n++) nd[n] = Math.random() * 2 - 1;

      function tone(type, f0, f1, dur, peak, at, cutoff) {
        try {
          var t = base + at, o = ac.createOscillator(), g = ac.createGain();
          o.type = type; o.frequency.setValueAtTime(Math.max(1, f0), t);
          if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
          g.gain.setValueAtTime(.0001, t);
          g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + Math.min(.035, dur * .25));
          g.gain.exponentialRampToValueAtTime(.0001, t + dur);
          if (cutoff) {
            var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff; lp.Q.value = .7;
            o.connect(lp); lp.connect(g);
          } else o.connect(g);
          g.connect(master); o.start(t); o.stop(t + dur + .04);
        } catch (e) {}
      }
      function noise(at, dur, peak, freq, q, type, freq2) {
        try {
          var t = base + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
          s.buffer = noiseBuf; s.loop = true; f.type = type || 'bandpass'; f.Q.value = q || 1;
          f.frequency.setValueAtTime(freq, t);
          if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
          g.gain.setValueAtTime(.0001, t);
          g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + Math.min(.012, dur * .2));
          g.gain.exponentialRampToValueAtTime(.0001, t + dur);
          s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .03);
        } catch (e) {}
      }

      // 0.0 — archive signal breaks apart: gated noise stutters and falling relays.
      [.035, .12, .245, .32, .435, .515, .64, .735, .84, .9].forEach(function (at, i) {
        noise(at, .025 + (i % 3) * .019, .24 + (i % 2) * .06, 1900 + (i % 4) * 760, 2.2);
        if (i % 2 === 0) tone('square', 860 - i * 28, 380 - i * 15, .038, .03, at + .004);
      });
      tone('sine', 92, 440, .82, .13, .12);
      tone('sawtooth', 55, 55, 1.05, .17, .02, 310);

      // 0.95 — kernel restore: soft sub thump, quiet power sweep, status chirps.
      tone('sine', 96, 43, .62, .26, .95);
      noise(.95, .36, .075, 220, .8, 'lowpass');
      for (var i = 0; i < 18; i++) {
        var at = 1.22 + i * .092, hz = 720 + ((i * 431) % 1480);
        tone(i % 3 ? 'square' : 'triangle', hz, hz * .91, .026 + (i % 2) * .009, .019, at);
      }

      // 3.0 — rebuild: rising turbine tone, bands of static, relay ticks.
      tone('sawtooth', 61, 122, 1.24, .075, 3.0, 520);
      tone('sine', 244, 122, .9, .055, 3.0);
      noise(3.0, .16, .22, 3300, 1.8);
      noise(3.52, .07, .16, 1400, 2.2);
      for (var j = 0; j < 13; j++) tone('square', 1450 + (j % 4) * 330, 1220 + (j % 4) * 300, .018, .012, 3.21 + j * .142);
      tone('sine', 54, 108, .8, .13, 3.8);

      // 5.1 — turbulence: low warning pulses, soft descending instability sweep.
      noise(5.08, .23, .17, 480, 1.1);
      [5.12, 5.48, 5.84].forEach(function (at) { tone('square', 286, 214, .18, .055, at, 880); tone('sine', 143, 107, .2, .09, at); });
      tone('sawtooth', 155, 61, .72, .06, 5.56, 420);

      // 6.4 — accepted: sparks and upward phase-lock.
      noise(6.4, .11, .2, 4200, 2.1); tone('sine', 74, 37, .58, .2, 6.4); tone('sawtooth', 88, 176, .95, .065, 6.42, 690);

      // 7.65 — online: restrained four-note uplink and airy shimmer.
      [523.25, 659.25, 783.99, 1046.5].forEach(function (hz, k) { tone('triangle', hz, hz, .34, .07, 7.65 + k * .085); });
      tone('sine', 130.81, 196, .84, .1, 7.66);
      tone('sine', 196, 293.66, .72, .055, 7.8);
      noise(7.65, .75, .045, 5400, .8, 'highpass');

      // 8.85 — exit sweep melts into the new interface.
      tone('sine', 220, 880, .66, .065, 8.85);
      tone('triangle', 440, 1318.5, .55, .035, 8.96);
      noise(8.86, .58, .06, 800, .8, 'bandpass', 5600);
      return { ctx: ac, master: master };
    } catch (e) { return null; }
  }

  function silenceOldPage() {
    var media = document.querySelectorAll('audio, video');
    for (var i = 0; i < media.length; i++) {
      try { media[i].pause(); media[i].muted = true; } catch (e) {}
    }
  }

  function sizeRain() {
    if (!canvas) return;
    var w = Math.max(220, Math.floor(window.innerWidth * .5));
    var h = Math.max(220, Math.floor(window.innerHeight * .5));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    var cols = Math.ceil(w / 9), next = [];
    for (var i = 0; i < cols; i++) {
      var old = columns[i];
      next.push(old ? old : { y: Math.random() * h, s: 10 + Math.random() * 19, speed: 1.2 + Math.random() * 2.4 });
    }
    columns = next;
    if (ctx2d) { ctx2d.font = '8px Consolas, "Courier New", monospace'; ctx2d.textBaseline = 'top'; }
  }

  function drawRain(elapsed) {
    if (!ctx2d || elapsed - lastRain < 64) return;
    lastRain = elapsed;
    var w = canvas.width, h = canvas.height;
    ctx2d.globalCompositeOperation = 'destination-out';
    ctx2d.fillStyle = 'rgba(0,0,0,.145)'; ctx2d.fillRect(0, 0, w, h);
    ctx2d.globalCompositeOperation = 'source-over';
    for (var i = 0; i < columns.length; i++) {
      var c = columns[i]; c.y += c.speed;
      if (c.y > h + Math.random() * 90) { c.y = -20 - Math.random() * 120; c.speed = 1.2 + Math.random() * 2.4; }
      var ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      ctx2d.fillStyle = i % 5 === 0 ? 'rgba(252,238,10,.42)' : (i % 7 === 0 ? 'rgba(255,42,109,.34)' : 'rgba(0,240,255,.38)');
      ctx2d.fillText(ch, i * 9, c.y);
      if (i % 3 === 0) { ctx2d.fillStyle = 'rgba(220,255,245,.5)'; ctx2d.fillText(glyphs.charAt((i * 7 + Math.floor(elapsed / 160)) % glyphs.length), i * 9, c.y - 10); }
    }
  }

  // Reference-inspired violet signal storm. A pre-decided set of vertical
  // streams is painted as stepped rectangular pixels on the small canvas:
  // no SVG filters, no blur passes, no per-frame DOM creation.
  function initStorm() {
    stormBars = [];
    for (var i = 0; i < 17; i++) {
      stormBars.push({
        x: (i + .23 + Math.random() * .55) / 17,
        w: 1 + Math.random() * 3.4,
        speed: .45 + Math.random() * 1.5,
        phase: Math.random() * 6.28,
        amp: 2 + Math.random() * 15,
        jump: .8 + Math.random() * 2.8,
        spread: .6 + Math.random() * 2.1,
        top: Math.random() * .18,
        alpha: .29 + Math.random() * .48
      });
    }
    lastStorm = -1000;
  }
  function drawStorm(elapsed) {
    if (!ctx2d) return;
    if (!stormBars) initStorm();
    if (elapsed - lastStorm < 58) return;
    lastStorm = elapsed;
    var w = canvas.width, h = canvas.height, t = elapsed / 1000;
    var bg = ctx2d.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#08051a'); bg.addColorStop(.20, '#180c3d'); bg.addColorStop(.44, '#321367');
    bg.addColorStop(.62, '#241052'); bg.addColorStop(.82, '#120a34'); bg.addColorStop(1, '#050516');
    ctx2d.globalAlpha = 1; ctx2d.fillStyle = bg; ctx2d.fillRect(0, 0, w, h);

    // Soft violet haze ribbons — broad, translucent, cheap rectangles.
    for (var hz = 0; hz < stormBars.length; hz += 2) {
      var hb = stormBars[hz], hx = hb.x * w + Math.sin(t * hb.speed + hb.phase) * hb.amp;
      var wide = hb.w * (8 + hz % 5 * 3);
      var glow = ctx2d.createLinearGradient(hx - wide, 0, hx + wide, 0);
      glow.addColorStop(0, 'rgba(80,35,200,0)'); glow.addColorStop(.5, hz % 4 ? 'rgba(128,69,255,.23)' : 'rgba(225,58,255,.20)'); glow.addColorStop(1, 'rgba(70,40,220,0)');
      ctx2d.fillStyle = glow; ctx2d.fillRect(hx - wide, 0, wide * 2, h);
    }

    // Stepped vertical rivers: pixel blocks cluster around bright filaments.
    for (var b = 0; b < stormBars.length; b++) {
      var bar = stormBars[b], base = bar.x * w;
      var x = base + Math.sin(t * bar.speed * 2.1 + bar.phase) * bar.amp;
      x += (Math.floor(t * bar.jump + bar.phase) % 5 - 2) * (.7 + bar.w * .6);
      var yTop = h * bar.top;
      var line = ctx2d.createLinearGradient(0, 0, 0, h);
      line.addColorStop(0, 'rgba(105,65,255,0)'); line.addColorStop(.1, 'rgba(132,80,255,.08)');
      line.addColorStop(.30, 'rgba(189,131,255,' + (bar.alpha * .6) + ')');
      line.addColorStop(.54, 'rgba(242,222,255,' + bar.alpha + ')');
      line.addColorStop(.77, 'rgba(139,84,255,' + (bar.alpha * .52) + ')'); line.addColorStop(1, 'rgba(57,28,180,0)');
      ctx2d.globalAlpha = 1; ctx2d.fillStyle = line; ctx2d.fillRect(x, yTop, Math.max(1, bar.w), h - yTop);
      for (var k = 0; k < 24; k++) {
        var seed = (k * 7 + b * 13 + Math.floor(t * (1.1 + (b % 4) * .48)) * 5) % 24;
        var yy = (seed * h / 24 + Math.sin(t * bar.speed + bar.phase + k) * 4);
        var ww = Math.max(.6, bar.w * (.45 + ((k * 3 + b) % 5) * .37));
        var xx = x + (((k * 5 + b * 2) % 7) - 3) * bar.spread;
        ctx2d.globalAlpha = .20 + ((k * 7 + b) % 9) * .085;
        ctx2d.fillStyle = stormPalette[(k + b + Math.floor(t * 3 + b)) % stormPalette.length];
        ctx2d.fillRect(xx, yy, ww, 2 + ((k + b) % 4) * 1.8);
        if (k % 4 === 0) ctx2d.fillRect(xx + ww, yy + 2, ww * 2.3, 1.4);
      }
    }
    // Occasional horizontal slice tears across the stream.
    var tick = Math.floor(t * 9);
    for (var j = 0; j < 3; j++) {
      var hash = (tick * 73 + j * 131) % 997;
      if (hash < 112) {
        var sy = (hash * 7 % 100) / 100 * h, sx = ((hash * 19) % 100) / 100 * w;
        ctx2d.globalAlpha = .26; ctx2d.fillStyle = j === 0 ? '#f2e5ff' : (j === 1 ? '#b57cff' : '#00d9ff');
        ctx2d.fillRect(sx - w * .19, sy, w * (.08 + (hash % 17) / 100), 1 + (hash % 4));
      }
    }
    ctx2d.globalAlpha = 1;
  }

  function enterPhase(index) {
    if (index === phaseIndex || !root) return;
    phaseIndex = index;
    var p = PHASES[index];
    root.dataset.phase = p.key;
    root.style.setProperty('--srb-accent', p.accent);
    if (index >= 1) document.documentElement.classList.add('srb-opaque');
    if (statusEl) statusEl.textContent = p.label;
    if (detailEl) detailEl.textContent = p.detail;
    var lines = root.querySelectorAll('.srb__log li');
    var lit = Math.min(lines.length, Math.max(1, Math.ceil((index + 1) * .94)));
    for (var i = 0; i < lines.length; i++) lines[i].classList.toggle('is-on', i < lit);
    // Restart the light flash on each phase cut.
    if (flashEl) { flashEl.classList.remove('is-hit'); void flashEl.offsetWidth; flashEl.classList.add('is-hit'); }
    if (index === 1) { try { sizeRain(); } catch (e) {} }
    if (index === 3) initStorm();
    if (index === 4) { termStep = -1; if (ctx2d) { ctx2d.clearRect(0, 0, canvas.width, canvas.height); } }
  }

  function updateClock(elapsed) {
    var el = root && root.querySelector('.srb__clock'); if (!el) return;
    var total = Math.floor(elapsed / 100);
    var m = Math.floor(total / 600) + 13, s = Math.floor(total / 10) % 60, t = total % 10;
    el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + ':' + t;
  }

  function tick(now) {
    if (!active || complete) return;
    var elapsed = Math.max(0, now - startedAt);
    if (elapsed >= DURATION) { finish(); return; }
    var next = 0;
    while (next + 1 < PHASES.length && elapsed >= PHASES[next + 1].at) next++;
    if (next !== phaseIndex) enterPhase(next);
    var p = elapsed / DURATION;
    if (fillEl) fillEl.style.transform = 'scale3d(' + p.toFixed(4) + ',1,1)';
    if (percentEl) { var pc = ('00' + Math.min(100, Math.floor(p * 100))).slice(-3) + '%'; if (percentEl.textContent !== pc) percentEl.textContent = pc; }
    updateClock(elapsed);
    if (phaseIndex >= 1 && phaseIndex <= 2) drawRain(elapsed);
    else if (phaseIndex === 3) drawStorm(elapsed);
    if (phaseIndex >= 4) {
      var tp = Math.max(0, Math.min(1, (elapsed - TERMINAL_AT) / (DURATION - TERMINAL_AT)));
      var segsOn = Math.min(termSegs.length, Math.floor(tp * termSegs.length + .000001));
      if (segsOn !== termStep) {
        termStep = segsOn;
        for (var k = 0; k < termSegs.length; k++) termSegs[k].classList.toggle('is-on', k < segsOn);
      }
      if (termPercent) {
        var tx = ('00' + Math.min(100, Math.floor(tp * 100))).slice(-3) + '%';
        if (termPercent.textContent !== tx) termPercent.textContent = tx;
      }
      if (termHeading && tp >= .86 && termHeading.textContent !== 'SYSTEM RESTORED') {
        termHeading.textContent = 'SYSTEM RESTORED';
        termDetail.textContent = 'INTERFACE READY // WELCOME BACK';
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function closeAudio() {
    if (!audio) return;
    var a = audio; audio = null;
    try {
      var now = a.ctx.currentTime;
      a.master.gain.cancelScheduledValues(now);
      a.master.gain.setTargetAtTime(.0001, now, .025);
      setTimeout(function () { try { a.ctx.close(); } catch (e) {} }, 180);
    } catch (e) {}
  }

  function keyHandler(e) {
    if (!active) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); }
  }
  function pageHide() { if (audio) { try { audio.ctx.close(); } catch (e) {} audio = null; } }

  function finish() {
    if (complete) return;
    complete = true; active = false;
    cancelAnimationFrame(raf); clearTimeout(fallbackTimer);
    window.removeEventListener('keydown', keyHandler, true);
    window.removeEventListener('resize', sizeRain);
    window.removeEventListener('pagehide', pageHide);
    closeAudio();
    if (root) root.classList.add('srb--leaving');
    try { location.replace(targetHref); } catch (e) {}
  }

  function start(href) {
    if (active) return true;
    if (complete || calm()) return false;
    active = true; complete = false; targetHref = href || targetHref;
    silenceOldPage();
    audio = initAudio();
    root = document.createElement('div');
    root.className = 'srb'; root.id = 'singularity-reboot'; root.dataset.phase = 'corrupt';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'RESTART SYSTEM — перезагрузка интерфейса');
    root.innerHTML = markup();
    document.body.appendChild(root);
    document.documentElement.classList.add('srb-boot-active');
    canvas = root.querySelector('.srb__rain'); ctx2d = canvas ? canvas.getContext('2d') : null;
    statusEl = root.querySelector('.srb__status-text'); detailEl = root.querySelector('.srb__detail');
    fillEl = root.querySelector('.srb__bar i'); percentEl = root.querySelector('.srb__percent'); flashEl = root.querySelector('.srb__flash');
    termPercent = root.querySelector('.srb__term-percent'); termHeading = root.querySelector('.srb__term-heading');
    termDetail = root.querySelector('.srb__term-detail'); termSegs = Array.prototype.slice.call(root.querySelectorAll('.srb__term-bar i')); termStep = -1;
    var skip = root.querySelector('.srb__skip');
    if (skip) skip.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); finish(); });
    window.addEventListener('resize', sizeRain);
    window.addEventListener('keydown', keyHandler, true);
    window.addEventListener('pagehide', pageHide);
    startedAt = performance.now();
    phaseIndex = -1;
    enterPhase(0);
    raf = requestAnimationFrame(tick);
    fallbackTimer = setTimeout(finish, DURATION + 160);
    return true;
  }

  window.SingularityReboot = { start: start, duration: DURATION };
})();
