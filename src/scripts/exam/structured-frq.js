/* Multi-Part Structured Free-Response & Proof Engine (Wave 3 — WP-38).
   Supports AP Section II, Cambridge IGCSE 0580 / 0606 / AS & A-Level 9709,
   Edexcel 4MA1, IB Math AA/AI SL & HL (Section A, Section B, Paper 3),
   and Olympiad Stage-2 Deductive Proof items.
   Zero dynamic code evaluation (strictly CSP-safe). Exposes window.CSStructuredFRQ + CommonJS export. */
(function (root) {
  'use strict';

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseNumericValue(raw) {
    if (raw == null) return NaN;
    var s = String(raw)
      .trim()
      .replace(/\\[()\[\]]/g, '')
      .replace(/\$/g, '')
      .replace(/[−–—]/g, '-')
      .replace(/,/g, '')
      .trim();
    if (!s) return NaN;
    if (/^[+-]?\d+(?:\.\d+)?\s*\/\s*[+-]?\d+(?:\.\d+)?$/.test(s)) {
      var sp = s.split('/');
      var num = parseFloat(sp[0]);
      var den = parseFloat(sp[1]);
      return den !== 0 && !isNaN(num) && !isNaN(den) ? num / den : NaN;
    }
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) {
      return parseFloat(s);
    }
    return NaN;
  }

  function checkPartAnswer(userVal, part, checker) {
    var u = String(userVal == null ? '' : userVal).trim();
    var exp = part && part.answer != null ? String(part.answer).trim() : '';
    if (!u || !exp) return false;

    var eqFn =
      (checker && typeof checker.equivalent === 'function' && checker.equivalent) ||
      (root.ClipSATAnswerCheck && typeof root.ClipSATAnswerCheck.equivalent === 'function' && root.ClipSATAnswerCheck.equivalent) ||
      null;

    if (eqFn) {
      try {
        if (eqFn(u, exp)) return true;
      } catch (_e) {}
    }

    var tol = part && typeof part.tolerances === 'number' && part.tolerances >= 0 ? part.tolerances : 1e-3;
    var uNum = parseNumericValue(u);
    var eNum = parseNumericValue(exp);
    if (!isNaN(uNum) && !isNaN(eNum) && Math.abs(uNum - eNum) <= Math.max(tol, 1e-6)) {
      return true;
    }

    return u.toLowerCase().replace(/\s+/g, '') === exp.toLowerCase().replace(/\s+/g, '');
  }

  function computeTotalMarks(q) {
    if (!q) return 1;
    if (Array.isArray(q.parts) && q.parts.length) {
      var sum = 0;
      for (var i = 0; i < q.parts.length; i++) {
        sum += Number(q.parts[i].marks) || 1;
      }
      return sum > 0 ? sum : Number(q.marks) || 1;
    }
    return Number(q.marks) || 1;
  }

  function gradeStructuredResponse(q, state, checker) {
    var parts = (q && Array.isArray(q.parts)) ? q.parts : [];
    var totalMarks = computeTotalMarks(q);
    var partInputs = (state && state.partInputs) || {};
    var checkedCriteria = (state && state.checkedCriteria) || {};
    var awardedMarks = 0;
    var partResults = [];

    for (var pi = 0; pi < parts.length; pi++) {
      var pt = parts[pi];
      var pMarks = Number(pt.marks) || 1;
      var uVal = partInputs[pi] != null ? String(partInputs[pi]) : '';
      var autoCorrect = pt.answer ? checkPartAnswer(uVal, pt, checker) : false;
      var scheme = Array.isArray(pt.markScheme) ? pt.markScheme : [];
      var rubricSum = 0;
      var anyManualCheck = false;

      for (var ci = 0; ci < scheme.length; ci++) {
        var key = pi + ':' + ci;
        if (checkedCriteria[key]) {
          anyManualCheck = true;
          rubricSum += Number(scheme[ci].marks) || 1;
        }
      }

      var earned = 0;
      if (anyManualCheck) {
        earned = Math.min(pMarks, rubricSum);
      } else if (autoCorrect) {
        earned = pMarks;
      }

      awardedMarks += earned;
      partResults.push({
        index: pi,
        label: pt.label || '(' + String.fromCharCode(97 + pi) + ')',
        maxMarks: pMarks,
        earnedMarks: earned,
        autoCorrect: autoCorrect,
        userAnswer: uVal,
        expectedAnswer: pt.answer || ''
      });
    }

    awardedMarks = Math.min(totalMarks, awardedMarks);
    return {
      awardedMarks: awardedMarks,
      totalMarks: totalMarks,
      ratio: totalMarks > 0 ? awardedMarks / totalMarks : 0,
      isFullCredit: awardedMarks >= totalMarks,
      isPassingCredit: totalMarks > 0 ? (awardedMarks / totalMarks) >= 0.6 : false,
      parts: partResults
    };
  }

  function _pickText(enText, arText, langMode) {
    if (langMode === 'ar' && arText) return arText;
    if (langMode === 'both' && arText && enText && arText !== enText) {
      return '<span class="q-lang-ar" dir="rtl" style="display:block;margin-bottom:4px">' + arText + '</span>'
        + '<span class="q-lang-en" dir="ltr" style="display:block;color:var(--muted,#475569);font-size:.92em">' + enText + '</span>';
    }
    return enText || arText || '';
  }

  var _renderedQuestions = {};
  var _activeParts = {};
  var _showAllParts = {};

  function _isPartAnswered(st, pIdx) {
    if (!st || typeof st !== 'object') return false;
    var val = st.partInputs && st.partInputs[pIdx];
    if (val != null && String(val).trim().length > 0) return true;
    var cc = st.checkedCriteria || {};
    var prefix = pIdx + ':';
    var keys = Object.keys(cc);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf(prefix) === 0 && cc[keys[i]]) return true;
    }
    return false;
  }

  function _notifyRefit() {
    if (typeof root !== 'undefined' && typeof root.__csRefitCBT === 'function') {
      try { root.__csRefitCBT(); } catch (_e) {}
    }
  }

  function renderCBTWidget(q, qIdx, savedState, opts) {
    _renderedQuestions[qIdx] = q;
    opts = opts || {};
    var langMode = opts.lang || 'en';
    var fmtFn = opts.formatMath || function (s) { return s; };
    var parts = (q && Array.isArray(q.parts)) ? q.parts : [];
    var st = (savedState && typeof savedState === 'object') ? savedState : { partInputs: {}, checkedCriteria: {}, notes: '' };
    var pInputs = st.partInputs || {};
    var cChecks = st.checkedCriteria || {};
    var totalM = computeTotalMarks(q);
    var isAr = (langMode === 'ar');
    var multi = parts.length > 1;
    var activeP = (typeof _activeParts[qIdx] === 'number' && _activeParts[qIdx] >= 0 && _activeParts[qIdx] < parts.length) ? _activeParts[qIdx] : 0;
    _activeParts[qIdx] = activeP;
    var showAll = Boolean(_showAllParts[qIdx]);

    var isAP = /^ap(ab|bc|pc|stats)\b/i.test(String(q.id || '')) || /\bAP\b/i.test(String(q.course || ''));
    var unitSing = isAr ? ' نقطة' : (isAP ? ' pt' : ' mark');
    var unitPlur = isAr ? ' نقاط' : (isAP ? ' pts' : ' marks');
    var calcPill = (typeof q.calc === 'boolean')
      ? '<span class="cs-sfrq-calc-pill ' + (q.calc ? 'is-calc' : 'is-nocalc') + '">'
        + (q.calc ? (isAr ? '🖩 آلة حاسبة' : '🖩 Calc') : (isAr ? '🚫 بدون حاسبة' : '🚫 No Calc')) + '</span>'
      : '';
    var html = '<div class="cs-sfrq-widget' + (multi ? ' is-multi' : '') + (showAll ? ' is-all-parts' : '') + '" data-qidx="' + qIdx + '" data-total-marks="' + totalM + '" data-active-part="' + activeP + '">';
    html += '<div class="cs-sfrq-hdr">'
      + '<div class="cs-sfrq-hdr-left"><span class="cs-sfrq-title">'
      + (q.type === 'proof' ? (isAr ? 'برهان مهيكل' : 'Structured Proof') : (isAr ? 'سؤال متعدد الفقرات' : 'Multi-Part Question'))
      + ' · [' + totalM + (totalM === 1 ? unitSing : unitPlur) + ']</span>' + calcPill + '</div>'
      + '<div class="cs-sfrq-hdr-actions">'
      + '<button type="button" class="cbt-nav-btn cs-sfrq-toggle-ms" onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.toggleRubric(' + qIdx + ')">'
      + (isAr ? '📋 سلم التصحيح' : '📋 Rubric') + '</button>'
      + '<button type="button" class="cbt-nav-btn cs-sfrq-scratch-btn" aria-expanded="false" onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.toggleScratchpad(' + qIdx + ')">'
      + (isAr ? '✏️ مسودة' : '✏️ Scratchpad') + '</button>'
      + (root.STANDALONE_ANDROID ? '' : ('<button type="button" class="cbt-nav-btn cs-sfrq-ai-btn" onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.requestAIRubricCheck(' + qIdx + ')">' + (isAr ? '🤖 فحص AI' : '🤖 AI Check') + '</button>'))
      + '</div></div>';

    if (multi) {
      html += '<div class="cs-sfrq-part-bar" role="tablist" aria-label="' + (isAr ? 'فقرات السؤال' : 'Question parts') + '">'
        + '<div class="cs-sfrq-part-tabs">';
      for (var ti = 0; ti < parts.length; ti++) {
        var tPt = parts[ti];
        var tLbl = escHtml(tPt.label || '(' + String.fromCharCode(97 + ti) + ')');
        var tMarks = Number(tPt.marks) || 1;
        var tAns = _isPartAnswered(st, ti);
        var tAct = !showAll && ti === activeP;
        html += '<button type="button" role="tab" class="cs-sfrq-part-tab' + (tAct ? ' is-active' : '') + (tAns ? ' is-answered' : '') + '" '
          + 'data-qidx="' + qIdx + '" data-pidx="' + ti + '" aria-selected="' + (tAct ? 'true' : 'false') + '" '
          + 'onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.selectPart(' + qIdx + ',' + ti + ')">'
          + '<span class="cs-sfrq-tab-lbl">' + tLbl + '</span>'
          + '<span class="cs-sfrq-tab-m">[' + tMarks + ']</span>'
          + '<span class="cs-sfrq-tab-ok" aria-hidden="true">✓</span>'
          + '</button>';
      }
      html += '</div>'
        + '<div class="cs-sfrq-step-nav">'
        + '<button type="button" class="cs-sfrq-step-btn cs-sfrq-prev-part" aria-label="' + (isAr ? 'الفقرة السابقة' : 'Previous part') + '" '
        + (showAll || activeP <= 0 ? 'disabled ' : '')
        + 'onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.stepPart(' + qIdx + ',-1)">' + (isAr ? '›' : '‹') + '</button>'
        + '<button type="button" class="cs-sfrq-step-btn cs-sfrq-next-part" aria-label="' + (isAr ? 'الفقرة التالية' : 'Next part') + '" '
        + (showAll || activeP >= parts.length - 1 ? 'disabled ' : '')
        + 'onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.stepPart(' + qIdx + ',1)">' + (isAr ? '‹' : '›') + '</button>'
        + '<button type="button" class="cs-sfrq-step-btn cs-sfrq-all-btn' + (showAll ? ' is-active' : '') + '" '
        + 'aria-pressed="' + (showAll ? 'true' : 'false') + '" '
        + 'onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.toggleAllParts(' + qIdx + ')">' + (isAr ? 'الكل' : 'All') + '</button>'
        + '</div></div>';
    }

    html += '<div class="cs-sfrq-parts-list">';
    for (var pi = 0; pi < parts.length; pi++) {
      var pt = parts[pi];
      var lbl = escHtml(pt.label || '(' + String.fromCharCode(97 + pi) + ')');
      var pMarks = Number(pt.marks) || 1;
      var pPrompt = _pickText(pt.prompt || '', pt.prompt_ar || '', langMode);
      var curVal = pInputs[pi] != null ? String(pInputs[pi]) : '';
      var isProofInput = (pt.inputType === 'proof' || pt.inputType === 'text');
      var isVisiblePart = !multi || showAll || pi === activeP;

      html += '<div class="cs-sfrq-part' + (isVisiblePart ? ' is-active-part' : ' is-part-hidden') + '" data-part-idx="' + pi + '">'
        + '<div class="cs-sfrq-part-head">'
        + '<div class="cs-sfrq-part-prompt"><strong class="cs-sfrq-part-lbl">' + lbl + '</strong>' + fmtFn(pPrompt) + '</div>'
        + '<span class="cs-sfrq-part-marks">[' + pMarks + (pMarks === 1 ? (isAr ? ' درجة' : ' mark') : (isAr ? ' درجات' : ' marks')) + ']</span>'
        + '</div>';

      if (isProofInput) {
        html += '<textarea class="cs-sfrq-input is-area" data-qidx="' + qIdx + '" data-pidx="' + pi + '" rows="2" '
          + 'placeholder="' + (isAr ? 'اكتب خطوات الاستنتاج والنتيجة النهائية...' : 'Write your deductive step & final expression...') + '" '
          + 'oninput="window.CSStructuredFRQ&&window.CSStructuredFRQ.onPartInput(' + qIdx + ',' + pi + ',this.value)">'
          + escHtml(curVal) + '</textarea>';
      } else {
        html += '<div class="cs-sfrq-ans-row">'
          + '<label class="cs-sfrq-ans-lbl">' + (isAr ? 'الإجابة:' : 'Answer:') + '</label>'
          + '<input type="text" class="cs-sfrq-input" data-qidx="' + qIdx + '" data-pidx="' + pi + '" value="' + escHtml(curVal) + '" '
          + 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" '
          + 'placeholder="' + (pt.inputType === 'numeric' ? 'e.g. 12 or 7/4' : 'e.g. 2x + 3 or 5/2') + '" '
          + 'oninput="window.CSStructuredFRQ&&window.CSStructuredFRQ.onPartInput(' + qIdx + ',' + pi + ',this.value)">'
          + '</div>';
      }

      var scheme = Array.isArray(pt.markScheme) ? pt.markScheme : [];
      if (scheme.length) {
        html += '<div class="cs-sfrq-rubric" id="cs-sfrq-rubric-' + qIdx + '-' + pi + '" style="display:none">'
          + '<div class="cs-sfrq-rubric-hdr">'
          + (isAr ? 'معايير التصحيح الجزئي (حدد الخطوات التي أنجزتها):' : 'Official Partial-Credit Mark Scheme (check earned steps):') + '</div>';
        for (var ci = 0; ci < scheme.length; ci++) {
          var crit = scheme[ci];
          var cKey = pi + ':' + ci;
          var isChk = !!cChecks[cKey];
          var critText = _pickText(crit.criterion || '', crit.criterion_ar || '', langMode);
          var badgeCls = /^M/i.test(crit.code) ? 'is-m' : (/^A/i.test(crit.code) ? 'is-a' : 'is-b');
          html += '<label class="cs-sfrq-crit-row">'
            + '<input type="checkbox" class="cs-sfrq-crit-cb" data-qidx="' + qIdx + '" data-pidx="' + pi + '" data-cidx="' + ci + '" '
            + (isChk ? 'checked ' : '')
            + 'onchange="window.CSStructuredFRQ&&window.CSStructuredFRQ.onToggleCriterion(' + qIdx + ',' + pi + ',' + ci + ',this.checked)">'
            + '<span class="cs-sfrq-crit-code ' + badgeCls + '">[' + escHtml(crit.code) + ']</span>'
            + '<span class="cs-sfrq-crit-txt">' + fmtFn(critText) + ' <em>(' + (Number(crit.marks) || 1) + 'm)</em></span>'
            + '</label>';
        }
        html += '</div>';
      }
      html += '</div>';
    }
    html += '</div>';

    // Collapsible inline HTML5 Scratchpad Canvas (collapsed by default so multi-part questions fit 1 screen)
    html += '<div class="cs-sfrq-scratch-wrap" id="cs-sfrq-scratch-' + qIdx + '" hidden>'
      + '<div class="cs-sfrq-scratch-hdr">'
      + '<span>✏️ ' + (isAr ? 'مسودة الحل اليدوي:' : 'Working Scratchpad:') + '</span>'
      + '<div class="cs-sfrq-scratch-acts">'
      + '<button type="button" class="cbt-nav-btn" onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.clearCanvas(' + qIdx + ')">' + (isAr ? 'مسح' : 'Clear') + '</button>'
      + '<button type="button" class="cbt-nav-btn" onclick="window.CSStructuredFRQ&&window.CSStructuredFRQ.toggleScratchpad(' + qIdx + ',false)">✕</button>'
      + '</div></div>'
      + '<canvas id="cs-sfrq-canvas-' + qIdx + '" class="cs-sfrq-canvas" width="640" height="130"></canvas>'
      + '</div>';

    html += '<div id="cs-sfrq-ai-feedback-' + qIdx + '" class="cs-sfrq-ai-fb" style="display:none"></div>';
    html += '</div>';
    return html;
  }

  function bindCanvases(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return;
    var canvases = container.querySelectorAll('.cs-sfrq-canvas');
    canvases.forEach(function (cv) {
      if (cv.getAttribute('data-bound') === '1') return;
      cv.setAttribute('data-bound', '1');
      var ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return;
      var drawing = false;
      function ptPos(e) {
        var r = cv.getBoundingClientRect();
        var scaleX = r.width > 0 ? cv.width / r.width : 1;
        var scaleY = r.height > 0 ? cv.height / r.height : 1;
        return { x: (e.clientX - r.left) * scaleX, y: (e.clientY - r.top) * scaleY };
      }
      cv.addEventListener('pointerdown', function (e) {
        drawing = true;
        cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
        var p = ptPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#1e3a8a';
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drawing) return;
        var p = ptPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        cv.setAttribute('data-dirty', '1');
      });
      function stop() { drawing = false; }
      cv.addEventListener('pointerup', stop);
      cv.addEventListener('pointercancel', stop);
    });
  }

  function clearCanvas(qIdx) {
    if (typeof document === 'undefined') return;
    var cv = document.getElementById('cs-sfrq-canvas-' + qIdx);
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    cv.removeAttribute('data-dirty');
  }

  function _syncPartView(qIdx) {
    if (typeof document === 'undefined') return;
    var qEl = document.getElementById('mock-q-' + qIdx) || document;
    var widget = qEl.querySelector('.cs-sfrq-widget[data-qidx="' + qIdx + '"]');
    if (!widget) return;
    var parts = widget.querySelectorAll('.cs-sfrq-part');
    if (parts.length <= 1) return;
    var showAll = Boolean(_showAllParts[qIdx]);
    var cur = Math.max(0, Math.min(parts.length - 1, _activeParts[qIdx] || 0));
    _activeParts[qIdx] = cur;
    widget.setAttribute('data-active-part', String(cur));
    widget.classList.toggle('is-all-parts', showAll);

    parts.forEach(function (el, idx) {
      var vis = showAll || idx === cur;
      el.classList.toggle('is-active-part', vis);
      el.classList.toggle('is-part-hidden', !vis);
    });
    widget.querySelectorAll('.cs-sfrq-part-tab').forEach(function (tab, idx) {
      var act = !showAll && idx === cur;
      tab.classList.toggle('is-active', act);
      tab.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    var prevBtn = widget.querySelector('.cs-sfrq-prev-part');
    var nextBtn = widget.querySelector('.cs-sfrq-next-part');
    var allBtn = widget.querySelector('.cs-sfrq-all-btn');
    if (prevBtn) prevBtn.disabled = showAll || cur <= 0;
    if (nextBtn) nextBtn.disabled = showAll || cur >= parts.length - 1;
    if (allBtn) {
      allBtn.classList.toggle('is-active', showAll);
      allBtn.setAttribute('aria-pressed', showAll ? 'true' : 'false');
    }
    _notifyRefit();
  }

  function selectPart(qIdx, pIdx) {
    _showAllParts[qIdx] = false;
    _activeParts[qIdx] = Number(pIdx) || 0;
    _syncPartView(qIdx);
  }

  function stepPart(qIdx, delta) {
    var cur = typeof _activeParts[qIdx] === 'number' ? _activeParts[qIdx] : 0;
    _showAllParts[qIdx] = false;
    _activeParts[qIdx] = cur + (Number(delta) || 0);
    _syncPartView(qIdx);
  }

  function toggleAllParts(qIdx, forceAll) {
    _showAllParts[qIdx] = typeof forceAll === 'boolean' ? forceAll : !Boolean(_showAllParts[qIdx]);
    _syncPartView(qIdx);
  }

  function toggleScratchpad(qIdx, forceOpen) {
    if (typeof document === 'undefined') return;
    var wrap = document.getElementById('cs-sfrq-scratch-' + qIdx);
    if (!wrap) return;
    var next = typeof forceOpen === 'boolean' ? forceOpen : Boolean(wrap.hidden);
    wrap.hidden = !next;
    var qEl = document.getElementById('mock-q-' + qIdx) || document;
    var btn = qEl.querySelector('.cs-sfrq-scratch-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', next ? 'true' : 'false');
      btn.classList.toggle('is-active', next);
    }
    if (next) bindCanvases(wrap);
    _notifyRefit();
  }

  function toggleRubric(qIdx, forceShow) {
    if (typeof document === 'undefined') return;
    var qEl = document.getElementById('mock-q-' + qIdx) || document;
    var boxes = qEl.querySelectorAll('[id^="cs-sfrq-rubric-' + qIdx + '-"]');
    boxes.forEach(function (el) {
      var show = typeof forceShow === 'boolean' ? forceShow : (el.style.display === 'none');
      el.style.display = show ? 'block' : 'none';
    });
    _notifyRefit();
  }

  // Live state bridge into CBT _answers[qIdx]
  var _stateStore = {};
  var _onChangeHook = null;

  function setOnChangeHook(fn) {
    _onChangeHook = fn;
  }

  function resetStore() {
    _stateStore = {};
    _activeParts = {};
    _showAllParts = {};
  }

  function getState(qIdx) {
    if (!_stateStore[qIdx]) {
      _stateStore[qIdx] = { partInputs: {}, checkedCriteria: {} };
    }
    return _stateStore[qIdx];
  }

  function _syncPartTabBadge(qIdx, pIdx) {
    if (typeof document === 'undefined') return;
    var qEl = document.getElementById('mock-q-' + qIdx) || document;
    var tab = qEl.querySelector('.cs-sfrq-part-tab[data-pidx="' + pIdx + '"]');
    if (tab) {
      tab.classList.toggle('is-answered', _isPartAnswered(getState(qIdx), pIdx));
    }
  }

  function onPartInput(qIdx, pIdx, val) {
    var st = getState(qIdx);
    st.partInputs[pIdx] = val;
    _syncPartTabBadge(qIdx, pIdx);
    if (typeof _onChangeHook === 'function') _onChangeHook(qIdx, st);
  }

  function onToggleCriterion(qIdx, pIdx, cIdx, checked) {
    var st = getState(qIdx);
    var k = pIdx + ':' + cIdx;
    if (checked) st.checkedCriteria[k] = true;
    else delete st.checkedCriteria[k];
    _syncPartTabBadge(qIdx, pIdx);
    if (typeof _onChangeHook === 'function') _onChangeHook(qIdx, st);
  }

  function isStateAnswered(st) {
    if (!st || typeof st !== 'object') return false;
    var pi = st.partInputs || {};
    var keys = Object.keys(pi);
    for (var i = 0; i < keys.length; i++) {
      if (String(pi[keys[i]] || '').trim().length > 0) return true;
    }
    return Object.keys(st.checkedCriteria || {}).length > 0;
  }

  function requestAIRubricCheck(qIdx) {
    if (typeof document === 'undefined') return;
    var fb = document.getElementById('cs-sfrq-ai-feedback-' + qIdx);
    var st = getState(qIdx);
    var q = _renderedQuestions[qIdx] || null;
    var stemCtx = q ? String(q.text || q.q || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400) : '';
    var schemeCtx = '';
    if (q && Array.isArray(q.parts)) {
      schemeCtx = q.parts.map(function (pt, idx) {
        var lbl = pt.label || '(' + String.fromCharCode(97 + idx) + ')';
        var crits = Array.isArray(pt.markScheme) ? pt.markScheme.map(function (c) {
          return '[' + c.code + '] ' + (c.criterion || '');
        }).join('; ') : '';
        return lbl + ' ' + String(pt.prompt || '').slice(0, 140) + (crits ? ' | Rubric: ' + crits : '');
      }).join(' || ').slice(0, 700);
    }
    var summaryParts = Object.keys(st.partInputs || {}).map(function (k) {
      return 'Part ' + (Number(k) + 1) + ': ' + st.partInputs[k];
    }).join('; ');
    toggleRubric(qIdx, true);
    if (!root.STANDALONE_ANDROID && typeof root.openChatWith === 'function') {
      var prompt = 'Please grade my multi-part structured working against [M1]/[A1]/[B1] criteria.'
        + (stemCtx ? '\nQuestion: ' + stemCtx : '')
        + (schemeCtx ? '\nParts & Mark Scheme: ' + schemeCtx : '')
        + '\nMy working: ' + (summaryParts || '(see my steps)');
      root.openChatWith(prompt);
      return;
    }
    if (fb) {
      fb.style.display = 'block';
      fb.innerHTML = '<strong>Rubric Opened Above:</strong> Tick each earned <code>[M1]</code>, <code>[A1]</code>, and <code>[B1]</code> criterion directly' + (root.STANDALONE_ANDROID ? '.' : ', or sign in to run live AI step grading.');
    }
  }

  function renderPrintableSubparts(q, fmtMath, langMode) {
    if (!q || !Array.isArray(q.parts) || !q.parts.length) return '';
    fmtMath = fmtMath || function (s) { return s; };
    var out = '<div class="fep-structured-parts" style="margin-top:10px">';
    for (var i = 0; i < q.parts.length; i++) {
      var pt = q.parts[i];
      var lbl = escHtml(pt.label || '(' + String.fromCharCode(97 + i) + ')');
      var m = Number(pt.marks) || 1;
      var prm = _pickText(pt.prompt || '', pt.prompt_ar || '', langMode || 'en');
      out += '<div class="fep-subpart" style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:8px 0;padding-left:8px">'
        + '<div><strong>' + lbl + '</strong> ' + fmtMath(prm) + '</div>'
        + '<span style="font-weight:700;font-size:.82rem;color:#475569;white-space:nowrap">[' + m + ']</span>'
        + '</div>';
    }
    out += '</div>';
    return out;
  }

  function renderPrintableMarkScheme(q, fmtMath, langMode) {
    if (!q || !Array.isArray(q.parts) || !q.parts.length) return '';
    fmtMath = fmtMath || function (s) { return s; };
    var rows = '';
    for (var i = 0; i < q.parts.length; i++) {
      var pt = q.parts[i];
      var lbl = escHtml(pt.label || '(' + String.fromCharCode(97 + i) + ')');
      var scheme = Array.isArray(pt.markScheme) ? pt.markScheme : [];
      for (var j = 0; j < scheme.length; j++) {
        var c = scheme[j];
        var critTxt = _pickText(c.criterion || '', c.criterion_ar || '', langMode || 'en');
        rows += '<tr>'
          + '<td style="padding:4px 8px;border:1px solid #cbd5e1;font-weight:700;white-space:nowrap">' + (j === 0 ? lbl : '') + '</td>'
          + '<td style="padding:4px 8px;border:1px solid #cbd5e1;font-family:var(--mono,monospace);font-weight:800;text-align:center">[' + escHtml(c.code) + ']</td>'
          + '<td style="padding:4px 8px;border:1px solid #cbd5e1">' + fmtMath(critTxt) + '</td>'
          + '<td style="padding:4px 8px;border:1px solid #cbd5e1;text-align:center">' + (Number(c.marks) || 1) + '</td>'
          + '</tr>';
      }
    }
    if (!rows) return '';
    return '<table class="fep-markscheme-table" style="width:100%;border-collapse:collapse;margin-top:8px;font-size:.82rem">'
      + '<thead><tr style="background:#f1f5f9">'
      + '<th style="padding:4px 8px;border:1px solid #cbd5e1;text-align:left">Part</th>'
      + '<th style="padding:4px 8px;border:1px solid #cbd5e1;text-align:center">Mark</th>'
      + '<th style="padding:4px 8px;border:1px solid #cbd5e1;text-align:left">Marking Criterion</th>'
      + '<th style="padding:4px 8px;border:1px solid #cbd5e1;text-align:center">Pts</th>'
      + '</tr></thead><tbody>' + rows + '</tbody></table>';
  }

  var api = {
    parseNumericValue: parseNumericValue,
    checkPartAnswer: checkPartAnswer,
    computeTotalMarks: computeTotalMarks,
    gradeStructuredResponse: gradeStructuredResponse,
    renderCBTWidget: renderCBTWidget,
    bindCanvases: bindCanvases,
    clearCanvas: clearCanvas,
    selectPart: selectPart,
    stepPart: stepPart,
    toggleAllParts: toggleAllParts,
    toggleScratchpad: toggleScratchpad,
    toggleRubric: toggleRubric,
    setOnChangeHook: setOnChangeHook,
    resetStore: resetStore,
    getState: getState,
    onPartInput: onPartInput,
    onToggleCriterion: onToggleCriterion,
    isStateAnswered: isStateAnswered,
    requestAIRubricCheck: requestAIRubricCheck,
    renderPrintableSubparts: renderPrintableSubparts,
    renderPrintableMarkScheme: renderPrintableMarkScheme
  };

  root.CSStructuredFRQ = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
