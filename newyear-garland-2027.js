/* Новогодняя гирлянда-2027: рисует лампочки, считает провисание и перебирает режимы мигания. */
(function () {
  'use strict';
  var head = document.querySelector('.site-head');
  if (!head || document.querySelector('.ny-garland')) return;
  var MODES = ['wave', 'chase', 'blink', 'sparkle', 'aurora'];
  var LABELS = { wave: 'волна', chase: 'бегущий огонь', blink: 'попарное мигание', sparkle: 'искры', aurora: 'переливание' };
  var COLORS = ['#ff5e7d', '#ffd166', '#67f0b2', '#4ed7ff', '#b999ff', '#ff8ad8', '#ffa94d', '#c8f56b'];
  var CYCLE_MS = 8000;
  var root = document.createElement('button');
  root.type = 'button';
  root.className = 'ny-garland';
  root.setAttribute('data-mode', 'wave');
  root.setAttribute('aria-label', 'Гирлянда: волна. Нажмите, чтобы сменить режим.');
  root.title = 'Гирлянда: волна · нажмите, чтобы сменить режим';
  root.innerHTML = '<svg class="ny-garland__cord" aria-hidden="true" focusable="false"><path d=""/></svg><span class="ny-garland__bulbs"></span>';
  var svg = root.querySelector('svg');
  var wire = root.querySelector('path');
  var host = root.querySelector('.ny-garland__bulbs');
  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var timer = 0, index = 0;
  function isReduced() { return !!(reduced && reduced.matches); }
  function hexToRgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(hex, target, t) {
    var a = hexToRgb(hex), b = hexToRgb(target);
    return 'rgb(' + a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }).join(',') + ')';
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function bulbCount(w) {
    if (w <= 560) return clamp(Math.round(w / 29), 10, 16);
    if (w <= 900) return clamp(Math.round(w / 46), 16, 20);
    return clamp(Math.round(w / 52), 20, 28);
  }
  function layout() {
    var w = root.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    var h = root.clientHeight || 38;
    var count = bulbCount(w);
    var pad = w <= 560 ? 18 : 30;
    var top = 3;
    var sag = Math.max(5, Math.min(12, h * 0.28));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    wire.setAttribute('d', 'M 0 ' + top.toFixed(2) + ' Q ' + (w / 2).toFixed(2) + ' ' + (top + sag * 2).toFixed(2) + ' ' + w + ' ' + top.toFixed(2));
    host.textContent = '';
    var seed = 20261226;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (var i = 0; i < count; i++) {
      var t = count > 1 ? i / (count - 1) : 0.5;
      var x = pad + (w - pad * 2) * t;
      var y = top + 4 * sag * t * (1 - t);
      var c = COLORS[i % COLORS.length];
      var bulb = document.createElement('span');
      bulb.className = 'ny-garland__bulb';
      bulb.style.left = (x - 6).toFixed(2) + 'px';
      bulb.style.top = y.toFixed(2) + 'px';
      bulb.style.setProperty('--i', String(i));
      bulb.style.setProperty('--parity', String(Math.floor(i / 2) % 2));
      bulb.style.setProperty('--c', c);
      bulb.style.setProperty('--c-hi', mix(c, '#ffffff', 0.48));
      bulb.style.setProperty('--c-lo', mix(c, '#160d22', 0.36));
      var rgb = hexToRgb(c);
      bulb.style.setProperty('--c-soft', 'rgba(' + rgb.join(',') + ',.42)');
      bulb.style.setProperty('--dur', (1.8 + rnd() * 2.2).toFixed(2) + 's');
      bulb.style.setProperty('--delay', (-rnd() * 3.5).toFixed(2) + 's');
      bulb.innerHTML = '<span class="ny-garland__cap"></span><span class="ny-garland__glass"></span>';
      host.appendChild(bulb);
    }
  }
  function labels(mode) {
    var label = LABELS[mode] || mode;
    root.setAttribute('aria-label', 'Гирлянда: ' + label + '. Нажмите, чтобы сменить режим.');
    root.title = 'Гирлянда: ' + label + ' · нажмите, чтобы сменить режим';
  }
  function setMode(mode) {
    var i = MODES.indexOf(mode);
    if (i < 0) i = 0;
    index = i;
    root.setAttribute('data-mode', MODES[i]);
    labels(MODES[i]);
    return MODES[i];
  }
  function schedule() {
    window.clearTimeout(timer);
    if (isReduced() || document.hidden) return;
    timer = window.setTimeout(function () { setMode(MODES[(index + 1) % MODES.length]); schedule(); }, CYCLE_MS);
  }
  function step(manual) { setMode(MODES[(index + 1) % MODES.length]); if (manual) schedule(); }
  root.addEventListener('click', function () { step(true); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(true); }
  });
  var resizeTimer = 0;
  window.addEventListener('resize', function () { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(layout, 120); });
  document.addEventListener('visibilitychange', schedule);
  if (reduced) {
    if (reduced.addEventListener) reduced.addEventListener('change', schedule);
    else if (reduced.addListener) reduced.addListener(schedule);
  }
  document.documentElement.classList.add('ny-garland-on');
  head.appendChild(root);
  layout();
  setMode('wave');
  schedule();
  window.SingularityGarland = Object.freeze({
    modes: MODES.slice(), labels: LABELS, root: root,
    setMode: function (mode) { setMode(mode); schedule(); return root.getAttribute('data-mode'); },
    next: function () { step(true); return root.getAttribute('data-mode'); },
    layout: layout
  });
})();
