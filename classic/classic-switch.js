(function () {
  "use strict";
  var KEY = "singularity.edition";
  // The return link is already in the page markup, at the very start of
  // <body>, so it exists even if an original classic script is still loading.
  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest || !target.closest("[data-classic-return]")) return;
    try { localStorage.setItem(KEY, "modern"); } catch (e) {}
  }, true);
})();
