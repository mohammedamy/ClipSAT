var _sidebarOpen = false;
var _currentViewName = window.CLIPSAT_TRACK || '';
var _currentChapterId = window.CLIPSAT_CHAPTER_ID || '';

// Subscribe to chapter/view events to track current chapter and refresh sidebar
document.addEventListener('clipsat:chapter-change', function(e){
  var d = (e && e.detail) || {};
  var cid = d.chapterId || d.id;
  var vid = d.viewId || d.view;
  if(cid) _currentChapterId = cid;
  if(vid) _currentViewName = vid;
  if(_sidebarOpen) setTimeout(_renderSidebar, 80);
});
document.addEventListener('clipsat:view-change', function(e){
  var d = (e && e.detail) || {};
  var vid = d.viewId || d.view;
  if(vid) loadSidebarForView(vid);
});

function _isSidebarAr(){
  return (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
    (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'));
}

function _typesetSidebar(el){
  if(!el) return;
  if(window.CSRenderMathIn){
    window.CSRenderMathIn(el);
  } else if(window.renderMathInElement){
    try {
      window.renderMathInElement(el, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '\\[', right: '\\]', display: true},
          {left: '\\(', right: '\\)', display: false}
        ],
        ignoredClasses: ['katex', 'katex-display', 'katex-html', 'katex-mathml', 'sr-only'],
        output: 'html',
        throwOnError: false
      });
    } catch(_){}
  } else if(window.MathJax && MathJax.typesetPromise){
    MathJax.typesetPromise([el]).catch(function(){});
  }
}

function _collectChapterCards(viewName){
  var chEl = _currentChapterId ? document.getElementById(_currentChapterId) : null;
  if(!chEl){
    chEl = document.querySelector('section.chapter.ch-active') ||
      document.querySelector('section.chapter[data-chapter-id]') ||
      (viewName ? document.getElementById('view-' + viewName) : null) ||
      document.querySelector('main.view.active');
  }
  if(!chEl) return null;
  var fcs = chEl.querySelectorAll('.formula-cards');
  if(!fcs || !fcs.length) return null;
  var html = '';
  fcs.forEach(function(fc){ html += fc.innerHTML; });
  if(!html.trim()) return null;
  var heading = chEl.querySelector('h1, h2, h3');
  return { html: html, title: heading ? heading.textContent.trim() : '' };
}

function _renderSidebar(){
  var body = document.getElementById('fsb-body');
  var titleEl = document.getElementById('fsb-title');
  if(!body) return;

  var isAr = _isSidebarAr();
  var viewName = _currentViewName || window.CLIPSAT_TRACK || (document.body && document.body.getAttribute('data-track')) || '';
  if(!viewName){
    var av = document.querySelector('.view.active');
    if(av && av.id){ viewName = av.id.replace(/^view-/, ''); _currentViewName = viewName; }
  }

  // 1. Render current chapter/view .formula-cards if present
  var found = _collectChapterCards(viewName);
  if(found){
    var safeTrack = String(viewName || 'sat').replace(/[^a-z0-9_-]/gi, '');
    body.innerHTML = found.html +
      '<button type="button" class="fsb-sheet-btn" onclick="window.openFormulaModal&&window.openFormulaModal()">' +
      (isAr ? 'فتح ورقة القوانين الكاملة ↗' : 'Open Full Formula Sheet ↗') +
      '</button>';
    if(titleEl){
      var fallbackT = isAr ? 'القوانين' : 'Formulas';
      var t = found.title || fallbackT;
      titleEl.textContent = t.length > 34 ? (t.slice(0, 33) + '…') : t;
    }
    _typesetSidebar(body);
    return;
  }

  // 2. Fall back to the track's full formula reference cards (works on every hub, chapter, and page)
  if(window.CSFormula && typeof window.CSFormula.renderIntoSidebar === 'function'){
    window.CSFormula.renderIntoSidebar(viewName, body, titleEl);
    return;
  }
  body.innerHTML = '<p class="fsb-empty">' + (isAr ? 'جارٍ تحميل ورقة القوانين…' : 'Loading formula reference sheet…') + '</p>';
  if(typeof window._ensureFormulaModal === 'function'){
    window._ensureFormulaModal().then(function(){
      if(_sidebarOpen && window.CSFormula && typeof window.CSFormula.renderIntoSidebar === 'function'){
        window.CSFormula.renderIntoSidebar(viewName, body, titleEl);
      }
    }).catch(function(){
      body.innerHTML = '<button type="button" class="fsb-sheet-btn" onclick="window.openFormulaModal&&window.openFormulaModal()">' +
        (isAr ? 'فتح ورقة القوانين الكاملة ↗' : 'Open Full Formula Sheet ↗') + '</button>';
    });
  }
}

function toggleSidebar(){
  var sb = document.getElementById('formula-sidebar');
  if(!sb) return;
  _sidebarOpen = !_sidebarOpen;
  sb.classList.toggle('open', _sidebarOpen);
  var tog = document.getElementById('fsb-toggle');
  var isRtl = document.documentElement.dir === 'rtl' || document.body.dir === 'rtl' || (document.body && document.body.getAttribute('dir') === 'rtl');
  if(tog) {
    var openW = (sb.offsetWidth && sb.offsetWidth > 100) ? sb.offsetWidth : Math.min(300, Math.round((window.innerWidth || 360) * 0.86));
    if(isRtl) {
      tog.style.left = _sidebarOpen ? (openW + 'px') : '0';
      tog.style.right = 'auto';
    } else {
      tog.style.right = _sidebarOpen ? (openW + 'px') : '0';
      tog.style.left = 'auto';
    }
  }
  if(_sidebarOpen) {
    if(window.CSGamify && window.CSGamify.closeFlashcards) {
      window.CSGamify.closeFlashcards();
    }
    _renderSidebar();
  }
}
function loadSidebarForView(name){
  _currentViewName = name;
  if(_sidebarOpen) _renderSidebar();
}
window.toggleSidebar = toggleSidebar;
window.loadSidebarForView = loadSidebarForView;

/* ── MISTAKE LOG v2 (window.ML) ── */
