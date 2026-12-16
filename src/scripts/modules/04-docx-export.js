window.CSExport = (function () {
  'use strict';
  /* \u2500\u2500 Unicode helpers for plain-text DOCX content \u2500\u2500 */
  var SUP = { '0': '\u2070', '1': '\u00B9', '2': '\u00B2', '3': '\u00B3', '4': '\u2074', '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '+': '\u207A', '-': '\u207B', '=': '\u207C', '(': '\u207D', ')': '\u207E', 'n': '\u207F', 'i': '\u2071', 'x': '\u02E3', 'a': '\u1D43', 'b': '\u1D47', 'c': '\u1D9C' };
  var SUB = { '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084', '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089', '+': '\u208A', '-': '\u208B', '=': '\u208C', '(': '\u208D', ')': '\u208E', 'a': '\u2090', 'e': '\u2091', 'i': '\u1D62', 'o': '\u2092', 'x': '\u2093', 'n': '\u2099' };
  function maprun(str, tbl) { var out = '', i; for (i = 0; i < str.length; i++) { var ch = str[i]; if (tbl[ch] != null) out += tbl[ch]; else if (ch === ' ') out += ' '; else return null; } return out; }
  function sup(s) { var u = maprun(s, SUP); return u != null ? u : '^(' + s + ')'; }
  function sub(s) { var u = maprun(s, SUB); return u != null ? u : '_(' + s + ')'; }
  var SYM = [[/\\left/g, ''], [/\\right/g, ''], [/\\!/g, ''], [/\\,/g, ' '], [/\\;/g, ' '], [/\\:/g, ' '], [/\\quad/g, '  '], [/\\qquad/g, '   '],
  [/\\times/g, '\u00D7'], [/\\cdot/g, '\u00B7'], [/\\div/g, '\u00F7'], [/\\pm/g, '\u00B1'], [/\\mp/g, '\u2213'],
  [/\\leq/g, '\u2264'], [/\\le\b/g, '\u2264'], [/\\geq/g, '\u2265'], [/\\ge\b/g, '\u2265'], [/\\neq/g, '\u2260'], [/\\ne\b/g, '\u2260'],
  [/\\approx/g, '\u2248'], [/\\equiv/g, '\u2261'], [/\\Rightarrow/g, '\u21D2'], [/\\Leftarrow/g, '\u21D0'], [/\\leftrightarrow/g, '\u2194'], [/\\rightarrow/g, '\u2192'], [/\\to\b/g, '\u2192'],
  [/\\infty/g, '\u221E'], [/\\int/g, '\u222B'], [/\\sum/g, '\u2211'], [/\\prod/g, '\u220F'], [/\\partial/g, '\u2202'], [/\\nabla/g, '\u2207'],
  [/\\alpha/g, '\u03B1'], [/\\beta/g, '\u03B2'], [/\\gamma/g, '\u03B3'], [/\\delta/g, '\u03B4'], [/\\Delta/g, '\u0394'], [/\\epsilon/g, '\u03B5'], [/\\varepsilon/g, '\u03B5'], [/\\theta/g, '\u03B8'], [/\\lambda/g, '\u03BB'], [/\\mu/g, '\u03BC'], [/\\pi/g, '\u03C0'], [/\\rho/g, '\u03C1'], [/\\sigma/g, '\u03C3'], [/\\Sigma/g, '\u03A3'], [/\\phi/g, '\u03C6'], [/\\omega/g, '\u03C9'], [/\\Omega/g, '\u03A9'],
  [/\\circ/g, '\u00B0'], [/\\degree/g, '\u00B0'], [/\\ldots/g, '\u2026'], [/\\cdots/g, '\u22EF'], [/\\dots/g, '\u2026'],
  [/\\sin/g, 'sin'], [/\\cos/g, 'cos'], [/\\tan/g, 'tan'], [/\\csc/g, 'csc'], [/\\sec/g, 'sec'], [/\\cot/g, 'cot'], [/\\arcsin/g, 'arcsin'], [/\\arccos/g, 'arccos'], [/\\arctan/g, 'arctan'], [/\\log/g, 'log'], [/\\ln/g, 'ln'], [/\\lim/g, 'lim'], [/\\exp/g, 'exp'],
  [/\\%/g, '%'], [/\\\$/g, '$'], [/\\&/g, '&'], [/\\#/g, '#'], [/\\_/g, '_'], [/\\ /g, ' ']
  ];
  function texToUnicode(s) {
    if (!s) return '';
    s = s.replace(/\\\(|\\\)|\\\[|\\\]/g, ' ');
    s = s.replace(/\^\{?\\circ\}?/g, '\u00B0');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathsf|textbf|textit)\s*\{([^{}]*)\}/g, '$1');
    var k;
    for (k = 0; k < 3; k++) { s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, function (m, a, b) { return '(' + a + ')/(' + b + ')'; }); }
    s = s.replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, function (m, n, a) { return '\u221A[' + n + '](' + a + ')'; });
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, function (m, a) { return '\u221A(' + a + ')'; });
    var i;
    for (i = 0; i < SYM.length; i++) { s = s.replace(SYM[i][0], SYM[i][1]); }
    s = s.replace(/\^\{([^{}]*)\}/g, function (m, a) { return sup(a); });
    s = s.replace(/\^(\\?[A-Za-z0-9+\-()])/g, function (m, a) { return sup(a); });
    s = s.replace(/_\{([^{}]*)\}/g, function (m, a) { return sub(a); });
    s = s.replace(/_(\\?[A-Za-z0-9+\-()])/g, function (m, a) { return sub(a); });
    s = s.replace(/[{}]/g, '').replace(/\\\\/g, ' ').replace(/\\([A-Za-z]+)/g, '$1');
    return s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
  }
  function _restoreKatexTex(html) {
    if (!html || html.indexOf('katex') === -1) return html || '';
    var s = String(html), out = '', idx = 0;
    while (idx < s.length) {
      var kIdx = s.indexOf('<span class="katex', idx);
      if (kIdx === -1) { out += s.slice(idx); break; }
      out += s.slice(idx, kIdx);
      var isDisplay = s.slice(kIdx, kIdx + 35).indexOf('katex-display') !== -1;
      var depth = 0, tagRe = /<\/?span\b[^>]*>/gi, m, endIdx = -1;
      tagRe.lastIndex = kIdx;
      while ((m = tagRe.exec(s)) !== null) {
        if (m[0].charAt(1) === '/') { depth--; if (depth === 0) { endIdx = tagRe.lastIndex; break; } }
        else depth++;
      }
      if (endIdx === -1) { out += s.slice(kIdx); break; }
      var block = s.slice(kIdx, endIdx);
      var ann = block.match(/<annotation[^>]*encoding=["']application\/x-tex["'][^>]*>([\s\S]*?)<\/annotation>/i);
      var dt = !ann && block.match(/\bdata-tex=(?:"([^"]*)"|'([^']*)')/i);
      var raw = ann ? ann[1] : (dt ? (dt[1] !== undefined ? dt[1] : dt[2]) : null);
      if (raw !== null) {
        var tex = raw.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        out += isDisplay ? (' \\[' + tex + '\\] ') : (' \\(' + tex + '\\) ');
      }
      idx = endIdx;
    }
    return out;
  }
  function htmlToText(html) {
    if (!html) return '';
    var t = _restoreKatexTex(html).replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '');
    var ta = document.createElement('textarea'); ta.innerHTML = t; return ta.value;
  }
  function clean(el) { if (!el) return ''; var raw = el.getAttribute('data-raw'); if (raw == null) raw = el.innerHTML; return texToUnicode(htmlToText(raw)).replace(/\n{3,}/g, '\n\n').trim(); }
  function xml(s) { return (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, opt) {
    opt = opt || {}; var lines = String(text == null ? '' : text).split('\n'), runs = '', i;
    /* Qudrat/Tahsili + Arabic mode: w:bidi flips the paragraph to RTL flow
       and w:rtl on each run's rPr keeps that run's own text right-to-left —
       see _ttAr() at the top of this file. */
    var _ar = _ttAr();
    for (i = 0; i < lines.length; i++) {
      if (i > 0) runs += '<w:r><w:br/></w:r>';
      runs += '<w:r><w:rPr>' + (opt.bold ? '<w:b/>' : '') + (opt.italic ? '<w:i/>' : '') + (opt.color ? '<w:color w:val="' + opt.color + '"/>' : '') + (opt.size ? '<w:sz w:val="' + opt.size + '"/><w:szCs w:val="' + opt.size + '"/>' : '') + (_ar ? '<w:rtl/>' : '') + '</w:rPr><w:t xml:space="preserve">' + xml(lines[i]) + '</w:t></w:r>';
    }
    return '<w:p><w:pPr>' + (_ar ? '<w:bidi/><w:jc w:val="right"/>' : '') + (opt.spaceAfter != null ? '<w:spacing w:after="' + opt.spaceAfter + '"/>' : '') + '</w:pPr>' + runs + '</w:p>';
  }

  /* \u2500\u2500 LaTeX \u2192 OMML (native Word equation) converter \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  function latexToOmml(rawTex) {
    function xe(t) { return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function mr(t) { return t ? '<m:r><m:t xml:space="preserve">' + xe(t) + '</m:t></m:r>' : ''; }
    function getBr(s, p) {
      while (p < s.length && s[p] === ' ') p++;
      if (p >= s.length) return { text: '', end: p };
      if (s[p] !== '{') return { text: s[p], end: p + 1 };
      var d = 0, j = p;
      while (j < s.length) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (!d) return { text: s.slice(p + 1, j), end: j + 1 }; } j++; }
      return { text: s.slice(p + 1), end: s.length };
    }
    function getSq(s, p) {
      while (p < s.length && s[p] === ' ') p++;
      if (p >= s.length || s[p] !== '[') return { text: null, end: p };
      var j = p + 1, t = ''; while (j < s.length && s[j] !== ']') { t += s[j]; j++; } return { text: t, end: j + 1 };
    }
    var GSYM = {
      pi: '\u03c0', theta: '\u03b8', alpha: '\u03b1', beta: '\u03b2', gamma: '\u03b3', delta: '\u03b4',
      epsilon: '\u03b5', varepsilon: '\u03b5', zeta: '\u03b6', eta: '\u03b7', iota: '\u03b9', kappa: '\u03ba',
      lambda: '\u03bb', mu: '\u03bc', nu: '\u03bd', xi: '\u03be', rho: '\u03c1', sigma: '\u03c3', tau: '\u03c4',
      upsilon: '\u03c5', phi: '\u03c6', varphi: '\u03d5', chi: '\u03c7', psi: '\u03c8', omega: '\u03c9',
      Gamma: '\u0393', Delta: '\u0394', Theta: '\u0398', Lambda: '\u039b', Xi: '\u039e', Pi: '\u03a0',
      Sigma: '\u03a3', Upsilon: '\u03a5', Phi: '\u03a6', Psi: '\u03a8', Omega: '\u03a9',
      infty: '\u221e', pm: '\u00b1', mp: '\u2213', times: '\u00d7', div: '\u00f7', cdot: '\u00b7',
      leq: '\u2264', le: '\u2264', geq: '\u2265', ge: '\u2265', neq: '\u2260', ne: '\u2260',
      approx: '\u2248', equiv: '\u2261', sim: '\u223c',
      'in': '\u2208', notin: '\u2209', subset: '\u2282', supset: '\u2283', cup: '\u222a', cap: '\u2229', emptyset: '\u2205',
      rightarrow: '\u2192', leftarrow: '\u2190', Rightarrow: '\u21d2', Leftarrow: '\u21d0',
      Leftrightarrow: '\u21d4', leftrightarrow: '\u2194', to: '\u2192', gets: '\u2190',
      ldots: '\u2026', cdots: '\u22ef', vdots: '\u22ee', ddots: '\u22f1',
      circ: '\u2218', degree: '\u00b0', partial: '\u2202', nabla: '\u2207',
      forall: '\u2200', exists: '\u2203',
      sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
      sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
      log: 'log', ln: 'ln', exp: 'exp', lim: 'lim', det: 'det', dim: 'dim', ker: 'ker',
      max: 'max', min: 'min', gcd: 'gcd', lcm: 'lcm', quad: ' ', qquad: '  ', space: ' ',
      land: '\u2227', lor: '\u2228', neg: '\u00ac', oplus: '\u2295', otimes: '\u2297',
      parallel: '\u2225', perp: '\u22a5', angle: '\u2220', triangle: '\u25b3',
      ll: '\u226a', gg: '\u226b', propto: '\u221d',
      sin: 'sin', cos: 'cos', tan: 'tan', arctan: 'arctan', arcsin: 'arcsin', arccos: 'arccos'
    };
    function proc(s) {
      if (!s) return '';
      var res = [], i = 0;
      while (i < s.length) {
        var ch = s[i];
        if (ch === '\\') {
          var j = i + 1, cmd = '';
          if (j >= s.length) { i++; continue; }
          if (!/[a-zA-Z]/.test(s[j])) {
            var sc = s[j];
            if (sc === '{' || sc === '(') res.push(mr(sc));
            else if (sc === '}' || sc === ')') res.push(mr(sc));
            else if (sc === '\\') res.push(mr(' '));
            else if (sc === ',' || sc === ';' || sc === ':' || sc === '!') res.push(mr('\u2009'));
            else if (sc === ' ' || sc === '/') res.push(mr(' '));
            else res.push(mr(sc));
            i = j + 1; continue;
          }
          while (j < s.length && /[a-zA-Z*]/.test(s[j])) { cmd += s[j]; j++; }
          while (j < s.length && s[j] === ' ') j++;
          if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac' || cmd === 'cfrac') {
            var n1 = getBr(s, j); j = n1.end; var n2 = getBr(s, j); j = n2.end;
            res.push('<m:f><m:num>' + proc(n1.text) + '</m:num><m:den>' + proc(n2.text) + '</m:den></m:f>');
          } else if (cmd === 'sqrt') {
            var sq = getSq(s, j); j = sq.end; var nc = getBr(s, j); j = nc.end;
            if (sq.text !== null) res.push('<m:rad><m:radPr/><m:deg>' + proc(sq.text) + '</m:deg><m:e>' + proc(nc.text) + '</m:e></m:rad>');
            else res.push('<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>' + proc(nc.text) + '</m:e></m:rad>');
          } else if (cmd === 'int') {
            var ss = '', sp = '', k = j;
            while (k < s.length && s[k] === ' ') k++;
            if (k < s.length && s[k] === '_') { k++; var sr = getBr(s, k); k = sr.end; ss = sr.text; }
            while (k < s.length && s[k] === ' ') k++;
            if (k < s.length && s[k] === '^') { k++; var sr2 = getBr(s, k); k = sr2.end; sp = sr2.text; }
            res.push('<m:nary><m:naryPr><m:chr m:val="\u222b"/><m:limLoc m:val="subSup"/>'
              + '<m:subHide m:val="' + (ss ? '0' : '1') + '"/><m:supHide m:val="' + (sp ? '0' : '1') + '"/></m:naryPr>'
              + '<m:sub>' + proc(ss) + '</m:sub><m:sup>' + proc(sp) + '</m:sup><m:e/></m:nary>');
            i = k; continue;
          } else if (cmd === 'sum') {
            var ss2 = '', sp2 = '', k2 = j;
            while (k2 < s.length && s[k2] === ' ') k2++;
            if (k2 < s.length && s[k2] === '_') { k2++; var sr3 = getBr(s, k2); k2 = sr3.end; ss2 = sr3.text; }
            while (k2 < s.length && s[k2] === ' ') k2++;
            if (k2 < s.length && s[k2] === '^') { k2++; var sr4 = getBr(s, k2); k2 = sr4.end; sp2 = sr4.text; }
            res.push('<m:nary><m:naryPr><m:chr m:val="\u2211"/><m:limLoc m:val="undOvr"/>'
              + '<m:subHide m:val="' + (ss2 ? '0' : '1') + '"/><m:supHide m:val="' + (sp2 ? '0' : '1') + '"/></m:naryPr>'
              + '<m:sub>' + proc(ss2) + '</m:sub><m:sup>' + proc(sp2) + '</m:sup><m:e/></m:nary>');
            i = k2; continue;
          } else if (cmd === 'prod') {
            res.push('<m:nary><m:naryPr><m:chr m:val="\u220f"/><m:limLoc m:val="undOvr"/><m:subHide m:val="1"/><m:supHide m:val="1"/></m:naryPr><m:sub/><m:sup/><m:e/></m:nary>');
          } else if (cmd === 'binom' || cmd === 'tbinom' || cmd === 'dbinom') {
            var bna = getBr(s, j); j = bna.end; var bnb = getBr(s, j); j = bnb.end;
            res.push('<m:d><m:dPr><m:begChr m:val="("/><m:endChr m:val=")"/><m:sepChr m:val=""/></m:dPr><m:e>' + proc(bna.text) + '</m:e><m:e>' + proc(bnb.text) + '</m:e></m:d>');
          } else if (cmd === 'overline' || cmd === 'bar') {
            var rg2 = getBr(s, j); j = rg2.end;
            res.push('<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>' + proc(rg2.text) + '</m:e></m:bar>');
          } else if (cmd === 'underline') {
            var rg3 = getBr(s, j); j = rg3.end;
            res.push('<m:bar><m:barPr><m:pos m:val="bot"/></m:barPr><m:e>' + proc(rg3.text) + '</m:e></m:bar>');
          } else if (cmd === 'hat' || cmd === 'widehat') {
            var rgHat = getBr(s, j); j = rgHat.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u0302"/></m:accPr><m:e>' + proc(rgHat.text) + '</m:e></m:acc>');
          } else if (cmd === 'tilde' || cmd === 'widetilde') {
            var rgTil = getBr(s, j); j = rgTil.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u0303"/></m:accPr><m:e>' + proc(rgTil.text) + '</m:e></m:acc>');
          } else if (cmd === 'vec' || cmd === 'overrightarrow') {
            var rgVec = getBr(s, j); j = rgVec.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u20d7"/></m:accPr><m:e>' + proc(rgVec.text) + '</m:e></m:acc>');
          } else if (cmd === 'overleftarrow') {
            var rgLvec = getBr(s, j); j = rgLvec.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u20d6"/></m:accPr><m:e>' + proc(rgLvec.text) + '</m:e></m:acc>');
          } else if (cmd === 'dot') {
            var rgDot = getBr(s, j); j = rgDot.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u02d9"/></m:accPr><m:e>' + proc(rgDot.text) + '</m:e></m:acc>');
          } else if (cmd === 'ddot') {
            var rgDdot = getBr(s, j); j = rgDdot.end;
            res.push('<m:acc><m:accPr><m:chr m:val="\u00a8"/></m:accPr><m:e>' + proc(rgDdot.text) + '</m:e></m:acc>');
          } else if (cmd === 'text' || cmd === 'mathrm' || cmd === 'mathbf' || cmd === 'mathit' ||
            cmd === 'mathbb' || cmd === 'mathcal' || cmd === 'mathsf' || cmd === 'mathtt' ||
            cmd === 'operatorname' || cmd === 'textrm' || cmd === 'textbf' || cmd === 'textit') {
            var rg5 = getBr(s, j); j = rg5.end; res.push(mr(rg5.text));
          } else if (cmd === 'left' || cmd === 'right' || cmd === 'bigl' || cmd === 'bigr' ||
            cmd === 'Bigl' || cmd === 'Bigr' || cmd === 'big' || cmd === 'Big' ||
            cmd === 'bigg' || cmd === 'Bigg' || cmd === 'biggl' || cmd === 'biggr') {
            while (j < s.length && s[j] === ' ') j++;
            if (j < s.length && s[j] !== '\\' && s[j] !== '{') j++;
          } else if (cmd === 'begin') {
            var rgb = getBr(s, j); j = rgb.end;
            var env = rgb.text.trim();
            var endTag = '\\end{' + env + '}';
            var endPos = s.indexOf(endTag, j);
            if (endPos !== -1 && (env === 'pmatrix' || env === 'bmatrix' || env === 'vmatrix' || env === 'matrix' || env === 'cases')) {
              var inner = s.slice(j, endPos);
              var rows = inner.split('\\\\').map(function (row) {
                var cols = row.split('&').map(function (cell) { return '<m:e>' + proc(cell.trim()) + '</m:e>'; });
                return '<m:mr>' + cols.join('') + '</m:mr>';
              });
              var mXml = '<m:m>' + rows.join('') + '</m:m>';
              if (env === 'pmatrix') mXml = '<m:d><m:dPr><m:begChr m:val="("/><m:endChr m:val=")"/></m:dPr><m:e>' + mXml + '</m:e></m:d>';
              else if (env === 'bmatrix') mXml = '<m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr><m:e>' + mXml + '</m:e></m:d>';
              else if (env === 'vmatrix') mXml = '<m:d><m:dPr><m:begChr m:val="|"/><m:endChr m:val="|"/></m:dPr><m:e>' + mXml + '</m:e></m:d>';
              else if (env === 'cases') mXml = '<m:d><m:dPr><m:begChr m:val="{"/><m:endChr m:val=""/></m:dPr><m:e>' + mXml + '</m:e></m:d>';
              res.push(mXml);
              j = endPos + endTag.length;
            }
          } else if (cmd === 'end') {
            var rge = getBr(s, j); j = rge.end;
          } else if (cmd === 'not' || cmd === 'color') {
            /* skip */
          } else if (GSYM[cmd] !== undefined) {
            res.push(mr(GSYM[cmd]));
          }
          i = j;
        } else if (ch === '^') {
          i++; var exv = getBr(s, i); i = exv.end;
          var base = res.length ? res.pop() : '';
          while (i < s.length && s[i] === ' ') i++;
          if (i < s.length && s[i] === '_') {
            i++; var sub2v = getBr(s, i); i = sub2v.end;
            res.push('<m:sSubSup><m:sSubSupPr/><m:e>' + base + '</m:e><m:sub>' + proc(sub2v.text) + '</m:sub><m:sup>' + proc(exv.text) + '</m:sup></m:sSubSup>');
          } else {
            res.push('<m:sSup><m:sSupPr/><m:e>' + base + '</m:e><m:sup>' + proc(exv.text) + '</m:sup></m:sSup>');
          }
        } else if (ch === '_') {
          i++; var subv = getBr(s, i); i = subv.end;
          var base2 = res.length ? res.pop() : '';
          while (i < s.length && s[i] === ' ') i++;
          if (i < s.length && s[i] === '^') {
            i++; var sup3v = getBr(s, i); i = sup3v.end;
            res.push('<m:sSubSup><m:sSubSupPr/><m:e>' + base2 + '</m:e><m:sub>' + proc(subv.text) + '</m:sub><m:sup>' + proc(sup3v.text) + '</m:sup></m:sSubSup>');
          } else {
            res.push('<m:sSub><m:sSubPr/><m:e>' + base2 + '</m:e><m:sub>' + proc(subv.text) + '</m:sub></m:sSub>');
          }
        } else if (ch === '{') {
          var grp = getBr(s, i); i = grp.end; res.push(proc(grp.text));
        } else if (ch === '}') {
          i++;
        } else if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t') {
          i++;
        } else {
          var txt = '';
          while (i < s.length && s[i] !== '\\' && s[i] !== '^' && s[i] !== '_' && s[i] !== '{' && s[i] !== '}') { txt += s[i]; i++; }
          if (txt.trim()) res.push(mr(txt));
        }
      }
      return res.join('');
    }
    var tex = (rawTex || '').trim()
      .replace(/^\\\(/, '').replace(/\\\)$/, '')
      .replace(/^\\\[/, '').replace(/\\\]$/, '').trim();
    return '<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">' + proc(tex) + '</m:oMath>';
  }

  /* Split raw string (may contain \(...\) or \[...\]) into mixed w:r + m:oMath XML */
  function mixedRunsXml(raw, rpr) {
    if (!raw) return '';
    rpr = rpr || '';
    var out = '', parts = String(raw).split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/);
    parts.forEach(function (p) {
      if (!p) return;
      if (/^\\\(/.test(p) || /^\\\[/.test(p)) {
        out += latexToOmml(p);
      } else {
        /* Strip HTML from bilingual text (e.g. Tahsili/Qudrat <br><em>...</em> patterns)
           before XML-encoding, otherwise tag names appear literally in Word */
        var clean = p.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '');
        var ls = clean.split('\n');
        ls.forEach(function (l, li) {
          if (li > 0) out += '<w:r><w:br/></w:r>';
          var lt = l.trim();
          if (lt) out += '<w:r>' + rpr + '<w:t xml:space="preserve">' + xml(l) + '</w:t></w:r>';
        });
      }
    });
    return out;
  }

  /* Para with native OMML math. raw may contain LaTeX delimiters \(...\) \[...\] */
  function paraMath(raw, opt) {
    opt = opt || {};
    var _ar = _ttAr();
    var rpr = '<w:rPr>' + (opt.bold ? '<w:b/>' : '') + (opt.italic ? '<w:i/>' : '')
      + (opt.color ? '<w:color w:val="' + opt.color + '"/>' : '')
      + (opt.size ? '<w:sz w:val="' + opt.size + '"/><w:szCs w:val="' + opt.size + '"/>' : '')
      + (_ar ? '<w:rtl/>' : '')
      + '</w:rPr>';
    var spa = opt.spaceAfter != null ? '<w:spacing w:after="' + opt.spaceAfter + '"/>' : '';
    var spb = opt.spaceBefore != null ? '<w:spacing w:before="' + opt.spaceBefore + '"/>' : '';
    var bidi = _ar ? '<w:bidi/><w:jc w:val="right"/>' : '';
    return '<w:p><w:pPr>' + bidi + spa + spb + '</w:pPr>' + mixedRunsXml(String(raw || ''), rpr) + '</w:p>';
  }

  /* Get raw pre-typeset text from a DOM element (data-raw preferred over innerHTML) */
  function rawEl(el) {
    if (!el) return '';
    var r = el.getAttribute && el.getAttribute('data-raw');
    if (r != null) return r;
    return htmlToText(el.innerHTML);
  }

  /* \u2500\u2500 SVG/Canvas \u2192 base64 PNG for embedding in DOCX \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
  /* Returns a Promise that resolves to {imageData:base64str, ext:'png'} or null */
  function svgOrCanvasToBase64(el) {
    return new Promise(function (resolve) {
      try {
        if (!el) { resolve(null); return; }
        /* Canvas element */
        if (el.tagName === 'CANVAS') {
          try { resolve({ imageData: el.toDataURL('image/png').split(',')[1], ext: 'png' }); } catch (e) { resolve(null); }
          return;
        }
        /* SVG element */
        var svgEl = el.tagName === 'svg' || el.tagName === 'SVG' ? el : el.querySelector('svg');
        if (!svgEl) { resolve(null); return; }
        /* Serialize SVG with namespace and crisp light-mode print colors */
        var svgClone = svgEl.cloneNode(true);
        if (!svgClone.getAttribute('xmlns')) svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svgClone.setAttribute('direction', 'ltr');
        /* Ensure width/height */
        var vb = svgClone.getAttribute('viewBox');
        if (vb && (!svgClone.getAttribute('width') || !svgClone.getAttribute('height'))) {
          var pts = vb.split(/[\s,]+/);
          if (pts.length >= 4) { svgClone.setAttribute('width', pts[2]); svgClone.setAttribute('height', pts[3]); }
        }
        var w = parseInt(svgClone.getAttribute('width') || '400', 10) || 400;
        var h = parseInt(svgClone.getAttribute('height') || '300', 10) || 300;
        var svgStr = new XMLSerializer().serializeToString(svgClone)
          .replace(/var\(--fig-[a-z0-9-]+\s*,\s*([^)]+)\)/gi, '$1');
        var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          try {
            var canvas = document.createElement('canvas');
            canvas.width = w * 2; canvas.height = h * 2; /* 2\u00d7 for retina */
            var ctx = canvas.getContext('2d');
            ctx.scale(2, 2);
            ctx.drawImage(img, 0, 0, w, h);
            URL.revokeObjectURL(url);
            resolve({ imageData: canvas.toDataURL('image/png').split(',')[1], ext: 'png' });
          } catch (e) { URL.revokeObjectURL(url); resolve(null); }
        };
        img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } catch (e) { resolve(null); }
    });
  }

  /* Capture all diagram/figure images from a container element.
     Returns Promise<Array<{id:string, imageData:string, ext:string, widthEmu:number, heightEmu:number}>> */
  function captureContainerImages(container) {
    if (!container) return Promise.resolve([]);
    var results = [];
    var figEls = Array.from(container.querySelectorAll('.cq-figure,figure,.fig-wrap,.geogebra-container,.ggb-container,canvas,svg:not(mjx-container svg):not([style*="display:none"])'));
    /* Also check inline SVGs that are substantial (>50px) */
    Array.from(container.querySelectorAll('svg')).forEach(function (s) {
      if (s.closest('mjx-container') || s.closest('[style*="display:none"]') || s.getAttribute('aria-hidden') === 'true') return;
      var w = s.getBoundingClientRect().width;
      if (w > 50 && figEls.indexOf(s) === -1) figEls.push(s);
    });
    if (!figEls.length) return Promise.resolve([]);
    var promises = figEls.map(function (el, idx) {
      return svgOrCanvasToBase64(el).then(function (res) {
        if (!res) return null;
        /* Estimate dimensions: 1px \u2248 9144 EMU */
        var bbox = el.getBoundingClientRect();
        var wEmu = Math.round((bbox.width || 200) * 9144);
        var hEmu = Math.round((bbox.height || 150) * 9144);
        /* Cap figures cleanly at 3.6" wide x 2.6" high (914400 EMU/in) */
        var maxW=3291840, maxH=2377440;
        if(wEmu>maxW||hEmu>maxH){var scale=Math.min(maxW/wEmu,maxH/hEmu);wEmu=Math.round(wEmu*scale);hEmu=Math.round(hEmu*scale);}
        return {id:'img'+(idx+1), imageData:res.imageData, ext:res.ext, widthEmu:wEmu, heightEmu:hEmu};
      });
    });
    return Promise.all(promises).then(function (arr) { return arr.filter(Boolean); });
  }

  /* Build OOXML <w:p> with an inline image. Requires the image already in zip under word/media/imgN.png */
  function imgParaXml(rId, widthEmu, heightEmu) {
    return '<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr>'
      + '<w:r><w:rPr/><w:drawing>'
      + '<wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0">'
      + '<wp:extent cx="' + widthEmu + '" cy="' + heightEmu + '"/>'
      + '<wp:docPr id="1" name="Figure"/>'
      + '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
      + '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
      + '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
      + '<pic:nvPicPr><pic:cNvPr id="1" name="Figure"/><pic:cNvPicPr/></pic:nvPicPr>'
      + '<pic:blipFill><a:blip r:embed="' + rId + '" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>'
      + '<a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
      + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + widthEmu + '" cy="' + heightEmu + '"/></a:xfrm>'
      + '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
      + '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }

  /* \u2500\u2500 Logo + MathJax helpers \u2500\u2500 */
  function _logoSrc() {
    var el = document.getElementById('site-logo-img');
    return el ? el.src : '';
  }

  /* \u2500\u2500 Shared branded letterhead for real Word headers/footers \u2500\u2500
     Fetches the live logo as base64 (for embedding, not just linking), and
     builds a repeating w:hdr/w:ftr pair \u2014 logo, "ClipSAT" + author, title/
     chapter/track, and native Word PAGE/NUMPAGES fields that stay live if the
     document grows \u2014 rather than one static paragraph at the top of page 1. */
  function _bufToBase64(buf) {
    var bytes = new Uint8Array(buf), len = bytes.byteLength, binary = '', CHUNK = 0x8000, i;
    for (i = 0; i < len; i += CHUNK) { binary += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + CHUNK, len))); }
    return btoa(binary);
  }
  function _fetchLogoBase64() {
    var src = _logoSrc();
    if (!src) return Promise.resolve(null);
    return fetch(src).then(function (r) { return r.ok ? r.arrayBuffer() : null; })
      .then(function (buf) { return buf ? _bufToBase64(buf) : null; })
      .catch(function () { return null; });
  }
  function _buildLetterhead(zip, opts, logoB64) {
    opts = opts || {};
    var _ar = _ttAr();
    var wNS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    var rNS = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    var wpNS = 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    var aNS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
    var picNS = 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';

    var logoCell = '<w:p/>', headerImgRel = '';
    if (logoB64) {
      zip.folder('word').folder('media').file('logo.png', logoB64, { base64: true });
      headerImgRel = '<Relationship Id="rHdrImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/>';
      /* clipsat-mark.png is 212x240 (0.883 aspect ratio) \u2014 preserve aspect ratio rather than forcing a square */
      logoCell = imgParaXml('rHdrImg1', 292411, 330000);
    }

    var brandPara = para('ClipSAT', { bold: true, size: 26, color: '1A1A2E', spaceAfter: 0 });
    var authorPara = para('Mr. Mohamed Abdallah', { size: 14, color: '966016', spaceAfter: 0 });
    var titlePara = opts.title ? para(opts.title, { bold: true, size: 18, color: '1A1A2E', spaceAfter: 0 }) : '';
    var metaBits = [opts.chapter, opts.track].filter(Boolean).join('  \u00b7  ');
    var metaPara = metaBits ? para(metaBits, { size: 14, color: '566173', spaceAfter: 0 }) : '';

    var headerXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:hdr ' + wNS + ' ' + rNS + ' ' + wpNS + ' ' + aNS + ' ' + picNS + '>'
      + '<w:tbl><w:tblPr>' + (_ar ? '<w:bidiVisual/>' : '') + '<w:tblW w:w="0" w:type="auto"/><w:tblBorders>'
      + '<w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>'
      + '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>'
      + '<w:tblGrid><w:gridCol w:w="700"/><w:gridCol w:w="9560"/></w:tblGrid>'
      + '<w:tr>'
      + '<w:tc><w:tcPr><w:tcW w:w="700" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>' + logoCell + '</w:tc>'
      + '<w:tc><w:tcPr><w:tcW w:w="9560" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'
      + brandPara + authorPara + titlePara + metaPara
      + '</w:tc>'
      + '</w:tr></w:tbl>'
      + '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="1A1A2E"/></w:pBdr><w:spacing w:after="0"/></w:pPr></w:p>'
      + '</w:hdr>';

    var pageFieldRpr = '<w:rPr><w:sz w:val="16"/><w:color w:val="566173"/>' + (_ar ? '<w:rtl/>' : '') + '</w:rPr>';
    var footerPPr = '<w:pPr>' + (_ar ? '<w:bidi/>' : '') + '<w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="1A1A2E"/></w:pBdr>'
      + '<w:tabs><w:tab w:val="' + (_ar ? 'left' : 'right') + '" w:pos="9928"/></w:tabs><w:spacing w:before="60" w:after="0"/></w:pPr>';
    var footerXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:ftr ' + wNS + '>'
      + '<w:p>' + footerPPr
      + '<w:r>' + pageFieldRpr + '<w:t xml:space="preserve">ClipSAT \u00b7 Mr. Mohamed Abdallah</w:t></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:tab/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:t xml:space="preserve">' + _tt('pageWord') + '</w:t></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="begin"/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="separate"/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:t>1</w:t></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="end"/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:t xml:space="preserve">' + _tt('ofWord') + '</w:t></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="begin"/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="separate"/></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:t>1</w:t></w:r>'
      + '<w:r>' + pageFieldRpr + '<w:fldChar w:fldCharType="end"/></w:r>'
      + '</w:p></w:ftr>';

    zip.folder('word').file('header1.xml', headerXml);
    zip.folder('word').file('footer1.xml', footerXml);
    if (headerImgRel) {
      var hRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + headerImgRel + '</Relationships>';
      zip.folder('word').folder('_rels').file('header1.xml.rels', hRels);
    }

    return {
      docRelsXml: '<Relationship Id="rHdr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
        + '<Relationship Id="rFtr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>',
      contentTypesXml: '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
        + '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>',
      sectPrRefs: '<w:headerReference w:type="default" r:id="rHdr1"/><w:footerReference w:type="default" r:id="rFtr1"/>'
    };
  }
  function _mjxDefs() {
    var el = document.querySelector('svg[style*="display:none"],svg[style*="display: none"]');
    if (!el) { var d = document.querySelector('defs [id^="MJX-"]'); if (d) el = d.closest('svg'); }
    if (!el) { var all = document.querySelectorAll('body > svg'); for (var i = 0; i < all.length; i++) { if (all[i].querySelector('defs')) { el = all[i]; break; } } }
    if (!el) return '';
    return el.outerHTML.replace(/(<svg[^>]*?)\s+style\s*=\s*["'][^"']*?["']/i,
      '$1 style="position:absolute;width:0;height:0;overflow:hidden;"');
  }
  function _mjxCacheEl() {
    var el = document.querySelector('svg[style*="display:none"],svg[style*="display: none"]');
    if (!el) { var d = document.querySelector('defs [id^="MJX-"]'); if (d) el = d.closest('svg'); }
    if (!el) { var all = document.querySelectorAll('body > svg'); for (var i = 0; i < all.length; i++) { if (all[i].querySelector('defs')) { el = all[i]; break; } } }
    return el || null;
  }
  function _inlineMjxPaths(html) {
    /* SVG-mode helper — kept for backward compat but CHTML site uses _derender() */
    var cache = _mjxCacheEl(); if (!cache || !html) return html;
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    tmp.querySelectorAll('use').forEach(function (u) {
      var ref = u.getAttribute('href') || u.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (!ref || ref.charAt(0) !== '#') return;
      var target = cache.querySelector('[id="' + ref.slice(1) + '"]');
      if (!target) return;
      var clone = target.cloneNode(true); clone.removeAttribute('id');
      ['x', 'y', 'width', 'height', 'transform', 'fill', 'stroke'].forEach(function (a) { var v = u.getAttribute(a); if (v) clone.setAttribute(a, v); });
      u.parentNode.replaceChild(clone, u);
    });
    return tmp.innerHTML;
  }
  /* Return original pre-typeset HTML for a chapter element so MathJax can
     re-render cleanly in the print popup (SVG mode — fully self-contained).

     WHY THIS IS NEEDED:
     The main page uses MathJax CHTML output (tex-mml-chtml.js).  CHTML math
     renders as <mjx-container> custom elements that rely on CSS rules MathJax
     injects into the main page <head>.  Those rules don't exist in a blob-URL
     popup, so copied innerHTML shows blank math.

     HOW IT WORKS:
     MathJax startup.pageReady saves el.innerHTML as data-raw on EVERY .chapter
     element BEFORE calling defaultPageReady(), so data-raw always holds the
     original \(…\) / \[…\] LaTeX — including bare display-math text nodes that
     sit directly inside .chapter (not inside any sub-element).

     _derender() simply returns that saved string.  The popup loads tex-svg.js
     and re-renders from LaTeX to self-contained SVG — no font dependency.       */
  function _derender(el, opts) {
    opts = opts || {};
    var clone = el.cloneNode(true);
    var stripSel = [
      '.cs-live-slopefield', '.cs-voice-btn', '.cs-chapter-pager',
      '.no-print', '.ix-section', '.ix-box', '.ix-opts', '.ix-fb', '.ix-again',
      '.we-actions', '.problem-actions', '.ps-item-actions',
      '.sol-btn', '.sol-toggle', '.copy-eq-btn', '.btn-intuition-ar',
      '.btn-twin-prob', '.btn-ex-graph', '.cs-flag-btn',
      '.explorer', '.ch-quiz-wrap', '.cq-bar', '.dg-wrap',
      '.sticky-wrap', '.see-also', '.chapter-objectives',
      '.cs-teacher-print-bar', '.cs-practice-pager', '.ai-disclosure',
      '.cs-gform-toolbar', '.btn', '.quiz-controls', '.tg-controls', '.tg-divider'
    ];
    if (opts.includeHints !== true) stripSel.push('.problem-hints');
    if (opts.includeCallouts === false) stripSel.push('.callout:not(.ex):not(.warn)');
    if (opts.includeExamples === false) stripSel.push('.we-card', '.example', '.callout.ex');
    if (opts.includeProblems === false) stripSel.push('.problem', '.cs-chapter-frq', '.callout.warn');
    clone.querySelectorAll(stripSel.join(',')).forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    if (opts.dualLang) {
      clone.querySelectorAll('[data-bilingual] > [hidden], .i18n-en[hidden], .i18n-ar[hidden]').forEach(function (n) {
        n.removeAttribute('hidden');
      });
    } else {
      clone.querySelectorAll('[hidden], .i18n-ar[hidden], .i18n-en[hidden]').forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });
      var b = (typeof document !== 'undefined' && document.body) ? document.body.classList : null;
      if (opts.lang === 'ar' || (b && b.contains('cs-lang-ar'))) {
        clone.querySelectorAll('.q-lang-en').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      } else if (opts.lang === 'en' || (b && b.contains('cs-lang-en'))) {
        clone.querySelectorAll('.q-lang-ar').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      }
    }
    var detSel = 'details.we-solution-reveal, details.cs-chapter-frq-solution, details.cs-chapter-frq-rubric, .callout.warn details';
    clone.querySelectorAll(detSel).forEach(function (d) {
      if (opts.includeSolutions === false) {
        if (opts.guidedNotes && d.classList.contains('we-solution-reveal')) {
          var box = document.createElement('div');
          box.className = 'cs-guided-workbox';
          box.innerHTML = '<div class="cs-guided-label">' + (opts.dir === 'rtl' ? 'مساحة الحل والشرح أثناء الحصة' : 'Guided Practice & Work Space') + '</div><div class="cs-guided-line"></div><div class="cs-guided-line"></div><div class="cs-guided-line"></div>';
          d.parentNode.replaceChild(box, d);
        } else if (d.parentNode) {
          d.parentNode.removeChild(d);
        }
      } else {
        d.setAttribute('open', '');
      }
    });
    if (opts.includeSolutions === false) {
      clone.querySelectorAll('.solution').forEach(function (s) {
        if (opts.guidedNotes) {
          var box = document.createElement('div');
          box.className = 'cs-guided-workbox';
          box.innerHTML = '<div class="cs-guided-line"></div><div class="cs-guided-line"></div><div class="cs-guided-line"></div>';
          s.parentNode.replaceChild(box, s);
        } else if (s.parentNode) {
          s.parentNode.removeChild(s);
        }
      });
    }
    /* Preserve pre-rendered SSR KaTeX & hydrated SVGs; only unwrap raw non-KaTeX nodes if needed */
    clone.querySelectorAll('[data-raw]').forEach(function (x) {
      if (x.querySelector && (x.querySelector('.katex') || x.querySelector('svg') || x.querySelector('.lesson-figure-svg'))) return;
      x.innerHTML = x.getAttribute('data-raw');
    });
    clone.querySelectorAll('mjx-container').forEach(function (mjx) {
      if (mjx.parentNode) mjx.parentNode.removeChild(mjx);
    });
    clone.querySelectorAll('figure[data-cs-interactive-slopefield="1"] .lesson-figure-svg > div, figure[data-cs-interactive-slopefield="1"] svg').forEach(function (s) {
      s.style.display = 'block';
    });
    return clone.innerHTML;
  }
