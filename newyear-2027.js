/* Singularity — author's New Year 2027 letter. Moscow midnight = 21:00 UTC. */
(function () {
  'use strict';
  var START = Date.UTC(2026, 11, 19, 21, 0, 0); // 20 Dec 2026 00:00 MSK
  var NEW_YEAR = Date.UTC(2026, 11, 31, 21, 0, 0); // 1 Jan 2027 00:00 MSK
  var END = Date.UTC(2027, 0, 10, 21, 0, 0); // 11 Jan 2027 00:00 MSK
  var root = document.querySelector('[data-ny-root]');
  if (!root) return;
  // Old dismissal flags from previous site versions must not hide the letter anymore.
  try { localStorage.removeItem('singularity-newyear-2027-before'); localStorage.removeItem('singularity-newyear-2027-after'); } catch (e) {}
  var timer = 0;
  function phaseAt(now) {
    now = now == null ? Date.now() : now;
    if (now < START || now >= END) return null;
    return now < NEW_YEAR ? 'before' : 'after';
  }
  function apply(now) {
    var phase = phaseAt(now);
    var active = phase || 'before';
    root.querySelectorAll('[data-ny-phase]').forEach(function (el) {
      el.hidden = el.getAttribute('data-ny-phase') !== active;
    });
    // The author's letter cannot be dismissed: it is available for the whole season.
    var hidden = !phase;
    root.hidden = hidden;
    if (phase) root.setAttribute('data-ny-active', phase); else root.removeAttribute('data-ny-active');
    root.setAttribute('aria-hidden', hidden ? 'true' : 'false');
    return phase;
  }
  function arm() {
    window.clearTimeout(timer);
    var now = Date.now();
    var next = now < START ? START : now < NEW_YEAR ? NEW_YEAR : now < END ? END : 0;
    if (!next) return;
    timer = window.setTimeout(function () { apply(Date.now()); arm(); }, Math.max(250, Math.min(next - now, 3600000)));
  }
  function refresh() { apply(Date.now()); arm(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  window.addEventListener('pageshow', refresh);

  refresh();
  window.SingularityNewYear = Object.freeze({ start: START, newYear: NEW_YEAR, end: END, phaseAt: phaseAt, apply: apply });
})();
