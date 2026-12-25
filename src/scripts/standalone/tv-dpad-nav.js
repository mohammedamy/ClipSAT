/* ═══════════════════════════════════════════════════════════════════════════
   tv-dpad-nav.js — Spatial 4-Way D-Pad Engine, Screen-by-Screen TV Pager,
   Horizontal Lesson Progress Bar & 100% Touch-Free Remote/Mouse/Keyboard UX
   Designed for Google TV / Android TV Leanback remotes + Android 16
   Predictive Back across Phone, Tablet, and TV.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var _activeEl = null;
  var _adjustSlider = null;
  var _adjustCanvas = null;
  var _adjustBadge = null;
  var _selectTarget = null;
  var _oskTarget = null;
  var _backInterceptArmed = true;
  var _dispatchingCanvasKey = false;

  function _isTvMode() {
    return typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('device-tv');
  }

  function _isArRtl() {
    return typeof document !== 'undefined' && document.documentElement && (document.documentElement.dir === 'rtl' || document.documentElement.lang === 'ar');
  }

  function _escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function _isVisibleFocusable(el) {
    if (!el || el.disabled || el.getAttribute('aria-hidden') === 'true') return false;
    if (el.closest && (el.closest('[hidden]') || el.closest('[inert]'))) return false;
    var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0)) return false;
    var r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }

  function _getActiveScopeRoot() {
    var modalSelectors = [
      '#cs-tv-select-modal.show',
      '#cs-tv-osk.show',
      '#cs-cbt-exit-confirm.show',
      '#cbt-more-menu.show',
      '#csSettingsPanel:not([hidden])',
      '#cs-kbd-help-modal[open]',
      '#cs-floating-calc.cs-fcalc-open',
      '#cs-floating-calc[style*="flex"]',
      '#cbt-palette-modal.show',
      '#cs-mobile-tracks-sheet.show',
      '#cs-mobile-tools-sheet.show',
      '#cs-offline-ws-modal.show',
      '#about-privacy-modal.show',
      '#mq-review-overlay',
      '#mistake-quiz-overlay',
      '#ix-arena-overlay.show',
      '#mock-exam-overlay.show',
      '#cs-diag-overlay.show',
      '#formulaOverlay.open, #formulaOverlay.show',
      '#glossaryOverlay.open, #glossaryOverlay.show',
      '#mistake-overlay.open, #mistake-overlay.show',
      '#progress-overlay.open, #progress-overlay.show',
      '#cs-quiz-modal.show',
      '#navMorePanel:not([hidden])',
      '#navTreePanel:not([hidden])'
    ];
    for (var i = 0; i < modalSelectors.length; i++) {
      var el = document.querySelector(modalSelectors[i]);
      if (el && _isVisibleFocusable(el)) return el;
    }
    return document.body || document.documentElement;
  }

  function _getScrollHost(scope) {
    var root = scope || _getActiveScopeRoot();
    if (root && root !== document.body && root !== document.documentElement) {
      var innerSelectors = [
        '.cs-tv-select-list',
        '.cs-mtracks-list',
        '.cs-offline-ws-body',
        '.cbt-palette-card',
        '#glossaryBody',
        '.glossary-list',
        '.formula-body',
        '.cs-qm-body',
        '#ix-arena-body',
        '#mock-exam-body',
        '.cs-ap-card'
      ];
      for (var i = 0; i < innerSelectors.length; i++) {
        var sub = root.matches && root.matches(innerSelectors[i]) ? root : root.querySelector(innerSelectors[i]);
        if (sub && sub.scrollHeight > sub.clientHeight + 8) {
          var scs = window.getComputedStyle ? window.getComputedStyle(sub) : null;
          if (!scs || scs.overflowY !== 'hidden') return sub;
        }
      }
      if (root.scrollHeight > root.clientHeight + 8) {
        var rcs = window.getComputedStyle ? window.getComputedStyle(root) : null;
        if (rcs && (rcs.overflowY === 'auto' || rcs.overflowY === 'scroll')) return root;
      }
    }
    return document.scrollingElement || document.documentElement;
  }

  function _isDocScrollHost(host) {
    return !host || host === document.scrollingElement || host === document.documentElement || host === document.body;
  }

  function _getHostViewportBounds(host) {
    var vh = window.innerHeight || 1080;
    if (_isDocScrollHost(host)) {
      var hdr = document.querySelector('header.site');
      var topIn = 8;
      if (hdr) {
        var hcs = window.getComputedStyle ? window.getComputedStyle(hdr) : null;
        if (hcs && (hcs.position === 'fixed' || hcs.position === 'sticky') && hcs.display !== 'none') {
          /* offsetHeight: stable even if the header slides off-screen while scrolling */
          topIn = Math.max(8, Math.min(96, Math.round(hdr.offsetHeight)));
        }
      }
      return { top: topIn, bottom: vh - 8, height: Math.max(200, vh - topIn - 8) };
    }
    var hr = host.getBoundingClientRect();
    var t = Math.max(0, hr.top);
    var b = Math.min(vh, hr.bottom);
    return { top: t, bottom: b, height: Math.max(120, b - t) };
  }

  function _isPinnedChrome(el, host) {
    /* Fixed/sticky header controls and modal headers/pickers/footers outside the scrollable body are always on screen */
    if (!el || !el.closest) return false;
    if (el.closest('header.site, .site-header, [data-tv-pinned], .formula-header, .formula-picker-bar, .glossary-header, .glossary-search-wrap, .cs-offline-ws-head, .cs-qm-hdr, .cs-qm-pager, #mock-exam-header, #mock-exam-footer, .ix-arena-hdr, .ix-arena-ftr, .cs-fcalc-hdr')) {
      return true;
    }
    if (host && !_isDocScrollHost(host) && !host.contains(el)) return true;
    return false;
  }

  function _isInCurrentScreen(el, bounds, host) {
    var r = el.getBoundingClientRect();
    if (_isPinnedChrome(el, host)) {
      return r.top >= -2 && r.bottom <= (window.innerHeight || 1080) + 2 && r.right > 0 && r.left < (window.innerWidth || 1920);
    }
    var cy = r.top + r.height / 2;
    return r.bottom > bounds.top + 6 && r.top < bounds.bottom - 6 && cy >= bounds.top - 2 && cy <= bounds.bottom + 2;
  }

  function _isTextEntry(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA') return true;
    return el.tagName === 'INPUT' && !/^(button|submit|reset|checkbox|radio|range|file|hidden)$/i.test(el.type || 'text');
  }

  function _suppressNativeIme(el) {
    if (!_isTvMode()) return;
    if (el && _isTextEntry(el)) {
      if (!el.hasAttribute('data-orig-inputmode') && el.hasAttribute('inputmode')) {
        el.setAttribute('data-orig-inputmode', el.getAttribute('inputmode') || '');
      }
      el.setAttribute('inputmode', 'none');
    }
    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.hideSoftKeyboard === 'function') {
        window.ClipSATNative.hideSoftKeyboard();
      }
    } catch (_e) {}
  }

  function _prepTvInteractiveControls() {
    if (!_isTvMode() || !document.body) return;
    Array.prototype.forEach.call(document.querySelectorAll('input:not([type="range"]):not([type="radio"]):not([type="checkbox"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="hidden"]):not([type="file"]), textarea'), function (inp) {
      if (inp.getAttribute('inputmode') !== 'none') {
        if (!inp.hasAttribute('data-orig-inputmode') && inp.hasAttribute('inputmode')) {
          inp.setAttribute('data-orig-inputmode', inp.getAttribute('inputmode') || '');
        }
        inp.setAttribute('inputmode', 'none');
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.ix-gp-canvas, .ix-fn-canvas'), function (cv) {
      if (!cv.hasAttribute('tabindex')) cv.setAttribute('tabindex', '0');
    });
  }

  function _getFocusableCandidates(scope, includePager) {
    var root = scope || _getActiveScopeRoot();
    var nodes = Array.prototype.slice.call(root.querySelectorAll(
      'a[href], button:not([disabled]), summary, input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), canvas[tabindex]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"]), .card, .cq-opt, .mock-choice-row, .ix-opt, .ix-mt-item, .ix-cat-pill, .ix-deck-step, .ex-step-btn, .ex-tool-btn, .ix-gp-canvas, .ix-fn-canvas'
    ));
    return nodes.filter(function (el) {
      if (el.tagName === 'INPUT' && el.type === 'radio' && el.closest && el.closest('.mock-choice-row')) {
        return false; // Focus the parent .mock-choice-row card cleanly instead of hidden radio
      }
      if (!includePager && el.closest && el.closest('#cs-tv-screen-pager')) {
        return false;
      }
      return _isVisibleFocusable(el);
    });
  }

  function _setFocus(el, opts) {
    if (!el) return;
    opts = opts || {};
    if (_activeEl && _activeEl !== el) _activeEl.classList.remove('tv-focused');
    _activeEl = el;
    el.classList.add('tv-focused');
    if (_isTvMode() && _isTextEntry(el)) {
      // Never call native .focus() when standing on a text box on TV, so Android IME / OSK never auto-pops.
      if (document.activeElement && _isTextEntry(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_b) {}
      }
      _suppressNativeIme(el);
    } else {
      try { el.focus({ preventScroll: true }); } catch (_e) {}
    }
    if (!opts.noScroll && !_isTvMode()) {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      } catch (_e2) {}
    } else if (!opts.noScroll && _isTvMode()) {
      // On TV, only snap-page if explicitly focused programmatically outside current screen
      var scope = _getActiveScopeRoot();
      var host = _getScrollHost(scope);
      var bounds = _getHostViewportBounds(host);
      if (!_isInCurrentScreen(el, bounds, host)) {
        var r = el.getBoundingClientRect();
        var curTop = _isDocScrollHost(host) ? (window.scrollY || host.scrollTop || 0) : host.scrollTop;
        var pageH = Math.max(180, Math.round((bounds.height - 24)));
        var delta = r.top - bounds.top;
        var targetPageTop = Math.max(0, curTop + Math.floor(delta / pageH) * pageH);
        if (_isDocScrollHost(host)) window.scrollTo({ top: targetPageTop, behavior: 'auto' });
        else host.scrollTop = targetPageTop;
        _updateTvLessonProgress();
      }
    }
  }

  /* ── TV lesson progress: top #csReadingProgress ONLY. The bottom #cs-tv-screen-pager was removed. ── */
  function _ensureTvScreenPager() {
    var stale = document.getElementById('cs-tv-screen-pager');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    return null;
  }

  function _updateTvLessonProgress() {
    if (!_isTvMode()) return;
    var topWrap = document.getElementById('csReadingProgress');
    var topBar = document.getElementById('csReadingProgressBar');
    var pager = _ensureTvScreenPager();
    var isHome = Boolean(document.body && document.body.classList.contains('track-home'));
    var cbtOpen = Boolean(document.getElementById('mock-exam-overlay') && document.getElementById('mock-exam-overlay').classList.contains('show'));
    var docEl = document.scrollingElement || document.documentElement;
    var vh = window.innerHeight || 1080;
    var scrollTop = window.scrollY || docEl.scrollTop || 0;

    // Measure lesson completion against active .chapter if on a lesson/practice route, else document
    var chapterEl = document.querySelector('main[data-chapter-route="1"] .chapter.ch-active, .chapter.ch-active');
    var totalEnd = docEl.scrollHeight || 0;
    if (chapterEl) {
      var chRect = chapterEl.getBoundingClientRect();
      totalEnd = Math.max(vh, Math.round(chRect.bottom + scrollTop));
    }
    var maxScroll = Math.max(0, (docEl.scrollHeight || 0) - vh);
    var lessonMax = Math.max(0, totalEnd - vh);
    var showIndicator = !isHome && !cbtOpen && (Boolean(chapterEl) || maxScroll > 28);

    var pct = 100;
    if (lessonMax > 12) {
      // Screen 1 starts with proportional visible height done and reaches 100% on the final screen
      var viewed = Math.min(totalEnd, scrollTop + vh);
      pct = Math.max(4, Math.min(100, Math.round((viewed / Math.max(1, totalEnd)) * 100)));
      if (scrollTop >= maxScroll - 8) pct = 100;
    }

    if (topWrap) {
      topWrap.classList.toggle('cs-tv-prog-visible', showIndicator);
    }
    if (topBar && showIndicator) {
      topBar.style.width = pct + '%';
    }
    if (pager) {
      var showPager = showIndicator && maxScroll > 28;
      pager.classList.toggle('show', showPager);
      if (showPager) {
        var fill = document.getElementById('cs-tv-mini-fill');
        var pctLbl = document.getElementById('cs-tv-mini-pct');
        var prevBtn = document.getElementById('cs-tv-page-prev');
        var nextBtn = document.getElementById('cs-tv-page-next');
        if (fill) fill.style.width = pct + '%';
        if (pctLbl) pctLbl.textContent = pct + '%';
        if (prevBtn) prevBtn.disabled = scrollTop <= 6;
        if (nextBtn) nextBtn.disabled = scrollTop >= maxScroll - 6;
      }
    }
  }

  /* ── Chunk-by-chunk pagination ──
     Lesson chunks = direct children of the active .chapter. Consecutive chunks are greedily packed into
     one viewport screen (headings stay glued to the block that follows). A block taller than a screen
     is split only at its own boundaries (viewport steps), never mid-way through other blocks. */
  /* Break the page into "keep-together" blocks. A block that fits one screen is never split;
     an oversize block is descended into so breaks fall between its children, not through text. */
  function _flattenBlocks(el, avail, out, base, depth) {
    var kids = Array.prototype.filter.call(el.children, function (c) {
      if (c.hidden || /^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName)) return false;
      var r = c.getBoundingClientRect();
      if (r.height <= 2) return false;
      var cs = window.getComputedStyle(c);
      return cs.display !== 'none' && cs.position !== 'fixed';
    });
    kids.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.height > avail && depth < 6 && c.children.length > 1 && !/^(TABLE|UL|OL|PRE|svg|CANVAS)$/i.test(c.tagName) === true) {
        _flattenBlocks(c, avail, out, base, depth + 1);
      } else {
        out.push({ top: r.top + base, bottom: r.bottom + base, head: /^H[1-6]$/.test(c.tagName) || c.classList.contains('chead') });
      }
    });
  }

  function _computeChunkStops(bounds) {
    var root = document.querySelector('main[data-chapter-route="1"] .chapter.ch-active, .chapter.ch-active')
      || document.querySelector('main') || document.getElementById('app') || null;
    if (!root) return null;
    var base = window.scrollY || (document.scrollingElement && document.scrollingElement.scrollTop) || 0;
    var avail = bounds.height - 8;
    var rects = [];
    _flattenBlocks(root, avail, rects, base, 0);
    if (!rects.length) return null;
    var stops = [];
    var start = rects[0].top;
    var i = 0;
    stops.push(start);
    while (i < rects.length) {
      var r = rects[i];
      if (r.bottom - start > avail) {
        if (r.top > start + 4) {
          start = r.top;
          stops.push(start);
        }
        while (rects[i].bottom - start > avail) {
          start += avail;
          stops.push(start);
        }
        i++;
        continue;
      }
      // glue a heading to the block that follows it
      if (r.head && i + 1 < rects.length && rects[i + 1].bottom - start > avail && r.top > start + 4) {
        start = r.top;
        stops.push(start);
        continue;
      }
      i++;
    }
    return stops.map(function (t) { return Math.max(0, Math.round(t - bounds.top + 8)); });
  }

  function _nextChunkStop(delta, curTop, bounds, maxScroll) {
    var stops = _computeChunkStops(bounds);
    if (!stops || !stops.length) return null;
    var step = Math.max(180, Math.round(bounds.height - 24));
    var minAdvance = Math.max(180, Math.round(step * 0.55));
    var best = null;
    var i;
    if (delta > 0) {
      for (i = 0; i < stops.length; i++) {
        if (stops[i] >= curTop + minAdvance) { best = stops[i]; break; }
      }
      if (best === null) best = maxScroll;
      else if (best > curTop + step) best = Math.min(maxScroll, curTop + step);
    } else {
      for (i = stops.length - 1; i >= 0; i--) {
        if (stops[i] <= curTop - minAdvance) { best = stops[i]; break; }
      }
      if (best === null) best = 0;
      else if (best < curTop - step) best = Math.max(0, curTop - step);
    }
    return Math.max(0, Math.min(maxScroll, best));
  }

  function _pageTvScreen(deltaScreens, explicitHost) {
    var scope = _getActiveScopeRoot();
    var host = explicitHost || _getScrollHost(scope);
    var isDoc = _isDocScrollHost(host);
    var bounds = _getHostViewportBounds(host);
    var curTop = isDoc ? (window.scrollY || host.scrollTop || 0) : host.scrollTop;
    var maxScroll = isDoc
      ? Math.max(0, (host.scrollHeight || 0) - (window.innerHeight || 1080))
      : Math.max(0, host.scrollHeight - host.clientHeight);

    if (maxScroll <= 6) return false;
    if (deltaScreens > 0 && curTop >= maxScroll - 6) return false;
    if (deltaScreens < 0 && curTop <= 6) return false;

    var step = Math.max(180, Math.round(bounds.height - 24));
    var nextTop = Math.max(0, Math.min(maxScroll, curTop + deltaScreens * step));
    if (isDoc) {
      var chunkTop = _nextChunkStop(deltaScreens, curTop, bounds, maxScroll);
      if (chunkTop !== null) nextTop = chunkTop;
    }
    if (Math.abs(nextTop - curTop) < 4) return false;

    if (isDoc) {
      window.scrollTo({ top: nextTop, behavior: 'auto' });
    } else {
      host.scrollTop = nextTop;
    }
    _updateTvLessonProgress();

    // Focus the most natural visible control on the newly revealed screen without re-scrolling
    var freshBounds = _getHostViewportBounds(host);
    var screenCands = _getFocusableCandidates(scope, false).filter(function (el) {
      return _isInCurrentScreen(el, freshBounds, host);
    });
    if (screenCands.length) {
      screenCands.sort(function (a, b) {
        var ra = a.getBoundingClientRect();
        var rb = b.getBoundingClientRect();
        if (Math.abs(ra.top - rb.top) > 14) return ra.top - rb.top;
        return _isArRtl() ? (rb.right - ra.right) : (ra.left - rb.left);
      });
      var pick = deltaScreens > 0 ? screenCands[0] : screenCands[screenCands.length - 1];
      _setFocus(pick, { noScroll: true });
    } else if (isDoc) {
      if (_activeEl) { _activeEl.classList.remove('tv-focused'); _activeEl = null; }
    }
    return true;
  }

  function _findBestSpatialCandidate(candidates, originRect, dir) {
    var cx = originRect.left + originRect.width / 2;
    var cy = originRect.top + originRect.height / 2;
    var best = null;
    var bestScore = Infinity;
    for (var i = 0; i < candidates.length; i++) {
      var cand = candidates[i];
      if (cand === _activeEl) continue;
      var r = cand.getBoundingClientRect();
      var tx = r.left + r.width / 2;
      var ty = r.top + r.height / 2;
      var dx = tx - cx;
      var dy = ty - cy;

      if (dir === 'right' && dx <= 6) continue;
      if (dir === 'left' && dx >= -6) continue;
      if (dir === 'down' && dy <= 6) continue;
      if (dir === 'up' && dy >= -6) continue;

      var primary = (dir === 'left' || dir === 'right') ? Math.abs(dx) : Math.abs(dy);
      var ortho = (dir === 'left' || dir === 'right') ? Math.abs(dy) : Math.abs(dx);
      var score = primary + ortho * 2.25;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  }

  function _moveFocus(dir) {
    var scope = _getActiveScopeRoot();
    var onPagerBtn = Boolean(_activeEl && _activeEl.closest && _activeEl.closest('#cs-tv-screen-pager'));
    var allCandidates = _getFocusableCandidates(scope, onPagerBtn);

    if (_isTvMode()) {
      var host = _getScrollHost(scope);
      var bounds = _getHostViewportBounds(host);
      var screenCandidates = allCandidates.filter(function (el) {
        return _isInCurrentScreen(el, bounds, host);
      });

      // If active element is the corner screen-pager button and user presses Down/Up, page screen-by-screen!
      if (onPagerBtn && (dir === 'down' || dir === 'up')) {
        if (_pageTvScreen(dir === 'down' ? 1 : -1, host)) return true;
      }

      if (!_activeEl || !_isVisibleFocusable(_activeEl) || !_isInCurrentScreen(_activeEl, bounds, host)) {
        if (screenCandidates.length) {
          _setFocus(screenCandidates[0], { noScroll: true });
          return true;
        }
        if ((dir === 'down' || dir === 'up') && _pageTvScreen(dir === 'down' ? 1 : -1, host)) {
          return true;
        }
        if (allCandidates.length) {
          _setFocus(allCandidates[0]);
          return true;
        }
        return false;
      }

      var curRect = _activeEl.getBoundingClientRect();
      var inScreenBest = _findBestSpatialCandidate(screenCandidates, curRect, dir);
      if (inScreenBest) {
        _setFocus(inScreenBest, { noScroll: true });
        return true;
      }

      // Reached top or bottom of current screen -> move one full page (block-aligned)
      if (dir === 'down' || dir === 'up') {
        if (_pageTvScreen(dir === 'down' ? 1 : -1, host)) {
          return true;
        }
      }

      // If cannot scroll further (already on final/first screen), check any remaining candidate in scope
      var fallbackBest = _findBestSpatialCandidate(allCandidates, curRect, dir);
      if (fallbackBest) {
        _setFocus(fallbackBest);
        return true;
      }
      return false;
    }

    if (!allCandidates.length) return false;
    if (!_activeEl || allCandidates.indexOf(_activeEl) === -1) {
      _setFocus(allCandidates[0]);
      return true;
    }
    var best = _findBestSpatialCandidate(allCandidates, _activeEl.getBoundingClientRect(), dir);
    if (best) {
      _setFocus(best);
      return true;
    }
    return false;
  }

  /* ── 1. Slider Adjust Mode (<input type="range">) ── */
  function _showModeBadge(htmlText, onDoneClick) {
    if (!_adjustBadge) {
      _adjustBadge = document.createElement('div');
      _adjustBadge.className = 'cs-tv-adjust-pill';
      document.body.appendChild(_adjustBadge);
    }
    _adjustBadge.innerHTML = '<span>' + htmlText + '</span>'
      + '<button type="button" class="cs-tv-pill-done">' + (_isArRtl() ? '✓ تم' : '✓ Done') + '</button>';
    var btn = _adjustBadge.querySelector('.cs-tv-pill-done');
    if (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        if (typeof onDoneClick === 'function') onDoneClick();
      };
    }
    _adjustBadge.classList.add('show');
  }

  function _hideModeBadge() {
    if (_adjustBadge) _adjustBadge.classList.remove('show');
  }

  function _enterAdjustMode(slider) {
    if (!slider || slider.tagName !== 'INPUT' || slider.type !== 'range') return false;
    _exitCanvasMode();
    _adjustSlider = slider;
    slider.classList.add('tv-adjust-mode');
    var row = slider.closest('.ctrl') || slider.closest('.ex-range-row') || slider.parentElement;
    if (row) row.classList.add('tv-adjust-mode');
    _showModeBadge(
      _isArRtl() ? '◀ ▶ تعديل القيمة بالريموت · موافق للإنهاء' : '◀ ▶ Adjust Parameter · OK Done',
      _exitAdjustMode
    );
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  function _exitAdjustMode() {
    if (!_adjustSlider) return false;
    var prev = _adjustSlider;
    _adjustSlider.classList.remove('tv-adjust-mode');
    var row = _adjustSlider.closest('.ctrl') || _adjustSlider.closest('.ex-range-row') || _adjustSlider.parentElement;
    if (row) row.classList.remove('tv-adjust-mode');
    _hideModeBadge();
    _adjustSlider = null;
    _setFocus(prev, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  function _stepRangeInput(slider, deltaDir) {
    if (!slider || slider.tagName !== 'INPUT' || slider.type !== 'range') return;
    var min = slider.min !== '' ? parseFloat(slider.min) : 0;
    var max = slider.max !== '' ? parseFloat(slider.max) : 100;
    var step = parseFloat(slider.step) || (max - min) / 40 || 1;
    var cur = parseFloat(slider.value) || min;
    var effectiveDir = _isArRtl() ? -deltaDir : deltaDir;
    var next = Math.max(min, Math.min(max, Math.round((cur + effectiveDir * step) * 1e6) / 1e6));
    slider.value = String(next);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slider.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function _stepAdjustSlider(deltaDir) {
    if (!_adjustSlider) return;
    _stepRangeInput(_adjustSlider, deltaDir);
  }

  /* ── 2. Interactive Canvas Crosshair Plot Mode (<canvas tabindex="0">) ── */
  function _enterCanvasMode(canvas) {
    if (!canvas || canvas.tagName !== 'CANVAS') return false;
    _exitAdjustMode();
    _adjustCanvas = canvas;
    canvas.classList.add('tv-adjust-mode');
    try { canvas.focus({ preventScroll: true }); } catch (_e) {}
    // Prime crosshair display immediately
    try {
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    } catch (_e2) {}
    _showModeBadge(
      _isArRtl() ? '▲▼◀▶ تحريك المؤشر · OK تحديد النقطة · رجوع للإنهاء' : '▲▼◀▶ Move Crosshair · OK Plot Point · Back Done',
      _exitCanvasMode
    );
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  function _exitCanvasMode() {
    if (!_adjustCanvas) return false;
    var prev = _adjustCanvas;
    _adjustCanvas.classList.remove('tv-adjust-mode');
    _hideModeBadge();
    _adjustCanvas = null;
    _setFocus(prev, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  /* ── 3. D-Pad Dropdown Picker for <select> on TV ── */
  function _closeTvSelectPicker() {
    var modal = document.getElementById('cs-tv-select-modal');
    var prev = _selectTarget;
    _selectTarget = null;
    if (modal) modal.classList.remove('show');
    if (prev && _isVisibleFocusable(prev)) _setFocus(prev, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return Boolean(modal);
  }

  function _openTvSelectPicker(selectEl) {
    if (!selectEl || selectEl.tagName !== 'SELECT' || selectEl.disabled) return false;
    _selectTarget = selectEl;
    var modal = document.getElementById('cs-tv-select-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cs-tv-select-modal';
      modal.className = 'cs-tv-select-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal || ev.target.closest('.cs-tv-sel-close')) {
          _closeTvSelectPicker();
          return;
        }
        var optBtn = ev.target.closest('button[data-opt-idx]');
        if (!optBtn || !_selectTarget) return;
        var idx = parseInt(optBtn.getAttribute('data-opt-idx'), 10);
        if (!isNaN(idx) && _selectTarget.options[idx]) {
          _selectTarget.selectedIndex = idx;
          _selectTarget.value = _selectTarget.options[idx].value;
          _selectTarget.dispatchEvent(new Event('input', { bubbles: true }));
          _selectTarget.dispatchEvent(new Event('change', { bubbles: true }));
        }
        _closeTvSelectPicker();
      });
      document.body.appendChild(modal);
    }

    var ar = _isArRtl();
    var lblText = selectEl.getAttribute('aria-label') || (ar ? 'اختر القيمة' : 'Choose Option');
    var optsHtml = '';
    for (var i = 0; i < selectEl.options.length; i++) {
      var opt = selectEl.options[i];
      if (opt.disabled) continue;
      var sel = (i === selectEl.selectedIndex);
      optsHtml += '<button type="button" class="cs-tv-sel-opt' + (sel ? ' is-selected' : '') + '" data-opt-idx="' + i + '">'
        + '<span>' + _escHtml(opt.textContent || opt.label || opt.value) + '</span>'
        + '<span class="cs-tv-sel-chk" aria-hidden="true">' + (sel ? '✓' : '') + '</span>'
        + '</button>';
    }
    modal.innerHTML = '<div class="cs-tv-select-card">'
      + '<div class="cs-tv-select-head">'
      + '  <strong>' + _escHtml(lblText) + '</strong>'
      + '  <button type="button" class="cs-tv-sel-close" aria-label="Close">✕</button>'
      + '</div>'
      + '<div class="cs-tv-select-list">' + optsHtml + '</div>'
      + '</div>';
    modal.classList.add('show');
    var activeOpt = modal.querySelector('.cs-tv-sel-opt.is-selected') || modal.querySelector('.cs-tv-sel-opt');
    if (activeOpt) _setFocus(activeOpt, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  /* ── 4. On-Screen TV Remote Keypad (#cs-tv-osk) for Text / Numeric Inputs ── */
  function _closeTvOsk() {
    var osk = document.getElementById('cs-tv-osk');
    var prev = _oskTarget;
    _oskTarget = null;
    if (osk) osk.classList.remove('show');
    if (prev && _isVisibleFocusable(prev)) _setFocus(prev, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return Boolean(osk);
  }

  function _isNumericLikeInput(el) {
    if (!el) return false;
    var cls = el.className || '';
    var im = (el.getAttribute('inputmode') || '').toLowerCase();
    var tp = (el.type || '').toLowerCase();
    return tp === 'number' || im === 'decimal' || im === 'numeric' ||
      /mock-spr-input|cs-sat-jump|ix-num|ix-sb|cs-sfrq|ocalc/.test(cls) ||
      /7\/4|1\.75/.test(el.placeholder || '');
  }

  function _openTvOsk(inputEl) {
    if (!inputEl || inputEl.readOnly || inputEl.disabled) return false;
    _oskTarget = inputEl;
    _suppressNativeIme(inputEl);
    var osk = document.getElementById('cs-tv-osk');
    if (!osk) {
      osk = document.createElement('div');
      osk.id = 'cs-tv-osk';
      osk.className = 'cs-tv-osk';
      osk.setAttribute('role', 'dialog');
      osk.setAttribute('aria-modal', 'true');
      osk.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button[data-osk]');
        if (!btn || !_oskTarget) return;
        var k = btn.getAttribute('data-osk');
        var cur = String(_oskTarget.value || '');
        if (k === 'DONE') {
          var targetRef = _oskTarget;
          _closeTvOsk();
          if (targetRef.classList && targetRef.classList.contains('mock-spr-input') && typeof window.cbtCheckCurrentAnswer === 'function' && window.isCBTTestingMode && !window.isCBTTestingMode()) {
            window.cbtCheckCurrentAnswer();
          }
          return;
        }
        if (k === 'CLEAR') cur = '';
        else if (k === 'BKSP') cur = cur.slice(0, -1);
        else if (k === 'SPACE') cur += ' ';
        else cur += k;

        _oskTarget.value = cur;
        var prevEl = osk.querySelector('#cs-tv-osk-preview');
        if (prevEl) prevEl.textContent = cur || (_oskTarget.placeholder || '—');
        _oskTarget.dispatchEvent(new Event('input', { bubbles: true }));
        _oskTarget.dispatchEvent(new Event('change', { bubbles: true }));
      });
      document.body.appendChild(osk);
    }

    var ar = _isArRtl();
    var isNum = _isNumericLikeInput(inputEl);
    var keys = isNum
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '/', '-', '+', '(', ')', '^', 'x', 'y', 'π', '√(']
      : (ar
        ? ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ة', 'ى', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
        : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '/']);

    var keysHtml = keys.map(function (k) {
      return '<button type="button" class="cs-tv-osk-key" data-osk="' + _escHtml(k) + '">' + _escHtml(k) + '</button>';
    }).join('');
    if (!isNum) {
      keysHtml += '<button type="button" class="cs-tv-osk-key is-wide" data-osk="SPACE">' + (ar ? 'مسافة' : 'Space') + '</button>';
    }
    keysHtml += '<button type="button" class="cs-tv-osk-key is-act" data-osk="BKSP">⌫</button>'
      + '<button type="button" class="cs-tv-osk-key is-act" data-osk="CLEAR">' + (ar ? 'مسح' : 'Clear') + '</button>'
      + '<button type="button" class="cs-tv-osk-key is-done" data-osk="DONE">' + (ar ? '✓ تم' : '✓ Done') + '</button>';

    osk.innerHTML = '<div class="cs-tv-osk-card' + (isNum ? ' is-num' : '') + '">'
      + '<div class="cs-tv-osk-top">'
      + '  <span class="cs-tv-osk-lbl">' + (ar ? 'إدخال:' : 'Input:') + '</span>'
      + '  <code id="cs-tv-osk-preview" class="cs-tv-osk-preview">' + _escHtml(inputEl.value || inputEl.placeholder || '—') + '</code>'
      + '  <button type="button" class="cs-tv-osk-key is-done" data-osk="DONE">' + (ar ? '✓ تم' : '✓ Done') + '</button>'
      + '</div>'
      + '<div class="cs-tv-osk-grid">' + keysHtml + '</div>'
      + '</div>';
    // Dock keypad on the opposite horizontal side if input sits in bottom-end corner, so question + answer box stay visible
    var inCbt = Boolean(inputEl.closest && inputEl.closest('#mock-exam-overlay'));
    if (!inCbt) {
      try { inputEl.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (_s) {}
    }
    var ir = inputEl.getBoundingClientRect();
    var vw = window.innerWidth || 960;
    var vh = window.innerHeight || 540;
    var endOverlap = _isArRtl() ? (ir.left < vw * 0.5) : (ir.right > vw * 0.5);
    osk.classList.toggle('is-dock-start', Boolean(ir.bottom > vh * 0.62 && endOverlap));
    osk.classList.add('show');
    var firstKey = osk.querySelector('.cs-tv-osk-grid .cs-tv-osk-key');
    if (firstKey) _setFocus(firstKey, { noScroll: true });
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  /* ── Save CBT Autosave & Prompt Before Back Exit ── */
  function _autosaveAndPromptCbtExit() {
    try {
      var titleEl = document.getElementById('mock-exam-title');
      var timerEl = document.getElementById('mock-exam-timer');
      localStorage.setItem('clipsat_cbt_autosave', JSON.stringify({
        track: window.CLIPSAT_TRACK || '',
        title: titleEl ? titleEl.textContent : '',
        remaining: timerEl ? timerEl.textContent : '',
        savedAt: Date.now()
      }));
    } catch (_e) {}

    try {
      var fsActive = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsActive && fsActive !== document.documentElement) {
        var exFs = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exFs === 'function') {
          var fsRes = exFs.call(document);
          if (fsRes && typeof fsRes.catch === 'function') fsRes.catch(function () {});
        }
      }
    } catch (_fsBack) {}

    var modal = document.getElementById('cs-cbt-exit-confirm');
    if (modal && modal.classList.contains('show')) {
      modal.classList.remove('show');
      modal.inert = true;
      modal.setAttribute('aria-hidden', 'true');
      if (typeof window.exitMockExam === 'function') {
        window.exitMockExam(true);
      }
      return true;
    }
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cs-cbt-exit-confirm';
      modal.className = 'cs-cbt-exit-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    var ar = _isArRtl();
    modal.innerHTML = '<div class="cs-cbt-exit-card">'
      + '<h3>' + (ar ? 'حفظ والخروج من الاختبار؟' : 'Save & Exit Exam?') + '</h3>'
      + '<p>' + (ar ? 'تم حفظ تقدمك محلياً على جهازك. هل تريد متابعة الاختبار أم الخروج الآن؟' : 'Your progress is saved locally on this device. Resume the exam or exit cleanly?') + '</p>'
      + '<div class="cs-cbt-exit-btns">'
      + '  <button type="button" class="btn ghost" id="cs-cbt-resume-btn">' + (ar ? 'متابعة الاختبار' : 'Resume Exam') + '</button>'
      + '  <button type="button" class="btn primary" id="cs-cbt-leave-btn">' + (ar ? 'حفظ وخروج' : 'Save & Exit Exam') + '</button>'
      + '</div></div>';
    modal.querySelector('#cs-cbt-resume-btn').onclick = function () {
      modal.classList.remove('show');
      modal.inert = true;
      modal.setAttribute('aria-hidden', 'true');
      window.__csSyncBackState();
    };
    modal.querySelector('#cs-cbt-leave-btn').onclick = function () {
      modal.classList.remove('show');
      modal.inert = true;
      modal.setAttribute('aria-hidden', 'true');
      if (typeof window.exitMockExam === 'function') window.exitMockExam(true);
      window.__csSyncBackState();
    };
    modal.inert = false;
    modal.removeAttribute('inert');
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('show');
    if (_isTvMode()) _setFocus(modal.querySelector('#cs-cbt-resume-btn'), { noScroll: true });
    return true;
  }

  function _syncNativeBackIntercept() {
    var hasState = Boolean(
      _adjustSlider ||
      _adjustCanvas ||
      _selectTarget ||
      _oskTarget ||
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.querySelector('#cs-tv-select-modal.show, #cs-tv-osk.show, #cs-cbt-exit-confirm.show, #cbt-more-menu.show, #csSettingsPanel:not([hidden]), #cs-kbd-help-modal[open], #cs-floating-calc.cs-fcalc-open, #cs-offline-ws-modal.show, #about-privacy-modal.show, #ix-arena-overlay.show, #mock-exam-overlay.show, #cs-quiz-modal.show, #formulaOverlay.open, #formulaOverlay.show, #glossaryOverlay.open, #glossaryOverlay.show, #mistake-overlay.open, #mistake-overlay.show, #progress-overlay.open, #progress-overlay.show, #cs-diag-overlay.show, #mq-review-overlay, #cs-mobile-tools-sheet.show, #cs-mobile-tracks-sheet.show, #navTreePanel:not([hidden]), #navMorePanel:not([hidden])') ||
      (window.CSGamify && window.CSGamify.wbActive) ||
      (window.CLIPSAT_TRACK && window.CLIPSAT_TRACK !== 'home')
    );
    _backInterceptArmed = hasState;
    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.setCanInterceptBack === 'function') {
        window.ClipSATNative.setCanInterceptBack(hasState);
      }
    } catch (_e) {}
    _updateTvLessonProgress();
    return hasState;
  }
  window.__csSyncBackState = _syncNativeBackIntercept;

  window.__csHandleAndroidBack = function () {
    var lb = document.getElementById('cs-photo-lightbox');
    if (lb && lb.classList.contains('show')) { lb.classList.remove('show'); return true; }
    var tvSel = document.getElementById('cs-tv-select-modal');
    if (tvSel && tvSel.classList.contains('show')) { return _closeTvSelectPicker(); }

    var tvOsk = document.getElementById('cs-tv-osk');
    if (tvOsk && tvOsk.classList.contains('show')) { return _closeTvOsk(); }

    if (_adjustCanvas) { _exitCanvasMode(); return true; }
    if (_adjustSlider) { _exitAdjustMode(); return true; }

    var mTools = document.getElementById('cs-mobile-tools-sheet');
    if (mTools && mTools.classList.contains('show')) { mTools.classList.remove('show'); _syncNativeBackIntercept(); return true; }

    var mTracks = document.getElementById('cs-mobile-tracks-sheet');
    if (mTracks && mTracks.classList.contains('show')) { mTracks.classList.remove('show'); _syncNativeBackIntercept(); return true; }

    var aboutM = document.getElementById('about-privacy-modal');
    if (aboutM && aboutM.classList.contains('show')) { window.closeAboutPrivacyModal(); return true; }

    var owsM = document.getElementById('cs-offline-ws-modal');
    if (owsM && owsM.classList.contains('show')) { window.closeOfflineWorksheet(); return true; }

    if (window.CSGamify && window.CSGamify.wbActive && window.CSGamify.toggleWhiteboard) {
      window.CSGamify.toggleWhiteboard();
      _syncNativeBackIntercept();
      return true;
    }

    var kbdDlg = document.getElementById('cs-kbd-help-modal');
    if (kbdDlg && kbdDlg.open) {
      if (typeof kbdDlg.close === 'function') kbdDlg.close();
      else kbdDlg.removeAttribute('open');
      _syncNativeBackIntercept();
      return true;
    }

    var setPnl = document.getElementById('csSettingsPanel');
    if (setPnl && !setPnl.hidden) {
      setPnl.hidden = true;
      setPnl.classList.remove('open');
      var setBtn = document.getElementById('csSettingsBtn');
      if (setBtn) {
        setBtn.setAttribute('aria-expanded', 'false');
        if (_isTvMode()) _setFocus(setBtn, { noScroll: true });
      }
      _syncNativeBackIntercept();
      return true;
    }

    var navMore = document.getElementById('navMorePanel');
    if (navMore && !navMore.hidden && window.closeNavMorePanel) { window.closeNavMorePanel(); _syncNativeBackIntercept(); return true; }

    var navTree = document.getElementById('navTreePanel');
    if (navTree && !navTree.hidden && window.CSNavTree && window.CSNavTree.close) { window.CSNavTree.close(); _syncNativeBackIntercept(); return true; }

    var mqRev = document.getElementById('mq-review-overlay');
    if (mqRev) { mqRev.remove(); _syncNativeBackIntercept(); return true; }

    var diagOv = document.getElementById('cs-diag-overlay');
    if (diagOv && diagOv.classList.contains('show') && window.closeDiagnosticTest) { window.closeDiagnosticTest(); _syncNativeBackIntercept(); return true; }

    var openMp = document.querySelector('.ix-math-palette.open');
    if (openMp && typeof openMp._csCloseToCheck === 'function') { openMp._csCloseToCheck(); return true; }

    var flCalc = document.getElementById('cs-floating-calc');
    if (flCalc && (flCalc.classList.contains('cs-fcalc-open') || flCalc.style.display === 'flex') && window.closeFloatingCalc) { window.closeFloatingCalc(); _syncNativeBackIntercept(); return true; }

    var fo = document.getElementById('formulaOverlay');
    if (fo && (fo.classList.contains('open') || fo.classList.contains('show')) && window.closeFormulaModal) { window.closeFormulaModal(); _syncNativeBackIntercept(); return true; }
    var gl = document.getElementById('glossaryOverlay');
    if (gl && (gl.classList.contains('open') || gl.classList.contains('show')) && window.closeGlossaryModal) { window.closeGlossaryModal(); _syncNativeBackIntercept(); return true; }
    var mo = document.getElementById('mistake-overlay');
    if (mo && (mo.classList.contains('open') || mo.classList.contains('show')) && window.closeMistakes) { window.closeMistakes(); _syncNativeBackIntercept(); return true; }
    var po = document.getElementById('progress-overlay');
    if (po && (po.classList.contains('open') || po.classList.contains('show')) && window.closeProgress) { window.closeProgress(); _syncNativeBackIntercept(); return true; }

    var qm = document.getElementById('cs-quiz-modal');
    if (qm && qm.classList.contains('show') && window.closeChapterQuizModal) { window.closeChapterQuizModal(); _syncNativeBackIntercept(); return true; }

    var cbtMore = document.getElementById('cbt-more-menu');
    if (cbtMore && cbtMore.classList.contains('show')) {
      if (typeof window.cbtToggleAndroidMoreMenu === 'function') window.cbtToggleAndroidMoreMenu();
      else cbtMore.classList.remove('show');
      _syncNativeBackIntercept();
      return true;
    }

    var cbtPal = document.getElementById('cbt-palette-modal');
    if (cbtPal && cbtPal.classList.contains('show') && window.closeCBTPalette) { window.closeCBTPalette(); return true; }

    var exitModal = document.getElementById('cs-cbt-exit-confirm');
    if (exitModal && exitModal.classList.contains('show')) {
      exitModal.classList.remove('show');
      exitModal.inert = true;
      exitModal.setAttribute('aria-hidden', 'true');
      _syncNativeBackIntercept();
      return true;
    }

    var ixArena = document.getElementById('ix-arena-overlay');
    if (ixArena && ixArena.classList.contains('show') && window.CSIxArena && typeof window.CSIxArena.close === 'function') {
      window.CSIxArena.close();
      _syncNativeBackIntercept();
      return true;
    }

    var mockOv = document.getElementById('mock-exam-overlay');
    if (mockOv && mockOv.classList.contains('show')) {
      return _autosaveAndPromptCbtExit();
    }

    if (document.fullscreenElement || document.webkitFullscreenElement) {
      try {
        var exFs2 = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exFs2 === 'function') {
          var pFs2 = exFs2.call(document);
          if (pFs2 && typeof pFs2.catch === 'function') pFs2.catch(function () {});
        }
      } catch (_fsEx2) {}
      _syncNativeBackIntercept();
      return true;
    }

    var ar = _isArRtl();
    var pfx = ar ? '/ar' : '';
    var trk = window.CLIPSAT_TRACK || 'home';
    var path = window.location.pathname || '/';

    // 1. If a Track Hub sub-panel (Test Generator / Downloads) is open, close it back to Chapters list
    if (typeof window.__csCloseAndroidHubPanel === 'function' && window.__csCloseAndroidHubPanel()) {
      _syncNativeBackIntercept();
      return true;
    }

    // 2. If on Home Stage 2 (Category sub-tracks), return to Home Stage 1 (Main Categories)
    if (typeof window.__csCloseAndroidHomeSub === 'function' && window.__csCloseAndroidHomeSub()) {
      _syncNativeBackIntercept();
      return true;
    }

    // 3. If on a Chapter or Practice page, go up 1 level to Track Hub
    var isPracticeRoute = /\/practice\/?$/.test(path);
    if ((window.CLIPSAT_CHAPTER_ID || isPracticeRoute) && trk && trk !== 'home') {
      if (window.CSListeningAudio) window.CSListeningAudio.stop();
      window.location.href = pfx + '/' + trk + '/';
      return true;
    }

    // 4. If on a Track Hub, go up 1 level to its parent Category on Home
    if (trk && trk !== 'home') {
      var TRACK_TO_CAT = {
        sat: 'us', satrw: 'us', act: 'us', acter: 'us', act2: 'us', act2l2: 'us', act2phys: 'us', act2chem: 'us', act2bio: 'us', est: 'us', estlw: 'us', est2: 'us', est2l2: 'us', est2phys: 'us', est2chem: 'us', est2bio: 'us', gmat: 'us', gmatdi: 'us', gmatvr: 'us',
        qudrat: 'saudi', qudratv: 'saudi', tahsili: 'saudi', tahphys: 'saudi', tahchem: 'saudi', tahbio: 'saudi', pgat: 'saudi', pgatv: 'saudi', gaten: 'saudi', step: 'saudi',
        apab: 'ap', apbc: 'ap', appc: 'ap', apstats: 'ap', apchem: 'ap', apbio: 'ap', apphys1: 'ap', apphys2: 'ap', apphyscm: 'ap', apphyscem: 'ap',
        igcse: 'uk', igcsebio: 'uk', edexcel: 'uk', addmath: 'uk', aslevel: 'uk', a2level: 'uk', asbio: 'uk', a2bio: 'uk', aqao: 'uk', aqaas: 'uk', aqaa2: 'uk',
        ibsl: 'ib', ibhl: 'ib',
        algebra: 'school', alg2: 'school', geo: 'school', precalc: 'school',
        calculus: 'uni', mvc: 'uni', linalg: 'uni', odes: 'uni', mathai: 'uni'
      };
      var parentCat = TRACK_TO_CAT[trk];
      window.location.href = (pfx || '') + '/' + (parentCat ? ('#cat=' + parentCat) : '');
      return true;
    }

    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.setCanInterceptBack === 'function') {
        window.ClipSATNative.setCanInterceptBack(false);
      }
    } catch (_e2) {}
    return false;
  };

  window.__csHandleTvKey = function (key) {
    if (key === 'Escape' || key === 'Back' || key === 'Backspace') {
      if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'range' && key === 'Backspace') {
        return false;
      }
      return window.__csHandleAndroidBack();
    }
    if (key === 'PageUp') return _pageTvScreen(-1);
    if (key === 'PageDown') return _pageTvScreen(1);

    if (_adjustCanvas) {
      if (/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(key)) {
        try {
          _dispatchingCanvasKey = true;
          _adjustCanvas.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true }));
        } finally {
          _dispatchingCanvasKey = false;
        }
        return true;
      }
      if (key === 'Enter' || key === ' ' || key === 'Center') {
        try {
          _dispatchingCanvasKey = true;
          _adjustCanvas.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        } finally {
          _dispatchingCanvasKey = false;
        }
        return true;
      }
      return true;
    }

    if (_adjustSlider) {
      if (key === 'ArrowLeft') { _stepAdjustSlider(-1); return true; }
      if (key === 'ArrowRight') { _stepAdjustSlider(1); return true; }
      if (key === 'Enter' || key === ' ' || key === 'Center') { _exitAdjustMode(); return true; }
      if (key === 'ArrowUp' || key === 'ArrowDown') { _exitAdjustMode(); return _moveFocus(key === 'ArrowUp' ? 'up' : 'down'); }
      return true;
    }

    // Direct Left/Right slider control on TV: pressing Left/Right on a focused range slider adjusts immediately!
    if ((key === 'ArrowLeft' || key === 'ArrowRight') && _activeEl && _activeEl.tagName === 'INPUT' && _activeEl.type === 'range') {
      _stepRangeInput(_activeEl, key === 'ArrowLeft' ? -1 : 1);
      var sRow = _activeEl.closest('.ctrl') || _activeEl.closest('.ex-range-row') || _activeEl.parentElement;
      if (sRow) {
        sRow.classList.add('tv-adjust-mode');
        clearTimeout(sRow._tvFlashTimer);
        sRow._tvFlashTimer = setTimeout(function () { sRow.classList.remove('tv-adjust-mode'); }, 700);
      }
      return true;
    }

    if (key === 'ArrowUp') return _moveFocus('up');
    if (key === 'ArrowDown') return _moveFocus('down');
    if (key === 'ArrowLeft') return _moveFocus('left');
    if (key === 'ArrowRight') return _moveFocus('right');

    if (key === 'Enter' || key === 'Center') {
      var target = _activeEl || document.activeElement;
      var curScope = _getActiveScopeRoot();
      var curHost = _getScrollHost(curScope);
      var curBounds = _getHostViewportBounds(curHost);
      if (!target || target === document.body || target === document.documentElement || !curScope.contains(target) || !_isVisibleFocusable(target) || !_isInCurrentScreen(target, curBounds, curHost)) {
        var autoCands = _getFocusableCandidates(curScope, false).filter(function (el) { return _isInCurrentScreen(el, curBounds, curHost); });
        if (autoCands.length) {
          target = autoCands[0];
          _setFocus(target, { noScroll: true });
        } else {
          return false;
        }
      }
      if (target.tagName === 'INPUT' && target.type === 'range') {
        return _enterAdjustMode(target);
      }
      if (target.tagName === 'CANVAS' && target.hasAttribute('tabindex')) {
        return _enterCanvasMode(target);
      }
      if (target.tagName === 'SELECT') {
        return _openTvSelectPicker(target);
      }
      if (_isTextEntry(target)) {
        return _openTvOsk(target);
      }
      if (target.tagName === 'SUMMARY') {
        target.click();
        _setFocus(target, { noScroll: true });
        return true;
      }
      if (target.classList && target.classList.contains('mock-choice-row')) {
        var radio = target.querySelector('input[type="radio"]');
        if (radio && !radio.disabled) {
          radio.checked = true;
          radio.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        }
      }
      if (typeof target.click === 'function') {
        target.click();
        return true;
      }
    }
    return false;
  };


  /* ── TV fit-to-screen grids: keep every card legible (zero sliced multi-line text) ── */
  var _fitQueued = false;
  var FIT_PLANS_SUB = [[2, 82], [3, 72], [3, 66], [4, 64]];
  var FIT_PLANS_CH = [[2, 84], [2, 74], [3, 70]];
  function _fitOneTvGrid(grid) {
    if (!grid || grid.hidden || grid.closest('[hidden]')) return;
    var kids = Array.prototype.filter.call(grid.children, function (c) { return !c.hidden && c.offsetParent !== null || (!c.hidden && c.getClientRects().length); });
    var n = kids.length;
    if (!n) return;
    var top = grid.getBoundingClientRect().top + (window.pageYOffset || 0);
    if (grid.dataset.tvFitTop && Math.abs(parseFloat(grid.dataset.tvFitTop) - top) < 1.5 && grid.dataset.tvFitN === String(n) && grid.dataset.tvFitVh === String(window.innerHeight) + 'x' + window.innerWidth) return;
    var isChList = grid.classList.contains('cs-android-ch-list');
    var plans = isChList ? FIT_PLANS_CH : FIT_PLANS_SUB;
    var minRowH = isChList ? 70 : 66;
    var gap = 12;
    var avail = window.innerHeight - top - (grid.classList.contains('cs-ah-sub-grid') ? 12 : 0) - Math.max(34, window.innerHeight * 0.045);
    var plan = plans[plans.length - 1], rowH = minRowH;
    for (var i = 0; i < plans.length; i++) {
      var cols = plans[i][0], rows = Math.ceil(n / cols);
      var h = (avail - (rows - 1) * gap) / rows;
      plan = plans[i]; rowH = h;
      if (h >= plans[i][1]) break;
    }
    rowH = Math.max(minRowH, Math.min(Math.floor(rowH), 112));
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(' + plan[0] + ', minmax(0, 1fr))';
    grid.style.gridAutoRows = 'minmax(' + rowH + 'px, auto)';
    grid.style.gridTemplateRows = '';
    grid.style.gap = gap + 'px';
    grid.style.overflow = 'visible';
    grid.style.alignContent = 'start';
    grid.classList.toggle('tv-fit-compact', rowH < 76);
    grid.classList.toggle('tv-fit-tight', false);
    grid.classList.add('tv-fit');
    grid.dataset.tvFitTop = String(top);
    grid.dataset.tvFitN = String(n);
    grid.dataset.tvFitVh = String(window.innerHeight) + 'x' + window.innerWidth;
  }
  function _fitTvGrids() {
    _fitQueued = false;
    if (!_isTvMode()) return;
    Array.prototype.forEach.call(document.querySelectorAll('.cs-ah-sub-grid, .cs-android-ch-list'), _fitOneTvGrid);
  }
  function _queueFitTvGrids() {
    if (_fitQueued) return;
    _fitQueued = true;
    window.requestAnimationFrame(_fitTvGrids);
  }
  function _initTvFit() {
    if (!_isTvMode()) return;
    _queueFitTvGrids();
    window.addEventListener('resize', function () {
      document.querySelectorAll('.tv-fit').forEach(function (g) { delete g.dataset.tvFitTop; });
      _queueFitTvGrids();
    });
    if (window.MutationObserver) {
      new MutationObserver(_queueFitTvGrids).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }
    setTimeout(_queueFitTvGrids, 400);
    setTimeout(_queueFitTvGrids, 1200);
  }

  function _focusPreferredContent() {
    var pref = document.querySelector('.cs-android-ch-row, .cs-ah-sub-grid:not([hidden]) .cs-ah-track-card, .cs-ah-grid .cs-ah-cat-card');
    if (pref && _isVisibleFocusable(pref)) { _setFocus(pref, { noScroll: true }); return true; }
    return false;
  }

  function _initTvDpad() {
    if (!window.STANDALONE_ANDROID) return;
    _syncNativeBackIntercept();
    document.addEventListener('clipsat:modals-mounted', _syncNativeBackIntercept);

    document.addEventListener('keydown', function (e) {
      if (_dispatchingCanvasKey) return;
      if (!_isTvMode() && e.key !== 'Escape') return;
      var isTextTarget = Boolean(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !/^(range|radio|checkbox|button|submit)$/i.test(e.target.type || 'text'));
      if (isTextTarget) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); window.__csHandleAndroidBack(); return; }
        // Keep typing keys working natively for external keyboards; let D-Pad navigate if OSK is open or move focus out on Up/Down
        if (_oskTarget && document.getElementById('cs-tv-osk') && document.getElementById('cs-tv-osk').classList.contains('show')) {
          var livePrev = document.getElementById('cs-tv-osk-preview');
          if (livePrev) setTimeout(function () { if (_oskTarget) livePrev.textContent = _oskTarget.value || '—'; }, 0);
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          if (window.__csHandleTvKey(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
        }
        return;
      }
      if (_isTvMode() && /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown|Enter|Center|Escape|Back)$/.test(e.key)) {
        if (window.__csHandleTvKey(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
      } else if (e.key === 'Escape') {
        if (window.__csHandleAndroidBack()) e.preventDefault();
      }
    }, true);

    if (_isTvMode()) {
      // Sync .tv-focused seamlessly when optional external mouse clicks or keyboard Tabs
      document.addEventListener('pointerdown', function (e) {
        var hit = e.target && e.target.closest
          ? e.target.closest('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), canvas[tabindex], [tabindex]:not([tabindex="-1"]), .mock-choice-row, .cq-opt')
          : null;
        if (hit && _isVisibleFocusable(hit)) {
          if (_activeEl && _activeEl !== hit) _activeEl.classList.remove('tv-focused');
          _activeEl = hit;
          hit.classList.add('tv-focused');
        }
      }, true);

      document.addEventListener('focusin', function (e) {
        var el = e.target;
        if (!el || (el.tagName === 'INPUT' && el.type === 'radio' && el.closest && el.closest('.mock-choice-row'))) {
          el = el && el.closest ? el.closest('.mock-choice-row') : null;
        }
        if (el && _isTextEntry(el) && _oskTarget !== el) {
          // Suppress automatic keyboard popup when focus lands on a text box on TV; keep D-Pad ring on it
          try { el.blur(); } catch (_b) {}
          _suppressNativeIme(el);
        }
        if (el && el !== _activeEl && _isVisibleFocusable(el)) {
          if (_activeEl) _activeEl.classList.remove('tv-focused');
          _activeEl = el;
          el.classList.add('tv-focused');
        }
      });

      _prepTvInteractiveControls();
      if (window.MutationObserver && document.body) {
        var _tvPrepTimer = 0;
        new MutationObserver(function () {
          if (_tvPrepTimer) return;
          _tvPrepTimer = setTimeout(function () {
            _tvPrepTimer = 0;
            _prepTvInteractiveControls();
          }, 120);
        }).observe(document.body, { childList: true, subtree: true });
      }

      window.addEventListener('scroll', function () {
        _updateTvLessonProgress();
      }, { passive: true });
      window.addEventListener('resize', function () {
        _updateTvLessonProgress();
      });

      _initTvFit();
      setTimeout(function () {
        _updateTvLessonProgress();
        if (_focusPreferredContent()) return;
        var scope = _getActiveScopeRoot();
        var initHost = _getScrollHost(scope);
        var bounds = _getHostViewportBounds(initHost);
        var cands = _getFocusableCandidates(scope, false);
        var inScreen = cands.filter(function (el) { return _isInCurrentScreen(el, bounds, initHost); });
        var first = inScreen[0] || cands[0];
        if (first) _setFocus(first, { noScroll: true });
      }, 150);
    }
  }

  window.CSTvNav = {
    focusElement: function (elOrSelector) {
      var el = typeof elOrSelector === 'string' ? document.querySelector(elOrSelector) : elOrSelector;
      if (el) _setFocus(el);
      return _activeEl;
    },
    focusFirstInScope: function () {
      var scope = _getActiveScopeRoot();
      var fHost = _getScrollHost(scope);
      var bounds = _getHostViewportBounds(fHost);
      var cands = _getFocusableCandidates(scope, false);
      var first = cands.filter(function (el) { return _isInCurrentScreen(el, bounds, fHost); })[0] || cands[0];
      if (first) _setFocus(first, { noScroll: true });
      return first || null;
    },
    pageScreen: _pageTvScreen,
    updateProgress: _updateTvLessonProgress,
    enterAdjustMode: _enterAdjustMode,
    exitAdjustMode: _exitAdjustMode,
    getActive: function () { return _activeEl; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initTvDpad);
  } else {
    _initTvDpad();
  }
})();
