/* ═══════════════════════════════════════════════════════════════════════════
   android-ai-share.js — Zero-API, Zero-Permission "Ask in AI App" Share Helper
   Android Phone & Tablet ONLY (strictly disabled on Google TV / html.device-tv).
   Extracts clean question text + raw LaTeX (from KaTeX) + tables + choices,
   then hands off via ClipSATNative.shareTextToApp() (Android Share Sheet +
   clipboard backup so any installed AI app works without API keys or internet
   permissions inside ClipSAT).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function _isTv() {
    if (typeof document === 'undefined' || !document.documentElement) return true;
    var root = document.documentElement;
    if (root.classList.contains('device-tv') || root.getAttribute('data-platform') === 'tv') return true;
    var p = window.__csDeviceProfile || window.CSDeviceProfile;
    if (p && (p.isTv || p.formFactor === 'tv')) return true;
    return false;
  }

  function _isActive() {
    return Boolean(window.STANDALONE_ANDROID) && !_isTv();
  }

  function _isAr() {
    if (window.CLIPSAT_LOCALE === 'ar') return true;
    return Boolean(
      document.documentElement &&
      (document.documentElement.dir === 'rtl' || document.documentElement.lang === 'ar')
    );
  }

  var _toastTimer = 0;
  function _showToast(msg) {
    if (!document.body) return;
    var el = document.getElementById('cs-and-ai-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cs-and-ai-toast';
      el.className = 'cs-and-ai-toast no-print';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  function _extractTexFromKatex(katexEl) {
    if (!katexEl) return '';
    var dt = katexEl.getAttribute('data-tex');
    if (dt && dt.trim()) return dt.trim();
    var ann = katexEl.querySelector('annotation[encoding="application/x-tex"]');
    if (ann && ann.textContent && ann.textContent.trim()) return ann.textContent.trim();
    var sr = katexEl.querySelector('.sr-only');
    if (sr && sr.textContent && sr.textContent.trim()) return sr.textContent.trim();
    var clone = katexEl.cloneNode(true);
    var mml = clone.querySelector('.katex-mathml');
    if (mml) mml.remove();
    return (clone.textContent || '').trim();
  }

  function _nodeToCleanText(node) {
    if (!node) return '';
    var clone = node.cloneNode(true);

    // Strip answers, solutions, hints, toolbars, buttons, and non-question chrome
    var dropSel = [
      '.solution', '.problem-sol', '.we-solution-reveal', '.we-solution-body',
      '.problem-hints', '.hint-tier', '.cs-hint-tier',
      '.problem-actions', '.we-actions', '.ps-item-actions', '.cq-actions', '.ix-box-actions',
      '.cs-and-ai-share-btn', '.sol-btn',
      '.cbt-strike-btn', '.cbt-check-ans-btn', '.cbt-feedback', '.mock-sol', '.cbt-sol',
      '.ix-fb', '.ix-again', '.ix-deck-bar', '.no-print', 'script', 'style', 'svg', 'canvas'
    ].join(',');
    Array.prototype.forEach.call(clone.querySelectorAll(dropSel), function (el) {
      el.remove();
    });

    // Replace display math first so nested .katex inside .katex-display isn't processed twice
    Array.prototype.forEach.call(clone.querySelectorAll('.katex-display'), function (kd) {
      var inner = kd.querySelector('.katex') || kd;
      var tex = _extractTexFromKatex(inner);
      var repl = document.createTextNode(tex ? ('\n$$' + tex + '$$\n') : '');
      if (kd.parentNode) kd.parentNode.replaceChild(repl, kd);
    });
    Array.prototype.forEach.call(clone.querySelectorAll('.katex'), function (kx) {
      var tex = _extractTexFromKatex(kx);
      var repl = document.createTextNode(tex ? ('$' + tex + '$') : '');
      if (kx.parentNode) kx.parentNode.replaceChild(repl, kx);
    });

    // Format tables cleanly as pipe-separated rows
    Array.prototype.forEach.call(clone.querySelectorAll('table'), function (tbl) {
      var rows = Array.prototype.slice.call(tbl.querySelectorAll('tr'));
      var lines = [];
      rows.forEach(function (tr, idx) {
        var cells = Array.prototype.slice.call(tr.querySelectorAll('th, td')).map(function (td) {
          return (td.textContent || '').replace(/\s+/g, ' ').trim();
        });
        if (cells.length) {
          lines.push('| ' + cells.join(' | ') + ' |');
          if (idx === 0 && tr.querySelector('th')) {
            lines.push('| ' + cells.map(function () { return '---'; }).join(' | ') + ' |');
          }
        }
      });
      var repl = document.createTextNode(lines.length ? ('\n' + lines.join('\n') + '\n') : '');
      if (tbl.parentNode) tbl.parentNode.replaceChild(repl, tbl);
    });

    // Remove remaining interactive controls (inputs, buttons) except choice labels
    Array.prototype.forEach.call(clone.querySelectorAll('button:not(.cq-opt):not(.ix-opt):not(.cs-diag-choice), input, select, textarea'), function (el) {
      el.remove();
    });

    return (clone.textContent || '')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  function extractCleanQuestionPrompt(cardEl) {
    if (!cardEl) return '';
    var ar = _isAr();
    var parts = [];

    // CBT / Mock Exam / Review question card
    if (cardEl.classList.contains('mock-q') || cardEl.classList.contains('mq-card')) {
      var stem = cardEl.querySelector('.mq-text, .mock-q-text, .cbt-stem');
      var figTbl = cardEl.querySelector('.mock-q-figure table, .mq-fig table');
      var qcBox = cardEl.querySelector('.mock-qc-grid, .mock-qc-context');
      if (stem) parts.push(_nodeToCleanText(stem));
      if (qcBox) parts.push(_nodeToCleanText(qcBox));
      if (figTbl) parts.push(_nodeToCleanText(figTbl.parentElement || figTbl));
      var choiceRows = cardEl.querySelectorAll('.mock-choice-row');
      if (choiceRows.length) {
        var opts = [];
        Array.prototype.forEach.call(choiceRows, function (row, idx) {
          var letEl = row.querySelector('.mock-choice-let');
          var txtEl = row.querySelector('.mock-choice-text') || row;
          var lbl = letEl ? letEl.textContent.trim() : String.fromCharCode(65 + idx);
          var t = _nodeToCleanText(txtEl);
          if (t) opts.push(lbl + ') ' + t);
        });
        if (opts.length) parts.push(opts.join('\n'));
      }
    } else if (cardEl.classList.contains('cbt-rev-row')) {
      parts.push(_nodeToCleanText(cardEl));
    } else if (cardEl.classList.contains('problem')) {
      var pq = cardEl.querySelector('.problem-q') || cardEl;
      parts.push(_nodeToCleanText(pq));
    } else if (cardEl.classList.contains('we-card')) {
      var wp = cardEl.querySelector('.we-problem') || cardEl;
      parts.push(_nodeToCleanText(wp));
    } else if (cardEl.classList.contains('cq-item') || cardEl.classList.contains('ps-item')) {
      var cqt = cardEl.querySelector('.cq-qt, .ps-q, .problem-q');
      if (cqt) parts.push(_nodeToCleanText(cqt));
      var cqf = cardEl.querySelector('.cq-figure table, .ps-fig table');
      if (cqf) parts.push(_nodeToCleanText(cqf.parentElement || cqf));
      var cqOpts = cardEl.querySelectorAll('.cq-opt');
      if (cqOpts.length) {
        var cList = [];
        Array.prototype.forEach.call(cqOpts, function (btn, idx) {
          var t = _nodeToCleanText(btn);
          if (t) cList.push(String.fromCharCode(65 + idx) + ') ' + t.replace(/^[A-E][\)\.\s]+/, ''));
        });
        if (cList.length) parts.push(cList.join('\n'));
      }
      if (!parts.length) parts.push(_nodeToCleanText(cardEl));
    } else if (cardEl.classList.contains('ix-box')) {
      var ixp = cardEl.querySelector('.ix-prompt, .ix-q, p');
      if (ixp) parts.push(_nodeToCleanText(ixp));
      var ixOpts = cardEl.querySelectorAll('.ix-opt');
      if (ixOpts.length) {
        var ixList = [];
        Array.prototype.forEach.call(ixOpts, function (btn, idx) {
          var t = _nodeToCleanText(btn);
          if (t) ixList.push(String.fromCharCode(65 + idx) + ') ' + t);
        });
        if (ixList.length) parts.push(ixList.join('\n'));
      }
      if (!parts.length) parts.push(_nodeToCleanText(cardEl));
    } else if (cardEl.classList.contains('cs-diag-q-card')) {
      var dq = cardEl.querySelector('.cs-diag-q-text');
      if (dq) parts.push(_nodeToCleanText(dq));
      var dOpts = cardEl.querySelectorAll('.cs-diag-choice');
      if (dOpts.length) {
        var dList = [];
        Array.prototype.forEach.call(dOpts, function (btn, idx) {
          var t = _nodeToCleanText(btn);
          if (t) dList.push(String.fromCharCode(65 + idx) + ') ' + t);
        });
        if (dList.length) parts.push(dList.join('\n'));
      }
      if (!parts.length) parts.push(_nodeToCleanText(cardEl));
    } else {
      parts.push(_nodeToCleanText(cardEl));
    }

    var body = parts.filter(Boolean).join('\n\n').trim();
    if (!body) return '';

    var prefix = ar
      ? 'اشرح هذه المسألة خطوة بخطوة وتحقق من الإجابة الصحيحة:\n\n'
      : 'Explain this math problem step by step and verify the final answer:\n\n';
    return prefix + body;
  }

  function _shareCard(cardEl) {
    if (!_isActive()) return;
    var ar = _isAr();
    var prompt = extractCleanQuestionPrompt(cardEl);
    if (!prompt) return;
    var title = ar ? 'اسأل تطبيق ذكاء اصطناعي' : 'Ask in AI App';

    if (window.ClipSATNative && typeof window.ClipSATNative.shareTextToApp === 'function') {
      try {
        window.ClipSATNative.shareTextToApp(title, prompt);
        _showToast(ar
          ? 'تم فتح المشاركة ونسخ السؤال — اختر تطبيق الذكاء الاصطناعي أو الصق'
          : 'Shared & copied — pick Gemini, ChatGPT, Claude, or paste');
        return;
      } catch (_e) {}
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(prompt).catch(function () {});
    }
    if (navigator.share) {
      navigator.share({ title: title, text: prompt }).catch(function () {});
    }
    _showToast(ar
      ? 'تم نسخ السؤال — الصقه في أي تطبيق ذكاء اصطناعي'
      : 'Question copied — paste into any AI app');
  }

  function _makeShareBtn(cardEl) {
    var ar = _isAr();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-and-ai-share-btn no-print';
    btn.setAttribute('aria-label', ar ? 'إرسال السؤال إلى تطبيق ذكاء اصطناعي' : 'Send question to an AI app');
    btn.setAttribute('title', ar ? 'إرسال السؤال إلى تطبيق ذكاء اصطناعي (مشاركة + نسخ)' : 'Send question to your AI app (Share + Copy)');
    btn.innerHTML = '<span class="cs-ai-ico" aria-hidden="true">✨</span><span>AI</span>';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      _shareCard(cardEl);
    });
    return btn;
  }

  function _attachToCard(cardEl) {
    if (!cardEl) return;
    var hintBar = cardEl.querySelector('.cs-hint-bar');
    var existing = cardEl.querySelector('.cs-and-ai-share-btn');
    if (existing) {
      if (hintBar && existing.parentNode !== hintBar) {
        var oldParent = existing.parentNode;
        var hbRef = hintBar.querySelector('.cs-hint-btn');
        if (hbRef && hbRef.nextSibling) hintBar.insertBefore(existing, hbRef.nextSibling);
        else hintBar.appendChild(existing);
        if (oldParent && oldParent.classList && oldParent.classList.contains('cs-and-ai-bar') && !oldParent.children.length) {
          oldParent.remove();
        }
      }
      cardEl.setAttribute('data-cs-ai-bound', '1');
      return;
    }
    if (cardEl.getAttribute('data-cs-ai-bound') === '1') return;
    var btn = _makeShareBtn(cardEl);
    var host = null;

    if (hintBar) {
      var hBtn = hintBar.querySelector('.cs-hint-btn');
      if (hBtn && hBtn.nextSibling) hintBar.insertBefore(btn, hBtn.nextSibling);
      else hintBar.appendChild(btn);
      cardEl.setAttribute('data-cs-ai-bound', '1');
      return;
    }

    if (cardEl.classList.contains('problem')) {
      host = cardEl.querySelector('.ps-item-actions') || cardEl.querySelector('.problem-actions');
      if (!host) {
        host = document.createElement('div');
        host.className = 'problem-actions';
        cardEl.appendChild(host);
      }
      host.appendChild(btn);
    } else if (cardEl.classList.contains('we-card')) {
      host = cardEl.querySelector('.we-actions');
      if (!host) {
        host = document.createElement('div');
        host.className = 'we-actions no-print';
        cardEl.appendChild(host);
      }
      host.appendChild(btn);
    } else if (cardEl.classList.contains('ix-box')) {
      host = cardEl.querySelector('.ix-box-actions') || cardEl.querySelector('.ix-box-top');
      if (host) {
        host.appendChild(btn);
      } else {
        var bar = document.createElement('div');
        bar.className = 'cs-and-ai-bar no-print';
        bar.appendChild(btn);
        cardEl.insertBefore(bar, cardEl.firstChild);
      }
    } else if (cardEl.classList.contains('mock-q')) {
      host = cardEl.querySelector('.mock-q-head, .mock-q-meta');
      if (host) {
        host.appendChild(btn);
      } else {
        var qMain = cardEl.querySelector('.mock-q-main') || cardEl;
        var qBar = document.createElement('div');
        qBar.className = 'cs-and-ai-bar is-cbt no-print';
        qBar.appendChild(btn);
        qMain.insertBefore(qBar, qMain.firstChild);
      }
    } else if (cardEl.classList.contains('cbt-rev-row')) {
      cardEl.appendChild(btn);
    } else if (cardEl.classList.contains('cq-item') || cardEl.classList.contains('ps-item') || cardEl.classList.contains('mq-card') || cardEl.classList.contains('cs-diag-q-card')) {
      host = cardEl.querySelector('.ps-item-actions, .cq-q-head, .cq-actions, .cs-diag-q-head');
      if (host) {
        host.appendChild(btn);
      } else {
        var cBar = document.createElement('div');
        cBar.className = 'cs-and-ai-bar no-print';
        cBar.appendChild(btn);
        cardEl.appendChild(cBar);
      }
    } else {
      return;
    }

    cardEl.setAttribute('data-cs-ai-bound', '1');
  }

  var CARD_SEL = '.problem, .we-card, .cq-item, .ps-item, .ix-box, #mock-exam-overlay .mock-q, #mock-exam-overlay .cbt-rev-row, .mq-card, .cs-diag-q-card';
  var _scanTimer = 0;

  function _scanAll() {
    _scanTimer = 0;
    if (!_isActive() || !document.body) return;
    var cards = document.querySelectorAll(CARD_SEL);
    for (var i = 0; i < cards.length; i++) {
      _attachToCard(cards[i]);
    }
  }

  function _queueScan() {
    if (!_isActive() || _scanTimer) return;
    _scanTimer = setTimeout(_scanAll, 120);
  }

  function _init() {
    if (!_isActive()) return;
    _scanAll();
    if (window.MutationObserver && document.body) {
      new MutationObserver(_queueScan).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('clipsat:chapter-change', _queueScan);
    document.addEventListener('clipsat:quiz-ready', _queueScan);
  }

  window.CSAndroidAiShare = {
    extractPrompt: extractCleanQuestionPrompt,
    shareCard: _shareCard,
    scan: _scanAll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _init);
  } else {
    _init();
  }
})();