/* text of an element WITHOUT hidden/inactive-language nodes (bilingual spans, .q-lang-*) */
  function _csTxt(el){
    if(!el) return '';
    var c=el.cloneNode(true);
    var b=document.body.classList;
    var sel='[hidden],.i18n-ar[hidden],.i18n-en[hidden]'+(b.contains('cs-lang-ar')?',.q-lang-en':'')+(b.contains('cs-lang-en')?',.q-lang-ar':'');
    c.querySelectorAll(sel).forEach(function(n){ if(n.parentNode) n.parentNode.removeChild(n); });
    return c.textContent;
  }
  
  function _esc(t) { return t ? String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : ''; }
  function _today() { return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

  /* \u2500\u2500 Shared popup CSS (for print popups) \u2500\u2500 */
  function _popupCSS() {
    return ':root{--fig-bg:#ffffff;--fig-border:#cbd5e1;--fig-ink:#0E1726;--fig-muted:#475569;--fig-grid:#cbd5e1;--fig-indigo:#1E3A6E;--fig-indigo-2:#2B5BA8;--fig-indigo-soft:rgba(30,58,110,.09);--fig-indigo-fill2:rgba(30,62,112,.14);--fig-amber:#B8801F;--fig-amber-text:#784F08;--fig-amber-soft:rgba(184,128,31,.12);--fig-teal:#0e7490;--fig-purple:#7C3AED;--fig-rose:#D94656}'
      + '@page{margin:18mm 16mm 20mm 16mm;@bottom-right{content:"Page " counter(page) " of " counter(pages);font-family:Calibri,Arial,sans-serif;font-size:7.5pt;color:#888}}'
      + '*{box-sizing:border-box}'
      + 'body{margin:0;padding:0;font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.6;color:#111;background:#fff}'
      + '.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}'
      + '.katex{display:inline!important;direction:ltr!important;unicode-bidi:isolate!important;color:#000!important}'
      + '.katex-display{display:block!important;direction:ltr!important;unicode-bidi:isolate!important;max-width:100%!important;overflow:visible!important;break-inside:avoid;page-break-inside:avoid}'
      + '.no-print,.ix-section,.ix-box,.ix-opts,.ix-fb,.ix-again,.we-actions,.problem-actions,.ps-item-actions,.problem-hints,.sol-btn,.copy-eq-btn,.btn-intuition-ar,.btn-twin-prob,.btn-ex-graph,.cs-flag-btn,.cs-teacher-print-bar,.cs-practice-pager,.ai-disclosure,.cs-gform-toolbar{display:none!important}'
      + 'details.we-solution-reveal>summary,details.cs-chapter-frq-solution>summary,details.cs-chapter-frq-rubric>summary{list-style:none!important;font-weight:700;color:#1E3A6E;padding:4pt 0 2pt}'
      + 'details.we-solution-reveal>summary::-webkit-details-marker,details.cs-chapter-frq-solution>summary::-webkit-details-marker,details.cs-chapter-frq-rubric>summary::-webkit-details-marker,details.we-solution-reveal>summary>span:first-child{display:none!important}'
      + '.cs-guided-workbox{border:1pt dashed #94a3b8;border-radius:4pt;padding:6pt 10pt;margin-top:6pt;background:#fcfdff}'
      + '.cs-guided-label{font-size:7.5pt;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin-bottom:4pt}'
      + '.cs-guided-line{border-bottom:1pt solid #cbd5e1;height:22pt}'
      /* Header: single row, fixed height, fits exactly within the page printable width */
      + '.cs-hdr{display:flex;align-items:center;justify-content:space-between;gap:8pt;border-bottom:2.5pt solid #1a1a2e;padding:6pt 18pt 6pt;margin:0 0 14pt;page-break-inside:avoid;break-inside:avoid;width:100%;box-sizing:border-box;overflow:hidden}'
      + '.cs-brand{display:flex;align-items:center;gap:7pt;flex-shrink:0;min-width:0}'
      + '.cs-logo{height:32pt;width:auto;border-radius:4pt;object-fit:contain;max-width:80pt;flex-shrink:0}'
      + '.cs-logo-placeholder{width:32pt;height:32pt;border-radius:6pt;background:#1a1a2e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:15pt;font-weight:700;font-family:Georgia,serif;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      + '.cs-brand-text{min-width:0}'
      + '.cs-brand-text .cs-name{font-size:11pt;font-weight:700;color:#1a1a2e;white-space:nowrap}'
      + '.cs-brand-text .cs-author{font-size:7pt;letter-spacing:.10em;text-transform:uppercase;color:#566173;white-space:nowrap}'
      + '.cs-title-block{flex:1;text-align:center;min-width:0;padding:0 6pt;overflow:hidden}'
      + '.cs-doc-label{font-size:7pt;letter-spacing:.16em;text-transform:uppercase;color:#B8801F;font-weight:700}'
      + '.cs-subject{font-size:12pt;font-weight:700;color:#1a1a2e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.cs-chapter{font-size:9pt;color:#566173;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.cs-track{font-size:7.5pt;color:#8892a4;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}'
      + '.cs-meta{font-size:8pt;text-align:right;line-height:1.7;color:#566173;flex-shrink:0;white-space:nowrap}'
      + '.cs-meta strong{color:#1a1a2e}'
      + '.cs-body{margin:0 16pt 18pt}'
      + '.cs-footer{margin:18pt 16pt 0;border-top:1pt solid #1a1a2e;padding:4pt 0;display:flex;justify-content:space-between;font-size:7.5pt;color:#64748b;background:#fff}'
      /* MathJax SVG rendering — force-show all math SVG elements */
      +'mjx-container{display:inline!important;visibility:visible!important}'
      +'mjx-container[display="true"]{display:block!important;visibility:visible!important;margin:6pt 0!important}'
      +'mjx-container svg{display:inline-block!important;visibility:visible!important;vertical-align:middle}'
      +'mjx-container *{visibility:visible!important}'
      +'.MathJax{display:inline!important;visibility:visible!important}'
      +'.solution{display:block!important;background:#f8faff;border:1pt solid #d0d9f0;border-radius:4pt;padding:6pt 8pt;margin-top:6pt}'
      +'.sol-toggle,.btn,.quiz-controls,.tg-controls,.tg-divider,.ch-quiz-wrap,.cq-bar,.dg-wrap,.explorer,.sticky-wrap,.see-also,.chapter-objectives{display:none!important}'
      +'.callout{border:1pt solid #dde2ec;border-radius:4pt;padding:8pt 10pt;margin:8pt 0;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      +'.callout.def{border-color:#3b82f6;background:#eff6ff}'
      +'.callout.thm{border-color:#8b5cf6;background:#f5f3ff}'
      +'.callout.note{border-color:#d97706;background:#fffbeb}'
      +'.example{border:1pt solid #dde2ec;border-left:3pt solid #1a1a2e;border-radius:4pt;padding:8pt 10pt;margin:8pt 0;break-inside:avoid}'
      +'.problem{border:1pt solid #ccc;border-radius:4pt;padding:8pt;margin-bottom:8pt;break-inside:avoid}'
      +'.fcard{border:1pt solid #dde2ec;border-radius:4pt;padding:8pt 10pt;margin:6pt 0;break-inside:avoid}'
      +'.chead{border-bottom:1.5pt solid #1a1a2e;padding-bottom:6pt;margin-bottom:12pt}'
      +'.chead h1,.chead h2{font-size:13pt;font-weight:700;color:#1a1a2e;margin:0}'
      +'h1,h2,h3,h4{page-break-after:avoid;break-after:avoid}'
      +'table{border-collapse:collapse;width:100%;margin:8pt 0;break-inside:avoid;page-break-inside:avoid}'
      +'td,th{border:1pt solid #dde2ec;padding:5pt 7pt;vertical-align:top}'
      +'th{background:#e8edf8;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      +'.lesson-figure,.mfig{margin:8pt auto;text-align:center;max-width:100%;break-inside:avoid;page-break-inside:avoid}'
      +'img{max-width:100%;height:auto}'
      +'svg{max-width:100%;height:auto;direction:ltr!important;unicode-bidi:isolate;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      +'svg.mfig-svg,.mfig > svg,.lesson-figure > svg,.lesson-figure-svg > svg,.cq-figure > svg,.fep-figure > svg,.pq-fig > svg{width:auto!important;max-width:260pt!important;max-height:190pt!important;height:auto!important;display:block!important;margin:6pt auto!important;direction:ltr!important;unicode-bidi:isolate;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
      +'mjx-container svg{display:inline-block!important;width:auto!important;max-width:none!important;max-height:none!important;margin:0!important}'
      /* Qudrat/Tahsili + Arabic mode only — see _ttAr(). Math & SVG coordinates stay LTR. */
      + 'body[dir="rtl"]{direction:rtl;text-align:right}'
      + 'body[dir="rtl"] .cs-hdr{direction:rtl}'
      + 'body[dir="rtl"] .cs-meta{text-align:left}'
      + 'body[dir="rtl"] .cs-footer{direction:rtl}'
      + 'body[dir="rtl"] th{text-align:right}'
      + 'body[dir="rtl"] mjx-container,body[dir="rtl"] .MathJax,body[dir="rtl"] .katex,body[dir="rtl"] svg{direction:ltr!important;unicode-bidi:isolate}';
  }

  /* \u2500\u2500 Build branded header block (HTML string) \u2500\u2500 */
  function _brandHeader(opts) {
    var logo = _logoSrc();
    var logoTag = logo
      ? '<img class="cs-logo" src="' + logo + '" alt="ClipSAT">'
      : '<div class="cs-logo-placeholder">C</div>';
    return '<div class="cs-hdr">'
      + '<div class="cs-brand">' + logoTag
      + '<div class="cs-brand-text"><div class="cs-name">ClipSAT</div><div class="cs-author">Mr. Mohamed Abdallah</div></div></div>'
      + '<div class="cs-title-block">'
      + (opts.docLabel ? '<div class="cs-doc-label">' + _esc(opts.docLabel) + '</div>' : '')
      + '<div class="cs-subject">' + _esc(opts.title || 'ClipSAT Math') + '</div>'
      + (opts.chapter ? '<div class="cs-chapter">' + _esc(opts.chapter) + '</div>' : '')
      + (opts.track ? '<div class="cs-track">' + _esc(opts.track) + '</div>' : '')
      + '</div>'
      + '<div class="cs-meta"><div>' + _tt('dateLabel') + ' <strong>' + _today() + '</strong></div>'
      + (opts.teacherMode ? '<div>' + _tt('teacherCopy') + '</div>' : '')
      + '</div>'
      + '</div>';
  }

  /* \u2500\u2500 Open a Blob URL popup (auto-print after load) \u2500\u2500 */
  function _openBlob(html) {
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var w = window.open(url, '_blank', 'width=960,height=800');
    if (!w) { alert(_tt('popupBlocked')); URL.revokeObjectURL(url); return; }
    setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
  }

  /* ── Print a content element in a branded popup ── */
  function _doPrintChapter(el, opts) {
    var _dir = opts.dir || _ttDir();
    var _opts = Object.assign({}, opts, { dir: _dir });
    var contentHtml = _derender(el, _opts);
    var _origin = (window.location && window.location.origin) || '';
    var html = '<!DOCTYPE html><html lang="' + (_dir === 'rtl' ? 'ar' : 'en') + '" dir="' + _dir + '"><head>'
      + '<meta charset="utf-8"><title>' + _esc(_opts.title || 'ClipSAT') + '</title>'
      + '<link rel="stylesheet" href="' + _origin + '/vendor/katex/katex.min.css">'
      + '<style>' + _popupCSS() + '</style>'
      + '<script defer src="' + _origin + '/vendor/katex/katex.min.js"><\/script>'
      + '<script defer src="' + _origin + '/vendor/katex/contrib/auto-render.min.js"><\/script>'
      + '</head><body dir="' + _dir + '">'
      + _brandHeader(_opts)
      + '<div class="cs-body">' + contentHtml + '</div>'
      + '<div class="cs-footer"><span>ClipSAT &middot; Mr. Mohamed Abdallah</span>'
      + '<span>' + _esc(_opts.title || '') + (_opts.chapter ? ' \u2014 ' + _esc(_opts.chapter) : '') + '</span>'
      + '<span>' + _today() + '</span></div>'
      + '<script>(function(){var fired=false;function go(){if(fired)return;fired=true;try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false}],ignoredClasses:[\'katex\',\'katex-display\',\'katex-html\',\'katex-mathml\',\'sr-only\'],output:\'html\',throwOnError:false});}catch(e){}var ready=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();ready.then(function(){setTimeout(function(){try{window.print();}catch(_){}},120);});}window.addEventListener("load",function(){setTimeout(go,200);});})();<\/script>'
      + '</body></html>';
    if (window.ClipSATNative && typeof window.ClipSATNative.printHtmlDocument === 'function') {
      if (document.documentElement && document.documentElement.classList.contains('device-tv')) return;
      window.ClipSATNative.printHtmlDocument(_opts.title || 'ClipSAT', html.replace(/<script>\(function\(\)\{[\s\S]*?<\/script>/g, ''));
      return;
    }
    _openBlob(html);
  }
  function printChapter(opts) {
    /*  opts: { element, title, chapter, track, docLabel, teacherMode } */
    var el = typeof opts.element === 'string' ? document.querySelector(opts.element) : opts.element;
    if (!el) { alert(_tt('noContentToPrint')); return; }
    if (el.querySelector && el.querySelector('[data-lazy-fig]') && window.CSHydrateAllFigures) {
      window.CSHydrateAllFigures(el).then(function () { _doPrintChapter(el, opts); });
      return;
    }
    _doPrintChapter(el, opts);
  }

  /* ── Print the currently active chapter (routes through Live Print Preview Studio on Web when available) ── */
  function printActiveChapter(opts) {
    opts = opts || {};
    var view = document.querySelector('.view.active');
    if (!view) { alert(_tt('navigateFirst')); return; }
    var subjEl = view.querySelector('.subject-head h1');
    var title = subjEl ? _csTxt(subjEl).trim() : 'ClipSAT Math';
    var eyebrow = view.querySelector('.subject-head .eyebrow');
    var track = eyebrow ? _csTxt(eyebrow).trim() : '';
    var chapter = view.querySelector('.chapter.ch-active:not(.testgen)') || view.querySelector('.chapter:not(.testgen,.testgen *)');
    var chTitle = '';
    if (chapter) { var chH = chapter.querySelector('.chead h1, .chead h2'); if (chH) chTitle = _csTxt(chH).replace(/^[^a-zA-Z\u0600-\u06FF]+/, '').trim(); }
    var targetEl = chapter || view.querySelector('.content');
    var cfg = {
      element: targetEl,
      title: title,
      chapter: chTitle,
      track: track,
      docLabel: opts.teacherMode ? _tt('teacherCopy') : _tt('studyNotes'),
      teacherMode: opts.teacherMode || false,
      includeSolutions: opts.includeSolutions,
      includeHints: opts.includeHints,
      includeCallouts: opts.includeCallouts,
      includeExamples: opts.includeExamples,
      includeProblems: opts.includeProblems,
      guidedNotes: opts.guidedNotes,
      dualLang: opts.dualLang,
      lang: opts.lang,
      dir: opts.dir
    };
    if (!opts.directPopup && !window.STANDALONE_ANDROID && typeof window._ensureTeacherMode === 'function') {
      window._ensureTeacherMode().then(function () {
        if (window.CSPrintStudio && typeof window.CSPrintStudio.openChapterHandout === 'function') {
          window.CSPrintStudio.openChapterHandout(targetEl, cfg);
        } else {
          printChapter(cfg);
        }
      }).catch(function () { printChapter(cfg); });
      return;
    }
    printChapter(cfg);
  }

  /* ── Download chapter as proper .docx ── */
  function downloadChapterDocx(btn) {
    var view = btn ? btn.closest('main[id^="view-"]') : document.querySelector('.view.active');
    if (!view) { alert(_tt('couldNotFindLesson')); return; }
    var h1 = view.querySelector('.subject-head h1');
    var title = h1 ? _csTxt(h1).trim() : 'ClipSAT Math';
    var eyebrow = view.querySelector('.subject-head .eyebrow');
    var track = eyebrow ? _csTxt(eyebrow).trim() : '';
    var chapter = view.querySelector('.chapter.ch-active') || view.querySelector('.chapter:not(.testgen,.testgen *)');
    var chTitle = '';
    if (chapter) { var chH = chapter.querySelector('.chead h1, .chead h2'); if (chH) chTitle = _csTxt(chH).replace(/^[^a-zA-Z\u0600-\u06FF]+/, '').trim(); }
    var probs = (chapter || view).querySelectorAll('.problem');
    if (typeof JSZip === 'undefined') { alert(_tt('docxLoading')); return; }
    if (!probs.length) {
      /* Syllabus hub fallback: build a curated 15-question Word packet from the track's verified bank */
      var trackSlug = (view.id || '').replace(/^view-/, '') || window.CLIPSAT_TRACK || '';
      if (trackSlug && typeof window.CS_loadTrackBank === 'function') {
        var origTxt = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Building .docx…'; }
        window.CS_loadTrackBank(trackSlug).then(function (bank) {
          var pool = Array.isArray(bank) ? bank : (bank && Array.isArray(bank.pool) ? bank.pool : (window.fullExamBank && window.fullExamBank[trackSlug]) || []);
          if (!pool.length) {
            if (btn) { btn.disabled = false; btn.textContent = origTxt; }
            alert(_tt('noProblemsFound'));
            return;
          }
          var sample = pool.slice(0, 15);
          var isAr = _ttAr(trackSlug) || (window.i18n && window.i18n.getLocale && window.i18n.getLocale() === 'ar') || document.documentElement.dir === 'rtl';
          return _buildQuestionsDocx(title, (isAr ? 'حزمة تدريب مختارة' : 'Curated Practice Packet'), track, sample, { withKey: true, includeSolutions: true }).then(function (blob) {
            if (!blob) return;
            var fname = (title || trackSlug).replace(/[^A-Za-z0-9\u0600-\u06FF]+/g, '_').replace(/^_+|_+$/g, '') + '_Practice_Packet.docx';
            var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          });
        }).catch(function () {
          alert(_tt('noProblemsFound'));
        }).finally(function () {
          if (btn) { btn.disabled = false; btn.textContent = origTxt; }
        });
        return;
      }
      alert(_tt('noProblemsFound')); return;
    }

    var _hydrate = window.CSHydrateAllFigures ? window.CSHydrateAllFigures(chapter || view) : Promise.resolve();
    _hydrate.then(function () {
      /* ── Pre-capture images per element, then build body with inline figures ── */
      var _standaloneFigs = Array.from((chapter || view).querySelectorAll('.lesson-figure')).filter(function (f) { return !f.closest('.example,.we-card,.problem'); });
      var _allEx = Array.from((chapter || view).querySelectorAll('.we-card, .example'));
      var _allPr = Array.from(probs);
      return Promise.all([
        Promise.all(_allEx.map(function (ex) { return captureContainerImages(ex); })),
        Promise.all(_allPr.map(function (p) { return captureContainerImages(p); })),
        _fetchLogoBase64(),
        Promise.all(_standaloneFigs.map(function (f) { return captureContainerImages(f); }))
      ]).then(function (_cap) {
        var _exI = _cap[0], _prI = _cap[1], _logoB64 = _cap[2], _figI = _cap[3];
        var _ii = 0, _iRels = '';
        var zip = new JSZip();
        var _letterhead = _buildLetterhead(zip, { title: title, chapter: chTitle, track: track }, _logoB64);
        _iRels += _letterhead.docRelsXml;

        /* Returns OOXML image paragraphs for one element's captured figures */
        function _imgBlock(imgs) {
          var out = '';
          (imgs || []).forEach(function (img) {
            _ii++;
            var rId = 'rId' + (_ii + 1);
            zip.folder('word').folder('media').file('fig' + _ii + '.png', img.imageData, { base64: true });
            _iRels += '<Relationship Id="' + rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig' + _ii + '.png"/>';
            out += imgParaXml(rId, img.widthEmu, img.heightEmu) + para('', { spaceAfter: 60 });
          });
          return out;
        }

        var body = '';
        /* Branding, title, chapter and track now live in the repeating page
           header (see _buildLetterhead) \u2014 the body just needs the date. */
        body += para(_today(), { italic: true, color: '566173', size: 20, spaceAfter: 240 });

        /* \u2500\u2500 Learning Objectives (callout labels) \u2500\u2500 */
        var objEls = chapter ? (chapter.querySelectorAll('.callout')) : [];
        if (objEls.length) {
          body += para(_tt('learningObjectivesCaps'), { bold: true, size: 26, color: '1A1A2E', spaceAfter: 80 });
          Array.from(objEls).forEach(function (c) {
            var lab = c.querySelector('.lab');
            if (lab) body += para('\u2022  ' + clean(lab), { size: 22, spaceAfter: 40 });
            /* Include definition body text if present */
            var defBody = c.querySelector('p,.body,.def-body');
            if (defBody) { var dt = rawEl(defBody); if (dt) body += paraMath(dt, { size: 21, color: '444444', spaceAfter: 40 }); }
          });
          body += para('', { spaceAfter: 160 });
        }

        /* ── Standalone Lesson Diagrams ── */
        if (_figI && _figI.length) {
          _figI.forEach(function (imgs, fi) {
            if (!imgs || !imgs.length) return;
            var capEl = _standaloneFigs[fi] && _standaloneFigs[fi].querySelector('.lesson-figure-caption,.lesson-figure-title');
            if (capEl) { var ct = rawEl(capEl); if (ct) body += paraMath(ct, { italic: true, size: 20, color: '475569', spaceAfter: 30 }); }
            body += _imgBlock(imgs);
          });
        }

        /* ── Examples with inline figures ── */
        if (_allEx.length) {
          body += para(_tt('workedExamplesCaps'), { bold: true, size: 26, color: '1A1A2E', spaceAfter: 80 });
          _allEx.forEach(function (ex, ei) {
            var tEl = ex.querySelector('.ft,.et,.ex-title,.lab');
            var exTitle = tEl ? tEl.textContent.trim() : _tt('exampleWord') + ' ' + (ei + 1);
            body += para(exTitle, { bold: true, size: 24, color: '1E3A6E', spaceAfter: 40 });
            /* ALL problem/paragraph elements inside example */
            var pqs = ex.querySelectorAll('.we-problem,.pq,.ex-body,.ex-stem,p:not(.et):not(.ex-title):not(.lab)');
            Array.from(pqs).forEach(function (pq) {
              var t = rawEl(pq); if (t && t.trim()) body += paraMath(t, { size: 22, spaceAfter: 40 });
            });
            /* Inline figures for this example */
            body += _imgBlock(_exI[ei]);
            /* Step-by-step solution lines */
            var solEl = ex.querySelector('.solution,.sol,.ans,.ex-sol,.worked-sol');
            if (solEl) {
              body += para(_tt('solutionColon'), { bold: true, italic: true, color: '1E3A6E', size: 22, spaceAfter: 20 });
              var solPs = solEl.querySelectorAll('p,li,.step');
              if (solPs.length) {
                Array.from(solPs).forEach(function (sp) {
                  var st = rawEl(sp); if (st && st.trim()) body += paraMath(st, { italic: true, color: '1E3A6E', size: 22, spaceAfter: 30 });
                });
              } else {
                var st2 = rawEl(solEl); if (st2) body += paraMath(st2, { italic: true, color: '1E3A6E', size: 22, spaceAfter: 30 });
              }
              body += para('', { spaceAfter: 80 });
            }
            body += para('', { spaceAfter: 120 });
          });
          body += para('', { spaceAfter: 80 });
        }

        /* \u2500\u2500 Practice Problems with inline figures \u2500\u2500 */
        if (_allPr.length) {
          body += para(_tt('practiceProblemsCaps'), { bold: true, size: 26, color: '1A1A2E', spaceAfter: 100 });
          _allPr.forEach(function (p, pi) {
            var n = ((p.querySelector('.pn') || {}).textContent || '').trim();
            var lvlEl = p.querySelector('.lvl'); var lvl = lvlEl ? (' [' + lvlEl.textContent.trim() + ']') : '';
            var qRaw = rawEl(p.querySelector('.pq,.problem-stem,.stem'));
            if (!qRaw) qRaw = rawEl(p);
            var prefix = (n ? n + '. ' : '\u2022  ') + lvl;
            body += paraMath(prefix + qRaw, { bold: true, size: 24, spaceAfter: 40 });
            /* MCQ choices if present */
            p.querySelectorAll('.opt,.choice,.answer-choice').forEach(function (ch, ci) {
              var ct = rawEl(ch); if (ct) body += paraMath(String.fromCharCode(65 + ci) + '.  ' + ct, { size: 22, spaceAfter: 20 });
            });
            /* Inline figures for this problem */
            body += _imgBlock(_prI[pi]);
            /* Solution */
            var solEl2 = p.querySelector('.solution,.sol,.ans,.explanation');
            if (solEl2) {
              var solRaw = rawEl(solEl2);
              if (solRaw) body += paraMath(_tt('solutionInline') + solRaw, { color: '1E3A6E', size: 22, spaceAfter: 220 });
            } else {
              body += para(_tt('solutionBlank'), { color: 'AAAAAA', size: 22, spaceAfter: 220 });
            }
          });
        }

        /* \u2500\u2500 Build ZIP \u2500\u2500 */
        var wNS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
        var mNS = 'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
        var rNS = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
        var wpNS = 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
        var aNS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
        var picNS = 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
        var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          + '<w:document ' + wNS + ' ' + mNS + ' ' + rNS + ' ' + wpNS + ' ' + aNS + ' ' + picNS + '><w:body>' + body
          + '<w:sectPr>' + _letterhead.sectPrRefs + '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709"/></w:sectPr></w:body></w:document>';
        var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' + _letterhead.contentTypesXml + '</Types>';
        var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
        zip.file('[Content_Types].xml', ct);
        zip.folder('_rels').file('.rels', rels);
        zip.folder('word').file('document.xml', doc);
        var wRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + _iRels + '</Relationships>';
        zip.folder('word').folder('_rels').file('document.xml.rels', wRels);
        return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      });
    }).then(function (blob) {
      var fname = (chTitle || title).replace(/[^A-Za-z0-9\u0600-\u06FF]+/g, '_').replace(/^_+|_+$/g, '') + '_Chapter.docx';
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }).catch(function () { alert('Sorry \u2014 the .docx could not be generated in this browser.'); });
  }

  function _isPlainTableObj(f) {
    if (!f || typeof f !== 'object') return false;
    if (f.type && f.type !== 'table') return false;
    if (f.cols || f.columns || f.colLabels || f.col_labels || f.column_labels || f.columnLabels || f.col_totals || f.column_totals || f.cell_values || f.observed) return false;
    if (Array.isArray(f.rows) && f.rows.length && !Array.isArray(f.rows[0])) return false;
    return f.type === 'table' || Array.isArray(f.headers) || Array.isArray(f.rows);
  }

  function _tableOoxml(headers, rows, isAr) {
    var hdrs = Array.isArray(headers) ? headers : [];
    var rws = Array.isArray(rows) ? rows : [];
    var colCount = hdrs.length || (rws[0] && Array.isArray(rws[0]) ? rws[0].length : 1);
    if (!colCount) return '';
    var colW = Math.floor(9600 / colCount);
    var rprHdr = '<w:rPr><w:b/><w:color w:val="1A1A2E"/><w:sz w:val="20"/><w:szCs w:val="20"/>' + (isAr ? '<w:rtl/>' : '') + '</w:rPr>';
    var rprCell = '<w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/>' + (isAr ? '<w:rtl/>' : '') + '</w:rPr>';
    var ppr = '<w:pPr>' + (isAr ? '<w:bidi/>' : '') + '<w:jc w:val="center"/><w:spacing w:before="40" w:after="40"/></w:pPr>';
    function cellXml(val, isHead) {
      var shd = isHead ? '<w:shd w:val="clear" w:color="auto" w:fill="E8EDF8"/>' : '';
      return '<w:tc><w:tcPr><w:tcW w:w="' + colW + '" w:type="dxa"/>' + shd + '</w:tcPr>'
        + '<w:p>' + ppr + mixedRunsXml(String(val == null ? '' : val), isHead ? rprHdr : rprCell) + '</w:p></w:tc>';
    }
    var tbl = '<w:tbl><w:tblPr>' + (isAr ? '<w:bidiVisual/>' : '') + '<w:tblW w:w="9600" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'
      + '<w:top w:val="single" w:sz="6" w:space="0" w:color="94A3B8"/><w:left w:val="single" w:sz="6" w:space="0" w:color="94A3B8"/>'
      + '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="94A3B8"/><w:right w:val="single" w:sz="6" w:space="0" w:color="94A3B8"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
      + '</w:tblBorders></w:tblPr><w:tblGrid>';
    for (var g = 0; g < colCount; g++) tbl += '<w:gridCol w:w="' + colW + '"/>';
    tbl += '</w:tblGrid>';
    if (hdrs.length) {
      tbl += '<w:tr>' + hdrs.map(function (h) { return cellXml(h, true); }).join('') + '</w:tr>';
    }
    rws.forEach(function (r) {
      var cells = Array.isArray(r) ? r : [r];
      tbl += '<w:tr>' + cells.map(function (c) { return cellXml(c, false); }).join('') + '</w:tr>';
    });
    return tbl + '</w:tbl>' + para('', { spaceAfter: 60 });
  }

  function _rasterizeQuestionFig(q, isAr) {
    var _loc = window.CSItemLocale;
    var f = (_loc && typeof _loc.figure === 'function') ? _loc.figure(q) : (q.figure || q.fig || q.table);
    var figHtml = (!f && q.figureHtml) ? q.figureHtml : null;
    if (!f && !figHtml) return Promise.resolve({ kind: 'none' });
    if (f && typeof f === 'object' && _isPlainTableObj(f)) {
      return Promise.resolve({ kind: 'table', headers: f.headers || [], rows: f.rows || f.data || [] });
    }
    var markup = '';
    if (typeof f === 'string') markup = f;
    else if (figHtml) markup = figHtml;
    else if (typeof window._renderFig === 'function') markup = window._renderFig(Object.assign({}, f, isAr ? { _lang: 'ar' } : {}));
    else if (typeof window.renderMathFigure === 'function') markup = window.renderMathFigure(f);
    if (!markup || typeof document === 'undefined' || !document.createElement || !document.body) return Promise.resolve({ kind: 'none' });
    var tmp = document.createElement('div');
    tmp.style.cssText = 'position:fixed;left:-99999px;top:-99999px;width:480px;background:#fff';
    tmp.innerHTML = markup;
    document.body.appendChild(tmp);
    var tblEl = tmp.querySelector('table');
    if (tblEl && !tmp.querySelector('svg.mfig-svg')) {
      var headers = Array.from(tblEl.querySelectorAll('thead th')).map(function (th) { return rawEl(th); });
      var rows = Array.from(tblEl.querySelectorAll('tbody tr')).map(function (tr) {
        return Array.from(tr.querySelectorAll('th,td')).map(function (td) { return rawEl(td); });
      });
      if (tmp.parentNode) tmp.parentNode.removeChild(tmp);
      return Promise.resolve({ kind: 'table', headers: headers, rows: rows });
    }
    var svgEl = tmp.querySelector('svg');
    if (!svgEl) {
      if (tmp.parentNode) tmp.parentNode.removeChild(tmp);
      return Promise.resolve({ kind: 'none' });
    }
    return svgOrCanvasToBase64(svgEl).then(function (res) {
      var bbox = svgEl.getBoundingClientRect ? svgEl.getBoundingClientRect() : { width: 320, height: 220 };
      var vb = svgEl.getAttribute('viewBox');
      var vw = parseInt(svgEl.getAttribute('width') || '0', 10) || (bbox.width || 320);
      var vh = parseInt(svgEl.getAttribute('height') || '0', 10) || (bbox.height || 220);
      if (vb && (!svgEl.getAttribute('width') || !svgEl.getAttribute('height'))) {
        var pts = vb.split(/[\s,]+/);
        if (pts.length >= 4) { vw = parseFloat(pts[2]) || vw; vh = parseFloat(pts[3]) || vh; }
      }
      if (tmp.parentNode) tmp.parentNode.removeChild(tmp);
      if (!res) return { kind: 'none' };
      var wEmu = Math.round(vw * 9144), hEmu = Math.round(vh * 9144);
      var maxW = 3291840, maxH = 2377440;
      if (wEmu > maxW || hEmu > maxH) {
        var sc = Math.min(maxW / wEmu, maxH / hEmu);
        wEmu = Math.round(wEmu * sc); hEmu = Math.round(hEmu * sc);
      }
      return { kind: 'img', imageData: res.imageData, widthEmu: wEmu, heightEmu: hEmu };
    }).catch(function () {
      if (tmp.parentNode) tmp.parentNode.removeChild(tmp);
      return { kind: 'none' };
    });
  }

  /* Shared OOXML question-packet builder (with native Word tables, rasterized SVG figures, QC/SPR/FRQ & RTL support) */
  function _buildQuestionsDocx(titleText, chapterSub, trackLabel, sample, opts) {
    opts = opts || {};
    if (typeof JSZip === 'undefined') return Promise.reject(new Error('JSZip unavailable'));
    var isAr = (opts.dir === 'rtl') || _ttAr(trackLabel) || (window.i18n && window.i18n.getLocale && window.i18n.getLocale() === 'ar') || document.documentElement.dir === 'rtl';
    var figsPromise = (typeof window._ensureFigures === 'function') ? window._ensureFigures().catch(function () {}) : Promise.resolve();
    return figsPromise.then(function () {
      return Promise.all([
        _fetchLogoBase64(),
        Promise.all(sample.map(function (q) { return _rasterizeQuestionFig(q, isAr); }))
      ]);
    }).then(function (allRes) {
      var _logoB64 = allRes[0], renderedFigs = allRes[1];
      var zip = new JSZip();
      var _ii = 0, _iRels = '';
      var headerSub = [opts.schoolName, opts.teacherName, chapterSub || (isAr ? 'حزمة تدريب مختارة' : 'Curated Practice Packet')].filter(Boolean).join(' · ');
      var _letterhead = _buildLetterhead(zip, { title: titleText || 'ClipSAT Math', chapter: headerSub, track: trackLabel || '' }, _logoB64);
      _iRels += _letterhead.docRelsXml;
      var body = para((opts.dateText || _today()) + (opts.instructions ? ('  —  ' + opts.instructions) : ''), { italic: true, color: '566173', size: 20, spaceAfter: 160 });
      if (opts.studentInfoBar !== false) {
        body += _tableOoxml(
          [isAr ? 'اسم الطالب' : 'Student Name', isAr ? 'الصف / الشعبة' : 'Class / Section', isAr ? 'الدرجة' : 'Score'],
          [[' ', ' ', '_____ / ' + sample.length]],
          isAr
        );
      }
      body += para(_tt('practiceProblemsCaps'), { bold: true, size: 26, color: '1A1A2E', spaceAfter: 100 });
      var LTR = isAr ? ['أ', 'ب', 'ج', 'د', 'هـ'] : ['A', 'B', 'C', 'D', 'E'];
      sample.forEach(function (q, qi) {
        var stem = (window.CSItemLocale ? window.CSItemLocale.text(q) : '') || q.text || q.q || q.stem || q.question || '';
        var chs = (window.CSItemLocale ? window.CSItemLocale.choices(q) : null) || q.choices || q.options || [];
        body += paraMath((qi + 1) + '. ' + stem, { bold: true, size: 23, spaceAfter: 40 });
        if (q.type === 'qc' || q.colA != null || q.col_a != null) {
          body += _tableOoxml(
            [isAr ? 'القيمة الأولى' : 'Quantity A', isAr ? 'القيمة الثانية' : 'Quantity B'],
            [[q.colA != null ? q.colA : (q.col_a || ''), q.colB != null ? q.colB : (q.col_b || '')]],
            isAr
          );
        }
        var rf = renderedFigs[qi];
        if (rf && rf.kind === 'table') {
          body += _tableOoxml(rf.headers, rf.rows, isAr);
        } else if (rf && rf.kind === 'img') {
          _ii++;
          var rId = 'rId' + (_ii + 1);
          zip.folder('word').folder('media').file('qfig' + _ii + '.png', rf.imageData, { base64: true });
          _iRels += '<Relationship Id="' + rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/qfig' + _ii + '.png"/>';
          body += imgParaXml(rId, rf.widthEmu, rf.heightEmu) + para('', { spaceAfter: 40 });
        }
        if (Array.isArray(q.parts) && q.parts.length) {
          q.parts.forEach(function (pt) {
            var pTxt = (typeof pt === 'object' && pt) ? ((pt.label ? pt.label + ' ' : '') + ((pt.prompt && (isAr ? pt.prompt.ar || pt.prompt.en : pt.prompt.en || pt.prompt.ar)) || pt.text || '')) : String(pt || '');
            body += paraMath('    ' + pTxt, { size: 21, spaceAfter: 30 });
          });
        }
        if (chs.length) {
          chs.forEach(function (c, ci) {
            body += paraMath('    ' + (LTR[ci] || String(ci + 1)) + '.  ' + c, { size: 21, spaceAfter: 20 });
          });
        } else if (q.type === 'spr' || q.type === 'frq') {
          body += para((isAr ? 'الإجابة: ________________________' : 'Answer: ________________________'), { color: '64748B', size: 20, spaceAfter: 40 });
        }
        if (opts.withWorkspace) {
          body += para('______________________________________________________________________', { color: 'CBD5E1', size: 18, spaceAfter: 20 });
          body += para('______________________________________________________________________', { color: 'CBD5E1', size: 18, spaceAfter: 40 });
        }
        body += para('', { spaceAfter: 80 });
      });
      if (opts.withKey !== false) {
        body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
        body += para(isAr ? 'مفتاح الإجابات والحلول' : 'ANSWER KEY & WORKED SOLUTIONS', { bold: true, size: 26, color: '1A1A2E', spaceAfter: 100 });
        sample.forEach(function (q, qi) {
          var chs = (window.CSItemLocale ? window.CSItemLocale.choices(q) : null) || q.choices || q.options || [];
          var ansIdx = q.answer != null ? q.answer : (q.correct != null ? q.correct : q.correctIndex);
          var ansLbl = (typeof ansIdx === 'number' && LTR[ansIdx]) ? (LTR[ansIdx] + (chs[ansIdx] ? ' (' + chs[ansIdx] + ')' : '')) : String(q.ans != null ? q.ans : (ansIdx != null ? ansIdx : ''));
          var sol = (opts.includeSolutions === false) ? '' : ((window.CSItemLocale ? window.CSItemLocale.sol(q) : '') || q.sol || q.explanation || '');
          body += paraMath((qi + 1) + '. ' + ansLbl + (sol ? (' — ' + sol) : ''), { color: '1E3A6E', size: 21, spaceAfter: 70 });
        });
      }
      var wNS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
      var mNS = 'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
      var rNS = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
      var wpNS = 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
      var aNS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"';
      var picNS = 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
      var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + wNS + ' ' + mNS + ' ' + rNS + ' ' + wpNS + ' ' + aNS + ' ' + picNS + '><w:body>' + body + '<w:sectPr>' + _letterhead.sectPrRefs + '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709"/></w:sectPr></w:body></w:document>';
      var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' + _letterhead.contentTypesXml + '</Types>';
      var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
      zip.file('[Content_Types].xml', ct);
      zip.folder('_rels').file('.rels', rels);
      zip.folder('word').file('document.xml', doc);
      zip.folder('word').folder('_rels').file('document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + _iRels + '</Relationships>');
      return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    });
  }

  function exportQuestionsDocx(filenameBase, questions, opts) {
    opts = opts || {};
    if (!Array.isArray(questions) || !questions.length) return Promise.reject(new Error('No questions'));
    if (typeof JSZip === 'undefined') return Promise.reject(new Error('JSZip unavailable'));
    return _buildQuestionsDocx(opts.title || 'ClipSAT Custom Worksheet', opts.chapter || ('Selected Questions (' + questions.length + ')'), opts.track || '', questions, opts).then(function (blob) {
      var fname = (filenameBase || 'clipsat-custom-worksheet').replace(/[^A-Za-z0-9\u0600-\u06FF_-]+/g, '_') + '.docx';
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      return true;
    });
  }

  /* Backward-compat alias */
  window.downloadDocx = function (btn) { downloadChapterDocx(btn); };

  return {
    printChapter: printChapter,
    printActiveChapter: printActiveChapter,
    downloadChapterDocx: downloadChapterDocx,
    exportQuestionsDocx: exportQuestionsDocx,
    logoSrc: _logoSrc,
    mjxDefs: _mjxDefs,
    latexToOmml: latexToOmml,
    mixedRunsXml: mixedRunsXml,
    paraMath: paraMath,
    rawEl: rawEl,
    captureContainerImages: captureContainerImages,
    imgParaXml: imgParaXml,
    fetchLogoBase64: _fetchLogoBase64,
    buildLetterhead: _buildLetterhead
  };
}());

/* ─────────────────────────────────────────────── */

/* ================================================================
   ClipSAT AI Enhancement Layer
   - AI settings management
   - callAI() (Groq, shared with the chat tutor)
   - Comprehensive SVG math figure renderer
   - AI-powered genTest override
   - AI-powered genFullExam override
================================================================ */
