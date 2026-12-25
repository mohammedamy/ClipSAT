(function(){
'use strict';

/* ── A. Metadata maps ── */
var VIEW_META = {
  home:{label:'Home',board:''},
  calculus:{label:'Calculus',board:'Core Course'},
  algebra:{label:'Algebra I',board:'Core Course'},
  alg2:{label:'Algebra II',board:'Core Course'},
  geo:{label:'Geometry',board:'Core Course'},
  precalc:{label:'Pre-Calculus',board:'Core Course'},
  linalg:{label:'Linear Algebra',board:'University'},
  mvc:{label:'Multivariable Calculus',board:'University'},
  odes:{label:'Differential Equations',board:'University'},
  mathai:{label:'Math for AI & Data Science',board:'STEM & AI'},
  sat:{label:'Digital SAT Math',board:'College Board'},
  satrw:{label:'Digital SAT Reading & Writing',board:'College Board'},
  act:{label:'ACT Math',board:'ACT'},
  acter:{label:'ACT English & Reading',board:'ACT'},
  act2:{label:'ACT 2 Math Level 1',board:'ACT'},
  act2l2:{label:'ACT 2 Math Level 2',board:'ACT'},
  act2phys:{label:'ACT 2 Physics',board:'ACT'},
  act2chem:{label:'ACT 2 Chemistry',board:'ACT'},
  act2bio:{label:'ACT 2 Biology',board:'ACT'},
  gmat:{label:'GMAT™ Focus Quantitative Reasoning',board:'GMAC'},
  gmatdi:{label:'GMAT™ Focus Data Insights',board:'GMAC'},
  gmatvr:{label:'GMAT™ Focus Verbal Reasoning',board:'GMAC'},
  est:{label:'EST I Math',board:'EST'},
  estlw:{label:'EST I Literacy (R&W)',board:'EST'},
  est2:{label:'EST 2 Math Level 1',board:'EST'},
  est2l2:{label:'EST 2 Math Level 2',board:'EST'},
  est2phys:{label:'EST 2 Physics',board:'EST'},
  est2chem:{label:'EST 2 Chemistry',board:'EST'},
  est2bio:{label:'EST 2 Biology',board:'EST'},
  qudrat:{label:'Qudrat (قدرات كمي)',board:'Qiyas'},
  qudratv:{label:'Qudrat Verbal (القدرات اللفظي)',board:'Qiyas'},
  step:{label:'STEP — English Proficiency (كفايات STEP)',board:'Qiyas'},
  tahsili:{label:'SAAT Tahsili Math (تحصيلي رياضيات)',board:'Qiyas'},
  tahphys:{label:'SAAT Physics (تحصيلي فيزياء)',board:'Qiyas'},
  tahchem:{label:'SAAT Chemistry (تحصيلي كيمياء)',board:'Qiyas'},
  tahbio:{label:'SAAT Biology (تحصيلي أحياء)',board:'Qiyas'},
  pgat:{label:'Post-Graduate Qudrat (قدرات الجامعيين)',board:'Qiyas'},
  pgatv:{label:'PGAT Verbal & Critical (قدرات الجامعيين اللفظي)',board:'Qiyas'},
  gaten:{label:'English GAT & SAAT (Qiyas)',board:'Qiyas'},
  igcse:{label:'IGCSE 0580',board:'Cambridge'},
  igcsebio:{label:'Cambridge IGCSE Biology (0610)',board:'Cambridge Only'},
  asbio:{label:'Cambridge AS Biology (9700)',board:'Cambridge Only'},
  a2bio:{label:'Cambridge A2 Biology (9700)',board:'Cambridge Only'},
  edexcel:{label:'Edexcel IGCSE 4MA1',board:'Edexcel'},
  'edexcel-4ma1-f':{label:'Edexcel 4MA1 Foundation',board:'Edexcel'},
  'edexcel-4ma1-h':{label:'Edexcel 4MA1 Higher',board:'Edexcel'},
  'edexcel-4xma1':{label:'Edexcel 4XMA1 Modular',board:'Edexcel'},
  'edexcel-4mb1':{label:'Edexcel 4MB1 Math B',board:'Edexcel'},
  'edexcel-4pm1':{label:'Edexcel 4PM1 Further Pure',board:'Edexcel'},
  addmath:{label:'Additional Mathematics (0606 / 4PM1)',board:'Cambridge / Edexcel'},
  aslevel:{label:'AS Level Math (A.S.)',board:'Cambridge / Edexcel IAL'},
  a2level:{label:'A2 Level Math (AL2)',board:'Cambridge / Edexcel IAL'},
  'alevel-p1':{label:'A-Level Pure 1 (P1 · WMA11)',board:'Cambridge / Edexcel IAL'},
  'alevel-p2':{label:'A-Level Pure 2 (P2 · WMA12)',board:'Cambridge / Edexcel IAL'},
  'alevel-p3':{label:'A-Level Pure 3 & 4 (WMA13/14)',board:'Cambridge / Edexcel IAL'},
  'alevel-m':{label:'A-Level Mechanics (M · M1/M2)',board:'Cambridge / Edexcel IAL'},
  'alevel-s1':{label:'A-Level Stats 1 (S1 · WST01)',board:'Cambridge / Edexcel IAL'},
  'alevel-s2':{label:'A-Level Stats 2 (S2 · WST02)',board:'Cambridge / Edexcel IAL'},
  ibsl:{label:'IB Math SL (AA/AI)',board:'IB'},
  ibhl:{label:'IB Math HL (AA/AI)',board:'IB'},
  'ib-myp':{label:'IB MYP Mathematics (Std/Ext)',board:'IB MYP'},
  'ib-aa-sl':{label:'IB DP AA SL (P1 · P2)',board:'IB DP'},
  'ib-ai-sl':{label:'IB DP AI SL (P1 · P2)',board:'IB DP'},
  'ib-aa-hl':{label:'IB DP AA HL (P1 · P2 · P3)',board:'IB DP'},
  'ib-ai-hl':{label:'IB DP AI HL (P1 · P2 · P3)',board:'IB DP'},
  'ib-hl-p3':{label:'IB DP HL Paper 3 Investigation',board:'IB DP HL'},
  apab:{label:'AP Calculus AB',board:'College Board'},
  apbc:{label:'AP Calculus BC',board:'College Board'},
  appc:{label:'AP Pre-Calculus',board:'College Board'},
  apstats:{label:'AP Statistics',board:'College Board'},
  apchem:{label:'AP Chemistry',board:'College Board'},
  apbio:{label:'AP Biology',board:'College Board'},
  apphys1:{label:'AP Physics 1',board:'College Board'},
  apphys2:{label:'AP Physics 2',board:'College Board'},
  apphyscm:{label:'AP Physics C: Mechanics',board:'College Board'},
  apphyscem:{label:'AP Physics C: E&M',board:'College Board'},
  apush:{label:'AP U.S. History',board:'College Board'},
  aqao:{label:'GCE AQA O/GCSE Math',board:'AQA & OxfordAQA'},
  aqaas:{label:'GCE AQA AS Math',board:'AQA & OxfordAQA'},
  aqaa2:{label:'GCE AQA A2 Math',board:'AQA & OxfordAQA'},
  olympiad:{label:'Olympiad Math (NSMO & KAUST)',board:'Olympiad · NSMO · KAUST'}
};
window.CSViewMeta = window.VIEW_META = VIEW_META;

var CHAPTER_META = {
  'sat/sat-about':    {domain:'Strategy & Tools', topic:'Digital SAT Format & Adaptive Testing Strategy', diff:'All'},
  'sat/sat-linear':   {domain:'Algebra',         topic:'Linear Equations in One Variable & Systems of Equations', diff:'Medium'},
  'sat/sat-linfun':   {domain:'Algebra',         topic:'Linear Functions & Linear Inequalities', diff:'Medium'},
  'sat/sat-quad':     {domain:'Advanced Math',   topic:'Equivalent Expressions & Quadratic Equations', diff:'Hard'},
  'sat/sat-expoly':   {domain:'Advanced Math',   topic:'Exponentials, Radicals, Polynomials & Rational Expressions', diff:'Hard'},
  'sat/sat-data':     {domain:'Problem Solving', topic:'Ratios, Rates, Proportions, Percentages & Scatterplots', diff:'Medium'},
  'sat/sat-geo':      {domain:'Geometry',        topic:'Area, Volume, Triangles, Circles & Trigonometry', diff:'Medium'},
  'sat/sat-desmos':   {domain:'Strategy & Tools', topic:'Desmos Graphing Calculator Tactics', diff:'Easy'},
  'sat/sat-functions':{domain:'Advanced Math',   topic:'Nonlinear Functions & Function Notation', diff:'Hard'},
  'sat/sat-stats':    {domain:'Problem Solving', topic:'One-Variable Statistics, Distributions & Margin of Error', diff:'Medium'},
  'sat/sat-condprob': {domain:'Problem Solving', topic:'Probability, Conditional Probability & Two-Way Tables', diff:'Hard'},
  'igcse/igcse-number':  {domain:'Number',      topic:'Number & Calculation',   diff:'Easy'},
  'igcse/igcse-algebra': {domain:'Algebra',     topic:'Algebra & Graphs',       diff:'Medium'},
  'igcse/igcse-geometry':{domain:'Geometry',    topic:'Geometry & Mensuration', diff:'Medium'},
  'igcse/igcse-trig':    {domain:'Trigonometry',topic:'Trigonometry',           diff:'Medium'},
  'igcse/igcse-stats':   {domain:'Statistics',  topic:'Statistics & Probability',diff:'Easy'},
  'igcse/igcse-vectors': {domain:'Vectors',     topic:'Vectors & Transformations',diff:'Hard'},
  'ibsl/ibsl-numbers':   {domain:'Number & Algebra',topic:'Sequences, Logs & Binomial',diff:'Medium'},
  'ibsl/ibsl-functions': {domain:'Functions',      topic:'Transformations & Inverses',  diff:'Medium'},
  'ibsl/ibsl-trig':      {domain:'Geometry & Trig',topic:'Unit Circle & Identities',    diff:'Hard'},
  'ibsl/ibsl-stats':     {domain:'Statistics',     topic:'Probability Distributions',   diff:'Hard'},
  'ibsl/ibsl-calculus':  {domain:'Calculus',       topic:'Differentiation & Integration',diff:'Hard'},
  'olympiad/ol-algebraic-techniques': {domain:'Core Olympiad', topic:'Olympiad Algebra, Vieta & Classical Inequalities', diff:'Medium'},
  'olympiad/ol-modular-number-theory':{domain:'Core Olympiad', topic:'Modular Arithmetic, Primes & Divisibility', diff:'Medium'},
  'olympiad/ol-diophantine-equations':{domain:'Core Olympiad', topic:'Diophantine Equations, SFFT & Floor Functions', diff:'Hard'},
  'olympiad/ol-combinatorics-counting':{domain:'Core Olympiad', topic:'Bijective Counting, Inclusion-Exclusion & Pigeonhole', diff:'Medium'},
  'olympiad/ol-recurrence-probability':{domain:'Core Olympiad', topic:'Recurrence Relations & Geometric Probability', diff:'Hard'},
  'olympiad/ol-euclidean-circles':    {domain:'Core Olympiad', topic:'Circle Geometry, Power of a Point & Radical Axes', diff:'Hard'},
  'olympiad/ol-triangle-centers-trig':{domain:'Core Olympiad', topic:'Triangle Centers, Ceva, Menelaus & Stewart', diff:'Hard'},
  'olympiad/ol-invariants-extremal':  {domain:'Core Olympiad', topic:'Invariants, Monovariants, Coloring & Games', diff:'Hard'},
  'olympiad/ol-nsmo-stage1-2':        {domain:'NSMO of KSA',   topic:'Saudi NSMO Stage 1 Screening & Stage 2 Regional Qualifiers', diff:'Medium'},
  'olympiad/ol-nsmo-national-finals': {domain:'NSMO of KSA',   topic:'Saudi NSMO Riyadh National Finals & Mawhiba IMO Pathway', diff:'Hard'},
  'olympiad/ol-kaust-kmc-qualifier':  {domain:'KAUST (KMC)',   topic:'KAUST Mathematics Competition (KMC) Regional Qualifier', diff:'Medium'},
  'olympiad/ol-kaust-finals-academy': {domain:'KAUST (KMC)',   topic:'KAUST Thuwal Campus Finals, 3-Seat Relay & Academy Synthesis', diff:'Hard'}
};

var CHAPTER_OBJECTIVES = {
  'sat-about':   ['Understand the digital, adaptive SAT format and timing','Know the section structure and adaptive scoring system','Identify question types: multiple choice and student-produced response','Plan a personal strategy using the built-in Desmos calculator'],
  'sat-linear':  ['Set up and solve linear equations with one or two variables','Solve systems of linear equations by substitution and elimination','Interpret slope and intercept in real-world contexts','Recognise and handle special cases: no solution, infinitely many solutions'],
  'sat-linfun':  ['Graph linear functions and identify slope and y-intercept','Write linear models from tables, graphs, and descriptions','Solve and graph linear inequalities in one and two variables','Interpret linear models in applied contexts'],
  'sat-quad':    ['Solve quadratic equations by factoring, completing the square, and the quadratic formula','Interpret vertex form a(x−h)²+k and identify axis of symmetry and extrema','Use the discriminant to determine the number and nature of solutions','Match an equation to its parabola and identify key features'],
  'sat-expoly':  ['Evaluate and interpret exponential growth and decay models','Apply properties of exponents and radical expressions','Factor and evaluate polynomial expressions','Identify end behaviour and roots of polynomial functions'],
  'sat-geo':     ['Apply the Pythagorean theorem and properties of special right triangles','Calculate area, surface area, and volume of standard solids','Use trigonometric ratios in right triangles','Convert between degrees and radians; apply arc length and sector area'],
  'sat-functions':['Evaluate function notation and interpret function composition','Identify transformations: translation, reflection, dilation','Determine domain and range from graphs and equations','Solve equations involving absolute value and piecewise functions'],
  'sat-stats':   ['Calculate and interpret mean, median, and spread measures','Read and draw inferences from tables, scatterplots, and bar charts','Distinguish between correlation and causation','Apply basic probability rules and expected value'],
  'igcse-algebra':['Expand, factorise, and simplify algebraic expressions','Solve linear and quadratic equations and simultaneous equations','Rearrange formulae and construct equations from word problems','Sketch and interpret straight-line and quadratic graphs'],
  'igcse-trig':  ['Apply SOHCAHTOA in right-angled triangles','Use the sine rule and cosine rule for non-right triangles','Calculate area of a triangle using ½ab sinC','Identify and apply bearings in trigonometric contexts'],
};

var _currentView    = window.CLIPSAT_TRACK || 'home';
var _currentChapter = window.CLIPSAT_CHAPTER_ID || '';
window._csCurrentView = _currentView;

/* ── B. Breadcrumb ── */
function _updateBreadcrumb(viewId, chapterId) {
  var bar      = document.getElementById('cs-breadcrumb');
  var bCourse  = document.getElementById('bc-course');
  var bChapter = document.getElementById('bc-chapter');
  var bSep     = bar && bar.querySelector('.bc-sep');
  if (!bar) return;
  if (!viewId || viewId === 'home') {
    bar.classList.add('bc-hidden');
    document.body.classList.add('view-home');
    return;
  }
  document.body.classList.remove('view-home');
  bar.classList.remove('bc-hidden');
  var isSSRTrackLink = Boolean(bCourse && bCourse.tagName === 'A' && viewId === window.CLIPSAT_TRACK);
  if (!isSSRTrackLink) {
    var meta = VIEW_META[viewId] || {label:viewId, board:''};
    if (meta.board) {
      bCourse.innerHTML = '<small style="opacity:.65;margin-right:5px;font-size:.68rem;letter-spacing:.12em;text-transform:uppercase">'
        + _esc(meta.board) + ' ›</small>' + _esc(meta.label);
    } else {
      bCourse.textContent = meta.label;
    }
  }
  if (chapterId) {
    var chEl = document.getElementById(chapterId);
    var h2   = chEl && chEl.querySelector('.chead h1, .chead h2');
    var nextTxt = h2 ? h2.textContent.trim() : '';
    if (nextTxt) bChapter.textContent = nextTxt;
    if (bChapter.textContent) {
      bChapter.style.display = ''; if (bSep) bSep.style.display = '';
    } else {
      bChapter.style.display = 'none'; if (bSep) bSep.style.display = 'none';
    }
  } else if (!(bChapter && bChapter.textContent && isSSRTrackLink)) {
    bChapter.style.display = 'none'; if (bSep) bSep.style.display = 'none';
  }
}

document.addEventListener('clipsat:view-change', function(ev) {
  var name = ev && ev.detail && (ev.detail.viewId || ev.detail.view);
  if (!name) return;
  _currentView = name; window._csCurrentView = name; _currentChapter = '';
  _updateBreadcrumb(name, '');
  document.body.classList.remove.apply(document.body.classList,
    Array.from(document.body.classList).filter(function(c){ return /^view-/.test(c); }));
  document.body.classList.add('view-' + name);
});

document.addEventListener('clipsat:chapter-change', function(ev) {
  var d = (ev && ev.detail) || {};
  var chId = d.chapterId || d.id, view = d.viewId || d.view;
  if (!chId) return;
  _currentChapter = chId;
  if (view) { _currentView = view; window._csCurrentView = view; }
  _updateBreadcrumb(_currentView, chId);
  setTimeout(function(){ _renderChapterTeacherMeta(chId, _currentView); }, 110);
});

/* ── C. Chapter objectives ── */
function _injectObjectives(forceRefresh) {
  document.querySelectorAll('section.chapter').forEach(function(sec) {
    var existing = sec.querySelector('.chapter-objectives');
    if (existing) {
      if (!forceRefresh) return;
      existing.remove();
    }
    var id    = sec.id;
    var items = [];
    var raw = sec.getAttribute('data-objectives');
    var arMap = window.CS_CHAPTER_OBJECTIVES_AR || null;
    var _arObj = (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar');
    if (raw && !(_arObj && arMap && arMap[id])) items = raw.split('|');
    else if (_arObj && arMap && arMap[id]) items = arMap[id];
    else if (CHAPTER_OBJECTIVES[id]) items = CHAPTER_OBJECTIVES[id];
    if (!items.length) return;
    var ul = document.createElement('ul');
    ul.className = 'chapter-objectives';
    items.forEach(function(txt) {
      var li = document.createElement('li'); li.textContent = txt.trim(); ul.appendChild(li);
    });
    var chead = sec.querySelector('.chead');
    if (chead && chead.nextSibling) sec.insertBefore(ul, chead.nextSibling);
    else if (chead) sec.appendChild(ul);
  });
}
document.addEventListener('clipsat:locale-changed', function(){ _injectObjectives(true); });

/* ── D. Difficulty pills ── */
function _upgradeDifficultyControls() {
  document.querySelectorAll('.ch-quiz-wrap').forEach(function(wrap, i) {
    if (wrap.querySelector('.cq-difficulty')) return;
    var lvlSelect = wrap.querySelector('.cq-level');
    var controls  = wrap.querySelector('.ch-quiz-controls') || wrap.querySelector('.ch-quiz-bar');
    if (!controls) return;
    if (lvlSelect && lvlSelect.closest('label')) lvlSelect.closest('label').style.display = 'none';
    else if (lvlSelect) lvlSelect.style.display = 'none';
    var chId = (wrap.closest('section') || {}).id || ('cq-' + i);
    var groupName = 'diff-' + chId;
    var pills = document.createElement('span');
    pills.className = 'cq-difficulty';
    var _arDiff = (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
      (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar');
    (_arDiff
      ? [{value:'all',label:'الكل'},{value:'Easy',label:'سهل'},{value:'Medium',label:'متوسط'},{value:'Hard',label:'صعب'}]
      : [{value:'all',label:'All'},{value:'Easy',label:'Easy'},{value:'Medium',label:'Medium'},{value:'Hard',label:'Hard'}])
    .forEach(function(opt) {
      var lbl   = document.createElement('label');
      var radio = document.createElement('input');
      radio.type = 'radio'; radio.name = groupName; radio.value = opt.value;
      if (opt.value === 'all') radio.checked = true;
      radio.addEventListener('change', function() {
        if (lvlSelect) lvlSelect.value = opt.value === 'all' ? 'all' : opt.value;
        wrap.setAttribute('data-diff', opt.value);
      });
      var span = document.createElement('span');
      span.className = 'diff-pill'; span.textContent = opt.label;
      lbl.appendChild(radio); lbl.appendChild(span); pills.appendChild(lbl);
    });
    var genBtn = controls.querySelector('.cq-btn, button[onclick]');
    if (genBtn) controls.insertBefore(pills, genBtn);
    else controls.appendChild(pills);
  });
}

/* Note: data-diff is applied directly inside window.genChapterQuiz (03-ai-chat-and-practice-quiz.js) */

/* ── E. Mobile rail ── */
function _setupMobileRail() {
  document.querySelectorAll('.view').forEach(function(view) {
    var body = view.querySelector('.wrap.calc-body, .calc-body');
    if (!body) return;
    var rail = body.querySelector('aside.rail');
    if (!rail || body.querySelector('#rail-toggle-btn')) return;
    var overlay = document.createElement('div');
    overlay.className = 'rail-overlay';
    overlay.addEventListener('click', closeRail);
    // Appended into the SAME container as `rail` (.wrap.calc-body), not
    // document.body: `.view.active` runs a fade-in animation touching
    // transform/opacity (see main.css's clipsat-fadein keyframes), and per
    // spec an animated transform/opacity creates a new stacking context +
    // containing block for fixed-position descendants for as long as the
    // animation's fill-mode ("both") persists — i.e. indefinitely. That
    // trapped `rail` (z-index 210, position:fixed, a descendant of the
    // animated <main>) underneath this overlay (z-index 200, but rooted at
    // the real document body, outside the trap): a tap on a chapter link
    // was hitting the overlay instead and just closing the menu — the menu
    // "did nothing" on mobile. Keeping both elements in the same stacking
    // context (both inside .wrap.calc-body) lets their existing z-index
    // values resolve correctly instead of fighting an ancestor's animation.
    body.appendChild(overlay);
    var btn = document.createElement('button');
    btn.id = 'rail-toggle-btn';
    btn.setAttribute('aria-expanded', 'false');
    var _isArRail = Boolean((window.CSItemLocale && window.CSItemLocale.isAr()) || (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')));
    btn.innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/></svg> <span class="rail-toggle-lbl">' + (_isArRail ? 'الفصول' : 'Chapters') + '</span>';
    function openRail()  { rail.classList.add('rail-open'); overlay.classList.add('open'); document.body.classList.add('cs-rail-open'); btn.setAttribute('aria-expanded','true'); }
    function closeRail() { rail.classList.remove('rail-open'); overlay.classList.remove('open'); document.body.classList.remove('cs-rail-open'); btn.setAttribute('aria-expanded','false'); }
    btn.addEventListener('click', function() {
      rail.classList.contains('rail-open') ? closeRail() : openRail();
    });
    rail.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeRail); });
    body.insertBefore(btn, body.firstChild);
  });
}

/* ── F. Teacher chapter meta panel ── */
function _renderChapterTeacherMeta(chId, viewId) {
  document.querySelectorAll('.tm-chapter-panel').forEach(function(el){ el.remove(); });
  if (!document.body.classList.contains('tm-on')) return;
  var key  = (viewId||_currentView) + '/' + chId;
  var chEl = document.getElementById(chId); if (!chEl) return;
  var meta = CHAPTER_META[key];
  if (!meta) {
    var kEl = chEl.querySelector('.chead .k, .chead .tag, [class*="-domain-tag"] strong, [class*="-tag"] strong');
    var qw  = chEl.querySelector('.ch-quiz-wrap[data-quiz-domains]');
    var hEl = chEl.querySelector('.chead h2, .chead h1');
    var domTxt = kEl ? kEl.textContent.replace(/[·•].*$/, '').trim() : (qw ? (qw.getAttribute('data-quiz-domains') || '').split('|')[0].trim() : 'Core Curriculum');
    var topTxt = hEl ? hEl.textContent.replace(/^[^a-zA-Z\u0600-\u06FF]+/, '').trim() : chId;
    meta = { domain: domTxt || 'Core Curriculum', topic: topTxt || chId, diff: 'All' };
  }
  var vm   = VIEW_META[viewId||_currentView] || {};
  var panel = document.createElement('div');
  panel.className = 'tm-chapter-panel';
  panel.innerHTML =
    '<strong style="color:var(--amber-700);letter-spacing:.08em;text-transform:uppercase;font-size:10px;font-family:var(--sans)">Teacher</strong>' +
    '<span class="tm-tag">'+ _esc(vm.board||viewId) +'</span>' +
    '<span class="tm-tag">'+ _esc(meta.domain) +'</span>' +
    '<span style="font-family:var(--sans)">'+ _esc(meta.topic) +'</span>' +
    '<span class="tm-tag tm-diff-'+(meta.diff||'').toLowerCase()+'">'+ _esc(meta.diff) +'</span>';
  var chead = chEl.querySelector('.chead');
  if (chead) chead.insertAdjacentElement('afterend', panel);
}

/* window.TeacherMode (20b-teacher-mode.js, Plan 5 Phase 5.015) is lazy-loaded
   on demand, not present in the eager bundle this file ships in — so this
   decoration can't just run once at this file's own load time the way it
   used to (TeacherMode would never be here yet). Exposed as a named,
   idempotent function instead: called once below (a no-op today, kept for
   robustness if TeacherMode is ever eager again), and called a second time
   by the lazy-loader (08b-teacher-mode-loader.js) right after TeacherMode's
   script finishes loading — that's the real trigger path now. */
function _onTeacherModeStateChange(isOn) {
  document.body.classList.toggle('tm-on', isOn);
  var btn = document.getElementById('teacherModeBtn');
  if (btn) btn.classList.toggle('tm-active', isOn);
  if (isOn) _renderChapterTeacherMeta(_currentChapter, _currentView);
  else document.querySelectorAll('.tm-chapter-panel').forEach(function(el){ el.remove(); });
}
document.addEventListener('clipsat:teacher-mode-change', function(ev) {
  var active = ev && ev.detail && typeof ev.detail.active === 'boolean'
    ? ev.detail.active
    : !!(window.TeacherMode && window.TeacherMode.isActive && window.TeacherMode.isActive());
  _onTeacherModeStateChange(active);
});
function _applyTeacherModeDecoration() {
  if (!window.TeacherMode) return;
  var isOn = !!(window.TeacherMode.isActive && window.TeacherMode.isActive());
  if (isOn) _onTeacherModeStateChange(true);
}
window._applyTeacherModeDecoration = _applyTeacherModeDecoration;
_applyTeacherModeDecoration();

/* ── G. Topic search ── */
/* ── Topic search index — built from DOM at load time so ALL chapters appear ──
   On the multi-page build, this page's DOM only ever contains its OWN
   <main id="view-X"> — a student on /sat/ can't have /calculus/'s chapters
   in the document to scan. window.SEARCH_CHAPTER_INDEX (injected by build.js,
   which is the only place in the pipeline that sees all 21 tracks' raw HTML
   at once) supplies the complete cross-track list; the DOM scan below still
   runs as a belt-and-suspenders fallback for the current page. */
var SEARCH_INDEX = [];
(function _buildIdx(){
  function _run(){
    var idx=[], seen={};
    /* Precomputed, build-time-complete chapter index across all tracks */
    (window.SEARCH_CHAPTER_INDEX||[]).forEach(function(e){
      var dk = e.view + ':' + e.chapter;
      if(seen[dk]) return;
      seen[dk]=1;
      var vm=(window.VIEW_META&&VIEW_META[e.view])||{};
      var tags=[e.view,vm.label||'',vm.board||'',e.title,e.titleAr||'',e.chapter].concat(e.keywords||[]).map(function(t){return String(t||'').toLowerCase();});
      idx.push({title:e.title,titleAr:e.titleAr||'',url:e.url||('/'+e.view+'/'+e.chapter+'/'),sub:vm.label||e.view,board:vm.board||'',view:e.view,chapter:e.chapter,
        keywords:e.keywords||[],tags:tags});
    });
    /* Primary: scan nav rail links (has real chapter titles + view context) */
    document.querySelectorAll('.view').forEach(function(viewEl){
      var vid=viewEl.id.replace(/^view-/,'');
      var vm=(window.VIEW_META&&VIEW_META[vid])||{};
      viewEl.querySelectorAll('a[data-target]').forEach(function(a){
        var chId=a.getAttribute('data-target');
        if(!chId||seen[vid+':'+chId]) return;
        seen[vid+':'+chId]=1;
        var clone=a.cloneNode(true);
        var ns=clone.querySelector('.num,.ch-num,.number,.accuracy-badge');
        if(ns) ns.remove();
        var title=clone.textContent.replace(/[✓●☆★🔒🔓]/g,'').trim();
        if(!title||title.length<2) return;
        idx.push({title:title,sub:vm.label||vid,board:vm.board||'',view:vid,chapter:chId,
          tags:[vid,vm.label||'',vm.board||'',title,chId].map(function(t){return t.toLowerCase();})});
      });
    });
    /* Fallback: scan section.chapter elements if rail scan was too sparse */
    if(idx.length<20){
      document.querySelectorAll('section.chapter[id]').forEach(function(sec){
        var chId=sec.id; if(seen[chId]) return;
        var viewEl=sec.closest('.view'); if(!viewEl) return;
        var vid=viewEl.id.replace(/^view-/,'');
        var vm=(window.VIEW_META&&VIEW_META[vid])||{};
        var h=sec.querySelector('h2,h3,.ch-title');
        var title=h?h.textContent.trim():chId.replace(/-/g,' ');
        idx.push({title:title,sub:vm.label||vid,board:vm.board||'',view:vid,chapter:chId,
          tags:[vid,vm.label||'',vm.board||'',title,chId].map(function(t){return t.toLowerCase();})});
      });
    }
    /* Also add course-level entries (e.g. "Calculus" navigates to view) */
    Object.keys(VIEW_META||{}).forEach(function(vid){
      if(vid==='home') return;
      var vm=VIEW_META[vid];
      idx.push({title:vm.label||vid,sub:'Course — '+(vm.board||''),board:vm.board||'',
        view:vid,chapter:'',
        tags:[vid,vm.label||'',vm.board||''].map(function(t){return t.toLowerCase();})});
    });
    SEARCH_INDEX=idx;
    console.log('[CSSearch] index built: '+idx.length+' entries');
  }
  _buildSearchIndex=_run;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',_run);
  else _run();
}());
/* The cross-track chapter index (window.SEARCH_CHAPTER_INDEX, ~70KB) ships as
   public/js/search-index.js and loads the first time the search box is used (ADR 0044).
   Until then the index holds this page's own chapters (the rail scan above) and every
   course; once the file arrives the index is rebuilt and the current query re-run. */
var _buildSearchIndex, _searchIdxPromise=null; /* _buildSearchIndex is set by _buildIdx above */
function _ensureSearchIndex(){
  if(window.SEARCH_CHAPTER_INDEX && window.SEARCH_CHAPTER_INDEX.length){
    if(_buildSearchIndex && SEARCH_INDEX.length < window.SEARCH_CHAPTER_INDEX.length) _buildSearchIndex();
    return Promise.resolve(true);
  }
  if(_searchIdxPromise) return _searchIdxPromise;
  _searchIdxPromise=new Promise(function(resolve){
    var s=document.createElement('script');
    s.src='/js/search-index.js?v=20261223f';
    s.onload=function(){ if(_buildSearchIndex) _buildSearchIndex(); resolve(true); };
    s.onerror=function(){ _searchIdxPromise=null; resolve(false); };
    document.head.appendChild(s);
  });
  return _searchIdxPromise;
}
/* CSAssign (assignments) and CSReport (progress reports) are reachable only from Teacher
   Mode's panel, so they ship inside public/js/teacher-mode.js (22b-assign-report.js,
   ADR 0043). CSAssign's course list reads VIEW_META through window.CSViewMeta. */
window.CSViewMeta = VIEW_META;


window.CSSearch = {
  _q:'',_active:-1,
  /* Diacritic/punctuation-insensitive matching — a query like "hopital" (no
     accent, no apostrophe — how most people actually type it on a plain
     keyboard) used to return nothing for content indexed as "L'Hôpital's
     Rule", even though that content exists and is indexed under that exact
     accented keyword. NFD-decomposing and stripping combining marks folds
     ô→o, é→e, etc.; stripping the apostrophe separately handles
     "l'hopital"/"lhopital" both landing on the same comparable string.
     Applied identically to the query and every indexed field being
     compared against it, so it's purely a matching-time normalization —
     display text (item.title etc.) is untouched, still shows "L'Hôpital's
     Rule" properly accented in the results. */
  _norm:function(s){
    return String(s||'')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g,'')
      .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
      .replace(/[أإآ]/g,'ا')
      .replace(/ة/g,'ه')
      .replace(/ى/g,'ي')
      .replace(/['’]/g,'')
      .toLowerCase()
      .replace(/\s+/g,' ')
      .trim();
  },
  _stemEn:function(tok){
    if(/^[a-z]{4,}ies$/.test(tok)) return tok.slice(0,-3)+'y';
    if(/^[a-z]{4,}(ch|sh|x|z|s)es$/.test(tok)) return tok.slice(0,-2);
    if(/^[a-z]{4,}s$/.test(tok) && !/ss$/.test(tok)) return tok.slice(0,-1);
    return tok;
  },
  _tokens:function(s){
    var self=this;
    return this._norm(s).split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean).map(function(t){
      if(/^[\u0627][\u0644].{2,}$/.test(t)) return t.slice(2);
      return self._stemEn(t);
    });
  },
  ensureIndex:function(){ return _ensureSearchIndex(); },
  search:function(val, limit){
    var self=this, norm=this._norm;
    var q=norm(val);
    if(!q||q.length<2) return {items:[],total:0,fuzzy:false};
    var qToks=this._tokens(q);
    var qStem=qToks.join(' ');
    var qRe;
    try { qRe = new RegExp('\\b' + q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')); } catch(e) { qRe = null; }
    function score(item){
      var title = norm(item.title), titleAr = norm(item.titleAr||''), s = 0;
      if (title === q || (titleAr && titleAr === q)) s = 120;
      else if (title.indexOf(q) === 0 || (titleAr && titleAr.indexOf(q) === 0)) s = 95;
      else if (qRe && qRe.test(title)) s = 78;
      else if (title.indexOf(q) !== -1 || (titleAr && titleAr.indexOf(q) !== -1)) s = 62;
      var kws = item.keywords||[];
      for(var ki=0;ki<kws.length;ki++){
        var kn=norm(kws[ki]);
        if(kn===q) s=Math.max(s,68);
        else if(kn.indexOf(q)===0) s=Math.max(s,56);
        else if(kn.indexOf(q)!==-1) s=Math.max(s,40);
      }
      if (qStem && qStem !== q) {
        if (title.indexOf(qStem) !== -1) s = Math.max(s, 58);
        else if (kws.some(function(k){ return norm(k).indexOf(qStem) !== -1; })) s = Math.max(s, 36);
      }
      if (item.sub && norm(item.sub).indexOf(q) !== -1) s = Math.max(s, 22);
      if (!s && item.tags && item.tags.some(function(t){ return norm(t).indexOf(q) !== -1; })) s = 14;
      if (qToks.length > 1) {
        var hay = norm([item.title, item.titleAr||'', item.sub||'', item.board||'', (kws||[]).join(' ')].join(' '));
        var hayStem = self._tokens(hay).join(' ');
        var allHit = qToks.every(function(tk){ return hay.indexOf(tk) !== -1 || hayStem.indexOf(tk) !== -1; });
        if (allHit) s = Math.max(s, 52 + Math.min(20, qToks.length * 4));
      }
      return s;
    }
    var ranked = SEARCH_INDEX.map(function(item){ return {item:item, score:score(item)}; })
      .filter(function(x){ return x.score > 0; });
    var vocab = window.CSGlossary && window.CSGlossary.vocab;
    if(vocab && q.length >= 2){
      Object.keys(vocab).forEach(function(k){
        var v = vocab[k];
        var kn = norm(k), an = norm(v.ar||'');
        var gs = 0;
        if(kn===q||an===q) gs=50;
        else if(kn.indexOf(q)===0||(an&&an.indexOf(q)===0)) gs=38;
        else if(kn.indexOf(q)!==-1||(an&&an.indexOf(q)!==-1)) gs=26;
        else if(qStem && kn.indexOf(qStem)!==-1) gs=24;
        if(gs>0){
          ranked.push({score:gs, item:{title:k, titleAr:v.ar||'', sub:'Glossary', board:'DICT', view:'__glossary__', chapter:k, url:'', keywords:[]}});
        }
      });
    }
    ranked.sort(function(a,b){ return b.score - a.score; });
    var total = ranked.length;
    var cap = limit || 40;
    var items = ranked.slice(0, cap).map(function(x){ return x.item; });
    var fuzzy = false;
    if (!items.length) {
      items = this._fuzzyMatches(q);
      total = items.length;
      fuzzy = items.length > 0;
    }
    return {items:items, total:total, fuzzy:fuzzy};
  },
  /* Plain iterative Levenshtein (single-row DP) -- short strings only
     (index words, not whole titles), so the O(len_a*len_b) cost per
     comparison is trivial; see _fuzzyMatches for why this only ever runs
     on an otherwise-empty result set, not on every keystroke. */
  _editDistance:function(a,b){
    var m=a.length, n=b.length;
    if(!m) return n; if(!n) return m;
    var prev=[], cur=[], i, j, cost;
    for(j=0;j<=n;j++) prev[j]=j;
    for(i=1;i<=m;i++){
      cur[0]=i;
      for(j=1;j<=n;j++){
        cost = a.charAt(i-1)===b.charAt(j-1) ? 0 : 1;
        cur[j]=Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+cost);
      }
      prev=cur.slice();
    }
    return prev[n];
  },
  /* Typo-tolerant fallback for an otherwise-empty result set (e.g.
     "quadratik"/"quadractic" for "Quadratic Functions") -- deliberately
     NOT blended into the main score()/substring pass below: it only ever
     runs once that pass has already found nothing, so a good exact/
     prefix/substring match is never outranked or diluted by a fuzzy one,
     and the per-keystroke cost of scanning every index word stays off the
     common "results already found" path. Threshold scales with word
     length -- the same 1-edit/2-edit split Elasticsearch's fuzzy "AUTO"
     uses -- so a short query like "trig" can't fuzzy-match half the
     index. */
  _fuzzyMatches:function(q){
    var self=this, norm=this._norm;
    var maxDist = q.length<=5 ? 1 : 2;
    var results=[];
    SEARCH_INDEX.forEach(function(item){
      var words = norm(item.title).split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean);
      if (item.titleAr) words = words.concat(norm(item.titleAr).split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean));
      (item.keywords||[]).forEach(function(k){
        words = words.concat(norm(k).split(/[^a-z0-9\u0600-\u06FF]+/).filter(Boolean));
      });
      var best = null;
      words.forEach(function(w){
        if(Math.abs(w.length-q.length) > maxDist) return;
        var d = self._editDistance(q, w);
        if(d<=maxDist && (best===null || d<best)) best=d;
      });
      if(best!==null) results.push({item:item, dist:best});
    });
    return results.sort(function(a,b){ return a.dist-b.dist; }).slice(0,5).map(function(x){ return x.item; });
  },
  _isArUi:function(){
    return (window.CLIPSAT_LOCALE === 'ar') || (document.documentElement.dir === 'rtl') || (window.i18n && window.i18n.getLocale && window.i18n.getLocale() === 'ar');
  },
  _positionDropdown:function(res, isArUi){
    /* Position as fixed so nav overflow:hidden can't clip it, clamped inside viewport */
    var _inp=document.getElementById('topic-search');
    if(_inp){
      var _r=_inp.getBoundingClientRect();
      var _w=Math.min(460, Math.max(300, Math.round(_r.width + 120)), Math.max(240, window.innerWidth - 24));
      var _left=isArUi ? Math.round(_r.right - _w) : Math.round(_r.left);
      _left=Math.max(12, Math.min(_left, window.innerWidth - _w - 12));
      res.style.cssText='position:fixed!important;top:'+(Math.round(_r.bottom)+4)+'px;left:'+_left+'px;width:'+_w+'px;max-height:min(68vh,520px);overflow-y:auto;overscroll-behavior:contain;z-index:9999';
    }
    res.classList.add('open');
  },
  _renderEmptyOverview:function(res, isArUi){
    var st = (typeof window !== 'undefined' && window.CLIPSAT_STATS) ? window.CLIPSAT_STATS : {};
    var nTrk = st.tracks != null ? st.tracks : 63;
    var nCh = st.chapters != null ? st.chapters : 571;
    var nQ = st.questions || '95,935';
    var nAct = st.activities || '5,714';
    var statsHtml = isArUi
      ? ('<strong>' + _esc(nTrk) + '</strong> مسارًا · <strong>' + _esc(nCh) + '</strong> فصلًا · <strong>' + _esc(nQ) + '</strong> سؤالًا موثقًا · <strong>' + _esc(nAct) + '</strong> نشاطًا')
      : ('<strong>' + _esc(nTrk) + '</strong> Tracks · <strong>' + _esc(nCh) + '</strong> Chapters · <strong>' + _esc(nQ) + '</strong> Verified Questions · <strong>' + _esc(nAct) + '</strong> Activities');
    var hintHtml = isArUi
      ? 'اكتب حرفين على الأقل للبحث في الدروس والقوانين والقاموس، أو انتقل مباشرة:'
      : 'Type 2+ characters to search lessons, formulas &amp; glossary, or jump directly:';
    var quick = [
      { id: 'sat', code: 'SAT', en: 'Digital SAT Math', ar: 'SAT الرقمي — رياضيات', subEn: '11 chapters · Desmos & SPR', subAr: '11 فصلًا · Desmos ومسائل حرة' },
      { id: 'satrw', code: 'SAT-RW', en: 'Digital SAT Reading & Writing', ar: 'SAT الرقمي — قراءة وكتابة', subEn: '8 chapters · Easy / Medium / Hard CBT', subAr: '8 فصول · اختبارات CBT متدرجة' },
      { id: 'qudrat', code: 'QUDRAT', en: 'GAT Qudrat (Quantitative)', ar: 'القدرات العامة (كمي)', subEn: '9 chapters · 7 Books & 40s/Q CBT', subAr: '9 فصول · 7 كتب وسباقات 40 ث/سؤال' },
      { id: 'tahsili', code: 'TAHSILI', en: 'SAAT Tahsili Math', ar: 'التحصيلي — رياضيات', subEn: '10 chapters · 4 Parts & 25-Min Sprint', subAr: '10 فصول · 4 أجزاء وسباق 25 دقيقة' },
      { id: 'apush', code: 'APUSH', en: 'AP U.S. History', ar: 'تاريخ الولايات المتحدة AP', subEn: '9 periods (1491–Present) · SAQ/DBQ/LEQ', subAr: '9 فترات تاريخية (1491–الحاضر)' },
      { id: 'igcse', code: '0580', en: 'Cambridge IGCSE 0580', ar: 'كامبريدج IGCSE 0580', subEn: '10 chapters · Core & Extended P1–P4', subAr: '10 فصول · الأساسي والممتد P1–P4' },
      { id: 'aqao', code: 'AQA-O', en: 'GCE AQA O/GCSE Math', ar: 'رياضيات AQA GCSE / IGCSE', subEn: '8300 · 9260 · 9233', subAr: '8300 و9260 و9233' },
      { id: 'aqaas', code: 'AQA-AS', en: 'GCE AQA AS Math', ar: 'رياضيات AQA AS', subEn: '7356 · 9660 · 9760 AS', subAr: '7356 و9660 و9760 AS' },
      { id: 'aqaa2', code: 'AQA-A2', en: 'GCE AQA A2 Math', ar: 'رياضيات AQA A2', subEn: '7357 · 9660 · 9760 A2', subAr: '7357 و9660 و9760 A2' },
      { id: 'calculus', code: 'CALC', en: 'Calculus', ar: 'التفاضل والتكامل', subEn: '16 chapters · Interactive Explorers', subAr: '16 فصلًا · مستكشفات تفاعلية' }
    ];
    res.innerHTML = ''
      + '<div class="ts-stats-hdr">'
      +   '<div class="ts-stats-line">' + statsHtml + '</div>'
      +   '<div class="ts-stats-sub">' + hintHtml + '</div>'
      + '</div>'
      + quick.map(function(q){
          return '<div class="ts-item" onclick="window.CSSearch.go(\'' + q.id + '\',\'\',\'/' + q.id + '/\')" role="option" tabindex="0">'
            + '<span class="ts-item-title"><span class="ts-item-tag">' + _esc(q.code) + '</span>' + _esc(isArUi ? q.ar : q.en) + '</span>'
            + '<span class="ts-item-meta">' + _esc(isArUi ? q.subAr : q.subEn) + '</span>'
            + '</div>';
        }).join('');
    this._positionDropdown(res, isArUi);
  },
  onFocus:function(val){
    var self=this;
    if(!window.SEARCH_CHAPTER_INDEX || !window.SEARCH_CHAPTER_INDEX.length){
      _ensureSearchIndex().then(function(ok){
        var inp=document.getElementById('topic-search');
        if(ok&&inp&&inp.value.trim().length>=2) self.onInput(inp.value);
      });
    }
    var trimmed = (val || '').trim();
    if (trimmed.length >= 2) {
      this.onInput(val);
      return;
    }
    this._active = -1;
    var res = document.getElementById('topic-search-results'); if (!res) return;
    this._renderEmptyOverview(res, this._isArUi());
  },
  onInput:function(val){
    var self=this;
    if(!window.SEARCH_CHAPTER_INDEX || !window.SEARCH_CHAPTER_INDEX.length){
      _ensureSearchIndex().then(function(ok){
        var inp=document.getElementById('topic-search');
        if(ok&&inp&&inp.value.trim().length>=2) self.onInput(inp.value);
      });
    }
    this._active=-1;
    this._q = this._norm((val||'').trim());
    var res = document.getElementById('topic-search-results'); if (!res) return;
    var isArUi = this._isArUi();
    if (!this._q || this._q.length < 2) {
      var inpEl = document.getElementById('topic-search');
      if (inpEl && document.activeElement === inpEl) {
        this._renderEmptyOverview(res, isArUi);
      } else {
        this.close();
      }
      return;
    }
    var out = this.search(val, 40);
    var matches = out.items, total = out.total, fuzzy = out.fuzzy;
    if (!matches.length) {
      res.innerHTML = '<div class="ts-item"><span class="ts-item-title" style="color:var(--text-3)">' + (isArUi ? 'لا توجد نتائج — جرّب مصطلحاً آخر' : 'No results — try another term') + '</span></div>';
    } else {
      var hdr = fuzzy
        ? '<div class="ts-fuzzy-hint" style="padding:6px 12px;font-size:.76rem;font-style:italic;color:var(--text-3)">' + (isArUi ? 'نتائج قريبة لـ “'+_esc(val)+'”' : 'Showing close matches for “'+_esc(val)+'”') + '</div>'
        : '<div class="ts-count-hdr" style="padding:6px 12px;font-size:.74rem;font-weight:700;color:var(--muted,#64748b);border-bottom:1px solid var(--border,#e2e8f0)">' + (isArUi ? (total + ' نتيجة' + (total > matches.length ? ' (عرض أول ' + matches.length + ')' : '')) : (total + ' match' + (total === 1 ? '' : 'es') + (total > matches.length ? ' (showing top ' + matches.length + ')' : ''))) + '</div>';
      res.innerHTML = hdr
        + matches.map(function(m){
        var dispTitle = (isArUi && m.titleAr) ? m.titleAr : m.title;
        var safeCh = String(m.chapter||'').replace(/'/g,"\\'");
        var safeUrl = String(m.url||'').replace(/'/g,"\\'");
        var subLbl = m.view==='__glossary__' ? (isArUi ? 'القاموس الرياضي' : 'Math Glossary') : m.sub;
        return '<div class="ts-item" onclick="window.CSSearch.go(\''+m.view+'\',\''+safeCh+'\',\''+safeUrl+'\')" role="option" tabindex="0">' +
          '<span class="ts-item-title"><span class="ts-item-tag">'+_esc(m.board||m.view)+'</span>'+_esc(dispTitle)+'</span>' +
          '<span class="ts-item-meta">'+_esc(subLbl)+'</span></div>';
      }).join('');
    }
    this._positionDropdown(res, isArUi);
  },
  onKey:function(e){
    if(e.key==='Escape'){this.close();var inp=document.getElementById('topic-search');if(inp)inp.blur();return;}
    var items=document.querySelectorAll('#topic-search-results .ts-item');
    if(e.key==='ArrowDown'){
      e.preventDefault();
      this._active=Math.min(this._active+1,items.length-1);
      var self=this;
      items.forEach(function(el,i){el.classList.toggle('active',i===self._active);});
      return;
    }
    if(e.key==='ArrowUp'){
      e.preventDefault();
      this._active=Math.max(this._active-1,-1);
      var self=this;
      items.forEach(function(el,i){el.classList.toggle('active',i===self._active);});
      return;
    }
    if(e.key==='Enter'){
      var act=document.querySelector('#topic-search-results .ts-item.active')||document.querySelector('#topic-search-results .ts-item');
      if(act) act.click();
      return;
    }
  },
  close:function(){
    var res=document.getElementById('topic-search-results'); if(res) res.classList.remove('open');
  },
  go:function(viewId, chapterId, itemUrl){
    this.close();
    var inp=document.getElementById('topic-search'); if(inp) inp.value='';
    if(viewId === '__glossary__'){
      if(window.openGlossaryModal) window.openGlossaryModal();
      var gInp=document.getElementById('glossarySearchInput');
      if(gInp && chapterId){ gInp.value=chapterId; if(window.CSGlossary) window.CSGlossary.render(chapterId); }
      return;
    }
    var isAr = (window.CLIPSAT_LOCALE === 'ar');
    if(chapterId && document.getElementById(chapterId) && window.goChapter){
      window.goChapter(chapterId, viewId);
      return;
    }
    if(itemUrl){
      window.location.href = isAr ? ('/ar' + itemUrl) : itemUrl;
      return;
    }
    if(chapterId){
      window.location.href = (isAr ? '/ar/' : '/') + viewId + '/' + encodeURIComponent(chapterId) + '/';
      return;
    }
    if(window.showView) window.showView(viewId);
  }
};

/* ── H. Lazy initialisation ── */
var _lazyInitted = {};
function _lazyInitChapter(sec) {
  sec.querySelectorAll('canvas[data-lazy-init]').forEach(function(c){
    if (_lazyInitted[c.id]) return;
    _lazyInitted[c.id] = true;
    var fn = window[c.getAttribute('data-lazy-init')];
    if (typeof fn === 'function') try{ fn(c); }catch(e){ console.warn('LazyInit:',c.id,e); }
  });
  if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([sec]).catch(function(){});
}
(function(){
  var mo = new MutationObserver(function(muts){
    muts.forEach(function(m){
      if (m.type==='attributes' && m.attributeName==='class') {
        var el=m.target;
        if (el.classList.contains('chapter') && el.classList.contains('ch-active')) _lazyInitChapter(el);
      }
    });
  });
  document.querySelectorAll('.chapter').forEach(function(c){ mo.observe(c,{attributes:true,attributeFilter:['class']}); });
}());

/* ── Utility ── */
function _esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

/* ── Boot ── */
function _boot(){
  _injectObjectives();
  _upgradeDifficultyControls();
  _setupMobileRail();
  var hash = location.hash.replace('#','');
  /* Skip entirely while an OAuth redirect's hash (access_token=...&...) is
     still present and unprocessed — this used to run unconditionally and
     pass the raw hash straight into _updateBreadcrumb(), which (since it
     doesn't match any real view id) fell through to displaying it
     VERBATIM as page text (the breadcrumb's course-name field) — the
     actual access/refresh tokens rendered right into the page, visible
     and selectable. Confirmed live. Same guard reasoning as showView()
     above: Supabase's client needs this hash intact to establish the
     session; cloud-sync.js's SIGNED_IN handler triggers a real
     showView()/breadcrumb update once it's done with it. */
  if (hash.indexOf('access_token=')!==-1) { /* no-op: leave body classes/breadcrumb alone until sign-in settles */ }
  else if (hash && hash !== 'home') {
    /* Same bug, smaller version: goChapter() leaves the URL as
       #view/track/chapterId (see its own history.replaceState call), so a
       reload or back/forward navigation lands here with that COMPOUND hash
       still in place. Passing it to _updateBreadcrumb() whole hits the
       exact same "unknown view id" fallback as the access_token case above
       — it doesn't crash, but VIEW_META[viewId] misses and the fallback
       {label:viewId} briefly renders the raw hash string itself
       ("view/calculus/ch-foundations") as breadcrumb text, and the
       body class becomes the equally-meaningless "view-view/calculus/...".
       Parse out just the view id first, matching how init() already
       parses this exact hash shape a few hundred lines up. */
    var _hashViewId = hash;
    var _hashParts = hash.split('/');
    if (_hashParts[0] === 'view' && _hashParts[1]) _hashViewId = _hashParts[1];
    _updateBreadcrumb(_hashViewId,'');
    document.body.classList.add('view-'+_hashViewId);
  } else if (window.CLIPSAT_TRACK && window.CLIPSAT_TRACK !== 'home') {
    _updateBreadcrumb(window.CLIPSAT_TRACK, window.CLIPSAT_CHAPTER_ID || '');
    document.body.classList.add('view-' + window.CLIPSAT_TRACK);
  } else {
    document.body.classList.add('view-home');
  }
  // Refresh chapter controls on discrete navigation/quiz events (zero subtree MutationObserver)
  var _bootRefreshTimer = null;
  function _scheduleChapterEnhancements() {
    if (_bootRefreshTimer) clearTimeout(_bootRefreshTimer);
    _bootRefreshTimer = setTimeout(function(){
      _bootRefreshTimer = null;
      _injectObjectives();
      _upgradeDifficultyControls();
    }, 60);
  }
  document.addEventListener('clipsat:chapter-change', _scheduleChapterEnhancements);
  document.addEventListener('clipsat:view-change', _scheduleChapterEnhancements);
  document.addEventListener('clipsat:quiz-ready', _scheduleChapterEnhancements);
}

if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',_boot);
else _boot();

}()); /* end ClipSAT UX v5.1 */

/* ══ Interactive Activities Engine (CSInteractive) ════════════════ */
