/* ═══════════════════════════════════════════════════════════════════════════
   offline-worksheet-print.js — 100% Offline Worksheet & Calculator Engine
   Replaces static web PDF fetches and remote iframes when running standalone
   inside ClipSAT Android / Tablet / Google TV (Airplane Mode guaranteed).
   Zero eval() / zero new Function() / zero network calls to external hosts.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function _isStandalone() {
    return typeof window !== 'undefined' && Boolean(window.STANDALONE_ANDROID);
  }

  function _isTv() {
    return typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('device-tv');
  }

  function _isAr() {
    return (typeof window !== 'undefined' && window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
      (typeof document !== 'undefined' && document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
      (typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('rtl'));
  }

  function _esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function _fmtMath(s) {
    if (s == null) return '';
    var txt = String(s);
    if (typeof window.CSQuizMath === 'function') {
      return window.CSQuizMath(typeof window.CSAutoMath === 'function' ? window.CSAutoMath(txt) : txt);
    }
    return _esc(txt);
  }

  function _renderFigHtml(fig) {
    if (!fig) return '';
    if (typeof fig === 'string') return fig;
    if (fig.type === 'table' || Array.isArray(fig.headers) || (Array.isArray(fig.rows) && Array.isArray(fig.rows[0]))) {
      var hdrs = (Array.isArray(fig.headers) ? fig.headers : []).map(function (h) {
        return '<th>' + _fmtMath(h) + '</th>';
      }).join('');
      var rws = (Array.isArray(fig.rows) ? fig.rows : (Array.isArray(fig.data) ? fig.data : [])).map(function (r) {
        return '<tr>' + (Array.isArray(r) ? r.map(function (c) { return '<td>' + _fmtMath(c) + '</td>'; }).join('') : '<td>' + _fmtMath(r) + '</td>') + '</tr>';
      }).join('');
      return '<div class="exam-table-wrap"><table class="exam-table">' + (hdrs ? '<thead><tr>' + hdrs + '</tr></thead>' : '') + '<tbody>' + rws + '</tbody></table></div>';
    }
    if (typeof window._renderFig === 'function') return window._renderFig(fig);
    if (typeof window.renderMathFigure === 'function') return window.renderMathFigure(fig);
    return '';
  }

  function _triggerNativeOrBrowserPrint(title, htmlDoc) {
    if (_isTv()) return false;
    if (typeof window.ClipSATNative !== 'undefined' && typeof window.ClipSATNative.printHtmlDocument === 'function') {
      try {
        window.ClipSATNative.printHtmlDocument(String(title || 'ClipSAT Document'), String(htmlDoc || ''));
        return true;
      } catch (_e) {}
    }
    try {
      var iframe = document.getElementById('cs-offline-print-iframe');
      if (iframe) iframe.remove();
      iframe = document.createElement('iframe');
      iframe.id = 'cs-offline-print-iframe';
      iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;';
      document.body.appendChild(iframe);
      var idoc = iframe.contentWindow && iframe.contentWindow.document;
      if (idoc) {
        idoc.open();
        idoc.write(htmlDoc);
        idoc.close();
        setTimeout(function () {
          try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch (_err) {}
        }, 250);
        return true;
      }
    } catch (_e2) {}
    return false;
  }

  function _ensureOfflineWsModal() {
    var ov = document.getElementById('cs-offline-ws-modal');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'cs-offline-ws-modal';
    ov.className = 'cs-offline-ws-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Offline Worksheet & Answer Key Viewer');
    ov.innerHTML = [
      '<div class="cs-offline-ws-card">',
      '  <div class="cs-offline-ws-head">',
      '    <div>',
      '      <span class="cs-offline-ws-badge" id="cs-ows-badge">OFFLINE WORKSHEET</span>',
      '      <h3 id="cs-ows-title">Worksheet</h3>',
      '    </div>',
      '    <div class="cs-offline-ws-actions">',
      '      <button type="button" id="cs-ows-cbt-btn" class="btn primary cs-open-cbt-btn">💻 CBT</button>',
      '      <button type="button" id="cs-ows-toggle-key" class="btn ghost">👁 Show Answer Key</button>',
      '      <button type="button" id="cs-ows-print-btn" class="btn primary">🖨 Print / Save PDF</button>',
      '      <button type="button" id="cs-ows-close-btn" class="cs-ows-close" aria-label="Close">✕</button>',
      '    </div>',
      '  </div>',
      '  <div id="cs-ows-body" class="cs-offline-ws-body"></div>',
      '</div>'
    ].join('');
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov) window.closeOfflineWorksheet();
    });
    ov.querySelector('#cs-ows-close-btn').addEventListener('click', function () {
      window.closeOfflineWorksheet();
    });
    document.body.appendChild(ov);
    return ov;
  }

  window.closeOfflineWorksheet = function () {
    var ov = document.getElementById('cs-offline-ws-modal');
    if (ov) {
      ov.classList.remove('show');
      ov.setAttribute('inert', '');
    }
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  };

  function _renderStructuredWorksheetHtml(data, mode, showKey) {
    var isAr = data.lang === 'ar';
    var dir = isAr ? 'rtl' : 'ltr';
    var items = [];
    if (Array.isArray(data.questions) && data.questions.length) {
      items = data.questions;
    } else {
      var sections = Array.isArray(data.sections) ? data.sections : [];
      sections.forEach(function (sec) {
        var list = sec.items || sec.problems || sec.questions || [];
        list.forEach(function (it) { items.push(Object.assign({}, it, { _secTitle: sec.title || '' })); });
      });
    }
    if (!items.length && Array.isArray(data.pool)) items = data.pool.slice(0, 30);

    var letters = isAr ? ['أ', 'ب', 'ج', 'د', 'هـ'] : ['A', 'B', 'C', 'D', 'E'];
    var rowsHtml = '';
    var lastSec = '';

    items.slice(0, 40).forEach(function (q, idx) {
      if (q._secTitle && q._secTitle !== lastSec) {
        lastSec = q._secTitle;
        rowsHtml += '<div class="cs-ows-sec-hdr">' + _esc(lastSec) + '</div>';
      }
      var stem = q.q || q.text || q.stem || q.prompt || '';
      var fig = q.figure || q.fig || q.table || null;
      var figHtml = _renderFigHtml(fig);
      var choices = Array.isArray(q.choices) ? q.choices : (Array.isArray(q.options) ? q.options : []);
      var choicesHtml = choices.length
        ? '<div class="cs-ows-choices">' + choices.map(function (c, ci) {
            var isCorrectAns = (typeof q.answer === 'number' && q.answer === ci);
            return '<div class="cs-ows-choice' + (showKey && isCorrectAns ? ' is-correct' : '') + '">'
              + '<span class="cs-ows-lt">' + (letters[ci] || String.fromCharCode(65 + ci)) + '.</span>'
              + '<span>' + _fmtMath(c) + '</span>'
              + '</div>';
          }).join('') + '</div>'
        : '';

      var ansTxt = '';
      if (typeof q.answer === 'number' && choices[q.answer] !== undefined) {
        ansTxt = (letters[q.answer] || String.fromCharCode(65 + q.answer)) + ': ' + choices[q.answer];
      } else if (q.ans !== undefined) {
        ansTxt = String(q.ans);
      } else if (q.finalAnswer !== undefined) {
        ansTxt = String(q.finalAnswer);
      }
      var solTxt = q.sol || q.solution || q.explanation || '';
      var keyHtml = (showKey && (ansTxt || solTxt))
        ? '<div class="cs-ows-sol">'
          + (ansTxt ? '<div class="cs-ows-ans-line"><strong>' + (isAr ? 'الإجابة:' : 'Answer:') + '</strong> ' + _fmtMath(ansTxt) + '</div>' : '')
          + (solTxt ? '<div class="cs-ows-sol-text">' + _fmtMath(solTxt) + '</div>' : '')
          + '</div>'
        : '';

      rowsHtml += '<article class="cs-ows-item" dir="' + dir + '">'
        + '<div class="cs-ows-item-top"><span class="cs-ows-num">' + (idx + 1) + '</span>'
        + (q.diff ? '<span class="cs-ows-diff">' + _esc(q.diff) + '</span>' : '')
        + '</div>'
        + (figHtml ? '<div class="cs-ows-fig">' + figHtml + '</div>' : '')
        + '<div class="cs-ows-stem">' + _fmtMath(stem) + '</div>'
        + choicesHtml
        + keyHtml
        + '</article>';
    });

    if (!rowsHtml) {
      rowsHtml = '<div class="cs-ows-empty">' + (isAr ? 'لا توجد أسئلة متاحة للعرض في هذه الورقة.' : 'No worksheet items available in this packet.') + '</div>';
    }

    return '<div class="cs-ows-sheet" dir="' + dir + '">'
      + '<div class="cs-ows-meta">'
      + '  <div class="cs-ows-subtitle">' + _esc(data.subtitle || data.course || data.track || '') + '</div>'
      + (data.objectives && data.objectives.length
          ? '<ul class="cs-ows-objs">' + data.objectives.slice(0, 4).map(function (o) { return '<li>' + _fmtMath(o) + '</li>'; }).join('') + '</ul>'
          : '')
      + '</div>'
      + rowsHtml
      + '</div>';
  }

  function _buildPrintableDoc(title, innerHtml, dir) {
    var origin = (window.location && window.location.origin) || 'https://appassets.androidplatform.net';
    return '<!DOCTYPE html><html lang="' + (dir === 'rtl' ? 'ar' : 'en') + '" dir="' + dir + '"><head>'
      + '<meta charset="utf-8">'
      + '<title>' + _esc(title) + '</title>'
      + '<link rel="stylesheet" href="' + origin + '/vendor/katex/katex.min.css">'
      + '<style>'
      + 'body{font-family:system-ui,-apple-system,sans-serif;color:#0f172a;background:#fff;margin:16mm;line-height:1.65;font-size:11pt;}'
      + 'h1{font-size:15pt;margin:0 0 8pt;border-bottom:2pt solid #1e3a6e;padding-bottom:6pt;color:#1e3a6e;}'
      + '.cs-ows-item{border:1px solid #cbd5e1;border-radius:6px;padding:10pt 12pt;margin-bottom:10pt;page-break-inside:avoid;}'
      + '.cs-ows-num{display:inline-flex;align-items:center;justify-content:center;width:20pt;height:20pt;border-radius:50%;background:#1e3a6e;color:#fff;font-weight:700;font-size:9pt;margin-inline-end:6pt;}'
      + '.cs-ows-choices{display:grid;grid-template-columns:1fr 1fr;gap:6pt;margin-top:8pt;}'
      + '.cs-ows-choice.is-correct{background:#ecfdf5;border:1px solid #10b981;border-radius:4px;padding:2pt 6pt;font-weight:700;}'
      + '.cs-ows-sol{margin-top:8pt;padding:8pt;background:#f8fafc;border-inline-start:3px solid #1e3a6e;font-size:10pt;}'
      + '.cs-ows-fig svg{max-width:260pt;max-height:180pt;height:auto;display:block;margin:6pt auto;}'
      + '.katex,svg{direction:ltr!important;unicode-bidi:isolate;}'
      + '.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important;pointer-events:none!important;user-select:none!important;}'
      + '</style></head><body dir="' + dir + '">'
      + '<h1>' + _esc(title) + ' — ClipSAT</h1>'
      + innerHtml
      + '</body></html>';
  }

  function _openJsonWorksheetModal(data, initialKeyMode, titleOverride) {
    var ov = _ensureOfflineWsModal();
    var showKey = Boolean(initialKeyMode);
    var isAr = (data.lang === 'ar') || _isAr();
    var dir = data.lang === 'ar' ? 'rtl' : 'ltr';
    var titleEl = ov.querySelector('#cs-ows-title');
    var badgeEl = ov.querySelector('#cs-ows-badge');
    var bodyEl = ov.querySelector('#cs-ows-body');
    var cbtBtn = ov.querySelector('#cs-ows-cbt-btn');
    var toggleBtn = ov.querySelector('#cs-ows-toggle-key');
    var printBtn = ov.querySelector('#cs-ows-print-btn');

    var docTitle = titleOverride || data.title || 'ClipSAT Worksheet';
    titleEl.textContent = docTitle;
    badgeEl.textContent = isAr ? 'ورقة عمل بدون إنترنت' : '100% OFFLINE PACKET';

    var wsItems = [];
    if (Array.isArray(data.questions) && data.questions.length) {
      wsItems = data.questions;
    } else {
      (Array.isArray(data.sections) ? data.sections : []).forEach(function (sec) {
        var list = sec.items || sec.problems || sec.questions || [];
        list.forEach(function (it) { wsItems.push(Object.assign({}, it, { sectionTitle: sec.title || '' })); });
      });
    }
    if (!wsItems.length && Array.isArray(data.pool)) wsItems = data.pool.slice(0, 30);
    if (cbtBtn) {
      cbtBtn.textContent = isAr ? '💻 حل في CBT' : '💻 Practice in CBT';
      cbtBtn.style.display = wsItems.length ? '' : 'none';
      cbtBtn.onclick = function () {
        window.closeOfflineWorksheet();
        if (typeof window.openCustomCBT === 'function') {
          window.openCustomCBT({
            title: docTitle,
            trackId: data.track || window.CLIPSAT_TRACK || 'sat',
            questions: wsItems.slice(0, 40),
            lang: data.lang || (isAr ? 'ar' : 'en'),
            practice: true,
            source: 'offline-worksheet'
          });
        }
      };
    }

    function redraw() {
      toggleBtn.textContent = showKey
        ? (isAr ? '🙈 إخفاء مفاتيح الحل' : '🙈 Hide Answer Key')
        : (isAr ? '👁 إظهار مفاتيح الحل' : '👁 Show Answer Key');
      bodyEl.innerHTML = _renderStructuredWorksheetHtml(data, showKey ? 'answerkey' : 'worksheet', showKey);
      if (typeof window.CSRenderMathInEl === 'function') window.CSRenderMathInEl(bodyEl);
      else if (window.renderMathInElement) {
        try {
          window.renderMathInElement(bodyEl, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '\\[', right: '\\]', display: true },
              { left: '\\(', right: '\\)', display: false }
            ],
            ignoredClasses: ['katex', 'katex-display', 'katex-html', 'katex-mathml', 'sr-only'],
            output: 'html',
            throwOnError: false
          });
        } catch (_e) {}
      }
    }

    toggleBtn.onclick = function () { showKey = !showKey; redraw(); };
    var isPrintHidden = _isTv() || document.documentElement.classList.contains('device-mobile') || (typeof window !== 'undefined' && window.innerWidth <= 767 && !document.documentElement.classList.contains('device-tablet'));
    printBtn.style.display = isPrintHidden ? 'none' : '';
    printBtn.onclick = function () {
      _triggerNativeOrBrowserPrint(docTitle, _buildPrintableDoc(docTitle, bodyEl.innerHTML, dir));
    };

    redraw();
    ov.inert = false;
    ov.removeAttribute('inert');
    ov.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
  }

  window.openOfflineWorksheet = function (rawUrl, docTitle) {
    var url = String(rawUrl || '');
    var isKey = /answerkey|solutions/i.test(url);
    var mWs = url.match(/\/downloads\/([a-z0-9_-]+)\/([0-9]+\.[0-9]+)-[^/]*?(-ar)?-(?:worksheet|answerkey)\./i);
    if (mWs) {
      var track = mWs[1], num = mWs[2], arSuffix = mWs[3] ? '-ar' : '';
      var jsonPath = '/worksheet-data/' + track + '/' + num + arSuffix + '.json';
      fetch(jsonPath).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        _openJsonWorksheetModal(data, isKey, docTitle);
      }).catch(function () {
        var ov = _ensureOfflineWsModal();
        ov.querySelector('#cs-ows-title').textContent = docTitle || 'Worksheet';
        ov.querySelector('#cs-ows-body').innerHTML = '<div class="cs-ows-empty">'
          + (_isAr() ? 'تتوفر جميع أسئلة هذا المسار عبر المحاكي التفاعلي CBT واختبار الفصل بدون إنترنت.' : 'All interactive items for this topic are built into the offline CBT Simulator and Chapter Quiz.')
          + '</div>';
        ov.inert = false;
        ov.removeAttribute('inert');
        ov.classList.add('show');
      });
      return false;
    }

    var mSatrw = url.match(/clipsat-satrw-all-(easy|medium|hard)-/i);
    if (mSatrw && typeof window.openSatrwBankCBT === 'function') {
      window.openSatrwBankCBT(mSatrw[1].toLowerCase());
      return false;
    }

    var mSat = url.match(/clipsat-sat-all-(easy|medium|hard)-/i);
    if (mSat) {
      var tier = mSat[1].toLowerCase();
      fetch('/bank-shards/sat/_index.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (idx) {
        var firstTopic = idx && idx.canonicalTopics && idx.canonicalTopics[0];
        if (!firstTopic) throw new Error('No shard');
        return fetch('/bank-shards/sat/' + encodeURIComponent(firstTopic) + '.json').then(function (r2) { return r2.json(); });
      }).then(function (shard) {
        var filtered = (shard.pool || []).filter(function (q) {
          return String(q.difficulty || '').toLowerCase() === tier;
        }).slice(0, 25);
        _openJsonWorksheetModal({
          title: docTitle || ('Digital SAT — ' + tier.toUpperCase()),
          subtitle: 'Offline Sample Packet (Launch Full Tiered Bank in CBT Simulator for all items)',
          questions: filtered.length ? filtered : (shard.pool || []).slice(0, 20)
        }, isKey, docTitle);
      }).catch(function () {
        if (typeof window.openSatBankCBT === 'function') window.openSatBankCBT(tier);
      });
      return false;
    }

    var mTrk = url.match(/\/downloads\/([a-z0-9_-]+)\//i);
    if (mTrk && typeof window.openMockExam === 'function') {
      window.openMockExam(mTrk[1], 0);
      return false;
    }
    return false;
  };

  /* ── Built-in Offline Scientific & Graphing Calculator (no external Desmos iframes) ── */
  function _tokenizeExpr(src) {
    var tokens = [];
    var s = String(src || '').replace(/\s+/g, '');
    var i = 0;
    while (i < s.length) {
      var ch = s[i];
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        var num = '';
        while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
          num += s[i++];
        }
        tokens.push({ t: 'num', v: parseFloat(num) });
        continue;
      }
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
        var id = '';
        while (i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))) {
          id += s[i++];
        }
        var lower = id.toLowerCase();
        if (lower === 'pi') tokens.push({ t: 'num', v: Math.PI });
        else if (lower === 'e') tokens.push({ t: 'num', v: Math.E });
        else if (lower === 'ans') tokens.push({ t: 'ans', v: 'ans' });
        else if (lower === 'x') tokens.push({ t: 'var', v: 'x' });
        else tokens.push({ t: 'fn', v: lower });
        continue;
      }
      if (ch === '%') { tokens.push({ t: 'pct', v: '%' }); i++; continue; }
      if ('+-*/^()'.indexOf(ch) !== -1) {
        tokens.push({ t: ch === '(' || ch === ')' ? 'paren' : 'op', v: ch });
        i++;
        continue;
      }
      if (ch === 'π') { tokens.push({ t: 'num', v: Math.PI }); i++; continue; }
      if (ch === '×') { tokens.push({ t: 'op', v: '*' }); i++; continue; }
      if (ch === '÷') { tokens.push({ t: 'op', v: '/' }); i++; continue; }
      if (ch === '−') { tokens.push({ t: 'op', v: '-' }); i++; continue; }
      i++;
    }
    // Insert implicit multiplication (2x -> 2*x, 2pi -> 2*pi, xsin(x) -> x*sin(x), (x+1)(x-1) -> (x+1)*(x-1))
    var out = [];
    for (var k = 0; k < tokens.length; k++) {
      var cur = tokens[k];
      if (k > 0) {
        var prev = tokens[k - 1];
        var prevVal = prev.t === 'num' || prev.t === 'var' || prev.t === 'ans' || prev.t === 'pct' || (prev.t === 'paren' && prev.v === ')');
        var curStarts = cur.t === 'var' || cur.t === 'ans' || cur.t === 'fn' || (cur.t === 'paren' && cur.v === '(') || (prevVal && cur.t === 'num' && prev.t !== 'num');
        if (prevVal && curStarts && cur.t !== 'pct') out.push({ t: 'op', v: '*' });
      }
      out.push(cur);
    }
    return out;
  }

  function _evalMathSafe(expr, xVal, degMode, ansVal) {
    var tokens = _tokenizeExpr(String(expr || '').replace(/^\s*y\s*=\s*/i, ''));
    if (!tokens.length) return NaN;
    var pos = 0;
    function peek() { return tokens[pos] || null; }
    function consume() { return tokens[pos++]; }

    function parsePostfix(val) {
      while (peek() && peek().t === 'pct') {
        consume();
        val = val * 0.01;
      }
      return val;
    }

    function parsePrimary() {
      var tok = peek();
      if (!tok) return NaN;
      if (tok.t === 'op' && tok.v === '-') { consume(); return -parsePow(); }
      if (tok.t === 'op' && tok.v === '+') { consume(); return parsePow(); }
      if (tok.t === 'num') { consume(); return parsePostfix(tok.v); }
      if (tok.t === 'ans') { consume(); return parsePostfix(typeof ansVal === 'number' && Number.isFinite(ansVal) ? ansVal : 0); }
      if (tok.t === 'var') { consume(); return parsePostfix(typeof xVal === 'number' ? xVal : NaN); }
      if (tok.t === 'paren' && tok.v === '(') {
        consume();
        var inner = parseExpr();
        if (peek() && peek().t === 'paren' && peek().v === ')') consume();
        return parsePostfix(inner);
      }
      if (tok.t === 'fn') {
        var fn = consume().v;
        var arg = (peek() && peek().t === 'paren' && peek().v === '(') ? parsePrimary() : parsePow();
        var rad = degMode ? (arg * Math.PI / 180) : arg;
        var out = NaN;
        if (fn === 'sin') out = Math.sin(rad);
        else if (fn === 'cos') out = Math.cos(rad);
        else if (fn === 'tan') out = Math.tan(rad);
        else if (fn === 'asin') out = degMode ? (Math.asin(arg) * 180 / Math.PI) : Math.asin(arg);
        else if (fn === 'acos') out = degMode ? (Math.acos(arg) * 180 / Math.PI) : Math.acos(arg);
        else if (fn === 'atan') out = degMode ? (Math.atan(arg) * 180 / Math.PI) : Math.atan(arg);
        else if (fn === 'sqrt') out = Math.sqrt(arg);
        else if (fn === 'cbrt') out = Math.cbrt ? Math.cbrt(arg) : (arg < 0 ? -Math.pow(-arg, 1 / 3) : Math.pow(arg, 1 / 3));
        else if (fn === 'abs') out = Math.abs(arg);
        else if (fn === 'ln') out = Math.log(arg);
        else if (fn === 'log') out = Math.log10 ? Math.log10(arg) : (Math.log(arg) / Math.LN10);
        else if (fn === 'exp') out = Math.exp(arg);
        return parsePostfix(out);
      }
      return NaN;
    }

    function parsePow() {
      var base = parsePrimary();
      if (peek() && peek().t === 'op' && peek().v === '^') {
        consume();
        return Math.pow(base, parsePow());
      }
      return base;
    }

    function parseMul() {
      var val = parsePow();
      while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')) {
        var op = consume().v;
        var rhs = parsePow();
        val = (op === '*') ? (val * rhs) : (val / rhs);
      }
      return val;
    }

    function parseExpr() {
      var val = parseMul();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = consume().v;
        var rhs = parseMul();
        val = (op === '+') ? (val + rhs) : (val - rhs);
      }
      return val;
    }

    var res = parseExpr();
    return Number.isFinite(res) ? res : NaN;
  }

  function _formatCalcNum(n, asFraction) {
    if (!Number.isFinite(n)) return '—';
    var clean = Math.abs(n) < 1e-12 ? 0 : n;
    if (asFraction && Math.abs(clean) < 1e7) {
      var sign = clean < 0 ? -1 : 1;
      var abs = Math.abs(clean);
      var intPart = Math.floor(abs);
      var frac = abs - intPart;
      if (frac > 1e-9) {
        var h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = frac;
        for (var iter = 0; iter < 16; iter++) {
          var a = Math.floor(b);
          var aux = h1; h1 = a * h1 + h0; h0 = aux;
          aux = k1; k1 = a * k1 + k0; k0 = aux;
          if (k1 > 2000) break;
          var approx = h1 / k1;
          if (Math.abs(approx - frac) < 1e-8) {
            var num = sign * (intPart * k1 + h1);
            if (k1 > 1) return num + '/' + k1;
            break;
          }
          if (Math.abs(b - a) < 1e-12) break;
          b = 1 / (b - a);
        }
      }
    }
    if (Math.abs(clean) >= 1e9 || (clean !== 0 && Math.abs(clean) < 1e-6)) {
      return clean.toPrecision(6).replace(/\.?0+(e|$)/, '$1');
    }
    return String(Number(clean.toFixed(8)));
  }

  function _drawOfflineGraph(canvas, expr, opts) {
    if (!canvas || !canvas.getContext) return;
    opts = opts || {};
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || canvas.width || 320));
    var h = Math.max(130, Math.round(rect.height || canvas.height || 170));
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    var dark = document.body.classList.contains('dark');
    ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // 1:1 equal-pixel square lattice bounds
    var spanX = opts.spanX || 12;
    var pxPerUnit = w / spanX;
    var spanY = h / pxPerUnit;
    var xmin = -spanX / 2, xmax = spanX / 2;
    var ymin = -spanY / 2, ymax = spanY / 2;
    function sx(x) { return (x - xmin) * pxPerUnit; }
    function sy(y) { return h - (y - ymin) * pxPerUnit; }

    var step = spanX <= 12 ? 1 : (spanX <= 24 ? 2 : 5);
    ctx.strokeStyle = dark ? '#1e293b' : '#e2e8f0';
    ctx.lineWidth = 1;
    for (var gx = Math.ceil(xmin / step) * step; gx <= Math.floor(xmax); gx += step) {
      ctx.beginPath(); ctx.moveTo(sx(gx), 0); ctx.lineTo(sx(gx), h); ctx.stroke();
    }
    for (var gy = Math.ceil(ymin / step) * step; gy <= Math.floor(ymax); gy += step) {
      ctx.beginPath(); ctx.moveTo(0, sy(gy)); ctx.lineTo(w, sy(gy)); ctx.stroke();
    }
    ctx.strokeStyle = dark ? '#64748b' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();

    // Axis labels
    ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (var tx = Math.ceil(xmin / (step * 2)) * (step * 2); tx <= Math.floor(xmax); tx += step * 2) {
      if (tx === 0) continue;
      var pxLabel = sx(tx);
      if (pxLabel > 14 && pxLabel < w - 14) ctx.fillText(String(tx), pxLabel, Math.min(h - 4, sy(0) + 12));
    }

    ctx.strokeStyle = dark ? '#38bdf8' : '#2563eb';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    var started = false;
    var prevPy = null;
    for (var px = 0; px <= w; px += 2) {
      var x = xmin + px / pxPerUnit;
      var y = _evalMathSafe(expr || 'x^2', x, !!opts.degMode, opts.ansVal);
      if (!Number.isFinite(y) || Math.abs(y) > spanY * 3) {
        started = false;
        prevPy = null;
        continue;
      }
      var py = sy(y);
      if (prevPy !== null && Math.abs(py - prevPy) > h * 0.75) {
        started = false;
      }
      if (!started) { ctx.moveTo(px, py); started = true; }
      else { ctx.lineTo(px, py); }
      prevPy = py;
    }
    ctx.stroke();

    var y0 = _evalMathSafe(expr || 'x^2', 0, !!opts.degMode, opts.ansVal);
    if (Number.isFinite(y0) && y0 >= ymin && y0 <= ymax) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(sx(0), sy(y0), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function _deleteLastCalcToken(val, pos) {
    var before = val.slice(0, pos);
    var after = val.slice(pos);
    var m = before.match(/(?:sin|cos|tan|asin|acos|atan|sqrt|cbrt|abs|log|ln|exp|Ans|pi|π)\(?$|x\^2$|[\s\S]$/i);
    var cut = m ? m[0].length : 1;
    var nextBefore = before.slice(0, before.length - cut);
    return { value: nextBefore + after, pos: nextBefore.length };
  }

  window.CSOfflineCalc = {
    evalSafe: _evalMathSafe,
    mountInto: function (container, mode) {
      if (!container) return;
      var isGraphMode = mode !== 'scientific' && mode !== 'fourFunction';
      if (isGraphMode && typeof window.CSGraphStudio !== 'undefined' && typeof window.CSGraphStudio.create === 'function') {
        var darkMode = document.documentElement.getAttribute('data-theme') === 'dark' || document.body.classList.contains('dark');
        return window.CSGraphStudio.create(container, { invertedColors: darkMode, blank: false });
      }
      var ar = _isAr();
      var degMode = true;
      var fracMode = false;
      var kbUnlocked = false;
      var spanX = 12;
      var ansVal = 0;
      var history = [];
      var initialExpr = isGraphMode ? '0.5*x^2 - 2' : '12 + 3^2';

      var fnStrip = isGraphMode
        ? [
            { k: 'x', lbl: 'x' }, { k: 'x^2', lbl: 'x²' }, { k: 'sqrt(', lbl: '√' }, { k: '^', lbl: '^' },
            { k: 'sin(', lbl: 'sin' }, { k: 'cos(', lbl: 'cos' }, { k: 'tan(', lbl: 'tan' }, { k: 'abs(', lbl: '|x|' }, { k: 'π', lbl: 'π' }
          ]
        : [
            { k: 'sin(', lbl: 'sin' }, { k: 'cos(', lbl: 'cos' }, { k: 'tan(', lbl: 'tan' },
            { k: 'ln(', lbl: 'ln' }, { k: 'log(', lbl: 'log' }, { k: 'π', lbl: 'π' }, { k: 'x^2', lbl: 'x²' }, { k: '%', lbl: '%' }
          ];
      var mainKeys = [
        { k: '(', lbl: '(', cls: 'is-op' }, { k: ')', lbl: ')', cls: 'is-op' }, { k: 'sqrt(', lbl: '√', cls: 'is-fn' }, { k: 'BKSP', lbl: '⌫', cls: 'is-clr' }, { k: 'AC', lbl: 'AC', cls: 'is-clr' },
        { k: '7', lbl: '7' }, { k: '8', lbl: '8' }, { k: '9', lbl: '9' }, { k: '÷', lbl: '÷', cls: 'is-op' }, { k: '^', lbl: '^', cls: 'is-fn' },
        { k: '4', lbl: '4' }, { k: '5', lbl: '5' }, { k: '6', lbl: '6' }, { k: '×', lbl: '×', cls: 'is-op' }, { k: 'Ans', lbl: 'Ans', cls: 'is-fn' },
        { k: '1', lbl: '1' }, { k: '2', lbl: '2' }, { k: '3', lbl: '3' }, { k: '−', lbl: '−', cls: 'is-op' }, { k: 'NEG', lbl: '±', cls: 'is-op' },
        { k: '0', lbl: '0' }, { k: '.', lbl: '.' }, { k: ',', lbl: ',', cls: 'is-fn', hidden: true }, { k: '+', lbl: '+', cls: 'is-op' }, { k: '=', lbl: '=', cls: 'is-eq', span2: true }
      ];

      container.innerHTML = [
        '<div class="cs-ocalc-wrap" dir="ltr">',
        '  <div class="cs-ocalc-bar">',
        '    <button type="button" class="cs-ocalc-pill is-on" data-act="deg" title="Angle mode">DEG</button>',
        '    <button type="button" class="cs-ocalc-pill" data-act="frac" title="Toggle fraction output">a/b</button>',
        '    <button type="button" class="cs-ocalc-pill" data-act="hist" title="History">🕒</button>',
        '    <button type="button" class="cs-ocalc-pill" data-act="kb" title="Toggle system keyboard">⌨</button>',
        (isGraphMode
          ? '    <span class="cs-ocalc-zoom"><button type="button" class="cs-ocalc-pill" data-act="zin" aria-label="Zoom in">+</button><button type="button" class="cs-ocalc-pill" data-act="zout" aria-label="Zoom out">−</button><button type="button" class="cs-ocalc-pill" data-act="zrst" aria-label="Reset zoom">⟲</button></span>'
          : ''),
        '  </div>',
        '  <div class="cs-ocalc-history" hidden></div>',
        '  <div class="cs-ocalc-display">',
        '    <div class="cs-ocalc-meta"><span class="cs-ocalc-ans">Ans = 0</span><span class="cs-ocalc-mode-lbl">' + _esc(degMode ? 'DEG' : 'RAD') + '</span></div>',
        '    <div class="cs-ocalc-main-row">',
        '      <input type="text" class="cs-ocalc-input" inputmode="none" autocomplete="off" spellcheck="false" aria-label="Math expression" value="' + _esc(initialExpr) + '">',
        '      <div class="cs-ocalc-result" aria-live="polite">= 21</div>',
        '    </div>',
        '  </div>',
        '  <div class="cs-ocalc-graph-box"' + (isGraphMode ? '' : ' style="display:none"') + '>',
        '    <canvas class="cs-ocalc-canvas" width="480" height="170"></canvas>',
        '    <div class="cs-ocalc-presets">',
        '      <button type="button" class="cs-ocalc-chip" data-expr="0.5*x^2 - 2">x²</button>',
        '      <button type="button" class="cs-ocalc-chip" data-expr="2*x + 1">2x+1</button>',
        '      <button type="button" class="cs-ocalc-chip" data-expr="sin(x)">sin(x)</button>',
        '      <button type="button" class="cs-ocalc-chip" data-expr="abs(x) - 2">|x|</button>',
        '    </div>',
        '  </div>',
        '  <div class="cs-ocalc-fn-row">' + fnStrip.map(function (b) {
          return '<button type="button" class="cs-ocalc-fnbtn" data-k="' + _esc(b.k) + '">' + _esc(b.lbl) + '</button>';
        }).join('') + '</div>',
        '  <div class="cs-ocalc-keys cs-ocalc-keys-5">' + mainKeys.filter(function (b) { return !b.hidden; }).map(function (b) {
          var cls = (b.cls || '') + (b.span2 ? ' is-span2' : '');
          return '<button type="button" class="cs-ocalc-key ' + cls + '" data-k="' + _esc(b.k) + '">' + _esc(b.lbl) + '</button>';
        }).join('') + '</div>',
        '</div>'
      ].join('');

      var inp = container.querySelector('.cs-ocalc-input');
      var resEl = container.querySelector('.cs-ocalc-result');
      var ansLbl = container.querySelector('.cs-ocalc-ans');
      var modeLbl = container.querySelector('.cs-ocalc-mode-lbl');
      var histBox = container.querySelector('.cs-ocalc-history');
      var canvas = container.querySelector('.cs-ocalc-canvas');
      var graphBox = container.querySelector('.cs-ocalc-graph-box');

      function renderHistory() {
        if (!histBox) return;
        if (!history.length) {
          histBox.innerHTML = '<div class="cs-ocalc-hist-empty">' + _esc(ar ? 'لا توجد عمليات بعد' : 'No history yet') + '</div>';
          return;
        }
        histBox.innerHTML = history.map(function (item, idx) {
          return '<button type="button" class="cs-ocalc-hist-row" data-hi="' + idx + '"><span>' + _esc(item.expr) + '</span><strong>= ' + _esc(item.out) + '</strong></button>';
        }).join('');
      }

      function update(commit) {
        var val = (inp && inp.value) || '';
        if (/\bx\b/i.test(val) || /^\s*y\s*=/i.test(val)) {
          if (graphBox) graphBox.style.display = 'block';
          var f0 = _evalMathSafe(val, 0, degMode, ansVal);
          resEl.textContent = Number.isFinite(f0) ? ('f(0) = ' + _formatCalcNum(f0, fracMode)) : ('y = ' + val.replace(/^\s*y\s*=\s*/i, ''));
          _drawOfflineGraph(canvas, val, { spanX: spanX, degMode: degMode, ansVal: ansVal });
        } else {
          var ans = _evalMathSafe(val, 0, degMode, ansVal);
          var outStr = _formatCalcNum(ans, fracMode);
          resEl.textContent = Number.isFinite(ans) ? ('= ' + outStr) : '—';
          if (commit && Number.isFinite(ans)) {
            ansVal = ans;
            if (ansLbl) ansLbl.textContent = 'Ans = ' + _formatCalcNum(ansVal, false);
            if (!history.length || history[0].expr !== val) {
              history.unshift({ expr: val, out: outStr });
              if (history.length > 6) history.pop();
              if (!histBox.hidden) renderHistory();
            }
          }
          if (isGraphMode && graphBox) {
            graphBox.style.display = 'block';
            _drawOfflineGraph(canvas, Number.isFinite(ans) ? String(ans) : 'x^2', { spanX: spanX, degMode: degMode, ansVal: ansVal });
          }
        }
      }

      function insertText(tok) {
        var s = inp.value || '';
        var start = (typeof inp.selectionStart === 'number') ? inp.selectionStart : s.length;
        var end = (typeof inp.selectionEnd === 'number') ? inp.selectionEnd : s.length;
        inp.value = s.slice(0, start) + tok + s.slice(end);
        var nextPos = start + tok.length;
        if (kbUnlocked && typeof inp.setSelectionRange === 'function') {
          try { inp.setSelectionRange(nextPos, nextPos); } catch (_) {}
        }
        update(false);
      }

      inp.addEventListener('input', function () { update(false); });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); update(true); }
      });

      container.querySelectorAll('.cs-ocalc-pill').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var act = btn.getAttribute('data-act');
          if (act === 'deg') {
            degMode = !degMode;
            btn.textContent = degMode ? 'DEG' : 'RAD';
            btn.classList.toggle('is-on', degMode);
            if (modeLbl) modeLbl.textContent = degMode ? 'DEG' : 'RAD';
            update(false);
          } else if (act === 'frac') {
            fracMode = !fracMode;
            btn.classList.toggle('is-on', fracMode);
            update(false);
          } else if (act === 'kb') {
            kbUnlocked = !kbUnlocked;
            btn.classList.toggle('is-on', kbUnlocked);
            inp.setAttribute('inputmode', kbUnlocked ? 'text' : 'none');
            if (kbUnlocked) inp.focus();
          } else if (act === 'hist') {
            histBox.hidden = !histBox.hidden;
            btn.classList.toggle('is-on', !histBox.hidden);
            if (!histBox.hidden) renderHistory();
          } else if (act === 'zin') {
            spanX = Math.max(4, Math.round(spanX * 0.7));
            update(false);
          } else if (act === 'zout') {
            spanX = Math.min(48, Math.round(spanX * 1.4));
            update(false);
          } else if (act === 'zrst') {
            spanX = 12;
            update(false);
          }
        });
      });

      if (histBox) {
        histBox.addEventListener('click', function (ev) {
          var row = ev.target && ev.target.closest ? ev.target.closest('.cs-ocalc-hist-row') : null;
          if (!row) return;
          var item = history[parseInt(row.getAttribute('data-hi'), 10)];
          if (item) { inp.value = item.expr; update(false); }
        });
      }

      container.querySelectorAll('.cs-ocalc-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          inp.value = btn.getAttribute('data-expr') || '';
          update(false);
        });
      });

      container.querySelectorAll('.cs-ocalc-key, .cs-ocalc-fnbtn').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-k');
          if (k === 'AC') { inp.value = ''; resEl.textContent = '= 0'; return; }
          if (k === 'BKSP') {
            var pos = (typeof inp.selectionStart === 'number') ? inp.selectionStart : inp.value.length;
            var res = _deleteLastCalcToken(inp.value, pos);
            inp.value = res.value;
            update(false);
            return;
          }
          if (k === 'NEG') {
            var cur = inp.value || '';
            inp.value = cur.charAt(0) === '-' ? cur.slice(1) : ('-' + cur);
            update(false);
            return;
          }
          if (k === '=') { update(true); return; }
          insertText(k);
        });
      });
      update(false);
    }
  };

  function _installStandaloneOverrides() {
    if (!_isStandalone()) return;

    window._openDownloadInBrowser = function (ev, rawUrl, docTitle) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (ev) ev.__csDlHandled = true;
      return window.openOfflineWorksheet(rawUrl, docTitle);
    };
    window._openRawHtmlExam = window._openDownloadInBrowser;

    window.openLegal = function () {
      if (typeof window.openAboutPrivacyModal === 'function') {
        window.openAboutPrivacyModal();
      }
    };

    var calcContainer = document.getElementById('calc-container');
    if (calcContainer && !calcContainer.querySelector('.cs-ocalc-wrap') && window.CSOfflineCalc) {
      window.CSOfflineCalc.mountInto(calcContainer, 'graphing');
    }

    // Route print triggers cleanly to PrintManager in Android WebView
    var origPrint = window.print ? window.print.bind(window) : null;
    window.print = function () {
      if (_isTv()) return;
      if (typeof window.ClipSATNative !== 'undefined' && typeof window.ClipSATNative.printCurrentPage === 'function') {
        window.ClipSATNative.printCurrentPage(document.title || 'ClipSAT');
        return;
      }
      if (origPrint) origPrint();
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _installStandaloneOverrides);
  } else {
    _installStandaloneOverrides();
  }
})();
