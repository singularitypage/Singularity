(function () {
  "use strict";
  var KEY = "singularity.edition";
  // The return link is already in the page markup, at the very start of
  // <body>, so it exists even if an original classic script is still loading.
  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest || !target.closest("[data-classic-return]")) return;
    try { localStorage.setItem(KEY, "modern"); } catch (e) {}
    // A normal left click gets the cinematic exit. Modified clicks still
    // open the modern site normally in a new tab/window.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    try {
      if (window.SingularityReboot && window.SingularityReboot.start(target.closest("[data-classic-return]").href)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    } catch (e) {}
  }, true);
})();
