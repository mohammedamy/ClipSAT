/* ClipSAT — Cross-Platform Responsive Shell, Progressive Disclosure & Stacked Tables */
(function () {
  'use strict';

  var _enhanceTimer = 0;
  var _observing = false;

  function _isAr() {
    if (window.i18n && typeof window.i18n.getLocale === 'function') {
      return window.i18n.getLocale() === 'ar';
    }
    var docEl = document.documentElement;
    var body = document.body;
    return window.CLIPSAT_LOCALE === 'ar' ||
      Boolean(docEl && (docEl.lang === 'ar' || docEl.dir === 'rtl')) ||
      Boolean(body && body.classList && body.classList.contains('rtl'));
  }

  function _visibleText(node) {
    if (!node) return '';
    var ar = _isAr();
    var pref = node.querySelector && node.querySelector(ar ? '.i18n-ar' : '.i18n-en');
    if (pref && !pref.hasAttribute('hidden')) {
      return (pref.textContent || '').replace(/\s+/g, ' ').trim();
    }
    var clone = node.cloneNode(true);
    var hiddenEls = clone.querySelectorAll ? clone.querySelectorAll('[hidden]') : [];
    for (var i = 0; i < hiddenEls.length; i++) {
      if (hiddenEls[i].parentNode) hiddenEls[i].parentNode.removeChild(hiddenEls[i]);
    }
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function _hasComplexSpans(tbl) {
    var cells = tbl.querySelectorAll('th, td');
    for (var i = 0; i < cells.length; i++) {
      var cs = parseInt(cells[i].getAttribute('colspan') || '1', 10);
      var rs = parseInt(cells[i].getAttribute('rowspan') || '1', 10);
      if (cs > 1 || rs > 1) return true;
    }
    return false;
  }

  function _ensureTableRoles(tbl) {
    if (!tbl.hasAttribute('role')) tbl.setAttribute('role', 'table');
    var groups = tbl.querySelectorAll('thead, tbody, tfoot');
    for (var g = 0; g < groups.length; g++) {
      if (!groups[g].hasAttribute('role')) groups[g].setAttribute('role', 'rowgroup');
    }
    var rows = tbl.querySelectorAll('tr');
    for (var r = 0; r < rows.length; r++) {
      if (!rows[r].hasAttribute('role')) rows[r].setAttribute('role', 'row');
    }
    var ths = tbl.querySelectorAll('th');
    for (var h = 0; h < ths.length; h++) {
      if (!ths[h].hasAttribute('role')) ths[h].setAttribute('role', 'columnheader');
    }
    var tds = tbl.querySelectorAll('td');
    for (var d = 0; d < tds.length; d++) {
      if (!tds[d].hasAttribute('role')) tds[d].setAttribute('role', 'cell');
    }
  }

  var NO_STACK_TABLE_ANCESTOR = '#mock-exam-overlay, .mock-q, .mock-q-figure, .mq-fig, .cs-cbt-tbl-wrap, .testgen, .tg-out, .ch-quiz-wrap, .cq-out, .cq-item, .cq-figure, .cq-qt, #pq-overlay, .full-exam-paper, .fep-item, .fep-figure, .fep-qbody, #cs-diag-overlay, .cs-diag-card, .cs-diag-figure, .cs-offline-ws-overlay, .cs-ows-item, .problem, .practice-set, .mfig, .ex-data-panel, .ix-box';

  function _isStandaloneApp() {
    return Boolean(window.STANDALONE_ANDROID || (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('standalone-android')));
  }

  function _shouldKeep2DTable(tbl) {
    if (!tbl) return false;
    if (tbl.classList.contains('exam-table-horiz') || tbl.classList.contains('mfig-table') || tbl.classList.contains('cs-cbt-tbl') || tbl.classList.contains('ex-data-table')) {
      return true;
    }
    if (tbl.closest && tbl.closest(NO_STACK_TABLE_ANCESTOR)) return true;
    return false;
  }

  function _ensureScrollWrapA11y(wrap) {
    if (!wrap || !wrap.setAttribute) return;
    if (_isStandaloneApp() || (wrap.closest && wrap.closest('#mock-exam-overlay'))) {
      if (wrap.getAttribute('role') === 'region') wrap.removeAttribute('role');
      if (wrap.hasAttribute('tabindex')) wrap.removeAttribute('tabindex');
      return;
    }
    if (wrap.scrollWidth > wrap.clientWidth + 2) {
      if (!wrap.hasAttribute('tabindex')) wrap.setAttribute('tabindex', '0');
      if (!wrap.hasAttribute('role')) wrap.setAttribute('role', 'region');
      if (!wrap.hasAttribute('aria-label')) {
        wrap.setAttribute('aria-label', _isAr() ? 'جدول قابل للتمرير' : 'Scrollable table');
      }
    } else if (wrap.getAttribute('role') === 'region') {
      wrap.removeAttribute('tabindex');
    }
  }

  function _wrapOverflowSafeTable(tbl) {
    var p = tbl.parentElement;
    if (!p || !p.classList) return;
    if (p.classList.contains('exam-table-wrap') ||
        p.classList.contains('table-wrap') ||
        p.classList.contains('ex-data-panel') ||
        p.classList.contains('cs-cbt-tbl-wrap')) {
      _ensureScrollWrapA11y(p);
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'exam-table-wrap';
    p.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
    _ensureScrollWrapA11y(wrap);
  }

  /* ── Fit 2D Mathematical & CBT Tables to 100% Width With Zero Horizontal Scroll ── */
  function _fitTablesZeroOverflow(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var isApp = _isStandaloneApp();
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl || tbl.classList.contains('cs-stack-table')) continue;
      if (tbl.closest && tbl.closest('[hidden], #cbt-palette-modal, .calc-presets-list')) continue;
      var inCbt = Boolean(tbl.closest && tbl.closest('#mock-exam-overlay'));
      var inQuizSurface = inCbt || _shouldKeep2DTable(tbl);
      if (!isApp && !inQuizSurface) continue;

      tbl.style.zoom = '';
      tbl.style.fontSize = '';
      tbl.classList.remove('cs-tbl-compact', 'cs-tbl-tight');

      var host = tbl.parentElement;
      if (host && (isApp || inCbt)) {
        host.style.overflowX = 'hidden';
        host.style.maxWidth = '100%';
      }
      var availW = (host ? host.clientWidth : 0) - 2;
      if (availW <= 40) continue;

      var needW = Math.max(tbl.scrollWidth || 0, tbl.offsetWidth || 0);
      if (needW > availW + 1) {
        tbl.classList.add('cs-tbl-compact');
        needW = Math.max(tbl.scrollWidth || 0, tbl.offsetWidth || 0);
      }
      if (needW > availW + 1) {
        tbl.classList.add('cs-tbl-tight');
        needW = Math.max(tbl.scrollWidth || 0, tbl.offsetWidth || 0);
      }
      if (needW > availW + 1) {
        var z = Math.max(0.42, ((availW - 2) / needW) * 0.98);
        tbl.style.zoom = z.toFixed(3);
      }
    }
  }

  function _enhanceTables(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var tables = scope.querySelectorAll('table');
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl || (tbl.closest && tbl.closest('#cbt-palette-modal, .calc-presets-list'))) continue;
      if (_shouldKeep2DTable(tbl) || _hasComplexSpans(tbl)) {
        if (tbl.classList.contains('cs-stack-table')) {
          tbl.classList.remove('cs-stack-table');
        }
        _wrapOverflowSafeTable(tbl);
        continue;
      }
      var theadRows = tbl.querySelectorAll('thead tr');
      var hdrRow = theadRows.length ? theadRows[theadRows.length - 1] : null;
      if (!hdrRow) {
        var firstTr = tbl.querySelector('tr');
        if (firstTr && firstTr.querySelector('th')) hdrRow = firstTr;
      }
      if (!hdrRow) {
        _wrapOverflowSafeTable(tbl);
        continue;
      }
      var hdrCells = hdrRow.children;
      var headers = [];
      for (var c = 0; c < hdrCells.length; c++) {
        headers.push(_visibleText(hdrCells[c]));
      }
      var stackTwoCol = headers.length === 2 && (window.innerWidth || 1024) <= 480 &&
        tbl.scrollWidth > (((tbl.parentElement && tbl.parentElement.clientWidth) || 320) + 2);
      if (headers.length < 3 && !stackTwoCol) {
        _wrapOverflowSafeTable(tbl);
        continue;
      }
      if (!tbl.classList.contains('cs-stack-table')) {
        tbl.classList.add('cs-stack-table');
      }
      _ensureTableRoles(tbl);
      if (tbl.parentElement && tbl.parentElement.classList && tbl.parentElement.classList.contains('exam-table-wrap')) {
        _ensureScrollWrapA11y(tbl.parentElement);
      }
      var bodyRows = tbl.querySelectorAll('tbody tr');
      for (var r = 0; r < bodyRows.length; r++) {
        if (bodyRows[r] === hdrRow) continue;
        var cells = bodyRows[r].children;
        for (var k = 0; k < cells.length; k++) {
          var cell = cells[k];
          if (cell.tagName !== 'TD' && cell.tagName !== 'TH') continue;
          var lbl = headers[k] || '';
          if (cell.getAttribute('data-label') !== lbl) {
            cell.setAttribute('data-label', lbl);
          }
        }
      }
    }
    _fitTablesZeroOverflow(scope);
  }

  /* ── Smooth Horizontal Scroll Wrappers for Wide Display Equations (Zero Micro-Shrinking) ── */
  function _fitWideMath(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var isApp = _isStandaloneApp();
    var displays = scope.querySelectorAll('.katex-display');
    for (var i = 0; i < displays.length; i++) {
      var el = displays[i];
      if (!el || (el.closest && el.closest('[hidden]'))) continue;
      el.style.maxWidth = '100%';
      el.style.overflowX = isApp ? 'hidden' : 'auto';
      el.style.overflowY = 'hidden';
      el.style.webkitOverflowScrolling = isApp ? '' : 'touch';
      el.style.fontSize = '';
      var inner = el.querySelector('.katex');
      if (!inner) continue;
      inner.style.fontSize = '';
      inner.style.zoom = '';
      inner.style.transform = '';
      inner.style.display = '';
      var avail = el.clientWidth - 2;
      if (avail <= 40) continue;
      var dkh = inner.querySelector('.katex-html') || inner;
      var need = Math.max(inner.scrollWidth || 0, el.scrollWidth || 0, Math.ceil(dkh.getBoundingClientRect().width));
      if (need > avail + (isApp ? 1 : 4)) {
        var baseFs = parseFloat(window.getComputedStyle(inner).fontSize) || 17;
        if (isApp) {
          var appFs = Math.max(9.5, baseFs * Math.max(0.55, ((avail - 2) / need) * 0.96));
          inner.style.fontSize = appFs.toFixed(2) + 'px';
          var rem = Math.max(inner.scrollWidth || 0, el.scrollWidth || 0, Math.ceil(dkh.getBoundingClientRect().width));
          if (rem > avail + 1) {
            inner.style.display = 'inline-block';
            inner.style.zoom = Math.max(0.50, ((avail - 2) / rem) * 0.96).toFixed(3);
          }
        } else {
          var gentle = Math.max(14, baseFs * Math.max(0.88, (avail / need) * 0.98));
          inner.style.fontSize = gentle.toFixed(2) + 'px';
          if (!el.hasAttribute('tabindex') && inner.scrollWidth > avail + 4) {
            el.setAttribute('tabindex', '0');
            el.setAttribute('aria-label', _isAr() ? 'معادلة رياضية قابلة للتمرير' : 'Scrollable equation');
          }
        }
      }
    }

    var boxSel = '.lesson-figure-caption, .cs-hint-body, td, th, label.chk, .mock-choice-text, .mq-text, .mock-qc-box, .callout, .solution, .problem-q, .pq, .qt, .ix-box, .cs-chapter-frq-stem, .cs-chapter-frq-part-prompt, .cs-chapter-frq-sol-body, .cs-chapter-frq-scheme, .we-card, .card';
    var inlineSel = '.lesson-figure-caption .katex, .cs-hint-body .katex, td .katex, th .katex, label.chk .katex, .mock-choice-text .katex, .mq-text .katex, .mock-qc-box .katex, .callout .katex, .solution .katex, .problem-q .katex, .pq .katex, .qt .katex, .ix-box .katex, .cs-chapter-frq-stem .katex, .cs-chapter-frq-part-prompt .katex, .cs-chapter-frq-sol-body .katex, .cs-chapter-frq-scheme .katex, .we-card .katex, .card .katex';
    var inlines = scope.querySelectorAll(inlineSel);
    for (var j = 0; j < inlines.length; j++) {
      var k = inlines[j];
      if (!k || (k.closest && (k.closest('.katex-display') || k.closest('[hidden]')))) continue;
      var kh = k.querySelector('.katex-html') || k;
      k.style.fontSize = '';
      k.style.zoom = '';
      kh.style.zoom = '';
      kh.style.display = '';
      var box = k.closest(boxSel);
      if (!box) continue;
      var bcs = window.getComputedStyle(box);
      var padX = (parseFloat(bcs.paddingLeft) || 0) + (parseFloat(bcs.paddingRight) || 0);
      var boxAvail = (box.clientWidth - padX) - 4;
      if (boxAvail <= 40) continue;
      var kw = Math.max(k.getBoundingClientRect().width, kh.getBoundingClientRect().width);
      if (kw > boxAvail + 1) {
        var kBase = parseFloat(window.getComputedStyle(k).fontSize) || 16;
        var minRatio = isApp ? 0.56 : 0.75;
        var minPx = isApp ? 9.5 : 12.5;
        var r2 = Math.max(minRatio, (boxAvail / kw) * 0.96);
        k.style.fontSize = Math.max(minPx, kBase * r2).toFixed(2) + 'px';
        k.style.maxWidth = '100%';
        k.style.overflowX = isApp ? 'hidden' : 'auto';
        k.style.verticalAlign = 'middle';
        if (isApp) {
          var kwAfter = Math.max(k.getBoundingClientRect().width, kh.getBoundingClientRect().width);
          if (kwAfter > boxAvail + 0.5) {
            kh.style.display = 'inline-block';
            kh.style.zoom = Math.max(0.50, (boxAvail / kwAfter) * 0.96).toFixed(3);
          }
        }
      }
    }
  }

  var _mathTimer = 0;
  function _scheduleFitWideMath(root) {
    if (_mathTimer) return;
    _mathTimer = setTimeout(function () {
      _mathTimer = 0;
      _fitWideMath(root || document);
    }, 60);
  }

  function _scheduleTableEnhance() {
    if (_enhanceTimer) return;
    _enhanceTimer = setTimeout(function () {
      _enhanceTimer = 0;
      _enhanceTables(document);
      _fitWideMath(document);
      _syncStudyBannersState();
    }, 60);
  }

  /* ── Collapsible Study Banners (Countdown / Daily Goal / Weak Recs) on Mobile ── */
  function _syncStudyBannersState() {
    var fold = document.getElementById('cs-study-banners-fold');
    var body = document.getElementById('cs-study-banners-body');
    if (!fold || !body) return;
    var hasVisible = false;
    var kids = body.children;
    for (var i = 0; i < kids.length; i++) {
      if ((kids[i].textContent || '').replace(/\s+/g, '').length > 0 && kids[i].style.display !== 'none') {
        hasVisible = true;
        break;
      }
    }
    fold.setAttribute('data-has-content', hasVisible ? '1' : '0');
  }

  function _mountStudyBannersFold() {
    if (document.getElementById('cs-study-banners-fold')) {
      _syncStudyBannersState();
      return;
    }
    var cdown = document.getElementById('exam-countdown-bar');
    var dgoal = document.getElementById('daily-goal-bar');
    var weak = document.getElementById('weak-recs');
    if (!cdown || !cdown.parentNode) return;

    var fold = document.createElement('div');
    fold.id = 'cs-study-banners-fold';
    fold.className = 'cs-study-banners-fold';
    fold.setAttribute('data-open', '0');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cs-study-banners-btn';
    btn.className = 'cs-study-banners-btn no-print';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'cs-study-banners-body');

    function syncLabel() {
      var open = fold.getAttribute('data-open') === '1';
      var ar = _isAr();
      btn.textContent = (ar ? 'أهداف الدراسة والعد التنازلي' : 'Study Goals & Countdown') + (open ? ' ▴' : ' ▾');
    }
    syncLabel();

    var body = document.createElement('div');
    body.id = 'cs-study-banners-body';
    body.className = 'cs-study-banners-body';

    cdown.parentNode.insertBefore(fold, cdown);
    fold.appendChild(btn);
    fold.appendChild(body);
    body.appendChild(cdown);
    if (dgoal) body.appendChild(dgoal);
    if (weak) body.appendChild(weak);

    btn.addEventListener('click', function () {
      var nextOpen = fold.getAttribute('data-open') !== '1';
      fold.setAttribute('data-open', nextOpen ? '1' : '0');
      btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      syncLabel();
    });
    document.addEventListener('clipsat:locale-changed', syncLabel);
    _syncStudyBannersState();
  }

  /* ── Collapsible Long Chapter Tags / Scope Notices on < 768px ── */
  function _mountFoldableMeta() {
    var nodes = document.querySelectorAll('.cs-scope-notice');
    for (var i = 0; i < nodes.length; i++) {
      var box = nodes[i];
      if (box._csFoldWired) continue;
      var p = box.querySelector('p');
      if (!p || ((p.textContent || '').trim().length < 140)) continue;
      box._csFoldWired = true;
      box.classList.add('cs-mob-foldable');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cs-fold-toggle no-print';
      btn.setAttribute('aria-expanded', 'false');
      (function (targetBox, toggleBtn) {
        function syncTxt() {
          var ar = _isAr();
          var open = targetBox.classList.contains('cs-fold-open');
          toggleBtn.textContent = open
            ? (ar ? 'عرض أقل ▴' : 'Show less ▴')
            : (ar ? 'عرض تفاصيل النطاق ▾' : 'Read full scope ▾');
        }
        syncTxt();
        toggleBtn.addEventListener('click', function () {
          var open = targetBox.classList.toggle('cs-fold-open');
          toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
          syncTxt();
        });
        document.addEventListener('clipsat:locale-changed', syncTxt);
      })(box, btn);
      box.appendChild(btn);
    }
  }

  /* ── Tablet Collapsible Side Navigation Rail (768px - 1024px) ── */
  function _wireTabletRailCollapse() {
    var btn = document.getElementById('rail-toggle-btn');
    if (!btn || btn._csTabWired) return;
    btn._csTabWired = true;
    btn.addEventListener('click', function (e) {
      var vw = window.innerWidth || 0;
      var isDevMob = document.documentElement && document.documentElement.classList.contains('device-mobile');
      if (vw >= 768 && vw <= 1024 && !isDevMob) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var collapsed = document.body.classList.toggle('cs-tablet-rail-collapsed');
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        if (window.CSExplorerKit && typeof window.CSExplorerKit.redrawAll === 'function') {
          setTimeout(window.CSExplorerKit.redrawAll, 60);
        }
      }
    }, true);
    function syncAria() {
      var vw = window.innerWidth || 0;
      var isDevMob = document.documentElement && document.documentElement.classList.contains('device-mobile');
      if (vw >= 768 && vw <= 1024 && !isDevMob) {
        btn.setAttribute('aria-expanded', document.body.classList.contains('cs-tablet-rail-collapsed') ? 'false' : 'true');
      }
    }
    syncAria();
    window.addEventListener('resize', syncAria);
  }

  /* ── Mobile Drawer Accessibility Controls (Text Size + Contrast inside #navlinks) ── */
  function _mountDrawerDisplayControls() {
    var nl = document.getElementById('navlinks');
    if (!nl || document.getElementById('cs-mob-a11y-row')) return;
    var row = document.createElement('div');
    row.id = 'cs-mob-a11y-row';
    row.className = 'cs-mob-a11y-row';

    var fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'cs-mob-a11y-btn';

    var hcBtn = document.createElement('button');
    hcBtn.type = 'button';
    hcBtn.className = 'cs-mob-a11y-btn';

    function syncStates() {
      var ar = _isAr();
      var fsSrc = document.getElementById('fsToggle');
      var hcSrc = document.getElementById('hcToggle');
      var fsLbl = (fsSrc && fsSrc.textContent) || 'A';
      var hcOn = hcSrc ? hcSrc.getAttribute('aria-pressed') === 'true' : document.body.classList.contains('hc');
      fsBtn.textContent = (ar ? 'حجم الخط: ' : 'Text: ') + fsLbl;
      fsBtn.setAttribute('aria-label', ar ? 'تكبير أو تصغير الخط' : 'Adjust text size');
      hcBtn.textContent = (ar ? 'تباين عالٍ' : 'High Contrast') + (hcOn ? ' ✓' : '');
      hcBtn.setAttribute('aria-pressed', hcOn ? 'true' : 'false');
    }

    fsBtn.addEventListener('click', function () {
      var fsSrc = document.getElementById('fsToggle');
      if (fsSrc) fsSrc.click();
      syncStates();
    });
    hcBtn.addEventListener('click', function () {
      var hcSrc = document.getElementById('hcToggle');
      if (hcSrc) hcSrc.click();
      syncStates();
    });

    row.appendChild(fsBtn);
    row.appendChild(hcBtn);
    nl.appendChild(row);
    syncStates();
    document.addEventListener('clipsat:locale-changed', syncStates);
  }

  /* ── Native Web Mobile 5-Tab Bottom Navigation & Tools Sheet ── */
  function _openWebToolsSheet() {
    if (window.STANDALONE_ANDROID) return;
    var sheet = document.getElementById('cs-mobile-tools-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'cs-mobile-tools-sheet';
      sheet.className = 'cs-mtools-overlay no-print';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.hidden = true;
      sheet.inert = true;

      function renderSheet() {
        var ar = _isAr();
        var calcHref = ar ? '/ar/calculator/' : '/calculator/';
        var fsSrc = document.getElementById('fsToggle');
        var hcSrc = document.getElementById('hcToggle');
        var fsTxt = (fsSrc && fsSrc.textContent) || 'A';
        var hcOn = hcSrc ? hcSrc.getAttribute('aria-pressed') === 'true' : document.body.classList.contains('hc');
        var hasAuth = Boolean(document.querySelector('.mobile-signin-btn'));

        function ico(id) {
          return '<svg class="cs-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
        }
        sheet.setAttribute('aria-label', ar ? 'أدوات الدراسة والعرض' : 'Study & Display Tools');
        sheet.innerHTML = ''
          + '<div class="cs-mtools-card">'
          +   '<div class="cs-mtools-head">'
          +     '<strong>' + (ar ? 'أدوات الدراسة والعرض' : 'Study & Display Tools') + '</strong>'
          +     '<button type="button" class="cs-mtools-close" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">✕</button>'
          +   '</div>'
          +   '<div class="cs-mtools-grid">'
          +     '<button type="button" data-tool="calc">' + ico('calc') + ' <span>' + (ar ? 'حاسبة سريعة' : 'Quick Calculator') + '</span></button>'
          +     '<a class="cs-mtools-link" href="' + calcHref + '">' + ico('sliders') + ' <span>' + (ar ? 'الحاسبة البيانية' : 'Graphing Suite') + '</span></a>'
          +     '<button type="button" data-tool="flashcards">' + ico('cards') + ' <span>' + (ar ? 'البطاقات التعليمية' : 'Flashcards') + '</span></button>'
          +     '<button type="button" data-tool="formulas">' + ico('sigma') + ' <span>' + (ar ? 'أوراق القوانين' : 'Formula Sheets') + '</span></button>'
          +     '<button type="button" data-tool="glossary">' + ico('book') + ' <span>' + (ar ? 'القاموس الرياضي' : 'Math Glossary') + '</span></button>'
          +     '<button type="button" data-tool="whiteboard">' + ico('edit') + ' <span>' + (ar ? 'السبورة التفاعلية' : 'Whiteboard') + '</span></button>'
          +     '<button type="button" data-tool="mistakes">' + ico('check-square') + ' <span>' + (ar ? 'سجل الأخطاء' : 'Mistake Log') + '</span></button>'
          +     '<button type="button" data-tool="progress">' + ico('bar-chart') + ' <span>' + (ar ? 'تقرير التقدم' : 'Progress') + '</span></button>'
          +     '<button type="button" data-tool="textsize">' + ico('tool') + ' <span>' + (ar ? 'حجم الخط: ' : 'Text Size: ') + _esc(fsTxt) + '</span></button>'
          +     '<button type="button" data-tool="contrast">' + ico('contrast') + ' <span>' + (ar ? 'تباين عالٍ' : 'High Contrast') + (hcOn ? ' ✓' : '') + '</span></button>'
          +     (hasAuth ? '<button type="button" data-tool="auth">' + ico('user') + ' <span>' + (ar ? 'المزامنة والحساب' : 'Sync & Account') + '</span></button>' : '')
          +   '</div>'
          + '</div>';
      }

      sheet._csRenderSheet = renderSheet;
      renderSheet();

      function closeSheet() {
        sheet.classList.remove('show');
        sheet.hidden = true;
        sheet.inert = true;
      }
      sheet._csCloseSheet = closeSheet;

      sheet.addEventListener('click', function (ev) {
        if (ev.target === sheet || (ev.target.closest && ev.target.closest('.cs-mtools-close'))) {
          closeSheet();
          return;
        }
        var btn = ev.target.closest ? ev.target.closest('button[data-tool]') : null;
        if (!btn) return;
        var tool = btn.getAttribute('data-tool');
        if (tool === 'textsize') {
          var fs = document.getElementById('fsToggle');
          if (fs) fs.click();
          renderSheet();
          return;
        }
        if (tool === 'contrast') {
          var hc = document.getElementById('hcToggle');
          if (hc) hc.click();
          renderSheet();
          return;
        }
        closeSheet();
        if (tool === 'calc' && window.toggleFloatingCalc) window.toggleFloatingCalc();
        else if (tool === 'flashcards' && window.CSGamify && typeof window.CSGamify.toggleFlashcards === 'function') window.CSGamify.toggleFlashcards();
        else if (tool === 'formulas' && window.openFormulaModal) window.openFormulaModal();
        else if (tool === 'glossary' && window.openGlossaryModal) window.openGlossaryModal();
        else if (tool === 'whiteboard') {
          if (window._ensureWhiteboard) window._ensureWhiteboard().then(function () { window.CSGamify && window.CSGamify.toggleWhiteboard(); });
          else if (window.toggleWhiteboard) window.toggleWhiteboard();
        } else if (tool === 'mistakes' && window.openMistakes) window.openMistakes();
        else if (tool === 'progress' && window.openProgress) window.openProgress();
        else if (tool === 'auth' && window.openCloudAuthModal) window.openCloudAuthModal();
      });

      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && sheet.classList.contains('show')) closeSheet();
      });
      document.addEventListener('clipsat:locale-changed', renderSheet);
      document.body.appendChild(sheet);
    } else if (sheet._csRenderSheet) {
      sheet._csRenderSheet();
    }

    sheet.hidden = false;
    sheet.inert = false;
    sheet.classList.add('show');
    var clsBtn = sheet.querySelector('.cs-mtools-close');
    if (clsBtn && clsBtn.focus) clsBtn.focus();
  }

  function _esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function _openMobileTracksTree() {
    var ntb = document.getElementById('navTreeBtn');
    if (ntb && ntb.offsetParent !== null) {
      ntb.click();
      return;
    }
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

  function _mountWebMobileBottomNav() {
    if (window.STANDALONE_ANDROID) return;
    var trkNow = window.CLIPSAT_TRACK || 'home';
    if (trkNow === 'privacy' || trkNow === 'terms' || trkNow === 'cookies') return;
    if (!document.body || document.getElementById('cs-mobile-bottom-nav')) return;

    var bar = document.createElement('nav');
    bar.id = 'cs-mobile-bottom-nav';
    bar.className = 'cs-mobile-bnav cs-web-bnav cs-mobile-tabbar no-print';

    function bIco(id) {
      return '<svg class="cs-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
    }

    function renderBar() {
      var ar = _isAr();
      var trk = window.CLIPSAT_TRACK || 'home';
      bar.setAttribute('aria-label', ar ? 'التنقل السريع' : 'Quick navigation');
      bar.innerHTML = ''
        + '<button type="button" class="cs-bnav-btn' + (trk === 'home' ? ' is-active' : '') + '" data-tab="home"><span class="cs-bnav-ico">' + bIco('home') + '</span><span>' + (ar ? 'الرئيسية' : 'Home') + '</span></button>'
        + '<button type="button" class="cs-bnav-btn' + (trk !== 'home' ? ' is-active' : '') + '" data-tab="tracks"><span class="cs-bnav-ico">' + bIco('compass') + '</span><span>' + (ar ? 'المسارات' : 'Tracks') + '</span></button>'
        + '<button type="button" class="cs-bnav-btn" data-tab="practice"><span class="cs-bnav-ico">' + bIco('check-square') + '</span><span>' + (ar ? 'التدريب' : 'Practice') + '</span></button>'
        + '<button type="button" class="cs-bnav-btn" data-tab="tools"><span class="cs-bnav-ico">' + bIco('sliders') + '</span><span>' + (ar ? 'الأدوات' : 'Tools') + '</span></button>'
        + '<button type="button" class="cs-bnav-btn" data-tab="tutor"><span class="cs-bnav-ico">' + bIco('message') + '</span><span>' + (ar ? 'المساعد' : 'AI Helper') + '</span></button>';
    }

    bar.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.cs-bnav-btn') : null;
      if (!btn) return;
      var ar = _isAr();
      var tab = btn.getAttribute('data-tab');
      var all = bar.querySelectorAll('.cs-bnav-btn');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-active', all[i] === btn);

      if (tab === 'home') {
        if (window.showView) window.showView('home');
        else window.location.href = ar ? '/ar/' : '/';
      } else if (tab === 'tracks') {
        var rtb = document.getElementById('rail-toggle-btn');
        if (rtb && (window.CLIPSAT_TRACK || 'home') !== 'home') rtb.click();
        else _openMobileTracksTree();
      } else if (tab === 'practice') {
        if (typeof window.openChapterQuizModal === 'function' && (window.CLIPSAT_TRACK || 'home') !== 'home') {
          window.openChapterQuizModal(btn);
        } else {
          var tg = document.querySelector('.testgen, #catalog');
          if (tg && tg.scrollIntoView) tg.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (tab === 'tools') {
        _openWebToolsSheet();
      } else if (tab === 'tutor') {
        if (typeof window.openAiChatPanel === 'function') window.openAiChatPanel();
        else {
          var fab = document.getElementById('chatFab');
          if (fab) fab.click();
        }
      }
    });

    renderBar();
    document.body.appendChild(bar);
    document.addEventListener('clipsat:locale-changed', renderBar);
    setTimeout(renderBar, 120);
  }

  /* ── Desktop Settings Popover (#csSettingsBtn / #csSettingsPanel) ── */
  function _wireSettingsPopover() {
    var btn = document.getElementById('csSettingsBtn');
    var panel = document.getElementById('csSettingsPanel');
    if (!btn || !panel || btn._csSetWired || btn.dataset.csSetWired === '1') return;
    btn._csSetWired = true;
    btn.dataset.csSetWired = '1';
    function setOpen(open) {
      panel.hidden = !open;
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        if (window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function') {
          setTimeout(function () { window.CSTvNav.focusFirstInScope(); }, 30);
        } else {
          var first = panel.querySelector('button, [href]');
          if (first && first.focus) first.focus({ preventScroll: true });
        }
      }
      if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    }
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setOpen(panel.hidden);
    });
    document.addEventListener('click', function (ev) {
      if (!panel.hidden && !panel.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        btn.focus({ preventScroll: true });
      }
    });
  }

  /* ── Global Cmd/Ctrl+K Search & Keyboard Shortcuts Legend (?) ── */
  window.CSSearchOpen = function () {
    var inp = document.getElementById('topic-search');
    if (!inp) return;
    var nl = document.getElementById('navlinks');
    if (nl && getComputedStyle(nl).display === 'none') {
      var mb = document.getElementById('menuBtn');
      if (mb) mb.click();
    }
    inp.focus();
    if (inp.select) inp.select();
  };

  function _isTvOrCompactNoKbd() {
    var r = document.documentElement;
    return Boolean(
      window.STANDALONE_ANDROID ||
      (r && (r.classList.contains('standalone-android') || r.classList.contains('device-mobile') || r.classList.contains('device-tablet') || r.classList.contains('device-tv') || r.getAttribute('data-platform') === 'tv')) ||
      (window.innerWidth || 1280) <= 1024
    );
  }

  window.CSOpenKbdHelp = function () {
    if (_isTvOrCompactNoKbd()) return;
    var dlg = document.getElementById('cs-kbd-help-modal');
    var ar = _isAr();
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'cs-kbd-help-modal';
      dlg.className = 'cs-kbd-modal no-print';
      dlg.setAttribute('aria-labelledby', 'cs-kbd-title');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (ev) {
        if (ev.target === dlg) dlg.close();
      });
      dlg.addEventListener('close', function () {
        if (typeof window.CSSetBackgroundInert === 'function') window.CSSetBackgroundInert(false);
      });
    }
    var rows = [
      ['⌘K / Ctrl+K', ar ? 'البحث السريع في المسارات والمواضيع' : 'Instant search across tracks & topics'],
      ['J / K', ar ? 'الانتقال إلى الفصل أو القسم التالي / السابق' : 'Next / Previous chapter or section'],
      ['Q', ar ? 'فتح اختبار الفصل الفوري' : 'Open Chapter Quiz dialog'],
      ['F', ar ? 'فتح أوراق القوانين والصيغ' : 'Open Formula Sheets'],
      ['C', ar ? 'تشغيل أو إغلاق الآلة الحاسبة' : 'Toggle Floating Calculator'],
      ['A – D / أ – د', ar ? 'اختيار إجابة في محاكي الاختبار CBT' : 'Select answer choice in CBT exam'],
      ['← / →', ar ? 'تغيير معاملات المستكشف التفاعلي عند التركيز' : 'Step focused Explorer parameters'],
      ['?', ar ? 'عرض اختصارات لوحة المفاتيح' : 'Show keyboard shortcuts legend'],
      ['Esc', ar ? 'إغلاق النافذة المفتوحة' : 'Close active modal or popover']
    ];
    dlg.innerHTML = ''
      + '<div class="cs-kbd-card">'
      +   '<div class="cs-kbd-head">'
      +     '<h2 id="cs-kbd-title">' + (ar ? 'اختصارات لوحة المفاتيح' : 'Keyboard Shortcuts') + '</h2>'
      +     '<button type="button" class="cs-kbd-close" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">✕</button>'
      +   '</div>'
      +   '<dl class="cs-kbd-list">'
      +     rows.map(function (r) {
              return '<div class="cs-kbd-row"><dt><kbd>' + _esc(r[0]) + '</kbd></dt><dd>' + _esc(r[1]) + '</dd></div>';
            }).join('')
      +   '</dl>'
      + '</div>';
    var cls = dlg.querySelector('.cs-kbd-close');
    if (cls) cls.addEventListener('click', function () { dlg.close(); });
    var sp = document.getElementById('csSettingsPanel');
    if (sp && !sp.hidden) {
      sp.hidden = true;
      var sb = document.getElementById('csSettingsBtn');
      if (sb) sb.setAttribute('aria-expanded', 'false');
    }
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    if (typeof window.CSSetBackgroundInert === 'function') window.CSSetBackgroundInert(true);
  };

  function _wireGlobalShortcuts() {
    if (window.__csGlobalKeysWired) return;
    window.__csGlobalKeysWired = true;
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        window.CSSearchOpen();
        return;
      }
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var act = document.activeElement;
      if (act && (/^(INPUT|TEXTAREA|SELECT)$/.test(act.tagName) || act.isContentEditable)) return;
      var mockOv = document.getElementById('mock-exam-overlay');
      if (mockOv && mockOv.classList.contains('show')) return;
      if (e.key === '?') {
        if (_isTvOrCompactNoKbd()) return;
        e.preventDefault();
        window.CSOpenKbdHelp();
        return;
      }
      var k = String(e.key || '').toLowerCase();
      if (k === 'q' && typeof window.openChapterQuizModal === 'function') {
        var hqb = document.getElementById('headerQuizBtn') || document.querySelector('.cq-launch-modal-btn');
        if (hqb) { e.preventDefault(); window.openChapterQuizModal(hqb); }
      } else if (k === 'f' && typeof window.openFormulaModal === 'function') {
        e.preventDefault(); window.openFormulaModal();
      } else if (k === 'c' && typeof window.toggleFloatingCalc === 'function') {
        e.preventDefault(); window.toggleFloatingCalc();
      } else if (k === 'j' || k === 'k') {
        var pagerSel = k === 'j' ? '.cs-pager-next' : '.cs-pager-prev';
        var link = document.querySelector(pagerSel);
        if (link && link.href) { e.preventDefault(); window.location.href = link.href; }
      }
    });
  }

  /* ── Fallback Explorer Canvas D-Pad Stepping (Covers Home Explorers Too) ── */
  function _wireExtraExplorerCanvases() {
    var canvases = document.querySelectorAll('.explorer canvas');
    for (var i = 0; i < canvases.length; i++) {
      var c = canvases[i];
      if (!c.hasAttribute('tabindex')) c.setAttribute('tabindex', '0');
      if (c._csKeyWired) continue;
      c._csKeyWired = true;
      (function (canvas) {
        var sliderIdx = 0;
        canvas.addEventListener('keydown', function (e) {
          if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv') && !canvas.classList.contains('tv-adjust-mode') && /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key)) return;
          var ex = canvas.closest && canvas.closest('.explorer');
          if (!ex) return;
          var ranges = ex.querySelectorAll('.ex-controls input[type="range"]');
          if (!ranges.length) return;
          if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && ranges.length > 1) {
            e.preventDefault();
            e.stopPropagation();
            sliderIdx = (sliderIdx + (e.key === 'ArrowDown' ? 1 : ranges.length - 1)) % ranges.length;
            return;
          }
          var dir = e.key === 'ArrowRight' ? 1 : (e.key === 'ArrowLeft' ? -1 : 0);
          if (!dir) return;
          var rng = ranges[sliderIdx] || ranges[0];
          e.preventDefault();
          e.stopPropagation();
          var baseStep = parseFloat(rng.step) || 0.1;
          var step = e.shiftKey ? baseStep * 5 : baseStep;
          var min = rng.min !== '' ? parseFloat(rng.min) : -Infinity;
          var max = rng.max !== '' ? parseFloat(rng.max) : Infinity;
          var next = Math.min(max, Math.max(min, Math.round(((parseFloat(rng.value) || 0) + dir * step) * 1e6) / 1e6));
          rng.value = String(next);
          rng.dispatchEvent(new Event('input', { bubbles: true }));
          rng.dispatchEvent(new Event('change', { bubbles: true }));
          var wrap = canvas.closest && canvas.closest('.canvas-wrap');
          if (wrap) {
            var hud = wrap.querySelector('.ex-live-hud');
            if (!hud) {
              hud = document.createElement('div');
              hud.className = 'ex-live-hud';
              hud.setAttribute('aria-live', 'polite');
              wrap.appendChild(hud);
            }
            var ctrl = rng.closest && rng.closest('.ctrl');
            var lblEl = ctrl && ctrl.querySelector('label, .ctrl-label');
            var lblTxt = lblEl ? (lblEl.textContent || '').replace(/\s+/g, ' ').trim() : (rng.getAttribute('aria-label') || 'Value');
            hud.textContent = lblTxt;
            hud.classList.add('is-visible');
            clearTimeout(hud._csHudTimer);
            hud._csHudTimer = setTimeout(function () { hud.classList.remove('is-visible'); }, 2200);
          }
        });
      })(c);
    }
  }

  /* ── Smart TV / Google TV Left Navigation Rail, Roving Tabindex & Web D-Pad Support ── */
  function _isTvPlatform() {
    var de = document.documentElement;
    if (!de) return false;
    return de.getAttribute('data-platform') === 'tv' || de.classList.contains('device-tv');
  }

  function _syncTvRail() {
    var existing = document.getElementById('cs-tv-rail');
    if (window.STANDALONE_ANDROID || !_isTvPlatform()) {
      if (existing) existing.hidden = true;
      return;
    }
    if (!document.body) return;
    if (!existing) {
      existing = document.createElement('nav');
      existing.id = 'cs-tv-rail';
      existing.className = 'cs-tv-rail no-print';
      existing.setAttribute('aria-label', _isAr() ? 'شريط تنقل التلفاز' : 'TV navigation rail');
      function tIco(id) {
        return '<svg class="cs-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
      }
      function renderRail() {
        var ar = _isAr();
        var items = [
          { id: 'home', ico: 'home', lbl: ar ? 'الرئيسية' : 'Home' },
          { id: 'tracks', ico: 'compass', lbl: ar ? 'المسارات' : 'Tracks' },
          { id: 'quiz', ico: 'check-square', lbl: ar ? 'اختبار الفصل' : 'Chapter Quiz' },
          { id: 'formulas', ico: 'sigma', lbl: ar ? 'القوانين' : 'Formulas' },
          { id: 'calc', ico: 'calc', lbl: ar ? 'الحاسبة' : 'Calculator' },
          { id: 'settings', ico: 'settings', lbl: ar ? 'الإعدادات' : 'Settings' }
        ];
        existing.innerHTML = items.map(function (it, idx) {
          return '<button type="button" class="cs-tv-rail-btn" data-tv-act="' + it.id + '" tabindex="' + (idx === 0 ? '0' : '-1') + '">'
            + tIco(it.ico) + '<span>' + _esc(it.lbl) + '</span></button>';
        }).join('');
      }
      renderRail();
      document.addEventListener('clipsat:locale-changed', renderRail);

      existing.addEventListener('click', function (ev) {
        var btn = ev.target.closest && ev.target.closest('.cs-tv-rail-btn');
        if (!btn) return;
        var act = btn.getAttribute('data-tv-act');
        if (act === 'home') { if (window.showView) window.showView('home'); else window.location.href = _isAr() ? '/ar/' : '/'; }
        else if (act === 'tracks') { var tb = document.getElementById('navTreeBtn'); if (tb) tb.click(); }
        else if (act === 'quiz') {
          var qbtn = document.getElementById('headerQuizBtn') || document.querySelector('.cq-launch-modal-btn');
          if (typeof window.openChapterQuizModal === 'function') window.openChapterQuizModal(qbtn || btn);
        } else if (act === 'formulas' && typeof window.openFormulaModal === 'function') window.openFormulaModal();
        else if (act === 'calc' && typeof window.toggleFloatingCalc === 'function') window.toggleFloatingCalc();
        else if (act === 'settings') { var sb = document.getElementById('csSettingsBtn'); if (sb) sb.click(); }
      });

      existing.addEventListener('keydown', function (ev) {
        var btns = Array.prototype.slice.call(existing.querySelectorAll('.cs-tv-rail-btn'));
        var idx = btns.indexOf(document.activeElement);
        if (idx < 0) return;
        var rtl = _isAr();
        var enterMainKey = rtl ? 'ArrowLeft' : 'ArrowRight';
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          ev.stopPropagation();
          var nextIdx = ev.key === 'ArrowDown' ? (idx + 1) % btns.length : (idx - 1 + btns.length) % btns.length;
          btns.forEach(function (b, bi) { b.tabIndex = bi === nextIdx ? 0 : -1; });
          btns[nextIdx].focus({ preventScroll: true });
        } else if (ev.key === enterMainKey) {
          ev.preventDefault();
          ev.stopPropagation();
          var target = document.getElementById('headerQuizBtn') || document.querySelector('#main-content a[href], #main-content button:not([disabled]), #main-content canvas[tabindex="0"]');
          if (target && target.focus) target.focus({ preventScroll: false });
        }
      });

      document.body.insertBefore(existing, document.body.firstChild);
    }
    existing.hidden = false;

    if (!window.__csWebTvDpadBound && !window.CSTvNav) {
      window.__csWebTvDpadBound = true;
      document.addEventListener('keydown', function (ev) {
        if (!_isTvPlatform()) return;
        if (ev.defaultPrevented) return;
        if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp' && ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        var ae = document.activeElement;
        if (ae && (ae.closest('#cs-tv-rail') || (ae.tagName === 'CANVAS' && ae.closest('.explorer')) || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))) return;
        var modal = document.querySelector('#cs-quiz-modal.show, #mock-exam-overlay.show, dialog[open], #csSettingsPanel:not([hidden]), #navTreePanel:not([hidden])');
        var scope = modal || document.getElementById('main-content') || document.body;
        if (!scope) return;
        var focusables = Array.prototype.slice.call(scope.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), canvas[tabindex="0"], summary, [tabindex="0"]'))
          .filter(function (n) {
            if (n.closest('[hidden]') || n.closest('[inert]')) return false;
            var r = n.getBoundingClientRect();
            return r.width > 4 && r.height > 4;
          });
        if (!focusables.length) return;
        var rtl = _isAr();
        var backToRailKey = rtl ? 'ArrowRight' : 'ArrowLeft';
        var curIdx = focusables.indexOf(ae);
        if (!modal && ev.key === backToRailKey && curIdx <= 0) {
          var railActive = document.querySelector('#cs-tv-rail .cs-tv-rail-btn[tabindex="0"]') || document.querySelector('#cs-tv-rail .cs-tv-rail-btn');
          if (railActive) { ev.preventDefault(); railActive.focus({ preventScroll: true }); return; }
        }
        var step = (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') ? 1 : -1;
        var next = curIdx < 0 ? 0 : (curIdx + step + focusables.length) % focusables.length;
        ev.preventDefault();
        focusables[next].focus({ preventScroll: false });
      });
    }
  }

  function _watchTvPlatformAttr() {
    if (typeof MutationObserver === 'undefined' || !document.documentElement || document.documentElement._csTvAttrObs) return;
    document.documentElement._csTvAttrObs = true;
    var attrMo = new MutationObserver(function () { _syncTvRail(); });
    attrMo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-platform', 'class'] });
  }

  var _wrapRo = null;
  var _wrapRoRaf = 0;
  function _scheduleExplorerRedraw() {
    if (_wrapRoRaf || typeof requestAnimationFrame !== 'function') return;
    _wrapRoRaf = requestAnimationFrame(function () {
      _wrapRoRaf = 0;
      if (window.CSExplorerKit && typeof window.CSExplorerKit.redrawAll === 'function') {
        window.CSExplorerKit.redrawAll();
      }
    });
  }
  function _wireExplorerContainerResize() {
    if (typeof ResizeObserver === 'undefined') return;
    if (!_wrapRo) {
      _wrapRo = new ResizeObserver(function () { _scheduleExplorerRedraw(); });
    }
    var mc = document.getElementById('main-content');
    if (mc && !mc._csWrapRo) { mc._csWrapRo = true; _wrapRo.observe(mc); }
    var wraps = document.querySelectorAll('.canvas-wrap:not(.ex-3d-wrap)');
    for (var i = 0; i < wraps.length; i++) {
      if (!wraps[i]._csWrapRo) { wraps[i]._csWrapRo = true; _wrapRo.observe(wraps[i]); }
    }
  }

  function _initResponsiveUx() {
    _enhanceTables(document);
    _fitWideMath(document);
    _mountStudyBannersFold();
    _mountFoldableMeta();
    _wireTabletRailCollapse();
    _mountDrawerDisplayControls();
    _mountWebMobileBottomNav();
    _wireSettingsPopover();
    _wireGlobalShortcuts();
    _wireExtraExplorerCanvases();
    _syncTvRail();
    _watchTvPlatformAttr();
    _wireExplorerContainerResize();

    // Deferred passes so async/late-mounted chapter widgets & KaTeX hydration are caught cleanly
    setTimeout(function () {
      _enhanceTables(document);
      _fitWideMath(document);
      _wireTabletRailCollapse();
      _syncStudyBannersState();
      _wireExtraExplorerCanvases();
      _syncTvRail();
      _wireExplorerContainerResize();
    }, 250);
    setTimeout(function () { _fitWideMath(document); }, 900);

    document.addEventListener('toggle', function (ev) {
      if (ev && ev.target && ev.target.tagName === 'DETAILS') {
        _fitWideMath(ev.target);
        _fitTablesZeroOverflow(ev.target);
      }
    }, true);
    document.addEventListener('clipsat:quiz-ready', function () {
      _scheduleTableEnhance();
      _scheduleFitWideMath(document);
    });
    window.addEventListener('resize', function () {
      _scheduleTableEnhance();
      _scheduleFitWideMath(document);
    });

    if (typeof MutationObserver !== 'undefined' && !_observing && document.body) {
      _observing = true;
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var n = m.addedNodes[j];
              if (n.nodeType === 1) {
                if (n.tagName === 'TABLE' || n.tagName === 'TR' ||
                    (n.classList && (n.classList.contains('katex') || n.classList.contains('katex-display'))) ||
                    (n.querySelector && n.querySelector('table, .katex-display, .katex')) ||
                    (n.closest && n.closest('table, #mock-exam-overlay, #formulaOverlay, #glossaryOverlay, #exam-countdown-bar, #daily-goal-bar, #weak-recs'))) {
                  _scheduleTableEnhance();
                  return;
                }
              }
            }
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.CSEnhanceTables = _enhanceTables;
  window.CSFitTables = _fitTablesZeroOverflow;
  window.CSFitWideMath = _fitWideMath;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _initResponsiveUx);
  } else {
    _initResponsiveUx();
  }
  document.addEventListener('clipsat:chapter-change', function () {
    _scheduleTableEnhance();
    _wireExplorerContainerResize();
  });
  document.addEventListener('clipsat:locale-changed', _scheduleTableEnhance);
  document.addEventListener('clipsat:view-change', function () {
    _scheduleTableEnhance();
    _wireExplorerContainerResize();
  });
})();
