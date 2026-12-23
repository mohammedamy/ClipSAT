/* ═══════════════════════════════════════════════════════════════════════════
   device-ux.js — Tailored UX Across Mobile, Tablet/Foldable & Google TV
   Handles Android 16 edge-to-edge safe insets, Form Factor classification,
   Mobile bottom navigation, Tablet Navigation Rail +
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
    if (ROOT_EL && ROOT_EL.lang) {
      var dl = String(ROOT_EL.lang).toLowerCase();
      if (dl === 'ar' || dl.indexOf('ar-') === 0) return true;
      if (dl === 'en' || dl.indexOf('en-') === 0) return false;
    }
    if (window.CLIPSAT_LOCALE) return window.CLIPSAT_LOCALE === 'ar';
    return (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (ROOT_EL && ROOT_EL.dir === 'rtl') ||
      (document.body && document.body.classList && document.body.classList.contains('rtl'));
  }

  /* ── Offline About & Privacy Modal ── */
  function _ensureAboutPrivacyModal() {
    var ar = _isAr();
    var langKey = ar ? 'ar' : 'en';
    var modal = document.getElementById('about-privacy-modal');
    if (modal && modal._csLang === langKey) return modal;
    if (!document.body) return null;
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'about-privacy-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal && typeof window.closeAboutPrivacyModal === 'function') {
          window.closeAboutPrivacyModal();
        }
      });
      document.body.appendChild(modal);
    }
    modal._csLang = langKey;
    modal.setAttribute('dir', ar ? 'rtl' : 'ltr');
    modal.setAttribute('aria-label', ar ? 'حول التطبيق والخصوصية' : 'About ClipSAT & Offline Privacy');
    var st = (typeof window !== 'undefined' && window.CLIPSAT_STATS) ? window.CLIPSAT_STATS : {};
    var nTrk = st.tracks != null ? st.tracks : 60;
    var nCh = st.chapters != null ? st.chapters : 547;
    var nQ = st.questions || '91,615';
    modal.innerHTML = ar ? [
      '<div class="cs-ap-card">',
      '  <div class="cs-ap-badge">يعمل دون إنترنت بالكامل · بلا جمع للبيانات · الإصدار 4.7.18</div>',
      '  <h2>حول التطبيق والخصوصية</h2>',
      '  <p>يعمل التطبيق <strong>محلياً بالكامل</strong> على جهازك في وضع الطيران عبر هواتف وأجهزة لوحية وتلفاز أندرويد، مع جميع المسارات الدراسية الـ ' + nTrk + ' (' + nCh + ' فصلًا و' + nQ + ' سؤالًا موثقًا) والمختبرات التفاعلية والقاموس واختبارات المحاكاة مدمجة داخل التطبيق.</p>',
      '  <p><strong>لا يتم جمع أو مشاركة أي بيانات شخصية:</strong> لا يطلب التطبيق أي أذونات، ولا توجد حسابات مستخدمين أو خوادم سحابية أو أدوات تتبع أو إعلانات، ويُحفظ تقدمك الدراسي وسجل الأخطاء محلياً على جهازك فقط.</p>',
      '  <div style="display:flex;justify-content:flex-end;margin-top:16px">',
      '    <button type="button" class="btn" onclick="window.closeAboutPrivacyModal&&window.closeAboutPrivacyModal()">إغلاق</button>',
      '  </div>',
      '</div>'
    ].join('') : [
      '<div class="cs-ap-card">',
      '  <div class="cs-ap-badge">100% OFFLINE · ZERO DATA COLLECTION · v4.7.18</div>',
      '  <h2>About ClipSAT &amp; Offline Privacy</h2>',
      '  <p>ClipSAT runs <strong>100% locally on your device</strong> in Airplane Mode across Android Phones, Tablets, and Google TV. All ' + nTrk + ' curriculum tracks (' + nCh + ' chapters and ' + nQ + ' verified questions), interactive Canvas explorers, bilingual glossary terms, and CBT practice exams are bundled directly inside the app.</p>',
      '  <p><strong>Zero Personal Data Collected or Shared:</strong> ClipSAT requires zero Android permissions, has no user accounts, no cloud servers, no analytics trackers, no advertising SDKs, and transmits zero data off your device. Study progress, streaks, and mistakes are stored solely in your local on-device storage.</p>',
      '  <div style="display:flex;justify-content:flex-end;margin-top:16px">',
      '    <button type="button" class="btn" onclick="window.closeAboutPrivacyModal&&window.closeAboutPrivacyModal()">Close</button>',
      '  </div>',
      '</div>'
    ].join('');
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
    function renderSheet() {
      if (!sheet) return;
      var ar = _isAr();
      var fsSrc = document.getElementById('fsToggle');
      var hcSrc = document.getElementById('hcToggle');
      var fsTxt = (fsSrc && fsSrc.textContent) || 'A';
      var hcOn = hcSrc ? hcSrc.getAttribute('aria-pressed') === 'true' : (document.body && document.body.classList.contains('hc'));
      sheet.setAttribute('aria-label', ar ? 'أدوات الدراسة' : 'Study Tools');
      sheet.innerHTML = [
        '<div class="cs-mtools-card">',
        '  <div class="cs-mtools-head">',
        '    <strong>' + (ar ? 'أدوات الدراسة' : 'Study Tools') + '<small style="opacity:.65;font-weight:600;margin-inline-start:6px">v4.7.18</small></strong>',
        '    <button type="button" class="cs-mtools-close" aria-label="Close">✕</button>',
        '  </div>',
        '  <div class="cs-mtools-grid">',
        '    <button type="button" data-tool="glossary">📖 <span>' + (ar ? 'القاموس الرياضي' : 'Bilingual Glossary') + '</span></button>',
        '    <button type="button" data-tool="formulas">📐 <span>' + (ar ? 'أوراق القوانين' : 'Formula Sheets') + '</span></button>',
        '    <button type="button" data-tool="mistakes">📋 <span>' + (ar ? 'سجل الأخطاء' : 'Mistake Log') + '</span></button>',
        '    <button type="button" data-tool="textsize">🔠 <span>' + (ar ? 'حجم الخط: ' : 'Text Size: ') + fsTxt + '</span></button>',
        '    <button type="button" data-tool="contrast" aria-pressed="' + (hcOn ? 'true' : 'false') + '">◐ <span>' + (ar ? 'تباين عالٍ' : 'High Contrast') + (hcOn ? ' ✓' : '') + '</span></button>',
        '    <button type="button" data-tool="privacy">🛡️ <span>' + (ar ? 'حول والخصوصية' : 'About & Privacy') + '</span></button>',
        '  </div>',
        '</div>'
      ].join('');
    }
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'cs-mobile-tools-sheet';
      sheet.className = 'cs-mtools-overlay';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet._csRenderSheet = renderSheet;
      renderSheet();
      sheet.addEventListener('click', function (ev) {
        if (ev.target === sheet || ev.target.classList.contains('cs-mtools-close')) {
          sheet.classList.remove('show');
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
          return;
        }
        var btn = ev.target.closest('button[data-tool]');
        if (!btn) return;
        _haptic('light');
        var tool = btn.getAttribute('data-tool');
        if (tool === 'textsize') {
          var fsBtn = document.getElementById('fsToggle');
          if (fsBtn) fsBtn.click();
          renderSheet();
          return;
        }
        if (tool === 'contrast') {
          var hcBtn = document.getElementById('hcToggle');
          if (hcBtn) hcBtn.click();
          renderSheet();
          return;
        }
        sheet.classList.remove('show');
        if (tool === 'glossary' && window.openGlossaryModal) window.openGlossaryModal();
        else if (tool === 'formulas' && window.openFormulaModal) window.openFormulaModal();
        else if (tool === 'mistakes' && window.openMistakes) window.openMistakes();
        else if (tool === 'privacy' && window.openAboutPrivacyModal) window.openAboutPrivacyModal();
      });
      document.body.appendChild(sheet);
    } else if (sheet._csRenderSheet) {
      sheet._csRenderSheet();
    }
    sheet.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  }

  function _esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function _closeMobileSheets() {
    if (window.CSSearch && typeof window.CSSearch.ensureIndex === 'function') {
      window.CSSearch.ensureIndex();
    }
    var ts = document.getElementById('cs-mobile-tools-sheet');
    if (ts) ts.classList.remove('show');
    var trs = document.getElementById('cs-mobile-tracks-sheet');
    if (trs) trs.classList.remove('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  }

  /* ── Tracks Picker Sheet (Mobile Bottom Nav & Tablet Rail) ── */
  function _openTracksPickerSheet() {
    var ar = _isAr();
    if (!window.CSNavTree || typeof window.CSNavTree.getData !== 'function') {
      if (typeof window.__csCloseAndroidHomeSub === 'function') window.__csCloseAndroidHomeSub();
      else window.location.href = ar ? '/ar/' : '/';
      return;
    }
    var sheet = document.getElementById('cs-mobile-tracks-sheet');
    var curTrack = window.CLIPSAT_TRACK || 'home';
    var data = window.CSNavTree.getData() || [];
    var expCats = {};
    for (var ci = 0; ci < data.length; ci++) {
      var c = data[ci];
      var foundActive = false;
      for (var gi = 0; gi < c.groups.length; gi++) {
        for (var ti = 0; ti < c.groups[gi].tracks.length; ti++) {
          if (c.groups[gi].tracks[ti].id === curTrack) { foundActive = true; break; }
        }
        if (foundActive) break;
      }
      if (foundActive || (curTrack === 'home' && ci === 0)) expCats[c.id] = true;
    }
    var filterQuery = '';

    function renderList() {
      var listEl = sheet && sheet.querySelector('#cs-mtracks-list');
      if (!listEl) return;
      var q = filterQuery.trim().toLowerCase();
      var html = '';
      var matchCount = 0;
      for (var i = 0; i < data.length; i++) {
        var cat = data[i];
        var catHit = q && ((cat.en || '').toLowerCase().indexOf(q) !== -1 || (cat.ar || '').toLowerCase().indexOf(q) !== -1);
        var grpHtml = '';
        var catVis = 0;
        for (var j = 0; j < cat.groups.length; j++) {
          var grp = cat.groups[j];
          var grpHit = catHit || (q && ((grp.en || '').toLowerCase().indexOf(q) !== -1 || (grp.ar || '').toLowerCase().indexOf(q) !== -1));
          var itemsHtml = '';
          for (var k = 0; k < grp.tracks.length; k++) {
            var tr = grp.tracks[k];
            var hit = !q || grpHit ||
              (tr.id || '').toLowerCase().indexOf(q) !== -1 ||
              (tr.code || '').toLowerCase().indexOf(q) !== -1 ||
              (tr.en || '').toLowerCase().indexOf(q) !== -1 ||
              (tr.ar || '').toLowerCase().indexOf(q) !== -1;
            if (!hit) continue;
            catVis++;
            matchCount++;
            var cls = 'cs-mtracks-leaf'
              + (tr.rw ? ' is-rw' : '')
              + (tr.id === curTrack ? ' is-current' : '');
            itemsHtml += '<button type="button" class="' + cls + '" data-track="' + _esc(tr.id) + '">'
              + '<span class="cs-mtracks-code">' + _esc(tr.code) + '</span>'
              + '<span class="cs-mtracks-name">' + _esc(ar ? tr.ar : tr.en) + '</span>'
              + '</button>';
          }
          if (!itemsHtml) continue;
          grpHtml += '<div class="cs-mtracks-grp">'
            + '<div class="cs-mtracks-grp-title">' + _esc(ar ? grp.ar : grp.en) + '</div>'
            + '<div class="cs-mtracks-grid' + (grp.paired && !q ? ' is-paired' : '') + '">'
            + itemsHtml
            + '</div>'
            + '</div>';
        }
        if (!catVis) continue;
        var isExp = Boolean(q || expCats[cat.id]);
        html += '<div class="cs-mtracks-cat">'
          + '<button type="button" class="cs-mtracks-cat-btn" data-mcat="' + _esc(cat.id) + '" aria-expanded="' + (isExp ? 'true' : 'false') + '">'
          + '<span>' + _esc(ar ? cat.ar : cat.en) + '</span>'
          + '<span class="cs-mtracks-badge">' + catVis + (isExp ? ' ▾' : ' ▸') + '</span>'
          + '</button>'
          + '<div class="cs-mtracks-cat-body"' + (isExp ? '' : ' hidden') + '>' + grpHtml + '</div>'
          + '</div>';
      }
      if (!matchCount) {
        html = '';
      }
      var topicHtml = '';
      if (q.length >= 2 && window.CSSearch && typeof window.CSSearch.search === 'function') {
        var sr = window.CSSearch.search(filterQuery, 30);
        if (sr && sr.items && sr.items.length) {
          topicHtml = '<div class="cs-mtracks-grp cs-mtracks-search-grp">'
            + '<div class="cs-mtracks-grp-title">' + _esc(ar ? ('الدروس والمواضيع (' + sr.total + ')') : ('Lessons & Topics (' + sr.total + ')')) + '</div>'
            + '<div class="cs-mtracks-grid cs-mtracks-topic-results">'
            + sr.items.map(function (m) {
                var t = (ar && m.titleAr) ? m.titleAr : m.title;
                var sub = m.view === '__glossary__' ? (ar ? 'القاموس' : 'Glossary') : (m.sub || m.board || m.view);
                return '<button type="button" class="cs-mtracks-leaf cs-mtracks-topic" data-sview="' + _esc(m.view) + '" data-sch="' + _esc(m.chapter || '') + '" data-surl="' + _esc(m.url || '') + '">'
                  + '<span class="cs-mtracks-code">' + _esc(m.board || m.view) + '</span>'
                  + '<span class="cs-mtracks-name">' + _esc(t) + '<small style="display:block;opacity:.7;font-weight:500">' + _esc(sub) + '</small></span>'
                  + '</button>';
              }).join('')
            + '</div></div>';
        }
      }
      if (!matchCount && !topicHtml) {
        html = '<p class="cs-mtracks-empty">' + _esc(ar ? 'لا توجد مسارات أو مواضيع مطابقة للبحث.' : 'No matching tracks or topics found.') + '</p>';
      }
      listEl.innerHTML = topicHtml + html;
    }

    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'cs-mobile-tracks-sheet';
      sheet.className = 'cs-mtools-overlay';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.innerHTML = [
        '<div class="cs-mtools-card cs-mtracks-card">',
        '  <div class="cs-mtools-head">',
        '    <strong id="cs-mtracks-heading"></strong>',
        '    <button type="button" class="cs-mtools-close" aria-label="Close">✕</button>',
        '  </div>',
        '  <input id="cs-mtracks-filter" type="search" class="cs-mtracks-filter" autocomplete="off">',
        '  <div id="cs-mtracks-list" class="cs-mtracks-list"></div>',
        '</div>'
      ].join('');

      sheet.addEventListener('click', function (ev) {
        if (ev.target === sheet || ev.target.closest('.cs-mtools-close')) {
          sheet.classList.remove('show');
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
          return;
        }
        var catBtn = ev.target.closest('button[data-mcat]');
        if (catBtn) {
          _haptic('light');
          var cid = catBtn.getAttribute('data-mcat');
          expCats[cid] = !expCats[cid];
          renderList();
          return;
        }
        var srBtn = ev.target.closest('button[data-sview]');
        if (srBtn) {
          var sv = srBtn.getAttribute('data-sview');
          var sc = srBtn.getAttribute('data-sch') || '';
          var su = srBtn.getAttribute('data-surl') || '';
          _haptic('light');
          sheet.classList.remove('show');
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
          if (window.CSSearch && typeof window.CSSearch.go === 'function') {
            window.CSSearch.go(sv, sc, su);
          } else if (su) {
            window.location.href = ar ? ('/ar' + su) : su;
          }
          return;
        }
        var trBtn = ev.target.closest('button[data-track]');
        if (trBtn) {
          var tid = trBtn.getAttribute('data-track');
          if (!tid) return;
          _haptic('light');
          sheet.classList.remove('show');
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
          if (window.showView) window.showView(tid);
          else window.location.href = (ar ? '/ar/' : '/') + tid + '/';
        }
      });

      var fltInput = sheet.querySelector('#cs-mtracks-filter');
      if (fltInput) {
        fltInput.addEventListener('input', function () {
          filterQuery = fltInput.value || '';
          if (filterQuery.trim().length >= 2 && window.CSSearch && typeof window.CSSearch.ensureIndex === 'function' && (!window.SEARCH_CHAPTER_INDEX || !window.SEARCH_CHAPTER_INDEX.length)) {
            window.CSSearch.ensureIndex().then(function () {
              if (sheet.classList.contains('show') && filterQuery.trim().length >= 2) renderList();
            });
          }
          renderList();
        });
      }
      document.body.appendChild(sheet);
    }

    var st = (typeof window !== 'undefined' && window.CLIPSAT_STATS) ? window.CLIPSAT_STATS : {};
    var trackCount = st.tracks != null ? st.tracks : 60;
    var chCount = st.chapters != null ? st.chapters : 547;
    var qCount = st.questions || '91,615';
    var hd = sheet.querySelector('#cs-mtracks-heading');
    if (hd) hd.textContent = ar ? ('جميع المسارات (' + trackCount + ' مسارًا · ' + qCount + ' سؤالًا)') : ('All ' + trackCount + ' Tracks · ' + qCount + ' Qs');
    sheet.setAttribute('aria-label', ar ? 'اختيار المسار' : 'Select Track');
    var flt = sheet.querySelector('#cs-mtracks-filter');
    if (flt) {
      flt.value = '';
      filterQuery = '';
      flt.setAttribute('placeholder', ar ? ('ابحث في ' + trackCount + ' مسارًا و' + chCount + ' فصلًا و' + qCount + ' سؤالًا…') : ('Filter ' + trackCount + ' tracks, ' + chCount + ' chapters & ' + qCount + ' Qs…'));
    }
    if (window.CSSearch && typeof window.CSSearch.ensureIndex === 'function') {
      window.CSSearch.ensureIndex();
    }
    var ts = document.getElementById('cs-mobile-tools-sheet');
    if (ts) ts.classList.remove('show');
    renderList();
    sheet.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    if (_profile.formFactor === 'tv' && window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function') {
      setTimeout(function () { window.CSTvNav.focusFirstInScope(); }, 40);
    }
  }

  /* ── Mount Mobile 4-Tab Bottom Navigation Bar (Home · Tracks · Tools · Progress) ── */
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
      '<button type="button" class="cs-bnav-btn" data-tab="tools"><span class="cs-bnav-ico">🧰</span><span>' + (ar ? 'الأدوات' : 'Tools') + '</span></button>',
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
        _closeMobileSheets();
        if (trk === 'home' && typeof window.__csCloseAndroidHomeSub === 'function') {
          window.__csCloseAndroidHomeSub();
          return;
        }
        if (window.showView) window.showView('home');
        else window.location.href = ar ? '/ar/' : '/';
      } else if (tab === 'tracks') {
        if (window.STANDALONE_ANDROID && _profile.formFactor === 'mobile') {
          _openTracksPickerSheet();
          return;
        }
        var ntb = document.getElementById('navTreeBtn');
        var nl = document.getElementById('navlinks');
        if (ntb && ntb.offsetParent !== null) {
          ntb.click();
        } else if (nl) {
          var isOpen = nl.classList.toggle('open');
          var mb = document.getElementById('menuBtn');
          if (mb) mb.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          if (isOpen) {
            var mbtn = document.getElementById('navTreeMobileBtn');
            var mpanel = document.getElementById('navTreeMobilePanel');
            if (mbtn && mpanel && mpanel.hidden) mbtn.click();
            var mobWrap = document.getElementById('navTreeMobile');
            if (mobWrap && mobWrap.scrollIntoView) {
              try { mobWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_s) {}
            }
            if (!nl._csCloseWired) {
              nl._csCloseWired = true;
              nl.addEventListener('click', function (cev) {
                if (cev.target && cev.target.closest && cev.target.closest('a[href]')) {
                  nl.classList.remove('open');
                }
              });
              document.addEventListener('click', function (dev) {
                if (!nl.classList.contains('open')) return;
                if (nl.contains(dev.target)) return;
                if (dev.target && dev.target.closest && dev.target.closest('#cs-mobile-bottom-nav [data-tab="tracks"], #menuBtn')) return;
                nl.classList.remove('open');
              });
            }
          }
        } else {
          window.location.href = ar ? '/ar/#catalog' : '/#catalog';
        }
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
      '<button type="button" class="cs-rail-item" data-rail="quiz" title="' + (ar ? 'اختبار الفصل' : 'Chapter Quiz') + '"><span>📝</span><small>' + (ar ? 'اختبار' : 'Quiz') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="formulas" title="' + (ar ? 'القوانين' : 'Formulas') + '"><span>📐</span><small>' + (ar ? 'القوانين' : 'Formulas') + '</small></button>',
      '<button type="button" class="cs-rail-item" data-rail="glossary" title="' + (ar ? 'القاموس' : 'Glossary') + '"><span>📖</span><small>' + (ar ? 'القاموس' : 'Glossary') + '</small></button>',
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
      if (act === 'home') {
        _closeMobileSheets();
        if (trk === 'home' && typeof window.__csCloseAndroidHomeSub === 'function') {
          window.__csCloseAndroidHomeSub();
        } else if (window.showView) {
          window.showView('home');
        }
      }
      else if (act === 'tracks') {
        if (window.STANDALONE_ANDROID) _openTracksPickerSheet();
        else { var ntb = document.getElementById('navTreeBtn'); if (ntb) ntb.click(); }
      }
      else if (act === 'quiz' && window.openChapterQuizModal) window.openChapterQuizModal(btn);
      else if (act === 'formulas' && window.openFormulaModal) window.openFormulaModal();
      else if (act === 'glossary' && window.openGlossaryModal) window.openGlossaryModal();
      else if (act === 'calc' && window.toggleFloatingCalc) window.toggleFloatingCalc();
      else if (act === 'progress' && window.openProgress) window.openProgress();
      else if (act === 'mistakes' && window.openMistakes) window.openMistakes();
      else if (act === 'privacy' && window.openAboutPrivacyModal) window.openAboutPrivacyModal();
    });
    document.body.appendChild(rail);
  }

  /* ── Mount TV Top-Bar Study Tools (100% Remote + Optional Mouse/Keyboard, Zero Touch Needed) ── */
  function _mountTvTopBarTools() {
    if (_profile.formFactor !== 'tv' || !document.body) return;
    if (document.getElementById('cs-tv-top-tools')) return;
    var navWrap = document.querySelector('header.site .nav');
    if (!navWrap) return;
    var ar = _isAr();
    var trk = window.CLIPSAT_TRACK || 'home';
    var bar = document.createElement('div');
    bar.id = 'cs-tv-top-tools';
    bar.className = 'cs-tv-top-tools no-print';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', ar ? 'أدوات التلفاز' : 'TV study toolbar');
    bar.innerHTML = [
      '<button type="button" class="cs-tv-tool-pill' + (trk === 'home' ? ' is-active' : '') + '" data-tv-act="home">🏠 <span>' + (ar ? 'الرئيسية' : 'Home') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill' + (trk !== 'home' ? ' is-active' : '') + '" data-tv-act="tracks">📚 <span>' + (ar ? 'المسارات' : 'Tracks') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="quiz">📝 <span>' + (ar ? 'اختبار' : 'Quiz') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="formulas">📐 <span>' + (ar ? 'القوانين' : 'Formulas') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="glossary">📖 <span>' + (ar ? 'القاموس' : 'Glossary') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="calc">🧮 <span>' + (ar ? 'الحاسبة' : 'Calc') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="progress">📊 <span>' + (ar ? 'التقدم' : 'Progress') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="mistakes">📋 <span>' + (ar ? 'الأخطاء' : 'Mistakes') + '</span></button>',
      '<button type="button" class="cs-tv-tool-pill" data-tv-act="privacy">🛡️ <span>' + (ar ? 'الخصوصية' : 'Privacy') + '</span></button>'
    ].join('');

    bar.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-tv-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-tv-act');
      if (act === 'home') {
        _closeMobileSheets();
        if (trk === 'home' && typeof window.__csCloseAndroidHomeSub === 'function') {
          window.__csCloseAndroidHomeSub();
        } else if (window.showView) {
          window.showView('home');
        } else {
          window.location.href = ar ? '/ar/' : '/';
        }
      } else if (act === 'tracks') {
        _openTracksPickerSheet();
      } else if (act === 'quiz' && window.openChapterQuizModal) {
        window.openChapterQuizModal(btn);
      } else if (act === 'formulas' && window.openFormulaModal) {
        window.openFormulaModal();
      } else if (act === 'glossary' && window.openGlossaryModal) {
        window.openGlossaryModal();
      } else if (act === 'calc' && window.toggleFloatingCalc) {
        window.toggleFloatingCalc();
      } else if (act === 'progress' && window.openProgress) {
        window.openProgress();
      } else if (act === 'mistakes' && window.openMistakes) {
        window.openMistakes();
      } else if (act === 'privacy' && window.openAboutPrivacyModal) {
        window.openAboutPrivacyModal();
      }
      if (window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function' && act !== 'home' && act !== 'tracks') {
        setTimeout(function () { window.CSTvNav.focusFirstInScope(); }, 80);
      }
    });

    /* Secondary rail BELOW the primary bar so Brand + #dmToggle + #i18n-toggle-btn never overflow the overscan-safe zone */
    var headerEl = navWrap.closest ? navWrap.closest('header.site') : null;
    if (headerEl && headerEl.parentNode) headerEl.parentNode.insertBefore(bar, headerEl.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  function _initDeviceUx() {
    if (!window.STANDALONE_ANDROID) return;
    if (_profile.formFactor === 'tv' && document.body) {
      if (!localStorage.getItem('clipsat_dark_tv_override')) {
        document.body.classList.add('dark');
        document.documentElement.setAttribute('data-theme', 'dark');
      }
      var brand = document.querySelector('header.site .brand');
      if (brand && !brand.hasAttribute('tabindex')) {
        brand.setAttribute('tabindex', '0');
        brand.setAttribute('role', 'button');
      }
    }
    _mountMobileBottomNav();
    _mountTabletRail();
    _mountTvTopBarTools();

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
