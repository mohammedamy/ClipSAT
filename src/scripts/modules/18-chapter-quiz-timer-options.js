(function () {
  function _isArTm() {
    return (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar');
  }

  /* Time options: [enLabel, arLabel, seconds] */
  var TIME_OPTS_ALL = [
    ['No limit', 'بدون وقت', 0],
    ['5 min', '5 د', 300],
    ['10 min', '10 د', 600],
    ['15 min', '15 د', 900],
    ['20 min', '20 د', 1200],
    ['30 min', '30 د', 1800],
    ['45 min', '45 د', 2700],
    ['60 min', '60 د', 3600]
  ];
  var TIME_OPTS = [
    ['No limit', 0], ['5 min', 300], ['10 min', 600], ['15 min', 900],
    ['20 min', 1200], ['30 min', 1800], ['45 min', 2700], ['1 hour', 3600],
    ['1.5 h', 5400], ['2 hours', 7200]
  ];
  var TIME_OPTS_AR = [
    ['بدون وقت', 0], ['5 دقائق', 300], ['10 دقائق', 600], ['15 دقيقة', 900],
    ['20 دقيقة', 1200], ['30 دقيقة', 1800], ['45 دقيقة', 2700], ['ساعة', 3600],
    ['ساعة ونصف', 5400], ['ساعتان', 7200]
  ];

  /* Inject selector into any legacy inline quiz bar */
  function injectTimerSelectors() {
    var ar = _isArTm();
    var opts = ar ? TIME_OPTS_AR : TIME_OPTS;
    document.querySelectorAll('.ch-quiz-bar').forEach(function (bar) {
      if (bar.querySelector('.cq-time-sel-wrap')) return;
      var wrap = document.createElement('label');
      wrap.className = 'cq-time-sel-wrap';
      wrap.textContent = ar ? 'المؤقت ' : 'Timer ';
      var sel = document.createElement('select');
      sel.className = 'cq-timer-sel';
      opts.forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o[1];
        opt.textContent = o[0];
        sel.appendChild(opt);
      });
      wrap.appendChild(sel);
      var btn = bar.querySelector('.cq-btn');
      if (btn && btn.parentNode) btn.parentNode.insertBefore(wrap, btn);
      else bar.appendChild(wrap);
    });
  }

  /* Active timer state */
  var _cqTimer = null;
  var _cqSecs = 0;
  var _cqTotal = 0;

  function clearCqTimer() {
    if (_cqTimer) { clearInterval(_cqTimer); _cqTimer = null; }
  }

  function startCqTimer(out, secs) {
    clearCqTimer();
    _cqSecs = secs;
    _cqTotal = secs;

    var arT = _isArTm();
    var modalSlot = out.closest && out.closest('#cs-quiz-modal') ? document.getElementById('cs-qm-timer-slot') : null;
    if (modalSlot) modalSlot.innerHTML = '';

    var bar = document.createElement('div');
    bar.className = 'cq-timer-bar' + (modalSlot ? ' is-in-modal' : '');
    bar.id = 'cq-active-timer';
    bar.innerHTML = '<span>&#9201; ' + (modalSlot ? '' : (arT ? 'الوقت المتبقي:' : 'Time remaining:')) + '</span>'
      + '<span class="cq-timer-digits" id="cq-tdigits"></span>'
      + '<div class="cq-timer-track"><div class="cq-timer-fill" id="cq-tfill" style="width:100%"></div></div>';

    if (modalSlot) {
      modalSlot.appendChild(bar);
      modalSlot.hidden = false;
    } else {
      var paper = out.querySelector('.cq-paper');
      if (paper) paper.insertBefore(bar, paper.firstChild);
    }

    function tick() {
      _cqSecs--;
      var m = Math.floor(Math.max(0, _cqSecs) / 60), s = Math.max(0, _cqSecs) % 60;
      var digs = document.getElementById('cq-tdigits');
      var fill = document.getElementById('cq-tfill');
      var tbar = document.getElementById('cq-active-timer');
      if (digs) digs.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      if (fill) fill.style.width = Math.max(0, (_cqSecs / _cqTotal * 100)) + '%';
      if (tbar && _cqSecs <= 60) tbar.classList.add('warn');
      if (_cqSecs <= 0) {
        clearCqTimer();
        out.querySelectorAll('.cq-item:not(.cq-done)').forEach(function (item) {
          item.classList.add('cq-done', 'cq-timed-out');
          var ans = parseInt(item.getAttribute('data-ans'), 10);
          var opts = item.querySelectorAll('.cq-opt');
          if (opts[ans]) opts[ans].classList.add('cq-correct');
          item.querySelectorAll('.cq-opt').forEach(function (o) {
            o.style.pointerEvents = 'none';
            o.setAttribute('aria-disabled', 'true');
            if (o.tagName === 'BUTTON') o.disabled = true;
          });
          var sol = item.querySelector('.cq-sol-box');
          if (sol) sol.style.display = 'block';
        });
        if (tbar) {
          tbar.style.background = '#7f1d1d';
          tbar.innerHTML = '<span>&#9201; ' + (arT ? 'انتهى الوقت!' : "Time's up!") + '</span>';
        }
        var paper2 = out.querySelector('.cq-paper');
        if (paper2) {
          var total2 = paper2.querySelectorAll('.cq-item').length;
          var correct2 = 0;
          paper2.querySelectorAll('.cq-item.cq-done:not(.cq-timed-out)').forEach(function (it) {
            if (!it.querySelector('.cq-opt.cq-wrong')) correct2++;
          });
          var sv = paper2.querySelector('.cq-sv');
          if (sv) sv.textContent = correct2;
          var av = paper2.querySelector('.cq-ans-v');
          if (av) av.textContent = total2;
        }
        _syncModalScoreAndSummary();
        _showModalSummary(true);
      }
    }
    tick();
    _cqTimer = setInterval(tick, 1000);
  }

  document.addEventListener('clipsat:quiz-start', function (ev) {
    clearCqTimer();
    var slot = document.getElementById('cs-qm-timer-slot');
    if (slot) { slot.innerHTML = ''; slot.hidden = true; }
    var d = (ev && ev.detail) || {};
    var btn = d.btn;
    if (!btn) return;
    var bar = btn.closest('.ch-quiz-bar, .cs-qm-hidden-ctrls');
    var sel = bar && bar.querySelector('.cq-timer-sel');
    var secs = sel ? parseInt(sel.value, 10) : 0;
    if (secs > 0) {
      var wrap = d.wrap || btn.closest('.ch-quiz-wrap');
      var out = d.out || (wrap && wrap.querySelector('.cq-out'));
      if (out) {
        setTimeout(function () { startCqTimer(out, secs); }, 450);
      }
    }
  });

  function ensureQuizAtEndOfLessons() {
    document.querySelectorAll('section.chapter').forEach(function (sec) {
      var qWrap = sec.querySelector('.ch-quiz-wrap');
      if (qWrap && sec.lastElementChild !== qWrap) {
        sec.appendChild(qWrap);
      }
    });
  }
  window.ensureQuizAtEndOfLessons = ensureQuizAtEndOfLessons;

  /* ── Universal CBT Bridge for ALL Generated Quizzes & Exams ── */
  window.__csCBTQuizRegistry = window.__csCBTQuizRegistry || [];

  function _parseQuizMinutes(raw) {
    if (typeof raw === 'number' && isFinite(raw) && raw > 0) return Math.round(raw);
    if (typeof raw !== 'string') return 0;
    var hrM = raw.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hour)/i);
    var minM = raw.match(/(\d+)\s*(?:m|min)/i);
    var total = 0;
    if (hrM) total += Math.round(parseFloat(hrM[1]) * 60);
    if (minM) total += parseInt(minM[1], 10);
    if (!total) {
      var bare = parseInt(raw, 10);
      if (isFinite(bare) && bare > 0 && bare <= 300) total = bare;
    }
    return total;
  }

  window.csLaunchRegisteredCBT = function (regId) {
    var cfg = window.__csCBTQuizRegistry && window.__csCBTQuizRegistry[regId];
    if (!cfg || !Array.isArray(cfg.questions) || !cfg.questions.length) return;
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    if (typeof window.openCustomCBT === 'function') {
      window.openCustomCBT(cfg);
    } else if (typeof window._ensureMockExam === 'function') {
      window._ensureMockExam().then(function () {
        if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
        if (typeof window.openCustomCBT === 'function') window.openCustomCBT(cfg);
      });
    }
  };

  function _injectCBTLaunchButton(detail) {
    if (!detail || !detail.outEl || !Array.isArray(detail.questions) || !detail.questions.length) return -1;
    var outEl = detail.outEl;
    var ar = _isArTm();
    var mins = _parseQuizMinutes(detail.minutes);
    var isFullExam = /genFullExam/i.test(String(detail.source || ''));
    if (!mins && detail.source === 'genChapterQuiz') {
      var wrap = outEl.closest && outEl.closest('.ch-quiz-wrap');
      var sel = wrap && wrap.querySelector('.cq-timer-sel');
      var secs = sel ? parseInt(sel.value, 10) : 0;
      if (secs > 0) mins = Math.max(1, Math.round(secs / 60));
    }
    var regId = window.__csCBTQuizRegistry.length;
    window.__csCBTQuizRegistry.push({
      title: detail.title || (ar ? 'اختبار مولّد' : 'Generated Quiz'),
      trackId: detail.trackId || window.CLIPSAT_TRACK || 'sat',
      questions: detail.questions,
      minutes: mins,
      practice: detail.practice != null ? Boolean(detail.practice) : (!isFullExam && mins <= 0),
      lang: detail.lang || '',
      source: detail.source || 'generated'
    });

    outEl.querySelectorAll('.cs-open-cbt-btn').forEach(function (oldBtn) { oldBtn.remove(); });
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-open-cbt-btn no-print';
    btn.setAttribute('data-cbt-reg', String(regId));
    btn.title = ar ? 'افتح هذا الاختبار في محاكي الاختبار المحوسب CBT' : 'Take this generated quiz/exam in the interactive CBT Simulator';
    btn.innerHTML = (window.csIcon ? window.csIcon('monitor', 14) + ' ' : '') + (ar ? 'حل في محاكي CBT' : (isFullExam ? 'Take Exam in CBT Mode' : 'Open in CBT Mode'));
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (outEl.closest && outEl.closest('#cs-quiz-modal') && typeof window.closeChapterQuizModal === 'function') {
        window.closeChapterQuizModal();
      }
      window.csLaunchRegisteredCBT(regId);
    });

    var cqHead = outEl.querySelector('.cq-head');
    if (cqHead) {
      var cqBtnGroup = cqHead.querySelector('div');
      if (cqBtnGroup) cqBtnGroup.insertBefore(btn, cqBtnGroup.firstChild);
      else cqHead.appendChild(btn);
      return regId;
    }
    var tgHead = outEl.querySelector('.tg-head');
    if (tgHead) {
      tgHead.appendChild(btn);
      return regId;
    }
    var fepActions = outEl.querySelector('.fep-actions-bar');
    if (fepActions) {
      fepActions.insertBefore(btn, fepActions.firstChild);
      return regId;
    }
    var fepPaper = outEl.querySelector('.full-exam-paper');
    if (fepPaper) {
      var bar = document.createElement('div');
      bar.className = 'fep-actions-bar cs-cbt-inject-bar no-print';
      bar.appendChild(btn);
      fepPaper.insertBefore(bar, fepPaper.firstChild);
      return regId;
    }
    var fallbackBar = document.createElement('div');
    fallbackBar.className = 'cs-cbt-inject-bar no-print';
    fallbackBar.appendChild(btn);
    outEl.insertBefore(fallbackBar, outEl.firstChild);
    return regId;
  }

  /* ══════════════════════════════════════════════════════════════════
     #cs-quiz-modal — Unified Chapter Quiz Dialog (Web, Mobile, Tablet, TV)
     ══════════════════════════════════════════════════════════════════ */
  var _qmEl = null;
  var _qmOpener = null;
  var _qmState = {
    trackId: 'sat',
    scopes: [],
    scopeIdx: 0,
    count: 10,
    diff: 'all',
    timerSecs: 0,
    curQ: 0,
    showAll: false,
    pendingCBT: false,
    lastRegId: -1,
    totalQ: 0
  };

  function _cleanTxt(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function _discoverModalContext(openerEl) {
    var ar = _isArTm();
    var opWrap = openerEl && openerEl.closest ? openerEl.closest('.ch-quiz-wrap') : null;
    var opChap = openerEl && openerEl.closest ? openerEl.closest('section.chapter') : null;
    var activeChap = opChap || document.querySelector('main[data-chapter-route="1"] section.chapter.ch-active, section.chapter.ch-active, section.chapter');
    var trk = (opWrap && opWrap.getAttribute('data-track-id')) || window.CLIPSAT_TRACK || 'home';
    var scopes = [];
    var seenIds = {};

    function addScope(id, label, doms, trackOverride) {
      var key = (trackOverride || trk) + ':' + (id || '__all__');
      if (seenIds[key]) return;
      seenIds[key] = true;
      scopes.push({
        id: id || '',
        label: _cleanTxt(label) || (ar ? 'اختبار الفصل' : 'Chapter Quiz'),
        domains: doms || '',
        trackId: trackOverride || trk
      });
    }

    if (!trk || trk === 'home') {
      var homeTracks = [
        ['sat', ar ? 'SAT الرياضيات' : 'Digital SAT Math'],
        ['satrw', ar ? 'SAT القراءة والكتابة' : 'Digital SAT R&W'],
        ['act', ar ? 'ACT الرياضيات' : 'ACT Math'],
        ['qudrat', ar ? 'القدرات العامة' : 'GAT Qudrat'],
        ['step', ar ? 'كفايات الإنجليزية STEP' : 'Qiyas STEP English'],
        ['tahsili', ar ? 'التحصيلي رياضيات' : 'SAAT Tahsili'],
        ['igcse', 'IGCSE 0580'],
        ['apab', 'AP Calculus AB'],
        ['algebra', ar ? 'الجبر 1' : 'Algebra 1']
      ];
      homeTracks.forEach(function (ht) { addScope('', ht[1], '', ht[0]); });
      _qmState.trackId = homeTracks[0][0];
      _qmState.scopes = scopes;
      _qmState.scopeIdx = 0;
      return;
    }

    _qmState.trackId = trk;
    if (opWrap) {
      var opId = opWrap.getAttribute('data-topic-id') || (activeChap && activeChap.id) || window.CLIPSAT_CHAPTER_ID || '';
      var opH = activeChap && activeChap.querySelector('.chead h1, .chead h2');
      var opLbl = opH ? opH.textContent : (opId || (ar ? 'الفصل الحالي' : 'Current Chapter'));
      addScope(opId, opLbl, opWrap.getAttribute('data-quiz-domains') || '', trk);
    } else if (activeChap) {
      var acWrap = activeChap.querySelector('.ch-quiz-wrap');
      var acId = (acWrap && acWrap.getAttribute('data-topic-id')) || activeChap.id || window.CLIPSAT_CHAPTER_ID || '';
      var acH = activeChap.querySelector('.chead h1, .chead h2');
      addScope(acId, acH ? acH.textContent : (acId || (ar ? 'الفصل الحالي' : 'Current Chapter')), acWrap ? (acWrap.getAttribute('data-quiz-domains') || '') : '', trk);
    } else if (window.CLIPSAT_CHAPTER_ID) {
      var pageH1 = document.querySelector('.chead h1, h1');
      addScope(window.CLIPSAT_CHAPTER_ID, pageH1 ? pageH1.textContent : window.CLIPSAT_CHAPTER_ID, '', trk);
    }

    // Sibling chapters from multi-chapter DOM or hub cards/list
    document.querySelectorAll('section.chapter').forEach(function (sec) {
      var qw = sec.querySelector('.ch-quiz-wrap');
      var id = (qw && qw.getAttribute('data-topic-id')) || sec.id || '';
      var h = sec.querySelector('.chead h1, .chead h2');
      if (id || h) addScope(id, h ? h.textContent : id, qw ? (qw.getAttribute('data-quiz-domains') || '') : '', trk);
    });
    document.querySelectorAll('.cs-hub-card, .cs-android-ch-row').forEach(function (card) {
      var href = card.getAttribute('href') || card.getAttribute('data-chapter-url') || '';
      var m = href.match(/\/([^/]+)\/?$/);
      var slug = m ? m[1] : '';
      if (!slug || slug === trk || slug === 'practice') return;
      var tEl = card.querySelector('.cs-hub-title, .cs-android-ch-title');
      addScope(slug, tEl ? tEl.textContent : slug, '', trk);
    });

    // Always provide a full-track mixed quiz option
    addScope('', ar ? 'جميع فصول المسار (شامل)' : 'All Track Chapters (Mixed)', '', trk);

    _qmState.scopes = scopes;
    _qmState.scopeIdx = 0;
  }

  function _ensureQuizModal() {
    if (_qmEl) return _qmEl;
    if (!document.body) return null;
    var modal = document.createElement('div');
    modal.id = 'cs-quiz-modal';
    modal.className = 'cs-quiz-modal no-print';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'cs-qm-title');
    modal.inert = true;
    modal.setAttribute('inert', '');

    modal.innerHTML = [
      '<div class="cs-qm-card">',
      '  <div class="cs-qm-hdr">',
      '    <div class="cs-qm-title-group">',
      '      <h2 id="cs-qm-title"></h2>',
      '      <div id="cs-qm-subtitle" class="cs-qm-subtitle"></div>',
      '    </div>',
      '    <div id="cs-qm-timer-slot" class="cs-qm-timer-slot" hidden></div>',
      '    <div id="cs-qm-score-pill" class="cs-qm-score-pill" hidden></div>',
      '    <div class="cs-qm-hdr-actions">',
      '      <button type="button" id="cs-qm-back-setup" class="cs-qm-icon-btn" hidden></button>',
      '      <button type="button" id="cs-qm-calc-btn" class="cs-qm-icon-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()"><svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-calc"/></svg></button>',
      '      <button type="button" id="cs-qm-formula-btn" class="cs-qm-icon-btn" onclick="window.openFormulaModal&&window.openFormulaModal()"><svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-sigma"/></svg></button>',
      '      <button type="button" id="cs-qm-print-btn" class="cs-qm-icon-btn" hidden><svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-print"/></svg></button>',
      '      <button type="button" id="cs-qm-close-btn" class="cs-qm-close-btn">✕</button>',
      '    </div>',
      '  </div>',
      '  <div class="cs-qm-body">',
      '    <div id="cs-qm-setup" class="cs-qm-setup">',
      '      <div class="cs-qm-field"><div id="cs-qm-scope-lbl" class="cs-qm-lbl"></div><div id="cs-qm-scope-pills" class="cs-qm-pills cs-qm-scope-pills"></div></div>',
      '      <div class="cs-qm-field"><div id="cs-qm-count-lbl" class="cs-qm-lbl"></div><div id="cs-qm-count-pills" class="cs-qm-pills"></div></div>',
      '      <div class="cs-qm-field"><div id="cs-qm-diff-lbl" class="cs-qm-lbl"></div><div id="cs-qm-diff-pills" class="cs-qm-pills"></div></div>',
      '      <div class="cs-qm-field"><div id="cs-qm-timer-lbl" class="cs-qm-lbl"></div><div id="cs-qm-timer-pills" class="cs-qm-pills"></div></div>',
      '      <div class="cs-qm-setup-ctas">',
      '        <button type="button" id="cs-qm-start-btn" class="btn primary cs-qm-cta-primary"></button>',
      '        <button type="button" id="cs-qm-cbt-btn" class="btn cs-qm-cta-cbt" hidden></button>',
      '      </div>',
      '    </div>',
      '    <div id="cs-qm-stage" class="cs-qm-stage" hidden>',
      '      <div id="cs-qm-pager" class="cs-qm-pager" hidden>',
      '        <div id="cs-qm-qpills" class="cs-qm-qpills"></div>',
      '        <div class="cs-qm-nav-row">',
      '          <button type="button" id="cs-qm-prev-btn" class="btn cs-qm-nav-btn"></button>',
      '          <span id="cs-qm-step-lbl" class="cs-qm-step-lbl"></span>',
      '          <button type="button" id="cs-qm-next-btn" class="btn cs-qm-nav-btn"></button>',
      '          <button type="button" id="cs-qm-all-btn" class="btn cs-qm-all-toggle"></button>',
      '          <button type="button" id="cs-qm-finish-btn" class="btn primary cs-qm-finish-btn"></button>',
      '        </div>',
      '      </div>',
      '      <div id="cs-qm-host-wrap" class="ch-quiz-wrap cs-qm-host-wrap">',
      '        <div class="cs-qm-hidden-ctrls" hidden>',
      '          <select class="cq-count"><option value="5">5</option><option value="10" selected>10</option><option value="15">15</option><option value="20">20</option><option value="25">25</option><option value="30">30</option></select>',
      '          <select class="cq-level"><option value="all">all</option><option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option></select>',
      '          <select class="cq-timer-sel"><option value="0">0</option><option value="300">300</option><option value="600">600</option><option value="900">900</option><option value="1200">1200</option><option value="1800">1800</option><option value="2700">2700</option><option value="3600">3600</option></select>',
      '          <button type="button" class="cq-btn">Go</button>',
      '        </div>',
      '        <div id="cs-qm-out" class="cq-out"></div>',
      '      </div>',
      '      <div id="cs-qm-summary" class="cs-qm-summary" hidden></div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');

    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) window.closeChapterQuizModal();
    });
    modal.querySelector('#cs-qm-close-btn').addEventListener('click', function () {
      window.closeChapterQuizModal();
    });
    modal.querySelector('#cs-qm-back-setup').addEventListener('click', function () {
      _switchModalView('setup');
    });
    modal.querySelector('#cs-qm-print-btn').addEventListener('click', function () {
      var paper = modal.querySelector('#cs-qm-out .cq-paper');
      var pBtn = paper && paper.querySelector('.cq-print-btn');
      if (pBtn && typeof window.printCQ === 'function') window.printCQ(pBtn);
      else window.print();
    });
    modal.querySelector('#cs-qm-start-btn').addEventListener('click', function () {
      if (!window.STANDALONE_ANDROID && typeof window.__csTryWebCBTFullscreen === 'function') {
        window.__csTryWebCBTFullscreen();
      }
      _startModalQuiz(true);
    });
    modal.querySelector('#cs-qm-cbt-btn').addEventListener('click', function () {
      _startModalQuiz(false);
    });
    modal.querySelector('#cs-qm-prev-btn').addEventListener('click', function () {
      _goModalQuestion(_qmState.curQ - 1);
    });
    modal.querySelector('#cs-qm-next-btn').addEventListener('click', function () {
      _goModalQuestion(_qmState.curQ + 1);
    });
    modal.querySelector('#cs-qm-all-btn').addEventListener('click', function () {
      _qmState.showAll = !_qmState.showAll;
      _applyModalPager();
    });
    modal.querySelector('#cs-qm-finish-btn').addEventListener('click', function () {
      _showModalSummary(true);
    });

    if (!document._csQmEscWired) {
      document._csQmEscWired = true;
      document.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Escape') return;
        var m = document.getElementById('cs-quiz-modal');
        if (!m || !m.classList.contains('show')) return;
        if (document.querySelector('#formulaOverlay.open, #formulaOverlay.show, #glossaryOverlay.open, #glossaryOverlay.show, #mock-exam-overlay.show, #cs-tv-select-modal.show, #cs-tv-osk.show')) return;
        var fc = document.getElementById('cs-floating-calc');
        if (fc && fc.style.display === 'flex') return;
        ev.preventDefault();
        window.closeChapterQuizModal();
      });
    }

    document.body.appendChild(modal);
    _qmEl = modal;
    return modal;
  }

  function _renderPillGroup(container, items, getActiveVal, onPick) {
    if (!container) return;
    container.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      var active = String(getActiveVal()) === String(it.val);
      b.className = 'cs-qm-pill' + (active ? ' is-active' : '');
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.textContent = it.lbl;
      b.addEventListener('click', function () {
        onPick(it.val);
        _renderPillGroup(container, items, getActiveVal, onPick);
      });
      container.appendChild(b);
    });
  }

  function _populateModalSetup() {
    var modal = _ensureQuizModal();
    if (!modal) return;
    var ar = _isArTm();
    modal.querySelector('#cs-qm-title').textContent = ar ? '📝 اختبار الفصل' : '📝 Chapter Quiz';
    var activeScope = _qmState.scopes[_qmState.scopeIdx] || _qmState.scopes[0];
    modal.querySelector('#cs-qm-subtitle').textContent = activeScope ? activeScope.label : '';
    modal.querySelector('#cs-qm-scope-lbl').textContent = ar ? 'نطاق الأسئلة' : 'Chapter Scope';
    modal.querySelector('#cs-qm-count-lbl').textContent = ar ? 'عدد الأسئلة' : 'Question Count';
    modal.querySelector('#cs-qm-diff-lbl').textContent = ar ? 'مستوى الصعوبة' : 'Difficulty';
    modal.querySelector('#cs-qm-timer-lbl').textContent = ar ? 'المؤقت' : 'Timer';
    modal.querySelector('#cs-qm-start-btn').textContent = ar ? '🚀 ابدأ الاختبار (CBT)' : '🚀 Start CBT Quiz';
    var cbtAltBtn = modal.querySelector('#cs-qm-cbt-btn');
    if (cbtAltBtn) {
      cbtAltBtn.textContent = ar ? '📄 عرض كورقة قابلة للطباعة' : '📄 Printable Sheet View';
      cbtAltBtn.hidden = Boolean(window.STANDALONE_ANDROID);
    }
    modal.querySelector('#cs-qm-back-setup').textContent = ar ? '⚙ الإعداد' : '⚙ Setup';
    modal.querySelector('#cs-qm-back-setup').setAttribute('aria-label', ar ? 'العودة لإعداد الاختبار' : 'Quiz setup');
    modal.querySelector('#cs-qm-calc-btn').title = ar ? 'الآلة الحاسبة' : 'Calculator';
    modal.querySelector('#cs-qm-calc-btn').setAttribute('aria-label', ar ? 'الآلة الحاسبة' : 'Calculator');
    modal.querySelector('#cs-qm-formula-btn').title = ar ? 'ورقة القوانين' : 'Formula Sheet';
    modal.querySelector('#cs-qm-formula-btn').setAttribute('aria-label', ar ? 'ورقة القوانين' : 'Formula Sheet');
    modal.querySelector('#cs-qm-print-btn').setAttribute('aria-label', ar ? 'طباعة الاختبار' : 'Print quiz');
    modal.querySelector('#cs-qm-close-btn').setAttribute('aria-label', ar ? 'إغلاق الاختبار' : 'Close quiz');

    var scopeItems = _qmState.scopes.slice(0, 14).map(function (sc, idx) {
      return { val: String(idx), lbl: sc.label };
    });
    _renderPillGroup(modal.querySelector('#cs-qm-scope-pills'), scopeItems, function () { return String(_qmState.scopeIdx); }, function (v) {
      _qmState.scopeIdx = parseInt(v, 10) || 0;
      var sc = _qmState.scopes[_qmState.scopeIdx];
      if (sc) {
        _qmState.trackId = sc.trackId || _qmState.trackId;
        modal.querySelector('#cs-qm-subtitle').textContent = sc.label;
      }
    });

    var cntItems = [5, 10, 15, 20, 25, 30].map(function (n) { return { val: String(n), lbl: String(n) }; });
    _renderPillGroup(modal.querySelector('#cs-qm-count-pills'), cntItems, function () { return String(_qmState.count); }, function (v) {
      _qmState.count = parseInt(v, 10) || 10;
    });

    var diffItems = ar
      ? [{ val: 'all', lbl: 'الكل' }, { val: 'Easy', lbl: 'سهل' }, { val: 'Medium', lbl: 'متوسط' }, { val: 'Hard', lbl: 'صعب' }]
      : [{ val: 'all', lbl: 'All' }, { val: 'Easy', lbl: 'Easy' }, { val: 'Medium', lbl: 'Medium' }, { val: 'Hard', lbl: 'Hard' }];
    _renderPillGroup(modal.querySelector('#cs-qm-diff-pills'), diffItems, function () { return _qmState.diff; }, function (v) {
      _qmState.diff = v;
    });

    var timerItems = TIME_OPTS_ALL.map(function (t) { return { val: String(t[2]), lbl: ar ? t[1] : t[0] }; });
    _renderPillGroup(modal.querySelector('#cs-qm-timer-pills'), timerItems, function () { return String(_qmState.timerSecs); }, function (v) {
      _qmState.timerSecs = parseInt(v, 10) || 0;
    });
  }

  function _switchModalView(viewName) {
    if (!_qmEl) return;
    var isStage = viewName === 'stage';
    _qmEl.querySelector('#cs-qm-setup').hidden = isStage;
    _qmEl.querySelector('#cs-qm-stage').hidden = !isStage;
    _qmEl.querySelector('#cs-qm-back-setup').hidden = !isStage;
    var isTvOrAndroid = (document.documentElement && document.documentElement.classList.contains('device-tv')) || window.STANDALONE_ANDROID;
    _qmEl.querySelector('#cs-qm-print-btn').hidden = !isStage || Boolean(isTvOrAndroid);
    if (!isStage) {
      clearCqTimer();
      _qmEl.querySelector('#cs-qm-timer-slot').hidden = true;
      _qmEl.querySelector('#cs-qm-score-pill').hidden = true;
      _qmEl.querySelector('#cs-qm-pager').hidden = true;
      _qmEl.querySelector('#cs-qm-summary').hidden = true;
    }
    var body = _qmEl.querySelector('.cs-qm-body');
    if (body) body.scrollTop = 0;
  }

  function _startModalQuiz(launchCBT) {
    var modal = _ensureQuizModal();
    if (!modal || typeof window.genChapterQuiz !== 'function') return;
    var sc = _qmState.scopes[_qmState.scopeIdx] || _qmState.scopes[0] || { id: '', domains: '', label: '', trackId: _qmState.trackId };
    var wrap = modal.querySelector('#cs-qm-host-wrap');
    wrap.setAttribute('data-track-id', sc.trackId || _qmState.trackId || 'sat');
    wrap.setAttribute('data-topic-id', sc.id || '');
    wrap.setAttribute('data-source-chapter-id', sc.id || '');
    wrap.setAttribute('data-chapter-title', sc.label || '');
    if (sc.domains) wrap.setAttribute('data-quiz-domains', sc.domains);
    else wrap.removeAttribute('data-quiz-domains');
    wrap.setAttribute('data-diff', _qmState.diff || 'all');

    wrap.querySelector('.cq-count').value = String(_qmState.count || 10);
    wrap.querySelector('.cq-level').value = _qmState.diff || 'all';
    wrap.querySelector('.cq-timer-sel').value = String(_qmState.timerSecs || 0);

    _qmState.pendingCBT = Boolean(launchCBT);
    _qmState.curQ = 0;
    _qmState.showAll = false;
    _qmState.lastRegId = -1;
    modal.querySelector('#cs-qm-subtitle').textContent = sc.label || '';
    modal.querySelector('#cs-qm-summary').hidden = true;
    _switchModalView('stage');
    window.genChapterQuiz(wrap.querySelector('.cq-btn'));
  }

  function _applyModalPager() {
    if (!_qmEl) return;
    var out = _qmEl.querySelector('#cs-qm-out');
    var items = out ? out.querySelectorAll('.cq-item') : [];
    var pager = _qmEl.querySelector('#cs-qm-pager');
    if (!items.length) {
      if (pager) pager.hidden = true;
      return;
    }
    var ar = _isArTm();
    _qmState.totalQ = items.length;
    if (_qmState.curQ < 0) _qmState.curQ = 0;
    if (_qmState.curQ >= items.length) _qmState.curQ = items.length - 1;

    pager.hidden = false;
    items.forEach(function (it, idx) {
      var show = _qmState.showAll || idx === _qmState.curQ;
      it.classList.toggle('is-qm-hidden', !show);
      it.classList.toggle('is-qm-cur', show);
    });

    var pillsEl = _qmEl.querySelector('#cs-qm-qpills');
    pillsEl.innerHTML = '';
    items.forEach(function (it, idx) {
      var p = document.createElement('button');
      p.type = 'button';
      var isDone = it.classList.contains('cq-done');
      var isWrong = Boolean(it.querySelector('.cq-opt.cq-wrong')) || it.classList.contains('cq-timed-out');
      p.className = 'cs-qm-qpill'
        + (idx === _qmState.curQ && !_qmState.showAll ? ' is-cur' : '')
        + (isDone ? (isWrong ? ' is-bad' : ' is-ok') : '');
      p.textContent = String(idx + 1);
      p.setAttribute('aria-label', (ar ? 'السؤال ' : 'Question ') + (idx + 1));
      if (idx === _qmState.curQ && !_qmState.showAll) p.setAttribute('aria-current', 'step');
      p.addEventListener('click', function () {
        _qmState.showAll = false;
        _goModalQuestion(idx);
      });
      pillsEl.appendChild(p);
    });

    var prevBtn = _qmEl.querySelector('#cs-qm-prev-btn');
    var nextBtn = _qmEl.querySelector('#cs-qm-next-btn');
    var allBtn = _qmEl.querySelector('#cs-qm-all-btn');
    var finBtn = _qmEl.querySelector('#cs-qm-finish-btn');
    prevBtn.textContent = ar ? '→ السابق' : '← Prev';
    nextBtn.textContent = ar ? 'التالي ←' : 'Next →';
    prevBtn.disabled = _qmState.showAll || _qmState.curQ <= 0;
    nextBtn.disabled = _qmState.showAll || _qmState.curQ >= items.length - 1;
    allBtn.textContent = _qmState.showAll ? (ar ? 'سؤال واحد' : 'Single View') : (ar ? 'عرض الكل' : 'Show All');
    finBtn.textContent = ar ? 'إنهاء والنتيجة' : 'Finish & Summary';
    _qmEl.querySelector('#cs-qm-step-lbl').textContent = _qmState.showAll
      ? (items.length + ' ' + (ar ? 'أسئلة' : 'Qs'))
      : ((_qmState.curQ + 1) + ' / ' + items.length);
  }

  function _goModalQuestion(idx) {
    if (!_qmEl) return;
    var items = _qmEl.querySelectorAll('#cs-qm-out .cq-item');
    if (!items.length) return;
    _qmState.curQ = Math.max(0, Math.min(items.length - 1, idx));
    _applyModalPager();
    var curItem = items[_qmState.curQ];
    if (curItem && window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([curItem]).catch(function () {});
    }
    var body = _qmEl.querySelector('.cs-qm-body');
    if (body) body.scrollTop = 0;
  }

  function _syncModalScoreAndSummary() {
    if (!_qmEl) return;
    var paper = _qmEl.querySelector('#cs-qm-out .cq-paper');
    var scorePill = _qmEl.querySelector('#cs-qm-score-pill');
    if (!paper || !scorePill) return;
    var items = paper.querySelectorAll('.cq-item');
    var total = items.length;
    var done = 0, ok = 0;
    items.forEach(function (it) {
      if (it.classList.contains('cq-done')) {
        done++;
        if (!it.classList.contains('cq-timed-out') && !it.querySelector('.cq-opt.cq-wrong')) ok++;
      }
    });
    var ar = _isArTm();
    scorePill.hidden = false;
    scorePill.textContent = (ar ? 'النتيجة: ' : 'Score: ') + ok + '/' + total;
    _applyModalPager();
    if (done === total && total > 0) {
      _showModalSummary(false);
    }
  }

  function _showModalSummary(scrollToSummary) {
    if (!_qmEl) return;
    var sumEl = _qmEl.querySelector('#cs-qm-summary');
    var paper = _qmEl.querySelector('#cs-qm-out .cq-paper');
    if (!sumEl || !paper) return;
    var items = paper.querySelectorAll('.cq-item');
    var total = items.length;
    if (!total) return;
    var done = 0, ok = 0, firstWrongIdx = -1;
    items.forEach(function (it, idx) {
      if (it.classList.contains('cq-done')) {
        done++;
        if (!it.classList.contains('cq-timed-out') && !it.querySelector('.cq-opt.cq-wrong')) {
          ok++;
        } else if (firstWrongIdx < 0) {
          firstWrongIdx = idx;
        }
      } else if (firstWrongIdx < 0) {
        firstWrongIdx = idx;
      }
    });
    var pct = Math.round((ok / total) * 100);
    var ar = _isArTm();
    sumEl.hidden = false;
    sumEl.innerHTML = [
      '<div class="cs-qm-sum-head">',
      '  <div><div class="cs-qm-sum-kicker">' + (ar ? 'ملخص الاختبار' : 'Quiz Summary') + '</div>',
      '  <div class="cs-qm-sum-score">' + ok + ' / ' + total + ' <span>(' + pct + '%)</span></div></div>',
      '  <div class="cs-qm-sum-stat">' + (ar ? ('تمت الإجابة: ' + done + ' من ' + total) : ('Answered ' + done + ' of ' + total)) + '</div>',
      '</div>',
      '<div class="cs-qm-sum-actions">',
      (firstWrongIdx >= 0 ? '  <button type="button" class="btn cs-qm-sum-review">' + (ar ? '🔍 مراجعة الأخطاء' : '🔍 Review Mistakes') + '</button>' : ''),
      '  <button type="button" class="btn primary cs-qm-sum-retake">' + (ar ? '↻ اختبار جديد' : '↻ New Quiz Setup') + '</button>',
      (_qmState.lastRegId >= 0 ? '  <button type="button" class="btn cs-qm-sum-cbt">💻 ' + (ar ? 'افتح في محاكي CBT' : 'Open in CBT Mode') + '</button>' : ''),
      '</div>'
    ].join('');

    var revBtn = sumEl.querySelector('.cs-qm-sum-review');
    if (revBtn) {
      revBtn.addEventListener('click', function () {
        _qmState.showAll = false;
        _goModalQuestion(firstWrongIdx);
      });
    }
    sumEl.querySelector('.cs-qm-sum-retake').addEventListener('click', function () {
      _switchModalView('setup');
      var stBtn = _qmEl.querySelector('#cs-qm-start-btn');
      if (stBtn) stBtn.focus();
    });
    var cbtBtn = sumEl.querySelector('.cs-qm-sum-cbt');
    if (cbtBtn) {
      cbtBtn.addEventListener('click', function () {
        var rid = _qmState.lastRegId;
        window.closeChapterQuizModal();
        window.csLaunchRegisteredCBT(rid);
      });
    }
    if (scrollToSummary && sumEl.scrollIntoView) {
      try { sumEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_s) {}
    }
  }

  window.openChapterQuizModal = function (openerEl) {
    _qmOpener = openerEl || document.activeElement || document.getElementById('headerQuizBtn');
    _discoverModalContext(openerEl);
    var modal = _ensureQuizModal();
    if (!modal) return;
    _populateModalSetup();
    _switchModalView('setup');
    modal.inert = false;
    modal.removeAttribute('inert');
    modal.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    setTimeout(function () {
      if (window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function' &&
          document.documentElement && document.documentElement.classList.contains('device-tv')) {
        window.CSTvNav.focusFirstInScope();
      } else {
        var startBtn = modal.querySelector('#cs-qm-start-btn');
        if (startBtn) startBtn.focus();
      }
    }, 40);
  };

  window.closeChapterQuizModal = function () {
    clearCqTimer();
    if (!_qmEl) return;
    _qmEl.classList.remove('show');
    _qmEl.inert = true;
    _qmEl.setAttribute('inert', '');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    if (_qmOpener && typeof _qmOpener.focus === 'function' && document.body.contains(_qmOpener)) {
      try { _qmOpener.focus(); } catch (_f) {}
    }
  };

  document.addEventListener('clipsat:cq-pick', function (ev) {
    var d = (ev && ev.detail) || {};
    if (d.item && d.item.closest && d.item.closest('#cs-quiz-modal')) {
      _syncModalScoreAndSummary();
    }
  });

  document.addEventListener('clipsat:quiz-ready', function (ev) {
    if (!ev || !ev.detail) return;
    var detail = ev.detail;
    var regId = _injectCBTLaunchButton(detail);
    var isTeacherWeb = !window.STANDALONE_ANDROID && Boolean(document.body && document.body.classList.contains('tm-on'));
    if (_qmEl && detail.outEl && detail.outEl.id === 'cs-qm-out') {
      _qmState.lastRegId = regId;
      var goCbt = Boolean(_qmState.pendingCBT);
      _qmState.pendingCBT = false;
      if (goCbt && regId >= 0) {
        detail.outEl.innerHTML = '';
        window.closeChapterQuizModal();
        window.csLaunchRegisteredCBT(regId);
        return;
      }
      _qmState.curQ = 0;
      _syncModalScoreAndSummary();
      return;
    }
    var src = String(detail.source || '');
    var isGeneratedQuiz = src === 'genChapterQuiz' || src === 'genTest-bank' || src === 'genTest-legacy' || src === 'genTest-ai';
    if (window.STANDALONE_ANDROID && isGeneratedQuiz && regId >= 0) {
      if (detail.outEl) {
        var ar = _isArTm();
        var count = Array.isArray(detail.questions) ? detail.questions.length : 0;
        detail.outEl.innerHTML = '';
        var bar = document.createElement('div');
        bar.className = 'cs-cbt-launched-bar no-print';
        var msg = document.createElement('span');
        msg.className = 'cs-cbt-launched-msg';
        msg.textContent = ar
          ? ('💻 تم فتح الاختبار في محاكي CBT (' + count + ' أسئلة)')
          : ('💻 Quiz opened in CBT Mode (' + count + ' questions)');
        var reopen = document.createElement('button');
        reopen.type = 'button';
        reopen.className = 'cs-open-cbt-btn';
        reopen.textContent = ar ? 'إعادة فتح CBT' : 'Reopen CBT';
        reopen.addEventListener('click', function () {
          window.csLaunchRegisteredCBT(regId);
        });
        bar.appendChild(msg);
        bar.appendChild(reopen);
        detail.outEl.appendChild(bar);
      }
      window.csLaunchRegisteredCBT(regId);
    }
  });

  function init() {
    ensureQuizAtEndOfLessons();
    injectTimerSelectors();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 300);
  }
  document.addEventListener('clipsat:view-change', function () {
    setTimeout(function () {
      ensureQuizAtEndOfLessons();
      injectTimerSelectors();
    }, 300);
  });
  document.addEventListener('clipsat:chapter-change', function () {
    setTimeout(function () {
      ensureQuizAtEndOfLessons();
      injectTimerSelectors();
    }, 400);
  });
})();

/* ─────────────────────────────────────────────── */

/* ═══ ClipSAT Interactive Activities Engine v1.0 ═══ */
