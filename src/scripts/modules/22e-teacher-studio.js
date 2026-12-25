/**
 * ClipSAT Print Preview Studio & Teacher Studio v1.0
 * ───────────────────────────────────────────────────────────────────────────
 * Lazy-loaded inside public/js/teacher-mode.js (zero core engine.js cost).
 * Provides:
 *   1. window.CSPrintStudio  — Live Split-Pane Print Preview & Customizer Modal
 *   2. window.CSTeacherStudio — Unified 4-Tab Educator Workspace:
 *        Build & Print | Assign Digitally | Gradebook & Reports | Export (Forms & LMS)
 */
(function () {
  'use strict';

  var PREFS_KEY = 'cs_teacher_prefs_v1';
  var ROSTERS_KEY = 'cs_gradebook_rosters_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isArPage(track) {
    if (typeof window !== 'undefined') {
      if (window.CLIPSAT_LOCALE === 'ar') return true;
      if (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') return true;
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      if (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl') return true;
    }
    return typeof window._ttAr === 'function' ? !!window._ttAr(track) : false;
  }

  function todayStr(ar) {
    try {
      return new Date().toLocaleDateString(ar ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function loadPrefs() {
    var def = {
      schoolName: '',
      teacherName: '',
      className: '',
      logoDataUrl: '',
      paperSize: 'A4',
      orientation: 'portrait',
      columns: 1,
      fontSize: '10.5pt',
      margins: 'standard',
      workspace: 'lines3',
      studentInfoBar: true
    };
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return Object.assign(def, parsed);
      }
    } catch (_) {}
    return def;
  }

  function savePrefs(patch) {
    var cur = Object.assign(loadPrefs(), patch || {});
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(cur)); } catch (_) {}
    return cur;
  }

  var _manifestCache = null;
  function getTracksManifest() {
    if (_manifestCache) return Promise.resolve(_manifestCache);
    return fetch('/data/tracks-manifest.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.tracks)) {
          _manifestCache = data;
          return data;
        }
        return null;
      })
      .catch(function () { return null; });
  }

  function getCanonicalTracksList() {
    if (_manifestCache && Array.isArray(_manifestCache.tracks)) {
      return _manifestCache.tracks.map(function (t) {
        return {
          id: t.slug,
          label: (t.title && t.title.en) || t.slug.toUpperCase(),
          labelAr: (t.title && t.title.ar) || (t.title && t.title.en) || t.slug.toUpperCase(),
          category: t.category || 'Curriculum'
        };
      });
    }
    var vm = window.CSViewMeta || window.VIEW_META || {};
    return Object.keys(vm)
      .filter(function (k) {
        return k !== 'home' && !/^(?:edexcel-4|alevel-|ib-(?:myp|aa-|ai-|hl-))/.test(k);
      })
      .map(function (k) {
        return { id: k, label: vm[k].label || k.toUpperCase(), labelAr: vm[k].label || k.toUpperCase(), category: vm[k].board || 'Curriculum' };
      });
  }

  /* Deterministic Mulberry32 PRNG for Form A / B / C shuffling */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithSeed(arr, seed) {
    var out = arr.slice();
    var rnd = mulberry32(seed);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function _sanitizeAndRenderExistingHtml(s) {
    if (typeof document === 'undefined') return s;
    var tmp = document.createElement('div');
    tmp.innerHTML = s;
    tmp.querySelectorAll('script, style, iframe, object, embed, .katex-mathml, .no-print, .cs-hint-wrap, .cs-flag-btn, .cs-voice-btn').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    tmp.querySelectorAll('*').forEach(function (el) {
      var attrs = Array.prototype.slice.call(el.attributes || []);
      attrs.forEach(function (a) {
        var name = String(a.name || '').toLowerCase();
        var val = String(a.value || '').trim();
        if (name.indexOf('on') === 0 || ((name === 'href' || name === 'src' || name === 'xlink:href') && /^javascript:/i.test(val))) {
          el.removeAttribute(a.name);
        }
      });
    });
    if (window.katex && typeof window.katex.renderToString === 'function') {
      var walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT, null);
      var textNodes = [];
      var tn;
      while ((tn = walker.nextNode())) {
        if (!tn.nodeValue || !/(\\\(|\\\[|\$\$)/.test(tn.nodeValue)) continue;
        if (tn.parentElement && tn.parentElement.closest('.katex, .katex-display, .katex-html, svg')) continue;
        textNodes.push(tn);
      }
      textNodes.forEach(function (node) {
        var rawTxt = node.nodeValue;
        var escTxt = rawTxt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        var rendered = escTxt
          .replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, function (m, g1, g2) {
            try {
              var tex = (g1 != null ? g1 : g2).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
              return window.katex.renderToString(tex, { displayMode: true, output: 'html', throwOnError: false });
            } catch (_) { return m; }
          })
          .replace(/\\\(([\s\S]*?)\\\)/g, function (m, g1) {
            try {
              var tex = g1.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
              return window.katex.renderToString(tex, { displayMode: false, output: 'html', throwOnError: false });
            } catch (_) { return m; }
          });
        if (rendered !== escTxt && node.parentNode) {
          var span = document.createElement('span');
          span.innerHTML = rendered;
          while (span.firstChild) node.parentNode.insertBefore(span.firstChild, node);
          node.parentNode.removeChild(node);
        }
      });
    }
    return tmp.innerHTML;
  }

  function renderMathHtml(raw) {
    var s = raw == null ? '' : String(raw);
    if (!s) return '';
    /* Preserve already-rendered KaTeX DOM (e.g. from printCQ) instead of HTML-escaping <bdi>/<span style=...> via CSQuizMath */
    if (/class=["'][^"']*\b(?:katex|katex-html|cs-math-bdi)\b/i.test(s)) {
      return _sanitizeAndRenderExistingHtml(s);
    }
    var html = s;
    if (typeof window.CSQuizMath === 'function') {
      html = window.CSQuizMath(s);
    } else {
      html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      /* restore safe formatting tags */
      html = html.replace(/&lt;(\/?(?:br|b|strong|i|em|u|sub|sup|p|ul|ol|li|table|thead|tbody|tr|th|td|div|span)\b[^&]*?)&gt;/gi, '<$1>');
    }
    /* Synchronously pre-render delimited TeX via KaTeX when loaded so print preview never races auto-render */
    if (window.katex && typeof window.katex.renderToString === 'function' && html.indexOf('katex') === -1) {
      html = html.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, function (m, g1, g2) {
        try {
          return window.katex.renderToString((g1 != null ? g1 : g2).trim(), { displayMode: true, output: 'html', throwOnError: false });
        } catch (_) { return m; }
      });
      html = html.replace(/\\\(([\s\S]*?)\\\)/g, function (m, g1) {
        try {
          return window.katex.renderToString(g1.trim(), { displayMode: false, output: 'html', throwOnError: false });
        } catch (_) { return m; }
      });
    }
    return html;
  }

  function isPlainTableFig(f) {
    if (!f || typeof f !== 'object') return false;
    if (f.type && f.type !== 'table') return false;
    if (f.cols || f.columns || f.colLabels || f.col_labels || f.column_labels || f.columnLabels || f.col_totals || f.column_totals || f.cell_values || f.observed) return false;
    if (Array.isArray(f.rows) && f.rows.length && !Array.isArray(f.rows[0])) return false;
    return f.type === 'table' || Array.isArray(f.headers) || Array.isArray(f.rows);
  }

  function renderQuestionFigHtml(q, figLang) {
    var _loc = window.CSItemLocale;
    var f = null;
    if (figLang === 'ar' && q.figure_ar) f = q.figure_ar;
    else if (figLang === 'en' && q.figure && !q._figIsAr) f = q.figure;
    else f = (_loc && typeof _loc.figure === 'function') ? _loc.figure(q, figLang) : (q.figure || q.fig || q.table);
    var figHtml = (!f && q.figureHtml) ? q.figureHtml : null;
    if (!f && !figHtml) return '';
    if (typeof f === 'string') return '<div class="ps-fig">' + f + '</div>';
    if (figHtml) return '<div class="ps-fig">' + figHtml + '</div>';
    if (isPlainTableFig(f)) {
      var hdrs = (Array.isArray(f.headers) ? f.headers : []).map(function (th) { return '<th>' + renderMathHtml(th) + '</th>'; }).join('');
      var rws = (Array.isArray(f.rows) ? f.rows : (Array.isArray(f.data) ? f.data : [])).map(function (r) {
        return '<tr>' + (Array.isArray(r) ? r.map(function (c) { return '<td>' + renderMathHtml(c) + '</td>'; }).join('') : '<td>' + renderMathHtml(r) + '</td>') + '</tr>';
      }).join('');
      return '<div class="ps-fig"><table class="exam-table">' + (hdrs ? '<thead><tr>' + hdrs + '</tr></thead>' : '') + '<tbody>' + rws + '</tbody></table></div>';
    }
    var spec = Object.assign({}, f, figLang ? { _lang: figLang } : {});
    if (typeof window._renderFig === 'function') return '<div class="ps-fig">' + window._renderFig(spec) + '</div>';
    if (typeof window.renderMathFigure === 'function') return '<div class="ps-fig">' + window.renderMathFigure(spec) + '</div>';
    return '';
  }

  function buildQrBadgeHtml(url, ar, labelText) {
    if (!url || !window.CSCustomCart || typeof window.CSCustomCart.getQrSvg !== 'function') return '';
    var svg = window.CSCustomCart.getQrSvg(url);
    return '<div class="ps-qr-box">'
      + '<div class="ps-qr-svg">' + svg + '</div>'
      + '<div class="ps-qr-lbl">' + esc(labelText || (ar ? 'امسح للحل أو التصحيح' : 'Scan for Digital / Key')) + '</div>'
      + '</div>';
  }

  function workSpaceHtml(ws, ar) {
    if (!ws || ws === 'none') return '';
    if (ws === 'lines3' || ws === 'lines6') {
      var n = ws === 'lines6' ? 6 : 3;
      var lines = '';
      for (var i = 0; i < n; i++) lines += '<div class="ps-ws-line"></div>';
      return '<div class="ps-ws">' + lines + '</div>';
    }
    if (ws === 'box') {
      return '<div class="ps-ws ps-ws-box"><span class="ps-ws-cap">' + (ar ? 'خطوات الحل' : 'Work Space') + '</span></div>';
    }
    if (ws === 'grid') {
      return '<div class="ps-ws ps-ws-grid"><span class="ps-ws-cap">' + (ar ? 'شبكة الرسم والحل' : 'Grid Work Space') + '</span></div>';
    }
    return '';
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     1. window.CSPrintStudio — Live Split-Pane Print Preview & Customizer
     ═══════════════════════════════════════════════════════════════════════════ */
  window.CSPrintStudio = (function () {
    var _state = null;
    var _previewTimer = null;

    function _basePrintCss(s) {
      var p = s.prefs;
      var isLand = p.orientation === 'landscape';
      var pageSize = (p.paperSize === 'Letter' ? 'letter' : 'A4') + (isLand ? ' landscape' : '');
      var pad = p.margins === 'compact' ? '11mm 11mm 14mm 11mm' : '16mm 15mm 18mm 15mm';
      var cols = Number(p.columns) === 2 ? 2 : 1;
      return ':root{--fig-bg:#ffffff;--fig-border:#cbd5e1;--fig-ink:#0E1726;--fig-muted:#475569;--fig-grid:#cbd5e1;--fig-indigo:#1E3A6E;--fig-indigo-2:#2B5BA8;--fig-indigo-soft:rgba(30,58,110,.09);--fig-indigo-fill2:rgba(30,62,112,.14);--fig-amber:#B8801F;--fig-amber-text:#784F08;--fig-amber-soft:rgba(184,128,31,.12);--fig-teal:#0e7490;--fig-purple:#7C3AED;--fig-rose:#D94656}'
        + '@page{size:' + pageSize + ';margin:' + pad + ';@bottom-right{content:"Page " counter(page) " of " counter(pages);font-family:system-ui,sans-serif;font-size:7.5pt;color:#64748b}}'
        + '*{box-sizing:border-box}'
        + '.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}'
        + '.no-print,.ix-section,.ix-box,.ix-opts,.ix-fb,.ix-again,.we-actions,.problem-actions,.ps-item-actions,.sol-btn,.copy-eq-btn,.btn-intuition-ar,.btn-twin-prob,.btn-ex-graph,.cs-flag-btn,.cs-voice-btn,.cs-teacher-print-bar,.cs-practice-pager,.ai-disclosure,.cs-gform-toolbar,.btn,.explorer,.see-also,.chapter-objectives{display:none!important}'
        + 'body{margin:0;padding:12pt 16pt;background:#fff;color:#0f172a;font-family:Georgia,"Times New Roman",serif;font-size:' + esc(p.fontSize || '10.5pt') + ';line-height:1.55}'
        + 'body[dir="rtl"]{direction:rtl;text-align:right;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}'
        + '.cs-math-bdi{direction:ltr!important;unicode-bidi:isolate!important;display:inline!important}'
        + '.katex{display:inline!important;direction:ltr!important;unicode-bidi:isolate!important;color:#000!important}'
        + '.katex *{color:#000!important}'
        + '.katex svg{fill:currentColor!important;stroke:currentColor!important}'
        + '.katex svg path{fill:currentColor!important;stroke:none!important}'
        + '.katex-display{display:block!important;direction:ltr!important;unicode-bidi:isolate!important;max-width:100%!important;overflow:visible!important;margin:6pt 0!important;break-inside:avoid;page-break-inside:avoid}'
        + 'table.cs-print-shell{width:100%;border-collapse:collapse;border:none!important;margin:0!important}'
        + 'table.cs-print-shell>thead>tr>th,table.cs-print-shell>thead>tr>td,table.cs-print-shell>tbody>tr>td{border:none!important;padding:0!important;text-align:inherit!important;background:transparent!important;vertical-align:top}'
        + 'table.cs-print-shell>thead{display:table-header-group}'
        + '.ps-run-hdr{display:flex;align-items:center;justify-content:space-between;gap:10pt;border-bottom:2pt solid #1E3A6E;padding-bottom:6pt;margin-bottom:10pt;font-family:system-ui,sans-serif}'
        + '.ps-brand-left{display:flex;align-items:center;gap:8pt;min-width:0}'
        + '.ps-logo{height:30pt;width:auto;max-width:74pt;object-fit:contain;border-radius:4pt;flex-shrink:0}'
        + '.ps-logo-fallback{width:28pt;height:28pt;border-radius:6pt;background:#1E3A6E;color:#fff;font-weight:800;font-family:Georgia,serif;display:flex;align-items:center;justify-content:center;font-size:14pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-school{font-size:10.5pt;font-weight:800;color:#0f172a}'
        + '.ps-subline{font-size:7.8pt;color:#475569}'
        + '.ps-hdr-mid{flex:1;text-align:center;min-width:0;padding:0 6pt}'
        + '.ps-doc-badge{display:inline-block;font-size:7pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#B8801F;margin-bottom:1pt}'
        + '.ps-doc-title{font-size:12pt;font-weight:800;color:#1E3A6E;line-height:1.2}'
        + '.ps-doc-sub{font-size:8.2pt;color:#475569}'
        + '.ps-hdr-right{display:flex;align-items:center;gap:8pt;flex-shrink:0}'
        + '.ps-meta-col{font-size:7.8pt;color:#475569;text-align:end;line-height:1.5}'
        + '.ps-meta-col strong{color:#0f172a}'
        + '.ps-qr-box{display:flex;flex-direction:column;align-items:center;border:1pt solid #cbd5e1;border-radius:4pt;padding:3pt;background:#fff}'
        + '.ps-qr-svg svg{width:38pt!important;height:38pt!important;display:block}'
        + '.ps-qr-lbl{font-size:5.5pt;color:#475569;margin-top:1pt;white-space:nowrap}'
        + '.ps-info-bar{display:grid;grid-template-columns:2fr 1.2fr 1fr .9fr;gap:10pt;border:1.2pt solid #cbd5e1;border-radius:5pt;padding:6pt 10pt;margin-bottom:10pt;font-family:system-ui,sans-serif;font-size:8.2pt;background:#f8fafc;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-info-bar label{display:block;font-size:6.8pt;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin-bottom:4pt}'
        + '.ps-info-line{border-bottom:1pt solid #64748b;height:12pt}'
        + '.ps-instr{background:#f8fafc;border-inline-start:3pt solid #1E3A6E;padding:6pt 10pt;margin-bottom:12pt;font-size:8.8pt;color:#334155;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-q-grid{display:block}'
        + (cols === 2 ? '.ps-q-grid{column-count:2;column-gap:16pt;column-rule:1pt solid #e2e8f0}' : '')
        + '.ps-item{display:flex;gap:8pt;align-items:flex-start;margin-bottom:13pt;padding-bottom:10pt;border-bottom:.75pt dashed #cbd5e1;break-inside:avoid;page-break-inside:avoid}'
        + '.ps-qnum{width:19pt;height:19pt;border-radius:50%;background:#1E3A6E;color:#fff;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;font-weight:700;font-size:8.5pt;flex-shrink:0;margin-top:1pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-qbody{flex:1;min-width:0}'
        + '.ps-qhead-meta{display:flex;align-items:center;gap:6pt;margin-bottom:3pt;font-family:system-ui,sans-serif;font-size:7pt;color:#64748b}'
        + '.ps-tag{background:#e2e8f0;color:#1e293b;padding:1pt 5pt;border-radius:3pt;font-weight:700}'
        + '.ps-stem{margin-bottom:6pt}'
        + '.ps-bi-row{display:grid;grid-template-columns:1fr 1fr;gap:10pt;align-items:start;margin-bottom:6pt}'
        + '.ps-bi-ar{direction:rtl;text-align:right;border-inline-start:1pt solid #e2e8f0;padding-inline-start:8pt}'
        + '.ps-bi-en{direction:ltr;text-align:left}'
        + '.ps-fig{margin:6pt auto;text-align:center;max-width:100%;break-inside:avoid;page-break-inside:avoid}'
        + '.ps-fig svg,.ps-fig svg.mfig-svg,.lesson-figure-svg>svg,.mfig svg,.fep-figure svg{width:auto!important;max-width:' + (cols === 2 ? '190pt' : '255pt') + '!important;max-height:' + (cols === 2 ? '145pt' : '185pt') + '!important;height:auto!important;display:block!important;margin:4pt auto!important;direction:ltr!important;unicode-bidi:isolate;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + 'table.exam-table,.ps-fig table,.ps-body table,.lp-vocab{border-collapse:collapse;margin:6pt auto;font-size:9pt;width:auto!important;max-width:100%;break-inside:avoid;page-break-inside:avoid}'
        + '.lp-vocab{width:100%!important}'
        + 'table.exam-table th,table.exam-table td,.ps-fig table th,.ps-fig table td,.ps-body table th,.ps-body table td,.lp-vocab th,.lp-vocab td{border:1pt solid #94a3b8;padding:4pt 8pt}'
        + 'table.exam-table th,.ps-fig table th,.ps-body table th,.lp-vocab th{background:#e8edf8!important;color:#1E3A6E!important;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4pt 12pt;margin-top:4pt}'
        + '.ps-opts.ps-opts-1{grid-template-columns:1fr}'
        + '.ps-opt{display:flex;align-items:baseline;gap:5pt;padding:2pt 4pt;border-radius:3pt;border:1pt solid transparent}'
        + '.ps-opt.ps-opt-correct{background:#dcfce7!important;border-color:#16a34a!important;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-opt-lt{font-weight:700;color:#1E3A6E;flex-shrink:0}'
        + '.ps-qc-grid{display:grid;grid-template-columns:1fr 1fr;border:1.2pt solid #1E3A6E;border-radius:4pt;margin:6pt 0;overflow:hidden;break-inside:avoid}'
        + '.ps-qc-col{padding:6pt 8pt;text-align:center}'
        + '.ps-qc-col:first-child{border-inline-end:1.2pt solid #1E3A6E}'
        + '.ps-qc-hdr{font-family:system-ui,sans-serif;font-size:7pt;font-weight:800;text-transform:uppercase;color:#475569;margin-bottom:3pt}'
        + '.ps-spr-box{display:inline-flex;align-items:center;gap:6pt;border:1.2pt dashed #64748b;border-radius:4pt;padding:4pt 10pt;margin-top:5pt;font-family:system-ui,sans-serif;font-size:8.5pt;color:#475569}'
        + '.ps-ws{margin-top:8pt}'
        + '.ps-ws-line{border-bottom:.9pt solid #cbd5e1;height:20pt}'
        + '.ps-ws-box{border:1pt solid #cbd5e1;border-radius:4pt;height:78pt;padding:4pt 8pt;background:#fff}'
        + '.ps-ws-grid{border:1pt solid #94a3b8;border-radius:4pt;height:96pt;padding:4pt 8pt;background-color:#fff;background-image:radial-gradient(#cbd5e1 .8pt,transparent .8pt);background-size:14pt 14pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-ws-cap{font-family:system-ui,sans-serif;font-size:6.8pt;color:#94a3b8;text-transform:uppercase}'
        + '.ps-sol-inline{margin-top:6pt;padding:6pt 9pt;background:#f0f9ff!important;border-inline-start:2.5pt solid #0284c7;font-size:9pt;border-radius:3pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-page-break{page-break-before:always;break-before:page}'
        + '.ps-key-table{width:100%;border-collapse:collapse;font-size:9pt;font-family:system-ui,sans-serif}'
        + '.ps-key-table th,.ps-key-table td{border:1pt solid #cbd5e1;padding:5pt 8pt;vertical-align:top;text-align:start}'
        + '.ps-key-table th{background:#1E3A6E!important;color:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-omr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130pt,1fr));gap:6pt 14pt;border:1.5pt solid #1E3A6E;border-radius:6pt;padding:12pt}'
        + '.ps-omr-row{display:flex;align-items:center;gap:5pt;font-family:system-ui,sans-serif;font-size:8.5pt;font-weight:700}'
        + '.ps-omr-bub{width:15pt;height:15pt;border-radius:50%;border:1.2pt solid #0f172a;display:inline-flex;align-items:center;justify-content:center;font-size:7pt}'
        + '.fep-anssheet{border:1.5pt solid #ccc;padding:12pt 18pt;margin-bottom:24pt;background:#fff;page-break-after:always}'
        + '.fep-anssheet-title{font-family:sans-serif;font-size:7pt;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#555;margin-bottom:8pt;padding-bottom:5pt;border-bottom:1pt solid #ddd}'
        + '.fep-bubbles{display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(24pt + var(--fep-nopt,5) * 23pt),1fr));gap:7pt 16pt}'
        + '.fep-bubble-row{display:flex;align-items:center;gap:5pt;font-size:8pt;font-family:sans-serif;break-inside:avoid}'
        + '.fep-bnum{width:19pt;text-align:right;font-weight:700;color:#555;flex-shrink:0}'
        + '.fep-bubble{width:18pt;height:18pt;border-radius:50%;border:1.5pt solid #000!important;display:flex;align-items:center;justify-content:center;font-size:7pt;font-weight:700;flex-shrink:0;background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.ps-footer{margin-top:16pt;padding-top:6pt;border-top:1pt solid #cbd5e1;display:flex;justify-content:space-between;font-family:system-ui,sans-serif;font-size:7.5pt;color:#64748b}'
        /* Chapter / Lesson Plan / Formula card styling */
        + '.callout{border:1pt solid #cbd5e1;border-inline-start:3.5pt solid #1E3A6E;border-radius:5pt;padding:8pt 10pt;margin:8pt 0;break-inside:avoid}'
        + '.callout.thm{border-inline-start-color:#7c3aed;background:#faf5ff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.callout.def{border-inline-start-color:#2563eb;background:#eff6ff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.callout.note{border-inline-start-color:#d97706;background:#fffbeb;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.fcard,.we-card,.example,.problem,.cs-chapter-frq{border:1pt solid #cbd5e1;border-radius:6pt;padding:9pt 11pt;margin:8pt 0;break-inside:avoid}'
        + '.we-solution-reveal>summary,.cs-chapter-frq-solution>summary,.cs-chapter-frq-rubric>summary{list-style:none!important;font-weight:700;color:#1E3A6E;padding:4pt 0 2pt}'
        + '.we-solution-reveal>summary::-webkit-details-marker,.we-solution-reveal>summary>span:first-child{display:none!important}'
        + '.cs-guided-workbox{border:1pt dashed #94a3b8;border-radius:4pt;padding:6pt 10pt;margin-top:6pt;background:#fcfdff}'
        + '.cs-guided-label{font-size:7.5pt;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:3pt}'
        + '.cs-guided-line{border-bottom:1pt solid #cbd5e1;height:21pt}'
        + '.lp-sec{margin-bottom:12pt;break-inside:avoid}'
        + '.lp-sh{background:#1E3A6E!important;color:#fff!important;padding:4pt 9pt;font-family:system-ui,sans-serif;font-size:8.5pt;font-weight:700;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.lp-sh.amber{background:#92650F!important}'
        + '.lp-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8pt}'
        + '.lp-box{border:1pt solid #cbd5e1;border-radius:4pt;padding:6pt 8pt;font-size:9.2pt}'
        + '.fpc-grid{display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:9pt}'
        + '.fpc-card{border:1pt solid #cbd5e1;border-radius:6pt;padding:8pt 10pt;break-inside:avoid}'
        + '.fpc-head{display:flex;justify-content:space-between;gap:8pt;border-bottom:1pt solid #e2e8f0;padding-bottom:3pt;margin-bottom:5pt;font-weight:700;color:#1E3A6E;font-size:9.5pt}'
        + '.fpc-body{font-size:8.8pt;line-height:1.45}'
        + '@media screen{body{max-width:' + (isLand ? '297mm' : '210mm') + ';margin:14pt auto;box-shadow:0 4pt 24px rgba(15,23,42,.12);min-height:260mm}}'
        + '@media print{body{margin:0!important;padding:0!important;box-shadow:none!important;max-width:100%!important}}';
    }

    function _renderShellDoc(s, bodyInnerHtml) {
      var p = s.prefs;
      var ar = s.langMode === 'ar' || (s.langMode !== 'en' && s.dir === 'rtl');
      var dir = ar ? 'rtl' : 'ltr';
      var origin = (window.location && window.location.origin) || '';
      var logoSrc = p.logoDataUrl || ((document.getElementById('site-logo-img') || {}).src || '');
      var schoolTxt = p.schoolName || (ar ? 'منصة ClipSAT التعليمية' : 'ClipSAT Academy');
      var authorSub = p.teacherName ? ((ar ? 'إعداد: ' : 'By: ') + p.teacherName) : 'Mr. Mohamed Abdallah · clipsat.org';
      var assignUrl = (s.showQrCompanion && s.qrUrl) ? s.qrUrl : '';
      var hdrHtml = '<div class="ps-run-hdr">'
        + '<div class="ps-brand-left">'
        + (logoSrc ? '<img class="ps-logo" src="' + esc(logoSrc) + '" alt="Logo">' : '<div class="ps-logo-fallback">C</div>')
        + '<div><div class="ps-school">' + esc(schoolTxt) + '</div><div class="ps-subline">' + esc(authorSub) + '</div></div>'
        + '</div>'
        + '<div class="ps-hdr-mid">'
        + '<div class="ps-doc-badge">' + esc(s.docLabel || (ar ? 'نموذج تعليمي' : 'Educator Printout')) + (s.activeFormLabel ? ' · ' + esc(s.activeFormLabel) : '') + '</div>'
        + '<div class="ps-doc-title">' + esc(s.title || 'ClipSAT') + '</div>'
        + (s.subtitle ? '<div class="ps-doc-sub">' + esc(s.subtitle) + '</div>' : '')
        + '</div>'
        + '<div class="ps-hdr-right">'
        + '<div class="ps-meta-col">'
        + (p.className ? '<div><strong>' + esc(p.className) + '</strong></div>' : '')
        + (s.timeLimit ? '<div>' + (ar ? 'الزمن: ' : 'Time: ') + '<strong>' + esc(s.timeLimit) + '</strong></div>' : '')
        + '<div><strong>' + esc(todayStr(ar)) + '</strong></div>'
        + '</div>'
        + (assignUrl ? buildQrBadgeHtml(assignUrl, ar) : '')
        + '</div></div>';

      return '<!DOCTYPE html><html lang="' + (ar ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8">'
        + '<title>' + esc(s.title || 'ClipSAT Print Preview') + '</title>'
        + '<link rel="stylesheet" href="' + origin + '/vendor/katex/katex.min.css?v=20261206b">'
        + '<style>' + _basePrintCss(s) + (s.extraCss || '') + '</style>'
        + '</head><body dir="' + dir + '">'
        + '<table class="cs-print-shell"><thead><tr><th>' + hdrHtml + '</th></tr></thead>'
        + '<tbody><tr><td class="ps-body">' + bodyInnerHtml + '</td></tr></tbody></table>'
        + '<div class="ps-footer"><span>' + esc(schoolTxt) + ' · ' + esc(authorSub) + '</span><span>' + esc(s.title || '') + '</span><span>clipsat.org</span></div>'
        + '</body></html>';
    }

    function _renderQuestionPaperSection(s, qsSlice, formTag) {
      var p = s.prefs;
      var langMode = s.langMode || (s.dir === 'rtl' ? 'ar' : 'en');
      var ar = langMode === 'ar' || (langMode === 'both' && s.dir === 'rtl');
      var mode = s.outputMode || 'student';
      var out = '';
      if (formTag) {
        out += '<div class="lp-sh" style="display:flex;justify-content:space-between"><span>' + esc(formTag) + '</span><span>' + qsSlice.length + (ar ? ' سؤالًا' : ' Questions') + '</span></div>';
      }
      if (p.studentInfoBar && !formTag) {
        out += '<div class="ps-info-bar">'
          + '<div><label>' + (ar ? 'اسم الطالب' : 'Student Name') + '</label><div class="ps-info-line"></div></div>'
          + '<div><label>' + (ar ? 'الصف / الشعبة' : 'Class / Section') + '</label><div class="ps-info-line"></div></div>'
          + '<div><label>' + (ar ? 'التاريخ' : 'Date') + '</label><div class="ps-info-line"></div></div>'
          + '<div><label>' + (ar ? 'الدرجة' : 'Score') + '</label><div class="ps-info-line"></div></div>'
          + '</div>';
      }
      if (s.instructions && !formTag) {
        out += '<div class="ps-instr">' + esc(s.instructions) + '</div>';
      }
      out += '<div class="ps-q-grid">';
      var LTR_EN = ['A', 'B', 'C', 'D', 'E', 'F'];
      var LTR_AR = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
      qsSlice.forEach(function (q, qi) {
        var ltrArr = ar ? LTR_AR : LTR_EN;
        var ansIdx = q.answer != null ? q.answer : (q.correct != null ? q.correct : q.correctIndex);
        var qDomain = q.domain || q.topic_id || '';
        var qDiff = q.difficulty || q.diff || '';
        var qMarks = q.marks || q.points || '';
        var stemHtml = '';
        if (langMode === 'both') {
          var arStem = q.text_ar || q.q_ar || (q.text && typeof q.text === 'object' ? q.text.ar : '') || (window.CSItemLocale && q.text_en ? q.text_ar : '') || q.text || q.q || '';
          var enStem = q.text_en || q.q_en || (q.text && typeof q.text === 'object' ? q.text.en : '') || q.text || q.q || '';
          if (arStem && enStem && arStem !== enStem) {
            stemHtml = '<div class="ps-bi-row"><div class="ps-bi-en">' + renderMathHtml(enStem) + '</div><div class="ps-bi-ar">' + renderMathHtml(arStem) + '</div></div>';
          } else {
            stemHtml = '<div class="ps-stem">' + renderMathHtml(enStem || arStem) + '</div>';
          }
        } else if (langMode === 'ar') {
          var txtAr = q.text_ar || q.q_ar || (window.CSItemLocale ? window.CSItemLocale.text(q, 'ar') : '') || q.text || q.q || q.stem || '';
          stemHtml = '<div class="ps-stem">' + renderMathHtml(txtAr) + '</div>';
        } else {
          var txtEn = q.text_en || q.q_en || (window.CSItemLocale ? window.CSItemLocale.text(q, 'en') : '') || q.text || q.q || q.stem || '';
          stemHtml = '<div class="ps-stem">' + renderMathHtml(txtEn) + '</div>';
        }

        var figH = renderQuestionFigHtml(q, langMode === 'both' ? 'en' : langMode);
        var qcHtml = '';
        if (q.type === 'qc' || q.colA != null || q.col_a != null) {
          qcHtml = '<div class="ps-qc-grid">'
            + '<div class="ps-qc-col"><div class="ps-qc-hdr">' + (ar ? 'القيمة الأولى' : 'Quantity A') + '</div><div>' + renderMathHtml(q.colA != null ? q.colA : (q.col_a || '')) + '</div></div>'
            + '<div class="ps-qc-col"><div class="ps-qc-hdr">' + (ar ? 'القيمة الثانية' : 'Quantity B') + '</div><div>' + renderMathHtml(q.colB != null ? q.colB : (q.col_b || '')) + '</div></div>'
            + '</div>';
        }

        var partsHtml = '';
        if (Array.isArray(q.parts) && q.parts.length) {
          partsHtml = '<div style="margin:4pt 0">' + q.parts.map(function (pt) {
            var lbl = pt.label || '';
            var pr = (typeof pt === 'object' && pt.prompt) ? (ar ? (pt.prompt.ar || pt.prompt.en) : (pt.prompt.en || pt.prompt.ar)) : String(pt.text || pt || '');
            return '<div style="margin:3pt 0"><strong>' + esc(lbl) + '</strong> ' + renderMathHtml(pr) + (pt.marks ? ' <em>[' + pt.marks + ']</em>' : '') + '</div>';
          }).join('') + '</div>';
        }

        var choices = (langMode === 'ar' && Array.isArray(q.choices_ar) && q.choices_ar.length)
          ? q.choices_ar
          : ((window.CSItemLocale && typeof window.CSItemLocale.choices === 'function') ? (window.CSItemLocale.choices(q, langMode === 'ar' ? 'ar' : 'en') || q.choices || []) : (q.choices || q.options || []));
        var optsHtml = '';
        if (choices.length) {
          var longOpt = choices.some(function (c) { return String(c || '').length > 42 || String(c || '').indexOf('\\frac') !== -1; });
          optsHtml = '<div class="ps-opts' + (longOpt ? ' ps-opts-1' : '') + '">' + choices.map(function (c, ci) {
            var isCor = (mode === 'teacher_inline' && typeof ansIdx === 'number' && ansIdx === ci);
            return '<div class="ps-opt' + (isCor ? ' ps-opt-correct' : '') + '"><span class="ps-opt-lt">(' + (ltrArr[ci] || String.fromCharCode(65 + ci)) + ')</span><span>' + renderMathHtml(c) + '</span></div>';
          }).join('') + '</div>';
        } else {
          optsHtml = '<div class="ps-spr-box">' + (ar ? 'الإجابة:' : 'Answer:') + ' ________________________</div>';
        }

        var solInlineHtml = '';
        if (mode === 'teacher_inline') {
          var sol = (langMode === 'ar' && q.sol_ar) ? q.sol_ar : ((window.CSItemLocale ? window.CSItemLocale.sol(q, langMode === 'ar' ? 'ar' : 'en') : '') || q.sol || q.explanation || '');
          var ansStr = (typeof ansIdx === 'number' && ltrArr[ansIdx]) ? ('(' + ltrArr[ansIdx] + ')') : (q.ans != null ? String(q.ans) : String(ansIdx != null ? ansIdx : ''));
          if (ansStr || sol) {
            solInlineHtml = '<div class="ps-sol-inline"><strong>' + (ar ? 'الحل: ' : 'Answer & Solution: ') + esc(ansStr) + '</strong>' + (sol ? (' — ' + renderMathHtml(sol)) : '') + '</div>';
          }
        }

        out += '<div class="ps-item">'
          + '<div class="ps-qnum">' + (qi + 1) + '</div>'
          + '<div class="ps-qbody">'
          + ((qDomain || qDiff || qMarks) ? '<div class="ps-qhead-meta">'
            + (qDomain ? '<span class="ps-tag">' + esc(qDomain) + '</span>' : '')
            + (qDiff ? '<span>' + esc(qDiff) + '</span>' : '')
            + (qMarks ? '<span>[' + esc(qMarks) + (ar ? ' درجة' : ' pts') + ']</span>' : '')
            + '</div>' : '')
          + stemHtml + figH + qcHtml + partsHtml + optsHtml
          + (mode !== 'teacher_inline' ? workSpaceHtml(p.workspace, ar) : '')
          + solInlineHtml
          + '</div></div>';
      });
      out += '</div>';
      return out;
    }

    function _renderKeySection(s, versionSets) {
      var ar = s.langMode === 'ar' || (s.langMode !== 'en' && s.dir === 'rtl');
      var mode = s.outputMode || 'student';
      if (mode !== 'student_end_key' && mode !== 'student_end_sol') return '';
      var showSol = (mode === 'student_end_sol');
      var ltrArr = ar ? ['أ', 'ب', 'ج', 'د', 'هـ', 'و'] : ['A', 'B', 'C', 'D', 'E', 'F'];
      var out = '<div class="ps-page-break"></div><div class="lp-sh amber">' + (showSol ? (ar ? 'نموذج الإجابة والحلول التفصيلية' : 'Answer Key & Worked Solutions') : (ar ? 'مفتاح الإجابات' : 'Answer Key')) + '</div>';
      versionSets.forEach(function (vset) {
        if (vset.label) out += '<h4 style="margin:10pt 0 4pt;color:#1E3A6E;font-family:system-ui,sans-serif">' + esc(vset.label) + '</h4>';
        out += '<table class="ps-key-table"><thead><tr><th style="width:36pt">#</th><th style="width:90pt">' + (ar ? 'الإجابة' : 'Answer') + '</th><th>' + (showSol ? (ar ? 'خطوات الحل' : 'Worked Solution') : (ar ? 'الموضوع / المهارة' : 'Topic / Domain')) + '</th></tr></thead><tbody>';
        vset.questions.forEach(function (q, qi) {
          var ansIdx = q.answer != null ? q.answer : (q.correct != null ? q.correct : q.correctIndex);
          var choices = (window.CSItemLocale ? window.CSItemLocale.choices(q, ar ? 'ar' : 'en') : null) || q.choices || q.options || [];
          var ansLbl = (typeof ansIdx === 'number' && ltrArr[ansIdx]) ? (ltrArr[ansIdx] + (choices[ansIdx] ? ' · ' + renderMathHtml(choices[ansIdx]) : '')) : renderMathHtml(q.ans != null ? q.ans : (ansIdx != null ? ansIdx : '—'));
          var sol = (ar && q.sol_ar) ? q.sol_ar : ((window.CSItemLocale ? window.CSItemLocale.sol(q, ar ? 'ar' : 'en') : '') || q.sol || q.explanation || '');
          var infoCol = showSol ? (sol ? renderMathHtml(sol) : esc(q.domain || '—')) : esc(q.domain || q.difficulty || '—');
          out += '<tr><td style="text-align:center;font-weight:700">' + (qi + 1) + '</td><td style="font-weight:700;color:#15803d">' + ansLbl + '</td><td>' + infoCol + '</td></tr>';
        });
        out += '</tbody></table>';
      });
      return out;
    }

    function _buildPreviewHtml() {
      var s = _state;
      if (!s) return '';
      var ar = s.langMode === 'ar' || (s.langMode !== 'en' && s.dir === 'rtl');
      if (s.kind === 'html') {
        return _renderShellDoc(s, s.bodyHtml || '');
      }
      if (s.kind === 'chapter') {
        var el = s.sourceEl;
        if (!el) return _renderShellDoc(s, '<p>No chapter content selected.</p>');
        var clone = el.cloneNode(true);
        /* Capture live canvas explorers at 2x resolution before stripping UI sliders */
        var snapshotsHtml = '';
        if (s.includeExplorerSnapshot) {
          el.querySelectorAll('.explorer').forEach(function (ex) {
            var cvs = ex.querySelector('canvas');
            if (!cvs) return;
            try {
              var png = cvs.toDataURL('image/png');
              var titleEl = ex.querySelector('.ex-top .et');
              var tTxt = titleEl ? titleEl.textContent.trim() : 'Explorer Graph';
              snapshotsHtml += '<div class="fcard"><div class="ft">' + esc(tTxt) + '</div><div class="ps-fig"><img src="' + png + '" style="max-width:260pt;max-height:185pt;height:auto;border:1pt solid #e2e8f0;border-radius:4pt"></div></div>';
            } catch (_) {}
          });
        }
        var strip = [
          '.cs-live-slopefield', '.cs-voice-btn', '.cs-chapter-pager',
          '.no-print', '.ix-section', '.ix-box', '.we-actions', '.problem-actions',
          '.ps-item-actions', '.sol-btn', '.sol-toggle', '.copy-eq-btn',
          '.btn-intuition-ar', '.btn-twin-prob', '.btn-ex-graph', '.cs-flag-btn',
          '.explorer', '.ch-quiz-wrap', '.cq-bar', '.dg-wrap', '.sticky-wrap',
          '.see-also', '.chapter-objectives', '.cs-teacher-print-bar', '.cs-practice-pager', '.ai-disclosure', '.cs-gform-toolbar', '.btn'
        ];
        if (!s.includeHints) strip.push('.problem-hints');
        if (!s.includeCallouts) strip.push('.callout:not(.ex):not(.warn)');
        if (!s.includeExamples) strip.push('.we-card', '.example', '.callout.ex');
        if (!s.includeProblems) strip.push('.problem', '.cs-chapter-frq', '.callout.warn');
        clone.querySelectorAll(strip.join(',')).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        if (s.langMode === 'both') {
          clone.querySelectorAll('[data-bilingual] > [hidden], .i18n-en[hidden], .i18n-ar[hidden]').forEach(function (n) { n.removeAttribute('hidden'); });
        } else {
          clone.querySelectorAll('[hidden]').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        }
        clone.querySelectorAll('details.we-solution-reveal, details.cs-chapter-frq-solution, details.cs-chapter-frq-rubric, .callout.warn details').forEach(function (d) {
          if (!s.includeSolutions) {
            if (s.guidedNotes && d.classList.contains('we-solution-reveal')) {
              var box = document.createElement('div');
              box.className = 'cs-guided-workbox';
              box.innerHTML = '<div class="cs-guided-label">' + (ar ? 'مساحة الحل والشرح' : 'Guided Lecture Work Space') + '</div><div class="cs-guided-line"></div><div class="cs-guided-line"></div><div class="cs-guided-line"></div>';
              d.parentNode.replaceChild(box, d);
            } else if (d.parentNode) d.parentNode.removeChild(d);
          } else {
            d.setAttribute('open', '');
          }
        });
        if (!s.includeSolutions) {
          clone.querySelectorAll('.solution').forEach(function (sol) {
            if (s.guidedNotes) {
              var box = document.createElement('div');
              box.className = 'cs-guided-workbox';
              box.innerHTML = '<div class="cs-guided-line"></div><div class="cs-guided-line"></div><div class="cs-guided-line"></div>';
              sol.parentNode.replaceChild(box, sol);
            } else if (sol.parentNode) sol.parentNode.removeChild(sol);
          });
        }
        var chHtml = '<div class="ps-q-grid">' + clone.innerHTML + snapshotsHtml + '</div>';
        return _renderShellDoc(s, chHtml);
      }

      if (s.kind === 'lessonPlan') {
        var mins = parseInt(s.lpDuration || '50', 10) || 50;
        var tIntro = Math.max(5, Math.round(mins * 0.15));
        var tEx = Math.max(10, Math.round(mins * 0.40));
        var tPrac = Math.max(10, Math.round(mins * 0.30));
        var tExit = Math.max(5, mins - tIntro - tEx - tPrac);
        var objItems = String(s.lpObjectives || '').split(/\r?\n/).filter(Boolean).map(function (l) {
          return '<li>' + esc(l) + '</li>';
        }).join('');
        var chosenEx = (s.lpExamples || []).filter(function (ex) { return ex.included !== false; });
        var exHtml = chosenEx.length
          ? chosenEx.map(function (ex) {
              return '<div class="fcard"><div class="ft">' + esc(ex.title) + '</div>' + ex.html + '</div>';
            }).join('')
          : '<div class="fcard">' + (ar ? 'اختر مثالاً واحداً على الأقل من القائمة الجانبية.' : 'No board examples selected.') + '</div>';
        var lpBody = '<div class="lp-sec"><div class="lp-sh">' + (ar ? 'معلومات الدرس والتوقيت' : 'Lesson Information & Pacing') + ' (' + mins + (ar ? ' د' : ' min') + ')</div>'
          + '<div class="lp-grid2">'
          + '<div class="lp-box"><strong>' + (ar ? 'الوحدة / الموضوع:' : 'Unit / Topic:') + '</strong> ' + esc(s.subtitle || s.title) + '<br><strong>' + (ar ? 'المستوى الدراسي:' : 'Grade / Section:') + '</strong> ' + esc(s.prefs.className || '—') + '</div>'
          + '<div class="lp-box"><strong>' + (ar ? 'توزيع الحصة:' : 'Instructional Pacing:') + '</strong><br>' + tIntro + (ar ? 'د تمهيد' : 'm Warm-Up') + ' · ' + tEx + (ar ? 'د أمثلة' : 'm Examples') + ' · ' + tPrac + (ar ? 'د تدريب' : 'm Practice') + ' · ' + tExit + (ar ? 'د تقويم ختامي' : 'm Exit Ticket') + '</div>'
          + '</div></div>'
          + '<div class="lp-sec"><div class="lp-sh">' + (ar ? 'أهداف التعلّم' : 'Learning Objectives') + '</div><ul style="margin:0;padding-inline-start:16pt">' + (objItems || '<li>—</li>') + '</ul></div>'
          + (s.lpVocabHtml ? '<div class="lp-sec"><div class="lp-sh">' + (ar ? 'المفردات والقوانين الأساسية' : 'Key Vocabulary & Theorems') + '</div>' + s.lpVocabHtml + '</div>' : '')
          + '<div class="lp-sec"><div class="lp-sh amber">' + (ar ? 'أمثلة الشرح على السبورة' : 'Board Examples & Guided Instruction') + '</div>' + exHtml + '</div>'
          + (s.lpNotes ? '<div class="lp-sec"><div class="lp-sh">' + (ar ? 'ملاحظات التمايز والواجب المنزلي' : 'Differentiation & Homework Notes') + '</div><div class="lp-box">' + esc(s.lpNotes).replace(/\n/g, '<br>') + '</div></div>' : '')
          + (s.lpIncludeExit && s.lpExitQuestions && s.lpExitQuestions.length ? '<div class="lp-sec"><div class="lp-sh amber">' + (ar ? 'بطاقة الخروج (تقويم ختامي)' : 'Exit Ticket Assessment') + '</div>' + _renderQuestionPaperSection(Object.assign({}, s, { outputMode: 'student_end_key', prefs: Object.assign({}, s.prefs, { studentInfoBar: false }) }), s.lpExitQuestions, '') + '</div>' : '');
        return _renderShellDoc(s, lpBody);
      }

      if (s.kind === 'formula') {
        var sheets = s.formulaData || {};
        var chosenTabs = (s.selectedFormulaTabs && s.selectedFormulaTabs.length) ? s.selectedFormulaTabs : [s.activeFormulaTab || 'sat'];
        var bodyF = '';
        chosenTabs.forEach(function (tabKey, ti) {
          var cur = sheets[tabKey];
          if (!cur) return;
          if (ti > 0) bodyF += '<div class="ps-page-break"></div>';
          var tTitle = (ar && cur.titleAr) ? cur.titleAr : cur.title;
          bodyF += '<div class="lp-sh">' + esc(tTitle) + '</div><div class="fpc-grid">';
          (cur.cards || []).forEach(function (c) {
            var cBody = c.body || '';
            if (String(cBody).indexOf('csPeriodicGridMount') >= 0 && cur._periodicHtml) cBody = cur._periodicHtml;
            if (s.examSafeFormulas) {
              cBody = cBody.replace(/<p[^>]*class="[^"]*(?:tip|note)[^"]*"[^>]*>[\s\S]*?<\/p>/gi, '');
            }
            bodyF += '<div class="fpc-card"' + (c.fullWidth ? ' style="grid-column:1 / -1"' : '') + '>'
              + '<div class="fpc-head"><span>' + renderMathHtml(c.title) + '</span>' + (c.titleAr ? '<span dir="rtl">' + renderMathHtml(c.titleAr) + '</span>' : '') + '</div>'
              + '<div class="fpc-body">' + renderMathHtml(cBody) + '</div></div>';
          });
          bodyF += '</div>';
        });
        return _renderShellDoc(s, bodyF);
      }

      /* Default: questionSet (Quiz / Worksheet Remix / Assessment Composer / Generated Exam / Assignment) */
      var activeQs = (s.questions || []).filter(function (q) { return q._excluded !== true; });
      if (!activeQs.length) return _renderShellDoc(s, '<p style="text-align:center;color:#64748b">' + (ar ? 'لا توجد أسئلة محددة للمعاينة.' : 'No questions selected.') + '</p>');
      var mode = s.outputMode || 'student';
      var formMode = s.seedForm || 'single';
      var versionSets = [];

      function makeShuffledCopy(qs, seed) {
        var shQs = shuffleWithSeed(qs, seed);
        return shQs.map(function (orig, qi) {
          var copy = Object.assign({}, orig);
          var ch = (orig.choices || orig.options || []);
          var ansIdx = orig.answer != null ? orig.answer : (orig.correct != null ? orig.correct : orig.correctIndex);
          if (Array.isArray(ch) && ch.length > 1 && typeof ansIdx === 'number' && ansIdx >= 0 && ansIdx < ch.length) {
            var indexed = ch.map(function (c, i) { return { c: c, i: i, ca: (orig.choices_ar && orig.choices_ar[i]) || null }; });
            var shCh = shuffleWithSeed(indexed, seed + qi * 97 + 13);
            copy.choices = shCh.map(function (x) { return x.c; });
            if (orig.choices_ar && orig.choices_ar.length) copy.choices_ar = shCh.map(function (x) { return x.ca != null ? x.ca : x.c; });
            var newAns = shCh.findIndex(function (x) { return x.i === ansIdx; });
            copy.answer = newAns; copy.correct = newAns; copy.correctIndex = newAns;
          }
          return copy;
        });
      }

      if (formMode === 'all3') {
        versionSets = [
          { label: ar ? 'نموذج أ (Form A)' : 'Form A', questions: activeQs },
          { label: ar ? 'نموذج ب (Form B)' : 'Form B', questions: makeShuffledCopy(activeQs, 202611) },
          { label: ar ? 'نموذج ج (Form C)' : 'Form C', questions: makeShuffledCopy(activeQs, 405227) }
        ];
      } else if (formMode === 'A') {
        versionSets = [{ label: '', formBadge: ar ? 'نموذج أ' : 'Form A', questions: activeQs }];
      } else if (formMode === 'B') {
        versionSets = [{ label: '', formBadge: ar ? 'نموذج ب' : 'Form B', questions: makeShuffledCopy(activeQs, 202611) }];
      } else if (formMode === 'C') {
        versionSets = [{ label: '', formBadge: ar ? 'نموذج ج' : 'Form C', questions: makeShuffledCopy(activeQs, 405227) }];
      } else {
        versionSets = [{ label: '', questions: activeQs }];
      }
      s.activeFormLabel = versionSets[0].formBadge || '';

      var htmlBody = '';
      if (s.showCover) {
        htmlBody += '<div style="border:2pt solid #1E3A6E;padding:18pt;border-radius:6pt;margin-bottom:16pt;page-break-after:always;break-after:page">'
          + '<div class="lp-sh" style="text-align:center;font-size:11pt">' + esc(s.title || 'ClipSAT Assessment') + '</div>'
          + '<p style="text-align:center;color:#475569">' + esc(s.subtitle || '') + '</p>'
          + '<div class="ps-info-bar" style="margin-top:16pt"><div><label>' + (ar ? 'اسم الطالب' : 'Student Name') + '</label><div class="ps-info-line"></div></div><div><label>' + (ar ? 'الشعبة' : 'Section') + '</label><div class="ps-info-line"></div></div><div><label>' + (ar ? 'التاريخ' : 'Date') + '</label><div class="ps-info-line"></div></div><div><label>' + (ar ? 'الدرجة' : 'Score') + '</label><div class="ps-info-line"></div></div></div>'
          + (s.instructions ? '<div class="ps-instr" style="margin-top:14pt">' + esc(s.instructions) + '</div>' : '')
          + '</div>';
      }

      if (mode === 'bubble_strip') {
        var bLetters = ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
        htmlBody += '<div class="lp-sh">' + (ar ? 'ورقة التظليل والتصحيح السريع' : 'Bubble Answer Sheet') + '</div><div class="ps-omr-grid">';
        activeQs.forEach(function (q, qi) {
          htmlBody += '<div class="ps-omr-row"><span style="width:20pt">' + (qi + 1) + '.</span>'
            + bLetters.map(function (L) { return '<span class="ps-omr-bub">' + L + '</span>'; }).join('')
            + '</div>';
        });
        htmlBody += '</div>';
        return _renderShellDoc(s, htmlBody);
      }

      versionSets.forEach(function (vs, vi) {
        if (vi > 0) htmlBody += '<div class="ps-page-break"></div>';
        htmlBody += _renderQuestionPaperSection(s, vs.questions, vs.label);
      });

      if (s.showBubbles) {
        var bLtrs = ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
        htmlBody += '<div class="ps-page-break"></div><div class="lp-sh">' + (ar ? 'ورقة إجابة الطالب (OMR)' : 'Student Bubble Sheet') + '</div><div class="ps-omr-grid">';
        activeQs.forEach(function (q, qi) {
          htmlBody += '<div class="ps-omr-row"><span style="width:20pt">' + (qi + 1) + '.</span>'
            + bLtrs.map(function (L) { return '<span class="ps-omr-bub">' + L + '</span>'; }).join('')
            + '</div>';
        });
        htmlBody += '</div>';
      }

      htmlBody += _renderKeySection(s, versionSets);
      return _renderShellDoc(s, htmlBody);
    }

    function _updateIframe() {
      var frame = document.getElementById('cs-ps-iframe');
      if (!frame || !_state) return;
      var html = _buildPreviewHtml();
      frame.srcdoc = html;
      frame.onload = function () {
        try {
          var doc = frame.contentDocument;
          if (!doc) return;
          var h = doc.body ? doc.body.scrollHeight : 1000;
          var pxPerPage = (_state.prefs.orientation === 'landscape') ? 680 : 980;
          var pages = Math.max(1, Math.ceil(h / pxPerPage));
          var pill = document.getElementById('cs-ps-page-est');
          if (pill) {
            var ar = isArPage(_state.trackId);
            pill.textContent = pages + (ar ? (pages === 1 ? ' صفحة تقريبًا' : ' صفحات تقريبًا') : (pages === 1 ? ' page (est.)' : ' pages (est.)'));
          }
        } catch (_) {}
      };
    }

    function _schedulePreview() {
      if (_previewTimer) clearTimeout(_previewTimer);
      _previewTimer = setTimeout(_updateIframe, 90);
    }

    function _buildControlsHtml(s) {
      var ar = isArPage(s.trackId);
      var p = s.prefs;
      var out = '';

      /* Section 1: Output Mode / Context Options */
      if (s.kind === 'questionSet') {
        out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'وضع الطباعة والمفتاح' : 'Output & Answer Key') + '</div>'
          + '<label class="cs-ps-lbl">' + (ar ? 'الناتج' : 'Paper Mode') + '<select id="ps-out-mode">'
          + '<option value="student"' + (s.outputMode === 'student' ? ' selected' : '') + '>' + (ar ? 'ورقة الطالب فقط' : 'Student Paper Only') + '</option>'
          + '<option value="student_end_key"' + (s.outputMode === 'student_end_key' ? ' selected' : '') + '>' + (ar ? 'ورقة الطالب + مفتاح نهائي' : 'Student Paper + End Key') + '</option>'
          + '<option value="student_end_sol"' + (s.outputMode === 'student_end_sol' ? ' selected' : '') + '>' + (ar ? 'ورقة الطالب + الحلول التفصيلية' : 'Student Paper + End Solutions') + '</option>'
          + '<option value="teacher_inline"' + (s.outputMode === 'teacher_inline' ? ' selected' : '') + '>' + (ar ? 'نسخة المعلم (حلول مدمجة)' : 'Teacher Annotated (Inline Key)') + '</option>'
          + '<option value="bubble_strip"' + (s.outputMode === 'bubble_strip' ? ' selected' : '') + '>' + (ar ? 'ورقة تظليل OMR فقط' : 'Bubble Sheet Strip Only') + '</option>'
          + '</select></label>'
          + '<label class="cs-ps-lbl">' + (ar ? 'نماذج الاختبار (منع الغش)' : 'Versions (Anti-Cheat)') + '<select id="ps-seed-form">'
          + '<option value="single"' + (s.seedForm === 'single' ? ' selected' : '') + '>' + (ar ? 'نموذج موحد' : 'Single Form') + '</option>'
          + '<option value="A"' + (s.seedForm === 'A' ? ' selected' : '') + '>' + (ar ? 'نموذج أ (Form A)' : 'Form A') + '</option>'
          + '<option value="B"' + (s.seedForm === 'B' ? ' selected' : '') + '>' + (ar ? 'نموذج ب (Form B · مخلوط)' : 'Form B (Shuffled)') + '</option>'
          + '<option value="C"' + (s.seedForm === 'C' ? ' selected' : '') + '>' + (ar ? 'نموذج ج (Form C · مخلوط)' : 'Form C (Shuffled)') + '</option>'
          + '<option value="all3"' + (s.seedForm === 'all3' ? ' selected' : '') + '>' + (ar ? 'جميع النماذج (أ + ب + ج) + مفتاح موحد' : 'All 3 Forms (A+B+C) + Master Key') + '</option>'
          + '</select></label>'
          + '<div class="cs-ps-checks">'
          + '<label><input type="checkbox" id="ps-chk-cover"' + (s.showCover ? ' checked' : '') + '> ' + (ar ? 'صفحة غلاف' : 'Cover Page') + '</label>'
          + '<label><input type="checkbox" id="ps-chk-bubbles"' + (s.showBubbles ? ' checked' : '') + '> ' + (ar ? 'ورقة تظليل OMR' : 'OMR Bubble Page') + '</label>'
          + (s.qrUrl ? '<label><input type="checkbox" id="ps-chk-qr"' + (s.showQrCompanion ? ' checked' : '') + '> ' + (ar ? 'تضمين QR للحل الرقمي' : 'QR Digital Companion') + '</label>' : '')
          + '</div></div>';
      } else if (s.kind === 'chapter') {
        out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'مكونات ملزمة الفصل' : 'Chapter Handout Content') + '</div>'
          + '<div class="cs-ps-checks">'
          + '<label><input type="checkbox" id="ps-ch-callouts"' + (s.includeCallouts ? ' checked' : '') + '> ' + (ar ? 'التعريفات والنظريات' : 'Definitions & Theorems') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-examples"' + (s.includeExamples ? ' checked' : '') + '> ' + (ar ? 'الأمثلة المحلولة' : 'Worked Examples') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-problems"' + (s.includeProblems ? ' checked' : '') + '> ' + (ar ? 'المسائل التدريبية والـ FRQ' : 'Practice Problems & FRQs') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-sols"' + (s.includeSolutions ? ' checked' : '') + '> ' + (ar ? 'إظهار الحلول' : 'Include Step-by-Step Solutions') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-guided"' + (s.guidedNotes ? ' checked' : '') + '> ' + (ar ? 'ملاحظات موجّهة (صناديق حل فارغة)' : 'Guided Notes Mode (Blank Work Boxes)') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-hints"' + (s.includeHints ? ' checked' : '') + '> ' + (ar ? 'تضمين التلميحات' : 'Include Progressive Hints') + '</label>'
          + '<label><input type="checkbox" id="ps-ch-snap"' + (s.includeExplorerSnapshot ? ' checked' : '') + '> ' + (ar ? 'لقطة رسومية للمستكشف التفاعلي' : 'Capture Explorer Graph Snapshot') + '</label>'
          + '</div></div>';
      } else if (s.kind === 'lessonPlan') {
        out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'تخصيص خطة الدرس' : 'Lesson Plan Customization') + '</div>'
          + '<label class="cs-ps-lbl">' + (ar ? 'مدة الحصة' : 'Class Duration') + '<select id="ps-lp-dur">'
          + '<option value="45"' + (s.lpDuration === '45' ? ' selected' : '') + '>45 min</option>'
          + '<option value="50"' + (s.lpDuration === '50' ? ' selected' : '') + '>50 min</option>'
          + '<option value="60"' + (s.lpDuration === '60' ? ' selected' : '') + '>60 min</option>'
          + '<option value="90"' + (s.lpDuration === '90' ? ' selected' : '') + '>90 min Block</option>'
          + '</select></label>'
          + '<label class="cs-ps-lbl">' + (ar ? 'أهداف التعلّم (سطر لكل هدف)' : 'Objectives (one per line)') + '<textarea id="ps-lp-obj" rows="3">' + esc(s.lpObjectives || '') + '</textarea></label>'
          + '<label class="cs-ps-lbl">' + (ar ? 'ملاحظات والواجب المنزلي' : 'Differentiation & Homework') + '<textarea id="ps-lp-notes" rows="2" placeholder="' + (ar ? 'مثال: حل مسائل 1-5 من ورقة العمل...' : 'e.g. Assign Q1-Q5 for homework...') + '">' + esc(s.lpNotes || '') + '</textarea></label>'
          + '<label><input type="checkbox" id="ps-lp-exit"' + (s.lpIncludeExit ? ' checked' : '') + '> ' + (ar ? 'تضمين بطاقة خروج (3 أسئلة + مفتاح)' : 'Include Exit Ticket (3 Qs + Key)') + '</label>'
          + '</div>';
      } else if (s.kind === 'formula') {
        var fKeys = Object.keys(s.formulaData || {});
        out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'تجميع أوراق القوانين' : 'Combine Reference Sheets') + '</div>'
          + '<div class="cs-ps-checks" style="max-height:130px;overflow-y:auto">'
          + fKeys.map(function (fk) {
              var checked = (s.selectedFormulaTabs || []).indexOf(fk) >= 0;
              return '<label><input type="checkbox" class="ps-f-tab" value="' + esc(fk) + '"' + (checked ? ' checked' : '') + '> ' + esc((s.formulaData[fk] && (ar ? s.formulaData[fk].titleAr : s.formulaData[fk].title)) || fk.toUpperCase()) + '</label>';
            }).join('')
          + '</div>'
          + '<label><input type="checkbox" id="ps-f-safe"' + (s.examSafeFormulas ? ' checked' : '') + '> ' + (ar ? 'وضع القاعة الامتحانية (قوانين فقط)' : 'Exam-Safe Formulas Only') + '</label>'
          + '</div>';
      }

      /* Section 2: Page Layout, Columns, Language & Work Space */
      out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'تخطيط الصفحة واللغة' : 'Page Layout & Language') + '</div>'
        + '<div class="cs-ps-row2">'
        + '<label class="cs-ps-lbl">' + (ar ? 'الورق' : 'Paper') + '<select id="ps-paper">'
        + '<option value="A4"' + (p.paperSize === 'A4' ? ' selected' : '') + '>A4</option>'
        + '<option value="Letter"' + (p.paperSize === 'Letter' ? ' selected' : '') + '>US Letter</option>'
        + '</select></label>'
        + '<label class="cs-ps-lbl">' + (ar ? 'الاتجاه' : 'Orientation') + '<select id="ps-orient">'
        + '<option value="portrait"' + (p.orientation === 'portrait' ? ' selected' : '') + '>' + (ar ? 'عمودي' : 'Portrait') + '</option>'
        + '<option value="landscape"' + (p.orientation === 'landscape' ? ' selected' : '') + '>' + (ar ? 'أفقي' : 'Landscape') + '</option>'
        + '</select></label>'
        + '<label class="cs-ps-lbl">' + (ar ? 'الأعمدة' : 'Columns') + '<select id="ps-cols">'
        + '<option value="1"' + (Number(p.columns) === 1 ? ' selected' : '') + '>' + (ar ? 'عمود واحد' : '1 Column') + '</option>'
        + '<option value="2"' + (Number(p.columns) === 2 ? ' selected' : '') + '>' + (ar ? 'عمودان (توفير ورق)' : '2 Columns (Compact)') + '</option>'
        + '</select></label>'
        + '<label class="cs-ps-lbl">' + (ar ? 'حجم الخط' : 'Font Size') + '<select id="ps-font">'
        + '<option value="9.5pt"' + (p.fontSize === '9.5pt' ? ' selected' : '') + '>9.5pt</option>'
        + '<option value="10.5pt"' + (p.fontSize === '10.5pt' ? ' selected' : '') + '>10.5pt</option>'
        + '<option value="12pt"' + (p.fontSize === '12pt' ? ' selected' : '') + '>12pt</option>'
        + '</select></label>'
        + '</div>'
        + '<label class="cs-ps-lbl">' + (ar ? 'لغة المستند' : 'Document Language') + '<select id="ps-lang">'
        + '<option value="en"' + (s.langMode === 'en' ? ' selected' : '') + '>English (LTR)</option>'
        + '<option value="ar"' + (s.langMode === 'ar' ? ' selected' : '') + '>العربية (RTL)</option>'
        + '<option value="both"' + (s.langMode === 'both' ? ' selected' : '') + '>' + (ar ? 'ثنائي اللغة (متجاور)' : 'Bilingual Side-by-Side (EN | AR)') + '</option>'
        + '</select></label>'
        + (s.kind === 'questionSet' ? '<label class="cs-ps-lbl">' + (ar ? 'مساحة حل الطالب' : 'Student Work Space') + '<select id="ps-ws">'
        + '<option value="none"' + (p.workspace === 'none' ? ' selected' : '') + '>' + (ar ? 'بدون مساحة' : 'None (Compact)') + '</option>'
        + '<option value="lines3"' + (p.workspace === 'lines3' ? ' selected' : '') + '>' + (ar ? '3 أسطر مسطرة' : '3 Ruled Lines') + '</option>'
        + '<option value="lines6"' + (p.workspace === 'lines6' ? ' selected' : '') + '>' + (ar ? '6 أسطر مسطرة' : '6 Ruled Lines') + '</option>'
        + '<option value="box"' + (p.workspace === 'box' ? ' selected' : '') + '>' + (ar ? 'صندوق فارغ' : 'Blank Work Box') + '</option>'
        + '<option value="grid"' + (p.workspace === 'grid' ? ' selected' : '') + '>' + (ar ? 'شبكة نقاط / رسم' : '5mm Dot/Coordinate Grid') + '</option>'
        + '</select></label>' : '')
        + '</div>';

      /* Section 3: Branding & Letterhead */
      out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'الترويسة والهوية المدرسية' : 'School & Header Branding') + '</div>'
        + '<input type="text" id="ps-hdr-title" value="' + esc(s.title || '') + '" placeholder="' + (ar ? 'عنوان الورقة' : 'Document Title') + '">'
        + '<input type="text" id="ps-hdr-school" value="' + esc(p.schoolName || '') + '" placeholder="' + (ar ? 'اسم المدرسة / المركز (اختياري)' : 'School / Academy Name (optional)') + '">'
        + '<div class="cs-ps-row2">'
        + '<input type="text" id="ps-hdr-teacher" value="' + esc(p.teacherName || '') + '" placeholder="' + (ar ? 'اسم المعلم' : 'Teacher Name') + '">'
        + '<input type="text" id="ps-hdr-class" value="' + esc(p.className || '') + '" placeholder="' + (ar ? 'الصف / الشعبة' : 'Grade / Period') + '">'
        + '</div>'
        + '<label class="cs-ps-lbl" style="margin-top:4px">' + (ar ? 'شعار المدرسة (PNG/JPG)' : 'Custom School Logo (optional)')
        + '<input type="file" id="ps-logo-upload" accept="image/*" style="font-size:11px"></label>'
        + (p.logoDataUrl ? '<button type="button" id="ps-logo-clear" class="cs-ps-mini-btn">' + (ar ? 'حذف الشعار' : 'Reset to ClipSAT Logo') + '</button>' : '')
        + (s.kind === 'questionSet' ? '<label><input type="checkbox" id="ps-chk-sbar"' + (p.studentInfoBar ? ' checked' : '') + '> ' + (ar ? 'شريط اسم الطالب والدرجة' : 'Student Name / Score Box') + '</label>' : '')
        + '</div>';

      /* Section 4: Interactive Question Inspector */
      if (s.kind === 'questionSet' && Array.isArray(s.questions) && s.questions.length) {
        out += '<div class="cs-ps-grp"><div class="cs-ps-grp-t">' + (ar ? 'مراجعة الأسئلة (' : 'Question Inspector (') + s.questions.filter(function (q) { return !q._excluded; }).length + '/' + s.questions.length + ')</div>'
          + '<div class="cs-ps-qlist">'
          + s.questions.map(function (q, qi) {
              var raw = String((window.CSItemLocale ? window.CSItemLocale.text(q) : '') || q.text || q.q || '').replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)|\\\[|\\\]/g, '').trim().slice(0, 46);
              return '<div class="cs-ps-qrow">'
                + '<label><input type="checkbox" class="ps-q-inc" data-idx="' + qi + '"' + (!q._excluded ? ' checked' : '') + '> <strong>#' + (qi + 1) + '</strong> ' + esc(raw || 'Question') + '</label>'
                + '<button type="button" class="cs-ps-swap" data-idx="' + qi + '" title="' + (ar ? 'تبديل بسؤال آخر من البنك' : 'Swap with another question') + '">↻</button>'
                + '</div>';
            }).join('')
          + '</div></div>';
      }

      return out;
    }

    function _bindControls(modal) {
      function bind(id, ev, fn) {
        var el = modal.querySelector('#' + id);
        if (el) el.addEventListener(ev, fn);
      }
      bind('ps-out-mode', 'change', function () { _state.outputMode = this.value; _schedulePreview(); });
      bind('ps-seed-form', 'change', function () { _state.seedForm = this.value; _schedulePreview(); });
      bind('ps-chk-cover', 'change', function () { _state.showCover = this.checked; _schedulePreview(); });
      bind('ps-chk-bubbles', 'change', function () { _state.showBubbles = this.checked; _schedulePreview(); });
      bind('ps-chk-qr', 'change', function () { _state.showQrCompanion = this.checked; _schedulePreview(); });
      bind('ps-ch-callouts', 'change', function () { _state.includeCallouts = this.checked; _schedulePreview(); });
      bind('ps-ch-examples', 'change', function () { _state.includeExamples = this.checked; _schedulePreview(); });
      bind('ps-ch-problems', 'change', function () { _state.includeProblems = this.checked; _schedulePreview(); });
      bind('ps-ch-sols', 'change', function () { _state.includeSolutions = this.checked; _schedulePreview(); });
      bind('ps-ch-guided', 'change', function () { _state.guidedNotes = this.checked; if (this.checked) { _state.includeSolutions = false; var cs = modal.querySelector('#ps-ch-sols'); if (cs) cs.checked = false; } _schedulePreview(); });
      bind('ps-ch-hints', 'change', function () { _state.includeHints = this.checked; _schedulePreview(); });
      bind('ps-ch-snap', 'change', function () { _state.includeExplorerSnapshot = this.checked; _schedulePreview(); });
      bind('ps-lp-dur', 'change', function () { _state.lpDuration = this.value; _schedulePreview(); });
      bind('ps-lp-obj', 'input', function () { _state.lpObjectives = this.value; _schedulePreview(); });
      bind('ps-lp-notes', 'input', function () { _state.lpNotes = this.value; _schedulePreview(); });
      bind('ps-lp-exit', 'change', function () { _state.lpIncludeExit = this.checked; _schedulePreview(); });
      bind('ps-f-safe', 'change', function () { _state.examSafeFormulas = this.checked; _schedulePreview(); });
      modal.querySelectorAll('.ps-f-tab').forEach(function (chk) {
        chk.addEventListener('change', function () {
          _state.selectedFormulaTabs = Array.from(modal.querySelectorAll('.ps-f-tab:checked')).map(function (c) { return c.value; });
          _schedulePreview();
        });
      });

      bind('ps-paper', 'change', function () { _state.prefs = savePrefs({ paperSize: this.value }); _schedulePreview(); });
      bind('ps-orient', 'change', function () { _state.prefs = savePrefs({ orientation: this.value }); _schedulePreview(); });
      bind('ps-cols', 'change', function () { _state.prefs = savePrefs({ columns: parseInt(this.value, 10) || 1 }); _schedulePreview(); });
      bind('ps-font', 'change', function () { _state.prefs = savePrefs({ fontSize: this.value }); _schedulePreview(); });
      bind('ps-lang', 'change', function () { _state.langMode = this.value; _schedulePreview(); });
      bind('ps-ws', 'change', function () { _state.prefs = savePrefs({ workspace: this.value }); _schedulePreview(); });
      bind('ps-hdr-title', 'input', function () { _state.title = this.value; _schedulePreview(); });
      bind('ps-hdr-school', 'input', function () { _state.prefs = savePrefs({ schoolName: this.value }); _schedulePreview(); });
      bind('ps-hdr-teacher', 'input', function () { _state.prefs = savePrefs({ teacherName: this.value }); _schedulePreview(); });
      bind('ps-hdr-class', 'input', function () { _state.prefs = savePrefs({ className: this.value }); _schedulePreview(); });
      bind('ps-chk-sbar', 'change', function () { _state.prefs = savePrefs({ studentInfoBar: this.checked }); _schedulePreview(); });
      bind('ps-logo-clear', 'click', function () { _state.prefs = savePrefs({ logoDataUrl: '' }); open(_state); });

      bind('ps-logo-upload', 'change', function () {
        var file = this.files && this.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          var img = new Image();
          img.onload = function () {
            var scale = Math.min(1, 140 / Math.max(img.width || 1, img.height || 1));
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            _state.prefs = savePrefs({ logoDataUrl: c.toDataURL('image/png') });
            _updateIframe();
          };
          img.src = String(ev.target && ev.target.result || '');
        };
        reader.readAsDataURL(file);
      });

      modal.querySelectorAll('.ps-q-inc').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          if (_state.questions && _state.questions[idx]) {
            _state.questions[idx]._excluded = !this.checked;
            _schedulePreview();
          }
        });
      });

      modal.querySelectorAll('.cs-ps-swap').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          var q = _state.questions && _state.questions[idx];
          if (!q) return;
          var tr = q._trackId || _state.trackId || window.CLIPSAT_TRACK || 'sat';
          if (typeof window.CS_loadTrackBank !== 'function') return;
          window.CS_loadTrackBank(tr).then(function (b) {
            var pool = Array.isArray(b) ? b : (b && b.pool ? b.pool : (window.fullExamBank && window.fullExamBank[tr] && window.fullExamBank[tr].pool) || []);
            var used = _state.questions.map(function (x) { return x.id || (x.text || x.q || '').slice(0, 40); });
            var cands = pool.filter(function (cand) {
              var cid = cand.id || (cand.text || cand.q || '').slice(0, 40);
              if (used.indexOf(cid) !== -1) return false;
              if (q.domain && cand.domain && cand.domain !== q.domain) return false;
              return true;
            });
            if (!cands.length) cands = pool.filter(function (cand) { return used.indexOf(cand.id || (cand.text || cand.q || '').slice(0, 40)) === -1; });
            if (!cands.length) return;
            var picked = Object.assign({}, cands[Math.floor(Math.random() * cands.length)], { _trackId: tr });
            _state.questions[idx] = picked;
            open(_state);
          });
        });
      });
    }

    function printCurrent() {
      var frame = document.getElementById('cs-ps-iframe');
      if (!frame || !frame.contentWindow) return;
      var html = _buildPreviewHtml();
      if (window.ClipSATNative && typeof window.ClipSATNative.printHtmlDocument === 'function') {
        window.ClipSATNative.printHtmlDocument(_state.title || 'ClipSAT Printout', html);
        return;
      }
      var fDoc = frame.contentDocument;
      var ready = (fDoc && fDoc.fonts && fDoc.fonts.ready) ? fDoc.fonts.ready : Promise.resolve();
      ready.then(function () {
        try {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        } catch (_) {
          var blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
          window.open(blobUrl, '_blank', 'width=940,height=780');
          setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 60000);
        }
      });
    }

    function exportDocxCurrent() {
      if (!_state) return;
      var ensure = (window._ensureCSExport ? window._ensureCSExport() : Promise.resolve());
      ensure.then(function () {
        if (!window.CSExport) return;
        if (_state.kind === 'chapter') {
          window.CSExport.downloadChapterDocx(null);
          return;
        }
        var qs = (_state.questions || _state.lpExitQuestions || []).filter(function (q) { return !q._excluded; });
        if (!qs.length) {
          alert(isArPage(_state.trackId) ? 'التصدير إلى Word متاح لمستندات الأسئلة والفصول.' : 'Word (.docx) export supports chapters and question assessments.');
          return;
        }
        window.CSExport.exportQuestionsDocx((_state.title || 'clipsat-assessment').toLowerCase().replace(/[^a-z0-9]+/g, '-'), qs, {
          title: _state.title,
          chapter: _state.subtitle,
          track: (_state.trackId || '').toUpperCase(),
          schoolName: _state.prefs.schoolName,
          teacherName: _state.prefs.teacherName,
          instructions: _state.instructions,
          dir: (_state.langMode === 'ar' || (_state.langMode !== 'en' && _state.dir === 'rtl')) ? 'rtl' : 'ltr',
          withKey: _state.outputMode !== 'student',
          includeSolutions: _state.outputMode === 'student_end_sol' || _state.outputMode === 'teacher_inline',
          withWorkspace: _state.prefs.workspace && _state.prefs.workspace !== 'none',
          studentInfoBar: _state.prefs.studentInfoBar
        });
      });
    }

    function open(config) {
      var prev = document.getElementById('cs-ps-overlay');
      if (prev) prev.remove();

      var trackId = config.trackId || window.CLIPSAT_TRACK || 'sat';
      var ar = isArPage(trackId);
      var figsReady = (typeof window._ensureFigures === 'function') ? window._ensureFigures().catch(function () {}) : Promise.resolve();
      var qrUrl = config.qrUrl || '';
      if (!qrUrl && config.kind === 'questionSet' && Array.isArray(config.questions) && config.questions.length && typeof window.CSAssignKey === 'function') {
        var keys = config.questions.map(function (q) { return window.CSAssignKey(q); }).filter(Boolean);
        if (keys.length && keys.length <= 25) {
          qrUrl = location.origin + '/' + trackId + '/?assign=' + keys.join('.');
        }
      }

      _state = Object.assign({
        kind: 'questionSet',
        trackId: trackId,
        dir: ar ? 'rtl' : 'ltr',
        langMode: ar ? 'ar' : 'en',
        outputMode: 'student_end_key',
        seedForm: 'single',
        showCover: false,
        showBubbles: false,
        showQrCompanion: false,
        qrUrl: qrUrl,
        includeCallouts: true,
        includeExamples: true,
        includeProblems: true,
        includeSolutions: true,
        guidedNotes: false,
        includeHints: false,
        includeExplorerSnapshot: false,
        prefs: loadPrefs()
      }, config);

      var ov = document.createElement('div');
      ov.id = 'cs-ps-overlay';
      ov.className = 'cs-ps-overlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('dir', ar ? 'rtl' : 'ltr');
      ov.innerHTML = '<div class="cs-ps-modal">'
        + '<div class="cs-ps-topbar">'
        + '<div class="cs-ps-top-l"><span class="cs-ps-badge">' + (ar ? 'معاينة وتخصيص الطباعة' : 'Live Print Preview Studio') + '</span>'
        + '<strong id="cs-ps-top-title">' + esc(_state.title || 'Print Preview') + '</strong>'
        + '<span id="cs-ps-page-est" class="cs-ps-page-pill">1 page</span></div>'
        + '<div class="cs-ps-top-r">'
        + '<button type="button" id="cs-ps-btn-print" class="btn primary">🖨 ' + (ar ? 'طباعة / حفظ PDF' : 'Print / Save PDF') + '</button>'
        + '<button type="button" id="cs-ps-btn-docx" class="btn amber">📝 ' + (ar ? 'تصدير Word (.docx)' : 'Word (.docx)') + '</button>'
        + (_state.questions && _state.questions.length ? '<button type="button" id="cs-ps-btn-assign" class="btn ghost">🚀 ' + (ar ? 'إرسال واجب رقمي' : 'Assign Digitally') + '</button>' : '')
        + '<button type="button" id="cs-ps-close" class="cs-ps-close" aria-label="Close">✕</button>'
        + '</div></div>'
        + '<div class="cs-ps-body">'
        + '<aside class="cs-ps-sidebar">' + _buildControlsHtml(_state) + '</aside>'
        + '<div class="cs-ps-stage"><iframe id="cs-ps-iframe" class="cs-ps-iframe" title="' + (ar ? 'معاينة الصفحة المطبوعة' : 'Print Preview Sheet') + '"></iframe></div>'
        + '</div></div>';
      document.body.appendChild(ov);

      function closeModal() {
        document.removeEventListener('keydown', escHandler);
        ov.remove();
      }
      function escHandler(e) { if (e.key === 'Escape') closeModal(); }
      document.addEventListener('keydown', escHandler);
      ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(); });
      ov.querySelector('#cs-ps-close').addEventListener('click', closeModal);
      ov.querySelector('#cs-ps-btn-print').addEventListener('click', printCurrent);
      ov.querySelector('#cs-ps-btn-docx').addEventListener('click', exportDocxCurrent);
      var assignBtn = ov.querySelector('#cs-ps-btn-assign');
      if (assignBtn) {
        assignBtn.addEventListener('click', function () {
          var qs = (_state.questions || []).filter(function (q) { return !q._excluded; });
          closeModal();
          if (window.CSTeacherStudio) window.CSTeacherStudio.openWithQuestions(qs, { trackId: _state.trackId, title: _state.title, tab: 'assign' });
        });
      }
      _bindControls(ov);
      figsReady.then(function () { _updateIframe(); });
    }

    function openChapterHandout(el, cfg) {
      cfg = cfg || {};
      var hydrate = (el && el.querySelector && el.querySelector('[data-lazy-fig]') && window.CSHydrateAllFigures)
        ? window.CSHydrateAllFigures(el)
        : Promise.resolve();
      return hydrate.then(function () {
        open({
          kind: 'chapter',
          sourceEl: el,
          trackId: window.CLIPSAT_TRACK || 'sat',
          title: cfg.title || 'ClipSAT Math',
          subtitle: cfg.chapter || '',
          docLabel: cfg.docLabel || (isArPage() ? 'ملزمة الفصل الدراسي' : 'Chapter Study Handout'),
          includeSolutions: cfg.includeSolutions !== false,
          includeHints: cfg.includeHints === true,
          includeCallouts: cfg.includeCallouts !== false,
          includeExamples: cfg.includeExamples !== false,
          includeProblems: cfg.includeProblems !== false,
          guidedNotes: cfg.guidedNotes === true
        });
      });
    }

    function openLessonPlan(viewOrChapter, opts) {
      opts = opts || {};
      var view = (viewOrChapter && viewOrChapter.classList && viewOrChapter.classList.contains('view'))
        ? viewOrChapter
        : (document.querySelector('.view.active') || document);
      var subjEl = view.querySelector && view.querySelector('.subject-head h1');
      var subject = subjEl ? subjEl.textContent.trim() : 'Mathematics';
      var chapter = (view.querySelector && (view.querySelector('.chapter.ch-active:not(.testgen)') || view.querySelector('.chapter:not(.testgen)'))) || viewOrChapter;
      var hydrate = (chapter && chapter.querySelector && chapter.querySelector('[data-lazy-fig]') && window.CSHydrateAllFigures)
        ? window.CSHydrateAllFigures(chapter)
        : Promise.resolve();
      return hydrate.then(function () {
        var tr = window.CLIPSAT_TRACK || 'sat';
        var ar = isArPage(tr);
        var chH = chapter && chapter.querySelector ? chapter.querySelector('.chead h1, .chead h2') : null;
        var chTitle = chH ? chH.textContent.replace(/^[^a-zA-Z\u0600-\u06FF]+/, '').trim() : '';
        var objs = [];
        var examples = [];
        var vocabRows = [];
        if (chapter && chapter.querySelectorAll) {
          chapter.querySelectorAll('.callout .lab').forEach(function (l) {
            var t = l.textContent.trim();
            if (t && objs.indexOf(t) === -1) objs.push(t);
          });
          chapter.querySelectorAll('.callout.def').forEach(function (d) {
            var l = d.querySelector('.lab');
            var b = d.querySelector('p, div');
            if (l) vocabRows.push('<tr><td><strong>' + esc(l.textContent.trim()) + '</strong></td><td>' + (b ? b.innerHTML : '') + '</td></tr>');
          });
          chapter.querySelectorAll('.we-card, .example').forEach(function (ex, idx) {
            var tEl = ex.querySelector('.ft,.et,.ex-title,.lab');
            var cl = ex.cloneNode(true);
            cl.querySelectorAll('[hidden],.no-print,.we-actions,.btn').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
            cl.querySelectorAll('details').forEach(function (d) { d.setAttribute('open', ''); });
            examples.push({ title: tEl ? tEl.textContent.trim() : ((ar ? 'مثال ' : 'Example ') + (idx + 1)), html: cl.innerHTML, included: idx < 3 });
          });
        }
        var pool = (window.fullExamBank && window.fullExamBank[tr] && window.fullExamBank[tr].pool) || [];
        open({
          kind: 'lessonPlan',
          trackId: tr,
          title: (ar ? 'خطة الدرس — ' : 'Lesson Plan — ') + subject,
          subtitle: chTitle,
          docLabel: ar ? 'خطة تدريس' : 'Teacher Lesson Plan',
          lpDuration: '50',
          lpObjectives: objs.length ? objs.slice(0, 6).join('\n') : (ar ? 'فهم المفاهيم الأساسية في ' + (chTitle || subject) : 'Understand key concepts in ' + (chTitle || subject)),
          lpVocabHtml: vocabRows.length ? ('<table class="lp-vocab"><thead><tr><th>' + (ar ? 'المصطلح' : 'Term') + '</th><th>' + (ar ? 'التعريف / القانون' : 'Definition / Formula') + '</th></tr></thead><tbody>' + vocabRows.join('') + '</tbody></table>') : '',
          lpExamples: examples,
          lpNotes: '',
          lpIncludeExit: pool.length > 0,
          lpExitQuestions: pool.slice(0, 3)
        });
      });
    }

    function openQuestionSet(cfg) {
      cfg = cfg || {};
      var tr = cfg.trackId || window.CLIPSAT_TRACK || 'sat';
      var qs = Array.isArray(cfg.questions) ? cfg.questions.map(function (q) { return Object.assign({}, q); }) : [];
      open(Object.assign({
        kind: 'questionSet',
        trackId: tr,
        title: cfg.title || 'ClipSAT Assessment',
        subtitle: cfg.subtitle || (qs.length + (isArPage(tr) ? ' سؤالًا' : ' Questions')),
        docLabel: cfg.docLabel || (isArPage(tr) ? 'ورقة عمل / اختبار' : 'Worksheet & Quiz'),
        questions: qs
      }, cfg));
    }

    function openExamPaper(outEl, opts) {
      opts = opts || {};
      var tr = opts.trackId || window.CLIPSAT_TRACK || 'sat';
      var ar = opts.examLang === 'ar' || (opts.examLang !== 'en' && isArPage(tr));
      var titleEl = outEl && outEl.querySelector ? outEl.querySelector('.fep-title,.fep-exam-logo') : null;
      var docTitle = (titleEl && titleEl.textContent.trim()) || opts.title || 'ClipSAT Practice Exam';
      var itemEls = outEl && outEl.querySelectorAll ? outEl.querySelectorAll('.fep-item, .problem') : [];
      var qs = [];
      itemEls.forEach(function (el) {
        var stemEl = el.querySelector('.fep-qbody, .pq, .problem-q');
        var cloneStem = stemEl ? stemEl.cloneNode(true) : el.cloneNode(true);
        if (opts.examLang === 'ar') cloneStem.querySelectorAll('.q-lang-en').forEach(function (n) { n.remove(); });
        else if (opts.examLang === 'en') cloneStem.querySelectorAll('.q-lang-ar').forEach(function (n) { n.remove(); });
        cloneStem.querySelectorAll('.no-print,[hidden]').forEach(function (n) { n.remove(); });
        var figEl = el.querySelector('.fep-figure, .cq-figure');
        var chEls = el.querySelectorAll('.fep-choice .fep-ctext, .cq-opt .cq-ct');
        var choices = Array.from(chEls).map(function (ce) {
          var c = ce.cloneNode(true);
          if (opts.examLang === 'ar') c.querySelectorAll('.q-lang-en').forEach(function (n) { n.remove(); });
          else if (opts.examLang === 'en') c.querySelectorAll('.q-lang-ar').forEach(function (n) { n.remove(); });
          return c.innerHTML;
        });
        var domEl = el.querySelector('.fep-domain-tag, .lvl');
        var solEl = el.querySelector('.fep-sol-block, .solution');
        var ansAttr = el.getAttribute('data-ans');
        qs.push({
          text: cloneStem.innerHTML,
          choices: choices,
          answer: ansAttr != null ? parseInt(ansAttr, 10) : null,
          sol: solEl ? solEl.innerHTML : '',
          domain: domEl ? domEl.textContent.trim() : '',
          figureHtml: figEl ? figEl.innerHTML : null
        });
      });
      if (!qs.length) {
        var fallbackClone = outEl.cloneNode(true);
        fallbackClone.querySelectorAll('.fep-lang-bar,.fep-actions-bar,.fep-print-btn,.fep-key-toggle,.btn,.no-print,[hidden]').forEach(function (n) { n.remove(); });
        open({ kind: 'html', trackId: tr, title: docTitle, bodyHtml: fallbackClone.innerHTML });
        return;
      }
      openQuestionSet({
        trackId: tr,
        title: docTitle,
        langMode: opts.examLang || (ar ? 'ar' : 'en'),
        questions: qs,
        outputMode: 'student_end_key',
        showCover: false,
        showBubbles: qs.length >= 15
      });
    }

    function openFormulaPacket(activeTab, allData) {
      var tr = window.CLIPSAT_TRACK || 'sat';
      var ar = isArPage(tr);
      var enriched = Object.assign({}, allData || {});
      var active = enriched[activeTab] || enriched.sat;
      open({
        kind: 'formula',
        trackId: tr,
        title: (ar ? 'ورقة القوانين والمرجع — ' : 'Formula & Reference Packet — ') + ((active && (ar ? active.titleAr : active.title)) || ''),
        docLabel: ar ? 'مرجع القوانين الرسمي' : 'Official Reference Sheet',
        activeFormulaTab: activeTab,
        selectedFormulaTabs: [activeTab],
        formulaData: enriched,
        examSafeFormulas: false
      });
    }

    function openHtmlDocument(cfg) {
      open(Object.assign({ kind: 'html' }, cfg || {}));
    }

    return {
      open: open,
      openChapterHandout: openChapterHandout,
      openLessonPlan: openLessonPlan,
      openQuestionSet: openQuestionSet,
      openExamPaper: openExamPaper,
      openFormulaPacket: openFormulaPacket,
      openHtmlDocument: openHtmlDocument
    };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
     2. window.CSTeacherStudio — Unified 4-Tab Educator Workspace
     ═══════════════════════════════════════════════════════════════════════════ */
  window.CSTeacherStudio = (function () {
    var _activeTab = 'build';
    var _trackId = 'sat';
    var _questions = [];
    var _assignSettings = { title: '', mins: 0, shuffle: true, solMode: 'instant', classCode: '' };
    var _activeRosterName = 'Period 1';

    function _loadRosters() {
      try {
        var r = JSON.parse(localStorage.getItem(ROSTERS_KEY) || '{}');
        return (r && typeof r === 'object') ? r : {};
      } catch (_) { return {}; }
    }
    function _saveRosters(map) {
      try { localStorage.setItem(ROSTERS_KEY, JSON.stringify(map || {})); } catch (_) {}
    }

    function _syncFromCart() {
      if (window.CSCustomCart && typeof window.CSCustomCart.getCart === 'function') {
        var c = window.CSCustomCart.getCart();
        if (c && c.length) _questions = c.slice();
      }
    }

    function _buildAssignUrl() {
      var tracks = {};
      _questions.forEach(function (q) { tracks[q._trackId || _trackId] = 1; });
      var multiTrack = Object.keys(tracks).length > 1;
      var keys = [];
      _questions.forEach(function (q) {
        if (typeof window.CSAssignKey === 'function') {
          var k = window.CSAssignKey(q);
          if (!k) return;
          var tok = multiTrack ? ((q._trackId || _trackId) + ':' + k) : k;
          if (keys.indexOf(tok) === -1) keys.push(tok);
        }
      });
      if (!keys.length) return '';
      var url = location.origin + '/' + (_trackId || 'sat') + '/?assign=' + keys.join('.');
      if (_assignSettings.title) url += '&title=' + encodeURIComponent(_assignSettings.title);
      if (Number(_assignSettings.mins) > 0) url += '&mins=' + encodeURIComponent(String(Number(_assignSettings.mins)));
      if (_assignSettings.solMode === 'end') url += '&sol=end';
      if (_assignSettings.shuffle) url += '&shuf=1';
      if (_assignSettings.classCode) url += '&class_code=' + encodeURIComponent(_assignSettings.classCode);
      return url;
    }

    function _exportQuizCsv(questions, title) {
      function csvCell(v) {
        var s = String(v == null ? '' : v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
      }
      var plain = (window.ClipSATForms && window.ClipSATForms.mathToPlainText) ? window.ClipSATForms.mathToPlainText : function (x) { return String(x || ''); };
      var rows = [['#', 'Question', 'Choice A', 'Choice B', 'Choice C', 'Choice D', 'Correct Answer', 'Time Limit (sec)', 'Explanation']];
      questions.forEach(function (q, i) {
        var ch = q.choices || q.options || [];
        var ans = q.answer != null ? q.answer : (q.correct != null ? q.correct : q.correctIndex);
        var corLabel = typeof ans === 'number' ? String.fromCharCode(65 + ans) : plain(q.ans != null ? q.ans : ans);
        rows.push([
          String(i + 1),
          plain(q.text || q.q || q.stem || ''),
          plain(ch[0] || ''), plain(ch[1] || ''), plain(ch[2] || ''), plain(ch[3] || ''),
          corLabel,
          '60',
          plain(q.sol || q.explanation || '')
        ]);
      });
      var csv = '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = (title || 'clipsat-quiz').replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_') + '.csv';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1200);
    }

    function _renderBuildTab(ar) {
      var list = getCanonicalTracksList();
      var opts = list.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (t.id === _trackId ? ' selected' : '') + '>' + esc(ar ? t.labelAr : t.label) + '</option>';
      }).join('');
      return '<div class="cs-ts-quickbar">'
        + '<span class="cs-ts-qbl">' + (ar ? 'مطبوعات الفصل الحالي:' : 'Current Page Quick-Print:') + '</span>'
        + '<button type="button" class="btn ghost" id="ts-q-chapter">📄 ' + (ar ? 'تخصيص ملزمة الفصل' : 'Customize Chapter Notes') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-q-lesson">📋 ' + (ar ? 'منشئ خطة الدرس' : 'Lesson Plan Studio') + '</button>'
        + '<button type="button" class="btn ghost" onclick="window.openFormulaModal&&window.openFormulaModal()">📐 ' + (ar ? 'حزمة القوانين' : 'Formula Packet') + '</button>'
        + '</div>'
        + '<div class="cs-ts-filters">'
        + '<select id="ts-track">' + opts + '</select>'
        + '<select id="ts-domain"><option value="all">' + (ar ? 'جميع الوحدات' : 'All Topics') + '</option></select>'
        + '<select id="ts-diff"><option value="all">' + (ar ? 'كل المستويات' : 'All Levels') + '</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>'
        + '<input type="search" id="ts-search" placeholder="' + (ar ? 'ابحث في نص السؤال...' : 'Search bank questions...') + '">'
        + '<div class="cs-ts-autofill"><input type="number" id="ts-auto-n" value="10" min="1" max="50" aria-label="Question count">'
        + '<button type="button" class="btn amber" id="ts-auto-btn">⚡ ' + (ar ? 'تعبئة تلقائية' : 'Auto-Fill') + '</button></div>'
        + '</div>'
        + '<div class="cs-ts-split">'
        + '<div class="cs-ts-col"><div class="cs-ts-col-h">📚 ' + (ar ? 'بنك الأسئلة الموثّق' : 'Verified Question Bank') + '</div><div id="ts-bank-list" class="cs-ts-list"></div></div>'
        + '<div class="cs-ts-col"><div class="cs-ts-col-h"><span>🛒 ' + (ar ? 'الأسئلة المختارة:' : 'Selected Assessment:') + ' <strong id="ts-cart-cnt">' + _questions.length + '</strong></span><button type="button" id="ts-clear-cart" class="cs-ps-mini-btn">' + (ar ? 'مسح الكل' : 'Clear') + '</button></div><div id="ts-cart-list" class="cs-ts-list"></div></div>'
        + '</div>'
        + '<div class="cs-ts-foot">'
        + '<button type="button" class="btn primary" id="ts-preview-print">👁 ' + (ar ? 'معاينة وتخصيص الطباعة (PDF)' : 'Live Print Preview & Customize') + '</button>'
        + '<button type="button" class="btn amber" id="ts-export-docx">📝 ' + (ar ? 'تنزيل Word (.docx)' : 'Download Word (.docx)') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-go-assign">🚀 ' + (ar ? 'إرسال للطلاب رقميًا →' : 'Distribute Digitally →') + '</button>'
        + '</div>';
    }

    function _renderAssignTab(ar) {
      var url = _buildAssignUrl();
      var qr = url ? buildQrBadgeHtml(url, ar, ar ? 'امسح لفتح الواجب' : 'Student QR') : '';
      var gcShare = url ? ('https://classroom.google.com/share?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(_assignSettings.title || ('ClipSAT Assignment — ' + _trackId.toUpperCase())) + '&itemtype=assignment') : '#';
      var waShare = url ? ('https://wa.me/?text=' + encodeURIComponent((_assignSettings.title ? _assignSettings.title + '\n' : '') + url)) : '#';
      return '<div class="cs-ts-assign-grid">'
        + '<div class="cs-ts-card">'
        + '<h4>' + (ar ? '1. إعدادات الواجب الرقمي' : '1. Configure Digital Assignment') + ' (' + _questions.length + (ar ? ' أسئلة مختارة' : ' questions ready') + ')</h4>'
        + '<p class="cs-ts-note">' + (ar ? 'تصحيح تلقائي فوري بمعادلات KaTeX ورسوم أصلية — لا يتطلب تسجيل دخول Google أو أذونات Drive.' : 'Instant auto-grading with native KaTeX math, graphs, and tamper-evident codes — zero Google OAuth or Drive blocks.') + '</p>'
        + '<label class="cs-ps-lbl">' + (ar ? 'عنوان الواجب' : 'Assignment Title') + '<input type="text" id="ts-as-title" value="' + esc(_assignSettings.title || ('ClipSAT ' + _trackId.toUpperCase() + ' Practice')) + '"></label>'
        + '<div class="cs-ps-row2">'
        + '<label class="cs-ps-lbl">' + (ar ? 'الزمن بالدقائق (0 = بلا مؤقت)' : 'Timer (mins, 0 = untimed)') + '<input type="number" id="ts-as-mins" min="0" max="180" value="' + esc(_assignSettings.mins || 0) + '"></label>'
        + '<label class="cs-ps-lbl">' + (ar ? 'وضع التصحيح' : 'Feedback Mode') + '<select id="ts-as-sol"><option value="instant"' + (_assignSettings.solMode === 'instant' ? ' selected' : '') + '>' + (ar ? 'تصحيح فوري أثناء الحل' : 'Practice (Instant Feedback)') + '</option><option value="end"' + (_assignSettings.solMode === 'end' ? ' selected' : '') + '>' + (ar ? 'اختبار (إظهار النتيجة بعد التسليم)' : 'Exam Mode (Reveal on Submit)') + '</option></select></label>'
        + '</div>'
        + '<label class="cs-ps-lbl">' + (ar ? 'رمز فصل ClipSAT (اختياري)' : 'ClipSAT Class Code (optional)') + '<input type="text" id="ts-as-class" value="' + esc(_assignSettings.classCode || '') + '" placeholder="e.g. A7K9M2"></label>'
        + '<label><input type="checkbox" id="ts-as-shuf"' + (_assignSettings.shuffle ? ' checked' : '') + '> ' + (ar ? 'ترتيب عشوائي للأسئلة لكل طالب' : 'Shuffle question order for students') + '</label>'
        + (! _questions.length ? '<div style="margin-top:10px"><button type="button" class="btn primary" id="ts-as-quickfill">⚡ ' + (ar ? 'اختر 10 أسئلة تلقائيًا من المسار الحالي' : 'Auto-Pick 10 Questions from Current Track') + '</button></div>' : '')
        + '</div>'
        + '<div class="cs-ts-card">'
        + '<h4>' + (ar ? '2. رابط المشاركة ورمز QR' : '2. Share Link, Classroom & Printable QR') + '</h4>'
        + (url
          ? '<div class="cs-ts-linkrow"><input type="text" readonly id="ts-as-url" value="' + esc(url) + '"><button type="button" class="btn primary" id="ts-as-copy">' + (ar ? 'نسخ' : 'Copy') + '</button></div>'
            + '<div style="display:flex;gap:12px;align-items:center;margin:12px 0;flex-wrap:wrap">' + qr
            + '<div style="display:flex;flex-direction:column;gap:6px;flex:1;min-width:170px">'
            + '<a class="btn ghost" href="' + esc(gcShare) + '" target="_blank" rel="noopener">🏫 ' + (ar ? 'مشاركة إلى Google Classroom' : 'Share to Google Classroom') + '</a>'
            + '<a class="btn ghost" href="' + esc(waShare) + '" target="_blank" rel="noopener">💬 ' + (ar ? 'مشاركة عبر WhatsApp' : 'Share via WhatsApp') + '</a>'
            + '<button type="button" class="btn ghost" id="ts-as-qrprint">🖨 ' + (ar ? 'طباعة بطاقة QR للبروجكتور' : 'Print Projector QR Slip') + '</button>'
            + '<a class="btn amber" href="' + esc(url) + '" target="_blank" rel="noopener">👁 ' + (ar ? 'معاينة شاشة الطالب' : 'Preview Student View') + '</a>'
            + '</div></div>'
          : '<p style="color:#64748b">' + (ar ? 'أضف أسئلة في تبويب «تصميم وطباعة» أولاً لتوليد الرابط ورمز QR.' : 'Select or auto-fill questions in "Build & Print" first to generate your live assignment link and QR card.') + '</p>')
        + '</div></div>';
    }

    function _renderGradebookTab(ar) {
      var rosters = _loadRosters();
      var names = Object.keys(rosters);
      if (names.indexOf(_activeRosterName) === -1) _activeRosterName = names[0] || 'Period 1';
      var rawText = rosters[_activeRosterName] || '';
      var hasCloud = !!(window.ClipSATCloud && window.ClipSATCloud.configured && window.ClipSATCloud.isSignedIn && window.ClipSATCloud.isSignedIn() && window.TeacherView);
      return '<div class="cs-ts-card">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">'
        + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><strong>' + (ar ? 'الفصل المحفوظ:' : 'Saved Class:') + '</strong>'
        + '<select id="ts-gb-roster">' + (names.length ? names : ['Period 1']).map(function (n) { return '<option value="' + esc(n) + '"' + (n === _activeRosterName ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>'
        + '<button type="button" class="cs-ps-mini-btn" id="ts-gb-new">+ ' + (ar ? 'فصل جديد' : 'New Class') + '</button>'
        + '</div>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
        + (hasCloud ? '<button type="button" class="btn ghost" id="ts-gb-cloud">☁️ ' + (ar ? 'إدارة فصول السحابة' : 'Open Cloud Classes') + '</button>' : '')
        + '<button type="button" class="btn ghost" id="ts-gb-sample">✨ ' + (ar ? 'بيانات تجريبية (12 طالبًا)' : 'Load Sample Class') + '</button>'
        + '</div></div>'
        + '<textarea id="ts-gb-ta" rows="4" dir="ltr" placeholder="Ahmed Al-Mansoor | CLIP-SAT-9OF10-BC3E | Missed: Q4">' + esc(rawText) + '</textarea>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'
        + '<button type="button" class="btn primary" id="ts-gb-analyze">🔍 ' + (ar ? 'تحليل وحفظ الدرجات' : 'Analyze & Save Roster') + '</button>'
        + '<button type="button" class="btn amber" id="ts-gb-print-class">🖨 ' + (ar ? 'طباعة تقرير الفصل PDF' : 'Print Class Summary Report') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-gb-print-slips">🪪 ' + (ar ? 'بطاقات تقارير فردية لأولياء الأمور' : 'Print Student/Parent Slips') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-gb-reteach">🎯 ' + (ar ? 'ورقة علاج لأكثر الأسئلة خطأً' : '1-Click Reteach Worksheet') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-gb-csv" style="margin-inline-start:auto">📥 CSV</button>'
        + '</div><div id="ts-gb-out"></div></div>';
    }

    function _renderExportTab(ar) {
      var counts = { mcq: 0, spr: 0, frq: 0, imgs: 0 };
      _questions.forEach(function (q) {
        if (q.type === 'frq' || (Array.isArray(q.parts) && q.parts.length)) counts.frq++;
        else if (q.type === 'spr' || !(q.choices && q.choices.length)) counts.spr++;
        else counts.mcq++;
      });
      if (window.ClipSATForms && typeof window.ClipSATForms.countImageJobs === 'function') {
        counts.imgs = window.ClipSATForms.countImageJobs({ questions: _questions });
      }
      var hasForms = !!(window.ClipSATForms && window.ClipSATGoogle && window.ClipSATGoogle.configured);
      return '<div class="cs-ts-assign-grid">'
        + '<div class="cs-ts-card">'
        + '<h4>📊 ' + (ar ? 'تصدير عالمي (بدون حسابات · يعمل فورًا)' : 'Universal Quiz CSV (Kahoot / Quizizz / Sheets)') + '</h4>'
        + '<p class="cs-ts-note">' + (ar ? 'ملف CSV متوافق مع Google Sheets وQuizizz وKahoot وMoodle بدون الحاجة لتسجيل دخول أو أذونات Drive.' : 'Downloads a structured spreadsheet compatible with Quizizz, Kahoot, Google Sheets, and Moodle with zero OAuth permissions or domain restrictions.') + '</p>'
        + '<button type="button" class="btn primary" id="ts-exp-csv"' + (_questions.length ? '' : ' disabled') + '>📥 ' + (ar ? 'تنزيل ملف Quiz CSV (' + _questions.length + ')' : 'Download Quiz CSV (' + _questions.length + ' Qs)') + '</button>'
        + '</div>'
        + '<div class="cs-ts-card">'
        + '<h4>📝 ' + (ar ? 'التصدير إلى Google Forms (فحص التوافق المسبق)' : 'Google Forms Export (Pre-Flight Verified)') + '</h4>'
        + '<div class="cs-ts-preflight">'
        + '<div>MCQ: <strong>' + counts.mcq + '</strong> · SPR: <strong>' + counts.spr + '</strong> · FRQ: <strong>' + counts.frq + '</strong></div>'
        + '<div>' + (ar ? 'معادلات/رسوم معقدة تحتاج صور Drive:' : 'Complex math/diagrams needing Drive PNGs:') + ' <strong>' + counts.imgs + '</strong></div>'
        + '</div>'
        + '<p class="cs-ts-note">' + (ar ? 'ملاحظة مهمة: بعض حسابات المدارس في Google Workspace تمنع مشاركة صور Drive للطلاب. إذا تعذّر ذلك، اختر الوضع النصي الآمن (forms.body فقط) أو استخدم الواجب الرقمي المدمج.' : 'Heads up: some school Google Workspace domains block link-viewable Drive images (anyoneWithLink). Use Text-Safe mode or ClipSAT Digital Assignment for guaranteed math rendering.') + '</p>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
        + '<button type="button" class="btn amber" id="ts-exp-gforms"' + (hasForms && _questions.length ? '' : ' disabled') + '>📝 ' + (ar ? 'إنشاء Google Form بالصور' : 'Create Google Form (Guided)') + '</button>'
        + '<button type="button" class="btn ghost" id="ts-exp-gforms-text"' + (hasForms && _questions.length ? '' : ' disabled') + '>🔤 ' + (ar ? 'Google Form نصي آمن (بدون Drive)' : 'Text-Only Form (No Drive)') + '</button>'
        + '</div></div></div>';
    }

    function _populateDomainsAndBank(modal) {
      var domSel = modal.querySelector('#ts-domain');
      var diffSel = modal.querySelector('#ts-diff');
      var srchEl = modal.querySelector('#ts-search');
      var bankEl = modal.querySelector('#ts-bank-list');
      var cartEl = modal.querySelector('#ts-cart-list');
      var cntEl = modal.querySelector('#ts-cart-cnt');
      var ar = isArPage(_trackId);
      if (cntEl) cntEl.textContent = String(_questions.length);

      var bObj = window.fullExamBank && window.fullExamBank[_trackId];
      var pool = bObj ? (Array.isArray(bObj) ? bObj : (bObj.pool || [].concat(bObj.easy || [], bObj.medium || [], bObj.hard || []))) : [];

      if (domSel && domSel.dataset.loadedTrack !== _trackId) {
        domSel.dataset.loadedTrack = _trackId;
        var domains = [];
        pool.forEach(function (q) { var d = q.domain || q.topic_id; if (d && domains.indexOf(d) === -1) domains.push(d); });
        domSel.innerHTML = '<option value="all">' + (ar ? 'جميع الوحدات (' + pool.length + ')' : 'All Topics (' + pool.length + ')') + '</option>'
          + domains.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('');
      }

      if (bankEl && window.CSCustomCart) {
        var matches = window.CSCustomCart.filterBank(_trackId, domSel ? domSel.value : 'all', diffSel ? diffSel.value : 'all', srchEl ? srchEl.value : '').slice(0, 40);
        var _loc = window.CSItemLocale;
        bankEl.innerHTML = matches.length ? matches.map(function (q, idx) {
          var qid = q.id || (q.text || q.q || '').slice(0, 50);
          var added = _questions.some(function (x) { return (x._cartId || x.id || (x.text || x.q || '').slice(0, 50)) === qid; });
          var txt = (_loc ? _loc.text(q) : '') || q.text || q.q || '';
          return '<div class="cs-ts-qitem' + (added ? ' added' : '') + '">'
            + '<div style="flex:1;min-width:0"><div class="cs-ts-meta">' + esc(q.difficulty || 'Medium') + ' · ' + esc(q.domain || q.topic_id || '') + '</div>'
            + '<div class="cs-ts-qtxt">' + renderMathHtml(String(txt).slice(0, 180)) + '</div></div>'
            + '<button type="button" class="cs-ts-addbtn" data-m="' + idx + '">' + (added ? '✓' : '＋') + '</button></div>';
        }).join('') : '<div style="padding:18px;text-align:center;color:#64748b">' + (ar ? 'لا توجد أسئلة مطابقة.' : 'No matching questions.') + '</div>';

        bankEl.querySelectorAll('.cs-ts-addbtn').forEach(function (btn, idx) {
          btn.addEventListener('click', function () {
            var q = matches[idx];
            if (!q) return;
            var qid = q.id || (q.text || q.q || '').slice(0, 50);
            var exist = _questions.findIndex(function (x) { return (x._cartId || x.id || (x.text || x.q || '').slice(0, 50)) === qid; });
            if (exist !== -1) _questions.splice(exist, 1);
            else _questions.push(Object.assign({}, q, { _cartId: qid, _trackId: _trackId }));
            _populateDomainsAndBank(modal);
          });
        });
      }

      if (cartEl) {
        cartEl.innerHTML = _questions.length ? _questions.map(function (q, idx) {
          var txt = (window.CSItemLocale ? window.CSItemLocale.text(q) : '') || q.text || q.q || '';
          var isFirst = idx === 0;
          var isLast = idx === _questions.length - 1;
          return '<div class="cs-ts-qitem">'
            + '<div style="flex:1;min-width:0"><strong>#' + (idx + 1) + '</strong> ' + renderMathHtml(String(txt).slice(0, 110)) + '</div>'
            + '<div style="display:flex;gap:4px;flex-shrink:0">'
            + '<button type="button" class="cs-ps-mini-btn cs-ts-move-btn" data-mv="-1" data-i="' + idx + '" title="' + (ar ? 'نقل للأعلى' : 'Move up') + '" aria-label="' + (ar ? 'نقل السؤال للأعلى' : 'Move question up') + '"' + (isFirst ? ' disabled' : '') + '>↑</button>'
            + '<button type="button" class="cs-ps-mini-btn cs-ts-move-btn" data-mv="1" data-i="' + idx + '" title="' + (ar ? 'نقل للأسفل' : 'Move down') + '" aria-label="' + (ar ? 'نقل السؤال للأسفل' : 'Move question down') + '"' + (isLast ? ' disabled' : '') + '>↓</button>'
            + '<button type="button" class="cs-ps-mini-btn danger" data-rm="' + idx + '" title="' + (ar ? 'حذف' : 'Remove') + '" aria-label="' + (ar ? 'حذف السؤال' : 'Remove question') + '">✕</button>'
            + '</div></div>';
        }).join('') : '<div style="padding:18px;text-align:center;color:var(--muted,#64748b)">' + (ar ? 'اختر أسئلة أو استخدم التعبئة التلقائية.' : 'Add questions from the bank or click Auto-Fill.') + '</div>';
        cartEl.querySelectorAll('[data-mv]').forEach(function (b) {
          b.addEventListener('click', function () {
            var i = parseInt(b.getAttribute('data-i'), 10), d = parseInt(b.getAttribute('data-mv'), 10);
            var t = i + d;
            if (t >= 0 && t < _questions.length) { var x = _questions[i]; _questions[i] = _questions[t]; _questions[t] = x; _populateDomainsAndBank(modal); }
          });
        });
        cartEl.querySelectorAll('[data-rm]').forEach(function (b) {
          b.addEventListener('click', function () { _questions.splice(parseInt(b.getAttribute('data-rm'), 10), 1); _populateDomainsAndBank(modal); });
        });
      }
    }

    function _renderStudioContent(modal) {
      var ar = isArPage(_trackId);
      var body = modal.querySelector('#cs-ts-body');
      if (!body) return;
      modal.querySelectorAll('.cs-ts-tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === _activeTab); });

      if (_activeTab === 'build') {
        body.innerHTML = _renderBuildTab(ar);
        var trSel = body.querySelector('#ts-track');
        var switchAndLoad = function (tid) {
          _trackId = tid || 'sat';
          if (typeof window.CS_loadTrackBank === 'function') {
            window.CS_loadTrackBank(_trackId).then(function () { _populateDomainsAndBank(modal); });
          } else {
            _populateDomainsAndBank(modal);
          }
        };
        if (trSel) trSel.addEventListener('change', function () { switchAndLoad(this.value); });
        ['ts-domain', 'ts-diff', 'ts-search'].forEach(function (id) {
          var el = body.querySelector('#' + id);
          if (el) el.addEventListener(id === 'ts-search' ? 'input' : 'change', function () { _populateDomainsAndBank(modal); });
        });
        body.querySelector('#ts-q-chapter').addEventListener('click', function () { modal.remove(); if (window.CSExport) window.CSExport.printActiveChapter({ teacherMode: true }); });
        body.querySelector('#ts-q-lesson').addEventListener('click', function () { modal.remove(); window.CSPrintStudio.openLessonPlan(document.querySelector('.view.active')); });
        body.querySelector('#ts-clear-cart').addEventListener('click', function () { _questions = []; _populateDomainsAndBank(modal); });
        body.querySelector('#ts-auto-btn').addEventListener('click', function () {
          var n = Math.min(50, Math.max(1, parseInt(body.querySelector('#ts-auto-n').value, 10) || 10));
          var matches = window.CSCustomCart.filterBank(_trackId, body.querySelector('#ts-domain').value, body.querySelector('#ts-diff').value, body.querySelector('#ts-search').value);
          var picked = shuffleWithSeed(matches, Date.now()).slice(0, n);
          picked.forEach(function (q) {
            var qid = q.id || (q.text || q.q || '').slice(0, 50);
            if (!_questions.some(function (x) { return (x._cartId || x.id) === qid; })) _questions.push(Object.assign({}, q, { _cartId: qid, _trackId: _trackId }));
          });
          _populateDomainsAndBank(modal);
        });
        body.querySelector('#ts-preview-print').addEventListener('click', function () {
          if (!_questions.length) { alert(ar ? 'اختر سؤالًا واحدًا على الأقل.' : 'Please select or auto-fill at least 1 question first.'); return; }
          window.CSPrintStudio.openQuestionSet({ trackId: _trackId, title: _assignSettings.title || ('ClipSAT ' + _trackId.toUpperCase() + ' Worksheet'), questions: _questions });
        });
        body.querySelector('#ts-export-docx').addEventListener('click', function () {
          if (!_questions.length) { alert(ar ? 'اختر سؤالًا واحدًا على الأقل.' : 'Select at least 1 question first.'); return; }
          var p = loadPrefs();
          (window._ensureCSExport ? window._ensureCSExport() : Promise.resolve()).then(function () {
            window.CSExport.exportQuestionsDocx('clipsat-' + _trackId + '-assessment', _questions, {
              title: _assignSettings.title || ('ClipSAT ' + _trackId.toUpperCase() + ' Assessment'),
              track: _trackId.toUpperCase(),
              schoolName: p.schoolName,
              teacherName: p.teacherName,
              withWorkspace: p.workspace !== 'none'
            });
          });
        });
        body.querySelector('#ts-go-assign').addEventListener('click', function () { _activeTab = 'assign'; _renderStudioContent(modal); });
        switchAndLoad(_trackId);
      } else if (_activeTab === 'assign') {
        body.innerHTML = _renderAssignTab(ar);
        var up = function () { _assignSettings = { title: body.querySelector('#ts-as-title').value, mins: body.querySelector('#ts-as-mins').value, solMode: body.querySelector('#ts-as-sol').value, classCode: body.querySelector('#ts-as-class').value, shuffle: body.querySelector('#ts-as-shuf').checked }; };
        ['ts-as-title', 'ts-as-mins', 'ts-as-sol', 'ts-as-class', 'ts-as-shuf'].forEach(function (id) {
          var el = body.querySelector('#' + id);
          if (el) el.addEventListener('change', function () { up(); _renderStudioContent(modal); });
        });
        var qf = body.querySelector('#ts-as-quickfill');
        if (qf) {
          qf.addEventListener('click', function () {
            (typeof window.CS_loadTrackBank === 'function' ? window.CS_loadTrackBank(_trackId) : Promise.resolve()).then(function () {
              var b = window.fullExamBank && window.fullExamBank[_trackId];
              var pool = b ? (Array.isArray(b) ? b : (b.pool || [])) : [];
              _questions = shuffleWithSeed(pool, Date.now()).slice(0, 10).map(function (q) { return Object.assign({}, q, { _trackId: _trackId }); });
              _renderStudioContent(modal);
            });
          });
        }
        var cp = body.querySelector('#ts-as-copy');
        if (cp) {
          cp.addEventListener('click', function () {
            var u = body.querySelector('#ts-as-url').value;
            if (navigator.clipboard) navigator.clipboard.writeText(u);
            cp.textContent = ar ? 'تم النسخ ✓' : 'Copied ✓';
          });
        }
        var qrp = body.querySelector('#ts-as-qrprint');
        if (qrp) {
          qrp.addEventListener('click', function () {
            var u = _buildAssignUrl();
            var qrHtml = window.CSCustomCart && window.CSCustomCart.getQrSvg ? window.CSCustomCart.getQrSvg(u) : '';
            window.CSPrintStudio.openHtmlDocument({
              trackId: _trackId,
              title: _assignSettings.title || (ar ? 'بطاقة الواجب الرقمي' : 'Digital Assignment QR Card'),
              bodyHtml: '<div style="text-align:center;padding:24pt">'
                + '<h2 style="color:#1E3A6E">' + esc(_assignSettings.title || ('ClipSAT ' + _trackId.toUpperCase() + ' Assignment')) + '</h2>'
                + '<div style="display:inline-block;padding:16pt;border:2pt solid #1E3A6E;border-radius:10pt;margin:14pt 0">' + qrHtml.replace(/viewBox=/, 'width="220" height="220" viewBox=') + '</div>'
                + '<p style="font-size:11pt;color:#475569;word-break:break-all">' + esc(u) + '</p>'
                + '<p style="font-weight:700;color:#15803d">' + (ar ? 'امسح الرمز للحل الفوري والتصحيح التلقائي' : 'Scan to solve & receive your verification certificate') + '</p></div>'
            });
          });
        }
      } else if (_activeTab === 'gradebook') {
        body.innerHTML = _renderGradebookTab(ar);
        var ta = body.querySelector('#ts-gb-ta');
        var outBox = body.querySelector('#ts-gb-out');
        var runAnalyze = function (saveIt) {
          if (!window.CSGradebook) return;
          if (saveIt) {
            var rMap = _loadRosters();
            rMap[_activeRosterName] = ta.value;
            _saveRosters(rMap);
          }
          var entries = window.CSGradebook.parseSubmissions(ta.value);
          if (!entries.length) {
            outBox.innerHTML = '<p style="color:#64748b;text-align:center;padding:14px">' + (ar ? 'الصق رموز التحقق أولاً أو اضغط بيانات تجريبية.' : 'Paste student codes above or click "Load Sample Class".') + '</p>';
            return;
          }
          var st = window.CSGradebook.computeStats(entries);
          var heat = '';
          for (var q = 1; q <= st.maxQ; q++) {
            var m = st.itemMissCounts[q] || 0;
            var rate = Math.round((1 - m / st.totalStudents) * 100);
            heat += '<div class="cs-ts-heat-cell ' + (rate < 50 ? 'is-low' : rate < 75 ? 'is-mid' : 'is-high') + '"><strong>Q' + q + '</strong><div style="font-size:11px">' + rate + '% ✓</div></div>';
          }
          outBox.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;text-align:center">'
            + '<div class="cs-ts-stat"><strong>' + st.totalStudents + '</strong><span>' + (ar ? 'الطلاب' : 'Students') + '</span></div>'
            + '<div class="cs-ts-stat"><strong>' + st.meanPct + '%</strong><span>' + (ar ? 'المتوسط' : 'Mean') + '</span></div>'
            + '<div class="cs-ts-stat"><strong>' + st.medianPct + '%</strong><span>' + (ar ? 'الوسيط' : 'Median') + '</span></div>'
            + '<div class="cs-ts-stat"><strong>' + st.passRate + '%</strong><span>' + (ar ? 'النجاح' : 'Pass Rate') + '</span></div></div>'
            + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px;margin-bottom:10px">' + heat + '</div>';
        };
        body.querySelector('#ts-gb-analyze').addEventListener('click', function () { runAnalyze(true); });
        body.querySelector('#ts-gb-sample').addEventListener('click', function () { ta.value = window.CSGradebook.generateSampleRoster(_trackId); runAnalyze(true); });
        body.querySelector('#ts-gb-csv').addEventListener('click', function () { runAnalyze(true); window.CSGradebook.exportCSV(); });
        var cld = body.querySelector('#ts-gb-cloud');
        if (cld) cld.addEventListener('click', function () { window.TeacherView.openModal(); });
        body.querySelector('#ts-gb-new').addEventListener('click', function () {
          var name = prompt(ar ? 'اسم الفصل الجديد:' : 'New class name:', 'Period ' + (Object.keys(_loadRosters()).length + 2));
          if (!name) return;
          var rMap = _loadRosters(); rMap[name] = ''; _saveRosters(rMap); _activeRosterName = name; _renderStudioContent(modal);
        });
        body.querySelector('#ts-gb-roster').addEventListener('change', function () { _activeRosterName = this.value; _renderStudioContent(modal); });
        body.querySelector('#ts-gb-print-class').addEventListener('click', function () {
          var entries = window.CSGradebook.parseSubmissions(ta.value);
          if (!entries.length) { alert(ar ? 'حلل درجات الفصل أولاً.' : 'Analyze student submissions first.'); return; }
          var st = window.CSGradebook.computeStats(entries);
          var rows = entries.map(function (e) {
            return '<tr><td>' + esc(e.name) + '</td><td>' + esc(e.track) + '</td><td>' + e.score + '/' + e.total + '</td><td>' + e.pct + '% (' + esc(e.grade) + ')</td><td>' + (e.valid ? '✓ Verified' : '⚠ Invalid') + '</td><td>' + (e.missed.map(function (x) { return 'Q' + x; }).join(', ') || '—') + '</td></tr>';
          }).join('');
          window.CSPrintStudio.openHtmlDocument({
            trackId: _trackId,
            title: (ar ? 'تقرير تحليل الفصل — ' : 'Class Gradebook Report — ') + _activeRosterName,
            docLabel: ar ? 'تقرير الدرجات والتحليل' : 'Class Performance Report',
            bodyHtml: '<div class="ps-info-bar"><div><label>' + (ar ? 'الطلاب' : 'Students') + '</label><strong>' + st.totalStudents + '</strong></div><div><label>' + (ar ? 'المتوسط' : 'Mean') + '</label><strong>' + st.meanPct + '%</strong></div><div><label>' + (ar ? 'الوسيط' : 'Median') + '</label><strong>' + st.medianPct + '%</strong></div><div><label>' + (ar ? 'النجاح' : 'Pass Rate') + '</label><strong>' + st.passRate + '%</strong></div></div>'
              + '<table class="ps-key-table"><thead><tr><th>' + (ar ? 'الطالب' : 'Student') + '</th><th>' + (ar ? 'المسار' : 'Track') + '</th><th>' + (ar ? 'الدرجة' : 'Score') + '</th><th>%</th><th>' + (ar ? 'التحقق' : 'Status') + '</th><th>' + (ar ? 'الأخطاء' : 'Missed') + '</th></tr></thead><tbody>' + rows + '</tbody></table>'
          });
        });
        body.querySelector('#ts-gb-print-slips').addEventListener('click', function () {
          var entries = window.CSGradebook.parseSubmissions(ta.value);
          if (!entries.length) { alert(ar ? 'حلل درجات الفصل أولاً.' : 'Analyze student submissions first.'); return; }
          var slips = entries.map(function (e) {
            return '<div class="fcard" style="margin-bottom:10pt"><div class="ft" style="display:flex;justify-content:space-between"><span>' + esc(e.name) + ' · ' + esc(_activeRosterName) + '</span><span>' + e.score + '/' + e.total + ' (' + e.pct + '% · ' + esc(e.grade) + ')</span></div>'
              + '<p style="margin:4pt 0">' + (ar ? 'المسار: ' : 'Track: ') + '<strong>' + esc(e.track) + '</strong> · ' + (ar ? 'الحالة: ' : 'Status: ') + (e.valid ? 'Verified' : '⚠ Tampered') + '</p>'
              + '<p style="margin:0;color:#475569">' + (ar ? 'الأسئلة التي تحتاج مراجعة: ' : 'Focus / Missed Items: ') + (e.missed.length ? e.missed.map(function (m) { return 'Q' + m; }).join(', ') : (ar ? 'إتقان كامل!' : 'Full mastery!')) + '</p></div>';
          }).join('');
          window.CSPrintStudio.openHtmlDocument({ trackId: _trackId, title: (ar ? 'بطاقات تقارير الطلاب — ' : 'Student Progress Slips — ') + _activeRosterName, docLabel: ar ? 'بطاقات أولياء الأمور' : 'Parent-Teacher Slips', bodyHtml: slips });
        });
        body.querySelector('#ts-gb-reteach').addEventListener('click', function () {
          var entries = window.CSGradebook.parseSubmissions(ta.value);
          if (!entries.length) { alert(ar ? 'حلل درجات الفصل أولاً.' : 'Analyze student submissions first.'); return; }
          var st = window.CSGradebook.computeStats(entries);
          var missedNums = Object.keys(st.itemMissCounts).sort(function (a, b) { return st.itemMissCounts[b] - st.itemMissCounts[a]; }).slice(0, 6);
          (typeof window.CS_loadTrackBank === 'function' ? window.CS_loadTrackBank(_trackId) : Promise.resolve()).then(function () {
            var b = window.fullExamBank && window.fullExamBank[_trackId];
            var pool = b ? (Array.isArray(b) ? b : (b.pool || [])) : [];
            if (!_questions.length) _questions = shuffleWithSeed(pool, Date.now()).slice(0, Math.max(4, missedNums.length || 6));
            _assignSettings.title = (ar ? 'ورقة مراجعة علاجية — ' : 'Reteach Drill — ') + _activeRosterName;
            _activeTab = 'build';
            _renderStudioContent(modal);
          });
        });
        if (ta && ta.value) runAnalyze(false);
      } else if (_activeTab === 'export') {
        body.innerHTML = _renderExportTab(ar);
        var expCsv = body.querySelector('#ts-exp-csv');
        if (expCsv) expCsv.addEventListener('click', function () { _exportQuizCsv(_questions, _assignSettings.title || ('clipsat-' + _trackId)); });
        var runForms = function (textOnly) {
          if (!window.ClipSATQuizUI) return;
          if (textOnly) window.ClipSATGoogleFormsConsent = false;
          var qData = {
            title: _assignSettings.title || ('ClipSAT ' + _trackId.toUpperCase() + ' Assessment'),
            trackId: _trackId,
            source: 'teacher-studio',
            questions: _questions.map(function (q) {
              return {
                text: (window.CSItemLocale ? window.CSItemLocale.text(q) : '') || q.text || q.q || q.stem || '',
                choices: (window.CSItemLocale ? window.CSItemLocale.choices(q) : null) || q.choices || q.options || [],
                correctIndex: q.answer != null ? q.answer : (q.correct != null ? q.correct : q.correctIndex),
                type: q.type || ((q.choices && q.choices.length) ? 'mcq' : 'frq'),
                points: Number(q.marks || q.points) || 1,
                ans: q.ans != null ? String(q.ans) : '',
                sol: (window.CSItemLocale ? window.CSItemLocale.sol(q) : '') || q.sol || q.explanation || '',
                figure: q.figure || q.fig || q.table || null,
                figureHtml: q.figureHtml || null
              };
            })
          };
          if (typeof window.ClipSATQuizUI.beginCreateFlow === 'function') window.ClipSATQuizUI.beginCreateFlow(qData);
        };
        var gf = body.querySelector('#ts-exp-gforms');
        var gft = body.querySelector('#ts-exp-gforms-text');
        if (gf) gf.addEventListener('click', function () { runForms(false); });
        if (gft) gft.addEventListener('click', function () { runForms(true); });
      }
    }

    function open(opts) {
      opts = opts || {};
      if (window.STANDALONE_ANDROID) {
        if (window.CSPrintStudio) window.CSPrintStudio.openChapterHandout(document.querySelector('.chapter.ch-active'));
        return;
      }
      _trackId = opts.trackId || window.CLIPSAT_TRACK || window._csCurrentView || 'sat';
      if (_trackId === 'home') _trackId = 'sat';
      if (opts.tab) _activeTab = opts.tab;
      if (Array.isArray(opts.questions) && opts.questions.length) _questions = opts.questions.slice();
      else _syncFromCart();
      if (opts.title) _assignSettings.title = opts.title;

      var prev = document.getElementById('cs-studio-overlay');
      if (prev) prev.remove();
      var ar = isArPage(_trackId);
      var ov = document.createElement('div');
      ov.id = 'cs-studio-overlay';
      ov.className = 'cs-studio-overlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('dir', ar ? 'rtl' : 'ltr');
      ov.innerHTML = '<div class="cs-studio-modal">'
        + '<div class="cs-studio-hdr">'
        + '<div class="cs-studio-brand"><span>👩‍🏫</span><div><strong>' + (ar ? 'استوديو المعلم الموحّد — ClipSAT' : 'ClipSAT Teacher Studio') + '</strong><small>' + (ar ? 'تصميم المطبوعات، الواجبات الرقمية الفورية، وسجل الدرجات' : 'Custom Printables, 1-Click Digital Assignments & Gradebook') + '</small></div></div>'
        + '<button type="button" id="cs-studio-close" class="cs-ps-close" aria-label="Close">✕</button>'
        + '</div>'
        + '<div class="cs-ts-tabs" role="tablist">'
        + '<button type="button" class="cs-ts-tab" data-tab="build">🛠 ' + (ar ? 'تصميم وطباعة' : 'Build & Print') + '</button>'
        + '<button type="button" class="cs-ts-tab" data-tab="assign">🚀 ' + (ar ? 'واجب رقمي وQR' : 'Assign Digitally') + '</button>'
        + '<button type="button" class="cs-ts-tab" data-tab="gradebook">📊 ' + (ar ? 'سجل الدرجات والتقارير' : 'Gradebook & Reports') + '</button>'
        + '<button type="button" class="cs-ts-tab" data-tab="export">📤 ' + (ar ? 'تصدير CSV وForms' : 'Export (CSV / Forms)') + '</button>'
        + '</div>'
        + '<div id="cs-ts-body" class="cs-ts-body"></div>'
        + '</div>';
      document.body.appendChild(ov);

      function closeStudio() { document.removeEventListener('keydown', onEsc); ov.remove(); }
      function onEsc(e) { if (e.key === 'Escape') closeStudio(); }
      document.addEventListener('keydown', onEsc);
      ov.addEventListener('click', function (e) { if (e.target === ov) closeStudio(); });
      ov.querySelector('#cs-studio-close').addEventListener('click', closeStudio);
      ov.querySelectorAll('.cs-ts-tab').forEach(function (btn) {
        btn.addEventListener('click', function () { _activeTab = btn.getAttribute('data-tab'); _renderStudioContent(ov); });
      });

      getTracksManifest().then(function () { _renderStudioContent(ov); });
    }

    function openWithQuestions(qs, opts) {
      open(Object.assign({}, opts || {}, { questions: qs || [] }));
    }

    function openWorksheetRemix(trackId, num, lang, title, worksheetFile) {
      var isFullExam = (worksheetFile && /-exam(?:-ar)?\.html$/i.test(worksheetFile)) || /^EX\.\d+/i.test(String(num || ''));
      if (isFullExam) {
        var examIdx = parseInt(String(num || '1').replace(/^EX\./i, ''), 10) || 1;
        var padIdx = String(examIdx).padStart(2, '0');
        var examFile = worksheetFile || (trackId + '-full-exam-' + padIdx + (lang === 'ar' ? '-ar' : '') + '-exam.html');
        var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
        var isProdNoCdn = !window.STANDALONE_ANDROID && !cdnPrefix && typeof location !== 'undefined' && /(?:^|\.)(?:clipsat\.org|github\.io)$/i.test(location.hostname || '');
        var relExam = encodeURIComponent(trackId) + '/' + encodeURIComponent(examFile);
        var localUrl = cdnPrefix + '/downloads/' + relExam;
        var rawGhUrl = 'https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + relExam;
        var examUrls = isProdNoCdn ? [rawGhUrl, localUrl] : [localUrl, rawGhUrl];
        var fetchExam = function (idx) {
          return fetch(examUrls[idx]).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
          }).catch(function (err) {
            if (idx + 1 < examUrls.length) return fetchExam(idx + 1);
            throw err;
          });
        };
        fetchExam(0)
          .then(function (htmlText) {
            var doc = new DOMParser().parseFromString(htmlText, 'text/html');
            var payloadEl = doc.getElementById('clipsat-cbt-payload');
            var payload = payloadEl ? JSON.parse(payloadEl.textContent) : null;
            var qs = [];
            if (payload && Array.isArray(payload.questions)) {
              payload.questions.forEach(function (meta) {
                var qEl = doc.getElementById('fep-q-' + meta.n);
                var solEl = doc.getElementById('fep-sol-' + meta.n);
                var figEl = qEl ? qEl.querySelector('.fep-figure') : null;
                var qBodyEl = qEl ? qEl.querySelector('.fep-qbody') : null;
                var choiceEls = qEl ? qEl.querySelectorAll('.fep-choice .fep-ctext') : [];
                var isMcq = meta.type === 'mcq' && choiceEls.length > 0;
                qs.push({
                  text: qBodyEl ? qBodyEl.innerHTML : '',
                  choices: isMcq ? Array.from(choiceEls).map(function (el) { return el.innerHTML; }) : [],
                  answer: isMcq ? (typeof meta.correctIndex === 'number' ? meta.correctIndex : ['A', 'B', 'C', 'D', 'E'].indexOf(String(meta.ans || '').trim().toUpperCase())) : null,
                  ans: !isMcq ? String(meta.ans || '') : '',
                  sol: solEl ? solEl.innerHTML : '',
                  type: meta.type || (isMcq ? 'mcq' : 'frq'),
                  figureHtml: figEl ? figEl.innerHTML : null,
                  _trackId: trackId
                });
              });
            }
            if (qs.length) window.CSPrintStudio.openQuestionSet({ trackId: trackId, title: title || 'ClipSAT Full Exam', questions: qs });
          })
          .catch(function () { open({ trackId: trackId, title: title }); });
        return;
      }
      var file = '/worksheet-data/' + encodeURIComponent(trackId) + '/' + encodeURIComponent(num) + (lang === 'ar' ? '-ar' : '') + '.json';
      fetch(file)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          var qs = [];
          (data.sections || []).forEach(function (sec) {
            (sec.questions || []).forEach(function (q) {
              qs.push({
                text: q.q || q.text || '',
                choices: Array.isArray(q.choices) ? q.choices.slice() : [],
                answer: typeof q.correct === 'number' ? q.correct : null,
                ans: q.answer != null ? String(q.answer) : '',
                sol: q.explanation || q.answer || '',
                type: (Array.isArray(q.choices) && q.choices.length) ? 'mcq' : (String(q.qtype || 'frq').toLowerCase()),
                difficulty: q.difficulty || '',
                domain: q.target || '',
                figure: q.figure || q.fig || null,
                _trackId: trackId
              });
            });
          });
          if (qs.length) window.CSPrintStudio.openQuestionSet({ trackId: trackId, title: title || data.title || ('Worksheet ' + num), questions: qs });
        })
        .catch(function () { open({ trackId: trackId, title: title }); });
    }

    return {
      open: open,
      openWithQuestions: openWithQuestions,
      openWorksheetRemix: openWorksheetRemix
    };
  })();
})();
