(function () {
  "use strict";

  var topTabs = document.querySelector(".top-tabs");
  // Keep the current section visible in the swipeable one-line classic menu.
  function centreActiveTab() {
    var tabs = topTabs;
    if (!tabs) return;
    var active = tabs.querySelector(".tab.active");
    if (!active) return;
    var left = active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
    if (tabs.scrollTo) tabs.scrollTo({ left: Math.max(0, left), behavior: "auto" });
    else tabs.scrollLeft = Math.max(0, left);
  }
  // On laptops the strip may be wider than the screen: let a mouse wheel scroll it sideways.
  if (topTabs) {
    topTabs.addEventListener("wheel", function (event) {
      if (topTabs.scrollWidth <= topTabs.clientWidth || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      topTabs.scrollLeft += event.deltaY;
      event.preventDefault();
    }, { passive: false });
  }

  requestAnimationFrame(centreActiveTab);
  window.addEventListener("load", centreActiveTab, { once: true });
  var mainContent = document.getElementById("main-content");
  if (mainContent && window.MutationObserver) {
    new MutationObserver(function () { window.requestAnimationFrame(centreActiveTab); }).observe(mainContent, { attributes: true, attributeFilter: ["style", "class"] });
  }

  // Background videos are lazy: poster paints at once, video starts after load in idle time.
  var lazyVideos = Array.prototype.slice.call(document.querySelectorAll("video[data-src]"));
  if (!lazyVideos.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var slow = conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""));
  if (reduce || slow) return;

  var loaded = false;
  function loadVideos() {
    if (loaded) return;
    loaded = true;
    lazyVideos.forEach(function (video) {
      var src = video.getAttribute("data-src");
      if (!src) return;
      video.setAttribute("src", src);
      video.load();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });
  }
  function schedule() {
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadVideos, { timeout: 1200 });
    else window.setTimeout(loadVideos, 600);
  }
  if (document.readyState === "complete") schedule(); else window.addEventListener("load", schedule, { once: true });
  window.addEventListener("pointerdown", loadVideos, { once: true, passive: true });
})();
