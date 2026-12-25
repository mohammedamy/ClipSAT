document.addEventListener('click',function(e){
    var nl=document.getElementById('navlinks');
    var mb=document.getElementById('menuBtn');
    if(!nl||!mb) return;
    if(nl.classList.contains('open')&&!nl.contains(e.target)&&!mb.contains(e.target)){
      nl.classList.remove('open');
      mb.setAttribute('aria-expanded','false');
      mb.innerHTML='&#9776; Menu';
    }
  });
  window.navSelectChange = function(sel){
      var v = typeof sel === 'string' ? sel : (sel && sel.value);
      if(v && window.showView){
        if(v === 'home') window.showView('home');
        else window.showView(v);
      }
    };
  window.shareToClassroom = function(){
    var track = window.CLIPSAT_TRACK || 'home';
    var url = 'https://clipsat.org' + (track === 'home' ? '/' : '/' + track + '/');
    var title = document.title || 'ClipSAT';
    var shareUrl = 'https://classroom.google.com/share?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title);
    window.open(shareUrl, '_blank', 'noopener,noreferrer,width=650,height=550');
  };

/* Splash screen removed (product decision, 2026-08-20 — also closed out the
   CLS 0.535 finding in docs/DECISIONS/0024, since the splash settling was
   what Lighthouse's fresh-profile runs were measuring). See git history
   before this commit for the old 3D-hyperspace intro implementation. */

/* ─────────────────────────────────────────────── */

/* ═══════════════════════════════════════════════
   ClipSAT FEATURES v2 — Dark Mode, Search, Progress,
   Mistake Log, Exam Timer, Formula Sidebar, PWA
═══════════════════════════════════════════════ */

