// Classic site: lightweight UI script (polished for fast start).
(function () {
  "use strict";

  var audio = document.getElementById("bg-music");
  var volumeSlider = document.getElementById("volume-control");

  if (audio) {
    audio.volume = 0.2;
    if (volumeSlider) {
      volumeSlider.value = "0.2";
      volumeSlider.addEventListener("input", function () {
        audio.volume = Math.max(0, Math.min(1, Number(volumeSlider.value) || 0));
      });
    }

    window.playMusic = function () {
      if (audio.paused) audio.play().catch(function () {});
      else audio.pause();
    };

    // Keep the icon state honest even when a keyboard/media key toggles playback.
    var button = document.querySelector(".music-button");
    var syncPlaying = function () {
      if (button) button.setAttribute("aria-pressed", audio.paused ? "false" : "true");
    };
    ["play", "pause", "ended"].forEach(function (evt) { audio.addEventListener(evt, syncPlaying); });
    syncPlaying();

    // Browsers may require one gesture before audio starts; the first click does it.
    var firstGesture = function () {
      if (audio.paused) audio.play().catch(function () {});
      document.removeEventListener("click", firstGesture);
      document.removeEventListener("keydown", firstGesture);
    };
    document.addEventListener("click", firstGesture, { once: true });
    document.addEventListener("keydown", firstGesture, { once: true });
  }

  // Subtle pointer parallax only where it exists and motion is welcome.
  var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canHover && !reduce) {
    var targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    document.addEventListener("mousemove", function (e) {
      targetX = (e.clientX - window.innerWidth / 2) * 0.02;
      targetY = (e.clientY - window.innerHeight / 2) * 0.02;
    }, { passive: true });
    (function animateParallax() {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      document.body.style.setProperty("--bg-x", currentX + "px");
      document.body.style.setProperty("--bg-y", currentY + "px");
      window.requestAnimationFrame(animateParallax);
    })();
  }
})();
