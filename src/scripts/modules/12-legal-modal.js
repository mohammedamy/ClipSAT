(function(){
  var _esc = function(s){
    return s != null && s !== ''
      ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
      : '';
  };
  var _safeSlug = function(s){ return String(s || '').replace(/[^a-zA-Z0-9._/-]/g, ''); };

  var WL_I18N = {
    en: {searchPh:'Search worksheets & full exams…', of:' of ', topics:' items', unit:'Unit ', ws:'Worksheet', ak:'Answer Key', exam:'Full Exam', examAk:'Answer Key & Solutions', cbt:'Solve in CBT', studio:'Customize / Assign', none:'No worksheets or exams match "', wsLbl:'worksheets', exLbl:'full exams', loadFail:'Worksheet library failed to load.', retry:'Retry'},
    ar: {searchPh:'ابحث في أوراق العمل والاختبارات الكاملة…', of:' من ', topics:' عنصرًا', unit:'الوحدة ', ws:'ورقة العمل', ak:'مفتاح الإجابة', exam:'الاختبار الكامل', examAk:'مفتاح الإجابة والحلول', cbt:'حل في المحاكي (CBT)', studio:'تخصيص / واجب', none:'لا توجد أوراق عمل أو اختبارات مطابقة لـ "', wsLbl:'أوراق عمل', exLbl:'اختبارات كاملة', loadFail:'تعذّر تحميل مكتبة أوراق العمل والاختبارات.', retry:'إعادة المحاولة'}
  };

  function renderLibrary(el, trackId, data){
    var hasAr = data.some(function(d){ return d.lang === 'ar'; });
    var pageIsAr = Boolean(document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'));
    var curLang = (hasAr && pageIsAr) ? 'ar' : 'en';
    el.innerHTML = (hasAr
        ? '<div class="fightoggle wl-langtoggle"><span class="seg">'
          + '<button type="button"' + (curLang === 'en' ? ' class="on"' : '') + ' data-lang="en">English</button>'
          + '<button type="button"' + (curLang === 'ar' ? ' class="on"' : '') + ' data-lang="ar">العربية</button>'
          + '</span></div>'
        : '')
      + '<input type="search" class="wl-search" placeholder="' + _esc(WL_I18N[curLang].searchPh) + '" aria-label="' + _esc(WL_I18N[curLang].searchPh) + '">'
      + '<div class="wl-count"></div><div class="wl-list"></div>';
    var listEl = el.querySelector('.wl-list');
    var countEl = el.querySelector('.wl-count');
    var searchEl = el.querySelector('.wl-search');
    var toggleEl = el.querySelector('.wl-langtoggle');

    function render(filter){
      var t = WL_I18N[curLang];
      var langData = data.filter(function(d){ return (d.lang || 'en') === curLang; });
      var f = (filter || '').trim().toLowerCase();
      var filtered = !f ? langData : langData.filter(function(d){
        return d.title.toLowerCase().indexOf(f) >= 0 || d.num.toLowerCase().indexOf(f) >= 0 || (d.sub||'').toLowerCase().indexOf(f) >= 0 || (d.unitTitle||'').toLowerCase().indexOf(f) >= 0;
      });
      var wsTotal = langData.filter(function(d){ return !d.isFullExam; }).length;
      var exTotal = langData.filter(function(d){ return Boolean(d.isFullExam); }).length;
      var breakdown = [];
      if (wsTotal > 0) breakdown.push(wsTotal + ' ' + t.wsLbl);
      if (exTotal > 0) breakdown.push(exTotal + ' ' + t.exLbl);
      countEl.textContent = filtered.length + t.of + langData.length + t.topics + (breakdown.length ? ' (' + breakdown.join(' · ') + ')' : '');
      listEl.setAttribute('dir', curLang === 'ar' ? 'rtl' : 'ltr');
      if(!filtered.length){
        listEl.innerHTML = '<div class="wl-empty">' + t.none + _esc(f) + '".</div>';
        return;
      }
      var groups = {}, order = [];
      filtered.forEach(function(d){
        var gKey = (d.sub||'') + '|' + (d.unitTitle || d.unit);
        if(!groups[gKey]){ groups[gKey] = {sub:d.sub, unit:d.unit, unitTitle:d.unitTitle, items:[]}; order.push(gKey); }
        groups[gKey].items.push(d);
      });
      var html = '', lastSub;
      order.forEach(function(gKey){
        var g = groups[gKey];
        if(g.sub && g.sub !== lastSub){
          html += '<div class="wl-sub-title">' + _esc(g.sub) + '</div>';
          lastSub = g.sub;
        }
        var uHeader = g.unitTitle ? _esc(g.unitTitle) : (t.unit + g.unit);
        html += '<div class="wl-unit"><div class="wl-unit-title">' + uHeader + '</div>';
        g.items.forEach(function(d){
          var safeTrack = _safeSlug(trackId);
          var safeWs = _safeSlug(d.worksheet);
          var safeAk = _safeSlug(d.answerkey);
          var safeLang = (d.lang === 'ar') ? 'ar' : 'en';
          var cdnPrefix = window.STANDALONE_ANDROID ? '' : String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
          var base = cdnPrefix + '/downloads/' + safeTrack + '/';
          var isExam = Boolean(d.isFullExam);
          var isSatBank = Boolean(d.cbtBankTier);
          var wsLabel = d.wsLabel || (isExam ? t.exam : t.ws);
          var akLabel = d.akLabel || (isExam ? t.examAk : t.ak);
          var cbtBtn = isSatBank
            ? '<button type="button" class="wl-link cbt" data-tier="' + _esc(d.cbtBankTier) + '" data-bank-track="' + _esc(d.cbtBankTrack || safeTrack) + '" onclick="if(this.dataset.bankTrack===\'satrw\'&amp;&amp;window.openSatrwBankCBT){window.openSatrwBankCBT(this.dataset.tier);}else if(window.openSatBankCBT){window.openSatBankCBT(this.dataset.tier);}">' + _esc(t.cbt) + '</button>'
            : (isExam
              ? '<button type="button" class="wl-link cbt" data-track="' + _esc(safeTrack) + '" data-ws="' + _esc(safeWs) + '" data-title="' + _esc(d.title) + '" data-lang="' + safeLang + '" onclick="window.openDownloadExamCBT&amp;&amp;window.openDownloadExamCBT(this.dataset.track,this.dataset.ws,this.dataset.title,this.dataset.lang)">' + _esc(t.cbt) + '</button>'
              : '');
          var studioBtn = window.STANDALONE_ANDROID ? '' : '<button type="button" class="wl-link studio" data-track="' + _esc(safeTrack) + '" data-num="' + _esc(d.num) + '" data-lang="' + safeLang + '" data-title="' + _esc(d.title) + '" data-ws="' + _esc(safeWs) + '" onclick="var d=this.dataset;(window._ensureTeacherMode?window._ensureTeacherMode():Promise.resolve()).then(function(){window.CSTeacherStudio&&window.CSTeacherStudio.openWorksheetRemix(d.track,d.num,d.lang,d.title,d.ws)})">' + _esc(t.studio) + '</button>';
          var wsOpenClick = ' data-dl-title="' + _esc(d.title + ' — ' + wsLabel) + '" onclick="return window._openDownloadInBrowser(event,this.href,this.dataset.dlTitle)"';
          var akOpenClick = ' data-dl-title="' + _esc(d.title + ' — ' + akLabel) + '" onclick="return window._openDownloadInBrowser(event,this.href,this.dataset.dlTitle)"';
          html += '<div class="wl-row' + (isExam ? ' wl-row-exam' : '') + '"><span class="wl-num">' + _esc(d.num) + '</span><span class="wl-title">' + _esc(d.title) + '</span>'
            + '<span class="wl-links">' + cbtBtn + '<a class="wl-link ws" href="' + _esc(base + safeWs) + '" target="_blank" rel="noopener nofollow"' + wsOpenClick + '>' + _esc(wsLabel) + '</a>'
            + '<a class="wl-link ak" href="' + _esc(base + safeAk) + '" target="_blank" rel="noopener nofollow"' + akOpenClick + '>' + _esc(akLabel) + '</a>'
            + studioBtn + '</span></div>';
        });
        html += '</div>';
      });
      listEl.innerHTML = html;
    }

    render('');
    searchEl.addEventListener('input', function(){ render(this.value); });
    if(toggleEl){
      toggleEl.addEventListener('click', function(e){
        var btn = e.target.closest('button[data-lang]');
        if(!btn || btn.classList.contains('on')) return;
        curLang = btn.getAttribute('data-lang');
        toggleEl.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', b === btn); });
        searchEl.value = '';
        searchEl.placeholder = WL_I18N[curLang].searchPh;
        render('');
      });
    }
  }

  window._openDownloadInBrowser = function(ev, rawUrl, docTitle){
    if(ev && ev.__csDlHandled) return false;
    if(ev){
      if(ev.altKey) return true;
      ev.__csDlHandled = true;
      ev.preventDefault();
    }
    if(window.STANDALONE_ANDROID && typeof window.openOfflineWorksheet === 'function'){
      return window.openOfflineWorksheet(rawUrl, docTitle);
    }
    var isPdf = /\.pdf(?:$|[?#])/i.test(rawUrl || '');
    var isDocx = /\.docx(?:$|[?#])/i.test(rawUrl || '');
    var win = isDocx ? null : window.open('', '_blank');
    if(win){
      win.document.open();
      win.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + _esc(docTitle || (isPdf ? 'Loading PDF…' : 'Loading Exam…')) + '</title></head><body style="font-family:system-ui,sans-serif;padding:40px;text-align:center;color:#334155"><p>' + (isPdf ? 'Loading PDF in browser…' : 'Loading printable exam…') + '</p></body></html>');
      win.document.close();
    }
    var m = String(rawUrl || '').match(/\/downloads\/([^?#]+)$/i);
    var rel = m ? m[1] : '';
    var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    var isProdNoCdn = !window.STANDALONE_ANDROID && !cdnPrefix && typeof location !== 'undefined' && /(?:^|\.)(?:clipsat\.org|github\.io)$/i.test(location.hostname || '');
    var localOrCdn = (rel && cdnPrefix) ? (cdnPrefix + '/downloads/' + rel) : rawUrl;
    var rawGh = rel ? ('https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + rel) : rawUrl;
    var urls = (rawUrl.indexOf('raw.githubusercontent.com') !== -1 || rawGh === localOrCdn)
      ? [rawUrl]
      : (isProdNoCdn ? [rawGh, localOrCdn] : [localOrCdn, rawGh]);
    function fetchFirst(idx){
      return fetch(urls[idx]).then(function(r){
        if(!r.ok) throw new Error('HTTP ' + r.status);
        return r;
      }).catch(function(err){
        if(idx + 1 < urls.length) return fetchFirst(idx + 1);
        throw err;
      });
    }
    fetchFirst(0).then(function(r){
      if(isDocx){
        return r.arrayBuffer().then(function(buf){
          var blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
          var blobUrl = URL.createObjectURL(blob);
          var fileName = (rel ? rel.split('/').pop() : 'clipsat-book.docx').replace(/[^a-zA-Z0-9._-]/g, '');
          var a = document.createElement('a');
          a.href = blobUrl;
          a.download = fileName;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function(){ try{ URL.revokeObjectURL(blobUrl); }catch(_){} }, 60000);
        });
      }
      if(isPdf){
        return r.arrayBuffer().then(function(buf){
          var blob = new Blob([buf], { type: 'application/pdf' });
          var ownerUrl = (win && !win.closed && win.URL && win.URL.createObjectURL) ? win.URL : URL;
          var blobUrl = ownerUrl.createObjectURL(blob);
          var fileName = (rel ? rel.split('/').pop() : 'clipsat-worksheet.pdf').replace(/[^a-zA-Z0-9._-]/g, '');
          var isMob = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '');
          if(!win || win.closed){ window.open(blobUrl, '_blank'); return; }
          if(isMob){ win.location.replace(blobUrl); return; }
          var tSafe = _esc(docTitle || fileName);
          var barCss = '*{box-sizing:border-box}html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#334155;font-family:system-ui,-apple-system,sans-serif}.b{height:38px;padding:0 12px;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px}.t{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a{display:flex;gap:8px;flex-shrink:0}.btn{display:inline-flex;align-items:center;padding:4px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;text-decoration:none;font-size:12px;font-weight:600;cursor:pointer}.p{background:#2563eb;border-color:#2563eb}#cs-pdf-frame{width:100%;height:calc(100vh - 38px);border:0;display:block;background:#525659}';
          var shell = '<!doctype html><html><head><meta charset="utf-8"><title>' + tSafe + ' — ClipSAT PDF</title><style>' + barCss + '</style></head><body>'
            + '<div class="b"><span class="t">' + tSafe + '</span><div class="a">'
            + '<button type="button" class="btn" onclick="var f=document.getElementById(\'cs-pdf-frame\');try{f.contentWindow.focus();f.contentWindow.print()}catch(_){window.open(f.src,\'_blank\')}">Print</button>'
            + '<a class="btn" href="' + blobUrl + '" target="_blank" rel="noopener">Open Tab</a>'
            + '<a class="btn p" href="' + blobUrl + '" download="' + _esc(fileName) + '">Download PDF</a>'
            + '</div></div>'
            + '<iframe id="cs-pdf-frame" src="' + blobUrl + '" title="' + tSafe + '"></iframe></body></html>';
          win.document.open();
          win.document.write(shell);
          win.document.close();
          try{ win.addEventListener('beforeunload', function(){ try{ ownerUrl.revokeObjectURL(blobUrl); }catch(_){} }); }catch(_){}
        });
      }
      return r.text().then(function(html){
        var origin = (typeof location !== 'undefined' && location.origin) ? location.origin : 'https://clipsat.org';
        var relDir = (rel && rel.indexOf('/') >= 0) ? rel.slice(0, rel.lastIndexOf('/') + 1) : '';
        var dlDirUrl = origin + '/downloads/' + relDir;
        var patched = html
          .replace(/((?:href|src)=["'])\/(?!\/)/gi, '$1' + origin + '/')
          .replace(/<a\b([^>]*?\bhref=["'])(?!(?:https?:|blob:|data:|tel:|#|\/))([^"'#?]+\.html(?:[?#][^"']*)?)(["'][^>]*)>/gi, function(m, pre, fileHref, post){
            var addTop = /\btarget\s*=/i.test(pre + post) ? '' : ' target="_top"';
            return '<a' + pre + dlDirUrl + fileHref + post + addTop + '>';
          })
          .replace(/<head([^>]*)>/i, '<head$1><base href="' + dlDirUrl + '">');
        var ownerUrl = (win && !win.closed && win.URL && win.URL.createObjectURL) ? win.URL : URL;
        var blob = new Blob([patched], { type: 'text/html;charset=utf-8' });
        var blobUrl = ownerUrl.createObjectURL(blob);
        if(win && !win.closed){
          win.location.replace(blobUrl);
          try{ win.addEventListener('pagehide', function(){ try{ ownerUrl.revokeObjectURL(blobUrl); }catch(_){} }); }catch(_){}
        } else {
          window.open(blobUrl, '_blank');
        }
      });
    }).catch(function(){
      var mWs = rel.match(/^([a-z0-9_-]+)\/([0-9]+\.[0-9]+)-[^/]*?(-ar)?-(worksheet|answerkey)\.pdf$/i);
      if(mWs && win && !win.closed){
        fetch('/worksheet-data/' + mWs[1] + '/' + mWs[2] + (mWs[3] || '') + '.json').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
          if(!d || win.closed) throw 0;
          var isKey = mWs[4].toLowerCase() === 'answerkey';
          var out = '<!doctype html><html' + (mWs[3] ? ' lang="ar" dir="rtl"' : '') + '><head><meta charset="utf-8"><title>' + _esc(docTitle || d.title || 'Worksheet') + '</title><style>body{font-family:system-ui,sans-serif;max-width:860px;margin:0 auto;padding:24px;color:#0f172a}h2{font-size:1rem;margin-top:18px;border-bottom:1px solid #cbd5e1}.q{margin:10px 0;padding:10px;border:1px solid #e2e8f0;border-radius:8px}@media print{.np{display:none}}</style></head><body><div class="np" style="text-align:right"><button onclick="window.print()">Print</button></div><h1>' + _esc(d.title || docTitle || '') + '</h1>';
          (d.sections || []).forEach(function(sec){
            out += '<h2>' + _esc(sec.title || '') + '</h2>';
            (sec.questions || []).forEach(function(q, i){
              out += '<div class="q"><strong>' + (i + 1) + '.</strong> ' + _esc(q.q || q.text || '');
              if(Array.isArray(q.choices) && q.choices.length) out += '<ol type="A">' + q.choices.map(function(c){ return '<li>' + _esc(c) + '</li>'; }).join('') + '</ol>';
              if(isKey) out += '<div style="margin-top:6px;color:#0f766e"><strong>Ans:</strong> ' + _esc(q.answer != null ? q.answer : '') + (q.explanation ? ' — ' + _esc(q.explanation) : '') + '</div>';
              out += '</div>';
            });
          });
          win.document.open(); win.document.write(out + '</body></html>'); win.document.close();
        }).catch(function(){ if(!win.closed) win.location.href = rawGh; });
        return;
      }
      if(win && !win.closed) win.location.href = rawGh;
      else window.open(rawGh, '_blank', 'noopener');
    });
    return false;
  };
  window._openRawHtmlExam = window._openDownloadInBrowser;

  function _wireSsrActions(el, trackId){
    if(el.dataset.wlActionsWired === '1') return;
    el.dataset.wlActionsWired = '1';
    el.addEventListener('click', function(ev){
      var cbtBtn = ev.target && ev.target.closest ? ev.target.closest('button.wl-link.cbt') : null;
      if(cbtBtn){
        var tier = cbtBtn.getAttribute('data-tier');
        var bankTrack = cbtBtn.getAttribute('data-bank-track') || trackId;
        if(tier && bankTrack === 'satrw' && window.openSatrwBankCBT){ window.openSatrwBankCBT(tier); return; }
        if(tier && window.openSatBankCBT){ window.openSatBankCBT(tier); return; }
        var row = cbtBtn.closest('.wl-row');
        var ws = cbtBtn.getAttribute('data-ws') || '';
        var title = cbtBtn.getAttribute('data-title') || (row && row.querySelector('.wl-title') ? row.querySelector('.wl-title').textContent.trim() : '');
        var lang = cbtBtn.getAttribute('data-lang') || (row && row.getAttribute('data-wl-lang')) || 'en';
        if(window.openDownloadExamCBT) window.openDownloadExamCBT(trackId, ws, title, lang);
        return;
      }
      var studioBtn = ev.target && ev.target.closest ? ev.target.closest('button.wl-link.studio') : null;
      if(studioBtn){
        var sRow = studioBtn.closest('.wl-row');
        var sNum = studioBtn.getAttribute('data-num') || (sRow && sRow.querySelector('.wl-num') ? sRow.querySelector('.wl-num').textContent.trim() : '');
        var sTitle = studioBtn.getAttribute('data-title') || (sRow && sRow.querySelector('.wl-title') ? sRow.querySelector('.wl-title').textContent.trim() : '');
        var sLang = studioBtn.getAttribute('data-lang') || (sRow && sRow.getAttribute('data-wl-lang')) || 'en';
        var sWs = studioBtn.getAttribute('data-ws') || '';
        (window._ensureTeacherMode ? window._ensureTeacherMode() : Promise.resolve()).then(function(){
          if(window.CSTeacherStudio) window.CSTeacherStudio.openWorksheetRemix(trackId, sNum, sLang, sTitle, sWs);
        });
      }
    });
  }

  function enhanceSsrLibrary(el){
    var trackId = _safeSlug(el.getAttribute('data-track') || '');
    if(!trackId || el.dataset.wlState === 'loaded') return;
    el.dataset.wlState = 'loaded';
    el.dataset.wlLoaded = '1';
    _wireSsrActions(el, trackId);
    if(el.getAttribute('data-wl-empty') === '1') return;
    var listEl = el.querySelector('.wl-list');
    var countEl = el.querySelector('.wl-count');
    var searchEl = el.querySelector('.wl-search');
    var toggleEl = el.querySelector('.wl-langtoggle');
    var curLang = el.getAttribute('data-wl-lang') || 'en';
    var hasBothPanes = el.getAttribute('data-wl-both') === '1';
    var isTruncated = el.getAttribute('data-wl-truncated') === '1';

    function triggerFullHydration(pendingQuery){
      if(pendingQuery) el.dataset.wlPendingQuery = pendingQuery;
      el.dataset.wlState = '';
      el.dataset.wlPreferredLang = curLang;
      loadLibraryEl(el, true);
    }

    var showAllBtn = el.querySelector('.wl-show-all-btn');
    if(showAllBtn){
      showAllBtn.addEventListener('click', function(){
        showAllBtn.disabled = true;
        triggerFullHydration('');
      });
    }

    function applyFilter(){
      if(!listEl) return;
      var t = WL_I18N[curLang] || WL_I18N.en;
      var q = (searchEl && searchEl.value || '').trim().toLowerCase();
      var pane = listEl.querySelector('.wl-lang-pane[data-wl-pane="' + curLang + '"]') || listEl;
      var units = pane.querySelectorAll('.wl-unit');
      var total = 0, shown = 0, wsTotal = 0, exTotal = 0;
      units.forEach(function(u){
        var uTitle = (u.querySelector('.wl-unit-title') ? u.querySelector('.wl-unit-title').textContent : '').toLowerCase();
        var unitShown = 0;
        u.querySelectorAll('.wl-row').forEach(function(r){
          total++;
          if(r.classList.contains('wl-row-exam')) exTotal++; else wsTotal++;
          var hay = (r.textContent + ' ' + uTitle).toLowerCase();
          var ok = !q || hay.indexOf(q) >= 0;
          r.hidden = !ok;
          if(ok){ shown++; unitShown++; }
        });
        u.hidden = unitShown === 0;
      });
      var emptyMsg = pane.querySelector('.wl-empty-filter');
      if(shown === 0 && q){
        if(!emptyMsg){
          emptyMsg = document.createElement('div');
          emptyMsg.className = 'wl-empty wl-empty-filter';
          pane.appendChild(emptyMsg);
        }
        emptyMsg.textContent = t.none + q + '".';
        emptyMsg.hidden = false;
      } else if(emptyMsg){
        emptyMsg.hidden = true;
      }
      if(countEl){
        var breakdown = [];
        if(wsTotal > 0) breakdown.push(wsTotal + ' ' + t.wsLbl);
        if(exTotal > 0) breakdown.push(exTotal + ' ' + t.exLbl);
        countEl.textContent = shown + t.of + total + t.topics + (breakdown.length ? ' (' + breakdown.join(' · ') + ')' : '');
      }
      listEl.setAttribute('dir', curLang === 'ar' ? 'rtl' : 'ltr');
    }

    if(searchEl) searchEl.addEventListener('input', function(){
      if(isTruncated && searchEl.value.trim()){
        triggerFullHydration(searchEl.value);
        return;
      }
      applyFilter();
    });
    if(toggleEl){
      toggleEl.addEventListener('click', function(e){
        var btn = e.target.closest('button[data-lang]');
        if(!btn || btn.classList.contains('on')) return;
        var nextLang = btn.getAttribute('data-lang');
        var nextPane = listEl && listEl.querySelector('.wl-lang-pane[data-wl-pane="' + nextLang + '"]');
        if(hasBothPanes && nextPane){
          curLang = nextLang;
          toggleEl.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on', b === btn); });
          listEl.querySelectorAll('.wl-lang-pane').forEach(function(p){ p.hidden = p !== nextPane; });
          if(searchEl){
            searchEl.value = '';
            searchEl.placeholder = (WL_I18N[curLang] || WL_I18N.en).searchPh;
          }
          applyFilter();
        } else {
          el.dataset.wlState = '';
          el.dataset.wlPreferredLang = nextLang;
          loadLibraryEl(el, true);
        }
      });
    }
  }

  function loadLibraryEl(el, forceFetch){
    if(!el) return;
    if(!forceFetch && el.getAttribute('data-wl-ssr') === '1'){
      enhanceSsrLibrary(el);
      return;
    }
    if(el.dataset.wlState === 'loaded' || el.dataset.wlState === 'loading') return;
    var trackId = _safeSlug(el.getAttribute('data-track') || '');
    if(!trackId) return;
    el.dataset.wlLoaded = '1';
    el.dataset.wlState = 'loading';
    var pageIsAr = Boolean(document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'));
    var tErr = WL_I18N[pageIsAr ? 'ar' : 'en'];
    var cdnPrefix = window.STANDALONE_ANDROID ? '' : String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    var sameOriginUrl = '/downloads/' + trackId + '/manifest.json';
    var rawGhManifest = window.STANDALONE_ANDROID ? '' : ('https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + trackId + '/manifest.json');
    var urls = [sameOriginUrl];
    if(cdnPrefix && cdnPrefix !== (typeof location !== 'undefined' ? location.origin : '')){
      urls.push(cdnPrefix + sameOriginUrl);
    }
    if(rawGhManifest) urls.push(rawGhManifest);
    function fetchManifest(idx){
      return fetch(urls[idx]).then(function(r){
        if(!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(function(err){
        if(idx + 1 < urls.length) return fetchManifest(idx + 1);
        throw err;
      });
    }
    fetchManifest(0)
      .then(function(data){
        el.dataset.wlState = 'loaded';
        renderLibrary(el, trackId, Array.isArray(data) ? data : []);
        if(el.dataset.wlPreferredLang){
          var prefBtn = el.querySelector('.wl-langtoggle button[data-lang="' + el.dataset.wlPreferredLang + '"]');
          if(prefBtn && !prefBtn.classList.contains('on')) prefBtn.click();
          delete el.dataset.wlPreferredLang;
        }
        if(el.dataset.wlPendingQuery){
          var pq = el.dataset.wlPendingQuery;
          delete el.dataset.wlPendingQuery;
          var newSearch = el.querySelector('.wl-search');
          if(newSearch){
            newSearch.value = pq;
            newSearch.dispatchEvent(new Event('input', { bubbles: true }));
            try { newSearch.focus(); } catch(_f) {}
          }
        }
      })
      .catch(function(){
        delete el.dataset.wlLoaded;
        el.dataset.wlState = 'error';
        el.innerHTML = '<div class="wl-empty">' + _esc(tErr.loadFail)
          + ' <button type="button" class="btn ghost wl-retry-btn" style="margin-inline-start:8px">' + _esc(tErr.retry) + '</button></div>';
        var retryBtn = el.querySelector('.wl-retry-btn');
        if(retryBtn){
          retryBtn.addEventListener('click', function(){
            el.dataset.wlState = '';
            loadLibraryEl(el, true);
          });
        }
      });
  }

  function initLibraries(){
    if(!document || typeof document.querySelectorAll !== 'function') return;
    var containers = document.querySelectorAll('.worksheet-library');
    containers.forEach(function(el){ loadLibraryEl(el); });
  }

  document.addEventListener('click', function(ev){
    if(ev.defaultPrevented || ev.__csDlHandled || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="/downloads/"]') : null;
    if(!a) return;
    var href = a.getAttribute('href') || '';
    if(!/\/downloads\/(?!.*manifest\.json(?:$|[?#]))/i.test(href)) return;
    var rowTitleEl = a.closest ? (a.closest('.wl-row') && a.closest('.wl-row').querySelector('.wl-title')) : null;
    var linkLbl = (a.textContent || '').replace(/\s+/g, ' ').trim();
    var fallbackTitle = rowTitleEl ? (rowTitleEl.textContent.replace(/\s+/g, ' ').trim() + ' — ' + linkLbl) : linkLbl;
    window._openDownloadInBrowser(ev, a.href, a.getAttribute('data-dl-title') || fallbackTitle);
  }, true);

  if(typeof window.addEventListener === 'function') window.addEventListener('pageshow', initLibraries);
  document.addEventListener('clipsat:view-change', initLibraries);
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initLibraries);
  } else {
    initLibraries();
  }
})();

function openLegal(which){
  if(window.STANDALONE_ANDROID && typeof window.openAboutPrivacyModal === 'function'){
    window.openAboutPrivacyModal();
    return;
  }
  var ov=document.getElementById('legal-overlay'); if(!ov) return;
  var priv=document.getElementById('legal-privacy'), terms=document.getElementById('legal-terms');
  if(priv) priv.style.display = which==='privacy' ? '' : 'none';
  if(terms) terms.style.display = which==='terms' ? '' : 'none';
  var isAr = document.documentElement && document.documentElement.lang === 'ar';
  var pLink = priv && priv.querySelector('a[href$="/privacy/"]');
  if(pLink) pLink.setAttribute('href', isAr ? '/ar/privacy/' : '/privacy/');
  var tLink = terms && terms.querySelector('a[href$="/terms/"]');
  if(tLink) tLink.setAttribute('href', isAr ? '/ar/terms/' : '/terms/');
  var targetBox = (which === 'terms') ? terms : priv;
  var lazyBody = targetBox && targetBox.querySelector('.legal-lazy-body');
  if(lazyBody && !lazyBody.dataset.loaded){
    lazyBody.innerHTML = '<p style="opacity:.7">' + (isAr ? 'جارٍ التحميل…' : 'Loading…') + '</p>';
    var url = (which === 'terms') ? (isAr ? '/ar/terms/' : '/terms/') : (isAr ? '/ar/privacy/' : '/privacy/');
    fetch(url).then(function(r){ return r.ok ? r.text() : ''; }).then(function(html){
      if(!html) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var main = doc.querySelector('main');
      if(main){
        main.querySelectorAll('script').forEach(function(s){ s.remove(); });
        lazyBody.innerHTML = main.innerHTML;
        lazyBody.dataset.loaded = '1';
      }
    }).catch(function(){});
  }
  ov.inert = false;
  ov.removeAttribute('inert');
  ov.classList.add('show');
}
function closeLegal(){
  var ov=document.getElementById('legal-overlay');
  if(ov){
    ov.classList.remove('show');
    ov.inert = true;
    ov.setAttribute('inert', '');
  }
}

/* ── Cookie, Consent Mode v2 & Advertising Consent Management ──────────────── */
var CONSENT_KEY = 'clipsat_cookie_consent';

function _csGtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

(function initGoogleConsentModeDefault() {
  try {
    _csGtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500
    });
    _csGtag('set', 'ads_data_redaction', true);
  } catch (e) {}
})();

function updateGoogleConsentMode(choice) {
  try {
    var granted = (choice === 'accepted') ? 'granted' : 'denied';
    _csGtag('consent', 'update', {
      ad_storage: granted,
      analytics_storage: granted,
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  } catch (e) {}
}

window.isAdSenseEligiblePage = function () {
  try {
    var tid = String(window.CLIPSAT_TRACK || '').toLowerCase();
    var p = (typeof location !== 'undefined' && location.pathname) ? String(location.pathname) : '/';
    var blockedTracks = { account: 1, privacy: 1, terms: 1, cookies: 1, contact: 1, pricing: 1, calculator: 1, '404': 1, 'dev-content-preview': 1 };
    if (blockedTracks[tid]) return false;
    if (/^\/(?:ar\/)?(?:account|privacy|terms|cookies|contact|pricing|calculator|dev-content-preview)(?:\/|$)/i.test(p) || /404(?:\.html)?$/i.test(p)) {
      return false;
    }
    var mock = document.getElementById('mock-exam-overlay');
    if (mock && (mock.classList.contains('active') || mock.style.display === 'flex')) return false;
    var mainEl = document.querySelector('main');
    if (!mainEl) return false;
    var txtLen = (mainEl.textContent || '').replace(/\s+/g, ' ').trim().length;
    return txtLen >= 400;
  } catch (e) {
    return false;
  }
};

window.getCookieConsent = function(){
  try { return localStorage.getItem(CONSENT_KEY); } catch(e){ return null; }
};

window.setCookieConsent = function(choice){
  try { localStorage.setItem(CONSENT_KEY, choice); } catch(e){}
  updateGoogleConsentMode(choice);
  var banner = document.getElementById('cookieConsentBanner');
  if(banner) banner.style.display = 'none';
  if(document.body) document.body.classList.remove('cookie-banner-open');
  if(choice === 'accepted'){
    window.loadConsentedScripts && window.loadConsentedScripts();
  }
  document.dispatchEvent(new CustomEvent('clipsat:consent-changed', { detail: { consent: choice } }));
};

window.openCookieConsent = function(){
  var banner = document.getElementById('cookieConsentBanner');
  if(banner){
    banner.style.display = 'block';
    if(document.body) document.body.classList.add('cookie-banner-open');
    var acceptBtn = document.getElementById('cookieAcceptAll');
    if(acceptBtn) acceptBtn.focus();
  }
};

window.loadConsentedScripts = function(){
  if(window.STANDALONE_ANDROID) return;
  if(window.getCookieConsent() !== 'accepted') return;
  updateGoogleConsentMode('accepted');
  if(window._adSenseClientId && !document.getElementById('google-adsense-script') && window.isAdSenseEligiblePage()){
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = 1;
    var s = document.createElement('script');
    s.id = 'google-adsense-script';
    s.async = true;
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(window._adSenseClientId);
    s.setAttribute('data-tag-for-child-directed-treatment', '1');
    s.setAttribute('data-npa', '1');
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
  }
  if(window._initAnalytics && typeof window._initAnalytics === 'function'){
    window._initAnalytics();
  }
};

function initCookieConsent(){
  if(window.STANDALONE_ANDROID) return;
  var consent = window.getCookieConsent();
  if(!consent){
    var banner = document.getElementById('cookieConsentBanner');
    if(banner){
      banner.style.display = 'block';
      if(document.body) document.body.classList.add('cookie-banner-open');
    }
  } else if(consent === 'accepted'){
    window.loadConsentedScripts();
  } else {
    updateGoogleConsentMode('essential');
  }
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initCookieConsent);
} else {
  initCookieConsent();
}