/* ── DARK MODE ── */
(function(){
  var btn = document.getElementById('dmToggle');
  function applyDark(on){
    document.body.classList.toggle('dark', on);
    document.documentElement.setAttribute('data-theme', on ? 'dark' : 'light');
    if(btn){
      btn.innerHTML = on
        ? '<svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-sun"/></svg>'
        : '<svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-moon"/></svg>';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    localStorage.setItem('clipsat_dark', on ? '1' : '0');
    /* The canvas "Explorer" graphs (hero, polar rose, Riemann sums, …) cache
       their grid/curve colors in JS vars rather than re-reading CSS each
       frame, so toggling here — or applying a saved preference on load,
       below — wouldn't otherwise repaint them; CSPlotRefresh() re-reads the
       theme's CSS custom properties and redraws every widget that's already
       been drawn at least once. */
    if(window.CSPlotRefresh) window.CSPlotRefresh();
  }
  var saved = localStorage.getItem('clipsat_dark');
  if(saved === '1' || (saved === null && window.matchMedia('(prefers-color-scheme:dark)').matches)) applyDark(true);
  if(btn) btn.addEventListener('click', function(){ applyDark(!document.body.classList.contains('dark')); });
})();

/* ── TEXT SIZE (Pillar 4 MVP: "adjustable text size … site-wide") ── */
(function(){
  var STEPS = ['', 'fs-lg', 'fs-xl'];
  var LABELS = ['A', 'A+', 'A++'];
  var btn = document.getElementById('fsToggle');
  function applyStep(i){
    STEPS.forEach(function(c){ if(c) document.documentElement.classList.remove(c); });
    if(STEPS[i]) document.documentElement.classList.add(STEPS[i]);
    if(btn){
      btn.textContent = LABELS[i];
      btn.setAttribute('aria-label', LABELS[i] + ' — Adjust text size');
    }
    try { localStorage.setItem('clipsat_fs', String(i)); } catch(e){}
  }
  var saved = 0;
  try { saved = parseInt(localStorage.getItem('clipsat_fs'), 10); } catch(e){}
  var idx = (saved >= 0 && saved < STEPS.length) ? saved : 0;
  applyStep(idx);
  if(btn) btn.addEventListener('click', function(){ idx = (idx + 1) % STEPS.length; applyStep(idx); });
})();

/* ── HIGH CONTRAST (Pillar 4 MVP: "high-contrast theme toggle site-wide") ── */
(function(){
  var btn = document.getElementById('hcToggle');
  function applyHC(on){
    document.body.classList.toggle('hc', on);
    if(btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem('clipsat_hc', on ? '1' : '0'); } catch(e){}
  }
  var initHc = false;
  try { initHc = localStorage.getItem('clipsat_hc') === '1'; } catch(e){}
  applyHC(initHc);
  if(btn) btn.addEventListener('click', function(){ applyHC(!document.body.classList.contains('hc')); });
})();

/* ── STICKY READING PROGRESS BAR (WP-27) ── */
(function(){
  var bar = document.getElementById('csReadingProgressBar');
  if(!bar) return;
  var ticking = false;
  function updateReadingProgress(){
    ticking = false;
    if(document.documentElement.classList.contains('device-tv') && window.CSTvNav && window.CSTvNav.updateProgress){
      window.CSTvNav.updateProgress();
      return;
    }
    var docEl = document.documentElement;
    var scrollTop = window.scrollY || docEl.scrollTop || 0;
    var maxScroll = Math.max(1, (docEl.scrollHeight || 0) - (window.innerHeight || 0));
    var pct = Math.max(0, Math.min(100, (scrollTop / maxScroll) * 100));
    bar.style.width = pct.toFixed(1) + '%';
  }
  window.addEventListener('scroll', function(){
    if(!ticking){
      ticking = true;
      window.requestAnimationFrame(updateReadingProgress);
    }
  }, { passive: true });
  document.addEventListener('clipsat:chapter-change', updateReadingProgress);
  document.addEventListener('clipsat:view-change', updateReadingProgress);
})();

/* ── PROGRESS TRACKING (only marks tracks with real quiz/CBT/SRS progress) ── */
(function(){
  var visited = {};
  try { visited = JSON.parse(localStorage.getItem('clipsat_visited')||'{}') || {}; } catch(e){}
  var CANONICAL_TRACKS = {
    calculus:1,algebra:1,apab:1,apbc:1,igcse:1,igcsebio:1,asbio:1,a2bio:1,alg2:1,geo:1,qudrat:1,tahsili:1,tahphys:1,tahchem:1,tahbio:1,
    sat:1,satrw:1,act:1,acter:1,aslevel:1,a2level:1,est:1,estlw:1,est2:1,est2l2:1,est2phys:1,est2chem:1,est2bio:1,act2:1,act2l2:1,act2phys:1,act2chem:1,act2bio:1,gmat:1,gmatdi:1,gmatvr:1,
    precalc:1,appc:1,apstats:1,apchem:1,apbio:1,apphys1:1,apphys2:1,apphyscm:1,apphyscem:1,apush:1,ibsl:1,ibhl:1,linalg:1,mvc:1,odes:1,
    addmath:1,mathai:1,edexcel:1,pgat:1,pgatv:1,qudratv:1,step:1,gaten:1,olympiad:1,aqao:1,aqaas:1,aqaa2:1
  };
  window.CLIPSAT_CANONICAL_TRACKS = CANONICAL_TRACKS;
  function _realProgressMap(){
    var prog = {};
    try {
      var acc = JSON.parse(localStorage.getItem('clipsat_accuracy')||'{}') || {};
      Object.keys(acc).forEach(function(k){
        var v = acc[k];
        if (v && (v.total > 0 || v.right > 0)) prog[k] = Math.min(100, Math.round((v.right || 0) * 100 / Math.max(1, v.total || 1)));
      });
    } catch(e){}
    try {
      var hist = JSON.parse(localStorage.getItem('clipsat_cbt_history')||'[]') || [];
      if (Array.isArray(hist)) hist.forEach(function(h){
        if (h && h.track && !prog[h.track]) prog[h.track] = Math.max(10, Math.round(h.pct || 50));
      });
    } catch(e){}
    try {
      var srs = JSON.parse(localStorage.getItem('clipsat_srs_state')||'{}') || {};
      Object.keys(srs).forEach(function(k){
        var tid = k.split(':')[0];
        if (tid && CANONICAL_TRACKS[tid] && !prog[tid]) prog[tid] = 25;
      });
    } catch(e){}
    return prog;
  }
  function markVisited(name){
    if(!name || !CANONICAL_TRACKS[name]) return;
    visited[name] = (visited[name]||0)+1;
    try { localStorage.setItem('clipsat_visited', JSON.stringify(visited)); } catch(e){}
  }
  var realProg = _realProgressMap();
  document.querySelectorAll('.card[onclick*="showView"], .card[href]').forEach(function(card){
    var oc = card.getAttribute('onclick') || '';
    var m = oc.match(/showView\('([^']+)'/);
    var h = (card.getAttribute('href') || '').replace(/^\/(?:ar\/)?|\/$/g, '');
    var tid = (m && m[1]) || h;
    if(tid && realProg[tid] != null){
      card.classList.add('cs-visited');
      if(!card.querySelector('.prog-badge')){
        var span = document.createElement('span');
        span.className = 'prog-badge';
        span.setAttribute('aria-label', realProg[tid] >= 80 ? 'Completed' : (realProg[tid] + '% accuracy'));
        span.innerHTML = realProg[tid] >= 80
          ? '<svg class="cs-icon" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><use href="#i-check"/></svg>'
          : (realProg[tid] + '%');
        card.appendChild(span);
      }
    }
  });
  if(window.CLIPSAT_TRACK && CANONICAL_TRACKS[window.CLIPSAT_TRACK]) markVisited(window.CLIPSAT_TRACK);
  document.addEventListener('clipsat:view-change', function(ev){
    var name = ev && ev.detail && (ev.detail.viewId || ev.detail.view);
    if(name){
      markVisited(name);
      if(typeof loadSidebarForView === 'function') loadSidebarForView(name);
    }
  });
  window._trackVisit = markVisited;
})();

/* ── Canonical VIEW_NAMES registry (Cmd/Ctrl+K search handled by CSSearch in 22-assignments-reports-search.js) ── */
(function(){
  var VIEW_NAMES = {
    'calculus':'Calculus','algebra':'Algebra','apab':'AP Calculus AB','apbc':'AP Calculus BC',
    'igcse':'IGCSE 0580','igcsebio':'Cambridge IGCSE Bio (0610)','asbio':'Cambridge AS Bio (9700)','a2bio':'Cambridge A2 Bio (9700)','alg2':'Algebra 2','geo':'Geometry','qudrat':'GAT Qudrat',
    'tahsili':'SAAT Tahsili Math','tahphys':'SAAT Physics','tahchem':'SAAT Chemistry','tahbio':'SAAT Biology','sat':'Digital SAT Math','satrw':'Digital SAT Reading & Writing','act':'ACT Math','acter':'ACT English & Reading','aslevel':'AS Level',
    'a2level':'A2 Level','est':'EST Math','estlw':'EST I Literacy (R&W)','est2':'EST 2 Math Level 1','est2l2':'EST 2 Math Level 2','est2phys':'EST 2 Physics','est2chem':'EST 2 Chemistry','est2bio':'EST 2 Biology','act2':'ACT 2 Math Level 1','act2l2':'ACT 2 Math Level 2','act2phys':'ACT 2 Physics','act2chem':'ACT 2 Chemistry','act2bio':'ACT 2 Biology','gmat':'GMAT™ Focus Quant Reasoning','gmatdi':'GMAT™ Focus Data Insights','gmatvr':'GMAT™ Focus Verbal Reasoning',
    'precalc':'Pre-Calculus','appc':'AP Precalculus','apstats':'AP Statistics','apchem':'AP Chemistry','apbio':'AP Biology','apphys1':'AP Physics 1','apphys2':'AP Physics 2','apphyscm':'AP Physics C: Mechanics','apphyscem':'AP Physics C: E&M','apush':'AP U.S. History',
    'ibsl':'IB SL Math','ibhl':'IB HL Math','linalg':'Linear Algebra','mvc':'Multivariable Calculus','odes':'Differential Equations',
    'addmath':'Additional Mathematics (0606/4PM1)','mathai':'Math for AI & Data Science',
    'edexcel':'Pearson Edexcel IGCSE (4MA1)','pgat':'Post-Graduate Qudrat (PGAT Quant)','pgatv':'PGAT Verbal & Critical','qudratv':'GAT Qudrat Verbal','step':'STEP — English Proficiency (Qiyas)','gaten':'English GAT & SAAT (Qiyas)','olympiad':'Olympiad Math (NSMO & KAUST)','aqao':'GCE AQA O/GCSE Math','aqaas':'GCE AQA AS Math','aqaa2':'GCE AQA A2 Math'
  };
  window.VIEW_NAMES = VIEW_NAMES;
})();

/* ── FORMULA SIDEBAR ── */
