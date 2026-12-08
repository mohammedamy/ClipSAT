/* ═══════════════════════════════════════════════════════════════════════════
   device-ux.js — Tailored UX Across Mobile, Tablet/Foldable & Google TV
   Handles Android 16 edge-to-edge safe insets, Form Factor classification,
   Mobile bottom navigation + Flashcard swipe, Tablet Navigation Rail +
   2-Column Split Study Workspace, TV Leanback overscan + dark mode,
   haptic ticks, and the self-contained offline About & Privacy modal.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ROOT_EL = typeof document !== 'undefined' ? document.documentElement : null;

  function _readProfile() {
    var profile = { formFactor: '', lowRam: false, isTv: false, isTablet: false, apiLevel: 36, sdkNative: false };
    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.getDeviceProfileJson === 'function') {
        var raw = window.ClipSATNative.getDeviceProfileJson();
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          profile = Object.assign(profile, parsed, { sdkNative: true });
        }
      }
    } catch (_e) {}

    // URL query / test override (?formFactor=mobile|tablet|tv)
    try {
      var qs = new URLSearchParams(window.location.search || '');
      var qff = (qs.get('formFactor') || '').toLowerCase();
      if (qff === 'mobile' || qff === 'tablet' || qff === 'tv') {
        profile.formFactor = qff;
        profile.isTv = (qff === 'tv');
        profile.isTablet = (qff === 'tablet');
      }
    } catch (_e2) {}

    if (!profile.formFactor) {
      var vw = window.innerWidth || 360;
      if (vw >= 840) {
        profile.formFactor = 'tablet';
        profile.isTablet = true;
      } else {
        profile.formFactor = 'mobile';
      }
    }
    return profile;
  }

  var _profile = _readProfile();
  window.__csDeviceProfile = _profile;
  window.__csLowRam = Boolean(_profile.lowRam);

  function _applyFormFactorClasses(prof) {
    if (!ROOT_EL) return;
    if (window.STANDALONE_ANDROID) ROOT_EL.classList.add('standalone-android');
    ROOT_EL.classList.remove('device-mobile', 'device-tablet', 'device-tv', 'device-lowram');
    ROOT_EL.classList.add('device-' + (prof.formFactor || 'mobile'));
    if (prof.lowRam) ROOT_EL.classList.add('device-lowram');
  }
  _applyFormFactorClasses(_profile);

  window.__csApplySafeInsets = function (top, right, bottom, left, imeBottom) {
    if (!ROOT_EL || !ROOT_EL.style) return;
    ROOT_EL.style.setProperty('--safe-top', Math.max(0, Number(top) || 0) + 'px');
    ROOT_EL.style.setProperty('--safe-right', Math.max(0, Number(right) || 0) + 'px');
    ROOT_EL.style.setProperty('--safe-bottom', Math.max(0, Number(bottom) || 0) + 'px');
    ROOT_EL.style.setProperty('--safe-left', Math.max(0, Number(left) || 0) + 'px');
    ROOT_EL.style.setProperty('--ime-bottom', Math.max(0, Number(imeBottom) || 0) + 'px');
  };

  function _haptic(kind) {
    try {
      if (window.ClipSATNative && typeof window.ClipSATNative.hapticTick === 'function') {
        window.ClipSATNative.hapticTick(kind || 'light');
      }
    } catch (_e) {}
  }
  window.__csHapticTick = _haptic;

  function _isAr() {
    return (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (ROOT_EL && (ROOT_EL.lang === 'ar' || ROOT_EL.dir === 'rtl')) ||
      (document.body && document.body.classList && document.body.classList.contains('rtl'));
  }

  /* ── Offline About & Privacy Modal ── */
  function _ensureAboutPrivacyModal() {
    var modal = document.getElementById('about-privacy-modal');
    if (modal) return modal;
    if (!document.body) return null;
    modal = document.createElement('div');
    modal.id = 'about-privacy-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'About ClipSAT & Offline Privacy');
    modal.innerHTML = [
      '<div class="cs-ap-card">',
      '  <div class="cs-ap-badge">100% OFFLINE · ZERO DATA COLLECTION · v4.5.6</div>',
      '  <h2>About ClipSAT &amp; Offline Privacy · حول التطبيق والخصوصية</h2>',
      '  <p>ClipSAT runs <strong>100% locally on your device</strong> in Airplane Mode across Android Phones, Tablets, and Google TV. All 38 curriculum tracks, interactive Canvas explorers, bilingual glossary terms, flashcards, and CBT practice exams are bundled directly inside the app.</p>',
      '  <p><strong>Zero Personal Data Collected or Shared:</strong> ClipSAT requires zero Android permissions, has no user accounts, no cloud servers, no analytics trackers, no advertising SDKs, and transmits zero data off your device. Study progress, streaks, flashcards, and mistakes are stored solely in your local on-device storage.</p>',
      '  <p dir="rtl" lang="ar">يعمل تطبيق ClipSAT بالكامل (100% محلياً) على جهازك دون الحاجة إلى اتصال بالإنترنت، ولا يطلب أي أذونات، ولا يجمع أو يرسل أو يشارك أي بيانات شخصية إطلاقاً.</p>',
      '  <div style="display:flex;justify-content:flex-end;margin-top:16px">',
      '    <button type="button" class="btn" onclick="window.closeAboutPrivacyModal&&window.closeAboutPrivacyModal()">Close · إغلاق</button>',
      '  </div>',
      '</div>'
    ].join('');
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal && typeof window.closeAboutPrivacyModal === 'function') {
        window.closeAboutPrivacyModal();
      }
    });
    document.body.appendChild(modal);
    return modal;
  }

  window.openAboutPrivacyModal = function () {
    var modal = _ensureAboutPrivacyModal();
    if (!modal) return;
    modal.inert = false;
    modal.removeAttribute('inert');
    modal.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    if (window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function') {
      window.CSTvNav.focusFirstInScope();
    }
  };
  window.closeAboutPrivacyModal = function () {
    var modal = document.getElementById('about-privacy-modal');
    if (!modal) return;
    modal.classList.remove('show');
    modal.inert = true;
    modal.setAttribute('inert', '');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  };

  /* ── Mobile Bottom Tools Drawer ── */
  function _openMobileToolsSheet() {
    var sheet = document.getElementById('cs-mobile-tools-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'cs-mobile-tools-sheet';
      sheet.className = 'cs-mtools-overlay';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-label', _isAr() ? 'أدوات الدراسة' : 'Study Tools');
      sheet.innerHTML = [
        '<div class="cs-mtools-card">',
        '  <div class="cs-mtools-head">',
        '    <strong>' + (_isAr() ? 'أدوات الدراسة' : 'Study Tools') + '<small style="opacity:.65;font-weight:600;margin-inline-start:6px">v4.5.6</small></strong>',
        '    <button type="button" class="cs-mtools-close" aria-label="Close">✕</button>',
        '  </div>',
        '  <div class="cs-mtools-grid">',
        '    <button type="button" data-tool="glossary">📖 <span>' + (_isAr() ? 'القاموس الرياضي' : 'Bilingual Glossary') + '</span></button>',
        '    <button type="button" data-tool="formulas">📐 <span>' + (_isAr() ? 'أوراق القوانين' : 'Formula Sheets') + '</span></button>',
        '    <button type="button" data-tool="calc">🧮 <span>' + (_isAr() ? 'الآلة الحاسبة' : 'Calculator') + '</span></button>',
        '    <button type="button" data-tool="whiteboard">✏️ <span>' + (_isAr() ? 'السبورة' : 'Whiteboard') + '</span></button>',
        '    <button type="button" data-tool="mistakes">📋 <span>' + (_isAr() ? 'سجل الأخطاء' : 'Mistake Log') + '</span></button>',
        '    <button type="button" data-tool="privacy">🛡️ <span>' + (_isAr() ? 'حول والخصوصية' : 'About & Privacy') + '</span></button>',
        '  </div>',
        '</div>'
      ].join('');
      sheet.addEventListener('click', function (ev) {
        if (ev.target === sheet || ev.target.classList.contains('cs-mtools-close')) {
          sheet.classList.remove('show');
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
          return;
        }
        var btn = ev.target.closest('button[data-tool]');
        if (!btn) return;
        _haptic('light');
        sheet.classList.remove('show');
        var tool = btn.getAttribute('data-tool');
        if (tool === 'glossary' && window.openGlossaryModal) window.openGlossaryModal();
        else if (tool === 'formulas' && window.openFormulaModal) window.openFormulaModal();
        else if (tool === 'calc') {
          if (typeof window.toggleFloatingCalc === 'function') window.toggleFloatingCalc();
          else if (window.openFloatingCalc) window.openFloatingCalc();
        } else if (tool === 'whiteboard') {
          if (window._ensureWhiteboard) window._ensureWhiteboard().then(function () { window.CSGamify && window.CSGamify.toggleWhiteboard(); });
          else if (window.toggleWhiteboard) window.toggleWhiteboard();
        } else if (tool === 'mistakes' && window.openMistakes) window.openMistakes();
        else if (tool === 'privacy' && window.openAboutPrivacyModal) window.openAboutPrivacyModal();
      });
      document.body.appendChild(sheet);
    }
    sheet.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  }

  /* ── Mount Mobile 5-Tab Bottom Navigation Bar ── */
  function _mountMobileBottomNav() {
    if (_profile.formFactor !== 'mobile' || !document.body) return;
    if (document.getElementById('cs-mobile-bottom-nav')) return;
    var ar = _isAr();
    var bar = document.createElement('nav');
    bar.id = 'cs-mobile-bottom-nav';
    bar.className = 'cs-mobile-bnav no-print';
    bar.setAttribute('aria-label', ar ? 'التنقل السريع' : 'Quick navigation');
    bar.innerHTML = [
      '<button type="button" class="cs-bnav-btn" data-tab="home"><span class="cs-bnav-ico">🏠</span><span>' + (ar ? 'الرئيسية' : 'Home') + '</span></button>',
      '<button type="button" class="cs-bnav-btn" data-tab="tracks"><span class="cs-bnav-ico">📚</span><span>' + (ar ? 'المسارات' : 'Tracks') + '</span></button>',
      '<button type="button" class="cs-bnav-btn" data-tab="flashcards"><span class="cs-bnav-ico">🃏</span><span>' + (ar ? 'البطاقات' : 'Cards') + '</span></button>',
      '<button type="button" class="cs-bnav-btn" data-tab="tools"><span class="cs-bnav-ico">🧮</span><span>' + (ar ? 'الأدوات' : 'Tools') + '</span></button>',
      '<button type="button" class="cs-bnav-btn" data-tab="progress"><span class="cs-bnav-ico">📊</span><span>' + (ar ? 'التقدم' : 'Progress') + '</span></button>'
    ].join('');

    var trk = window.CLIPSAT_TRACK || 'home';
    var activeTab = trk === 'home' ? 'home' : 'tracks';
    var initBtn = bar.querySelector('[data-tab="' + activeTab + '"]');
    if (initBtn) initBtn.classList.add('is-active');

    bar.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cs-bnav-btn');
      if (!btn) return;
      _haptic('light');
      var tab = btn.getAttribute('data-tab');
      bar.querySelectorAll('.cs-bnav-btn').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      if (tab === 'home') {
        if (window.showView) window.showView('home');
        else window.location.href = ar ? '/ar/' : '/';
      } else if (tab === 'tracks') {
        var ntb = document.getElementById('navTreeBtn');
        if (ntb && ntb.offsetParent !== null) {
          ntb.click();
        } else {
          var nl = document.getElementById('navlinks');
          var mb = document.getElementById('menuBtn');
          if (nl && !nl.classList.contains('open') && mb) mb.click();
          var mbtn = document.getElementById('navTreeMobileBtn');
          var mpanel = document.getElementById('navTreeMobilePanel');
          if (mbtn && mpanel && mpanel.hidden) mbtn.click();
          var mobWrap = document.getElementById('navTreeMobile');
          if (mobWrap && mobWrap.scrollIntoView) {
            try { mobWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_s) {}
          }
        }
      } else if (tab === 'flashcards') {
        if (window.CSGamify && typeof window.CSGamify.toggleFlashcards === 'function') window.CSGamify.toggleFlashcards();
      } else if (tab === 'tools') {
        _openMobileToolsSheet();
      } else if (tab === 'progress') {
        if (typeof window.openProgress === 'function') window.openProgress();
      }
    });
    document.body.appendChild(bar);
  }

  /* ── Mount Tablet Navigation Rail ── */
  function _mountTabletRail() {
    if (_profile.formFactor !== 'tablet' || !document.body) return;
    if (document.getElementById('cs-tablet-nav-rail')) return;
    var ar = _isAr();
    var rail = document.createElement('nav');
    rail.id = 'cs-tablet-nav-rail';
    rail.className = 'cs-tablet-rail no-print';
    rail.setAttribute('aria-label', ar ? 'شريط التنقل اللوحي' : 'Tablet navigation rail');
    var trk = window.CLIPSAT_TRACK || 'home';
    rail.innerHTML = [
      '<button type="button" class="cs-rail-item' + (trk === 'home' ? ' is-active' : '') + '" data-rail="home" title="' + (ar ? 'الرئيسية' : 'Home') + '"><span>🏠</span><small>' + (ar ? 'الرئيسية' : 'Home') + '</small></button>',
      '<button type="button" class="cs-rail-item' + (trk !== 'home' ? ' is-active' : '') + '" data-rail="tracks" title="' + (ar ? 'المسارات' : 'Tracks') + '"><span>📚</span><small>' + (ar ? 'المسارات' : 'Tracks') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="flashcards" title="' + (ar ? 'البطاقات' : 'Flashcards') + '"><span>🃏</span><small>' + (ar ? 'البطاقات' : 'Cards') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="formulas" title="' + (ar ? 'القوانين' : 'Formulas') + '"><span>📐</span><small>' + (ar ? 'القوانين' : 'Formulas') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="glossary" title="' + (ar ? 'القاموس' : 'Glossary') + '"><span>📖</span><small>' + (ar ? 'القاموس' : 'Glossary') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="whiteboard" title="' + (ar ? 'السبورة' : 'Whiteboard') + '"><span>✏️</span><small>' + (ar ? 'السبورة' : 'Board') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="calc" title="' + (ar ? 'الحاسبة' : 'Calculator') + '"><span>🧮</span><small>' + (ar ? 'الحاسبة' : 'Calc') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="progress" title="' + (ar ? 'التقدم' : 'Progress') + '"><span>📊</span><small>' + (ar ? 'التقدم' : 'Progress') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="mistakes" title="' + (ar ? 'الأخطاء' : 'Mistakes') + '"><span>📋</span><small>' + (ar ? 'الأخطاء' : 'Mistakes') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="privacy" title="' + (ar ? 'الخصوصية' : 'Privacy') + '" style="margin-top:auto"><span>🛡️</span><small>' + (ar ? 'الخصوصية' : 'Privacy') + '</small></button>'
    ].join('');

    rail.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cs-rail-item');
      if (!btn) return;
      _haptic('light');
      var act = btn.getAttribute('data-rail');
      if (act === 'home') { if (window.showView) window.showView('home'); }
      else if (act === 'tracks') { var ntb = document.getElementById('navTreeBtn'); if (ntb) ntb.click(); }
      else if (act === 'flashcards' && window.CSGamify) window.CSGamify.toggleFlashcards();
      else if (act === 'formulas' && window.openFormulaModal) window.openFormulaModal();
      else if (act === 'glossary' && window.openGlossaryModal) window.openGlossaryModal();
      else if (act === 'whiteboard') {
        if (window._ensureWhiteboard) window._ensureWhiteboard().then(function () { window.CSGamify && window.CSGamify.toggleWhiteboard(); });
      }
      else if (act === 'calc' && window.toggleFloatingCalc) window.toggleFloatingCalc();
      else if (act === 'progress' && window.openProgress) window.openProgress();
      else if (act === 'mistakes' && window.openMistakes) window.openMistakes();
      else if (act === 'privacy' && window.openAboutPrivacyModal) window.openAboutPrivacyModal();
    });
    document.body.appendChild(rail);
  }

  /* ── Tablet 2-Column Split Study Companion (Notes / Formulas / Quick Calc alongside Explorer/Chapter) ── */
  function _mountTabletSplitWorkspace() {
    if (_profile.formFactor !== 'tablet' || !document.body) return;
    if ((window.innerWidth || 0) < 840) return;
    var activeChap = document.querySelector('section.chapter.ch-active') || document.querySelector('section.chapter');
    if (!activeChap) return;
    var wrap = activeChap.closest('.wrap.calc-body') || activeChap.closest('#main-content');
    if (!wrap || document.getElementById('cs-tablet-split-companion')) return;

    var explorer = activeChap.querySelector('.explorer');
    if (!explorer) return;

    document.body.classList.add('cs-tablet-split-on');
    var ar = _isAr();
    var comp = document.createElement('aside');
    comp.id = 'cs-tablet-split-companion';
    comp.className = 'cs-tablet-split-companion no-print';
    comp.setAttribute('aria-label', ar ? 'مساحة الدراسة الجانبية' : 'Split Study Workspace');

    var noteKey = 'clipsat_notes';
    var chId = activeChap.id || (window.CLIPSAT_CHAPTER_ID || 'note');
    var savedNote = '';
    try { savedNote = (JSON.parse(localStorage.getItem(noteKey) || '{}')[chId]) || ''; } catch (_e) {}

    var formulaCards = Array.prototype.slice.call(activeChap.querySelectorAll('.callout.def, .callout.thm, .callout.law, .fcard')).slice(0, 4);
    var refHtml = formulaCards.map(function (c) {
      return '<div class="cs-split-ref-card">' + c.innerHTML + '</div>';
    }).join('') || ('<p class="cs-split-empty">' + (ar ? 'افتح أوراق القوانين للاطلاع السريع.' : 'Open Formula Sheets for full exam reference.') + '</p>');

    comp.innerHTML = [
      '<div class="cs-split-head">',
      '  <span class="cs-split-badge">' + (ar ? 'وضع الدراسة المقسوم' : 'SPLIT STUDY WORKSPACE') + '</span>',
      '  <div class="cs-split-tabs" role="tablist">',
      '    <button type="button" class="cs-split-tab is-active" data-stab="notes">' + (ar ? '📝 ملاحظات' : '📝 Notes') + '</button>',
      '    <button type="button" class="cs-split-tab" data-stab="formulas">' + (ar ? '📐 القوانين' : '📐 Formulas') + '</button>',
      '    <button type="button" class="cs-split-tab" data-stab="scratch">' + (ar ? '✏️ مسودة' : '✏️ Scratch') + '</button>',
      '  </div>',
      '</div>',
      '<div class="cs-split-pane is-active" data-spane="notes">',
      '  <textarea id="cs-split-note-input" rows="5" placeholder="' + (ar ? 'دوّن ملاحظاتك وخطوات الحل هنا…' : 'Write lesson notes, key formulas, or edge cases…') + '">' + savedNote.replace(/</g, '&lt;') + '</textarea>',
      '  <div class="cs-split-note-foot"><span id="cs-split-note-status"></span><button type="button" id="cs-split-open-board" class="btn ghost">' + (ar ? 'فتح السبورة الكاملة ↗' : 'Full Whiteboard ↗') + '</button></div>',
      '</div>',
      '<div class="cs-split-pane" data-spane="formulas">' + refHtml + '</div>',
      '<div class="cs-split-pane" data-spane="scratch">',
      '  <canvas id="cs-split-scratch-canvas" width="420" height="240" style="width:100%;height:220px;touch-action:none;border:1px dashed var(--line);border-radius:8px;background:var(--paper)"></canvas>',
      '  <div class="cs-split-note-foot"><button type="button" id="cs-split-scratch-clear" class="btn ghost">' + (ar ? 'مسح المسودة' : 'Clear Ink') + '</button></div>',
      '</div>'
    ].join('');

    comp.querySelectorAll('.cs-split-tab').forEach(function (tBtn) {
      tBtn.addEventListener('click', function () {
        var target = tBtn.getAttribute('data-stab');
        comp.querySelectorAll('.cs-split-tab').forEach(function (b) { b.classList.toggle('is-active', b === tBtn); });
        comp.querySelectorAll('.cs-split-pane').forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-spane') === target); });
      });
    });

    var noteTa = comp.querySelector('#cs-split-note-input');
    var noteSt = comp.querySelector('#cs-split-note-status');
    noteTa.addEventListener('input', function () {
      try {
        var all = JSON.parse(localStorage.getItem(noteKey) || '{}');
        all[chId] = noteTa.value;
        localStorage.setItem(noteKey, JSON.stringify(all));
        if (noteSt) noteSt.textContent = ar ? 'تم الحفظ تلقائياً ✓' : 'Saved locally ✓';
      } catch (_e2) {}
    });
    comp.querySelector('#cs-split-open-board').addEventListener('click', function () {
      if (window._ensureWhiteboard) window._ensureWhiteboard().then(function () { window.CSGamify && window.CSGamify.toggleWhiteboard(); });
    });

    // Stylus / touch inline scratchpad with palm rejection
    var sCv = comp.querySelector('#cs-split-scratch-canvas');
    var sCtx = sCv && sCv.getContext ? sCv.getContext('2d') : null;
    if (sCv && sCtx) {
      var drawing = false, lastPenTs = 0;
      sCv.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'pen') lastPenTs = Date.now();
        else if (e.pointerType === 'touch' && Date.now() - lastPenTs < 650) return;
        drawing = true;
        try { sCv.setPointerCapture(e.pointerId); } catch (_er) {}
        var r = sCv.getBoundingClientRect();
        sCtx.beginPath();
        sCtx.moveTo((e.clientX - r.left) * (sCv.width / Math.max(1, r.width)), (e.clientY - r.top) * (sCv.height / Math.max(1, r.height)));
        sCtx.strokeStyle = '#2563eb';
        sCtx.lineWidth = 2.4;
        sCtx.lineCap = 'round';
      });
      sCv.addEventListener('pointermove', function (e) {
        if (!drawing) return;
        if (e.pointerType === 'pen') lastPenTs = Date.now();
        else if (e.pointerType === 'touch' && Date.now() - lastPenTs < 650) return;
        var r = sCv.getBoundingClientRect();
        sCtx.lineTo((e.clientX - r.left) * (sCv.width / Math.max(1, r.width)), (e.clientY - r.top) * (sCv.height / Math.max(1, r.height)));
        sCtx.stroke();
      });
      function stop() { drawing = false; }
      sCv.addEventListener('pointerup', stop);
      sCv.addEventListener('pointercancel', stop);
      comp.querySelector('#cs-split-scratch-clear').addEventListener('click', function () {
        sCtx.clearRect(0, 0, sCv.width, sCv.height);
      });
    }

    explorer.parentNode.insertBefore(comp, explorer);
    comp.parentNode.classList.add('cs-split-host');
    var pairWrap = document.createElement('div');
    pairWrap.className = 'cs-tablet-split-row';
    explorer.parentNode.insertBefore(pairWrap, comp);
    pairWrap.appendChild(comp);
    pairWrap.appendChild(explorer);
    if (typeof window.CSPlotRefresh === 'function') setTimeout(window.CSPlotRefresh, 60);
  }

  /* ── Mobile Flashcard Swipe Gestures ── */
  function _wireFlashcardSwipe() {
    var card = document.getElementById('active-flashcard');
    if (!card || card._csSwipeWired) return;
    card._csSwipeWired = true;
    var startX = 0, startY = 0, tracking = false;
    card.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });
    card.addEventListener('touchend', function (e) {
      if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
      tracking = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        _haptic('success');
        if (window.CSGamify && typeof window.CSGamify.recordSRS === 'function') {
          window.CSGamify.recordSRS(dx > 0);
        }
      }
    }, { passive: true });
  }

  function _initDeviceUx() {
    if (!window.STANDALONE_ANDROID) return;
    if (_profile.formFactor === 'tv' && document.body) {
      if (!localStorage.getItem('clipsat_dark_tv_override')) {
        document.body.classList.add('dark');
      }
    }
    _mountMobileBottomNav();
    _mountTabletRail();
    _mountTabletSplitWorkspace();
    _wireFlashcardSwipe();

    document.addEventListener('click', function (e) {
      var anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (anchor && _isAr() && !e.defaultPrevented) {
        var rawHref = anchor.getAttribute('href') || '';
        if (rawHref.charAt(0) === '/' && rawHref.indexOf('//') !== 0 &&
            !/^\/(ar\/|pdfs\/|worksheets\/|downloads\/|vendor\/|css\/|js\/|#)/.test(rawHref) &&
            /\/([?#].*)?$/.test(rawHref)) {
          e.preventDefault();
          window.location.href = (rawHref === '/') ? '/ar/' : ('/ar' + rawHref);
          return;
        }
      }
      if (e.target && e.target.closest && e.target.closest('.cq-opt, .cbt-choice, .mock-choice-row, .cbt-check-ans-btn, .fc-rate-btn')) {
        _haptic('light');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initDeviceUx);
  } else {
    _initDeviceUx();
  }
})();
