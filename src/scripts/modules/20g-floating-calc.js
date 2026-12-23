(function(){
  "use strict";

  /* ═══════════════════════════════════════════════════════════════════
     CLIP-SAT FLOATING EXAM CALCULATOR (Desmos Graphing + Scientific + Quick)
     Authentic floating tool for CBT practice & coursework.
     Powered by official Desmos API with on-screen math keypad, presets,
     responsive drag/resize, expand/restore, and dark-mode sync.
     ═══════════════════════════════════════════════════════════════════ */

  var _desmosLoadPromise = null;

  function _getDesmosApiKey(){
    var k = typeof window.CLIPSAT_DESMOS_API_KEY === 'string' ? window.CLIPSAT_DESMOS_API_KEY.trim() : '';
    return k || '';
  }

  function _ensureDesmosAPI(){
    if(window.Desmos && typeof window.Desmos.GraphingCalculator === 'function'){
      return Promise.resolve(window.Desmos);
    }
    var apiKey = _getDesmosApiKey();
    if(!apiKey){
      return Promise.reject(new Error('No commercial Desmos API key configured; using keyless official embed'));
    }
    if(_desmosLoadPromise) return _desmosLoadPromise;
    _desmosLoadPromise = new Promise(function(resolve, reject){
      var existing = document.querySelector('script[src*="desmos.com/api"]');
      if(existing){
        var waitCount = 0;
        var checkInterval = setInterval(function(){
          waitCount++;
          if(window.Desmos && typeof window.Desmos.GraphingCalculator === 'function'){
            clearInterval(checkInterval);
            resolve(window.Desmos);
          } else if(waitCount > 100){
            clearInterval(checkInterval);
            reject(new Error('Desmos API load timeout'));
          }
        }, 50);
        return;
      }
      var s = document.createElement('script');
      s.src = 'https://www.desmos.com/api/v1.11/calculator.js?apiKey=' + encodeURIComponent(apiKey);
      s.async = true;
      s.onload = function(){
        if(window.Desmos && typeof window.Desmos.GraphingCalculator === 'function'){
          resolve(window.Desmos);
        } else {
          reject(new Error('Desmos API object missing'));
        }
      };
      s.onerror = function(err){ reject(err); };
      document.head.appendChild(s);
    });
    return _desmosLoadPromise;
  }

  function _isDarkMode(){
    return document.documentElement.getAttribute('data-theme') === 'dark' ||
           document.documentElement.classList.contains('dark') ||
           (document.body && document.body.classList.contains('dark'));
  }

  function _isArCalc(){
    if(typeof document !== 'undefined' && document.documentElement){
      var dl = String(document.documentElement.lang || '').toLowerCase();
      if(dl === 'ar' || dl.indexOf('ar-') === 0) return true;
      if(dl === 'en' || dl.indexOf('en-') === 0) return false;
    }
    if(typeof window !== 'undefined' && window.CLIPSAT_LOCALE){
      return window.CLIPSAT_LOCALE === 'ar';
    }
    if(typeof window !== 'undefined' && window.i18n && typeof window.i18n.getLocale === 'function'){
      return window.i18n.getLocale() === 'ar';
    }
    return false;
  }

  var _calcEl = null;
  var _activeMode = 'graphing';
  var _isDocked = false;
  var _isMinimized = false;
  var _isMaximized = false;
  var _savedBounds = null;
  var _hasMoved = false;
  var _apiCalc = null;
  var _apiMode = null;
  var _themeObserver = null;
  var _pendingExpressions = [];
  var _calcSession = { degMode: true, fracMode: false, secondMode: false, ansVal: 0, expr: '', hist: [] };

  function _ensureCalcUiCss(){
    if(typeof document === 'undefined' || !document.head || document.getElementById('cs-fcalc-ui-css')) return;
    var st = document.createElement('style');
    st.id = 'cs-fcalc-ui-css';
    st.textContent = [
      '#cs-floating-calc{background:#f8fafc;color:#0f172a;border:1.5px solid #cbd5e1;border-radius:16px;box-shadow:0 20px 52px rgba(2,6,23,.34),0 4px 14px rgba(2,6,23,.14);font-family:var(--sans,system-ui,-apple-system,sans-serif);}',
      '#cs-floating-calc.is-dark{background:#0f172a;color:#f1f5f9;border-color:#334155;box-shadow:0 24px 60px rgba(0,0,0,.62);}',
      '#cs-fcalc-header{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#f8fafc;padding:7px 10px;display:flex;align-items:center;gap:6px;cursor:move;user-select:none;flex-shrink:0;border-bottom:1px solid rgba(148,163,184,.22);}',
      '.cs-fcalc-title{font-weight:800;font-size:.82rem;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex-shrink:0;}',
      '.cs-fcalc-tabs{display:flex;gap:3px;margin-inline-start:auto;background:rgba(15,23,42,.55);padding:3px;border-radius:10px;border:1px solid rgba(148,163,184,.2);overflow-x:auto;scrollbar-width:none;}',
      '.cs-fcalc-tabs::-webkit-scrollbar{display:none;}',
      '.cs-fcalc-tab{background:transparent;color:rgba(241,245,249,.78);border:none;border-radius:7px;padding:5px 9px;min-height:30px;font-size:.74rem;font-weight:700;cursor:pointer;white-space:nowrap;touch-action:manipulation;transition:background .12s,color .12s;}',
      '.cs-fcalc-tab:hover{color:#fff;background:rgba(255,255,255,.1);}',
      '.cs-fcalc-tab.is-active{background:#0284c7;color:#fff;box-shadow:0 2px 8px rgba(2,132,199,.4);}',
      '.cs-fcalc-win-btn{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:8px;color:#f8fafc;min-width:30px;min-height:30px;font-size:.9rem;font-weight:700;padding:2px 7px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;touch-action:manipulation;}',
      '.cs-fcalc-win-btn:hover{background:rgba(255,255,255,.2);}',
      '#cs-fcalc-close-btn{background:rgba(239,68,68,.24);border-color:rgba(248,113,113,.42);color:#fecaca;font-size:1.05rem;}',
      '#cs-fcalc-close-btn:hover{background:#dc2626;color:#fff;}',
      'html.device-tv #cs-fcalc-dock-btn,html.device-tv #cs-fcalc-max-btn,html.device-tv #cs-fcalc-min-btn,html.device-mobile #cs-fcalc-max-btn,html.device-mobile #cs-fcalc-min-btn{display:none!important;}',
      '#cs-fcalc-body{flex:1 1 0;min-height:0;position:relative;background:transparent;width:100%;overflow:hidden;display:flex;flex-direction:column;}',
      '#cs-fcalc-api-box{position:relative;width:100%;height:100%;min-height:0;display:none;flex:1 1 0;}',
      '.cs-sc-wrap{display:flex;flex-direction:column;width:100%;height:100%;padding:8px 10px 10px;gap:8px;box-sizing:border-box;background:#f8fafc;color:#0f172a;overflow:hidden;}',
      '#cs-floating-calc.is-dark .cs-sc-wrap,.cs-sc-wrap.is-dark{background:#0f172a;color:#f8fafc;}',
      '.cs-sc-screen{flex:1 1 0;min-height:190px;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;display:flex;flex-direction:column;overflow:hidden;box-shadow:inset 0 2px 6px rgba(15,23,42,.07);}',
      '#cs-floating-calc.is-dark .cs-sc-screen,.cs-sc-wrap.is-dark .cs-sc-screen{background:#070d1a;border-color:#334155;box-shadow:inset 0 3px 10px rgba(0,0,0,.55);}',
      '.cs-sc-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;border-bottom:1px solid rgba(148,163,184,.2);font-size:.74rem;font-weight:700;color:#475569;flex-shrink:0;background:rgba(241,245,249,.65);}',
      '#cs-floating-calc.is-dark .cs-sc-meta,.cs-sc-wrap.is-dark .cs-sc-meta{color:#94a3b8;background:rgba(15,23,42,.72);border-color:rgba(71,85,105,.45);}',
      '.cs-sc-meta-group{display:inline-flex;align-items:center;gap:6px;min-width:0;}',
      '.cs-sc-ans-btn{border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;border-radius:6px;padding:2px 8px;font-size:.72rem;font-weight:800;cursor:pointer;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis;}',
      '#cs-floating-calc.is-dark .cs-sc-ans-btn,.cs-sc-wrap.is-dark .cs-sc-ans-btn{background:#162238;border-color:#334155;color:#e2e8f0;}',
      '.cs-sc-ans-btn:hover{border-color:#0284c7;color:#0284c7;}',
      '.cs-sc-mode-lbl{font-size:.72rem;font-weight:800;color:#0369a1;background:rgba(2,132,199,.1);padding:2px 8px;border-radius:999px;white-space:nowrap;}',
      '#cs-floating-calc.is-dark .cs-sc-mode-lbl,.cs-sc-wrap.is-dark .cs-sc-mode-lbl{color:#38bdf8;background:rgba(56,189,248,.14);}',
      '.cs-sc-tape-clr{border:none;background:transparent;color:#94a3b8;font-size:.72rem;font-weight:700;cursor:pointer;padding:2px 6px;border-radius:6px;white-space:nowrap;}',
      '.cs-sc-tape-clr:hover{color:#dc2626;background:rgba(239,68,68,.1);}',
      '.cs-sc-tape{flex:1 1 0;min-height:48px;overflow-y:auto;padding:6px 10px;display:flex;flex-direction:column;gap:4px;}',
      '.cs-sc-tape-empty{margin:auto 0;font-size:.8rem;color:#94a3b8;text-align:center;padding:8px 6px;user-select:none;}',
      '.cs-sc-hrow{display:flex;align-items:baseline;justify-content:space-between;gap:10px;width:100%;border:1px solid transparent;background:rgba(148,163,184,.08);color:inherit;padding:6px 10px;border-radius:8px;cursor:pointer;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.86rem;text-align:left;direction:ltr;flex-shrink:0;}',
      '#cs-floating-calc.is-dark .cs-sc-hrow,.cs-sc-wrap.is-dark .cs-sc-hrow{background:rgba(30,41,59,.55);}',
      '.cs-sc-hrow:hover{border-color:#0284c7;background:rgba(2,132,199,.12);}',
      '.cs-sc-hrow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.85;}',
      '.cs-sc-hrow strong{color:#0284c7;white-space:nowrap;flex-shrink:0;}',
      '#cs-floating-calc.is-dark .cs-sc-hrow strong,.cs-sc-wrap.is-dark .cs-sc-hrow strong{color:#38bdf8;}',
      '.cs-sc-current{flex-shrink:0;padding:8px 12px 10px;border-top:1px dashed rgba(148,163,184,.28);display:flex;flex-direction:column;gap:4px;background:rgba(248,250,252,.55);}',
      '#cs-floating-calc.is-dark .cs-sc-current,.cs-sc-wrap.is-dark .cs-sc-current{background:rgba(15,23,42,.45);border-color:rgba(71,85,105,.45);}',
      '.cs-sc-expr{width:100%;border:none;background:transparent;color:#0f172a;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:clamp(1.15rem,2vw,1.46rem);font-weight:700;line-height:1.32;text-align:right;outline:none;padding:2px 0;min-height:52px;max-height:112px;resize:none;overflow-y:auto;box-sizing:border-box;direction:ltr;}',
      '#cs-floating-calc.is-dark .cs-sc-expr,.cs-sc-wrap.is-dark .cs-sc-expr{color:#f1f5f9;}',
      '.cs-sc-res-row{display:flex;align-items:baseline;justify-content:flex-end;gap:10px;flex-wrap:wrap;direction:ltr;}',
      '.cs-sc-alt{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9rem;font-weight:700;padding:2px 9px;border-radius:7px;background:rgba(2,132,199,.12);color:#0369a1;white-space:nowrap;}',
      '#cs-floating-calc.is-dark .cs-sc-alt,.cs-sc-wrap.is-dark .cs-sc-alt{background:rgba(56,189,248,.16);color:#7dd3fc;}',
      '.cs-sc-alt[hidden]{display:none!important;}',
      '.cs-sc-res{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:clamp(1.7rem,3.2vw,2.32rem);font-weight:800;text-align:right;color:#0369a1;line-height:1.15;min-height:34px;max-width:100%;overflow-x:auto;white-space:nowrap;}',
      '#cs-floating-calc.is-dark .cs-sc-res,.cs-sc-wrap.is-dark .cs-sc-res{color:#38bdf8;}',
      '.cs-sc-res.is-dim{opacity:.55;font-size:clamp(1.25rem,2.4vw,1.55rem);}',
      '.cs-sc-bar{display:flex;align-items:center;gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;flex-shrink:0;}',
      '.cs-sc-bar::-webkit-scrollbar{display:none;}',
      '.cs-sc-pill{border:1px solid #cbd5e1;background:#ffffff;color:#1e293b;border-radius:8px;padding:4px 10px;min-height:32px;font-size:.76rem;font-weight:800;cursor:pointer;white-space:nowrap;flex-shrink:0;touch-action:manipulation;}',
      '#cs-floating-calc.is-dark .cs-sc-pill,.cs-sc-wrap.is-dark .cs-sc-pill{background:#1e293b;border-color:#334155;color:#e2e8f0;}',
      '.cs-sc-pill.is-on{background:#0284c7;border-color:#0284c7;color:#ffffff;}',
      '#cs-floating-calc.is-dark .cs-sc-pill.is-on,.cs-sc-wrap.is-dark .cs-sc-pill.is-on{background:#0ea5e9;border-color:#38bdf8;color:#041827;}',
      '.cs-sc-pill.is-insert{margin-inline-start:auto;background:#059669;border-color:#059669;color:#ffffff;}',
      '#cs-floating-calc.is-dark .cs-sc-pill.is-insert,.cs-sc-wrap.is-dark .cs-sc-pill.is-insert{background:#10b981;border-color:#34d399;color:#022c22;}',
      '.cs-sc-pad{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;direction:ltr;}',
      '.cs-sc-wrap.is-tape-expanded .cs-sc-pad{display:none!important;}',
      '.cs-sc-fn-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;flex-shrink:0;}',
      '.cs-sc-fn{border:1px solid #cbd5e1;background:#e2e8f0;color:#0f172a;border-radius:9px;min-height:36px;padding:4px 2px;font-size:.82rem;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:manipulation;transition:transform .06s,background .12s;}',
      '#cs-floating-calc.is-dark .cs-sc-fn,.cs-sc-wrap.is-dark .cs-sc-fn{background:#1e293b;border-color:#334155;color:#e2e8f0;}',
      '.cs-sc-fn:active{transform:scale(.96);}',
      '.cs-sc-fn:hover{background:#cbd5e1;}',
      '#cs-floating-calc.is-dark .cs-sc-fn:hover,.cs-sc-wrap.is-dark .cs-sc-fn:hover{background:#293952;color:#fff;}',
      '.cs-sc-keys{display:grid;gap:6px;flex-shrink:0;}',
      '.cs-sc-keys.cols-5{grid-template-columns:repeat(5,minmax(0,1fr));}',
      '.cs-sc-keys.cols-4{grid-template-columns:repeat(4,minmax(0,1fr));}',
      '.cs-sc-key{border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;border-radius:10px;min-height:43px;font-size:1.1rem;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;touch-action:manipulation;user-select:none;box-shadow:0 1px 2px rgba(15,23,42,.08);transition:transform .06s,background .1s;}',
      '#cs-floating-calc.is-dark .cs-sc-key,.cs-sc-wrap.is-dark .cs-sc-key{background:#18243a;border-color:#334155;color:#f8fafc;box-shadow:0 1px 3px rgba(0,0,0,.35);}',
      '.cs-sc-key:active{transform:scale(.95);}',
      '.cs-sc-key:hover{background:#f1f5f9;}',
      '#cs-floating-calc.is-dark .cs-sc-key:hover,.cs-sc-wrap.is-dark .cs-sc-key:hover{background:#243450;}',
      '.cs-sc-key.is-op{background:#e0f2fe;border-color:#7dd3fc;color:#0369a1;font-size:1.22rem;}',
      '#cs-floating-calc.is-dark .cs-sc-key.is-op,.cs-sc-wrap.is-dark .cs-sc-key.is-op{background:#0c2d48;border-color:#0369a1;color:#7dd3fc;}',
      '.cs-sc-key.is-fn{background:#ede9fe;border-color:#c4b5fd;color:#5b21b6;font-size:.9rem;}',
      '#cs-floating-calc.is-dark .cs-sc-key.is-fn,.cs-sc-wrap.is-dark .cs-sc-key.is-fn{background:#251a48;border-color:#5b21b6;color:#ddd6fe;}',
      '.cs-sc-key.is-clr{background:#fee2e2;border-color:#fca5a5;color:#b91c1c;font-size:.92rem;}',
      '#cs-floating-calc.is-dark .cs-sc-key.is-clr,.cs-sc-wrap.is-dark .cs-sc-key.is-clr{background:#45121c;border-color:#991b1b;color:#fecaca;}',
      '.cs-sc-key.is-eq{background:linear-gradient(135deg,#0284c7 0%,#2563eb 100%);border-color:#38bdf8;color:#ffffff;font-size:1.28rem;box-shadow:0 4px 12px rgba(37,99,235,.32);}',
      '.cs-sc-key.is-eq:hover{filter:brightness(1.08);}',
      '.cs-sc-wrap.is-wide .cs-sc-screen,#calc-container .cs-sc-wrap .cs-sc-screen{min-height:220px;}',
      '.cs-sc-wrap.is-wide:not(.is-quick) .cs-sc-pad,#calc-container .cs-sc-wrap:not(.is-quick) .cs-sc-pad{display:grid;grid-template-columns:minmax(0,0.86fr) minmax(0,1.14fr);gap:10px;align-items:stretch;}',
      '.cs-sc-wrap.is-wide:not(.is-quick) .cs-sc-fn-grid,#calc-container .cs-sc-wrap:not(.is-quick) .cs-sc-fn-grid{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:6px;}',
      '.cs-sc-wrap.is-wide .cs-sc-fn,#calc-container .cs-sc-wrap .cs-sc-fn{min-height:44px;font-size:.88rem;}',
      '.cs-sc-wrap.is-wide .cs-sc-key,#calc-container .cs-sc-wrap .cs-sc-key{min-height:44px;font-size:1.12rem;}',
      '#cs-fcalc-stats{background:#f8fafc!important;color:#0f172a!important;}',
      '#cs-floating-calc.is-dark #cs-fcalc-stats{background:#0f172a!important;color:#f1f5f9!important;}',
      '#cs-floating-calc.is-dark #cs-fcalc-stats input,#cs-floating-calc.is-dark #cs-fcalc-stats select{background:#1e293b!important;color:#f8fafc!important;border-color:#475569!important;}',
      '#cs-floating-calc.is-dark #cs-fcalc-stats > div > div,#cs-floating-calc.is-dark #cs-sdist-body > div{background:#172236!important;border-color:#334155!important;color:#e2e8f0!important;}',
      '#cs-floating-calc.is-dark #cs-sc-result,#cs-floating-calc.is-dark #cs-sc-in-res,#cs-floating-calc.is-dark #cs-sc-bn-res,#cs-floating-calc.is-dark #cs-sc-ps-res{background:#172554!important;border-color:#1d4ed8!important;color:#e0f2fe!important;}',
      'html.device-tv .cs-sc-wrap{padding:10px 14px;gap:9px;}',
      'html.device-tv .cs-sc-screen{min-height:220px;}',
      'html.device-tv .cs-sc-expr{font-size:1.5rem;min-height:58px;}',
      'html.device-tv .cs-sc-res{font-size:2.25rem;}',
      'html.device-tv .cs-sc-hrow{font-size:.96rem;padding:7px 12px;}',
      'html.device-tv .cs-sc-wrap:not(.is-quick) .cs-sc-pad{display:grid;grid-template-columns:minmax(0,0.88fr) minmax(0,1.12fr);gap:12px;align-items:stretch;}',
      'html.device-tv .cs-sc-wrap:not(.is-quick) .cs-sc-fn-grid{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:7px;}',
      'html.device-tv .cs-sc-fn{min-height:46px;font-size:.94rem;}',
      'html.device-tv .cs-sc-keys{gap:7px;}',
      'html.device-tv .cs-sc-key{min-height:48px;font-size:1.2rem;border-radius:12px;}',
      'html.device-tv .cs-sc-pill[data-act="kb"]{display:none!important;}',
      'html.device-tv #cs-floating-calc .cs-sc-pill,html.device-tv #cs-floating-calc .cs-fcalc-tab{min-height:38px;font-size:.84rem;}',
      'html.device-tv #cs-floating-calc .tv-focused{transform:none!important;outline:3px solid #f59e0b!important;outline-offset:1px!important;z-index:5!important;}',
      '@media (max-width:767px){#cs-floating-calc .cs-fcalc-title span{display:none;}.cs-sc-wrap{padding:6px 8px 8px;gap:6px;}.cs-sc-screen{min-height:170px;}.cs-sc-current{padding:6px 10px 8px;}.cs-sc-expr{font-size:1.12rem;min-height:44px;}.cs-sc-res{font-size:1.68rem;}.cs-sc-fn{min-height:34px;font-size:.78rem;}.cs-sc-key{min-height:41px;font-size:1.06rem;}}',
      '@media (max-width:440px){.cs-sc-bar{gap:3px;}.cs-sc-pill{padding:3px 6px;font-size:.7rem;min-height:30px;}}'
    ].join('');
    document.head.appendChild(st);
  }

  function _ensureStudioCss(){
    if(typeof document === 'undefined' || !document.head || document.getElementById('cs-gstudio-css')) return;
    var s = document.createElement('style');
    s.id = 'cs-gstudio-css';
    s.textContent = [
      '.cs-gs-root{display:flex;flex-direction:column;width:100%;height:100%;background:var(--panel,#ffffff);color:var(--ink,#0f172a);font-family:var(--sans,system-ui,-apple-system,sans-serif);overflow:hidden;box-sizing:border-box}',
      '.cs-gs-root.is-dark{background:#0f172a;color:#e2e8f0}',
      '.cs-gs-bar{display:flex;align-items:center;gap:5px;padding:6px 8px;border-bottom:1px solid var(--border,#cbd5e1);background:var(--paper-2,#f8fafc);flex-wrap:wrap;flex-shrink:0}',
      '.cs-gs-root.is-dark .cs-gs-bar{background:#111c32;border-color:#26344d}',
      '.cs-gs-btn{border:1px solid var(--border,#cbd5e1);background:var(--panel,#ffffff);color:var(--ink,#0f172a);border-radius:7px;padding:4px 9px;min-height:30px;font-size:.76rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}',
      '.cs-gs-root.is-dark .cs-gs-btn{background:#18243b;border-color:#334155;color:#e2e8f0}',
      '.cs-gs-btn:hover{border-color:var(--indigo,#4f46e5)}',
      '.cs-gs-btn.is-on,.cs-gs-btn.is-primary{background:#1e3a8a;border-color:#1e3a8a;color:#fff}',
      '.cs-gs-root.is-dark .cs-gs-btn.is-on,.cs-gs-root.is-dark .cs-gs-btn.is-primary{background:#2563eb;border-color:#3b82f6;color:#fff}',
      '.cs-gs-btn.is-danger{color:#b91c1c;border-color:#fca5a5}',
      '.cs-gs-root.is-dark .cs-gs-btn.is-danger{color:#fca5a5;border-color:#7f1d1d}',
      '.cs-gs-main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(220px,34%) minmax(0,1fr);overflow:hidden}',
      '@media (max-width:720px){.cs-gs-main{grid-template-columns:1fr;grid-template-rows:minmax(82px,28%) minmax(0,1fr)}}',
      '.cs-gs-root.is-compact .cs-gs-main{grid-template-columns:1fr;grid-template-rows:minmax(82px,28%) minmax(0,1fr)}',
      '.cs-gs-exprs{display:flex;flex-direction:column;border-inline-end:1px solid var(--border,#cbd5e1);background:var(--paper-2,#f8fafc);overflow-y:auto;padding:6px;gap:6px;min-width:0}',
      '.cs-gs-root.is-dark .cs-gs-exprs{background:#111c32;border-color:#26344d}',
      '.cs-gs-root.is-compact .cs-gs-exprs,.cs-gs-exprs-top{border-inline-end:none;border-bottom:1px solid var(--border,#cbd5e1)}',
      '@media (max-width:720px){.cs-gs-exprs{border-inline-end:none;border-bottom:1px solid var(--border,#cbd5e1)}}',
      '.cs-gs-row{background:var(--panel,#ffffff);border:1.5px solid var(--border,#cbd5e1);border-radius:9px;padding:6px;display:flex;flex-direction:column;gap:4px}',
      '.cs-gs-root.is-dark .cs-gs-row{background:#172236;border-color:#2c3b57}',
      '.cs-gs-row.is-focused{border-color:var(--indigo,#4f46e5);box-shadow:0 0 0 2px rgba(79,70,229,.16)}',
      '.cs-gs-row-top{display:flex;align-items:center;gap:6px}',
      '.cs-gs-swatch{width:18px;height:18px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.2);cursor:pointer;flex-shrink:0;padding:0}',
      '.cs-gs-swatch.is-off{opacity:.28}',
      '.cs-gs-inp{flex:1;min-width:0;border:none;outline:none;background:transparent;color:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92rem;font-weight:600;padding:3px 2px;direction:ltr;text-align:left}',
      '.cs-gs-del{border:none;background:transparent;color:#64748b;cursor:pointer;font-size:.95rem;padding:2px 5px;border-radius:5px;line-height:1}',
      '.cs-gs-del:hover{background:rgba(239,68,68,.12);color:#dc2626}',
      '.cs-gs-row-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.73rem;color:#475569;padding-inline-start:24px;flex-wrap:wrap}',
      '.cs-gs-root.is-dark .cs-gs-row-meta{color:#94a3b8}',
      '.cs-gs-val{font-family:ui-monospace,Menlo,monospace;font-weight:700;color:var(--indigo,#1e40af);direction:ltr}',
      '.cs-gs-root.is-dark .cs-gs-val{color:#93c5fd}',
      '.cs-gs-err{color:#dc2626;font-weight:600}',
      '.cs-gs-slider-wrap{display:flex;align-items:center;gap:6px;padding-inline-start:24px;font-size:.73rem}',
      '.cs-gs-slider{flex:1;min-width:60px;accent-color:var(--indigo,#4f46e5)}',
      '.cs-gs-tbl-box{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding-inline-start:24px;margin-top:2px}',
      '.cs-gs-tbl-in{width:100%;box-sizing:border-box;border:1px solid var(--border,#cbd5e1);border-radius:5px;padding:3px 5px;font-family:monospace;font-size:.76rem;background:transparent;color:inherit;direction:ltr}',
      '.cs-gs-plot-col{display:flex;flex-direction:column;min-width:0;min-height:0;position:relative;background:var(--panel,#ffffff)}',
      '.cs-gs-root.is-dark .cs-gs-plot-col{background:#0b1322}',
      '.cs-gs-canvas-wrap{flex:1;min-height:250px;position:relative;overflow:hidden;touch-action:none;cursor:crosshair}',
      '@media (min-width:768px){.cs-gs-canvas-wrap{min-height:340px}}',
      '.cs-gs-canvas{display:block;width:100%;height:100%}',
      '.cs-gs-zoom-pad{position:absolute;top:8px;inset-inline-end:8px;display:flex;flex-direction:column;gap:4px;z-index:4}',
      '.cs-gs-zbtn{width:34px;height:34px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:rgba(255,255,255,.92);color:#0f172a;font-size:1rem;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.12)}',
      '.cs-gs-root.is-dark .cs-gs-zbtn{background:rgba(15,23,42,.88);color:#e2e8f0;border-color:#334155}',
      '.cs-gs-tip{position:absolute;left:10px;bottom:10px;background:rgba(15,23,42,.92);color:#f8fafc;padding:4px 9px;border-radius:7px;font-size:.76rem;font-family:ui-monospace,Menlo,monospace;pointer-events:none;z-index:5;display:none;direction:ltr}',
      '.cs-gs-kpts{display:flex;align-items:center;gap:5px;padding:5px 8px;border-top:1px solid var(--border,#cbd5e1);background:var(--paper-2,#f8fafc);overflow-x:auto;flex-shrink:0;min-height:32px;font-size:.74rem}',
      '.cs-gs-root.is-dark .cs-gs-kpts{background:#111c32;border-color:#26344d}',
      '.cs-gs-kpill{border:1px solid var(--border,#cbd5e1);background:var(--panel,#ffffff);color:inherit;border-radius:999px;padding:2px 8px;font-size:.72rem;font-weight:700;cursor:pointer;white-space:nowrap;direction:ltr}',
      '.cs-gs-kpill:hover{border-color:var(--indigo,#4f46e5)}',
      '.cs-gs-root.is-dark .cs-gs-kpill{background:#1e293b;border-color:#334155}',
      '.cs-gs-keypad{border-top:1px solid var(--border,#cbd5e1);background:var(--paper-2,#f1f5f9);padding:6px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;flex-shrink:0;direction:ltr}',
      '.cs-gs-root.is-dark .cs-gs-keypad{background:#111c32;border-color:#26344d}',
      '.cs-gs-keypad[hidden]{display:none!important}',
      '.cs-gs-kbtn{border:1px solid var(--border,#cbd5e1);background:var(--panel,#ffffff);color:inherit;border-radius:7px;min-height:32px;font-size:.8rem;font-weight:700;cursor:pointer;padding:2px}',
      '.cs-gs-root.is-dark .cs-gs-kbtn{background:#1b2840;border-color:#334155;color:#f1f5f9}',
      '.cs-gs-kbtn.is-fn{background:rgba(79,70,229,.1);color:var(--indigo,#3730a3)}',
      '.cs-gs-root.is-dark .cs-gs-kbtn.is-fn{background:rgba(99,102,241,.22);color:#c7d2fe}',
      '.cs-gs-kbtn.is-clr{background:rgba(220,38,38,.12);color:#b91c1c}',
      '@media (min-width:768px){body.cs-fcalc-docked main.view{margin-inline-end:424px!important}#cs-floating-calc.is-docked{top:56px!important;bottom:0!important;right:0!important;left:auto!important;width:420px!important;max-width:46vw!important;height:calc(100dvh - 56px)!important;max-height:none!important;border-radius:0!important;resize:none!important}html[dir="rtl"] #cs-floating-calc.is-docked{right:auto!important;left:0!important}}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ═══════════════════════════════════════════════════════════════════
     CSGraphStudio — Native Interactive Desmos-Compatible Graphing Engine
     Zero eval()/new Function(); runs 100% locally with no API key needed.
     ═══════════════════════════════════════════════════════════════════ */
  var CSGraphStudio = (function(){
    var COLORS = ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#d97706', '#db2777', '#0891b2', '#4f46e5'];

    function _cleanExpr(raw){
      var s = String(raw == null ? '' : raw).trim();
      if(!s) return { expr: '', guard: '' };
      var guard = '';
      var gm = s.match(/\\left\\\{([\s\S]*?)\\right\\\}\s*$/) || s.match(/\{([^}]*[<>][^}]*)\}\s*$/);
      if(gm){
        guard = gm[1].trim();
        s = s.slice(0, gm.index).trim();
      }
      function prep(str){
        var o = String(str || '')
          .replace(/جا⁻¹\s*\(/g, 'asin(').replace(/جتا⁻¹\s*\(/g, 'acos(').replace(/ظا⁻¹\s*\(/g, 'atan(')
          .replace(/جا\s*\(/g, 'sin(').replace(/جتا\s*\(/g, 'cos(').replace(/ظا\s*\(/g, 'tan(')
          .replace(/جذر٣\s*\(/g, 'cbrt(').replace(/جذر\s*\(/g, 'sqrt(')
          .replace(/لو\s*\(/g, 'log(').replace(/لط\s*\(/g, 'ln(').replace(/مطلق\s*\(/g, 'abs(').replace(/أس\s*\(/g, 'exp(')
          .replace(/هـ/g, 'e').replace(/[\u0660-\u0669]/g, function(d){ return String(d.charCodeAt(0) - 0x0660); })
          .replace(/\\(?:displaystyle|textstyle|tfrac|dfrac)/g, function(m){ return m.indexOf('frac') !== -1 ? '\\frac' : ''; })
          .replace(/\\left\|([\s\S]*?)\\right\|/g, 'abs($1)')
          .replace(/\|([^|]+)\|/g, 'abs($1)')
          .replace(/\\left/g, '').replace(/\\right/g, '')
          .replace(/\\cdot/g, '*').replace(/\\times/g, '*').replace(/\\div/g, '/')
          .replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−–—]/g, '-')
          .replace(/\\le\b/g, '<=').replace(/\\ge\b/g, '>=').replace(/≤/g, '<=').replace(/≥/g, '>=')
          .replace(/\\pi\b/g, 'pi').replace(/π/g, 'pi').replace(/\\theta\b/g, 'theta').replace(/θ/g, 'theta')
          .replace(/\\operatorname\{([a-zA-Z0-9_]+)\}/g, '$1')
          .replace(/\\(sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|asin|acos|atan|sinh|cosh|tanh|ln|log|exp|sqrt|abs)\b/g, '$1')
          .replace(/\\sim\b/g, '~')
          .replace(/\\quad|\\,|\\;|\\!/g, ' ')
          .replace(/\\([a-zA-Z])_\{?([0-9]+)\}?/g, '$1$2')
          .replace(/\b([a-zA-Z])_\{?([0-9]+)\}?/g, '$1$2');
        /* Handle \frac{a}{b} iteratively for nested braces */
        for(var pass = 0; pass < 6 && o.indexOf('\\frac') !== -1; pass++){
          var prev = o;
          o = o.replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '(($1)/($2))');
          if(o === prev) break;
        }
        /* Handle \sqrt[n]{a} and \sqrt{a} iteratively */
        for(var sp = 0; sp < 6 && o.indexOf('sqrt') !== -1; sp++){
          var ps = o;
          o = o.replace(/sqrt\s*\[([^\]]+)\]\s*\{([^{}]+)\}/g, '(($2)^(1/($1)))')
               .replace(/sqrt\s*\{([^{}]+)\}/g, 'sqrt($1)');
          if(o === ps) break;
        }
        /* Handle trig powers cos^2(x) -> (cos(x))^2 */
        o = o.replace(/\b(sin|cos|tan|sec|csc|cot|ln|log)\s*\^\s*([0-9]+)\s*\(([^()]+)\)/g, '($1($3)^$2)');
        /* Remaining { ... } grouping braces inside math (exponents a^{x1}, etc.) */
        o = o.replace(/\{([^{}]+)\}/g, '($1)');
        o = o.replace(/\{|\}/g, '').replace(/\s+/g, ' ').trim();
        return o;
      }
      return { expr: prep(s), guard: guard ? prep(guard) : '' };
    }

    var FN_SET = {
      sin:1, cos:1, tan:1, sec:1, csc:1, cot:1, asin:1, acos:1, atan:1,
      arcsin:1, arccos:1, arctan:1, sinh:1, cosh:1, tanh:1,
      ln:1, log:1, exp:1, sqrt:1, abs:1, floor:1, ceil:1, round:1,
      nCr:1, ncr:1, nPr:1, npr:1, mean:1, median:1, stdev:1, boxplot:1,
      f:1, g:1, h:1, R:1, v:1
    };

    function _compile(rawStr){
      var s = String(rawStr || '').trim();
      if(!s) return null;
      var toks = [], i = 0;
      while(i < s.length){
        var ch = s[i];
        if(ch === ' ' || ch === '\t'){ i++; continue; }
        if((ch >= '0' && ch <= '9') || (ch === '.' && i + 1 < s.length && s[i + 1] >= '0' && s[i + 1] <= '9')){
          var n = '';
          while(i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) n += s[i++];
          if(i < s.length && (s[i] === 'e' || s[i] === 'E') && ((s[i+1] >= '0' && s[i+1] <= '9') || s[i+1] === '+' || s[i+1] === '-')){
            n += s[i++];
            if(s[i] === '+' || s[i] === '-') n += s[i++];
            while(i < s.length && s[i] >= '0' && s[i] <= '9') n += s[i++];
          }
          var v = parseFloat(n);
          if(!isNaN(v)) toks.push({ t: 'num', v: v });
          continue;
        }
        if((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')){
          var id = '';
          while(i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z') || (s[i] >= '0' && s[i] <= '9'))) id += s[i++];
          while(i < s.length && s[i] === '\''){ id += '\''; i++; }
          var nextNonSp = s.slice(i).trim().charAt(0);
          var low = id.toLowerCase();
          if(id.indexOf('\'') !== -1 || (nextNonSp === '(' && (FN_SET[id] || FN_SET[low] || id.length === 1))){
            toks.push({ t: 'fn', v: id });
          } else {
            toks.push({ t: 'id', v: id });
          }
          continue;
        }
        var two = s.slice(i, i + 2);
        if(two === '<=' || two === '>=' || two === '!='){ toks.push({ t: 'cmp', v: two }); i += 2; continue; }
        if(ch === '<' || ch === '>'){ toks.push({ t: 'cmp', v: ch }); i++; continue; }
        if(ch === '(' || ch === ')' || ch === ','){ toks.push({ t: ch, v: ch }); i++; continue; }
        if('+-*/^!'.indexOf(ch) !== -1){ toks.push({ t: 'op', v: ch }); i++; continue; }
        i++;
      }
      if(!toks.length) return null;
      var out = [];
      for(var k = 0; k < toks.length; k++){
        var c = toks[k];
        if(k > 0){
          var p = toks[k - 1];
          var pVal = (p.t === 'num' || p.t === 'id' || p.t === ')' || (p.t === 'op' && p.v === '!'));
          var cVal = (c.t === 'num' || c.t === 'id' || c.t === 'fn' || c.t === '(');
          if(pVal && cVal) out.push({ t: 'op', v: '*' });
        }
        out.push(c);
      }
      var freeSet = {};
      var pos = 0;
      function peek(){ return out[pos] || null; }
      function take(){ return out[pos++]; }

      function parsePrimary(){
        var tk = peek(); if(!tk) return function(){ return NaN; };
        if(tk.t === 'op' && tk.v === '-'){ take(); var r = parsePow(); return function(e){ return -r(e); }; }
        if(tk.t === 'op' && tk.v === '+'){ take(); return parsePow(); }
        if(tk.t === 'num'){ take(); var val = tk.v; return function(){ return val; }; }
        if(tk.t === '('){
          take();
          var inner = parseCmp();
          if(peek() && peek().t === ')') take();
          return inner;
        }
        if(tk.t === 'fn'){
          var name = take().v;
          var args = [];
          if(peek() && peek().t === '('){
            take();
            if(!(peek() && peek().t === ')')){
              args.push(parseCmp());
              while(peek() && peek().t === ','){ take(); args.push(parseCmp()); }
            }
            if(peek() && peek().t === ')') take();
          } else {
            args.push(parsePow());
          }
          return function(env){
            var low = name.toLowerCase();
            if(env && env.lists && (low === 'mean' || low === 'median' || low === 'stdev')){
              var arr = env.lists[args[0] && args[0]._rawId] || null;
              if(!arr && env.lists.L) arr = env.lists.L;
              if(!arr || !arr.length) return NaN;
              if(low === 'mean') return arr.reduce(function(a,b){ return a+b; }, 0) / arr.length;
              if(low === 'median'){
                var sr = arr.slice().sort(function(a,b){ return a-b; });
                var mid = Math.floor(sr.length/2);
                return sr.length % 2 ? sr[mid] : 0.5 * (sr[mid-1] + sr[mid]);
              }
              var mu = arr.reduce(function(a,b){ return a+b; }, 0) / arr.length;
              var sq = arr.reduce(function(a,b){ return a + (b-mu)*(b-mu); }, 0);
              return arr.length > 1 ? Math.sqrt(sq / (arr.length - 1)) : 0;
            }
            var a0 = args[0] ? args[0](env) : NaN;
            var a1 = args[1] ? args[1](env) : NaN;
            if(name.indexOf('\'') !== -1){
              var baseFnName = name.replace(/'+/g, '');
              var ord = name.length - baseFnName.length;
              var userFn = env && env.funcs && env.funcs[baseFnName];
              if(!userFn) return NaN;
              var h = 1e-4;
              if(ord === 1) return (userFn(a0 + h, env) - userFn(a0 - h, env)) / (2 * h);
              return (userFn(a0 + h, env) - 2 * userFn(a0, env) + userFn(a0 - h, env)) / (h * h);
            }
            if(env && env.funcs && env.funcs[name]) return env.funcs[name](a0, env);
            var deg = !!(env && env.deg);
            var rad = deg ? (a0 * Math.PI / 180) : a0;
            if(low === 'sin') return Math.sin(rad);
            if(low === 'cos') return Math.cos(rad);
            if(low === 'tan') return Math.tan(rad);
            if(low === 'sec') return 1 / Math.cos(rad);
            if(low === 'csc') return 1 / Math.sin(rad);
            if(low === 'cot') return 1 / Math.tan(rad);
            if(low === 'asin' || low === 'arcsin') return deg ? (Math.asin(a0) * 180 / Math.PI) : Math.asin(a0);
            if(low === 'acos' || low === 'arccos') return deg ? (Math.acos(a0) * 180 / Math.PI) : Math.acos(a0);
            if(low === 'atan' || low === 'arctan') return deg ? (Math.atan(a0) * 180 / Math.PI) : Math.atan(a0);
            if(low === 'sinh') return (Math.exp(a0) - Math.exp(-a0)) / 2;
            if(low === 'cosh') return (Math.exp(a0) + Math.exp(-a0)) / 2;
            if(low === 'tanh'){ var ep = Math.exp(a0), em = Math.exp(-a0); return (ep - em) / (ep + em); }
            if(low === 'ln') return Math.log(a0);
            if(low === 'log') return Math.log10 ? Math.log10(a0) : (Math.log(a0) / Math.LN10);
            if(low === 'exp') return Math.exp(a0);
            if(low === 'sqrt') return Math.sqrt(a0);
            if(low === 'abs') return Math.abs(a0);
            if(low === 'floor') return Math.floor(a0);
            if(low === 'ceil') return Math.ceil(a0);
            if(low === 'round') return Math.round(a0);
            if(low === 'ncr'){
              var n = Math.round(a0), r = Math.round(a1);
              if(r < 0 || r > n || n > 170) return NaN;
              var res = 1;
              for(var j = 1; j <= Math.min(r, n - r); j++) res = res * (n - j + 1) / j;
              return Math.round(res);
            }
            if(low === 'npr'){
              var np = Math.round(a0), rp = Math.round(a1);
              if(rp < 0 || rp > np || np > 170) return NaN;
              var pRes = 1;
              for(var jj = 0; jj < rp; jj++) pRes *= (np - jj);
              return Math.round(pRes);
            }
            return NaN;
          };
        }
        if(tk.t === 'id'){
          var vName = take().v;
          if(vName !== 'x' && vName !== 'y' && vName !== 'pi' && vName !== 'e' && vName !== 'ans'){
            freeSet[vName] = true;
          }
          var idNode = function(env){
            var lw = vName.toLowerCase();
            if(lw === 'pi') return Math.PI;
            if(lw === 'e' && (!env || !env.vars || env.vars.e === undefined)) return Math.E;
            if(vName === 'x' || vName === 't') return (env && env.x !== undefined) ? env.x : (env && env.vars && env.vars[vName] !== undefined ? env.vars[vName] : NaN);
            if(vName === 'y') return (env && env.y !== undefined) ? env.y : (env && env.vars && env.vars.y !== undefined ? env.vars.y : NaN);
            if(env && env.vars && env.vars[vName] !== undefined) return env.vars[vName];
            return NaN;
          };
          idNode._rawId = vName;
          return idNode;
        }
        take();
        return function(){ return NaN; };
      }
      function parsePostfix(){
        var node = parsePrimary();
        while(peek() && peek().t === 'op' && peek().v === '!'){
          take();
          node = (function(nFn){
            return function(env){
              var n = Math.round(nFn(env));
              if(!Number.isFinite(n) || n < 0 || n > 170) return NaN;
              var res = 1;
              for(var j = 2; j <= n; j++) res *= j;
              return res;
            };
          })(node);
        }
        return node;
      }
      function parsePow(){
        var left = parsePostfix();
        if(peek() && peek().t === 'op' && peek().v === '^'){
          take();
          var right = parsePow();
          return function(env){ return Math.pow(left(env), right(env)); };
        }
        return left;
      }
      function parseMul(){
        var left = parsePow();
        while(peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')){
          var op = take().v, right = parsePow();
          left = (function(l, o, r){ return function(env){ return o === '*' ? (l(env) * r(env)) : (l(env) / r(env)); }; })(left, op, right);
        }
        return left;
      }
      function parseAdd(){
        var left = parseMul();
        while(peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')){
          var op = take().v, right = parseMul();
          left = (function(l, o, r){ return function(env){ return o === '+' ? (l(env) + r(env)) : (l(env) - r(env)); }; })(left, op, right);
        }
        return left;
      }
      function parseCmp(){
        var nodes = [parseAdd()], ops = [];
        while(peek() && peek().t === 'cmp'){ ops.push(take().v); nodes.push(parseAdd()); }
        if(!ops.length) return nodes[0];
        return function(env){
          var ok = true;
          for(var idx = 0; idx < ops.length; idx++){
            var a = nodes[idx](env), b = nodes[idx + 1](env), op = ops[idx];
            if(op === '<' && !(a < b)) ok = false;
            else if(op === '<=' && !(a <= b)) ok = false;
            else if(op === '>' && !(a > b)) ok = false;
            else if(op === '>=' && !(a >= b)) ok = false;
            else if(op === '!=' && !(a !== b)) ok = false;
          }
          return ok ? 1 : 0;
        };
      }
      return { fn: parseCmp(), freeVars: Object.keys(freeSet) };
    }

    function _niceStep(span){
      var raw = span / 6;
      if(!Number.isFinite(raw) || raw <= 0) return 1;
      var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
      var norm = raw / mag;
      var step = norm < 1.5 ? 1 : (norm < 3.5 ? 2 : (norm < 7.5 ? 5 : 10));
      return step * mag;
    }

    function _fmtCoord(n){
      if(!Number.isFinite(n)) return '—';
      var clean = Math.abs(n) < 1e-9 ? 0 : n;
      var r = Math.round(clean * 1000) / 1000;
      return String(Number(r.toFixed(3)));
    }

    function _solve3x3(A, B){
      var M = A.map(function(row, r){ return row.slice().concat([B[r]]); });
      for(var col = 0; col < 3; col++){
        var piv = col;
        for(var r = col + 1; r < 3; r++) if(Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
        var tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
        if(Math.abs(M[col][col]) < 1e-12) return null;
        for(var rr = col + 1; rr < 3; rr++){
          var f = M[rr][col] / M[col][col];
          for(var cc = col; cc < 4; cc++) M[rr][cc] -= f * M[col][cc];
        }
      }
      var res = [0, 0, 0];
      for(var i = 2; i >= 0; i--){
        var s = M[i][3];
        for(var j = i + 1; j < 3; j++) s -= M[i][j] * res[j];
        res[i] = s / M[i][i];
      }
      return res;
    }

    function _fitRegression(xs, ys, modelKind){
      var n = Math.min(xs.length, ys.length);
      if(n < 2) return null;
      var sy = 0, i;
      for(i = 0; i < n; i++) sy += ys[i];
      var yMean = sy / n;
      var ssTot = 0;
      for(i = 0; i < n; i++) ssTot += (ys[i] - yMean) * (ys[i] - yMean);

      if(modelKind === 'quadratic' && n >= 3){
        var sx=0, sx2=0, sx3=0, sx4=0, sxy=0, sx2y=0;
        for(i = 0; i < n; i++){
          var x = xs[i], y = ys[i], x2 = x * x;
          sx += x; sx2 += x2; sx3 += x2 * x; sx4 += x2 * x2;
          sxy += x * y; sx2y += x2 * y;
        }
        var sol = _solve3x3([[sx4, sx3, sx2], [sx3, sx2, sx], [sx2, sx, n]], [sx2y, sxy, sy]);
        if(!sol) return null;
        var qa = sol[0], qb = sol[1], qc = sol[2], ssResQ = 0;
        for(i = 0; i < n; i++){ var predQ = qa*xs[i]*xs[i] + qb*xs[i] + qc; ssResQ += (ys[i] - predQ)*(ys[i] - predQ); }
        return { kind: 'quadratic', params: { a: qa, b: qb, c: qc }, fn: function(x){ return qa*x*x + qb*x + qc; }, r2: ssTot > 0 ? Math.max(0, 1 - ssResQ / ssTot) : 1, label: 'y=' + _fmtCoord(qa) + 'x²+' + _fmtCoord(qb) + 'x+' + _fmtCoord(qc) };
      }

      if(modelKind === 'exp'){
        var ex = [], lny = [];
        for(i = 0; i < n; i++){ if(ys[i] > 0){ ex.push(xs[i]); lny.push(Math.log(ys[i])); } }
        if(ex.length >= 2){
          var en = ex.length, esx=0, esy=0, esxx=0, esxy=0;
          for(i = 0; i < en; i++){ esx += ex[i]; esy += lny[i]; esxx += ex[i]*ex[i]; esxy += ex[i]*lny[i]; }
          var denE = en * esxx - esx * esx;
          if(Math.abs(denE) > 1e-12){
            var kE = (en * esxy - esx * esy) / denE;
            var aE = Math.exp((esy - kE * esx) / en), bE = Math.exp(kE), ssResE = 0;
            for(i = 0; i < n; i++){ var pE = aE * Math.pow(bE, xs[i]); ssResE += (ys[i] - pE)*(ys[i] - pE); }
            return { kind: 'exp', params: { a: aE, b: bE }, fn: function(x){ return aE * Math.pow(bE, x); }, r2: ssTot > 0 ? Math.max(0, 1 - ssResE / ssTot) : 1, label: 'y=' + _fmtCoord(aE) + '·(' + _fmtCoord(bE) + ')^x' };
          }
        }
      }

      var lx=0, lxx=0, lxy=0;
      for(i = 0; i < n; i++){ lx += xs[i]; lxx += xs[i]*xs[i]; lxy += xs[i]*ys[i]; }
      var den = n * lxx - lx * lx;
      if(Math.abs(den) < 1e-12) return null;
      var m = (n * lxy - lx * sy) / den;
      var b = (sy - m * lx) / n;
      var ssRes = 0;
      for(i = 0; i < n; i++){ var pr = m * xs[i] + b; ssRes += (ys[i] - pr)*(ys[i] - pr); }
      return { kind: 'linear', params: { m: m, b: b }, fn: function(x){ return m * x + b; }, r2: ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1, label: 'y=' + _fmtCoord(m) + 'x+' + _fmtCoord(b) };
    }

    function create(container, opts){
      opts = opts || {};
      _ensureStudioCss();
      var ar = _isArCalc();

      var state = {
        cx: 0, cy: 0, scale: 36,
        deg: false, frac: false,
        dark: !!opts.invertedColors,
        examMode: !!opts.examMode,
        showKeypad: false,
        focusIdx: 0,
        sliderBounds: {},
        rows: []
      };

      function makeRow(raw, color, optsR){
        optsR = optsR || {};
        return {
          id: optsR.id || ('r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
          latex: raw != null ? String(raw) : '',
          color: color || COLORS[state.rows.length % COLORS.length],
          visible: true,
          showLabel: !!optsR.showLabel,
          label: optsR.label || '',
          type: optsR.type || 'expr',
          columns: optsR.columns || null
        };
      }

      if(!opts.blank){
        state.rows.push(makeRow('y = x^2 - 4', COLORS[0]));
        state.rows.push(makeRow('y = 2x - 1', COLORS[1]));
      }

      container.innerHTML = [
        '<div class="cs-gs-root' + (state.dark ? ' is-dark' : '') + '" dir="' + (ar ? 'rtl' : 'ltr') + '">',
          '<div class="cs-gs-bar">',
            '<button type="button" class="cs-gs-btn is-primary" data-gs="add-eq">+ ' + (ar ? 'معادلة' : 'Equation') + '</button>',
            '<button type="button" class="cs-gs-btn" data-gs="add-tbl">+ ' + (ar ? 'جدول/انحدار' : 'Table & Fit') + '</button>',
            '<button type="button" class="cs-gs-btn" data-gs="deg">' + (ar ? 'راديان' : 'RAD') + '</button>',
            '<button type="button" class="cs-gs-btn" data-gs="frac">' + (ar ? 'كسر' : 'a/b') + '</button>',
            '<button type="button" class="cs-gs-btn" data-gs="keypad">⌨ ' + (ar ? 'لوحة' : 'Keypad') + '</button>',
            '<button type="button" class="cs-gs-btn is-danger" data-gs="clear" style="margin-inline-start:auto">' + (ar ? 'مسح' : 'Clear') + '</button>',
          '</div>',
          '<div class="cs-gs-main">',
            '<div class="cs-gs-exprs" aria-label="' + (ar ? 'قائمة المعادلات' : 'Expressions list') + '"></div>',
            '<div class="cs-gs-plot-col">',
              '<div class="cs-gs-canvas-wrap">',
                '<canvas class="cs-gs-canvas"></canvas>',
                '<div class="cs-gs-zoom-pad">',
                  '<button type="button" class="cs-gs-zbtn" data-gs="zin" aria-label="' + (ar ? 'تكبير' : 'Zoom in') + '" title="' + (ar ? 'تكبير' : 'Zoom in') + '">+</button>',
                  '<button type="button" class="cs-gs-zbtn" data-gs="zout" aria-label="' + (ar ? 'تصغير' : 'Zoom out') + '" title="' + (ar ? 'تصغير' : 'Zoom out') + '">−</button>',
                  '<button type="button" class="cs-gs-zbtn" data-gs="home" aria-label="' + (ar ? 'إعادة ضبط العرض' : 'Reset view') + '" title="' + (ar ? 'المركز ١:١' : 'Reset 1:1 View') + '">⟲</button>',
                '</div>',
                '<div class="cs-gs-tip"></div>',
              '</div>',
              '<div class="cs-gs-kpts" aria-label="' + (ar ? 'نقاط التقاطع والجذور' : 'Key Points') + '"></div>',
            '</div>',
          '</div>',
          '<div class="cs-gs-keypad" hidden>',
            (ar ? [
              { k:'x', l:'س', fn:1 }, { k:'y', l:'ص', fn:1 }, { k:'^2', l:'□²', fn:1 }, { k:'^', l:'□^□', fn:1 }, { k:'جذر(', l:'√', fn:1 }, { k:'مطلق(', l:'|□|', fn:1 },
              { k:'7', l:'7' }, { k:'8', l:'8' }, { k:'9', l:'9' }, { k:'/', l:'÷', fn:1 }, { k:'(', l:'(', fn:1 }, { k:')', l:')', fn:1 },
              { k:'4', l:'4' }, { k:'5', l:'5' }, { k:'6', l:'6' }, { k:'*', l:'×', fn:1 }, { k:'جا(', l:'جا', fn:1 }, { k:'جتا(', l:'جتا', fn:1 },
              { k:'1', l:'1' }, { k:'2', l:'2' }, { k:'3', l:'3' }, { k:'-', l:'−', fn:1 }, { k:'ظا(', l:'ظا', fn:1 }, { k:'لط(', l:'لط', fn:1 },
              { k:'0', l:'0' }, { k:'.', l:'.' }, { k:'π', l:'π', fn:1 }, { k:'+', l:'+', fn:1 }, { k:'<=', l:'≤', fn:1 }, { k:'=', l:'=', fn:1 },
              { k:',', l:',', fn:1 }, { k:'لو(', l:'لو', fn:1 }, { k:'هـ', l:'هـ', fn:1 }, { k:'>=', l:'≥', fn:1 }, { k:'BKSP', l:'⌫', clr:1 }, { k:'AC', l:'مسح', clr:1 }
            ] : [
              { k:'x', l:'x', fn:1 }, { k:'y', l:'y', fn:1 }, { k:'^2', l:'x²', fn:1 }, { k:'^', l:'xⁿ', fn:1 }, { k:'sqrt(', l:'√', fn:1 }, { k:'abs(', l:'|x|', fn:1 },
              { k:'7', l:'7' }, { k:'8', l:'8' }, { k:'9', l:'9' }, { k:'/', l:'÷', fn:1 }, { k:'(', l:'(', fn:1 }, { k:')', l:')', fn:1 },
              { k:'4', l:'4' }, { k:'5', l:'5' }, { k:'6', l:'6' }, { k:'*', l:'×', fn:1 }, { k:'sin(', l:'sin', fn:1 }, { k:'cos(', l:'cos', fn:1 },
              { k:'1', l:'1' }, { k:'2', l:'2' }, { k:'3', l:'3' }, { k:'-', l:'−', fn:1 }, { k:'tan(', l:'tan', fn:1 }, { k:'ln(', l:'ln', fn:1 },
              { k:'0', l:'0' }, { k:'.', l:'.' }, { k:'pi', l:'π', fn:1 }, { k:'+', l:'+', fn:1 }, { k:'<=', l:'≤', fn:1 }, { k:'=', l:'=', fn:1 },
              { k:',', l:',', fn:1 }, { k:'log(', l:'log', fn:1 }, { k:'e', l:'e', fn:1 }, { k:'>=', l:'≥', fn:1 }, { k:'BKSP', l:'⌫', clr:1 }, { k:'AC', l:'AC', clr:1 }
            ]).map(function(b){ return '<button type="button" class="cs-gs-kbtn' + (b.fn ? ' is-fn' : (b.clr ? ' is-clr' : '')) + '" data-k="' + b.k + '">' + b.l + '</button>'; }).join(''),
          '</div>',
        '</div>'
      ].join('');

      var rootEl = container.querySelector('.cs-gs-root');
      var exprsEl = container.querySelector('.cs-gs-exprs');
      var wrapEl = container.querySelector('.cs-gs-canvas-wrap');
      var canvas = container.querySelector('.cs-gs-canvas');
      var tipEl = container.querySelector('.cs-gs-tip');
      var kptsEl = container.querySelector('.cs-gs-kpts');
      var keypadEl = container.querySelector('.cs-gs-keypad');
      var lastSolved = { curves: [], keyPts: [], vars: {}, lists: {} };
      var highlightPt = null;

      function compileProgram(){
        var env = { x: 0, y: 0, deg: state.deg, vars: {}, funcs: {}, lists: {} };
        var tables = [], curves = [], compiledMeta = [];
        var i;

        /* Pass 1: Tables, lists, parameter constants, and function definitions */
        for(i = 0; i < state.rows.length; i++){
          var row = state.rows[i];
          compiledMeta[i] = { note: '', valueText: '', isSlider: false, freeVar: '', err: '' };
          if(row.type === 'table' && Array.isArray(row.columns)){
            var xs = [], ys = [];
            var col0 = (row.columns[0] && row.columns[0].values) || [];
            var col1 = (row.columns[1] && row.columns[1].values) || [];
            for(var ti = 0; ti < Math.max(col0.length, col1.length); ti++){
              var xv = parseFloat(col0[ti]), yv = parseFloat(col1[ti]);
              if(Number.isFinite(xv) && Number.isFinite(yv)){ xs.push(xv); ys.push(yv); }
            }
            tables.push({ rowIdx: i, xs: xs, ys: ys, color: row.color, visible: row.visible });
            compiledMeta[i].note = xs.length + (ar ? ' نقاط بيانات' : ' data points');
            continue;
          }
          var p = _cleanExpr(row.latex);
          if(!p.expr) continue;

          /* List L = [1, 2, ...] */
          var lm = p.expr.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*=\s*\[([^\]]*)\]$/);
          if(lm){
            var arr = lm[2].split(',').map(function(v){ return parseFloat(v.trim()); }).filter(function(v){ return Number.isFinite(v); });
            env.lists[lm[1]] = arr;
            compiledMeta[i].valueText = ar ? ('[' + arr.length + ' عناصر]') : ('[' + arr.length + ' items]');
            continue;
          }

          /* Function definition f(x) = ... */
          var fm = p.expr.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*\(\s*([xt])\s*\)\s*=(?!=)(.+)$/);
          if(fm){
            var argCh = fm[2];
            var rhsFn = fm[3].trim();
            if(argCh === 't') rhsFn = rhsFn.replace(/\bt\b/g, 'x');
            var cFn = _compile(rhsFn);
            if(cFn){
              env.funcs[fm[1]] = (function(fCompiled){
                return function(xVal, curEnv){
                  var prevX = curEnv.x; curEnv.x = xVal;
                  var outV = fCompiled.fn(curEnv);
                  curEnv.x = prevX;
                  return outV;
                };
              })(cFn);
            }
            continue;
          }

          /* Constant parameter a = 1 */
          var pm = p.expr.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*=(?!=)(.+)$/);
          if(pm && pm[1] !== 'x' && pm[1] !== 'y'){
            var rhsC = _compile(pm[2]);
            if(rhsC && rhsC.freeVars.indexOf('x') === -1 && rhsC.freeVars.indexOf('y') === -1){
              var pVal = rhsC.fn(env);
              if(Number.isFinite(pVal)){
                env.vars[pm[1]] = pVal;
                compiledMeta[i].isSlider = true;
                compiledMeta[i].freeVar = pm[1];
                compiledMeta[i].valueText = pm[1] + ' = ' + _fmtCoord(pVal);
                continue;
              }
            }
          }
        }

        /* Auto-seed missing parameters used inside active equations as interactive sliders */
        state.rows.forEach(function(row){
          if(!row.latex) return;
          var p = _cleanExpr(row.latex);
          if(!p.expr || p.expr.indexOf('~') !== -1 || p.expr.indexOf('[') !== -1) return;
          var rhsCheck = p.expr.replace(/^[^=]+=/, '');
          var cc = _compile(rhsCheck);
          if(cc){
            cc.freeVars.forEach(function(fv){
              if(env.vars[fv] === undefined && !env.funcs[fv] && !env.lists[fv] && fv !== 't' && fv !== 'theta' && fv.length <= 2){
                env.vars[fv] = 1;
                compiledMeta.forEach(function(m, idx){ if(!m.freeVar && state.rows[idx] === row){ m.note = fv + '=1'; } });
              }
            });
          }
        });

        /* Pass 2: Plot tables, regressions, curves, points, vertical lines, inequalities, and arithmetic */
        tables.forEach(function(t){
          if(t.visible && t.xs.length){
            curves.push({ kind: 'scatter', xs: t.xs, ys: t.ys, color: t.color, rowIdx: t.rowIdx });
          }
        });

        for(i = 0; i < state.rows.length; i++){
          var r = state.rows[i];
          if(r.type === 'table') continue;
          var meta = compiledMeta[i];
          var cl = _cleanExpr(r.latex);
          if(!cl.expr || meta.isSlider || (meta.valueText && cl.expr.indexOf('[') !== -1)) continue;
          var guardC = cl.guard ? _compile(cl.guard) : null;

          /* Regression y1 ~ ... */
          if(cl.expr.indexOf('~') !== -1){
            var tbl = tables[0];
            if(!tbl || tbl.xs.length < 2){
              meta.err = ar ? 'أضف جدول بيانات أولاً' : 'Add a data table first';
              continue;
            }
            var mKind = cl.expr.indexOf('^2') !== -1 ? 'quadratic' : (/\^/.test(cl.expr) ? 'exp' : 'linear');
            var fit = _fitRegression(tbl.xs, tbl.ys, mKind);
            if(fit){
              Object.assign(env.vars, fit.params);
              meta.valueText = fit.label + ' · R²=' + fit.r2.toFixed(4);
              if(r.visible) curves.push({ kind: 'explicit', fn: function(x){ return fit.fn(x); }, color: r.color, rowIdx: i });
            }
            continue;
          }

          /* Boxplot(L) / stats call */
          var bm = cl.expr.match(/^boxplot\s*\(\s*([a-zA-Z0-9]+)\s*\)$/i);
          if(bm){
            var arrB = env.lists[bm[1]] || env.lists.L;
            if(arrB && arrB.length >= 2){
              var sr = arrB.slice().sort(function(a,b){ return a-b; });
              var q2 = sr[Math.floor(sr.length/2)];
              meta.valueText = ar
              ? ('الأدنى=' + sr[0] + '، الوسيط=' + q2 + '، الأعلى=' + sr[sr.length-1])
              : ('Min=' + sr[0] + ', Med=' + q2 + ', Max=' + sr[sr.length-1]);
              if(r.visible) curves.push({ kind: 'boxplot', sorted: sr, color: r.color, rowIdx: i });
            }
            continue;
          }
          if(/^(?:mean|median|stdev)\s*\(/i.test(cl.expr)){
            var sc = _compile(cl.expr);
            var sv = sc ? sc.fn(env) : NaN;
            meta.valueText = Number.isFinite(sv) ? ('= ' + _formatFloatingNum(sv, state.frac)) : '—';
            continue;
          }

          /* Residuals e1 = y1 - (...) */
          if(/^e1\s*=/.test(cl.expr) && tables[0]){
            var resRhs = cl.expr.replace(/^e1\s*=/, '').replace(/\by1\b/g, 'y').replace(/\bx1\b/g, 'x');
            var rComp = _compile(resRhs);
            if(rComp){
              var rx = [], ry = [];
              tables[0].xs.forEach(function(xv, idx){
                var val = rComp.fn(Object.assign({}, env, { x: xv, y: tables[0].ys[idx] }));
                if(Number.isFinite(val)){ rx.push(xv); ry.push(val); }
              });
              meta.valueText = rx.length + (ar ? ' بواقي' : ' residuals');
              if(r.visible && rx.length) curves.push({ kind: 'scatter', xs: rx, ys: ry, color: r.color, rowIdx: i });
            }
            continue;
          }

          /* Coordinate point (a, b) */
          var ptM = cl.expr.match(/^\(([^,()]+),([^,()]+)\)$/);
          if(ptM){
            var pxC = _compile(ptM[1]), pyC = _compile(ptM[2]);
            if(pxC && pyC){
              var px = pxC.fn(env), py = pyC.fn(env);
              if(Number.isFinite(px) && Number.isFinite(py)){
                meta.valueText = '(' + _fmtCoord(px) + ', ' + _fmtCoord(py) + ')';
                if(r.visible) curves.push({ kind: 'point', x: px, y: py, color: r.color, label: r.label || ('(' + _fmtCoord(px) + ', ' + _fmtCoord(py) + ')'), showLabel: r.showLabel || !!r.label, rowIdx: i });
              }
            }
            continue;
          }

          /* Chained inequality a <= y <= b */
          var chIn = cl.expr.match(/^(.+?)\s*(<=|<)\s*y\s*(<=|<)\s*(.+)$/);
          if(chIn){
            var lowC = _compile(chIn[1]), highC = _compile(chIn[4]);
            if(lowC && highC && r.visible){
              curves.push({ kind: 'band', lowFn: lowC.fn, highFn: highC.fn, guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
            }
            continue;
          }

          /* Simple inequality y < / <= / > / >= f(x) */
          var inM = cl.expr.match(/^y\s*(<=|>=|<|>)\s*(.+)$/);
          if(inM){
            var cmpOp = inM[1], irC = _compile(inM[2]);
            if(irC && r.visible){
              curves.push({ kind: 'ineq', op: cmpOp, fn: irC.fn, dashed: (cmpOp === '<' || cmpOp === '>'), guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
            }
            continue;
          }

          /* Split on '=' */
          var eqPos = cl.expr.indexOf('=');
          if(eqPos !== -1){
            var lhs = cl.expr.slice(0, eqPos).trim();
            var rhs = cl.expr.slice(eqPos + 1).trim();
            /* f(x) = ... already bound in Pass 1 */
            var fHead = lhs.match(/^([a-zA-Z][a-zA-Z0-9]*)\s*\(\s*([xt])\s*\)$/);
            if(fHead){
              var boundFn = env.funcs[fHead[1]];
              if(boundFn && r.visible){
                curves.push({ kind: 'explicit', fn: function(x){ return boundFn(x, env); }, guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
              }
              continue;
            }
            /* y = ... */
            if(lhs === 'y'){
              var yC = _compile(rhs.replace(/\bt\b/g, 'x'));
              if(yC && r.visible){
                curves.push({ kind: 'explicit', fn: yC.fn, guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
              }
              continue;
            }
            /* x = ... (vertical line if no y in rhs) */
            if(lhs === 'x' && !/\by\b/.test(rhs)){
              var xC = _compile(rhs);
              if(xC){
                var xLineVal = xC.fn(env);
                if(Number.isFinite(xLineVal)){
                  meta.valueText = 'x = ' + _fmtCoord(xLineVal);
                  if(r.visible) curves.push({ kind: 'vline', x: xLineVal, color: r.color, rowIdx: i });
                }
              }
              continue;
            }
            /* General implicit lhs(x,y) = rhs(x,y) */
            var implC = _compile('(' + lhs + ') - (' + rhs + ')');
            if(implC && r.visible){
              curves.push({ kind: 'implicit', fn: implC.fn, guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
            }
            continue;
          }

          /* Bare expression (function of x, or pure arithmetic) */
          var bareStr = cl.expr.replace(/([a-zA-Z]+)'+\(x\)/g, function(m){ return m; });
          var bareC = _compile(bareStr);
          if(bareC){
            var hasX = /\bx\b|\bf\s*\(|\bg\s*\(|\bf'\s*\(|\bf''\s*\(/.test(bareStr);
            if(hasX){
              if(r.visible) curves.push({ kind: 'explicit', fn: bareC.fn, guardFn: guardC ? guardC.fn : null, color: r.color, rowIdx: i });
            } else {
              var numOut = bareC.fn(env);
              if(Number.isFinite(numOut)){
                meta.valueText = '= ' + _formatFloatingNum(numOut, state.frac);
              }
            }
          }
        }

        lastSolved = { curves: curves, keyPts: [], env: env, meta: compiledMeta };
      }

      function toPxX(x, w){ return w * 0.5 + (x - state.cx) * state.scale; }
      function toPxY(y, h){ return h * 0.5 - (y - state.cy) * state.scale; }
      function toWorldX(px, w){ return state.cx + (px - w * 0.5) / state.scale; }
      function toWorldY(py, h){ return state.cy - (py - h * 0.5) / state.scale; }

      function solveKeyPoints(w, h){
        var pts = [], seen = {};
        var xMin = toWorldX(0, w), xMax = toWorldX(w, w);
        var expCurves = lastSolved.curves.filter(function(c){ return c.kind === 'explicit'; });
        var env = lastSolved.env;

        function addKP(kind, x, y, color){
          if(!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 1e5 || Math.abs(x) > 1e5) return;
          var key = kind + ':' + x.toFixed(2) + ',' + y.toFixed(2);
          if(seen[key]) return;
          seen[key] = true;
          pts.push({ kind: kind, x: x, y: y, color: color });
        }

        function evalC(c, xVal){
          var e = { x: xVal, y: 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists };
          if(c.guardFn && !c.guardFn(e)) return NaN;
          return c.fn(e);
        }

        expCurves.slice(0, 4).forEach(function(c){
          /* y-intercept */
          var y0 = evalC(c, 0);
          if(Number.isFinite(y0)) addKP('y-int', 0, y0, c.color);
          /* roots & extrema scan */
          var steps = 90, dx = (xMax - xMin) / steps;
          var xs = [], ys = [];
          for(var i = 0; i <= steps; i++){
            var x = xMin + i * dx;
            xs.push(x); ys.push(evalC(c, x));
          }
          for(i = 0; i < steps; i++){
            if(Number.isFinite(ys[i]) && Number.isFinite(ys[i+1])){
              if(ys[i] === 0) addKP('zero', xs[i], 0, c.color);
              else if(ys[i] * ys[i+1] < 0 && Math.abs(ys[i] - ys[i+1]) < (h / state.scale) * 2){
                var lo = xs[i], hi = xs[i+1], ylo = ys[i];
                for(var it = 0; it < 20; it++){
                  var mid = 0.5 * (lo + hi), ymid = evalC(c, mid);
                  if(!Number.isFinite(ymid)) break;
                  if((ylo < 0 && ymid < 0) || (ylo > 0 && ymid > 0)){ lo = mid; ylo = ymid; } else hi = mid;
                }
                var xr = 0.5 * (lo + hi);
                if(Math.abs(evalC(c, xr)) < 0.25) addKP('zero', xr, 0, c.color);
              }
            }
            if(i > 0 && i < steps && Number.isFinite(ys[i-1]) && Number.isFinite(ys[i]) && Number.isFinite(ys[i+1])){
              if((ys[i] > ys[i-1] && ys[i] >= ys[i+1]) || (ys[i] < ys[i-1] && ys[i] <= ys[i+1])){
                var a = xs[i-1], b = xs[i+1], fL, fR;
                for(var g = 0; g < 16; g++){
                  var m1 = a + (b - a) / 3, m2 = b - (b - a) / 3;
                  fL = evalC(c, m1); fR = evalC(c, m2);
                  if(!Number.isFinite(fL) || !Number.isFinite(fR)) break;
                  var isMax = ys[i] > ys[i-1];
                  if(isMax ? (fL < fR) : (fL > fR)) a = m1; else b = m2;
                }
                var xv = 0.5 * (a + b), yv = evalC(c, xv);
                if(Number.isFinite(yv)) addKP('vertex', xv, yv, c.color);
              }
            }
          }
        });

        /* Curve-curve intersections */
        for(var ci = 0; ci < Math.min(expCurves.length, 3); ci++){
          for(var cj = ci + 1; cj < Math.min(expCurves.length, 4); cj++){
            var ca = expCurves[ci], cb = expCurves[cj];
            var st = 80, ddx = (xMax - xMin) / st;
            for(var k = 0; k < st; k++){
              var xa = xMin + k * ddx, xb = xa + ddx;
              var da = evalC(ca, xa) - evalC(cb, xa);
              var db = evalC(ca, xb) - evalC(cb, xb);
              if(Number.isFinite(da) && Number.isFinite(db) && da * db <= 0 && Math.abs(da - db) < (h / state.scale) * 2){
                var l2 = xa, h2 = xb, dl = da;
                for(var m = 0; m < 18; m++){
                  var md = 0.5 * (l2 + h2), dm = evalC(ca, md) - evalC(cb, md);
                  if(!Number.isFinite(dm)) break;
                  if((dl < 0 && dm < 0) || (dl > 0 && dm > 0)){ l2 = md; dl = dm; } else h2 = md;
                }
                var xHit = 0.5 * (l2 + h2), yHit = evalC(ca, xHit);
                if(Math.abs(yHit - evalC(cb, xHit)) < 0.25) addKP('hit', xHit, yHit, '#059669');
              }
            }
          }
        }
        lastSolved.keyPts = pts.slice(0, 14);
      }

      function renderKeyPointsStrip(){
        if(!kptsEl) return;
        if(!lastSolved.keyPts.length){
          kptsEl.innerHTML = '<span style="color:#64748b">' + (ar ? 'حرّك الرسم بالسحب أو أدخل معادلة لعرض الجذور والتقاطعات' : 'Type any equation or drag graph — zeros, vertices & intersections appear here') + '</span>';
          return;
        }
        kptsEl.innerHTML = '<strong style="white-space:nowrap;font-size:.7rem;opacity:.75">' + (ar ? 'نقاط:' : 'Key:') + '</strong>' + lastSolved.keyPts.map(function(pt, idx){
          var tag = pt.kind === 'hit' ? '✕' : (pt.kind === 'vertex' ? '★' : (pt.kind === 'y-int' ? 'y' : 'x₀'));
          return '<button type="button" class="cs-gs-kpill" data-kp="' + idx + '" style="border-color:' + pt.color + '">' + tag + ' (' + _fmtCoord(pt.x) + ', ' + _fmtCoord(pt.y) + ')</button>';
        }).join('');
        kptsEl.querySelectorAll('.cs-gs-kpill').forEach(function(btn){
          btn.onclick = function(){
            var pt = lastSolved.keyPts[parseInt(this.getAttribute('data-kp'), 10)];
            if(!pt) return;
            highlightPt = pt;
            var txt = _fmtCoord(pt.x) + ', ' + _fmtCoord(pt.y);
            if(navigator.clipboard && typeof navigator.clipboard.writeText === 'function'){
              navigator.clipboard.writeText(txt).catch(function(){});
            }
            if(tipEl){ tipEl.style.display = 'block'; tipEl.textContent = '(' + txt + ') ✓'; }
            drawCanvas();
          };
        });
      }

      function drawCanvas(){
        if(!canvas || !wrapEl) return;
        var w = wrapEl.clientWidth || 320, h = wrapEl.clientHeight || 240;
        var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? Math.min(2, window.devicePixelRatio) : 1;
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        var ctx = canvas.getContext('2d');
        if(!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        /* Background */
        ctx.fillStyle = state.dark ? '#0b1322' : '#ffffff';
        ctx.fillRect(0, 0, w, h);

        var xMin = toWorldX(0, w), xMax = toWorldX(w, w);
        var yMin = toWorldY(h, h), yMax = toWorldY(0, h);
        var xSpan = xMax - xMin, ySpan = yMax - yMin;
        var step = _niceStep(Math.max(xSpan, ySpan));
        var minor = step / 4;

        /* Minor Grid */
        ctx.strokeStyle = state.dark ? 'rgba(148,163,184,.08)' : 'rgba(15,23,42,.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        var gx0 = Math.floor(xMin / minor) * minor;
        for(var gx = gx0; gx <= xMax; gx += minor){
          var px = Math.round(toPxX(gx, w)) + 0.5;
          ctx.moveTo(px, 0); ctx.lineTo(px, h);
        }
        var gy0 = Math.floor(yMin / minor) * minor;
        for(var gy = gy0; gy <= yMax; gy += minor){
          var py = Math.round(toPxY(gy, h)) + 0.5;
          ctx.moveTo(0, py); ctx.lineTo(w, py);
        }
        ctx.stroke();

        /* Major Grid & Numbers */
        ctx.strokeStyle = state.dark ? 'rgba(148,163,184,.22)' : 'rgba(15,23,42,.15)';
        ctx.beginPath();
        var mx0 = Math.floor(xMin / step) * step;
        for(var mx = mx0; mx <= xMax; mx += step){
          var pxm = Math.round(toPxX(mx, w)) + 0.5;
          ctx.moveTo(pxm, 0); ctx.lineTo(pxm, h);
        }
        var my0 = Math.floor(yMin / step) * step;
        for(var my = my0; my <= yMax; my += step){
          var pym = Math.round(toPxY(my, h)) + 0.5;
          ctx.moveTo(0, pym); ctx.lineTo(w, pym);
        }
        ctx.stroke();

        /* Axes */
        var axX = toPxX(0, w), axY = toPxY(0, h);
        ctx.strokeStyle = state.dark ? '#94a3b8' : '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if(axX >= 0 && axX <= w){ ctx.moveTo(axX, 0); ctx.lineTo(axX, h); }
        if(axY >= 0 && axY <= h){ ctx.moveTo(0, axY); ctx.lineTo(w, axY); }
        ctx.stroke();

        /* Tick labels */
        ctx.fillStyle = state.dark ? '#94a3b8' : '#475569';
        ctx.font = '11px ui-monospace, Menlo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        var labelY = Math.max(4, Math.min(h - 16, axY + 4));
        for(mx = mx0; mx <= xMax; mx += step){
          if(Math.abs(mx) < step * 0.05) continue;
          ctx.fillText(_fmtCoord(mx), toPxX(mx, w), labelY);
        }
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        var labelX = Math.max(28, Math.min(w - 4, axX - 5));
        for(my = my0; my <= yMax; my += step){
          if(Math.abs(my) < step * 0.05) continue;
          ctx.fillText(_fmtCoord(my), labelX, toPxY(my, h));
        }

        var env = lastSolved.env;
        function evalWithGuard(c, xVal, yVal){
          var e = { x: xVal, y: yVal || 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists };
          if(c.guardFn && !c.guardFn(e)) return NaN;
          return c.fn(e);
        }

        /* Draw Curves */
        lastSolved.curves.forEach(function(c){
          ctx.save();
          ctx.strokeStyle = c.color;
          ctx.fillStyle = c.color;
          ctx.lineWidth = 2.4;

          if(c.kind === 'band'){
            ctx.beginPath();
            var started = false, nx = 140;
            for(var bi = 0; bi <= nx; bi++){
              var bx = xMin + (bi / nx) * xSpan;
              var yh = c.highFn({ x: bx, y: 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists });
              if(c.guardFn && !c.guardFn({ x: bx, y: 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists })) continue;
              if(Number.isFinite(yh)){
                if(!started){ ctx.moveTo(toPxX(bx, w), toPxY(yh, h)); started = true; } else ctx.lineTo(toPxX(bx, w), toPxY(yh, h));
              }
            }
            for(bi = nx; bi >= 0; bi--){
              var bx2 = xMin + (bi / nx) * xSpan;
              var yl = c.lowFn({ x: bx2, y: 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists });
              if(c.guardFn && !c.guardFn({ x: bx2, y: 0, deg: env.deg, vars: env.vars, funcs: env.funcs, lists: env.lists })) continue;
              if(Number.isFinite(yl)) ctx.lineTo(toPxX(bx2, w), toPxY(yl, h));
            }
            ctx.closePath();
            ctx.globalAlpha = 0.22;
            ctx.fill();
            ctx.restore();
            return;
          }

          if(c.kind === 'ineq'){
            ctx.beginPath();
            var isLess = (c.op === '<' || c.op === '<=');
            var edgeY = isLess ? h : 0;
            var sIn = 150, open = false, firstX = 0, lastX = w;
            for(var ii = 0; ii <= sIn; ii++){
              var ix = xMin + (ii / sIn) * xSpan, iy = evalWithGuard(c, ix, 0);
              var pxI = toPxX(ix, w), pyI = toPxY(iy, h);
              if(Number.isFinite(iy)){
                if(!open){ firstX = pxI; ctx.moveTo(pxI, edgeY); ctx.lineTo(pxI, pyI); open = true; }
                else ctx.lineTo(pxI, pyI);
                lastX = pxI;
              }
            }
            if(open){
              ctx.lineTo(lastX, edgeY); ctx.lineTo(firstX, edgeY); ctx.closePath();
              ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
            }
            if(c.dashed) ctx.setLineDash([6, 4]);
          }

          if(c.kind === 'explicit' || c.kind === 'ineq'){
            ctx.beginPath();
            var N = Math.max(240, Math.round(w));
            var penDown = false, prevY = NaN;
            for(var k = 0; k <= N; k++){
              var x = xMin + (k / N) * xSpan;
              var y = evalWithGuard(c, x, 0);
              if(!Number.isFinite(y) || Math.abs(y) > 1e6){ penDown = false; prevY = NaN; continue; }
              var ppx = toPxX(x, w), ppy = toPxY(y, h);
              if(penDown && Number.isFinite(prevY) && Math.abs(y - prevY) > ySpan * 1.6){ penDown = false; }
              if(!penDown){ ctx.moveTo(ppx, ppy); penDown = true; } else { ctx.lineTo(ppx, ppy); }
              prevY = y;
            }
            ctx.stroke();
          } else if(c.kind === 'vline'){
            var vpx = toPxX(c.x, w);
            if(vpx >= -2 && vpx <= w + 2){
              ctx.beginPath(); ctx.moveTo(vpx, 0); ctx.lineTo(vpx, h); ctx.stroke();
            }
          } else if(c.kind === 'implicit'){
            var nxG = 80, nyG = 60, dxG = xSpan / nxG, dyG = ySpan / nyG;
            var vals = new Float64Array((nxG + 1) * (nyG + 1));
            for(var rowG = 0; rowG <= nyG; rowG++){
              var yg = yMin + rowG * dyG;
              for(var colG = 0; colG <= nxG; colG++){
                var xg = xMin + colG * dxG;
                vals[rowG * (nxG + 1) + colG] = evalWithGuard(c, xg, yg);
              }
            }
            ctx.beginPath();
            for(rowG = 0; rowG < nyG; rowG++){
              var y0 = yMin + rowG * dyG, y1 = y0 + dyG;
              for(colG = 0; colG < nxG; colG++){
                var x0 = xMin + colG * dxG, x1 = x0 + dxG;
                var v00 = vals[rowG * (nxG + 1) + colG];
                var v10 = vals[rowG * (nxG + 1) + colG + 1];
                var v01 = vals[(rowG + 1) * (nxG + 1) + colG];
                var v11 = vals[(rowG + 1) * (nxG + 1) + colG + 1];
                if(!Number.isFinite(v00) || !Number.isFinite(v10) || !Number.isFinite(v01) || !Number.isFinite(v11)) continue;
                var ptsCell = [];
                if((v00 > 0) !== (v10 > 0)) ptsCell.push([x0 + (dxG * Math.abs(v00)) / (Math.abs(v00) + Math.abs(v10) || 1), y0]);
                if((v10 > 0) !== (v11 > 0)) ptsCell.push([x1, y0 + (dyG * Math.abs(v10)) / (Math.abs(v10) + Math.abs(v11) || 1)]);
                if((v01 > 0) !== (v11 > 0)) ptsCell.push([x0 + (dxG * Math.abs(v01)) / (Math.abs(v01) + Math.abs(v11) || 1), y1]);
                if((v00 > 0) !== (v01 > 0)) ptsCell.push([x0, y0 + (dyG * Math.abs(v00)) / (Math.abs(v00) + Math.abs(v01) || 1)]);
                if(ptsCell.length >= 2){
                  ctx.moveTo(toPxX(ptsCell[0][0], w), toPxY(ptsCell[0][1], h));
                  ctx.lineTo(toPxX(ptsCell[1][0], w), toPxY(ptsCell[1][1], h));
                }
                if(ptsCell.length === 4){
                  ctx.moveTo(toPxX(ptsCell[2][0], w), toPxY(ptsCell[2][1], h));
                  ctx.lineTo(toPxX(ptsCell[3][0], w), toPxY(ptsCell[3][1], h));
                }
              }
            }
            ctx.stroke();
          } else if(c.kind === 'scatter'){
            c.xs.forEach(function(sxV, si){
              var syV = c.ys[si];
              ctx.beginPath();
              ctx.arc(toPxX(sxV, w), toPxY(syV, h), 4.5, 0, Math.PI * 2);
              ctx.fill();
            });
          } else if(c.kind === 'point'){
            var pdx = toPxX(c.x, w), pdy = toPxY(c.y, h);
            ctx.beginPath(); ctx.arc(pdx, pdy, 5, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
            if(c.showLabel && c.label){
              ctx.font = 'bold 11px system-ui, sans-serif';
              ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
              ctx.fillText(c.label, pdx + 7, pdy - 5);
            }
          } else if(c.kind === 'boxplot' && c.sorted && c.sorted.length >= 2){
            var sArr = c.sorted, bY = toPxY(0, h) - 24;
            var bMin = toPxX(sArr[0], w), bMax = toPxX(sArr[sArr.length-1], w);
            var bQ1 = toPxX(sArr[Math.floor(sArr.length * 0.25)], w);
            var bMed = toPxX(sArr[Math.floor(sArr.length * 0.5)], w);
            var bQ3 = toPxX(sArr[Math.floor(sArr.length * 0.75)], w);
            ctx.globalAlpha = 0.2; ctx.fillRect(bQ1, bY - 12, bQ3 - bQ1, 24); ctx.globalAlpha = 1;
            ctx.strokeRect(bQ1, bY - 12, bQ3 - bQ1, 24);
            ctx.beginPath();
            ctx.moveTo(bMin, bY); ctx.lineTo(bQ1, bY); ctx.moveTo(bQ3, bY); ctx.lineTo(bMax, bY);
            ctx.moveTo(bMin, bY - 8); ctx.lineTo(bMin, bY + 8); ctx.moveTo(bMax, bY - 8); ctx.lineTo(bMax, bY + 8);
            ctx.moveTo(bMed, bY - 12); ctx.lineTo(bMed, bY + 12);
            ctx.stroke();
          }
          ctx.restore();
        });

        /* Draw Smart Key Point Dots */
        lastSolved.keyPts.forEach(function(pt){
          var pxK = toPxX(pt.x, w), pyK = toPxY(pt.y, h);
          var isHi = highlightPt && highlightPt.x === pt.x && highlightPt.y === pt.y;
          ctx.save();
          ctx.beginPath();
          ctx.arc(pxK, pyK, isHi ? 6.5 : 4.2, 0, Math.PI * 2);
          ctx.fillStyle = isHi ? '#facc15' : (state.dark ? '#e2e8f0' : '#475569');
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = pt.color;
          ctx.stroke();
          ctx.restore();
        });
      }

      function renderRows(){
        compileProgram();
        var w = wrapEl ? (wrapEl.clientWidth || 320) : 320;
        var h = wrapEl ? (wrapEl.clientHeight || 240) : 240;
        solveKeyPoints(w, h);
        drawCanvas();
        renderKeyPointsStrip();

        exprsEl.innerHTML = '';
        state.rows.forEach(function(row, idx){
          var meta = (lastSolved.meta && lastSolved.meta[idx]) || {};
          var div = document.createElement('div');
          div.className = 'cs-gs-row' + (state.focusIdx === idx ? ' is-focused' : '');

          if(row.type === 'table' && Array.isArray(row.columns)){
            var c0 = row.columns[0] || { latex: 'x_1', values: [] };
            var c1 = row.columns[1] || { latex: 'y_1', values: [] };
            div.innerHTML = '<div class="cs-gs-row-top">'
              + '<button type="button" class="cs-gs-swatch' + (row.visible ? '' : ' is-off') + '" style="background:' + row.color + '" title="Toggle visibility"></button>'
              + '<strong style="font-size:.78rem;flex:1">' + (ar ? 'جدول بيانات' : 'Data Table') + ' (' + c0.latex + ', ' + c1.latex + ')</strong>'
              + '<button type="button" class="cs-gs-del" aria-label="Remove">&times;</button></div>'
              + '<div class="cs-gs-tbl-box">'
              + '<input type="text" class="cs-gs-tbl-in" data-col="0" value="' + (c0.values || []).join(', ') + '" aria-label="x1 values">'
              + '<input type="text" class="cs-gs-tbl-in" data-col="1" value="' + (c1.values || []).join(', ') + '" aria-label="y1 values">'
              + '</div>'
              + '<div class="cs-gs-row-meta"><span>' + meta.note + '</span></div>';
            div.querySelector('.cs-gs-swatch').onclick = function(){ row.visible = !row.visible; renderRows(); };
            div.querySelector('.cs-gs-del').onclick = function(){ state.rows.splice(idx, 1); renderRows(); };
            div.querySelectorAll('.cs-gs-tbl-in').forEach(function(inp){
              inp.oninput = function(){
                var ci = parseInt(this.getAttribute('data-col'), 10);
                row.columns[ci].values = this.value.split(',').map(function(s){ return s.trim(); }).filter(Boolean);
                compileProgram(); drawCanvas();
              };
            });
            exprsEl.appendChild(div);
            return;
          }

          var top = document.createElement('div');
          top.className = 'cs-gs-row-top';
          var sw = document.createElement('button');
          sw.type = 'button';
          sw.className = 'cs-gs-swatch' + (row.visible ? '' : ' is-off');
          sw.style.background = row.color;
          sw.title = ar ? 'إظهار / إخفاء' : 'Show / Hide';
          sw.onclick = function(){ row.visible = !row.visible; renderRows(); };

          var inp = document.createElement('input');
          inp.type = 'text';
          inp.className = 'cs-gs-inp';
          inp.value = row.latex;
          inp.placeholder = ar ? 'أدخل معادلة للرسم البياني' : 'Enter equation (e.g. y = 2x + 1)';
          inp.setAttribute('aria-label', ar ? ('المعادلة ' + (idx + 1)) : ('Expression ' + (idx + 1)));
          inp.onfocus = function(){ state.focusIdx = idx; exprsEl.querySelectorAll('.cs-gs-row').forEach(function(rEl, ri){ rEl.classList.toggle('is-focused', ri === idx); }); };
          inp.oninput = function(){
            row.latex = this.value;
            compileProgram();
            solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240);
            drawCanvas();
            renderKeyPointsStrip();
            var m2 = (lastSolved.meta && lastSolved.meta[idx]) || {};
            var mEl = div.querySelector('.cs-gs-val');
            if(mEl) mEl.textContent = m2.err || m2.valueText || '';
          };
          inp.onkeydown = function(ev){
            if(ev.key === 'Enter'){
              ev.preventDefault();
              state.rows.splice(idx + 1, 0, makeRow('', COLORS[(state.rows.length) % COLORS.length]));
              state.focusIdx = idx + 1;
              renderRows();
              var nextInp = exprsEl.querySelectorAll('.cs-gs-inp')[state.focusIdx];
              if(nextInp) nextInp.focus();
            }
          };

          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'cs-gs-del';
          del.innerHTML = '&times;';
          del.setAttribute('aria-label', ar ? 'حذف المعادلة' : 'Delete expression');
          del.onclick = function(){
            state.rows.splice(idx, 1);
            if(!state.rows.length) state.rows.push(makeRow('', COLORS[0]));
            state.focusIdx = Math.max(0, Math.min(state.focusIdx, state.rows.length - 1));
            renderRows();
          };

          top.appendChild(sw); top.appendChild(inp); top.appendChild(del);
          div.appendChild(top);

          if(meta.valueText || meta.err){
            var mRow = document.createElement('div');
            mRow.className = 'cs-gs-row-meta';
            mRow.innerHTML = '<span class="' + (meta.err ? 'cs-gs-err' : 'cs-gs-val') + '">' + (meta.err || meta.valueText) + '</span>';
            div.appendChild(mRow);
          }

          if(meta.isSlider && meta.freeVar){
            var curV = lastSolved.env.vars[meta.freeVar];
            var bnd = state.sliderBounds[meta.freeVar] || { min: Math.min(-10, Math.floor(curV - 10)), max: Math.max(10, Math.ceil(curV + 10)), step: Math.abs(curV) >= 5 ? 0.5 : 0.1 };
            state.sliderBounds[meta.freeVar] = bnd;
            var sWrap = document.createElement('div');
            sWrap.className = 'cs-gs-slider-wrap';
            var rInp = document.createElement('input');
            rInp.type = 'range'; rInp.className = 'cs-gs-slider';
            rInp.min = String(bnd.min); rInp.max = String(bnd.max); rInp.step = String(bnd.step); rInp.value = String(curV);
            rInp.oninput = function(){
              row.latex = meta.freeVar + ' = ' + this.value;
              inp.value = row.latex;
              compileProgram();
              solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240);
              drawCanvas();
              renderKeyPointsStrip();
              var vEl = div.querySelector('.cs-gs-val');
              if(vEl) vEl.textContent = row.latex;
            };
            sWrap.innerHTML = '<span>' + bnd.min + '</span>';
            sWrap.appendChild(rInp);
            sWrap.insertAdjacentHTML('beforeend', '<span>' + bnd.max + '</span>');
            div.appendChild(sWrap);
          }

          exprsEl.appendChild(div);
        });
      }

      /* Wire toolbar & zoom & keypad */
      container.querySelectorAll('[data-gs]').forEach(function(btn){
        btn.onclick = function(){
          var act = this.getAttribute('data-gs');
          if(act === 'add-eq'){
            state.rows.push(makeRow('', COLORS[state.rows.length % COLORS.length]));
            state.focusIdx = state.rows.length - 1;
            renderRows();
            var inps = exprsEl.querySelectorAll('.cs-gs-inp');
            if(inps[inps.length - 1]) inps[inps.length - 1].focus();
          } else if(act === 'add-tbl'){
            state.rows.push(makeRow('', COLORS[state.rows.length % COLORS.length], {
              type: 'table',
              columns: [{ latex: 'x_1', values: ['1', '2', '3', '4', '5'] }, { latex: 'y_1', values: ['2.1', '3.9', '6.2', '8.0', '9.8'] }]
            }));
            state.rows.push(makeRow('y_1 ~ m x_1 + b', COLORS[(state.rows.length) % COLORS.length]));
            renderRows();
          } else if(act === 'deg'){
            state.deg = !state.deg;
            this.textContent = ar ? (state.deg ? 'درجة' : 'راديان') : (state.deg ? 'DEG' : 'RAD');
            this.classList.toggle('is-on', state.deg);
            renderRows();
          } else if(act === 'frac'){
            state.frac = !state.frac;
            this.classList.toggle('is-on', state.frac);
            renderRows();
          } else if(act === 'keypad'){
            state.showKeypad = !state.showKeypad;
            this.classList.toggle('is-on', state.showKeypad);
            if(keypadEl) keypadEl.hidden = !state.showKeypad;
            setTimeout(function(){ drawCanvas(); }, 20);
          } else if(act === 'clear'){
            state.rows = [makeRow('', COLORS[0])];
            state.focusIdx = 0; highlightPt = null;
            renderRows();
          } else if(act === 'zin'){
            state.scale = Math.min(240, state.scale * 1.25);
            solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240); drawCanvas(); renderKeyPointsStrip();
          } else if(act === 'zout'){
            state.scale = Math.max(4, state.scale * 0.8);
            solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240); drawCanvas(); renderKeyPointsStrip();
          } else if(act === 'home'){
            state.cx = 0; state.cy = 0; state.scale = 36; highlightPt = null;
            solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240); drawCanvas(); renderKeyPointsStrip();
          }
        };
      });

      if(keypadEl){
        keypadEl.querySelectorAll('.cs-gs-kbtn').forEach(function(kb){
          kb.onclick = function(){
            var tok = this.getAttribute('data-k');
            var inps = exprsEl.querySelectorAll('.cs-gs-inp');
            var inp = inps[state.focusIdx] || inps[0];
            if(!inp) return;
            var cur = inp.value || '';
            if(tok === 'AC'){ inp.value = ''; }
            else if(tok === 'BKSP'){ inp.value = cur.slice(0, -1); }
            else {
              var st = typeof inp.selectionStart === 'number' ? inp.selectionStart : cur.length;
              var en = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : cur.length;
              inp.value = cur.slice(0, st) + tok + cur.slice(en);
            }
            if(state.rows[state.focusIdx]) state.rows[state.focusIdx].latex = inp.value;
            compileProgram(); drawCanvas();
            var m = (lastSolved.meta && lastSolved.meta[state.focusIdx]) || {};
            var rowEl = inp.closest('.cs-gs-row');
            var valEl = rowEl && rowEl.querySelector('.cs-gs-val');
            if(valEl) valEl.textContent = m.valueText || '';
          };
        });
      }

      /* Pan & Zoom & Trace on Canvas */
      if(wrapEl && typeof wrapEl.addEventListener === 'function'){
        var drag = false, dX = 0, dY = 0, sCx = 0, sCy = 0;
        wrapEl.addEventListener('mousedown', function(e){
          if(e.target.closest && e.target.closest('.cs-gs-zoom-pad')) return;
          drag = true; dX = e.clientX; dY = e.clientY; sCx = state.cx; sCy = state.cy;
        });
        window.addEventListener('mousemove', function(e){
          if(!drag) return;
          state.cx = sCx - (e.clientX - dX) / state.scale;
          state.cy = sCy + (e.clientY - dY) / state.scale;
          drawCanvas();
        });
        window.addEventListener('mouseup', function(){
          if(drag){ drag = false; solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240); drawCanvas(); renderKeyPointsStrip(); }
        });
        wrapEl.addEventListener('wheel', function(e){
          e.preventDefault();
          var factor = e.deltaY < 0 ? 1.12 : 0.89;
          state.scale = Math.max(4, Math.min(240, state.scale * factor));
          solveKeyPoints(wrapEl.clientWidth || 320, wrapEl.clientHeight || 240); drawCanvas(); renderKeyPointsStrip();
        }, { passive: false });
        wrapEl.addEventListener('mousemove', function(e){
          if(drag || !tipEl) return;
          var rect = wrapEl.getBoundingClientRect();
          var mx = toWorldX(e.clientX - rect.left, rect.width || 320);
          var my = toWorldY(e.clientY - rect.top, rect.height || 240);
          /* Snap to key point or nearest curve */
          var bestTxt = '', bestDist = 18 / state.scale;
          lastSolved.keyPts.forEach(function(pt){
            var dd = Math.hypot(pt.x - mx, pt.y - my);
            if(dd < bestDist){ bestDist = dd; bestTxt = '(' + _fmtCoord(pt.x) + ', ' + _fmtCoord(pt.y) + ')'; }
          });
          if(!bestTxt){
            lastSolved.curves.forEach(function(c){
              if(c.kind !== 'explicit') return;
              var cyVal = c.fn({ x: mx, y: 0, deg: lastSolved.env.deg, vars: lastSolved.env.vars, funcs: lastSolved.env.funcs, lists: lastSolved.env.lists });
              if(Number.isFinite(cyVal) && Math.abs(cyVal - my) < 16 / state.scale){
                bestTxt = '(' + _fmtCoord(mx) + ', ' + _fmtCoord(cyVal) + ')';
              }
            });
          }
          if(bestTxt){ tipEl.style.display = 'block'; tipEl.textContent = bestTxt; }
          else { tipEl.style.display = 'none'; }
        });
      }

      if(typeof ResizeObserver === 'function' && rootEl){
        try {
          var rObs = new ResizeObserver(function(){
            rootEl.classList.toggle('is-compact', (rootEl.clientWidth || 400) < 620);
            drawCanvas();
          });
          rObs.observe(rootEl);
        } catch(_){}
      }

      renderRows();

      return {
        _dark: state.dark,
        setExpression: function(spec){
          if(!spec) return;
          if(spec.type === 'table' && Array.isArray(spec.columns)){
            var tblRow = makeRow('', spec.color || COLORS[state.rows.length % COLORS.length], { id: spec.id, type: 'table', columns: spec.columns });
            state.rows.unshift(tblRow);
          } else {
            var idxE = -1;
            if(spec.id) for(var ii = 0; ii < state.rows.length; ii++) if(state.rows[ii].id === spec.id) idxE = ii;
            if(idxE !== -1){
              state.rows[idxE].latex = spec.latex || '';
              if(spec.color) state.rows[idxE].color = spec.color;
            } else {
              state.rows.push(makeRow(spec.latex || '', spec.color || COLORS[state.rows.length % COLORS.length], { id: spec.id, showLabel: spec.showLabel, label: spec.label }));
            }
          }
          renderRows();
        },
        setExpressions: function(list){
          if(!Array.isArray(list)) return;
          list.forEach(this.setExpression.bind(this));
        },
        setBlank: function(){
          state.rows = [];
          state.focusIdx = 0; highlightPt = null;
          renderRows();
        },
        updateSettings: function(patch){
          if(patch && typeof patch.invertedColors === 'boolean'){
            state.dark = patch.invertedColors;
            this._dark = state.dark;
            if(rootEl) rootEl.classList.toggle('is-dark', state.dark);
            drawCanvas();
          }
        },
        resize: function(){
          if(rootEl) rootEl.classList.toggle('is-compact', (rootEl.clientWidth || 400) < 620);
          drawCanvas();
        },
        getState: function(){
          return { cx: state.cx, cy: state.cy, scale: state.scale, deg: state.deg, rows: state.rows.map(function(r){ return Object.assign({}, r); }) };
        },
        setState: function(st){
          if(!st) return;
          if(typeof st.cx === 'number') state.cx = st.cx;
          if(typeof st.cy === 'number') state.cy = st.cy;
          if(typeof st.scale === 'number') state.scale = st.scale;
          if(typeof st.deg === 'boolean') state.deg = st.deg;
          if(Array.isArray(st.rows)) state.rows = st.rows.map(function(r){ return Object.assign({}, r); });
          renderRows();
        },
        destroy: function(){
          container.innerHTML = '';
        }
      };
    }

    return { create: create, _cleanExpr: _cleanExpr, _compile: _compile };
  })();
  window.CSGraphStudio = CSGraphStudio;

  function _flushPendingExpressions(){
    if(!_apiCalc || typeof _apiCalc.setExpression !== 'function' || !_pendingExpressions.length) return;
    var queue = _pendingExpressions.slice();
    _pendingExpressions = [];
    queue.forEach(function(item){
      if(item && item.clear && typeof _apiCalc.setBlank === 'function'){
        try { _apiCalc.setBlank(); } catch(e){}
      } else if(item && item.latex){
        try {
          _apiCalc.setExpression({
            id: item.id || ('expr_' + Date.now() + '_' + Math.random().toString(36).slice(2,6)),
            latex: item.latex,
            color: item.color || '#2563eb'
          });
        } catch(e){}
      }
    });
  }

  var MODES = {
    graphing: {
      name: 'Graphing',
      url: 'https://www.desmos.com/calculator?embed'
    },
    scientific: {
      name: 'Scientific',
      url: 'https://www.desmos.com/scientific?embed'
    },
    fourFunction: {
      name: 'Quick Calc',
      url: 'https://www.desmos.com/fourfunction?embed'
    },
    distributions: {
      name: 'Distributions',
      isCustom: true
    }
  };

  /* ── Stats Math Helpers ── */
  function _erf(x){
    var sign = x < 0 ? -1 : 1; x = Math.abs(x);
    var a1=0.254829592, a2=-0.284496736, a3=1.421413741, a4=-1.453152027, a5=1.061405429, p=0.3275911;
    var t = 1 / (1 + p * x);
    var y = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x));
    return sign * y;
  }
  function _normCdf(x, mu, sigma){
    if(sigma <= 0) return 0;
    var z = (x - mu) / sigma;
    return 0.5 * (1 + _erf(z / Math.SQRT2));
  }
  function _invNorm(p, mu, sigma){
    if(p <= 0) return -Infinity;
    if(p >= 1) return Infinity;
    var q = p < 0.5 ? p : 1 - p;
    var t = Math.sqrt(-2 * Math.log(q));
    var c0 = 2.515517, c1 = 0.802853, c2 = 0.010328;
    var d1 = 1.432788, d2 = 0.189269, d3 = 0.001308;
    var z = t - ((c2 * t + c1) * t + c0) / (((d3 * t + d2) * t + d1) * t + 1);
    if(p < 0.5) z = -z;
    return mu + z * sigma;
  }
  function _logFact(n){
    var s = 0;
    for(var i = 2; i <= n; i++) s += Math.log(i);
    return s;
  }
  function _binomPdf(n, p, k){
    if(k < 0 || k > n || p < 0 || p > 1) return 0;
    if(p === 0) return k === 0 ? 1 : 0;
    if(p === 1) return k === n ? 1 : 0;
    var logC = _logFact(n) - _logFact(k) - _logFact(n - k);
    return Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function _poissonPdf(lambda, k){
    if(k < 0 || lambda <= 0) return 0;
    return Math.exp(-lambda + k * Math.log(lambda) - _logFact(k));
  }

  var _statsDist = 'normCdf';

  function _syncCalcChromeLocale(){
    if(!_calcEl) return;
    var ar = _isArCalc();
    var langKey = ar ? 'ar' : 'en';
    var changed = _calcEl._csLang !== langKey;
    _calcEl._csLang = langKey;
    _calcEl.setAttribute('dir', ar ? 'rtl' : 'ltr');
    _calcEl.setAttribute('aria-label', ar ? 'الآلة الحاسبة' : 'Floating Exam Calculator');

    var titleSpan = _calcEl.querySelector('.cs-fcalc-title span');
    if(titleSpan) titleSpan.textContent = ar ? 'الآلة الحاسبة' : 'Calculator';

    var tabLabels = {
      scientific: ar ? 'علمي' : 'Scientific',
      graphing: ar ? 'بياني' : 'Graph',
      distributions: '📊 ' + (ar ? 'إحصاء' : 'Stats')
    };
    _calcEl.querySelectorAll('.cs-fcalc-tab').forEach(function(btn){
      var m = btn.getAttribute('data-mode');
      if(tabLabels[m]) btn.textContent = tabLabels[m];
    });

    var dockBtn = _calcEl.querySelector('#cs-fcalc-dock-btn');
    if(dockBtn){
      dockBtn.title = ar ? 'تثبيت جانبي / تقسيم الشاشة' : 'Dock Side / Split Screen';
      dockBtn.setAttribute('aria-label', ar ? 'تثبيت جانبي' : 'Dock side');
    }
    var maxBtn = _calcEl.querySelector('#cs-fcalc-max-btn');
    if(maxBtn){
      maxBtn.title = _isMaximized ? (ar ? 'استعادة' : 'Restore') : (ar ? 'توسيع / استعادة' : 'Expand / Restore');
      maxBtn.setAttribute('aria-label', _isMaximized ? (ar ? 'استعادة' : 'Restore') : (ar ? 'توسيع' : 'Expand'));
    }
    var minBtn = _calcEl.querySelector('#cs-fcalc-min-btn');
    if(minBtn){
      minBtn.title = _isMinimized ? (ar ? 'استعادة' : 'Restore') : (ar ? 'تصغير' : 'Minimize');
      minBtn.setAttribute('aria-label', _isMinimized ? (ar ? 'استعادة' : 'Restore') : (ar ? 'تصغير' : 'Minimize'));
    }
    var closeBtn = _calcEl.querySelector('#cs-fcalc-close-btn');
    if(closeBtn){
      closeBtn.title = ar ? 'إغلاق' : 'Close';
      closeBtn.setAttribute('aria-label', ar ? 'إغلاق' : 'Close');
    }

    var presetLbl = _calcEl.querySelector('#cs-fcalc-presets-lbl');
    if(presetLbl) presetLbl.textContent = '⚡ ' + (ar ? 'نماذج:' : 'Presets:');
    var pMap = {
      linear: ar ? 'خطي' : 'y=mx+b',
      quadratic: ar ? 'تربيعي' : 'y=ax²+bx+c',
      system: ar ? 'معادلتان' : 'System',
      trig: ar ? 'جيبية' : 'sin(x)',
      circle: ar ? 'دائرة' : 'Circle',
      regression: ar ? 'انحدار' : 'Regression',
      clear: ar ? 'مسح' : 'Clear'
    };
    _calcEl.querySelectorAll('.cs-fcalc-preset-btn').forEach(function(btn){
      var pk = btn.getAttribute('data-preset');
      if(pMap[pk]) btn.textContent = pMap[pk];
    });
    var extA = _calcEl.querySelector('#cs-fcalc-ext-link');
    if(extA) extA.textContent = ar ? 'فتح خارجي ↗' : 'Desmos ↗';

    if(changed && _calcEl.style.display === 'flex'){
      if(_apiCalc && _apiMode === 'graphing' && typeof _apiCalc.destroy === 'function'){
        try { _apiCalc.destroy(); } catch(_){}
        _apiCalc = null;
        _apiMode = null;
      }
      _switchMode(_activeMode);
    }
  }

  function _buildCalcDOM(){
    if(_calcEl){
      _syncCalcChromeLocale();
      return _calcEl;
    }
    _ensureCalcUiCss();

    _calcEl = document.createElement('div');
    _calcEl.id = 'cs-floating-calc';
    _calcEl.setAttribute('role', 'dialog');
    var ar = _isArCalc();
    _calcEl._csLang = ar ? 'ar' : 'en';
    _calcEl.setAttribute('dir', ar ? 'rtl' : 'ltr');
    _calcEl.setAttribute('aria-label', ar ? 'الآلة الحاسبة' : 'Floating Exam Calculator');
    if(_isDarkMode()) _calcEl.classList.add('is-dark');

    _calcEl.style.cssText = [
      'position:fixed',
      'top:64px',
      'right:12px',
      'width:min(540px, calc(100vw - 20px))',
      'height:min(650px, calc(100dvh - 80px))',
      'min-width:min(310px, calc(100vw - 16px))',
      'min-height:360px',
      'max-width:96vw',
      'max-height:94vh',
      'z-index:99995',
      'display:none',
      'flex-direction:column',
      'overflow:hidden',
      'resize:both'
    ].join(';');

    _calcEl.innerHTML = [
      '<div id="cs-fcalc-header">',
        '<span class="cs-fcalc-title">🧮 <span>' + (ar ? 'الآلة الحاسبة' : 'Calculator') + '</span></span>',
        '<div class="cs-fcalc-tabs" role="tablist">',
          '<button type="button" class="cs-fcalc-tab is-active" data-mode="scientific" role="tab">' + (ar ? 'علمي' : 'Scientific') + '</button>',
          '<button type="button" class="cs-fcalc-tab" data-mode="graphing" role="tab">' + (ar ? 'بياني' : 'Graph') + '</button>',
          '<button type="button" class="cs-fcalc-tab" data-mode="distributions" role="tab">📊 ' + (ar ? 'إحصاء' : 'Stats') + '</button>',
        '</div>',
        '<button type="button" id="cs-fcalc-dock-btn" class="cs-fcalc-win-btn" title="' + (ar ? 'تثبيت جانبي / تقسيم الشاشة' : 'Dock Side / Split Screen') + '" aria-label="' + (ar ? 'تثبيت جانبي' : 'Dock side') + '">◫</button>',
        '<button type="button" id="cs-fcalc-max-btn" class="cs-fcalc-win-btn" title="' + (ar ? 'توسيع / استعادة' : 'Expand / Restore') + '" aria-label="' + (ar ? 'توسيع' : 'Expand') + '">⛶</button>',
        '<button type="button" id="cs-fcalc-min-btn" class="cs-fcalc-win-btn" title="' + (ar ? 'تصغير' : 'Minimize') + '" aria-label="' + (ar ? 'تصغير' : 'Minimize') + '">_</button>',
        '<button type="button" id="cs-fcalc-close-btn" class="cs-fcalc-win-btn" title="' + (ar ? 'إغلاق' : 'Close') + '" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">&times;</button>',
      '</div>',
      '<div id="cs-fcalc-presets-bar" style="background:var(--subtle,#f1f5f9);border-bottom:1px solid var(--border,#e2e8f0);padding:4px 10px;display:none;align-items:center;gap:6px;font-size:.72rem;flex-shrink:0;overflow-x:auto">',
        '<span id="cs-fcalc-presets-lbl" style="font-weight:700;color:var(--text-muted,#64748b);display:flex;align-items:center;gap:3px;white-space:nowrap">⚡ ' + (ar ? 'نماذج:' : 'Presets:') + '</span>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="linear" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#1e40af;white-space:nowrap">' + (ar ? 'خطي' : 'y=mx+b') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="quadratic" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#6b21a8;white-space:nowrap">' + (ar ? 'تربيعي' : 'y=ax²+bx+c') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="system" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#047857;white-space:nowrap">' + (ar ? 'معادلتان' : 'System') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="trig" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#c026d3;white-space:nowrap">' + (ar ? 'جيبية' : 'sin(x)') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="circle" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#b45309;white-space:nowrap">' + (ar ? 'دائرة' : 'Circle') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="regression" style="background:var(--panel,#fff);border:1px solid var(--border,#cbd5e1);border-radius:4px;padding:2px 7px;cursor:pointer;font-size:.72rem;font-weight:600;color:#0d9488;white-space:nowrap">' + (ar ? 'انحدار' : 'Regression') + '</button>',
        '<button type="button" class="cs-fcalc-preset-btn" data-preset="clear" style="margin-inline-start:auto;background:transparent;border:1px solid #fca5a5;border-radius:4px;padding:2px 6px;cursor:pointer;font-size:.7rem;color:#b91c1c;font-weight:600;white-space:nowrap">' + (ar ? 'مسح' : 'Clear') + '</button>',
        (!window.STANDALONE_ANDROID ? '<a id="cs-fcalc-ext-link" href="https://www.desmos.com/calculator" target="_blank" rel="noopener" style="font-size:.7rem;font-weight:700;color:var(--indigo,#2563eb);text-decoration:none;white-space:nowrap">' + (ar ? 'فتح خارجي ↗' : 'Desmos ↗') + '</a>' : ''),
      '</div>',
      '<div id="cs-fcalc-body">',
        '<div id="cs-fcalc-api-box"></div>',
        '<iframe id="cs-fcalc-frame" title="' + (ar ? 'الآلة الحاسبة البيانية' : 'Desmos Calculator') + '" style="position:relative;width:100%;height:100%;border:none;display:none" src="about:blank"></iframe>',
        '<div id="cs-fcalc-stats" style="display:none;width:100%;height:100%;overflow-y:auto;padding:12px;box-sizing:border-box;font-size:.85rem"></div>',
        '<div id="cs-fcalc-shield" style="position:absolute;inset:0;z-index:9999;display:none;background:transparent;cursor:move"></div>',
      '</div>'
    ].join('');

    document.body.appendChild(_calcEl);

    // Wire close, minimize, maximize
    var closeBtn = _calcEl.querySelector('#cs-fcalc-close-btn');
    if(closeBtn) closeBtn.onclick = function(){ window.closeFloatingCalc(); };

    var dockBtn = _calcEl.querySelector('#cs-fcalc-dock-btn');
    if(dockBtn) dockBtn.onclick = function(){ _toggleDock(); };

    var minBtn = _calcEl.querySelector('#cs-fcalc-min-btn');
    if(minBtn) minBtn.onclick = function(){ _toggleMinimize(); };

    var maxBtn = _calcEl.querySelector('#cs-fcalc-max-btn');
    if(maxBtn) maxBtn.onclick = function(){ _toggleMaximize(); };

    // Wire tabs
    var tabs = _calcEl.querySelectorAll('.cs-fcalc-tab');
    tabs.forEach(function(btn){
      btn.onclick = function(){
        var mode = this.getAttribute('data-mode');
        _switchMode(mode);
      };
    });

    // Wire presets
    var presetBtns = _calcEl.querySelectorAll('.cs-fcalc-preset-btn');
    presetBtns.forEach(function(btn){
      btn.onclick = function(){
        var preset = this.getAttribute('data-preset');
        _applyFloatingPreset(preset);
      };
    });

    _makeHeaderDraggable(_calcEl, _calcEl.querySelector('#cs-fcalc-header'));

    // ResizeObserver to ensure Desmos refits canvas when resized by user
    if(window.ResizeObserver){
      try{
        var ro = new ResizeObserver(function(){
          if(_apiCalc && typeof _apiCalc.resize === 'function'){
            _apiCalc.resize();
          }
        });
        ro.observe(_calcEl);
      }catch(e){}
    }

    return _calcEl;
  }

  function _copyExprFallback(exprList){
    if(!exprList || !exprList.length) return;
    var txt = exprList.join('\n');
    if(navigator.clipboard && typeof navigator.clipboard.writeText === 'function'){
      navigator.clipboard.writeText(txt).catch(function(){});
    }
    var existing = document.getElementById('cs-fcalc-copy-toast');
    if(existing) existing.remove();
    var t = document.createElement('div');
    t.id = 'cs-fcalc-copy-toast';
    t.style.cssText = 'position:absolute;bottom:10px;left:50%;transform:translateX(-50%);background:#1e293b;color:#fff;padding:6px 12px;border-radius:8px;font-size:.75rem;font-weight:600;z-index:10000;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;white-space:nowrap';
    t.textContent = _isArCalc()
      ? '📋 تم نسخ المعادلة — الصقها داخل الآلة الحاسبة'
      : '📋 Copied — click inside Desmos & press Ctrl+V / ⌘V';
    var body = _calcEl && _calcEl.querySelector('#cs-fcalc-body');
    if(body){
      body.appendChild(t);
      setTimeout(function(){ if(t && t.parentElement) t.remove(); }, 3200);
    }
  }

  function _applyFloatingPreset(preset){
    if(_activeMode !== 'graphing'){
      _switchMode('graphing');
    }
    if(!_apiCalc || typeof _apiCalc.setExpression !== 'function'){
      var map = {
        linear: ['y = 2x + 1'],
        quadratic: ['y = x^2 - 4x + 3', '(2, -1)'],
        system: ['y = 2x - 1', 'y = -x + 5', '(2, 3)'],
        trig: ['y = \\sin(x)', 'y = \\cos(x)'],
        circle: ['(x - 2)^2 + (y + 1)^2 = 16', '(2, -1)'],
        regression: ['y_1 \\sim m x_1 + b']
      };
      if(map[preset]) _copyExprFallback(map[preset]);
      return;
    }
    if(preset === 'clear'){
      _apiCalc.setBlank();
      return;
    }
    _apiCalc.setBlank();
    if(preset === 'linear'){
      _apiCalc.setExpression({ id: 'l1', latex: 'y = 2x + 1', color: '#2563eb' });
    } else if(preset === 'quadratic'){
      _apiCalc.setExpression({ id: 'q1', latex: 'y = x^2 - 4x + 3', color: '#7c3aed' });
      _apiCalc.setExpression({ id: 'v1', latex: '(2, -1)', color: '#dc2626', showLabel: true, label: 'Vertex (2, -1)' });
    } else if(preset === 'system'){
      _apiCalc.setExpression({ id: 's1', latex: 'y = 2x - 1', color: '#2563eb' });
      _apiCalc.setExpression({ id: 's2', latex: 'y = -x + 5', color: '#dc2626' });
      _apiCalc.setExpression({ id: 'p1', latex: '(2, 3)', color: '#059669', showLabel: true, label: 'Intersection (2, 3)' });
    } else if(preset === 'trig'){
      _apiCalc.setExpression({ id: 't1', latex: 'y = \\sin(x)', color: '#c026d3' });
      _apiCalc.setExpression({ id: 't2', latex: 'y = \\cos(x)', color: '#0284c7' });
    } else if(preset === 'circle'){
      _apiCalc.setExpression({ id: 'c1', latex: '(x - 2)^2 + (y + 1)^2 = 16', color: '#b45309' });
      _apiCalc.setExpression({ id: 'ctr', latex: '(2, -1)', color: '#b45309', showLabel: true, label: 'Center (2, -1), r=4' });
    } else if(preset === 'regression'){
      _apiCalc.setExpression({
        id: 't1',
        type: 'table',
        columns: [
          { latex: 'x_1', values: [1, 2, 3, 4, 5, 6] },
          { latex: 'y_1', values: [2.3, 3.8, 5.1, 7.2, 8.9, 10.4] }
        ]
      });
      _apiCalc.setExpression({ id: 'r1', latex: 'y_1 \\sim m x_1 + b', color: '#0d9488' });
      _apiCalc.setExpression({ id: 'res', latex: 'e_1 = y_1 - (m x_1 + b)', color: '#dc2626' });
    }
  }

  function _renderStatsUI(container){
    var ar = _isArCalc();
    var html = [
      '<div dir="' + (ar ? 'rtl' : 'ltr') + '">',
      '<div style="display:flex;gap:4px;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px">',
        '<button type="button" class="cs-sdist-btn" data-dist="normCdf" style="flex:1;padding:6px 5px;border-radius:6px;font-size:.74rem;font-weight:700;cursor:pointer;border:1px solid '+(_statsDist==='normCdf'?'#4f46e5':'#cbd5e1')+';background:'+(_statsDist==='normCdf'?'#4f46e5':'#fff')+';color:'+(_statsDist==='normCdf'?'#fff':'#334155')+'">'+(ar?'الطبيعي التراكمي':'Normal CDF')+'</button>',
        '<button type="button" class="cs-sdist-btn" data-dist="invNorm" style="flex:1;padding:6px 5px;border-radius:6px;font-size:.74rem;font-weight:700;cursor:pointer;border:1px solid '+(_statsDist==='invNorm'?'#4f46e5':'#cbd5e1')+';background:'+(_statsDist==='invNorm'?'#4f46e5':'#fff')+';color:'+(_statsDist==='invNorm'?'#fff':'#334155')+'">'+(ar?'الطبيعي العكسي':'invNorm')+'</button>',
        '<button type="button" class="cs-sdist-btn" data-dist="binom" style="flex:1;padding:6px 5px;border-radius:6px;font-size:.74rem;font-weight:700;cursor:pointer;border:1px solid '+(_statsDist==='binom'?'#4f46e5':'#cbd5e1')+';background:'+(_statsDist==='binom'?'#4f46e5':'#fff')+';color:'+(_statsDist==='binom'?'#fff':'#334155')+'">'+(ar?'ذو الحدين':'Binomial')+'</button>',
        '<button type="button" class="cs-sdist-btn" data-dist="poisson" style="flex:1;padding:6px 5px;border-radius:6px;font-size:.74rem;font-weight:700;cursor:pointer;border:1px solid '+(_statsDist==='poisson'?'#4f46e5':'#cbd5e1')+';background:'+(_statsDist==='poisson'?'#4f46e5':'#fff')+';color:'+(_statsDist==='poisson'?'#fff':'#334155')+'">'+(ar?'بواسون':'Poisson')+'</button>',
      '</div>',
      '<div id="cs-sdist-body"></div>',
      '</div>'
    ].join('');

    container.innerHTML = html;

    var btns = container.querySelectorAll('.cs-sdist-btn');
    btns.forEach(function(b){
      b.onclick = function(){
        _statsDist = this.getAttribute('data-dist');
        _renderStatsUI(container);
      };
    });

    var bodyEl = container.querySelector('#cs-sdist-body');
    if(_statsDist === 'normCdf') _renderNormCdf(bodyEl);
    else if(_statsDist === 'invNorm') _renderInvNorm(bodyEl);
    else if(_statsDist === 'binom') _renderBinom(bodyEl);
    else if(_statsDist === 'poisson') _renderPoisson(bodyEl);
  }

  function _renderNormCdf(body){
    var ar = _isArCalc();
    body.innerHTML = [
      '<div style="background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:10px">',
        '<div style="font-weight:700;font-size:.84rem;margin-bottom:8px;color:#1e3a8a">' + (ar ? 'التوزيع الطبيعي التراكمي (μ ، σ²)' : 'Normal Distribution: X ~ N(μ, σ²)') + '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',
          '<label for="cs-sc-mu" style="font-size:.76rem;color:#64748b">' + (ar ? 'المتوسط (μ):' : 'Mean (μ):') + '<br><input type="number" id="cs-sc-mu" value="0" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-sigma" style="font-size:.76rem;color:#64748b">' + (ar ? 'الانحراف المعياري (σ):' : 'Std Dev (σ):') + '<br><input type="number" id="cs-sc-sigma" value="1" min="0.0001" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
        '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">',
          '<label for="cs-sc-lower" style="font-size:.76rem;color:#64748b">' + (ar ? 'الحد الأدنى:' : 'Lower (a):') + '<br><input type="number" id="cs-sc-lower" value="-1.96" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-upper" style="font-size:.76rem;color:#64748b">' + (ar ? 'الحد الأعلى:' : 'Upper (b):') + '<br><input type="number" id="cs-sc-upper" value="1.96" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
        '</div>',
      '</div>',
      '<div id="cs-sc-result" style="background:#e0e7ff;border:1px solid #c7d2fe;padding:10px;border-radius:8px;margin-bottom:10px;font-family:monospace;font-size:.94rem;font-weight:700;color:#1e1b4b;text-align:center"></div>',
      '<div id="cs-sc-svg" style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:6px;text-align:center"></div>'
    ].join('');

    var muIn = body.querySelector('#cs-sc-mu');
    var sigIn = body.querySelector('#cs-sc-sigma');
    var lowIn = body.querySelector('#cs-sc-lower');
    var upIn = body.querySelector('#cs-sc-upper');
    var resEl = body.querySelector('#cs-sc-result');
    var svgEl = body.querySelector('#cs-sc-svg');

    function calc(){
      var mu = parseFloat(muIn.value) || 0;
      var sigma = parseFloat(sigIn.value) || 1;
      var a = parseFloat(lowIn.value);
      var b = parseFloat(upIn.value);
      if(isNaN(a)) a = -Infinity;
      if(isNaN(b)) b = Infinity;

      var pA = a === -Infinity ? 0 : _normCdf(a, mu, sigma);
      var pB = b === Infinity ? 1 : _normCdf(b, mu, sigma);
      var prob = Math.max(0, pB - pA);

      var za = a === -Infinity ? '−∞' : ((a - mu) / sigma).toFixed(3);
      var zb = b === Infinity ? '+∞' : ((b - mu) / sigma).toFixed(3);

      resEl.innerHTML = ar
        ? ('الاحتمال بين ' + (a===-Infinity?'−∞':a) + ' و ' + (b===Infinity?'+∞':b) + ' = <span style="color:#4f46e5">' + prob.toFixed(5) + '</span><br><span style="font-size:.78rem;font-weight:normal;color:#475569">القيم المعيارية: الأدنى = ' + za + ' ، الأعلى = ' + zb + '</span>')
        : ('P(' + (a===-Infinity?'-∞':a) + ' ≤ X ≤ ' + (b===Infinity?'+∞':b) + ') = <span style="color:#4f46e5">' + prob.toFixed(5) + '</span><br><span style="font-size:.75rem;font-weight:normal;color:#475569">z-scores: z_a = ' + za + ', z_b = ' + zb + '</span>');

      var W = 380, H = 140, pad = 24;
      var minX = mu - 3.5 * sigma, maxX = mu + 3.5 * sigma;
      function sx(x){ return pad + (x - minX) / (maxX - minX) * (W - 2 * pad); }
      function sy(y){ return H - pad - y * (H - 2 * pad) / 0.42; }

      var d = 'M';
      var dShade = 'M';
      var inShade = false;
      var steps = 80;
      for(var i = 0; i <= steps; i++){
        var curX = minX + i * (maxX - minX) / steps;
        var z = (curX - mu) / sigma;
        var curY = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
        var px = sx(curX), py = sy(curY);
        d += (i === 0 ? '' : 'L') + px.toFixed(1) + ',' + py.toFixed(1);

        if(curX >= Math.max(minX, a) && curX <= Math.min(maxX, b)){
          if(!inShade){
            dShade += px.toFixed(1) + ',' + (H - pad) + ' L' + px.toFixed(1) + ',' + py.toFixed(1);
            inShade = true;
          } else {
            dShade += ' L' + px.toFixed(1) + ',' + py.toFixed(1);
          }
        } else if(inShade){
          dShade += ' L' + px.toFixed(1) + ',' + (H - pad);
          inShade = false;
        }
      }
      if(inShade) dShade += ' L' + sx(Math.min(maxX, b)).toFixed(1) + ',' + (H - pad);

      var svg = '<svg class="cs-dist-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:auto;max-height:34dvh">';
      svg += '<line x1="'+pad+'" y1="'+(H-pad)+'" x2="'+(W-pad)+'" y2="'+(H-pad)+'" stroke="#94a3b8" stroke-width="1.5"/>';
      if(dShade.length > 5) svg += '<path d="'+dShade+' Z" fill="rgba(79,70,229,0.25)"/>';
      svg += '<path d="'+d+'" fill="none" stroke="#4f46e5" stroke-width="2"/>';

      if(a > minX && a < maxX){
        svg += '<line x1="'+sx(a).toFixed(1)+'" y1="'+(H-pad)+'" x2="'+sx(a).toFixed(1)+'" y2="'+pad+'" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3,3"/>';
        svg += '<text x="'+sx(a).toFixed(1)+'" y="'+(H-pad+12)+'" font-size="8" font-weight="bold" fill="#d97706" text-anchor="middle">'+a+'</text>';
      }
      if(b > minX && b < maxX){
        svg += '<line x1="'+sx(b).toFixed(1)+'" y1="'+(H-pad)+'" x2="'+sx(b).toFixed(1)+'" y2="'+pad+'" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3,3"/>';
        svg += '<text x="'+sx(b).toFixed(1)+'" y="'+(H-pad+12)+'" font-size="8" font-weight="bold" fill="#d97706" text-anchor="middle">'+b+'</text>';
      }
      svg += '<text x="'+sx(mu).toFixed(1)+'" y="'+(H-pad+12)+'" font-size="8" fill="#64748b" text-anchor="middle">μ='+mu+'</text>';
      svg += '</svg>';
      svgEl.innerHTML = svg;
    }

    [muIn, sigIn, lowIn, upIn].forEach(function(inp){ inp.oninput = calc; });
    calc();
  }

  function _renderInvNorm(body){
    var ar = _isArCalc();
    body.innerHTML = [
      '<div style="background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:10px">',
        '<div style="font-weight:700;font-size:.84rem;margin-bottom:8px;color:#1e3a8a">' + (ar ? 'التوزيع الطبيعي العكسي' : 'Inverse Normal (invNorm)') + '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">',
          '<label for="cs-sc-in-p" style="font-size:.76rem;color:#64748b">' + (ar ? 'المساحة / الاحتمال:' : 'Area / Prob (p):') + '<br><input type="number" id="cs-sc-in-p" value="0.95" min="0.0001" max="0.9999" step="0.01" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-in-tail" style="font-size:.76rem;color:#64748b">' + (ar ? 'اتجاه الذيل:' : 'Tail Position:') + '<br><select id="cs-sc-in-tail" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"><option value="left">' + (ar ? 'الذيل الأيسر (أصغر أو يساوي)' : 'Left (X ≤ k)') + '</option><option value="right">' + (ar ? 'الذيل الأيمن (أكبر أو يساوي)' : 'Right (X ≥ k)') + '</option></select></label>',
        '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">',
          '<label for="cs-sc-in-mu" style="font-size:.76rem;color:#64748b">' + (ar ? 'المتوسط (μ):' : 'Mean (μ):') + '<br><input type="number" id="cs-sc-in-mu" value="0" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-in-sigma" style="font-size:.76rem;color:#64748b">' + (ar ? 'الانحراف المعياري (σ):' : 'Std Dev (σ):') + '<br><input type="number" id="cs-sc-in-sigma" value="1" min="0.0001" step="any" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
        '</div>',
      '</div>',
      '<div id="cs-sc-in-res" style="background:#e0e7ff;border:1px solid #c7d2fe;padding:10px;border-radius:8px;margin-bottom:10px;font-family:monospace;font-size:.94rem;font-weight:700;color:#1e1b4b;text-align:center"></div>'
    ].join('');

    var pIn = body.querySelector('#cs-sc-in-p');
    var tailIn = body.querySelector('#cs-sc-in-tail');
    var muIn = body.querySelector('#cs-sc-in-mu');
    var sigIn = body.querySelector('#cs-sc-in-sigma');
    var resEl = body.querySelector('#cs-sc-in-res');

    function calc(){
      var p = parseFloat(pIn.value) || 0.5;
      var tail = tailIn.value;
      var mu = parseFloat(muIn.value) || 0;
      var sigma = parseFloat(sigIn.value) || 1;

      var effP = tail === 'right' ? (1 - p) : p;
      var val = _invNorm(effP, mu, sigma);
      var z = (val - mu) / sigma;

      resEl.innerHTML = ar
        ? ('القيمة الحرجة = <span style="color:#4f46e5">' + val.toFixed(4) + '</span><br><span style="font-size:.78rem;font-weight:normal;color:#475569">الدرجة المعيارية = ' + z.toFixed(3) + '</span>')
        : ('Value k = <span style="color:#4f46e5">' + val.toFixed(4) + '</span><br><span style="font-size:.75rem;font-weight:normal;color:#475569">z-score: z = ' + z.toFixed(3) + '</span>');
    }

    [pIn, tailIn, muIn, sigIn].forEach(function(inp){ inp.oninput = calc; inp.onchange = calc; });
    calc();
  }

  function _renderBinom(body){
    var ar = _isArCalc();
    body.innerHTML = [
      '<div style="background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:10px">',
        '<div style="font-weight:700;font-size:.84rem;margin-bottom:8px;color:#1e3a8a">' + (ar ? 'توزيع ذو الحدين' : 'Binomial Distribution: X ~ B(n, p)') + '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">',
          '<label for="cs-sc-bn-n" style="font-size:.76rem;color:#64748b">' + (ar ? 'المحاولات:' : 'Trials (n):') + '<br><input type="number" id="cs-sc-bn-n" value="10" min="1" max="500" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-bn-p" style="font-size:.76rem;color:#64748b">' + (ar ? 'الاحتمال:' : 'Prob (p):') + '<br><input type="number" id="cs-sc-bn-p" value="0.5" min="0" max="1" step="0.05" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-bn-k" style="font-size:.76rem;color:#64748b">' + (ar ? 'النجاحات:' : 'Successes (k):') + '<br><input type="number" id="cs-sc-bn-k" value="5" min="0" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
        '</div>',
      '</div>',
      '<div id="cs-sc-bn-res" style="background:#e0e7ff;border:1px solid #c7d2fe;padding:10px;border-radius:8px;margin-bottom:10px;font-family:monospace;font-size:.88rem;color:#1e1b4b;line-height:1.65"></div>'
    ].join('');

    var nIn = body.querySelector('#cs-sc-bn-n');
    var pIn = body.querySelector('#cs-sc-bn-p');
    var kIn = body.querySelector('#cs-sc-bn-k');
    var resEl = body.querySelector('#cs-sc-bn-res');

    function calc(){
      var n = parseInt(nIn.value, 10) || 10;
      var p = parseFloat(pIn.value);
      if(isNaN(p)) p = 0.5;
      var k = parseInt(kIn.value, 10);
      if(isNaN(k)) k = 0;

      var pdf = _binomPdf(n, p, k);
      var cdfLe = 0;
      for(var i = 0; i <= k; i++) cdfLe += _binomPdf(n, p, i);
      var cdfGe = 1 - cdfLe + pdf;
      var mu = n * p;
      var variance = n * p * (1 - p);

      resEl.innerHTML = ar
        ? ('<strong>احتمال (= ' + k + ')</strong> = <span style="color:#4f46e5;font-weight:bold">' + pdf.toFixed(5) + '</span><br>' +
           '<strong>احتمال (≤ ' + k + ')</strong> = ' + Math.min(1, cdfLe).toFixed(5) + '<br>' +
           '<strong>احتمال (≥ ' + k + ')</strong> = ' + Math.max(0, cdfGe).toFixed(5) + '<br>' +
           '<span style="font-size:.78rem;color:#475569">المتوسط μ = ' + mu.toFixed(2) + ' · التباين σ² = ' + variance.toFixed(2) + ' · الانحراف σ = ' + Math.sqrt(variance).toFixed(2) + '</span>')
        : ('<strong>P(X = ' + k + ')</strong> = <span style="color:#4f46e5;font-weight:bold">' + pdf.toFixed(5) + '</span><br>' +
           '<strong>P(X ≤ ' + k + ')</strong> = ' + Math.min(1, cdfLe).toFixed(5) + '<br>' +
           '<strong>P(X ≥ ' + k + ')</strong> = ' + Math.max(0, cdfGe).toFixed(5) + '<br>' +
           '<span style="font-size:.75rem;color:#475569">Mean μ = ' + mu.toFixed(2) + ' · Var σ² = ' + variance.toFixed(2) + ' · SD σ = ' + Math.sqrt(variance).toFixed(2) + '</span>');
    }

    [nIn, pIn, kIn].forEach(function(inp){ inp.oninput = calc; });
    calc();
  }

  function _renderPoisson(body){
    var ar = _isArCalc();
    body.innerHTML = [
      '<div style="background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;margin-bottom:10px">',
        '<div style="font-weight:700;font-size:.84rem;margin-bottom:8px;color:#1e3a8a">' + (ar ? 'توزيع بواسون (λ)' : 'Poisson Distribution: X ~ Po(λ)') + '</div>',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">',
          '<label for="cs-sc-ps-lam" style="font-size:.76rem;color:#64748b">' + (ar ? 'المعدل (λ):' : 'Rate (λ):') + '<br><input type="number" id="cs-sc-ps-lam" value="2.5" min="0.0001" step="0.5" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
          '<label for="cs-sc-ps-k" style="font-size:.76rem;color:#64748b">' + (ar ? 'التكرار:' : 'Occurrences (k):') + '<br><input type="number" id="cs-sc-ps-k" value="2" min="0" style="width:100%;padding:5px 6px;border:1px solid #cbd5e1;border-radius:4px;font-size:.82rem;box-sizing:border-box"></label>',
        '</div>',
      '</div>',
      '<div id="cs-sc-ps-res" style="background:#e0e7ff;border:1px solid #c7d2fe;padding:10px;border-radius:8px;margin-bottom:10px;font-family:monospace;font-size:.88rem;color:#1e1b4b;line-height:1.65"></div>'
    ].join('');

    var lamIn = body.querySelector('#cs-sc-ps-lam');
    var kIn = body.querySelector('#cs-sc-ps-k');
    var resEl = body.querySelector('#cs-sc-ps-res');

    function calc(){
      var lambda = parseFloat(lamIn.value) || 1;
      var k = parseInt(kIn.value, 10);
      if(isNaN(k)) k = 0;

      var pdf = _poissonPdf(lambda, k);
      var cdfLe = 0;
      for(var i = 0; i <= k; i++) cdfLe += _poissonPdf(lambda, i);
      var cdfGe = 1 - cdfLe + pdf;

      resEl.innerHTML = ar
        ? ('<strong>احتمال (= ' + k + ')</strong> = <span style="color:#4f46e5;font-weight:bold">' + pdf.toFixed(5) + '</span><br>' +
           '<strong>احتمال (≤ ' + k + ')</strong> = ' + Math.min(1, cdfLe).toFixed(5) + '<br>' +
           '<strong>احتمال (≥ ' + k + ')</strong> = ' + Math.max(0, cdfGe).toFixed(5) + '<br>' +
           '<span style="font-size:.78rem;color:#475569">المتوسط μ = ' + lambda + ' · التباين σ² = ' + lambda + ' · الانحراف σ = ' + Math.sqrt(lambda).toFixed(2) + '</span>')
        : ('<strong>P(X = ' + k + ')</strong> = <span style="color:#4f46e5;font-weight:bold">' + pdf.toFixed(5) + '</span><br>' +
           '<strong>P(X ≤ ' + k + ')</strong> = ' + Math.min(1, cdfLe).toFixed(5) + '<br>' +
           '<strong>P(X ≥ ' + k + ')</strong> = ' + Math.max(0, cdfGe).toFixed(5) + '<br>' +
           '<span style="font-size:.75rem;color:#475569">Mean μ = ' + lambda + ' · Var σ² = ' + lambda + ' · SD σ = ' + Math.sqrt(lambda).toFixed(2) + '</span>');
    }

    [lamIn, kIn].forEach(function(inp){ inp.oninput = calc; });
    calc();
  }

  function _setupThemeObserver(){
    if(_themeObserver) return;
    try {
      _themeObserver = new MutationObserver(function(){
        var dark = _isDarkMode();
        if(_calcEl){
          _calcEl.classList.toggle('is-dark', dark);
          var scWrap = _calcEl.querySelector('.cs-sc-wrap');
          if(scWrap) scWrap.classList.toggle('is-dark', dark);
          _syncCalcChromeLocale();
        }
        if(_apiCalc && typeof _apiCalc.updateSettings === 'function'){
          _apiCalc.updateSettings({ invertedColors: dark });
        }
      });
      _themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'lang', 'dir']
      });
      if(document.body){
        _themeObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ['class', 'data-theme']
        });
      }
    } catch(e){}
  }

  function _evalFloatingMath(expr, degMode, ansVal){
    var s = String(expr || '')
      .replace(/السابق/g, 'Ans')
      .replace(/جذر٣\s*\(/g, 'cbrt(')
      .replace(/جذر\s*\(/g, 'sqrt(')
      .replace(/جا⁻¹\s*\(/g, 'asin(')
      .replace(/جتا⁻¹\s*\(/g, 'acos(')
      .replace(/ظا⁻¹\s*\(/g, 'atan(')
      .replace(/جا\s*\(/g, 'sin(')
      .replace(/جتا\s*\(/g, 'cos(')
      .replace(/ظا\s*\(/g, 'tan(')
      .replace(/لو\s*\(/g, 'log(')
      .replace(/لط\s*\(/g, 'ln(')
      .replace(/مطلق\s*\(/g, 'abs(')
      .replace(/أس\s*\(/g, 'exp(')
      .replace(/هـ/g, 'e')
      .replace(/[\u0660-\u0669]/g, function(d){ return String(d.charCodeAt(0) - 0x0660); });
    var tokens = [], i = 0;
    while(i < s.length){
      var ch = s[i];
      if(ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r'){ i++; continue; }
      if((ch >= '0' && ch <= '9') || ch === '.'){
        var num = '';
        while(i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) num += s[i++];
        var v = parseFloat(num);
        if(!isNaN(v)) tokens.push({ t: 'num', v: v });
        continue;
      }
      if((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')){
        var id = '';
        while(i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))) id += s[i++];
        var low = id.toLowerCase();
        if(low === 'pi') tokens.push({ t: 'num', v: Math.PI });
        else if(low === 'e') tokens.push({ t: 'num', v: Math.E });
        else if(low === 'ans') tokens.push({ t: 'ans', v: 'ans' });
        else tokens.push({ t: 'fn', v: low });
        continue;
      }
      if(ch === '%'){ tokens.push({ t: 'pct', v: '%' }); i++; continue; }
      if(ch === '!'){ tokens.push({ t: 'fact', v: '!' }); i++; continue; }
      if('+-*/^()'.indexOf(ch) !== -1){ tokens.push({ t: (ch === '(' || ch === ')') ? 'paren' : 'op', v: ch }); i++; continue; }
      if(ch === 'π'){ tokens.push({ t: 'num', v: Math.PI }); i++; continue; }
      if(ch === '√'){ tokens.push({ t: 'fn', v: 'sqrt' }); i++; continue; }
      if(ch === '∛'){ tokens.push({ t: 'fn', v: 'cbrt' }); i++; continue; }
      if(ch === '×'){ tokens.push({ t: 'op', v: '*' }); i++; continue; }
      if(ch === '÷'){ tokens.push({ t: 'op', v: '/' }); i++; continue; }
      if(ch === '−'){ tokens.push({ t: 'op', v: '-' }); i++; continue; }
      i++;
    }
    var out = [];
    for(var k = 0; k < tokens.length; k++){
      var cur = tokens[k];
      if(k > 0){
        var prev = tokens[k - 1];
        var pv = prev.t === 'num' || prev.t === 'ans' || prev.t === 'pct' || prev.t === 'fact' || (prev.t === 'paren' && prev.v === ')');
        var cs = cur.t === 'ans' || cur.t === 'fn' || (cur.t === 'paren' && cur.v === '(') || (pv && cur.t === 'num' && prev.t !== 'num');
        if(pv && cs && cur.t !== 'pct' && cur.t !== 'fact') out.push({ t: 'op', v: '*' });
      }
      out.push(cur);
    }
    if(!out.length) return NaN;
    var pos = 0;
    function peek(){ return out[pos] || null; }
    function consume(){ return out[pos++]; }
    function factInt(n){
      if(!Number.isFinite(n) || n < 0 || n > 170 || Math.abs(n - Math.round(n)) > 1e-9) return NaN;
      var r = 1, m = Math.round(n);
      for(var j = 2; j <= m; j++) r *= j;
      return r;
    }
    function post(v){
      while(peek() && (peek().t === 'pct' || peek().t === 'fact')){
        var p = consume();
        v = p.t === 'pct' ? (v * 0.01) : factInt(v);
      }
      return v;
    }
    function primary(){
      var tk = peek(); if(!tk) return NaN;
      if(tk.t === 'op' && tk.v === '-'){ consume(); return -pow(); }
      if(tk.t === 'op' && tk.v === '+'){ consume(); return pow(); }
      if(tk.t === 'num'){ consume(); return post(tk.v); }
      if(tk.t === 'ans'){ consume(); return post(typeof ansVal === 'number' && Number.isFinite(ansVal) ? ansVal : 0); }
      if(tk.t === 'paren' && tk.v === '('){
        consume(); var inner = addSub();
        if(peek() && peek().t === 'paren' && peek().v === ')') consume();
        return post(inner);
      }
      if(tk.t === 'fn'){
        var fn = consume().v;
        var arg = (peek() && peek().t === 'paren' && peek().v === '(') ? primary() : pow();
        var rad = degMode ? (arg * Math.PI / 180) : arg;
        var res = NaN;
        if(fn === 'sin') res = Math.sin(rad);
        else if(fn === 'cos') res = Math.cos(rad);
        else if(fn === 'tan') res = Math.tan(rad);
        else if(fn === 'asin') res = degMode ? (Math.asin(arg) * 180 / Math.PI) : Math.asin(arg);
        else if(fn === 'acos') res = degMode ? (Math.acos(arg) * 180 / Math.PI) : Math.acos(arg);
        else if(fn === 'atan') res = degMode ? (Math.atan(arg) * 180 / Math.PI) : Math.atan(arg);
        else if(fn === 'sqrt') res = Math.sqrt(arg);
        else if(fn === 'cbrt') res = Math.cbrt ? Math.cbrt(arg) : (arg < 0 ? -Math.pow(-arg, 1/3) : Math.pow(arg, 1/3));
        else if(fn === 'exp') res = Math.exp(arg);
        else if(fn === 'abs') res = Math.abs(arg);
        else if(fn === 'ln') res = Math.log(arg);
        else if(fn === 'log') res = Math.log10 ? Math.log10(arg) : (Math.log(arg) / Math.LN10);
        return post(res);
      }
      return NaN;
    }
    function pow(){ var b = primary(); if(peek() && peek().t === 'op' && peek().v === '^'){ consume(); return Math.pow(b, pow()); } return b; }
    function mulDiv(){ var v = pow(); while(peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')){ var o = consume().v, r = pow(); v = o === '*' ? v * r : v / r; } return v; }
    function addSub(){ var v = mulDiv(); while(peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')){ var o = consume().v, r = mulDiv(); v = o === '+' ? v + r : v - r; } return v; }
    var ans = addSub();
    return Number.isFinite(ans) ? ans : NaN;
  }

  function _formatFloatingNum(n, asFrac){
    if(!Number.isFinite(n)) return '—';
    var clean = Math.abs(n) < 1e-12 ? 0 : n;
    if(asFrac && Math.abs(clean) < 1e7){
      var sign = clean < 0 ? -1 : 1, abs = Math.abs(clean), ip = Math.floor(abs), fr = abs - ip;
      if(fr > 1e-9){
        var h1=1, h0=0, k1=0, k0=1, b=fr;
        for(var it=0; it<16; it++){
          var a=Math.floor(b), ah=h1; h1=a*h1+h0; h0=ah; var ak=k1; k1=a*k1+k0; k0=ak;
          if(k1>2000) break;
          if(Math.abs(h1/k1 - fr) < 1e-8){ if(k1>1) return (sign*(ip*k1+h1)) + '/' + k1; break; }
          if(Math.abs(b-a) < 1e-12) break;
          b = 1/(b-a);
        }
      }
    }
    if(Math.abs(clean) >= 1e9 || (clean !== 0 && Math.abs(clean) < 1e-6)) return clean.toPrecision(6).replace(/\.?0+(e|$)/, '$1');
    return String(Number(clean.toFixed(8)));
  }

  function _findActiveAnswerTarget(){
    var cbtSpr = document.querySelector('#mock-exam-overlay.show .mock-q:not(.cbt-hidden) .mock-spr-input');
    if(cbtSpr && cbtSpr.offsetParent !== null) return cbtSpr;
    var active = document.activeElement;
    if(active && active.tagName === 'INPUT' && !active.closest('#cs-floating-calc') && active.offsetParent !== null) return active;
    return null;
  }

  function _escCalcHtml(s){
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function _renderBuiltInSciCalc(container, mode){
    _ensureCalcUiCss();
    var ar = _isArCalc();
    var st = _calcSession;
    var isQuick = mode === 'fourFunction';
    var isTouchOrTv = Boolean(
      (document.documentElement && (document.documentElement.classList.contains('device-mobile') || document.documentElement.classList.contains('device-tv'))) ||
      window.STANDALONE_ANDROID || (typeof window !== 'undefined' && window.innerWidth <= 900)
    );
    var kbUnlocked = !isTouchOrTv;
    var lastValidOut = '';

    var fnPrimary = ar ? [
      { k: 'جا(', lbl: 'جا' }, { k: 'جتا(', lbl: 'جتا' }, { k: 'ظا(', lbl: 'ظا' }, { k: 'لو(', lbl: 'لو' }, { k: 'لط(', lbl: 'لط' }, { k: 'π', lbl: 'π' },
      { k: '^2', lbl: 'س²' }, { k: '^', lbl: 'س^ص' }, { k: 'جذر(', lbl: '√' }, { k: '(', lbl: '(' }, { k: ')', lbl: ')' }, { k: 'هـ', lbl: 'هـ' }
    ] : [
      { k: 'sin(', lbl: 'sin' }, { k: 'cos(', lbl: 'cos' }, { k: 'tan(', lbl: 'tan' }, { k: 'log(', lbl: 'log' }, { k: 'ln(', lbl: 'ln' }, { k: 'π', lbl: 'π' },
      { k: '^2', lbl: 'x²' }, { k: '^', lbl: 'xʸ' }, { k: 'sqrt(', lbl: '√' }, { k: '(', lbl: '(' }, { k: ')', lbl: ')' }, { k: 'e', lbl: 'e' }
    ];
    var fnShift = ar ? [
      { k: 'جا⁻¹(', lbl: 'جا⁻¹' }, { k: 'جتا⁻¹(', lbl: 'جتا⁻¹' }, { k: 'ظا⁻¹(', lbl: 'ظا⁻¹' }, { k: '10^(', lbl: '١٠^س' }, { k: 'أس(', lbl: 'هـ^س' }, { k: '!', lbl: 'ن!' },
      { k: '^3', lbl: 'س³' }, { k: 'جذر٣(', lbl: '∛' }, { k: 'مطلق(', lbl: '|س|' }, { k: '(', lbl: '(' }, { k: ')', lbl: ')' }, { k: '%', lbl: '%' }
    ] : [
      { k: 'asin(', lbl: 'sin⁻¹' }, { k: 'acos(', lbl: 'cos⁻¹' }, { k: 'atan(', lbl: 'tan⁻¹' }, { k: '10^(', lbl: '10ˣ' }, { k: 'exp(', lbl: 'eˣ' }, { k: '!', lbl: 'n!' },
      { k: '^3', lbl: 'x³' }, { k: 'cbrt(', lbl: '∛' }, { k: 'abs(', lbl: '|x|' }, { k: '(', lbl: '(' }, { k: ')', lbl: ')' }, { k: '%', lbl: '%' }
    ];

    var ansTok = ar ? 'السابق' : 'Ans';
    var acLbl = ar ? 'مسح' : 'AC';
    var sciKeys = [
      { k: '7', lbl: '7' }, { k: '8', lbl: '8' }, { k: '9', lbl: '9' }, { k: '÷', lbl: '÷', cls: 'is-op' }, { k: 'BKSP', lbl: '⌫', cls: 'is-clr' },
      { k: '4', lbl: '4' }, { k: '5', lbl: '5' }, { k: '6', lbl: '6' }, { k: '×', lbl: '×', cls: 'is-op' }, { k: 'AC', lbl: acLbl, cls: 'is-clr' },
      { k: '1', lbl: '1' }, { k: '2', lbl: '2' }, { k: '3', lbl: '3' }, { k: '−', lbl: '−', cls: 'is-op' }, { k: ansTok, lbl: ansTok, cls: 'is-fn' },
      { k: '0', lbl: '0' }, { k: '.', lbl: '.' }, { k: 'NEG', lbl: '±', cls: 'is-fn' }, { k: '+', lbl: '+', cls: 'is-op' }, { k: '=', lbl: '=', cls: 'is-eq' }
    ];
    var quickKeys = [
      { k: 'AC', lbl: acLbl, cls: 'is-clr' }, { k: 'BKSP', lbl: '⌫', cls: 'is-clr' }, { k: '%', lbl: '%', cls: 'is-fn' }, { k: '÷', lbl: '÷', cls: 'is-op' },
      { k: '7', lbl: '7' }, { k: '8', lbl: '8' }, { k: '9', lbl: '9' }, { k: '×', lbl: '×', cls: 'is-op' },
      { k: '4', lbl: '4' }, { k: '5', lbl: '5' }, { k: '6', lbl: '6' }, { k: '−', lbl: '−', cls: 'is-op' },
      { k: '1', lbl: '1' }, { k: '2', lbl: '2' }, { k: '3', lbl: '3' }, { k: '+', lbl: '+', cls: 'is-op' },
      { k: 'NEG', lbl: '±', cls: 'is-fn' }, { k: '0', lbl: '0' }, { k: '.', lbl: '.' }, { k: '=', lbl: '=', cls: 'is-eq' }
    ];

    var activeKeys = isQuick ? quickKeys : sciKeys;
    var hasAnsTarget = Boolean(_findActiveAnswerTarget());
    var isTvDevice = Boolean(document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv'));
    var degLbl = ar ? (st.degMode ? 'درجة' : 'راديان') : (st.degMode ? 'DEG' : 'RAD');
    var fracLbl = ar ? 'كسر' : 'a/b';

    container.innerHTML = [
      '<div class="cs-sc-wrap' + (_isDarkMode() ? ' is-dark' : '') + (isQuick ? ' is-quick' : '') + '" dir="' + (ar ? 'rtl' : 'ltr') + '">',
        '<div class="cs-sc-screen">',
          '<div class="cs-sc-meta">',
            '<div class="cs-sc-meta-group">',
              '<button type="button" class="cs-sc-ans-btn" title="' + (ar ? 'إدراج الناتج السابق' : 'Insert previous answer') + '">' + _escCalcHtml(ansTok + ' = ' + _formatFloatingNum(st.ansVal, false)) + '</button>',
              '<span class="cs-sc-mode-lbl">' + _escCalcHtml(degLbl + (st.fracMode ? (' · ' + fracLbl) : '')) + '</span>',
            '</div>',
            '<button type="button" class="cs-sc-tape-clr" title="' + (ar ? 'مسح سجل العمليات' : 'Clear calculation history') + '"' + (st.hist.length ? '' : ' hidden') + '>' + (ar ? 'مسح السجل' : 'Clear tape') + '</button>',
          '</div>',
          '<div class="cs-sc-tape" aria-label="' + (ar ? 'سجل العمليات' : 'Calculation history') + '"></div>',
          '<div class="cs-sc-current">',
            '<textarea class="cs-sc-expr" rows="2"' + (isTouchOrTv ? ' readonly' : '') + (isTvDevice ? ' tabindex="-1"' : '') + ' inputmode="' + (kbUnlocked ? 'text' : 'none') + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="0" aria-label="' + (ar ? 'العبارة الرياضية' : 'Calculator expression') + '">' + _escCalcHtml(st.expr || '') + '</textarea>',
            '<div class="cs-sc-res-row">',
              '<span class="cs-sc-alt" hidden></span>',
              '<div class="cs-sc-res" aria-live="polite">= 0</div>',
            '</div>',
          '</div>',
        '</div>',
        '<div class="cs-sc-bar">',
          '<button type="button" class="cs-sc-pill' + (st.degMode ? ' is-on' : '') + '" data-act="deg" title="' + (ar ? 'التبديل بين الدرجات والراديان' : 'Degrees / Radians') + '">' + _escCalcHtml(degLbl) + '</button>',
          (!isQuick ? '<button type="button" class="cs-sc-pill' + (st.secondMode ? ' is-on' : '') + '" data-act="2nd" title="' + (ar ? 'الدوال العكسية والإضافية' : 'Inverse & extra functions') + '">' + (ar ? 'ثانوي' : '2nd') + '</button>' : ''),
          '<button type="button" class="cs-sc-pill' + (st.fracMode ? ' is-on' : '') + '" data-act="frac" title="' + (ar ? 'عرض الكسر الدقيق' : 'Exact fraction toggle') + '">' + _escCalcHtml(fracLbl) + '</button>',
          '<button type="button" class="cs-sc-pill" data-act="hist" title="' + (ar ? 'توسيع شاشة السجل' : 'Expand history screen') + '">🕒 ' + (ar ? 'الشاشة' : 'Screen') + '</button>',
          (!isTvDevice ? '<button type="button" class="cs-sc-pill' + (kbUnlocked ? ' is-on' : '') + '" data-act="kb" title="' + (ar ? 'الكتابة بلوحة المفاتيح' : 'Keyboard input') + '">⌨</button>' : ''),
          '<button type="button" class="cs-sc-pill is-insert" data-act="insert" title="' + (ar ? 'إدراج أو نسخ الناتج' : 'Insert into answer or copy') + '">' + (hasAnsTarget ? (ar ? '← إدراج' : '→ Insert') : (ar ? '📋 نسخ' : '📋 Copy')) + '</button>',
        '</div>',
        '<div class="cs-sc-pad">',
          (!isQuick ? '<div class="cs-sc-fn-grid"></div>' : ''),
          '<div class="cs-sc-keys ' + (isQuick ? 'cols-4' : 'cols-5') + '">' + activeKeys.map(function(b){
            return '<button type="button" class="cs-sc-key ' + (b.cls || '') + '" data-k="' + _escCalcHtml(b.k) + '">' + _escCalcHtml(b.lbl) + '</button>';
          }).join('') + '</div>',
        '</div>',
      '</div>'
    ].join('');

    var wrapEl = container.querySelector('.cs-sc-wrap');
    var inp = container.querySelector('.cs-sc-expr');
    var resEl = container.querySelector('.cs-sc-res');
    var altEl = container.querySelector('.cs-sc-alt');
    var ansBtn = container.querySelector('.cs-sc-ans-btn');
    var modeEl = container.querySelector('.cs-sc-mode-lbl');
    var tapeEl = container.querySelector('.cs-sc-tape');
    var tapeClrBtn = container.querySelector('.cs-sc-tape-clr');
    var fnGrid = container.querySelector('.cs-sc-fn-grid');
    var insBtn = container.querySelector('[data-act="insert"]');

    function syncWideMode(){
      if(!wrapEl) return;
      var w = wrapEl.clientWidth || (container && container.clientWidth) || 0;
      wrapEl.classList.toggle('is-wide', w >= 620);
    }
    syncWideMode();
    if(typeof ResizeObserver === 'function' && wrapEl){
      try {
        var roSc = new ResizeObserver(syncWideMode);
        roSc.observe(wrapEl);
      } catch(_){}
    }

    function renderFnStrip(){
      if(!fnGrid) return;
      var items = st.secondMode ? fnShift : fnPrimary;
      fnGrid.innerHTML = items.map(function(b){
        return '<button type="button" class="cs-sc-fn" data-k="' + _escCalcHtml(b.k) + '">' + _escCalcHtml(b.lbl) + '</button>';
      }).join('');
      fnGrid.querySelectorAll('.cs-sc-fn').forEach(function(btn){
        btn.onclick = function(){ handleKey(btn.getAttribute('data-k')); };
      });
    }
    renderFnStrip();

    function renderHistory(){
      if(!tapeEl) return;
      if(tapeClrBtn) tapeClrBtn.hidden = !st.hist.length;
      if(!st.hist.length){
        tapeEl.innerHTML = '<div class="cs-sc-tape-empty">' + (ar ? 'تظهر خطوات الحل هنا للمراجعة والدراسة' : 'Step-by-step calculations appear here for review') + '</div>';
        return;
      }
      var list = st.hist.slice().reverse();
      tapeEl.innerHTML = list.map(function(it, revIdx){
        var origIdx = st.hist.length - 1 - revIdx;
        return '<button type="button" class="cs-sc-hrow" data-hi="' + origIdx + '"><span>' + _escCalcHtml(it.expr) + '</span><strong>= ' + _escCalcHtml(it.out) + '</strong></button>';
      }).join('');
      tapeEl.scrollTop = tapeEl.scrollHeight;
    }
    renderHistory();

    function syncMeta(){
      var curDeg = ar ? (st.degMode ? 'درجة' : 'راديان') : (st.degMode ? 'DEG' : 'RAD');
      if(ansBtn) ansBtn.textContent = ansTok + ' = ' + _formatFloatingNum(st.ansVal, false);
      if(modeEl) modeEl.textContent = curDeg + (st.fracMode ? (' · ' + fracLbl) : '');
    }

    function update(commit){
      var v = String(inp.value || '');
      st.expr = v;
      if(!v.trim()){
        lastValidOut = '0';
        resEl.textContent = '= 0';
        resEl.classList.remove('is-dim');
        if(altEl){ altEl.textContent = ''; altEl.hidden = true; }
        return;
      }
      var n = _evalFloatingMath(v, st.degMode, st.ansVal);
      if(Number.isFinite(n)){
        var decOut = _formatFloatingNum(n, false);
        var fracOut = _formatFloatingNum(n, true);
        var out = st.fracMode ? fracOut : decOut;
        lastValidOut = out;
        resEl.textContent = '= ' + out;
        resEl.classList.remove('is-dim');
        if(altEl){
          if(fracOut !== decOut){
            altEl.textContent = st.fracMode ? ('≈ ' + decOut) : ('= ' + fracOut);
            altEl.hidden = false;
          } else {
            altEl.textContent = '';
            altEl.hidden = true;
          }
        }
        if(commit){
          st.ansVal = n;
          syncMeta();
          if(!st.hist.length || st.hist[0].expr !== v || st.hist[0].out !== out){
            st.hist.unshift({ expr: v, out: out });
            if(st.hist.length > 20) st.hist.pop();
            renderHistory();
          }
        }
      } else {
        if(altEl){ altEl.textContent = ''; altEl.hidden = true; }
        if(lastValidOut){
          resEl.textContent = '= ' + lastValidOut;
          resEl.classList.add('is-dim');
        } else {
          resEl.textContent = '…';
          resEl.classList.add('is-dim');
        }
      }
    }

    function insertToken(tok){
      var s = String(inp.value || '');
      var useCaret = kbUnlocked && document.activeElement === inp && typeof inp.selectionStart === 'number';
      var start = useCaret ? inp.selectionStart : s.length;
      var end = useCaret ? inp.selectionEnd : s.length;
      inp.value = s.slice(0, start) + tok + s.slice(end);
      var nextPos = start + tok.length;
      if(useCaret && typeof inp.setSelectionRange === 'function'){
        try { inp.setSelectionRange(nextPos, nextPos); } catch(_){}
      }
      inp.scrollTop = inp.scrollHeight;
      update(false);
    }

    function handleKey(k){
      if(k === 'AC'){
        inp.value = '';
        st.expr = '';
        lastValidOut = '0';
        resEl.textContent = '= 0';
        resEl.classList.remove('is-dim');
        if(altEl){ altEl.textContent = ''; altEl.hidden = true; }
        return;
      }
      if(k === 'BKSP'){
        var s = String(inp.value || '');
        if(!s) return;
        var useCaret = kbUnlocked && document.activeElement === inp && typeof inp.selectionStart === 'number' && inp.selectionStart > 0;
        var cut = useCaret ? inp.selectionStart : s.length;
        var head = s.slice(0, cut);
        var tail = s.slice(cut);
        var m = head.match(/(?:جا⁻¹|جتا⁻¹|ظا⁻¹|جذر٣|جذر|مطلق|السابق|جا|جتا|ظا|لو|لط|أس|هـ|asin|acos|atan|sqrt|cbrt|sin|cos|tan|abs|exp|log|ln|10\^|Ans|pi|π)\(?$|\^[23]$|[\s\S]$/i);
        var delLen = m ? m[0].length : 1;
        inp.value = head.slice(0, head.length - delLen) + tail;
        if(useCaret && typeof inp.setSelectionRange === 'function'){
          var np = Math.max(0, cut - delLen);
          try { inp.setSelectionRange(np, np); } catch(_){}
        }
        update(false);
        return;
      }
      if(k === 'NEG'){
        var cur = String(inp.value || '');
        if(!cur){ inp.value = '-'; }
        else if(cur.charAt(0) === '-') inp.value = cur.slice(1);
        else inp.value = '-' + cur;
        update(false);
        return;
      }
      if(k === '='){
        update(true);
        return;
      }
      insertToken(k);
    }

    if(ansBtn){
      ansBtn.onclick = function(){ handleKey(ansTok); };
    }
    if(tapeClrBtn){
      tapeClrBtn.onclick = function(){
        st.hist = [];
        renderHistory();
      };
    }

    inp.oninput = function(){ update(false); };
    inp.onkeydown = function(ev){
      if(ev.key === 'Enter'){ ev.preventDefault(); update(true); }
      else if(ev.key === 'Escape'){ ev.preventDefault(); window.closeFloatingCalc(); }
    };

    container.querySelectorAll('.cs-sc-pill').forEach(function(b){
      b.onclick = function(){
        var a = b.getAttribute('data-act');
        if(a === 'deg'){
          st.degMode = !st.degMode;
          b.textContent = ar ? (st.degMode ? 'درجة' : 'راديان') : (st.degMode ? 'DEG' : 'RAD');
          b.classList.toggle('is-on', st.degMode);
          syncMeta();
          update(false);
        } else if(a === '2nd'){
          st.secondMode = !st.secondMode;
          b.classList.toggle('is-on', st.secondMode);
          renderFnStrip();
        } else if(a === 'frac'){
          st.fracMode = !st.fracMode;
          b.classList.toggle('is-on', st.fracMode);
          syncMeta();
          update(false);
        } else if(a === 'kb'){
          kbUnlocked = !kbUnlocked;
          b.classList.toggle('is-on', kbUnlocked);
          inp.readOnly = !kbUnlocked;
          inp.setAttribute('inputmode', kbUnlocked ? 'text' : 'none');
          if(kbUnlocked) inp.focus();
        } else if(a === 'hist'){
          if(wrapEl){
            var expanded = wrapEl.classList.toggle('is-tape-expanded');
            b.classList.toggle('is-on', expanded);
            if(tapeEl) tapeEl.scrollTop = tapeEl.scrollHeight;
          }
        } else if(a === 'insert'){
          update(true);
          var valToSend = lastValidOut || _formatFloatingNum(st.ansVal, st.fracMode);
          if(!valToSend || valToSend === '—') return;
          var tgt = _findActiveAnswerTarget();
          if(tgt){
            tgt.value = valToSend;
            tgt.dispatchEvent(new Event('input', { bubbles: true }));
            tgt.dispatchEvent(new Event('change', { bubbles: true }));
            if(insBtn){
              var orig = insBtn.textContent;
              insBtn.textContent = ar ? '✓ تم' : '✓ Sent';
              setTimeout(function(){ if(insBtn) insBtn.textContent = orig; }, 1200);
            }
          } else {
            if(navigator.clipboard && typeof navigator.clipboard.writeText === 'function'){
              navigator.clipboard.writeText(valToSend).catch(function(){});
            }
            if(insBtn){
              var orig2 = insBtn.textContent;
              insBtn.textContent = ar ? '✓ نُسخ' : '✓ Copied';
              setTimeout(function(){ if(insBtn) insBtn.textContent = orig2; }, 1200);
            }
          }
        }
      };
    });

    if(tapeEl){
      tapeEl.onclick = function(ev){
        var r = ev.target && ev.target.closest ? ev.target.closest('.cs-sc-hrow') : null;
        if(!r) return;
        var it = st.hist[parseInt(r.getAttribute('data-hi'), 10)];
        if(it){
          inp.value = it.expr;
          update(false);
          if(wrapEl && wrapEl.classList.contains('is-tape-expanded')){
            wrapEl.classList.remove('is-tape-expanded');
            var hb = container.querySelector('[data-act="hist"]');
            if(hb) hb.classList.remove('is-on');
          }
        }
      };
    }

    container.querySelectorAll('.cs-sc-key').forEach(function(b){
      b.onclick = function(){ handleKey(b.getAttribute('data-k')); };
    });

    // Store physical keyboard dispatcher on container
    container._csCalcKey = function(ev){
      if(document.activeElement === inp) return;
      var k = ev.key;
      if(k === 'Enter' || k === '='){ ev.preventDefault(); handleKey('='); }
      else if(k === 'Backspace'){ ev.preventDefault(); handleKey('BKSP'); }
      else if(k === 'Delete'){ ev.preventDefault(); handleKey('AC'); }
      else if(/^[0-9.()^%]$/.test(k)){ ev.preventDefault(); handleKey(k); }
      else if(k === '+'){ ev.preventDefault(); handleKey('+'); }
      else if(k === '-'){ ev.preventDefault(); handleKey('−'); }
      else if(k === '*'){ ev.preventDefault(); handleKey('×'); }
      else if(k === '/'){ ev.preventDefault(); handleKey('÷'); }
    };

    update(false);
  }

  function _switchMode(mode){
    if(!MODES[mode]) mode = 'scientific';
    _activeMode = mode;

    var tabs = _calcEl.querySelectorAll('.cs-fcalc-tab');
    tabs.forEach(function(b){
      var isActive = (b.getAttribute('data-mode') === mode);
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    var presetsBar = _calcEl.querySelector('#cs-fcalc-presets-bar');
    if(presetsBar){
      presetsBar.style.display = (mode === 'graphing' && !_isMinimized && !window.STANDALONE_ANDROID) ? 'flex' : 'none';
    }

    var apiBox = _calcEl.querySelector('#cs-fcalc-api-box');
    var frame = _calcEl.querySelector('#cs-fcalc-frame');
    var statsEl = _calcEl.querySelector('#cs-fcalc-stats');

    if(!_isMinimized) _applyPlatformCalcLayout(_calcEl);

    if(mode === 'distributions'){
      if(apiBox) apiBox.style.display = 'none';
      if(frame) frame.style.display = 'none';
      if(statsEl){
        statsEl.style.display = 'block';
        _renderStatsUI(statsEl);
      }
      return;
    }

    if(statsEl) statsEl.style.display = 'none';

    // Unified reengineered Scientific & Quick calculator across ALL platforms (Web, Mobile, Tablet, TV)
    if(mode === 'scientific' || mode === 'fourFunction'){
      if(frame) frame.style.display = 'none';
      if(apiBox){
        if(_apiCalc && typeof _apiCalc.destroy === 'function'){ try { _apiCalc.destroy(); } catch(_){} }
        _apiCalc = null; _apiMode = null;
        apiBox.style.display = 'block';
        _renderBuiltInSciCalc(apiBox, mode);
      }
      return;
    }

    // Graphing mode: native zero-eval CSGraphStudio on Android/TV or when no commercial Desmos key is set
    if(mode === 'graphing' && (window.STANDALONE_ANDROID || !_getDesmosApiKey())){
      if(frame) frame.style.display = 'none';
      if(apiBox){
        apiBox.style.display = 'block';
        if(!_apiCalc || _apiMode !== 'graphing'){
          if(_apiCalc && typeof _apiCalc.destroy === 'function'){ try { _apiCalc.destroy(); } catch(_){} }
          apiBox.innerHTML = '';
          _apiCalc = CSGraphStudio.create(apiBox, { invertedColors: _isDarkMode() });
          _apiMode = 'graphing';
          _setupThemeObserver();
        }
        _flushPendingExpressions();
        setTimeout(function(){ if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize(); }, 40);
      }
      return;
    }

    _ensureDesmosAPI().then(function(Desmos){
      if(!apiBox) return;
      apiBox.style.display = 'block';
      if(frame) frame.style.display = 'none';

      if(_apiCalc && _apiMode === mode){
        if(typeof _apiCalc.resize === 'function') _apiCalc.resize();
        _flushPendingExpressions();
        return;
      }

      if(_apiCalc && typeof _apiCalc.destroy === 'function'){
        try { _apiCalc.destroy(); } catch(e){}
      }
      _apiCalc = null;
      apiBox.innerHTML = '';

      var dark = _isDarkMode();
      if(mode === 'graphing'){
        _apiCalc = Desmos.GraphingCalculator(apiBox, {
          keypad: true,
          expressions: true,
          settingsMenu: true,
          zoomButtons: true,
          expressionsTopbar: true,
          pointsOfInterest: true,
          trace: true,
          border: false,
          invertedColors: dark
        });
      } else if(mode === 'scientific' && typeof Desmos.ScientificCalculator === 'function'){
        _apiCalc = Desmos.ScientificCalculator(apiBox, {
          keypad: true,
          border: false,
          invertedColors: dark
        });
      } else if(mode === 'fourFunction' && typeof Desmos.FourFunctionCalculator === 'function'){
        _apiCalc = Desmos.FourFunctionCalculator(apiBox, {
          keypad: true,
          border: false,
          invertedColors: dark
        });
      } else {
        _apiCalc = Desmos.GraphingCalculator(apiBox, {
          keypad: true,
          expressions: true,
          invertedColors: dark
        });
      }
      _apiMode = mode;
      _setupThemeObserver();
      _flushPendingExpressions();
      setTimeout(function(){
        if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize();
      }, 50);
    }).catch(function(){
      // Fallback to iframe if API CDN failed or offline
      if(apiBox) apiBox.style.display = 'none';
      if(frame){
        frame.style.display = 'block';
        var targetSrc = MODES[mode].url;
        if(frame.src !== targetSrc) frame.src = targetSrc;
      }
    });
  }

  function _toggleDock(){
    if(_isMinimized) _toggleMinimize();
    if(_isMaximized) _toggleMaximize();
    _isDocked = !_isDocked;
    if(_calcEl) _calcEl.classList.toggle('is-docked', _isDocked);
    if(document.body && document.body.classList) document.body.classList.toggle('cs-fcalc-docked', _isDocked);
    var dockBtn = _calcEl && _calcEl.querySelector('#cs-fcalc-dock-btn');
    if(dockBtn) dockBtn.style.background = _isDocked ? 'rgba(255,255,255,.28)' : 'transparent';
    var vw = typeof window !== 'undefined' ? (window.innerWidth || 0) : 0;
    if(_calcEl && vw <= 767){
      _calcEl.style.height = _isDocked ? '46dvh' : 'min(74dvh, calc(100dvh - 100px))';
    }
    setTimeout(function(){ if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize(); }, 50);
  }

  function _toggleMaximize(){
    if(_isMinimized) _toggleMinimize();
    var maxBtn = _calcEl.querySelector('#cs-fcalc-max-btn');
    if(_isMaximized){
      // Restore
      if(_savedBounds){
        _calcEl.style.width = _savedBounds.width;
        _calcEl.style.height = _savedBounds.height;
        _calcEl.style.left = _savedBounds.left;
        _calcEl.style.top = _savedBounds.top;
        _calcEl.style.right = _savedBounds.right;
        _calcEl.style.bottom = _savedBounds.bottom || '';
      }
      if(maxBtn) { maxBtn.textContent = '⛶'; maxBtn.title = _isArCalc() ? 'توسيع / استعادة' : 'Expand / Restore'; }
      _isMaximized = false;
    } else {
      // Maximize / Expand
      _savedBounds = {
        width: _calcEl.style.width || '560px',
        height: _calcEl.style.height || '640px',
        left: _calcEl.style.left || '',
        top: _calcEl.style.top || '',
        right: _calcEl.style.right || '24px',
        bottom: _calcEl.style.bottom || ''
      };
      var maxW = Math.min(920, Math.floor(window.innerWidth * 0.94));
      var maxH = Math.min(760, Math.floor(window.innerHeight * 0.90));
      var left = Math.max(12, Math.floor((window.innerWidth - maxW) / 2));
      var top = Math.max(20, Math.floor((window.innerHeight - maxH) / 2));
      _calcEl.style.right = 'auto';
      _calcEl.style.bottom = 'auto';
      _calcEl.style.left = left + 'px';
      _calcEl.style.top = top + 'px';
      _calcEl.style.width = maxW + 'px';
      _calcEl.style.height = maxH + 'px';
      if(maxBtn) { maxBtn.textContent = '❐'; maxBtn.title = _isArCalc() ? 'استعادة' : 'Restore'; }
      _isMaximized = true;
    }
    setTimeout(function(){
      if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize();
    }, 60);
  }

  function _applyPlatformCalcLayout(el){
    if(!el || typeof window === 'undefined' || _isMaximized) return;
    var vw = window.innerWidth || 360;
    var docEl = document.documentElement;
    var isTv = Boolean(docEl && docEl.classList && docEl.classList.contains('device-tv'));
    var isRtl = _isArCalc() || Boolean(docEl && docEl.dir === 'rtl');
    var isSmall = !isTv && (vw <= 767 || (docEl && docEl.classList && docEl.classList.contains('device-mobile')));
    var isGraph = _activeMode === 'graphing';

    if(isTv){
      el.style.top = '50%';
      el.style.bottom = 'auto';
      el.style.left = '50%';
      el.style.right = 'auto';
      el.style.transform = 'translate(-50%, -50%)';
      el.style.width = isGraph ? 'min(960px, calc(100vw - 44px))' : 'min(940px, calc(100vw - 48px))';
      el.style.height = 'min(620px, calc(100dvh - 48px))';
      el.style.maxHeight = 'calc(100dvh - 44px)';
      el.style.minHeight = '420px';
      el.style.borderRadius = '18px';
      el.style.resize = 'none';
      return;
    }

    el.style.transform = '';

    if(isSmall){
      if(_hasMoved) return;
      var bnav = document.getElementById('cs-mobile-bottom-nav');
      var bnavVisible = !!(bnav && typeof getComputedStyle === 'function' && getComputedStyle(bnav).display !== 'none');
      var bottomOff = bnavVisible ? 62 : 8;
      el.style.top = 'calc(8px + var(--safe-top, 0px))';
      el.style.bottom = 'calc(' + bottomOff + 'px + var(--safe-bottom, 0px) + var(--ime-bottom, 0px))';
      el.style.left = '8px';
      el.style.right = '8px';
      el.style.width = 'auto';
      el.style.maxWidth = 'calc(100vw - 16px)';
      el.style.height = 'auto';
      el.style.maxHeight = 'calc(100dvh - ' + (bottomOff + 16) + 'px - var(--safe-top, 0px) - var(--safe-bottom, 0px))';
      el.style.minHeight = '360px';
      el.style.borderRadius = '16px';
      el.style.resize = 'none';
      return;
    }

    if(!_hasMoved){
      var isTablet = vw < 1100;
      var w = isGraph ? (isTablet ? 'min(700px, 78vw)' : 'min(740px, calc(100vw - 24px))')
                      : (isTablet ? 'min(560px, 64vw)' : 'min(540px, calc(100vw - 24px))');
      var h = isGraph ? 'min(660px, calc(100dvh - 80px))' : 'min(650px, calc(100dvh - 80px))';
      el.style.top = '64px';
      el.style.bottom = 'auto';
      el.style.left = isRtl ? '12px' : 'auto';
      el.style.right = isRtl ? 'auto' : '12px';
      el.style.width = w;
      el.style.height = h;
      el.style.maxHeight = 'calc(100dvh - 80px)';
      el.style.borderRadius = '16px';
      el.style.resize = 'both';
    }
  }
  var _applyMobileCalcLayout = _applyPlatformCalcLayout;

  function _toggleMinimize(){
    var body = _calcEl.querySelector('#cs-fcalc-body');
    var presetsBar = _calcEl.querySelector('#cs-fcalc-presets-bar');
    var dockBtn = _calcEl.querySelector('#cs-fcalc-dock-btn');
    if(dockBtn) dockBtn.onclick = function(){ _toggleDock(); };

    var minBtn = _calcEl.querySelector('#cs-fcalc-min-btn');
    _isMinimized = !_isMinimized;
    if(_isMinimized){
      if(body) body.style.display = 'none';
      if(presetsBar) presetsBar.style.display = 'none';
      _calcEl.style.height = 'auto';
      _calcEl.style.minHeight = '0';
      _calcEl.style.resize = 'none';
      if(minBtn) { minBtn.textContent = '▢'; minBtn.title = _isArCalc() ? 'استعادة' : 'Restore'; }
    } else {
      if(body) body.style.display = 'flex';
      if(presetsBar && _activeMode === 'graphing' && !window.STANDALONE_ANDROID) presetsBar.style.display = 'flex';
      if(typeof window !== 'undefined' && (window.innerWidth <= 767 || (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-mobile'))) && !_hasMoved && !_isMaximized){
        _applyMobileCalcLayout(_calcEl);
      } else {
        _calcEl.style.height = _isMaximized ? Math.min(760, Math.floor(window.innerHeight * 0.90)) + 'px' : '650px';
        _calcEl.style.minHeight = '360px';
        _calcEl.style.resize = 'both';
      }
      if(minBtn) { minBtn.textContent = '_'; minBtn.title = _isArCalc() ? 'تصغير' : 'Minimize'; }
      setTimeout(function(){
        if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize();
      }, 60);
    }
  }

  function _makeHeaderDraggable(container, handle){
    var startX = 0, startY = 0, initLeft = 0, initTop = 0;
    var dragging = false;
    var shield = container.querySelector('#cs-fcalc-shield');

    function onPointerDown(e){
      if(e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
      dragging = true;
      if(shield) shield.style.display = 'block';
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      var clientY = e.touches ? e.touches[0].clientY : e.clientY;
      startX = clientX;
      startY = clientY;

      var rect = container.getBoundingClientRect();
      initLeft = rect.left;
      initTop = rect.top;

      // Switch from right-based positioning to absolute left/top
      container.style.right = 'auto';
      container.style.left = initLeft + 'px';
      container.style.top = initTop + 'px';

      document.addEventListener('mousemove', onPointerMove, { passive: false });
      document.addEventListener('mouseup', onPointerUp);
      document.addEventListener('touchmove', onPointerMove, { passive: false });
      document.addEventListener('touchend', onPointerUp);
      e.preventDefault();
    }

    function onPointerMove(e){
      if(!dragging) return;
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      var clientY = e.touches ? e.touches[0].clientY : e.clientY;
      var dx = clientX - startX;
      var dy = clientY - startY;

      var boxW = container.offsetWidth || 300;
      var maxLeft = Math.max(8, window.innerWidth - Math.min(boxW, window.innerWidth - 16) - 8);
      var maxTop = Math.max(8, window.innerHeight - 56);
      var newLeft = Math.max(8, Math.min(maxLeft, initLeft + dx));
      var newTop = Math.max(8, Math.min(maxTop, initTop + dy));

      container.style.left = newLeft + 'px';
      container.style.top = newTop + 'px';
      _hasMoved = true;
      e.preventDefault();
    }

    function onPointerUp(){
      dragging = false;
      if(shield) shield.style.display = 'none';
      document.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('mouseup', onPointerUp);
      document.removeEventListener('touchmove', onPointerMove);
      document.removeEventListener('touchend', onPointerUp);
    }

    handle.addEventListener('mousedown', onPointerDown);
    handle.addEventListener('touchstart', onPointerDown, { passive: false });
  }

  var _calcLocked = !!(window.__csPendingCalcLock && window.__csPendingCalcLock.locked);
  var _calcLockReason = (window.__csPendingCalcLock && window.__csPendingCalcLock.reason) || '';
  window.__csFloatingCalcLoaded = true;

  function _showCalcLockedToast(reason){
    var isAr = _isArCalc();
    var msg = isAr
      ? '🚫 الآلة الحاسبة مقفلة: غير مسموح بالآلة الحاسبة في هذا الاختبار.'
      : '🚫 Calculator Locked: No calculator permitted for this examination.';
    if(reason){
      msg += ' (' + reason + ')';
    }
    var existingToast = document.getElementById('calc-locked-toast');
    if(existingToast) existingToast.remove();
    var toast = document.createElement('div');
    toast.id = 'calc-locked-toast';
    toast.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1e293b;color:#f8fafc;padding:10px 18px;border-radius:10px;font-size:0.88rem;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.3);z-index:99999;border:1px solid #475569;display:flex;align-items:center;gap:8px;transition:opacity 0.3s ease;';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(function(){
      if(toast && toast.parentElement){
        toast.style.opacity = '0';
        setTimeout(function(){ if(toast.parentElement) toast.remove(); }, 300);
      }
    }, 3000);
  }

  window.setFloatingCalcLocked = function(locked, reason){
    _calcLocked = !!locked;
    _calcLockReason = reason || '';
    if(_calcLocked && _calcEl && _calcEl.style.display !== 'none'){
      window.closeFloatingCalc();
    }
  };

  window.isFloatingCalcLocked = function(){
    return _calcLocked;
  };

  window.openFloatingCalc = function(mode){
    if(_calcLocked){
      _showCalcLockedToast(_calcLockReason);
      return;
    }
    if(!mode && !_calcEl && document.documentElement && (document.documentElement.classList.contains('device-tv') || document.documentElement.getAttribute('data-platform') === 'tv')){
      _activeMode = 'scientific';
    }
    var el = _buildCalcDOM();
    el.classList.toggle('is-dark', _isDarkMode());
    _syncCalcChromeLocale();
    _setupThemeObserver();
    if(mode && MODES[mode]){
      _switchMode(mode);
    } else {
      _switchMode(_activeMode);
    }
    if(!_isMinimized) _applyPlatformCalcLayout(el);
    el.style.display = 'flex';
    el.classList.add('cs-fcalc-open');
    if (document.body && document.body.classList.contains('cbt-open')) {
      var vw = window.innerWidth || 0;
      var vh = window.innerHeight || 0;
      if (vw >= 768 && vw <= 1180 && vw > vh) {
        document.body.classList.add('cbt-calc-docked');
      }
    }
    if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    setTimeout(function(){
      if(_apiCalc && typeof _apiCalc.resize === 'function') _apiCalc.resize();
      if(document.documentElement && document.documentElement.classList.contains('device-tv')){
        var tvTarget = el.querySelector('.cs-sc-key[data-k="7"]') || el.querySelector('.cs-fcalc-tab.is-active') || el.querySelector('#cs-fcalc-close-btn');
        if(tvTarget){
          try {
            if(window.CSTvNav && typeof window.CSTvNav.focusElement === 'function') window.CSTvNav.focusElement(tvTarget);
            else tvTarget.focus({ preventScroll: true });
          } catch(_f){}
        }
      }
    }, 45);
  };

  window.closeFloatingCalc = function(){
    if(_isDocked && document.body && document.body.classList) document.body.classList.remove('cs-fcalc-docked');
    if(document.body && document.body.classList) document.body.classList.remove('cbt-calc-docked');
    if(_calcEl){
      _calcEl.style.display = 'none';
      _calcEl.classList.remove('cs-fcalc-open');
    }
    if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    if(document.documentElement && document.documentElement.classList.contains('device-tv') &&
       window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function'){
      setTimeout(function(){
        try { window.CSTvNav.focusFirstInScope(); } catch(_f){}
      }, 30);
    }
  };

  window.toggleFloatingCalc = function(mode){
    if(_calcLocked){
      _showCalcLockedToast(_calcLockReason);
      return;
    }
    if(!mode && !_calcEl && document.documentElement && (document.documentElement.classList.contains('device-tv') || document.documentElement.getAttribute('data-platform') === 'tv')){
      _activeMode = 'scientific';
    }
    var el = _buildCalcDOM();
    if(el.style.display === 'flex'){
      window.closeFloatingCalc();
    } else {
      window.openFloatingCalc(mode);
    }
  };

  window.setFloatingCalcExpression = function(latex, id, color){
    if(_calcLocked){
      _showCalcLockedToast(_calcLockReason);
      return;
    }
    _pendingExpressions.push({
      id: id || ('expr_' + Date.now() + '_' + Math.random().toString(36).slice(2,6)),
      latex: latex,
      color: color || '#2563eb'
    });
    window.openFloatingCalc('graphing');
    if(_apiCalc && typeof _apiCalc.setExpression === 'function'){
      _flushPendingExpressions();
    } else if(latex){
      _copyExprFallback([latex]);
    }
  };

  window.clearFloatingCalc = function(){
    if(_apiCalc && typeof _apiCalc.setBlank === 'function'){
      _apiCalc.setBlank();
    } else {
      _pendingExpressions.push({ clear: true });
    }
  };

  window.getFloatingCalcInstance = function(){
    return _apiCalc;
  };

  window.CSFloatingCalc = {
    mountScientific: function(container, mode){
      if(!container) return null;
      _renderBuiltInSciCalc(container, mode || 'scientific');
      return {
        destroy: function(){ try { container.innerHTML = ''; } catch(_){} },
        resize: function(){}
      };
    },
    open: window.openFloatingCalc,
    close: window.closeFloatingCalc
  };

  // Keyboard shortcuts: Alt+C toggles calculator; direct typing when calculator is open
  document.addEventListener('keydown', function(e){
    if(e.altKey && (e.key === 'c' || e.key === 'C')){
      if(_calcLocked){
        _showCalcLockedToast(_calcLockReason);
        e.preventDefault();
        return;
      }
      window.toggleFloatingCalc();
      e.preventDefault();
      return;
    }
    if(!_calcEl || !_calcEl.classList.contains('cs-fcalc-open')) return;
    if(e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
      window.closeFloatingCalc();
      return;
    }
    var active = document.activeElement;
    var outsideInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable) && !_calcEl.contains(active);
    if(outsideInput || e.ctrlKey || e.metaKey || e.altKey) return;
    var apiBox = _calcEl.querySelector('#cs-fcalc-api-box');
    if(apiBox && typeof apiBox._csCalcKey === 'function' && (_activeMode === 'scientific' || _activeMode === 'fourFunction')){
      apiBox._csCalcKey(e);
    }
  });

})();
