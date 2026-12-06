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
    var toggleBtn = ov.querySelector('#cs-ows-toggle-key');
    var printBtn = ov.querySelector('#cs-ows-print-btn');

    var docTitle = titleOverride || data.title || 'ClipSAT Worksheet';
    titleEl.textContent = docTitle;
    badgeEl.textContent = isAr ? 'ورقة عمل بدون إنترنت' : '100% OFFLINE PACKET';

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
    printBtn.style.display = _isTv() ? 'none' : '';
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
        else if (lower === 'x') tokens.push({ t: 'var', v: 'x' });
        else tokens.push({ t: 'fn', v: lower });
        continue;
      }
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
    // Insert implicit multiplication (2x -> 2*x, xsin(x) -> x*sin(x), (x+1)(x-1) -> (x+1)*(x-1))
    var out = [];
    for (var k = 0; k < tokens.length; k++) {
      var cur = tokens[k];
      if (k > 0) {
        var prev = tokens[k - 1];
        var prevVal = prev.t === 'num' || prev.t === 'var' || (prev.t === 'paren' && prev.v === ')');
        var curStarts = cur.t === 'var' || cur.t === 'fn' || (cur.t === 'paren' && cur.v === '(') || (prev.t === 'var' && cur.t === 'num');
        if (prevVal && curStarts) out.push({ t: 'op', v: '*' });
      }
      out.push(cur);
    }
    return out;
  }

  function _evalMathSafe(expr, xVal, degMode) {
    var tokens = _tokenizeExpr(String(expr || '').replace(/^\s*y\s*=\s*/i, ''));
    if (!tokens.length) return NaN;
    var pos = 0;
    function peek() { return tokens[pos] || null; }
    function consume() { return tokens[pos++]; }

    function parsePrimary() {
      var tok = peek();
      if (!tok) return NaN;
      if (tok.t === 'op' && tok.v === '-') { consume(); return -parsePow(); }
      if (tok.t === 'op' && tok.v === '+') { consume(); return parsePow(); }
      if (tok.t === 'num') { consume(); return tok.v; }
      if (tok.t === 'var') { consume(); return typeof xVal === 'number' ? xVal : NaN; }
      if (tok.t === 'paren' && tok.v === '(') {
        consume();
        var inner = parseExpr();
        if (peek() && peek().t === 'paren' && peek().v === ')') consume();
        return inner;
      }
      if (tok.t === 'fn') {
        var fn = consume().v;
        var arg = (peek() && peek().t === 'paren' && peek().v === '(') ? parsePrimary() : parsePow();
        var rad = degMode ? (arg * Math.PI / 180) : arg;
        if (fn === 'sin') return Math.sin(rad);
        if (fn === 'cos') return Math.cos(rad);
        if (fn === 'tan') return Math.tan(rad);
        if (fn === 'asin') return degMode ? (Math.asin(arg) * 180 / Math.PI) : Math.asin(arg);
        if (fn === 'acos') return degMode ? (Math.acos(arg) * 180 / Math.PI) : Math.acos(arg);
        if (fn === 'atan') return degMode ? (Math.atan(arg) * 180 / Math.PI) : Math.atan(arg);
        if (fn === 'sqrt') return Math.sqrt(arg);
        if (fn === 'abs') return Math.abs(arg);
        if (fn === 'ln') return Math.log(arg);
        if (fn === 'log') return Math.log10 ? Math.log10(arg) : (Math.log(arg) / Math.LN10);
        if (fn === 'exp') return Math.exp(arg);
        return NaN;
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

  function _drawOfflineGraph(canvas, expr) {
    if (!canvas || !canvas.getContext) return;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width || canvas.width || 320));
    var h = Math.max(160, Math.round(rect.height || canvas.height || 200));
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    var dark = document.body.classList.contains('dark');
    ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // 1:1 equal-pixel square lattice bounds
    var spanX = 12;
    var pxPerUnit = w / spanX;
    var spanY = h / pxPerUnit;
    var xmin = -spanX / 2, xmax = spanX / 2;
    var ymin = -spanY / 2, ymax = spanY / 2;
    function sx(x) { return (x - xmin) * pxPerUnit; }
    function sy(y) { return h - (y - ymin) * pxPerUnit; }

    ctx.strokeStyle = dark ? '#1e293b' : '#e2e8f0';
    ctx.lineWidth = 1;
    for (var gx = Math.ceil(xmin); gx <= Math.floor(xmax); gx++) {
      ctx.beginPath(); ctx.moveTo(sx(gx), 0); ctx.lineTo(sx(gx), h); ctx.stroke();
    }
    for (var gy = Math.ceil(ymin); gy <= Math.floor(ymax); gy++) {
      ctx.beginPath(); ctx.moveTo(0, sy(gy)); ctx.lineTo(w, sy(gy)); ctx.stroke();
    }
    ctx.strokeStyle = dark ? '#64748b' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(w, sy(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx(0), 0); ctx.lineTo(sx(0), h); ctx.stroke();

    ctx.strokeStyle = dark ? '#38bdf8' : '#2563eb';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    var started = false;
    var prevPy = null;
    for (var px = 0; px <= w; px += 2) {
      var x = xmin + px / pxPerUnit;
      var y = _evalMathSafe(expr || 'x^2', x, false);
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
  }

  window.CSOfflineCalc = {
    evalSafe: _evalMathSafe,
    mountInto: function (container, mode) {
      if (!container) return;
      var ar = _isAr();
      var initialExpr = mode === 'graphing' ? '0.5*x^2 - 2' : 'sqrt(144) + 3^2';
      container.innerHTML = [
        '<div class="cs-ocalc-wrap" dir="ltr">',
        '  <div class="cs-ocalc-display">',
        '    <input type="text" class="cs-ocalc-input" aria-label="Math expression" value="' + _esc(initialExpr) + '">',
        '    <div class="cs-ocalc-result" aria-live="polite">= 21</div>',
        '  </div>',
        '  <div class="cs-ocalc-graph-box"' + (mode === 'scientific' || mode === 'fourFunction' ? ' style="display:none"' : '') + '>',
        '    <canvas class="cs-ocalc-canvas" width="480" height="220"></canvas>',
        '  </div>',
        '  <div class="cs-ocalc-keys">',
        ['sin(', 'cos(', 'tan(', 'sqrt(', '(', ')', '^', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'x', '=', 'pi', 'ln(', 'abs(', 'C'].map(function (k) {
          var cls = k === '=' ? ' is-eq' : (k === 'C' ? ' is-clr' : '');
          return '<button type="button" class="cs-ocalc-key' + cls + '" data-k="' + _esc(k) + '">' + _esc(k) + '</button>';
        }).join(''),
        '  </div>',
        '  <div class="cs-ocalc-note">' + _esc(ar ? 'آلة حاسبة علمية وبيانية مدمجة تعمل 100% بدون إنترنت' : '100% Offline Scientific & Graphing Engine') + '</div>',
        '</div>'
      ].join('');

      var inp = container.querySelector('.cs-ocalc-input');
      var resEl = container.querySelector('.cs-ocalc-result');
      var canvas = container.querySelector('.cs-ocalc-canvas');
      var graphBox = container.querySelector('.cs-ocalc-graph-box');

      function update() {
        var val = (inp && inp.value) || '';
        if (/\bx\b/i.test(val) || /^\s*y\s*=/i.test(val)) {
          if (graphBox) graphBox.style.display = 'block';
          var f0 = _evalMathSafe(val, 0, false);
          resEl.textContent = Number.isFinite(f0) ? ('f(0) = ' + Number(f0.toFixed(6))) : 'y = ' + val.replace(/^\s*y\s*=\s*/i, '');
          _drawOfflineGraph(canvas, val);
        } else {
          var ans = _evalMathSafe(val, 0, false);
          resEl.textContent = Number.isFinite(ans) ? ('= ' + Number(ans.toFixed(8))) : '—';
          if (mode === 'graphing' && graphBox) {
            graphBox.style.display = 'block';
            _drawOfflineGraph(canvas, 'x^2');
          }
        }
      }

      inp.addEventListener('input', update);
      container.querySelectorAll('.cs-ocalc-key').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-k');
          if (k === 'C') { inp.value = ''; resEl.textContent = '= 0'; return; }
          if (k === '=') { update(); return; }
          inp.value += k;
          update();
        });
      });
      update();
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
