/* Singularity · visitor beacon client. No cookies, no identifiers sent from JS.
   The server sees the connection's IP (via nginx), keeps only a keyed hash and
   returns two aggregates: all-time unique IPs and unique IPs today (Moscow). */
(function () {
  'use strict';
  var root = document.getElementById('visit-counter');
  if (!root) return;
  var totalEl = root.querySelector('[data-visits-total]');
  var todayEl = root.querySelector('[data-visits-today]');
  var CACHE_KEY = 'singularity.visits.v1';
  var current = readCache();
  var raf = 0;
  var retry = 0;
  var lastRefresh = 0;

  function isCount(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && Number.isSafeInteger(value);
  }
  function readCache() {
    try {
      var value = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (value && isCount(value.total) && isCount(value.today)) return { total: value.total, today: value.today };
    } catch (_) {}
    return { total: 0, today: 0 };
  }
  function saveCache() {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(current)); } catch (_) {}
  }
  function format(value) {
    var language = document.documentElement.lang || 'ru';
    try { return new Intl.NumberFormat(language).format(value); } catch (_) { return String(value); }
  }
  function paint() {
    totalEl.textContent = format(current.total);
    todayEl.textContent = format(current.today);
  }
  function reduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function showStats(data, instant) {
    var target = { total: Number(data.unique), today: Number(data.today) };
    if (!isCount(target.total) || !isCount(target.today)) return false;
    totalEl.style.minWidth = Math.max(1, String(target.total).length) + 'ch';
    todayEl.style.minWidth = Math.max(1, String(target.today).length) + 'ch';
    root.hidden = false;
    requestAnimationFrame(function () { root.classList.add('is-revealed'); });
    window.cancelAnimationFrame(raf);
    var from = { total: current.total, today: current.today };
    if (instant || reduced() || (from.total === target.total && from.today === target.today)) {
      current = target; paint(); saveCache(); return true;
    }
    var started = performance.now();
    var duration = 1500;
    function frame(now) {
      var p = Math.min(1, (now - started) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      current = {
        total: Math.round(from.total + (target.total - from.total) * eased),
        today: Math.round(from.today + (target.today - from.today) * eased)
      };
      paint();
      if (p < 1) raf = requestAnimationFrame(frame);
      else { current = target; paint(); saveCache(); }
    }
    raf = requestAnimationFrame(frame);
    return true;
  }
  function onLiveSite() {
    return window.location.protocol === 'https:' && /(^|\.)singularityofficial\.ru$/i.test(window.location.hostname);
  }
  function refresh() {
    if (!onLiveSite()) return Promise.resolve(false);
    window.clearTimeout(retry);
    lastRefresh = Date.now();
    return fetch('/api/visits', {
      method: 'POST', mode: 'same-origin', cache: 'no-store', credentials: 'omit', keepalive: true,
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('counter unavailable');
      return response.json();
    }).then(function (data) {
      if (!data || data.ok !== true) throw new Error('invalid counter response');
      return showStats(data, false);
    }).catch(function () {
      // A static mirror or a temporary outage: no broken number, try later.
      if (root.hidden) retry = window.setTimeout(refresh, 45000);
      return false;
    });
  }

  // Public, read-only test hook for local design previews; it never calls the API.
  window.SingularityVisits = {
    refresh: refresh,
    render: function (data, instant) { return showStats(data, instant !== false); }
  };
  if ('MutationObserver' in window) {
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  window.addEventListener('pageshow', function (event) {
    if (event.persisted && Date.now() - lastRefresh > 5000) refresh();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && lastRefresh && Date.now() - lastRefresh > 300000) refresh();
  });
  if (onLiveSite()) refresh();
})();
