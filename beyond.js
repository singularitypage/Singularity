/* «Сингулярность: За гранью» — ранний доступ.
   Лайтбокс для настоящих скриншотов и мягкая подсказка у ещё не
   подключённой кнопки скачивания. Зависимостей нет. */
(function () {
  'use strict';

  /* ── Download button placeholder ───────────────────────────────────── */
  var downloadButton = document.getElementById('beyond-download-button');
  var downloadNote = document.getElementById('beyond-download-note');
  if (downloadButton && downloadNote) {
    downloadButton.addEventListener('click', function (event) {
      if (!downloadButton.hasAttribute('data-beyond-download-pending')) return;
      event.preventDefault();
      downloadNote.classList.remove('is-flash');
      void downloadNote.offsetWidth;
      downloadNote.classList.add('is-flash');
    });
  }

  /* ── Lightbox ─────────────────────────────────────────────────────── */
  var dialog = document.getElementById('beyond-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var dialogImg = document.getElementById('beyond-lightbox-img');
  var dialogCount = document.getElementById('beyond-lightbox-count');
  var dialogCaption = document.getElementById('beyond-lightbox-caption');
  var closeButton = dialog.querySelector('[data-beyond-lightbox-close]');
  var prevButton = dialog.querySelector('[data-beyond-lightbox-prev]');
  var nextButton = dialog.querySelector('[data-beyond-lightbox-next]');
  var shots = [];
  var currentIndex = 0;
  var lastFocus = null;

  function collectShots() {
    shots = Array.prototype.slice.call(document.querySelectorAll('[data-beyond-shot]'));
  }

  function pad(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function showShot(index) {
    if (!shots.length) return;
    currentIndex = (index + shots.length) % shots.length;
    var link = shots[currentIndex];
    var image = link.querySelector('img');
    var captionEl = link.querySelector('.beyond-shot__cap');
    var full = link.getAttribute('href');
    if (dialogImg && full) dialogImg.src = full;
    if (dialogImg) dialogImg.alt = image ? image.alt : '';
    if (dialogCaption) {
      dialogCaption.textContent = captionEl ? captionEl.innerText.replace(/\s+/g, ' ').trim() : '';
    }
    if (dialogCount) {
      dialogCount.textContent = pad(currentIndex + 1) + ' / ' + pad(shots.length);
    }
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest ? event.target.closest('[data-beyond-shot]') : null;
    if (!link) return;
    event.preventDefault();
    collectShots();
    var index = shots.indexOf(link);
    if (index < 0) return;
    lastFocus = link;
    showShot(index);
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('beyond-lightbox-open');
    }
  });

  if (closeButton) {
    closeButton.addEventListener('click', function () { dialog.close(); });
  }
  if (prevButton) {
    prevButton.addEventListener('click', function () { showShot(currentIndex - 1); });
  }
  if (nextButton) {
    nextButton.addEventListener('click', function () { showShot(currentIndex + 1); });
  }

  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showShot(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showShot(currentIndex + 1);
    }
  });

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('beyond-lightbox-open');
    if (dialogImg) dialogImg.removeAttribute('src');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  });

  /* Свайп на телефоне: короткий горизонтальный жест переключает кадр. */
  var startX = null;
  var startY = null;
  dialog.addEventListener('touchstart', function (event) {
    if (event.touches.length !== 1) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });
  dialog.addEventListener('touchend', function (event) {
    if (startX === null || !event.changedTouches.length) return;
    var moveX = event.changedTouches[0].clientX - startX;
    var moveY = event.changedTouches[0].clientY - startY;
    startX = null;
    startY = null;
    if (Math.abs(moveX) < 48 || Math.abs(moveX) < Math.abs(moveY)) return;
    showShot(currentIndex + (moveX < 0 ? 1 : -1));
  }, { passive: true });
})();
