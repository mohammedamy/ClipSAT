/* ClipSAT — phone/tablet lesson chunk pager (Android standalone only; TV uses tv-dpad-nav.js).
   Packs the direct children of the active .chapter into viewport-sized screens, marks each screen start
   with data-cs-snap (CSS scroll-snap), and offers compact prev/next step controls. */
(function () {
  'use strict';
  var root = document.documentElement;
  function active() {
    return window.STANDALONE_ANDROID && (root.classList.contains('device-mobile') || root.classList.contains('device-tablet'));
  }
  var timer = 0;
  var starts = [];
  var btnWrap = null;

  function chapter() { return document.querySelector('main[data-chapter-route="1"] .chapter.ch-active, .chapter.ch-active'); }
  function topInset() {
    var h = document.querySelector('header.site');
    if (!h) return 0;
    var cs = getComputedStyle(h);
    /* offsetHeight, not rect.bottom: the header can slide off-screen on scroll */
    return (cs.position === 'sticky' || cs.position === 'fixed') ? Math.round(h.offsetHeight) : 0;
  }
  function bottomInset() {
    var n = document.querySelector('.cs-mobile-bnav');
    return n && getComputedStyle(n).display !== 'none' ? n.getBoundingClientRect().height : 0;
  }

  function pack() {
    var ch = chapter();
    document.querySelectorAll('[data-cs-snap]').forEach(function (e) { e.removeAttribute('data-cs-snap'); });
    starts = [];
    if (!ch || !active()) { root.classList.remove('cs-chunked'); mountButtons(false); return; }
    var top = topInset();
    var avail = innerHeight - top - bottomInset() - 12;
    var base = window.scrollY || 0;
    var kids = Array.prototype.filter.call(ch.children, function (el) {
      return el.offsetHeight > 2 && getComputedStyle(el).display !== 'none';
    });
    if (!kids.length) return;
    var rects = kids.map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, top: r.top + base, bottom: r.bottom + base, head: /^H[1-6]$/.test(el.tagName) || el.classList.contains('chead') };
    });
    var start = rects[0].top;
    starts.push(rects[0].el);
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.bottom - start > avail && r.top > start + 4) {
        start = r.top; starts.push(r.el);
      } else if (r.head && i + 1 < rects.length && rects[i + 1].bottom - start > avail && r.top > start + 4) {
        start = r.top; starts.push(r.el);
      }
      if (r.bottom - start > avail) start = r.bottom; /* oversize block scrolls natively; next chunk starts after it */
    }
    starts.forEach(function (el) { el.setAttribute('data-cs-snap', '1'); });
    root.style.setProperty('--cs-snap-top', top + 'px');
    root.classList.add('cs-chunked');
    mountButtons(starts.length > 1);
  }

  function step(dir) {
    var y = window.scrollY, top = topInset(), target = null, i, ty;
    if (dir > 0) {
      for (i = 0; i < starts.length; i++) { ty = starts[i].getBoundingClientRect().top + y - top; if (ty > y + 6) { target = ty; break; } }
      if (target === null) target = document.documentElement.scrollHeight;
    } else {
      for (i = starts.length - 1; i >= 0; i--) { ty = starts[i].getBoundingClientRect().top + y - top; if (ty < y - 6) { target = ty; break; } }
      if (target === null) target = 0;
    }
    window.scrollTo({ top: Math.max(0, target), behavior: 'auto' });
  }

  var idleTimer = 0;
  function pulseButtons() {
    if (!btnWrap) return;
    btnWrap.classList.add('is-active');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (btnWrap) btnWrap.classList.remove('is-active');
    }, 1600);
  }
  function syncYield() {
    if (!btnWrap) return;
    var ae = document.activeElement;
    var yieldNow = Boolean(
      document.querySelector('#cs-quiz-modal.show, #mock-exam-overlay.show, #formulaOverlay.open, #glossaryOverlay.open') ||
      (ae && ae.closest && ae.closest('.explorer, .ix-math-palette.open'))
    );
    btnWrap.classList.toggle('is-yielded', yieldNow);
  }

  function mountButtons(show) {
    if (!show) { if (btnWrap) btnWrap.hidden = true; return; }
    if (!btnWrap) {
      var ar = document.documentElement.lang === 'ar' || document.body.classList.contains('rtl');
      btnWrap = document.createElement('div');
      btnWrap.id = 'cs-chunk-steps';
      btnWrap.className = 'cs-chunk-steps no-print';
      btnWrap.setAttribute('role', 'group');
      btnWrap.setAttribute('aria-label', ar ? 'التنقل بين أقسام الدرس' : 'Lesson step navigation');
      btnWrap.innerHTML =
        '<button type="button" data-d="-1" aria-label="' + (ar ? 'القسم السابق' : 'Previous step') + '">&#9650;</button>' +
        '<button type="button" data-d="1" aria-label="' + (ar ? 'القسم التالي' : 'Next step') + '">&#9660;</button>';
      btnWrap.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-d]');
        if (b) { pulseButtons(); step(parseInt(b.getAttribute('data-d'), 10)); }
      });
      document.body.appendChild(btnWrap);
      window.addEventListener('scroll', function () { pulseButtons(); syncYield(); }, { passive: true });
      document.addEventListener('focusin', syncYield, true);
      document.addEventListener('focusout', function () { setTimeout(syncYield, 60); }, true);
      document.addEventListener('click', function () { setTimeout(syncYield, 60); }, true);
    }
    btnWrap.hidden = false;
    syncYield();
  }

  function schedule() { clearTimeout(timer); timer = setTimeout(pack, 250); }
  window.addEventListener('resize', schedule);
  window.addEventListener('load', function () { setTimeout(pack, 600); });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('details, .sol-btn, .hint-tier, [aria-expanded]')) schedule();
  });
  window.CSChunkPager = { repack: pack, step: step };
  if (document.readyState !== 'loading') setTimeout(pack, 800);
})();
