(function () {
  function _isArTm() {
    return (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar');
  }

  /* Time options: [label, seconds] */
  var TIME_OPTS = [
    ['No limit', 0],
    ['5 min', 300],
    ['10 min', 600],
    ['15 min', 900],
    ['20 min', 1200],
    ['30 min', 1800],
    ['45 min', 2700],
    ['1 hour', 3600],
    ['1.5 h', 5400],
    ['2 hours', 7200]
  ];
  var TIME_OPTS_AR = [
    ['بدون وقت', 0],
    ['5 دقائق', 300],
    ['10 دقائق', 600],
    ['15 دقيقة', 900],
    ['20 دقيقة', 1200],
    ['30 دقيقة', 1800],
    ['45 دقيقة', 2700],
    ['ساعة', 3600],
    ['ساعة ونصف', 5400],
    ['ساعتان', 7200]
  ];

  /* Inject selector into every quiz bar */
  function injectTimerSelectors() {
    var ar = _isArTm();
    var opts = ar ? TIME_OPTS_AR : TIME_OPTS;
    document.querySelectorAll('.ch-quiz-bar').forEach(function (bar) {
      if (bar.querySelector('.cq-time-sel-wrap')) return; /* already done */
      var wrap = document.createElement('label');
      wrap.className = 'cq-time-sel-wrap';
      wrap.innerHTML = ar ? 'المؤقت ' : 'Timer ';
      var sel = document.createElement('select');
      sel.className = 'cq-timer-sel';
      opts.forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o[1];
        opt.textContent = o[0];
        sel.appendChild(opt);
      });
      wrap.appendChild(sel);
      /* insert before the Generate button (btn is nested inside
         .ch-quiz-controls, not a direct child of bar, so insert
         relative to its real parent) */
      var btn = bar.querySelector('.cq-btn');
      if (btn && btn.parentNode) btn.parentNode.insertBefore(wrap, btn);
      else bar.appendChild(wrap);
    });
  }

  /* Active timer state */
  var _cqTimer = null;  /* interval */
  var _cqSecs = 0;
  var _cqTotal = 0;

  function clearCqTimer() {
    if (_cqTimer) { clearInterval(_cqTimer); _cqTimer = null; }
  }

  function startCqTimer(out, secs) {
    clearCqTimer();
    _cqSecs = secs;
    _cqTotal = secs;

    /* Build timer bar at the top of the quiz output */
    var arT = _isArTm();
    var bar = document.createElement('div');
    bar.className = 'cq-timer-bar';
    bar.id = 'cq-active-timer';
    bar.innerHTML = '<span>&#9201; ' + (arT ? 'الوقت المتبقي:' : 'Time remaining:') + '</span>'
      + '<span class="cq-timer-digits" id="cq-tdigits"></span>'
      + '<div class="cq-timer-track"><div class="cq-timer-fill" id="cq-tfill" style="width:100%"></div></div>';
    var paper = out.querySelector('.cq-paper');
    if (paper) paper.insertBefore(bar, paper.firstChild);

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
        /* auto-lock: mark all unanswered items as timed-out (0 credit) */
        out.querySelectorAll('.cq-item:not(.cq-done)').forEach(function (item) {
          item.classList.add('cq-done', 'cq-timed-out');
          var ans=parseInt(item.getAttribute('data-ans'),10);
          var opts=item.querySelectorAll('.cq-opt');
          if(opts[ans]) opts[ans].classList.add('cq-correct');
          item.querySelectorAll('.cq-opt').forEach(function(o){
            o.style.pointerEvents='none';
            o.setAttribute('aria-disabled','true');
            if(o.tagName==='BUTTON') o.disabled=true;
          });
          var sol=item.querySelector('.cq-sol-box');
          if(sol) sol.style.display='block';
        });
        if (tbar) { tbar.style.background = '#7f1d1d'; tbar.innerHTML = '<span>&#9201; ' + (arT ? 'انتهى الوقت! تم إنهاء الاختبار تلقائياً.' : "Time's up! Exam auto-submitted.") + '</span>'; }
        /* recalculate score — unanswered timed-out items receive 0 credit */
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
      }
    }
    tick(); /* immediate first tick display */
    _cqTimer = setInterval(tick, 1000);
  }

  /* Subscribe to clipsat:quiz-start to start timer after rendering */
  document.addEventListener('clipsat:quiz-start', function (ev) {
    clearCqTimer();
    var d = (ev && ev.detail) || {};
    var btn = d.btn;
    if (!btn) return;
    var bar = btn.closest('.ch-quiz-bar');
    var sel = bar && bar.querySelector('.cq-timer-sel');
    var secs = sel ? parseInt(sel.value, 10) : 0;
    if (secs > 0) {
      var wrap = d.wrap || btn.closest('.ch-quiz-wrap');
      var out = d.out || (wrap && wrap.querySelector('.cq-out'));
      if (out) {
        setTimeout(function () { startCqTimer(out, secs); }, 600);
      }
    }
  });

  /* Ensure Chapter Quiz is always positioned at the very end of each lesson */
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
    if (typeof window.openCustomCBT === 'function') {
      window.openCustomCBT(cfg);
    } else if (typeof window._ensureMockExam === 'function') {
      window._ensureMockExam().then(function () {
        if (typeof window.openCustomCBT === 'function') window.openCustomCBT(cfg);
      });
    }
  };

  function _injectCBTLaunchButton(detail) {
    if (!detail || !detail.outEl || !Array.isArray(detail.questions) || !detail.questions.length) return;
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
    btn.innerHTML = '💻 ' + (ar ? 'حل في محاكي CBT' : (isFullExam ? 'Take Exam in CBT Mode' : 'Open in CBT Mode'));
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      window.csLaunchRegisteredCBT(regId);
    });

    var cqHead = outEl.querySelector('.cq-head');
    if (cqHead) {
      var cqBtnGroup = cqHead.querySelector('div');
      if (cqBtnGroup) cqBtnGroup.insertBefore(btn, cqBtnGroup.firstChild);
      else cqHead.appendChild(btn);
      return;
    }
    var tgHead = outEl.querySelector('.tg-head');
    if (tgHead) {
      tgHead.appendChild(btn);
      return;
    }
    var fepActions = outEl.querySelector('.fep-actions-bar');
    if (fepActions) {
      fepActions.insertBefore(btn, fepActions.firstChild);
      return;
    }
    var fepPaper = outEl.querySelector('.full-exam-paper');
    if (fepPaper) {
      var bar = document.createElement('div');
      bar.className = 'fep-actions-bar cs-cbt-inject-bar no-print';
      bar.appendChild(btn);
      fepPaper.insertBefore(bar, fepPaper.firstChild);
      return;
    }
    var fallbackBar = document.createElement('div');
    fallbackBar.className = 'cs-cbt-inject-bar no-print';
    fallbackBar.appendChild(btn);
    outEl.insertBefore(fallbackBar, outEl.firstChild);
  }

  document.addEventListener('clipsat:quiz-ready', function (ev) {
    if (ev && ev.detail) _injectCBTLaunchButton(ev.detail);
  });

  /* Run on load + after every showView and goChapter (navigation) */
  function init() {
    ensureQuizAtEndOfLessons();
    injectTimerSelectors();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 300);
  }
  /* Re-inject after view and chapter changes via custom events */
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
