/* ══════════════════════════════════════════════════════════════════
   CLIPSAT PRINT SYSTEM — Quiz + Exam
   ══════════════════════════════════════════════════════════════════ */
(function () {

  var TRACK_LABELS = {
    sat: 'Digital SAT Math', satrw: 'Digital SAT Reading & Writing',
    act: 'ACT Math', acter: 'ACT English & Reading',
    act2: 'ACT 2 Math Level 1', act2l2: 'ACT 2 Math Level 2',
    act2phys: 'ACT 2 Physics', act2chem: 'ACT 2 Chemistry', act2bio: 'ACT 2 Biology',
    est: 'EST I Math', estlw: 'EST I Literacy (Reading & Writing)',
    est2: 'EST 2 Math Level 1', est2l2: 'EST 2 Math Level 2',
    est2phys: 'EST 2 Physics', est2chem: 'EST 2 Chemistry', est2bio: 'EST 2 Biology',
    gmat: 'GMAT Focus Quantitative Reasoning', gmatdi: 'GMAT Focus Data Insights', gmatvr: 'GMAT Focus Verbal Reasoning',
    qudrat: 'GAT Qudrat Quantitative', qudratv: 'GAT Qudrat Verbal',
    tahsili: 'SAAT Tahsili Math', tahphys: 'SAAT Tahsili Physics', tahchem: 'SAAT Tahsili Chemistry', tahbio: 'SAAT Tahsili Biology',
    pgat: 'Post-Graduate Qudrat (PGAT)', pgatv: 'Post-Graduate Qudrat Verbal', step: 'STEP — English Proficiency (Qiyas)', gaten: 'English GAT & SAAT',
    apab: 'AP Calculus AB', apbc: 'AP Calculus BC', appc: 'AP Precalculus', apstats: 'AP Statistics',
    apchem: 'AP Chemistry', apbio: 'AP Biology', apphys1: 'AP Physics 1', apphys2: 'AP Physics 2',
    apphyscm: 'AP Physics C: Mechanics', apphyscem: 'AP Physics C: Electricity & Magnetism', apush: 'AP U.S. History',
    igcse: 'Cambridge IGCSE 0580', igcsebio: 'Cambridge IGCSE Biology (0610)', asbio: 'Cambridge AS Biology (9700)', a2bio: 'Cambridge A2 Biology (9700)', edexcel: 'Pearson Edexcel IGCSE Math', addmath: 'Additional Mathematics (0606/4PM1)', aqao: 'GCE AQA O/GCSE Math (8300 · 9260 · 9233)', aqaas: 'GCE AQA AS Math (7356 · 9660 · 9760)', aqaa2: 'GCE AQA A2 Math (7357 · 9660 · 9760)',
    aslevel: 'AS Level Mathematics', a2level: 'A2 Level Mathematics',
    ibsl: 'IB Math SL (AA/AI)', ibhl: 'IB Math HL (AA/AI)',
    olympiad: 'Mathematical Olympiad (NSMO & KAUST)',
    algebra: 'Algebra 1', alg2: 'Algebra 2', geo: 'Geometry', precalc: 'Pre-Calculus',
    calculus: 'Calculus', mvc: 'Multivariable Calculus', linalg: 'Linear Algebra', odes: 'Differential Equations', mathai: 'Math for AI & Data Science'
  };

  /* ── Retrieve course label from nav, metadata, or track map ── */
  function _getCourseLabel() {
    var tr = window.CLIPSAT_TRACK || (document.body && document.body.getAttribute('data-track')) || '';
    if (window.CLIPSAT_TRACK_TITLE) return String(window.CLIPSAT_TRACK_TITLE).trim();
    var h1 = document.querySelector('.subject-head h1, .sh-title, h1');
    if (h1 && tr && tr !== 'home' && h1.textContent.trim()) {
      return h1.textContent.trim();
    }
    var treeLbl = document.getElementById('navTreeLabel');
    if (treeLbl && treeLbl.textContent.trim() && tr && tr !== 'home') {
      return treeLbl.textContent.trim();
    }
    if (tr && TRACK_LABELS[tr]) return TRACK_LABELS[tr];
    var sel = document.querySelector('.nav-select');
    if (sel && sel.options && sel.options[sel.selectedIndex]) {
      return sel.options[sel.selectedIndex].text.trim();
    }
    var active = document.querySelector('.view.active');
    if (active) {
      var id = (active.id || '').replace(/^view-/, '');
      if (id && TRACK_LABELS[id]) return TRACK_LABELS[id];
      if (window.VIEW_META && window.VIEW_META[id] && window.VIEW_META[id].label) {
        return window.VIEW_META[id].label;
      }
      return id.replace(/-/g, ' ').toUpperCase();
    }
    return 'ClipSAT';
  }

  /* ═══ QUIZ PRINT ══════════════════════════════════════════════════ */
  window.printCQ = function (btn, opts) {
    opts = opts || {};
    var paper = btn && btn.closest ? btn.closest('.cq-paper') : null;
    if (!paper) return;

    var items = paper.querySelectorAll('.cq-item');
    var courseLabel = _getCourseLabel();
    var chapterEl = btn.closest('.chapter') || btn.closest('section');
    var chapterName = '';
    if (chapterEl) {
      var h2 = chapterEl.querySelector('.chead h1, .chead h2');
      if (h2) chapterName = h2.textContent.trim();
    } else {
      var qWrap = paper.closest && paper.closest('.ch-quiz-wrap');
      if (qWrap && qWrap.getAttribute('data-chapter-title')) chapterName = qWrap.getAttribute('data-chapter-title').trim();
    }

    function _cleanQuizHtml(el) {
      if (!el) return '';
      var cl = el.cloneNode(true);
      cl.querySelectorAll('.katex-mathml, .no-print, .cs-hint-wrap, button, script, style').forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });
      return cl.innerHTML;
    }

    /* On Web, route through Live Split-Pane Print Preview Studio when teacher-mode is available */
    if (!opts.directPopup && !window.STANDALONE_ANDROID && typeof window._ensureTeacherMode === 'function') {
      var structuredQs = Array.prototype.map.call(items, function (item) {
        var stemEl = item.querySelector('.cq-qt');
        var figEl = item.querySelector('.cq-figure');
        var solEl = item.querySelector('.cq-sol-box');
        var optEls = item.querySelectorAll('.cq-opt .cq-ct');
        var ansAttr = item.getAttribute('data-ans');
        return {
          text: _cleanQuizHtml(stemEl),
          choices: Array.prototype.map.call(optEls, function (o) { return _cleanQuizHtml(o); }),
          answer: (ansAttr != null && ansAttr !== '') ? parseInt(ansAttr, 10) : null,
          sol: _cleanQuizHtml(solEl).replace(/^<strong>[^<]*<\/strong>\s*/i, ''),
          figureHtml: figEl ? _cleanQuizHtml(figEl) : null
        };
      });
      window._ensureTeacherMode().then(function () {
        if (window.CSPrintStudio && typeof window.CSPrintStudio.openQuestionSet === 'function') {
          window.CSPrintStudio.openQuestionSet({
            trackId: window.CLIPSAT_TRACK || 'sat',
            title: courseLabel + (chapterName && courseLabel.indexOf(chapterName) === -1 ? ' — ' + chapterName : ''),
            subtitle: structuredQs.length + ' Questions',
            questions: structuredQs
          });
        } else {
          window.printCQ(btn, { directPopup: true });
        }
      }).catch(function () {
        window.printCQ(btn, { directPopup: true });
      });
      return;
    }

    /* ── meta info ── */
    var _logoUrl = (document.getElementById('site-logo-img') || { src: '' }).src;
    var logoTag = _logoUrl
      ? '<img class="ph-logo-img" src="' + _logoUrl + '" alt="ClipSAT">'
      : '<div class="ph-logo">C</div>';
    var metaEl = paper.querySelector('.cq-meta');
    var metaTxt = metaEl ? metaEl.textContent.trim() : '';
    var today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    /* ── gather questions ── */
    var LTR = ['A', 'B', 'C', 'D', 'E'];

    var qHTML = '';
    items.forEach(function (item, qi) {
      var stemEl = item.querySelector('.cq-qt');
      var stem = _cleanQuizHtml(stemEl);
      /* If a table exists inside item/row outside cq-qt/cq-figure, capture it */
      var extraTbls = item.querySelectorAll('table');
      extraTbls.forEach(function (tbl) {
        if ((!stemEl || !stemEl.contains(tbl)) && !tbl.closest('.cq-figure')) {
          stem += '<div class="pq-stem-table">' + tbl.outerHTML + '</div>';
        }
      });
      var fig = item.querySelector('.cq-figure');
      var figH = fig ? '<div class="pq-fig">' + _cleanQuizHtml(fig) + '</div>' : '';
      var opts = item.querySelectorAll('.cq-opt .cq-ct');

      var optsH = '';
      opts.forEach(function (o, ci) {
        optsH += '<div class="pq-opt"><span class="pq-lt">(' + LTR[ci] + ')</span><span class="pq-ct">' + _cleanQuizHtml(o) + '</span></div>';
      });

      qHTML +=
        '<div class="pq-item">' +
        '<div class="pq-num">' + (qi + 1) + '</div>' +
        '<div class="pq-body">' +
        figH +
        '<div class="pq-stem">' + stem + '</div>' +
        '<div class="pq-opts">' + optsH + '</div>' +
        '</div>' +
        '</div>';
    });

    /* ── RTL detection ── */
    var isRtl = document.body.classList.contains('rtl') ||
      (document.documentElement && document.documentElement.lang === 'ar') ||
      (paper.getAttribute('dir') === 'rtl') ||
      (typeof _ttDir === 'function' && _ttDir() === 'rtl');
    var lang = isRtl ? 'ar' : 'en';
    var dir = isRtl ? 'rtl' : 'ltr';

  var _origin = (window.location && window.location.origin) || '';
  /* ── open print window via Blob URL (self-hosted KaTeX + light print figure vars) ── */
  var _cqHtml = '<!DOCTYPE html><html lang="' + lang + '" dir="' + dir + '"><head>' +
    '<meta charset="utf-8">' +
    '<title>ClipSAT Quiz — ' + courseLabel + '</title>' +
    '<link rel="stylesheet" href="' + _origin + '/vendor/katex/katex.min.css?v=20261206b">' +
    '<script defer src="' + _origin + '/vendor/katex/katex.min.js"><\/script>' +
    '<script defer src="' + _origin + '/vendor/katex/contrib/auto-render.min.js"><\/script>' +
    '<style>' +
    ':root{--fig-bg:#ffffff;--fig-border:#cbd5e1;--fig-ink:#0E1726;--fig-muted:#475569;--fig-grid:#cbd5e1;--fig-indigo:#1E3A6E;--fig-indigo-2:#2B5BA8;--fig-indigo-soft:rgba(30,58,110,.09);--fig-indigo-fill2:rgba(30,62,112,.14);--fig-amber:#B8801F;--fig-amber-text:#784F08;--fig-amber-soft:rgba(184,128,31,.12);--fig-teal:#0e7490;--fig-purple:#7C3AED;--fig-rose:#D94656}' +
    '@page{margin:18mm 18mm 22mm 18mm}' +
    'body{margin:0;padding:0;font-family:Georgia,"Times New Roman",serif;font-size:11pt;line-height:1.6;color:#000;background:#fff}' +
    '.cs-math-bdi{direction:ltr!important;unicode-bidi:isolate!important;display:inline!important}' +
    '.katex,.katex *{color:#000!important}.katex svg{fill:currentColor!important;stroke:currentColor!important}.katex svg path{fill:currentColor!important;stroke:none!important}' +
    '.sr-only,.katex-mathml{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important;pointer-events:none!important;user-select:none!important}' +
    'body[dir="rtl"]{direction:rtl;text-align:right;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    'body[dir="rtl"] .ph{direction:rtl}' +
    'body[dir="rtl"] .ph-meta{text-align:left}' +
    'body[dir="rtl"] .pq-item{direction:rtl}' +
    'body[dir="rtl"] .pq-opts{margin-left:0;margin-right:4pt}' +
    'body[dir="rtl"] .info-bar{direction:rtl}' +
    'body[dir="rtl"] .instr{border-left:none;border-right:3pt solid #1a1a2e;text-align:right}' +
    'body[dir="rtl"] .pq-footer{direction:rtl}' +
    'body[dir="rtl"] mjx-container,body[dir="rtl"] .MathJax,body[dir="rtl"] .katex,body[dir="rtl"] svg{direction:ltr!important;unicode-bidi:isolate}' +
    /* ── Branded header ── */
    '.ph{display:flex;align-items:flex-start;justify-content:space-between;gap:16pt;border-bottom:2pt solid #1a1a2e;padding-bottom:10pt;margin-bottom:14pt}' +
    '.ph-brand{display:flex;align-items:center;gap:10pt}' +
    '.ph-logo{width:42pt;height:42pt;border-radius:8pt;background:#1a1a2e;display:flex;align-items:center;justify-content:center;color:#fff;font-family:Georgia,serif;font-size:18pt;font-weight:700;flex-shrink:0}' +
    '.ph-logo-img{width:42pt;height:42pt;object-fit:contain;flex-shrink:0}' +
    '.ph-name{font-size:15pt;font-weight:700;letter-spacing:.01em;line-height:1.1;color:#1a1a2e}' +
    '.ph-author{font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:#566173;margin-top:2pt}' +
    '.ph-mid{flex:1;text-align:center}' +
    '.ph-course{font-size:12pt;font-weight:700;color:#1a1a2e;letter-spacing:.02em}' +
    '.ph-chapter{font-size:9.5pt;color:#566173;margin-top:3pt}' +
    '.ph-meta{font-size:8.5pt;color:#566173;text-align:right;white-space:nowrap;line-height:1.8}' +
    '.ph-meta strong{color:#1a1a2e}' +
    /* ── Student info bar ── */
    '.info-bar{display:grid;grid-template-columns:2fr 1fr 1fr;gap:16pt;border:1pt solid #ccc;border-radius:4pt;padding:8pt 12pt;margin-bottom:14pt;font-size:9pt}' +
    '.info-bar label{font-weight:700;font-size:8pt;letter-spacing:.08em;text-transform:uppercase;color:#888;display:block;margin-bottom:4pt}' +
    '.info-bar .info-line{border-bottom:1pt solid #999;height:16pt}' +
    /* ── Instructions strip ── */
    '.instr{background:#f5f5f5;border-left:3pt solid #1a1a2e;padding:6pt 10pt;margin-bottom:14pt;font-size:9pt;color:#333}' +
    '.instr strong{display:block;font-size:8pt;letter-spacing:.1em;text-transform:uppercase;color:#1a1a2e;margin-bottom:3pt}' +
    /* ── Question items ── */
    '.pq-item{display:flex;gap:10pt;margin-bottom:16pt;page-break-inside:avoid;align-items:flex-start}' +
    '.pq-num{width:20pt;height:20pt;border-radius:50%;border:1.5pt solid #1a1a2e;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:9pt;flex-shrink:0;margin-top:1pt}' +
    '.pq-body{flex:1;min-width:0}' +
    '.pq-stem{margin-bottom:8pt}' +
    '.pq-fig{margin:6pt auto 8pt;text-align:center;break-inside:avoid;page-break-inside:avoid;max-width:100%}' +
    '.pq-fig > span{display:block!important;margin:0 auto!important}' +
    '.pq-fig svg.mfig-svg,.pq-fig > svg,.pq-fig > span > svg{width:auto!important;max-width:260pt!important;max-height:190pt!important;height:auto!important;display:block!important;margin:0 auto!important;direction:ltr!important;unicode-bidi:isolate;border:1pt solid #e0e0e0;border-radius:4pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.pq-fig mjx-container svg{display:inline-block!important;width:auto!important;max-width:none!important;max-height:none!important;border:none!important;margin:0!important}' +
    '.pq-fig img,.pq-fig canvas,.pq-fig .exam-fig{display:block!important;margin:0 auto!important;width:auto!important;max-width:260pt!important;max-height:190pt!important;height:auto!important}' +
    'table, .exam-table, table.exam-table, .pq-stem table, .pq-fig table, .pq-body table, .pq-stem-table table{border-collapse:collapse;margin:8pt auto;font-size:9.5pt;font-family:sans-serif;width:auto!important;max-width:100%;break-inside:avoid;page-break-inside:avoid}' +
    'table th, table td, .exam-table th,.exam-table td,.pq-stem table th,.pq-stem table td,.pq-fig table th,.pq-fig table td,.pq-body table th,.pq-body table td,.pq-stem-table table th,.pq-stem-table table td{border:1pt solid #999;padding:4pt 10pt;text-align:center}' +
    'table th, .exam-table th,.pq-stem table th,.pq-fig table th,.pq-body table th,.pq-stem-table table th{background:#e8edf8!important;color:#1a1a2e!important;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.pq-fig .exam-barchart{font-family:sans-serif;font-size:8pt;max-width:240pt;margin:6pt auto}' +
    '.pq-fig .ebc-wrap{display:flex;align-items:flex-end;gap:8pt;height:90pt;border-bottom:1.5pt solid #1a1a2e;padding-bottom:0;justify-content:center}' +
    '.pq-fig .ebc-bar{width:28pt;background:#3b4fc8!important;display:flex;align-items:flex-end;justify-content:center;font-size:7pt;color:#fff!important;padding-bottom:2pt;position:relative;border-radius:2pt 2pt 0 0;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.pq-fig .ebc-labels{display:flex;justify-content:center;gap:8pt;margin-top:3pt}' +
    '.pq-fig .ebc-labels span{width:28pt;text-align:center;font-size:7pt;color:#555}' +
    '.pq-opts{display:grid;grid-template-columns:1fr 1fr;gap:4pt 16pt;margin-left:4pt}' +
    '.pq-opt{display:flex;align-items:baseline;gap:6pt;font-size:10.5pt}' +
    '.pq-lt{font-weight:700;color:#1a1a2e;flex-shrink:0;font-size:9pt}' +
    /* ── Footer ── */
    '.pq-footer{border-top:1pt solid #ccc;margin-top:20pt;padding-top:8pt;display:flex;justify-content:space-between;font-size:8pt;color:#888}' +
    '</style>' +
    '</head><body dir="' + dir + '">' +
    /* Header */
    '<div class="ph">' +
      '<div class="ph-brand">' +
      logoTag +
      '<div><div class="ph-name">ClipSAT</div><div class="ph-author">Mr. Mohamed Abdallah</div></div>' +
      '</div>' +
      '<div class="ph-mid">' +
      '<div class="ph-course">' + courseLabel + '</div>' +
      (chapterName ? '<div class="ph-chapter">' + chapterName + '</div>' : '') +
      '</div>' +
      '<div class="ph-meta">' +
      '<div>' + (isRtl ? 'التاريخ: ' : 'Date: ') + '<strong>' + today + '</strong></div>' +
      '<div>' + metaTxt + '</div>' +
      '<div>' + (isRtl ? 'الدرجة: _____ / ' : 'Score: _____ / ') + items.length + '</div>' +
      '</div>' +
      '</div>' +
      /* Student info */
      '<div class="info-bar">' +
      '<div><label>' + (isRtl ? 'اسم الطالب' : 'Student Name') + '</label><div class="info-line"></div></div>' +
      '<div><label>' + (isRtl ? 'الصف / الشعبة' : 'Class / Grade') + '</label><div class="info-line"></div></div>' +
      '<div><label>' + (isRtl ? 'الدرجة' : 'Score') + '</label><div class="info-line"></div></div>' +
      '</div>' +
      /* Instructions */
      '<div class="instr"><strong>' + (isRtl ? 'تعليمات الاختبار' : 'Instructions') + '</strong>' +
      (isRtl ? 'اختر الإجابة الصحيحة لكل سؤال وضع دائرة حول رمز الإجابة. أظهر خطوات حلك في المساحة المخصصة.' : 'Choose the best answer for each question. Circle the letter of your choice. Show any working in the space provided.') +
      '</div>' +
      /* Questions */
      qHTML +
      /* Footer */
      '<div class="pq-footer">' +
      '<span>ClipSAT · clipsat.org · ' + (isRtl ? 'الأستاذ محمد عبدالله' : 'Mr. Mohamed Abdallah') + '</span>' +
      '<span>' + courseLabel + ' · ' + today + '</span>' +
      '</div>' +
      '<script>(function(){var fired=false;function go(){if(fired)return;fired=true;try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false}],ignoredClasses:[\'katex\',\'katex-display\',\'katex-html\',\'katex-mathml\',\'sr-only\'],output:\'html\',throwOnError:false});}catch(e){}var r=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();r.then(function(){setTimeout(function(){try{window.print();}catch(_){}},120);});}window.addEventListener("load",function(){setTimeout(go,200);});})();<\/script>' +
      '</body>' +
      '</html>';
    if (window.ClipSATNative && typeof window.ClipSATNative.printHtmlDocument === 'function') {
      if (document.documentElement && document.documentElement.classList.contains('device-tv')) return;
      window.ClipSATNative.printHtmlDocument('ClipSAT Quiz — ' + courseLabel, _cqHtml.replace(/<script>window\.addEventListener[\s\S]*?<\/script>/g, ''));
      return;
    }
    var _cqBlob = new Blob([_cqHtml], { type: 'text/html;charset=utf-8' });
    var _cqUrl = URL.createObjectURL(_cqBlob);
    var pw = window.open(_cqUrl, '_blank', 'width=860,height=720');
    if (!pw) { alert(isRtl ? 'يرجى السماح بالنوافذ المنبثقة لطباعة الاختبار.' : 'Please allow pop-ups to print the quiz.'); URL.revokeObjectURL(_cqUrl); return; }
    setTimeout(function () { URL.revokeObjectURL(_cqUrl); }, 120000);
  };

  /* patchExamPrint removed — tgPrint now uses window.open() directly */

})(); /* end ClipSAT Print System */

/* ─────────────────────────────────────────────── */

