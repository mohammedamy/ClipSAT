/* ═══════════════════════════════════════════════════════════════════════════
   tv-dpad-nav.js — Spatial 4-Way D-Pad Engine & Predictive Back Handler
   Designed for Google TV / Android TV Leanback remotes + Android 16
   Predictive Back across Phone, Tablet, and TV.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var _activeEl = null;
  var _adjustSlider = null;
  var _adjustBadge = null;
  var _backInterceptArmed = true;

  function _isTvMode() {
    return typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('device-tv');
  }

  function _isArRtl() {
    return typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl';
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
      '#cs-cbt-exit-confirm.show',
      '#cs-offline-ws-modal.show',
      '#about-privacy-modal.show',
      '#mq-review-overlay',
      '#mistake-quiz-overlay',
      '#mock-exam-overlay.show',
      '#cbt-palette-modal.show',
      '#cs-diag-overlay.show',
      '#formulaOverlay.open, #formulaOverlay.show',
      '#glossaryOverlay.open, #glossaryOverlay.show',
      '#mistake-overlay.open, #mistake-overlay.show',
      '#progress-overlay.open, #progress-overlay.show',
      '#navMorePanel:not([hidden])',
      '#navTreePanel:not([hidden])'
    ];
    for (var i = 0; i < modalSelectors.length; i++) {
      var el = document.querySelector(modalSelectors[i]);
      if (el && _isVisibleFocusable(el)) return el;
    }
    return document.body || document.documentElement;
  }

  function _getFocusableCandidates(scope) {
    var root = scope || _getActiveScopeRoot();
    var nodes = Array.prototype.slice.call(root.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"]), .card, .cq-opt, .mock-choice-row'
    ));
    return nodes.filter(_isVisibleFocusable);
  }

  function _setFocus(el) {
    if (!el) return;
    if (_activeEl && _activeEl !== el) _activeEl.classList.remove('tv-focused');
    _activeEl = el;
    el.classList.add('tv-focused');
    try { el.focus({ preventScroll: true }); } catch (_e) {}
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    } catch (_e2) {}
  }

  function _moveFocus(dir) {
    var candidates = _getFocusableCandidates(_getActiveScopeRoot());
    if (!candidates.length) return false;
    if (!_activeEl || candidates.indexOf(_activeEl) === -1) {
      _setFocus(candidates[0]);
      return true;
    }
    var cur = _activeEl.getBoundingClientRect();
    var cx = cur.left + cur.width / 2;
    var cy = cur.top + cur.height / 2;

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
    if (best) {
      _setFocus(best);
      return true;
    }
    return false;
  }

  function _enterAdjustMode(slider) {
    if (!slider || slider.tagName !== 'INPUT' || slider.type !== 'range') return false;
    _adjustSlider = slider;
    slider.classList.add('tv-adjust-mode');
    var row = slider.closest('.ctrl') || slider.closest('.ex-range-row') || slider.parentElement;
    if (row) row.classList.add('tv-adjust-mode');
    if (!_adjustBadge) {
      _adjustBadge = document.createElement('div');
      _adjustBadge.className = 'cs-tv-adjust-pill';
      document.body.appendChild(_adjustBadge);
    }
    _adjustBadge.textContent = _isArRtl() ? '◀ ▶ تعديل القيمة · موافق للإنهاء' : '◀ ▶ Adjust Parameter · OK Done';
    _adjustBadge.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  function _exitAdjustMode() {
    if (!_adjustSlider) return false;
    _adjustSlider.classList.remove('tv-adjust-mode');
    var row = _adjustSlider.closest('.ctrl') || _adjustSlider.closest('.ex-range-row') || _adjustSlider.parentElement;
    if (row) row.classList.remove('tv-adjust-mode');
    if (_adjustBadge) _adjustBadge.classList.remove('show');
    _adjustSlider = null;
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    return true;
  }

  function _stepAdjustSlider(deltaDir) {
    if (!_adjustSlider) return;
    var min = _adjustSlider.min !== '' ? parseFloat(_adjustSlider.min) : 0;
    var max = _adjustSlider.max !== '' ? parseFloat(_adjustSlider.max) : 100;
    var step = parseFloat(_adjustSlider.step) || (max - min) / 40 || 1;
    var cur = parseFloat(_adjustSlider.value) || min;
    var effectiveDir = _isArRtl() ? -deltaDir : deltaDir;
    var next = Math.max(min, Math.min(max, Math.round((cur + effectiveDir * step) * 1e6) / 1e6));
    _adjustSlider.value = String(next);
    _adjustSlider.dispatchEvent(new Event('input', { bubbles: true }));
    _adjustSlider.dispatchEvent(new Event('change', { bubbles: true }));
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

    var modal = document.getElementById('cs-cbt-exit-confirm');
    if (modal && modal.classList.contains('show')) {
      modal.classList.remove('show');
      if (typeof window.exitMockExam === 'function') {
        var origConfirm = window.confirm;
        window.confirm = function () { return true; };
        try { window.exitMockExam(); } finally { window.confirm = origConfirm; }
      }
      return true;
    }
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cs-cbt-exit-confirm';
      modal.className = 'cs-cbt-exit-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      var ar = _isArRtl();
      modal.innerHTML = '<div class="cs-cbt-exit-card">'
        + '<h3>' + (ar ? 'حفظ والخروج من الاختبار؟' : 'Save & Exit Exam?') + '</h3>'
        + '<p>' + (ar ? 'تم حفظ تقدمك محلياً على جهازك. هل تريد متابعة الاختبار أم الخروج الآن؟' : 'Your progress is saved locally on this device. Resume the exam or exit cleanly?') + '</p>'
        + '<div class="cs-cbt-exit-btns">'
        + '  <button type="button" class="btn ghost" id="cs-cbt-resume-btn">' + (ar ? 'متابعة الاختبار' : 'Resume Exam') + '</button>'
        + '  <button type="button" class="btn primary" id="cs-cbt-leave-btn">' + (ar ? 'حفظ وخروج' : 'Save & Exit Exam') + '</button>'
        + '</div></div>';
      modal.querySelector('#cs-cbt-resume-btn').addEventListener('click', function () {
        modal.classList.remove('show');
        window.__csSyncBackState();
      });
      modal.querySelector('#cs-cbt-leave-btn').addEventListener('click', function () {
        modal.classList.remove('show');
        var origC = window.confirm;
        window.confirm = function () { return true; };
        try { if (typeof window.exitMockExam === 'function') window.exitMockExam(); } finally { window.confirm = origC; }
        window.__csSyncBackState();
      });
      document.body.appendChild(modal);
    }
    modal.classList.add('show');
    if (_isTvMode()) _setFocus(modal.querySelector('#cs-cbt-resume-btn'));
    return true;
  }

  function _syncNativeBackIntercept() {
    var hasState = Boolean(
      _adjustSlider ||
      document.querySelector('#cs-offline-ws-modal.show, #about-privacy-modal.show, #mock-exam-overlay.show, #formulaOverlay.open, #formulaOverlay.show, #glossaryOverlay.open, #glossaryOverlay.show, #mistake-overlay.open, #mistake-overlay.show, #progress-overlay.open, #progress-overlay.show, #cs-diag-overlay.show, #mq-review-overlay, #cs-mobile-tools-sheet.show, #cs-mobile-tracks-sheet.show, #navTreePanel:not([hidden]), #navMorePanel:not([hidden])') ||
      (window.CSGamify && window.CSGamify.wbActive) ||
      (window.CLIPSAT_TRACK && window.CLIPSAT_TRACK !== 'home')
    );
    _backInterceptArmed = hasState;
    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.setCanInterceptBack === 'function') {
        window.ClipSATNative.setCanInterceptBack(hasState);
      }
    } catch (_e) {}
    return hasState;
  }
  window.__csSyncBackState = _syncNativeBackIntercept;

  window.__csHandleAndroidBack = function () {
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

    var navMore = document.getElementById('navMorePanel');
    if (navMore && !navMore.hidden && window.closeNavMorePanel) { window.closeNavMorePanel(); _syncNativeBackIntercept(); return true; }

    var navTree = document.getElementById('navTreePanel');
    if (navTree && !navTree.hidden && window.CSNavTree && window.CSNavTree.close) { window.CSNavTree.close(); _syncNativeBackIntercept(); return true; }

    var mqRev = document.getElementById('mq-review-overlay');
    if (mqRev) { mqRev.remove(); _syncNativeBackIntercept(); return true; }

    var diagOv = document.getElementById('cs-diag-overlay');
    if (diagOv && diagOv.classList.contains('show') && window.closeDiagnosticTest) { window.closeDiagnosticTest(); _syncNativeBackIntercept(); return true; }

    var flCalc = document.getElementById('cs-floating-calc');
    if (flCalc && flCalc.style.display === 'flex' && window.closeFloatingCalc) { window.closeFloatingCalc(); _syncNativeBackIntercept(); return true; }

    var fo = document.getElementById('formulaOverlay');
    if (fo && (fo.classList.contains('open') || fo.classList.contains('show')) && window.closeFormulaModal) { window.closeFormulaModal(); _syncNativeBackIntercept(); return true; }
    var gl = document.getElementById('glossaryOverlay');
    if (gl && (gl.classList.contains('open') || gl.classList.contains('show')) && window.closeGlossaryModal) { window.closeGlossaryModal(); _syncNativeBackIntercept(); return true; }
    var mo = document.getElementById('mistake-overlay');
    if (mo && (mo.classList.contains('open') || mo.classList.contains('show')) && window.closeMistakes) { window.closeMistakes(); _syncNativeBackIntercept(); return true; }
    var po = document.getElementById('progress-overlay');
    if (po && (po.classList.contains('open') || po.classList.contains('show')) && window.closeProgress) { window.closeProgress(); _syncNativeBackIntercept(); return true; }

    var cbtMore = document.getElementById('cbt-more-menu');
    if (cbtMore && cbtMore.classList.contains('show')) { cbtMore.classList.remove('show'); return true; }

    var cbtPal = document.getElementById('cbt-palette-modal');
    if (cbtPal && cbtPal.classList.contains('show') && window.closeCBTPalette) { window.closeCBTPalette(); return true; }

    var mockOv = document.getElementById('mock-exam-overlay');
    if (mockOv && mockOv.classList.contains('show')) {
      return _autosaveAndPromptCbtExit();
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
      window.location.href = pfx + '/' + trk + '/';
      return true;
    }

    // 4. If on a Track Hub, go up 1 level to its parent Category on Home
    if (trk && trk !== 'home') {
      var TRACK_TO_CAT = {
        sat: 'us', satrw: 'us', act: 'us', acter: 'us', act2: 'us', act2l2: 'us', act2phys: 'us', act2chem: 'us', act2bio: 'us', est: 'us', estlw: 'us', est2: 'us', est2l2: 'us', est2phys: 'us', est2chem: 'us', est2bio: 'us', gmat: 'us', gmatdi: 'us', gmatvr: 'us',
        qudrat: 'saudi', qudratv: 'saudi', tahsili: 'saudi', tahphys: 'saudi', tahchem: 'saudi', tahbio: 'saudi', pgat: 'saudi', pgatv: 'saudi', gaten: 'saudi',
        apab: 'ap', apbc: 'ap', appc: 'ap', apstats: 'ap', apchem: 'ap', apbio: 'ap', apphys1: 'ap', apphys2: 'ap', apphyscm: 'ap', apphyscem: 'ap',
        igcse: 'uk', edexcel: 'uk', addmath: 'uk', aslevel: 'uk', a2level: 'uk',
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
    if (_adjustSlider) {
      if (key === 'ArrowLeft') { _stepAdjustSlider(-1); return true; }
      if (key === 'ArrowRight') { _stepAdjustSlider(1); return true; }
      if (key === 'Enter' || key === ' ' || key === 'Center') { _exitAdjustMode(); return true; }
      if (key === 'ArrowUp' || key === 'ArrowDown') { _exitAdjustMode(); return _moveFocus(key === 'ArrowUp' ? 'up' : 'down'); }
      return true;
    }
    if (key === 'ArrowUp') return _moveFocus('up');
    if (key === 'ArrowDown') return _moveFocus('down');
    if (key === 'ArrowLeft') return _moveFocus('left');
    if (key === 'ArrowRight') return _moveFocus('right');
    if (key === 'Enter' || key === 'Center') {
      var target = _activeEl || document.activeElement;
      if (target && target.tagName === 'INPUT' && target.type === 'range') {
        return _enterAdjustMode(target);
      }
      if (target && typeof target.click === 'function') {
        target.click();
        return true;
      }
    }
    return false;
  };

  function _initTvDpad() {
    if (!window.STANDALONE_ANDROID) return;
    _syncNativeBackIntercept();
    document.addEventListener('clipsat:modals-mounted', _syncNativeBackIntercept);
    document.addEventListener('keydown', function (e) {
      if (!_isTvMode() && e.key !== 'Escape') return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') {
        if (e.key === 'Escape') { e.preventDefault(); window.__csHandleAndroidBack(); }
        return;
      }
      if (_isTvMode() && /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Enter|Escape)$/.test(e.key)) {
        if (window.__csHandleTvKey(e.key)) e.preventDefault();
      } else if (e.key === 'Escape') {
        if (window.__csHandleAndroidBack()) e.preventDefault();
      }
    });

    if (_isTvMode()) {
      setTimeout(function () {
        var first = _getFocusableCandidates(_getActiveScopeRoot())[0];
        if (first) _setFocus(first);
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
      var first = _getFocusableCandidates(_getActiveScopeRoot())[0];
      if (first) _setFocus(first);
      return first || null;
    },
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
