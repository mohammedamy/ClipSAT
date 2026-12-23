(function(){
'use strict';
var D={};

/* Per-track data (Plan 5 Phase 5.015, ADR 0033). The chapter configs used to live
   here, inline, for every track at once: ~140KB of engine.js that every page
   parsed, although each page only has its own track's chapters (each of the 197
   entries belongs to exactly one track). They now live in
   src/scripts/ix-data/{track}.js, which build.js minifies to public/js/ix/{track}.js.
   This engine loads the current track's file (from <body class="track-{id}">) and
   injects once both the data and the DOM are ready. IX_TRACKS is filled in by
   build.js with the tracks that actually have a data file, so a track without one
   never requests a file that isn't there. */
var IX_TRACKS=/*@IX_TRACKS@*/[];
/* ══════════ ENGINE ══════════ */
function _mjax(el){
  setTimeout(function(){
    try{
      if(!window.MathJax) return;
      if(typeof MathJax.typesetPromise==='function') MathJax.typesetPromise([el]).catch(function(){});
      else if(typeof MathJax.typeset==='function') MathJax.typeset([el]);
    }catch(e){}
  },150);
}

function _norm(s){
  return String(s).trim().toLowerCase()
    .replace(/\s+/g,'')
    .replace(/²/g,'2').replace(/³/g,'3')
    .replace(/π/g,'pi').replace(/√/g,'sqrt')
    .replace(/[×·]/g,'*').replace(/÷/g,'/');
}

function _tex(s){
  if(s == null) return s;
  if(typeof s !== 'string') return s;
  var out = s;
  if(out.indexOf('$') !== -1){
    out = out.replace(/\\\$/g, '\uE000');
    out = out.replace(/\$(?!\s)([^\$\n]+?)(?<!\s)\$/g, function(m, inner){
      if(/^\d[\d,]*(?:\.\d+)?(?:$|\s*[,.;:!?)%]|\s+[a-zA-Z\u0600-\u06FF]{2,})/.test(inner)) return m;
      var stripped = inner.replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|mbox)\s*\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+/g, '');
      if(/[a-zA-Z]{3,}\s+[a-zA-Z]{2,}/.test(stripped) || /[\u0600-\u06FF]{2,}\s+[\u0600-\u06FF]{2,}/.test(stripped)) return m;
      return '\\(' + inner + '\\)';
    });
    /* restore escaped dollars: a bare $ inside \(...\) makes KaTeX throw, so keep \$ there */
    out = out.split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/).map(function(seg, i){
      return seg.replace(/\uE000/g, i % 2 === 1 ? '\\$' : '$');
    }).join('');
  }
  if(typeof window.CSAutoMath === 'function'){
    out = window.CSAutoMath(out);
    /* prose that still carries math (e.g. "Transforming y = Ab^x to Linear Form"): wrap just the math fragments */
    if(out.indexOf('\\(') === -1 && out.indexOf('\\[') === -1 && typeof window.CSFormatExplorerMath === 'function' && /[\^_{}±≤≥≠≈√πθ∞×÷°]|\b[a-z]\(?[a-z]?\)?\s*=\s*\S/.test(out)){
      out = window.CSFormatExplorerMath(out, false);
    }
  }
  else if(typeof window.CSFormatExplorerMath === 'function' && out.indexOf('\\(') === -1 && out.indexOf('\\[') === -1 && out.indexOf('katex') === -1){
    out = window.CSFormatExplorerMath(out, false);
  } else if(out.indexOf('\\(') === -1 && out.indexOf('\\[') === -1 && out.indexOf('\\') !== -1){
    out = '\\(' + out + '\\)';
  }
  return typeof window.CSRenderMathString === 'function' ? window.CSRenderMathString(out) : out;
}

/* Picks the Arabic variant of a D[] field (e.g. cfg.ti_ar) when the current
   locale is 'ar' and that chapter has been given one, else falls back to the
   default (English) field — so reviewed chapters can carry real Arabic quiz
   content while every other chapter keeps working unchanged. */
function _loc(cfg,key){
  var loc=window.i18n?window.i18n.getLocale():'en';
  var val=(loc==='ar'&&cfg[key+'_ar']!=null)?cfg[key+'_ar']:cfg[key];
  if(key==='a') return val;
  if(typeof val==='string') return _tex(val);
  if(Array.isArray(val)){
    return val.map(function(v){
      if(typeof v==='string') return _tex(v);
      if(v && typeof v==='object'){
        var copy=Object.assign({},v);
        if(loc==='ar'){
          if(copy.s_ar!=null) copy.s=copy.s_ar;
          if(copy.l_ar!=null) copy.l=copy.l_ar;
          if(copy.r_ar!=null) copy.r=copy.r_ar;
          if(copy.h_ar!=null) copy.h=copy.h_ar;
          if(copy.label_ar!=null) copy.label=copy.label_ar;
          if(copy.text_ar!=null) copy.text=copy.text_ar;
          if(copy.ex_ar!=null) copy.ex=copy.ex_ar;
          if(copy.grade_ar!=null) copy.grade=copy.grade_ar;
        }
        if(typeof copy.s==='string') copy.s=_tex(copy.s);
        if(typeof copy.l==='string') copy.l=_tex(copy.l);
        if(typeof copy.r==='string') copy.r=_tex(copy.r);
        if(typeof copy.h==='string') copy.h=_tex(copy.h);
        if(typeof copy.label==='string') copy.label=_tex(copy.label);
        if(typeof copy.text==='string') copy.text=_tex(copy.text);
        if(typeof copy.ex==='string') copy.ex=_tex(copy.ex);
        return copy;
      }
      return v;
    });
  }
  return val;
}
var _IX_EN_FALLBACK={'ix.badge.qc':'Quick Check','ix.badge.sr':'Worked Example','ix.badge.mt':'Matching','ix.badge.fn':'Explorer','ix.tryAgain':'Try again',
  'ix.correct':'✓ Correct! ','ix.incorrect':'✗ Not quite. ','ix.head':'Interactive Practice',
  'ix.sr.showFirst':'Show first step ▸','ix.sr.showNext':'Show next step ▸ ({n}/{m})','ix.sr.restart':'↺ Restart','ix.sr.showAll':'Reveal all steps',
  'ix.sr.predictPrompt':'Think: what is the next step?',
  'ix.mt.allMatched':'All pairs matched!',
  'ix.badge.tf':'True / False','ix.tf.trueCorrect':'✓ True — ','ix.tf.falseCorrect':'✓ False — ','ix.tf.true':'True','ix.tf.false':'False',
  'ix.badge.sb':'Step Builder','ix.sb.hintPrefix':'Hint: ','ix.sb.checkAnswers':'Check Answers','ix.sb.showAnswers':'Show answers',
  'ix.sb.allCorrect':'✓ All {n} steps correct!','ix.sb.someCorrect':'{ok}/{total} correct. Hints: ','ix.sb.stepN':'Step {n}: ',
  'ix.badge.num':'Numeric Entry','ix.num.check':'Check Answer','ix.num.showSol':'Show Solution','ix.num.hintPrefix':'Hint: ','ix.num.correct':'✓ Correct!','ix.num.incorrect':'✗ Incorrect. ','ix.num.close':'Almost! Check precision or rounding. ',
  'ix.badge.ord':'Order the Steps','ix.ord.check':'Check Order','ix.ord.allCorrect':'✓ Steps are in the correct sequence!','ix.ord.someCorrect':'{n} of {total} steps in the correct position.','ix.ord.showCorrect':'Show Correct Order','ix.ord.moveUp':'Move Up','ix.ord.moveDown':'Move Down',
  'ix.badge.cat':'Categorize','ix.cat.check':'Check Categories','ix.cat.allCorrect':'✓ All items correctly categorized!','ix.cat.someCorrect':'{n} of {total} items correctly placed.','ix.cat.showCorrect':'Show Correct Placement','ix.cat.incomplete':'Please categorize all items before checking.',
  'ix.mp.toggle':'Math Keyboard','ix.mp.hide':'Hide Keyboard',
  'ix.mp.tab123':'123 & Algebra','ix.mp.tabFunc':'Functions & Trig','ix.mp.tabSym':'Symbols & Calculus',
  'ix.mp.preview':'Math Preview:','ix.mp.previewEmpty':'Type or tap keys below',
  'ix.mp.check':'Check','ix.mp.clear':'Clear','ix.mp.backspace':'Backspace',
  'ix.mp.left':'Move left','ix.mp.right':'Move right','ix.mp.close':'Close keyboard',
  'ix.badge.gp':'Graph Plotter','ix.gp.check':'Check Points','ix.gp.clear':'Clear Points','ix.gp.showSol':'Show Target Points',
  'ix.gp.allCorrect':'✓ All key features accurately plotted!','ix.gp.someCorrect':'{n} of {total} features placed correctly.',
  'ix.gp.hint':'Tap or click on the grid to plot points. Click an existing point to remove it.',
  'ix.badge.se':'Spot the Error','ix.se.check':'Check Step','ix.se.showSol':'Reveal Flaw & Solution','ix.se.stepN':'Step {n}: ',
  'ix.se.noError':'✓ No Error: The solution is mathematically sound',
  'ix.se.correctFlaw':'✓ Correct! You spotted the flaw in Step {n}.',
  'ix.se.incorrect':'✗ Not quite. The selected step is valid. Check again!',
  'ix.se.whyPrompt':'Why is this step invalid?',
  'ix.badge.ms':'Examiner Mode','ix.ms.openRubric':'Open Official Mark Scheme & Rubric','ix.ms.hideRubric':'Hide Mark Scheme',
  'ix.ms.totalMarks':'Total: {n} marks','ix.ms.score':'Earned: {earned} / {total} marks ({pct}%)','ix.ms.grade':'Projected: {grade}',
  'ix.ms.examinerTip':'Examiner Report & Common Mistakes:'};
function _t(key,vars){
  if(window.i18n){
    var r=window.i18n.t(key,vars);
    if(r && r!==key) return r;
  }
  var s=_IX_EN_FALLBACK[key]||key;
  if(vars)Object.keys(vars).forEach(function(k){s=s.replace('{'+k+'}',vars[k]);});
  return s;
}

function _isArLocale(){
  return (window.i18n&&window.i18n.getLocale&&window.i18n.getLocale()==='ar')||
         (document.documentElement&&document.documentElement.lang==='ar')||
         (document.body&&document.body.classList&&document.body.classList.contains('rtl'));
}
function _syncSectionProgress(secWrap){
  if(!secWrap||!secWrap.querySelectorAll)return;
  var boxes=secWrap._ixBoxes || secWrap.querySelectorAll('.ix-box');
  var total=boxes.length;
  if(!total)return;
  var stepBtns=secWrap.querySelectorAll('.ix-deck-step');
  var doneCount=0;
  for(var i=0;i<total;i++){
    var isDone=Boolean(boxes[i].classList&&boxes[i].classList.contains('ix-done'));
    if(isDone)doneCount++;
    if(stepBtns[i]){
      stepBtns[i].classList.toggle('is-done',isDone);
      stepBtns[i].textContent=isDone?(String(i+1)+' ✓'):String(i+1);
    }
  }
  var pill=secWrap.querySelector('.ix-prog-pill');
  if(pill){
    pill.textContent=_isArLocale()
      ?(doneCount+' / '+total+' مكتمل')
      :(doneCount+' / '+total+' completed');
    if(pill.classList)pill.classList.toggle('is-complete',doneCount===total);
  }
  var fill=secWrap.querySelector('.ix-prog-fill');
  if(fill){
    fill.style.width=Math.round((doneCount/total)*100)+'%';
  }
  if(window.CSIxArena && typeof window.CSIxArena.syncIfActive==='function'){
    window.CSIxArena.syncIfActive(secWrap, doneCount, total);
  }
}
function _stripHtml(s){
  return String(s==null?'':s)
    .replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/gi,'')
    .replace(/<[^>]*>/g,' ')
    .replace(/\\\(|\\\)|\\\[|\\\]/g,'')
    .replace(/\s+/g,' ')
    .trim();
}
var _IX_DONE_KEY='clipsat_ix_done_v1';
function _loadIxDone(){
  try{ return JSON.parse(localStorage.getItem(_IX_DONE_KEY)||'{}')||{}; }catch(_){ return {}; }
}
function _saveIxDone(map){
  try{ localStorage.setItem(_IX_DONE_KEY,JSON.stringify(map)); }catch(_){}
}
function _markDone(box){
  if(!box||!box.classList)return;
  var already=box.classList.contains('ix-done');
  box.classList.add('ix-done');
  var p=box._ixSecWrap || null;
  if(!p){
    p=box.parentNode;
    while(p&&(!p.classList||!p.classList.contains('ix-section'))){
      p=p.parentNode;
    }
  }
  if(p)_syncSectionProgress(p);
  if(!already && box.dataset && box.dataset.ixKey){
    var map=_loadIxDone();
    if(!map[box.dataset.ixKey]){
      map[box.dataset.ixKey]=1;
      _saveIxDone(map);
      try{
        if(window.CSGamify && typeof window.CSGamify.addXP==='function'){
          window.CSGamify.addXP(10, 'Interactive Activity');
        }
        var m=/(?:^|\s)track-([\w-]+)/.exec((document.body&&document.body.className)||'');
        var trk=m?m[1]:'';
        var dom=box.dataset.ixChapter||'Interactive';
        if(trk && window.AccuracyLog && typeof window.AccuracyLog.record==='function'){
          window.AccuracyLog.record(trk, dom, true);
        }
      }catch(_){}
    }
  }
}
function _makeRetryBtn(cfg,box,buildFn){
  var rb=document.createElement('button');
  rb.type='button';
  rb.className='ix-again ix-retry-btn';
  rb.textContent='↺ '+_t('ix.tryAgain');
  rb.style.display='none';
  rb.addEventListener('click',function(){
    var wasDone=box.classList&&box.classList.contains('ix-done');
    buildFn(cfg,box);
    if(wasDone)box.classList.add('ix-done');
    if(box._csDecorate)box._csDecorate();
    _mjax(box);
  });
  return rb;
}

function _buildQC(cfg,box){
  box.innerHTML='<span class="ix-badge qc">'+_t('ix.badge.qc')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var qAudio=(cfg&&cfg.audio&&window.CSListeningAudio)?window.CSListeningAudio.resolveUrl(cfg.audio):'';
  if(qAudio&&window.CSListeningAudio){
    var auWrap=document.createElement('div');
    auWrap.innerHTML=window.CSListeningAudio.renderPlayer(qAudio);
    if(auWrap.firstChild)box.appendChild(auWrap.firstChild);
  }
  var rawQHtml=_loc(cfg,'q');
  if(qAudio&&window.CSListeningAudio&&typeof window.CSListeningAudio.formatStemWithTranscript==='function'){
    rawQHtml=window.CSListeningAudio.formatStemWithTranscript(rawQHtml,true);
  }
  var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';p.innerHTML=rawQHtml;box.appendChild(p);
  var od=document.createElement('div');od.className='ix-opts';
  var done=false;

  var rawOpts=_loc(cfg,'o')||[];
  var optItems=rawOpts.map(function(opt,idx){return {text:opt,origIdx:idx};});
  /* Shuffle options so answer position varies predictably across interactions */
  for(var s=optItems.length-1;s>0;s--){
    var r=Math.floor(Math.random()*(s+1));
    var tmp=optItems[s];optItems[s]=optItems[r];optItems[r]=tmp;
  }

  optItems.forEach(function(item,displayIdx){
    var b=document.createElement('button');b.type='button';b.className='ix-opt';b.innerHTML=item.text;
    var optText=String(item.text).replace(/<[^>]*>/g,'').trim();
    b.setAttribute('aria-label',optText||('Option '+(displayIdx+1)));
    b.addEventListener('click',function(){
      if(done)return;done=true;
      od.querySelectorAll('.ix-opt').forEach(function(btn,j){
        btn.disabled=true;
        if(optItems[j].origIdx===cfg.a)btn.classList.add('correct');
        else if(j===displayIdx)btn.classList.add('wrong');
      });
      var isCorrect=(item.origIdx===cfg.a);
      if(isCorrect)_markDone(box);
      var fb=document.createElement('div');fb.className='ix-fb '+(isCorrect?'ok':'no');
      fb.setAttribute('role','status');fb.setAttribute('aria-live','polite');
      var whyText=(cfg.why&&cfg.why[item.origIdx])?('<em>'+_tex(cfg.why[item.origIdx])+'</em><br>'):'';
      fb.innerHTML=(isCorrect?_t('ix.correct'):_t('ix.incorrect'))+whyText+(_loc(cfg,'ex')||'');
      box.appendChild(fb);
      var rb=document.createElement('button');rb.type='button';rb.className='ix-again';rb.textContent=_t('ix.tryAgain');
      rb.addEventListener('click',function(){
        done=false;
        od.querySelectorAll('.ix-opt').forEach(function(btn){btn.disabled=false;btn.classList.remove('correct','wrong');});
        fb.remove();rb.remove();
        var firstBtn=od.querySelector('.ix-opt');if(firstBtn)firstBtn.focus();
      });
      box.appendChild(rb);
      _mjax(box);
    });
    od.appendChild(b);
  });
  box.appendChild(od);
}

function _buildMT(cfg,box){
  box.innerHTML='<span class="ix-badge mt">'+_t('ix.badge.mt')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var cols=document.createElement('div');cols.className='ix-mt-cols';
  var lc=document.createElement('div');lc.className='ix-mt-col';
  var rc=document.createElement('div');rc.className='ix-mt-col';
  var matched=0,selL=null,selR=null;
  var pairs=_loc(cfg,'p')||[];
  var rItems=pairs.map(function(p,i){return{h:p.r,i:i};});
  rItems.sort(function(){return Math.random()-.5;});

  var liveRegion=document.createElement('div');
  liveRegion.className='sr-only';
  liveRegion.setAttribute('role','status');
  liveRegion.setAttribute('aria-live','polite');
  box.appendChild(liveRegion);

  function _mtJumpKey(colSelf, colOther, idx){
    return function(e){
      var isRtl=document.documentElement&&document.documentElement.dir==='rtl';
      var goRight=(colSelf===lc && ((e.key==='ArrowRight'&&!isRtl)||(e.key==='ArrowLeft'&&isRtl)));
      var goLeft=(colSelf===rc && ((e.key==='ArrowLeft'&&!isRtl)||(e.key==='ArrowRight'&&isRtl)));
      if(goRight||goLeft){
        var targets=colOther.querySelectorAll('.ix-mt-item:not(:disabled)');
        var t=targets[Math.min(idx, Math.max(0, targets.length-1))] || targets[0];
        if(t){ e.preventDefault(); t.focus(); }
      }
    };
  }
  pairs.forEach(function(p,i){
    var el=document.createElement('button');
    el.type='button';el.className='ix-mt-item';el.innerHTML='<span class="ix-mt-txt">'+p.l+'</span>';el.dataset.i=String(i);
    el.setAttribute('aria-pressed','false');
    var plain=String(p.l).replace(/<[^>]*>/g,'').trim();
    el.setAttribute('aria-label',plain||('Item '+(i+1)));
    el.addEventListener('keydown',_mtJumpKey(lc,rc,i));
    el.addEventListener('click',function(){
      if(el.classList.contains('ok'))return;
      if(selL===el){
        selL.classList.remove('sel');selL.setAttribute('aria-pressed','false');selL=null;
        return;
      }
      if(selL){selL.classList.remove('sel');selL.setAttribute('aria-pressed','false');}
      selL=el;el.classList.add('sel');el.setAttribute('aria-pressed','true');_chkMT();
    });
    lc.appendChild(el);
  });
  rItems.forEach(function(item,idx){
    var el=document.createElement('button');
    el.type='button';el.className='ix-mt-item';el.innerHTML='<span class="ix-mt-txt">'+item.h+'</span>';el.dataset.i=String(item.i);
    el.setAttribute('aria-pressed','false');
    var plain=String(item.h).replace(/<[^>]*>/g,'').trim();
    el.setAttribute('aria-label',plain||('Match '+(idx+1)));
    el.addEventListener('keydown',_mtJumpKey(rc,lc,idx));
    el.addEventListener('click',function(){
      if(el.classList.contains('ok'))return;
      if(selR===el){
        selR.classList.remove('sel');selR.setAttribute('aria-pressed','false');selR=null;
        return;
      }
      if(selR){selR.classList.remove('sel');selR.setAttribute('aria-pressed','false');}
      selR=el;el.classList.add('sel');el.setAttribute('aria-pressed','true');_chkMT();
    });
    rc.appendChild(el);
  });
  function _chkMT(){
    if(!selL||!selR)return;
    var l=selL,r=selR;selL=null;selR=null;
    if(l.dataset.i===r.dataset.i){
      matched++;
      var pidx=String((matched-1)%6);
      [l,r].forEach(function(it){
        it.classList.remove('sel');it.classList.add('ok');it.disabled=true;it.setAttribute('aria-pressed','false');
        it.setAttribute('data-pair-idx',pidx);
        if(!it.querySelector('.ix-mt-pair-badge')){
          var pb=document.createElement('span');pb.className='ix-mt-pair-badge';pb.textContent='#'+matched;
          it.appendChild(pb);
        }
      });
      liveRegion.textContent='Match correct ('+matched+'/'+pairs.length+')';
      if(matched===pairs.length){
        _markDone(box);
        var sc=document.createElement('div');sc.className='ix-mt-score';
        sc.setAttribute('role','status');sc.setAttribute('aria-live','polite');
        sc.textContent=_t('ix.mt.allMatched');box.appendChild(sc);
        var rb=_makeRetryBtn(cfg,box,_buildMT);
        rb.style.display='inline-block';
        box.appendChild(rb);
      }
    } else {
      l.classList.add('bad');r.classList.add('bad');
      liveRegion.textContent='Not a match, try again.';
      setTimeout(function(){
        l.classList.remove('bad','sel');l.setAttribute('aria-pressed','false');
        r.classList.remove('bad','sel');r.setAttribute('aria-pressed','false');
      },500);
    }
  }
  cols.appendChild(lc);cols.appendChild(rc);box.appendChild(cols);
}

function _buildTF(cfg,box){
  box.innerHTML='<span class="ix-badge tf">'+_t('ix.badge.tf')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var tfItems=_loc(cfg,'items')||[];
  var answeredCount=0;
  tfItems.forEach(function(item){
    var d=document.createElement('div');d.className='ix-tf-item';
    var st=document.createElement('div');st.className='ix-tf-stmt';st.innerHTML=item.s;
    var row=document.createElement('div');row.className='ix-tf-row';
    var ex=document.createElement('div');ex.className='ix-tf-exp';
    ex.setAttribute('role','status');ex.setAttribute('aria-live','polite');
    var tfPrefix=item.a?_t('ix.tf.trueCorrect'):_t('ix.tf.falseCorrect');
    ex.innerHTML=item.ex?(tfPrefix+item.ex):tfPrefix.replace(/\s*[—–-]\s*$/,'');
    var plainStmt=String(item.s).replace(/<[^>]*>/g,'').trim();
    [_t('ix.tf.true'),_t('ix.tf.false')].forEach(function(label,idx){
      var btn=document.createElement('button');btn.type='button';btn.className='ix-tf-btn';btn.textContent=label;
      btn.setAttribute('aria-label',label+': '+plainStmt);
      var isT=(idx===0);
      btn.addEventListener('click',function(){
        if(d.querySelector('.ok,.no'))return;
        row.querySelectorAll('.ix-tf-btn').forEach(function(b){b.disabled=true;});
        var ok=(isT===item.a);
        btn.classList.add(ok?'ok':'no');
        if(!ok)row.querySelectorAll('.ix-tf-btn')[item.a?0:1].classList.add('ok');
        ex.classList.add('show');_mjax(ex);
        answeredCount++;
        if(answeredCount>=tfItems.length){
          _markDone(box);
          retryTf.style.display='inline-block';
        }
      });
      row.appendChild(btn);
    });
    d.appendChild(st);d.appendChild(row);d.appendChild(ex);box.appendChild(d);
  });
  var retryTf=_makeRetryBtn(cfg,box,_buildTF);
  box.appendChild(retryTf);
}

function _toLatexPreview(s){
  if(!s)return '';
  var str=String(s).trim();
  for(var k=0;k<4;k++){
    var prev=str;
    str=str.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g,'\\frac{$1}{$2}');
    str=str.replace(/\(([^()]+)\)\s*\/\s*([a-zA-Z0-9.]+)/g,'\\frac{$1}{$2}');
    str=str.replace(/([a-zA-Z0-9.]+)\s*\/\s*\(([^()]+)\)/g,'\\frac{$1}{$2}');
    str=str.replace(/\b([a-zA-Z0-9.]+)\s*\/\s*([a-zA-Z0-9.]+)\b/g,'\\frac{$1}{$2}');
    if(str===prev)break;
  }
  str=str.replace(/\bsqrt\(([^()]+)\)/g,'\\sqrt{$1}')
         .replace(/\bcbrt\(([^()]+)\)/g,'\\sqrt[3]{$1}')
         .replace(/\babs\(([^()]+)\)/g,'|$1|')
         .replace(/\bpi\b/g,'\\pi')
         .replace(/\btheta\b/g,'\\theta')
         .replace(/\balpha\b/g,'\\alpha')
         .replace(/\bbeta\b/g,'\\beta')
         .replace(/\blambda\b/g,'\\lambda')
         .replace(/\bmu\b/g,'\\mu')
         .replace(/\bsigma\b/g,'\\sigma')
         .replace(/<=/g,'\\le ')
         .replace(/>=/g,'\\ge ')
         .replace(/!=/g,'\\ne ')
         .replace(/(\+-|±)/g,'\\pm ')
         .replace(/\binf(ty)?\b/g,'\\infty')
         .replace(/\bin\b/g,'\\in ')
         .replace(/\bnotin\b/g,'\\notin ')
         .replace(/\bintersect\b/g,'\\cap ')
         .replace(/\bempty\b/g,'\\emptyset')
         .replace(/\*/g,' \\cdot ')
         .replace(/\b(sin|cos|tan|sec|csc|cot|ln|log|arcsin|arccos|arctan)\b/g,'\\$1 ')
         .replace(/\^([0-9a-zA-Z]+)/g,'^{$1}')
         .replace(/\^\(([^()]+)\)/g,'^{$1}');
  return str;
}

function _attachMathPalette(container, getTargetInp, opts){
  opts=opts||{};
  var pal=document.createElement('div');pal.className='ix-math-palette';
  pal.setAttribute('role','region');pal.setAttribute('aria-label',_t('ix.mp.toggle'));

  var toggleRow=document.createElement('div');toggleRow.className='ix-mp-toggle-row';
  var toggleBtn=document.createElement('button');toggleBtn.type='button';toggleBtn.className='ix-mp-toggle-btn';
  toggleBtn.innerHTML='<span class="ix-mp-icon" aria-hidden="true"><svg class="cs-icon" viewBox="0 0 24 24" width="15" height="15"><use href="#i-keyboard"/></svg></span> <span>'+_t('ix.mp.toggle')+'</span>';
  toggleBtn.setAttribute('aria-expanded','false');
  toggleRow.appendChild(toggleBtn);
  pal.appendChild(toggleRow);

  var body=document.createElement('div');body.className='ix-mp-body';body.style.display='none';

  // 1. Header with Tab Switcher & Close button
  var header=document.createElement('div');header.className='ix-mp-header';
  var tabsWrap=document.createElement('div');tabsWrap.className='ix-mp-tabs';

  var tabDefs=[
    {id:'123',label:_t('ix.mp.tab123')},
    {id:'func',label:_t('ix.mp.tabFunc')},
    {id:'sym',label:_t('ix.mp.tabSym')}
  ];
  var tabBtns={};
  var tabGrids={};
  var curTab='123';

  tabDefs.forEach(function(td,idx){
    var tb=document.createElement('button');tb.type='button';
    tb.className='ix-mp-tab-btn'+(idx===0?' active':'');
    tb.textContent=td.label;
    tb.setAttribute('aria-selected',idx===0?'true':'false');
    tb.addEventListener('click',function(e){
      e.preventDefault();
      switchTab(td.id);
    });
    tabBtns[td.id]=tb;
    tabsWrap.appendChild(tb);
  });

  var closeBtn=document.createElement('button');closeBtn.type='button';closeBtn.className='ix-mp-close-btn';
  closeBtn.textContent='✕';closeBtn.title=_t('ix.mp.close');closeBtn.setAttribute('aria-label',_t('ix.mp.close'));
  closeBtn.addEventListener('click',function(e){
    e.preventDefault();
    closeKeypad();
  });

  header.appendChild(tabsWrap);header.appendChild(closeBtn);
  body.appendChild(header);

  // 2. Real-time Math Preview Bar
  var prevBar=document.createElement('div');prevBar.className='ix-mp-preview-bar';
  var prevLbl=document.createElement('span');prevLbl.className='ix-mp-preview-lbl';prevLbl.textContent=_t('ix.mp.preview');
  var prevCnt=document.createElement('span');prevCnt.className='ix-mp-preview-cnt';
  prevCnt.innerHTML='<span class="ix-mp-ph">'+_t('ix.mp.previewEmpty')+'</span>';
  prevBar.appendChild(prevLbl);prevBar.appendChild(prevCnt);
  body.appendChild(prevBar);

  function updatePreview(val){
    if(!prevCnt)return;
    var raw=String(val==null?'':val).trim();
    if(!raw){
      prevCnt.innerHTML='<span class="ix-mp-ph">'+_t('ix.mp.previewEmpty')+'</span>';
      return;
    }
    var tex=_toLatexPreview(raw);
    if(window.katex&&typeof window.katex.renderToString==='function'){
      try{
        prevCnt.innerHTML=window.katex.renderToString(tex,{throwOnError:false,displayMode:false,output:'html'});
        return;
      }catch(e){}
    }
    prevCnt.textContent=raw;
  }

  // 3. Tab Panels with Keypad Grids
  var panels=document.createElement('div');panels.className='ix-mp-panels';

  var tabKeys={
    '123':[
      {l:'x²',ins:'^2',wrap:'^2',t:'Square (x²)'},
      {l:'xⁿ',ins:'^',t:'Power (xⁿ)'},
      {l:'√x',ins:'sqrt()',wrap:'sqrt',off:-1,t:'Square root (√)'},
      {l:'a/b',ins:'()/()',wrap:'frac',off:-4,t:'Fraction (a/b)'},
      {l:'( )',ins:'()',wrap:'paren',off:-1,t:'Parentheses'},
      {l:'|x|',ins:'abs()',wrap:'abs',off:-1,t:'Absolute value'},
      {l:'π',ins:'π',t:'Pi (π)'},

      {l:'7',ins:'7',t:'7'},
      {l:'8',ins:'8',t:'8'},
      {l:'9',ins:'9',t:'9'},
      {l:'÷',ins:'/',t:'Divide (÷)'},
      {l:'x',ins:'x',t:'Variable x'},
      {l:'y',ins:'y',t:'Variable y'},
      {l:'e',ins:'e',t:"Euler's number e"},

      {l:'4',ins:'4',t:'4'},
      {l:'5',ins:'5',t:'5'},
      {l:'6',ins:'6',t:'6'},
      {l:'×',ins:'*',t:'Multiply (×)'},
      {l:'n',ins:'n',t:'Variable n'},
      {l:'t',ins:'t',t:'Variable t'},
      {l:'θ',ins:'θ',t:'Theta (θ)'},

      {l:'1',ins:'1',t:'1'},
      {l:'2',ins:'2',t:'2'},
      {l:'3',ins:'3',t:'3'},
      {l:'−',ins:'-',t:'Minus (−)'},
      {l:'+',ins:'+',t:'Plus (+)'},
      {l:'=',ins:'=',t:'Equals (=)'},
      {l:'±',ins:'±',t:'Plus or minus (±)'},

      {l:'0',ins:'0',t:'0'},
      {l:'.',ins:'.',t:'Decimal point (.)'},
      {l:'◄',act:'left',t:_t('ix.mp.left')},
      {l:'►',act:'right',t:_t('ix.mp.right')},
      {l:'⌫',act:'backspace',t:_t('ix.mp.backspace')},
      {l:'C',act:'clear',t:_t('ix.mp.clear')}
    ],
    'func':[
      {l:'sin',ins:'sin()',wrap:'func',off:-1,t:'Sine'},
      {l:'cos',ins:'cos()',wrap:'func',off:-1,t:'Cosine'},
      {l:'tan',ins:'tan()',wrap:'func',off:-1,t:'Tangent'},
      {l:'sin⁻¹',ins:'arcsin()',wrap:'func',off:-1,t:'Arcsine (sin⁻¹)'},
      {l:'cos⁻¹',ins:'arccos()',wrap:'func',off:-1,t:'Arccosine (cos⁻¹)'},
      {l:'tan⁻¹',ins:'arctan()',wrap:'func',off:-1,t:'Arctangent (tan⁻¹)'},
      {l:'sec',ins:'sec()',wrap:'func',off:-1,t:'Secant (sec)'},

      {l:'csc',ins:'csc()',wrap:'func',off:-1,t:'Cosecant (csc)'},
      {l:'cot',ins:'cot()',wrap:'func',off:-1,t:'Cotangent (cot)'},
      {l:'ln',ins:'ln()',wrap:'func',off:-1,t:'Natural log (ln)'},
      {l:'log',ins:'log()',wrap:'func',off:-1,t:'Log base 10'},
      {l:'eˣ',ins:'e^',t:'Exponential (eˣ)'},
      {l:'10ˣ',ins:'10^',t:'Power of 10 (10ˣ)'},
      {l:'∛x',ins:'cbrt()',wrap:'func',off:-1,t:'Cube root (∛)'},

      {l:'θ',ins:'θ',t:'Theta (θ)'},
      {l:'α',ins:'α',t:'Alpha (α)'},
      {l:'β',ins:'β',t:'Beta (β)'},
      {l:'λ',ins:'λ',t:'Lambda (λ)'},
      {l:'μ',ins:'μ',t:'Mu (μ)'},
      {l:'σ',ins:'σ',t:'Sigma (σ)'},
      {l:'n!',ins:'!',t:'Factorial (n!)'},

      {l:'◄',act:'left',t:_t('ix.mp.left')},
      {l:'►',act:'right',t:_t('ix.mp.right')},
      {l:'⌫',act:'backspace',t:_t('ix.mp.backspace')},
      {l:'C',act:'clear',t:_t('ix.mp.clear')}
    ],
    'sym':[
      {l:'<',ins:'<',t:'Less than (<)'},
      {l:'>',ins:'>',t:'Greater than (>)'},
      {l:'≤',ins:'<=',t:'Less than or equal (≤)'},
      {l:'≥',ins:'>=',t:'Greater than or equal (≥)'},
      {l:'≠',ins:'!=',t:'Not equal (≠)'},
      {l:'≈',ins:'≈',t:'Approximately equal (≈)'},
      {l:'±',ins:'±',t:'Plus or minus (±)'},

      {l:'∞',ins:'inf',t:'Infinity (∞)'},
      {l:'∈',ins:' in ',t:'Element of (∈)'},
      {l:'∉',ins:' notin ',t:'Not element of (∉)'},
      {l:'∪',ins:' U ',t:'Union (∪)'},
      {l:'∩',ins:' intersect ',t:'Intersection (∩)'},
      {l:'∅',ins:'empty',t:'Empty set (∅)'},
      {l:'%',ins:'%',t:'Percent (%)'},

      {l:'d/dx',ins:'d/dx ',t:'Derivative (d/dx)'},
      {l:'∫',ins:'int ',t:'Integral (∫)'},
      {l:'lim',ins:'lim ',t:'Limit (lim)'},
      {l:'∑',ins:'sum ',t:'Summation (∑)'},
      {l:'[',ins:'[',t:'Left bracket ['},
      {l:']',ins:']',t:'Right bracket ]'},
      {l:',',ins:', ',t:'Comma (,)'},

      {l:'◄',act:'left',t:_t('ix.mp.left')},
      {l:'►',act:'right',t:_t('ix.mp.right')},
      {l:'⌫',act:'backspace',t:_t('ix.mp.backspace')},
      {l:'C',act:'clear',t:_t('ix.mp.clear')}
    ]
  };

  Object.keys(tabKeys).forEach(function(tId){
    var g=document.createElement('div');g.className='ix-mp-grid';
    if(tId!=='123')g.style.display='none';
    tabKeys[tId].forEach(function(k){
      var btn=document.createElement('button');btn.type='button';
      var isAct=(k.act==='backspace'||k.act==='clear');
      var isNav=(k.act==='left'||k.act==='right');
      btn.className='ix-mp-key'+(isAct?' ix-mp-act':(isNav?' ix-mp-nav':''));
      btn.textContent=k.l;btn.title=k.t;btn.setAttribute('aria-label',k.t);
      var _pd=false;
      btn.addEventListener('pointerdown',function(e){
        _pd=true;e.preventDefault();handleKey(k);
      });
      btn.addEventListener('mousedown',function(e){
        if(_pd){_pd=false;return;}
        e.preventDefault();handleKey(k);
      });
      btn.addEventListener('click',function(e){
        _pd=false;
        if(e.detail===0){e.preventDefault();handleKey(k);}
      });
      g.appendChild(btn);
    });
    tabGrids[tId]=g;
    panels.appendChild(g);
  });
  body.appendChild(panels);

  // 4. Footer with Check button
  var footer=document.createElement('div');footer.className='ix-mp-footer';
  if(typeof opts.onCheck==='function'){
    var checkBtn=document.createElement('button');checkBtn.type='button';
    checkBtn.className='ix-mp-check-btn';
    checkBtn.innerHTML='✓ '+_t('ix.mp.check');
    checkBtn.addEventListener('click',function(e){
      e.preventDefault();
      opts.onCheck();
    });
    footer.appendChild(checkBtn);
  }
  body.appendChild(footer);
  pal.appendChild(body);

  function switchTab(newTab){
    curTab=newTab;
    Object.keys(tabBtns).forEach(function(id){
      var isActive=(id===curTab);
      tabBtns[id].classList.toggle('active',isActive);
      tabBtns[id].setAttribute('aria-selected',isActive?'true':'false');
      if(tabGrids[id])tabGrids[id].style.display=isActive?'grid':'none';
    });
  }

  function handleKey(k){
    var target=typeof getTargetInp==='function'?getTargetInp():getTargetInp;
    if(!target)return;

    var val=target.value||'';
    var start=Math.min(val.length,Math.max(0,(target.selectionStart!=null)?target.selectionStart:val.length));
    var end=Math.min(val.length,Math.max(0,(target.selectionEnd!=null)?target.selectionEnd:val.length));
    var selected=val.substring(start,end);

    if(k.act==='clear'){
      target.value='';
      if(target.setSelectionRange)target.setSelectionRange(0,0);
      target.dispatchEvent(new Event('input',{bubbles:true}));
      target.dispatchEvent(new Event('change',{bubbles:true}));
      target.focus();
      updatePreview('');
      return;
    }

    if(k.act==='backspace'){
      if(start===end&&start>0){
        target.value=val.substring(0,start-1)+val.substring(start);
        target.setSelectionRange(start-1,start-1);
      }else if(start!==end){
        target.value=val.substring(0,start)+val.substring(end);
        target.setSelectionRange(start,start);
      }
      target.dispatchEvent(new Event('input',{bubbles:true}));
      target.dispatchEvent(new Event('change',{bubbles:true}));
      target.focus();
      updatePreview(target.value);
      return;
    }

    if(k.act==='left'){
      var newPos=Math.max(0,start-1);
      target.focus();
      target.setSelectionRange(newPos,newPos);
      return;
    }

    if(k.act==='right'){
      var newPos=Math.min(val.length,end+1);
      target.focus();
      target.setSelectionRange(newPos,newPos);
      return;
    }

    if(selected.length>0&&k.wrap){
      var repl='';
      var newCursor=start;
      if(k.wrap==='frac'){
        repl='('+selected+')/()';
        newCursor=start+repl.length-1;
      }else if(k.wrap==='sqrt'){
        repl='sqrt('+selected+')';
        newCursor=start+repl.length;
      }else if(k.wrap==='paren'){
        repl='('+selected+')';
        newCursor=start+repl.length;
      }else if(k.wrap==='abs'){
        repl='abs('+selected+')';
        newCursor=start+repl.length;
      }else if(k.wrap==='^2'){
        repl='('+selected+')^2';
        newCursor=start+repl.length;
      }else if(k.wrap==='func'){
        repl=k.ins.replace('()','('+selected+')');
        newCursor=start+repl.length;
      }else{
        repl=k.ins;
        newCursor=start+repl.length+(k.off||0);
      }
      target.value=val.substring(0,start)+repl+val.substring(end);
      if(target.setSelectionRange){
        target.focus();
        target.setSelectionRange(newCursor,newCursor);
      }
    }else{
      target.value=val.substring(0,start)+k.ins+val.substring(end);
      var newCursor=start+k.ins.length+(k.off||0);
      if(target.setSelectionRange){
        target.focus();
        target.setSelectionRange(newCursor,newCursor);
      }
    }

    target.dispatchEvent(new Event('input',{bubbles:true}));
    target.dispatchEvent(new Event('change',{bubbles:true}));
    updatePreview(target.value);
  }

  var _vvSyncFn = null;
  function _syncViewportDock(){
    if(typeof window === 'undefined') return;
    var vv = window.visualViewport;
    var inset = 0;
    if(vv){
      inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    }
    if(pal.style && typeof pal.style.setProperty === 'function'){
      pal.style.setProperty('--cs-vv-offset', inset + 'px');
    }
    var pad = Math.min(360, (pal.offsetHeight || 220) + inset + 24);
    if(document.body && document.body.style && (window.innerWidth || 1024) <= 1024){
      document.body.style.paddingBottom = pad + 'px';
    }
  }

  function openKeypad(){
    body.style.display='block';
    pal.classList.add('open');
    toggleBtn.setAttribute('aria-expanded','true');
    var labelEl=toggleBtn.querySelector('span:last-child');
    if(labelEl)labelEl.textContent=_t('ix.mp.hide');
    var target=typeof getTargetInp==='function'?getTargetInp():getTargetInp;
    if(target){
      updatePreview(target.value);
      if((window.innerWidth || 1024) <= 1024){
        if(target.dataset && !target.dataset.csOrigInputmode) target.dataset.csOrigInputmode = (typeof target.getAttribute === 'function' && target.getAttribute('inputmode')) || '';
        if(typeof target.setAttribute === 'function') target.setAttribute('inputmode','none');
      }
      setTimeout(function(){
        _syncViewportDock();
        try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch(_e) {}
      }, 40);
    }
    if(!_vvSyncFn && typeof window !== 'undefined' && window.visualViewport){
      _vvSyncFn = _syncViewportDock;
      window.visualViewport.addEventListener('resize', _vvSyncFn);
      window.visualViewport.addEventListener('scroll', _vvSyncFn);
    }
    _syncViewportDock();
  }

  function closeKeypad(){
    body.style.display='none';
    pal.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded','false');
    var labelEl=toggleBtn.querySelector('span:last-child');
    if(labelEl)labelEl.textContent=_t('ix.mp.toggle');
    var target=typeof getTargetInp==='function'?getTargetInp():getTargetInp;
    if(target && target.dataset && target.dataset.csOrigInputmode != null){
      if(target.dataset.csOrigInputmode && typeof target.setAttribute === 'function') target.setAttribute('inputmode', target.dataset.csOrigInputmode);
      else if(typeof target.removeAttribute === 'function') target.removeAttribute('inputmode');
    }
    if(_vvSyncFn && typeof window !== 'undefined' && window.visualViewport){
      window.visualViewport.removeEventListener('resize', _vvSyncFn);
      window.visualViewport.removeEventListener('scroll', _vvSyncFn);
      _vvSyncFn = null;
    }
    if(document.body && document.body.style && typeof document.querySelector === 'function' && !document.querySelector('.ix-math-palette.open')){
      document.body.style.paddingBottom = '';
    }
  }

  toggleBtn.addEventListener('click',function(e){
    e.preventDefault();
    if(body.style.display==='none')openKeypad();
    else closeKeypad();
  });

  // Sync preview when student types manually into input
  container.addEventListener('input',function(e){
    if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')){
      updatePreview(e.target.value);
    }
  });

  pal.updatePreview=updatePreview;
  pal.open=openKeypad;
  pal.close=closeKeypad;
  pal.switchTab=switchTab;
  pal._csCloseToCheck=function(){
    closeKeypad();
    var pBox=pal.closest&&pal.closest('.ix-box');
    var goBtn=pBox&&pBox.querySelector('.ix-sb-go:not(:disabled)');
    if(goBtn&&goBtn.focus)goBtn.focus();
    else if(toggleBtn&&toggleBtn.focus)toggleBtn.focus();
  };
  pal.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&pal.classList.contains('open')){
      e.preventDefault();e.stopPropagation();
      pal._csCloseToCheck();
    }
  });

  container.appendChild(pal);
  return pal;
}
window.ClipSATMathPalette=_attachMathPalette;
window.ClipSATVirtualKeypad=_attachMathPalette;

function _buildSB(cfg,box){
  box.innerHTML='<span class="ix-badge sb">'+_t('ix.badge.sb')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var inps=[];
  var activeInp=null;
  var attempts=0;
  var go=document.createElement('button');go.type='button';go.className='ix-sb-go';go.textContent=_t('ix.sb.checkAnswers');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';revealBtn.textContent=_t('ix.sb.showAnswers');
  revealBtn.style.display='none';

  _loc(cfg,'steps').forEach(function(step,i){
    var d=document.createElement('div');d.className='ix-sb-step';
    var n=document.createElement('div');n.className='ix-sb-n';n.textContent=(i+1)+'.';
    var body=document.createElement('div');body.className='ix-sb-body';
    var labelSpan=document.createElement('span');labelSpan.innerHTML=step.l+' ';
    var inp=document.createElement('input');inp.className='ix-sb-inp';inp.type='text';
    inp.placeholder='?';
    var plainLabel=_stripHtml(step.l);
    inp.setAttribute('aria-label',plainLabel||('Step '+(i+1)));
    inp.title=_t('ix.sb.hintPrefix')+_stripHtml(step.h);
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')go.click();});
    inp.addEventListener('focus',function(){activeInp=inp;});

    var statusIcon=document.createElement('span');statusIcon.className='ix-sb-status';
    statusIcon.setAttribute('aria-hidden','true');

    var hintBox=document.createElement('div');hintBox.className='ix-sb-hint-box';
    hintBox.style.display='none';
    hintBox.innerHTML='<em>'+_t('ix.sb.hintPrefix')+step.h+'</em>';

    inps.push({stepEl:d,inp:inp,ans:step.a,hint:step.h,statusIcon:statusIcon,hintBox:hintBox});
    body.appendChild(labelSpan);body.appendChild(inp);body.appendChild(hintBox);
    d.appendChild(n);d.appendChild(body);d.appendChild(statusIcon);
    box.appendChild(d);
  });

  var res=document.createElement('div');res.className='ix-sb-res';
  res.setAttribute('role','status');res.setAttribute('aria-live','polite');

  var retrySb=_makeRetryBtn(cfg,box,_buildSB);
  revealBtn.addEventListener('click',function(){
    inps.forEach(function(item){
      item.inp.value=item.ans;
      item.stepEl.classList.remove('bad');
      item.stepEl.classList.add('ok');
      item.statusIcon.className='ix-sb-status ok';
      item.statusIcon.textContent='✓';
      item.hintBox.style.display='none';
    });
    res.className='ix-sb-res show ok';
    res.innerHTML=_t('ix.sb.allCorrect',{n:inps.length});
    revealBtn.style.display='none';
    retrySb.style.display='inline-block';
    _markDone(box);
    _mjax(box);
  });

  go.addEventListener('click',function(){
    var ok=0;
    attempts++;
    inps.forEach(function(item){
      /* Plan 10: stripping symbols accepted 2x-1 for 2x+1, -3 for 3, x<5 for x>5 (19a-ix-answer-check.js) */
      var isStepOk=window.ClipSATAnswerCheck?ClipSATAnswerCheck.equivalent(item.inp.value,item.ans):_norm(item.inp.value)===_norm(item.ans);
      item.stepEl.classList.remove('ok','bad');
      item.statusIcon.classList.remove('ok','bad');
      if(isStepOk){
        ok++;
        item.stepEl.classList.add('ok');
        item.statusIcon.classList.add('ok');
        item.statusIcon.textContent='✓';
        item.hintBox.style.display='none';
      } else {
        item.stepEl.classList.add('bad');
        item.statusIcon.classList.add('bad');
        item.statusIcon.textContent='✗';
        item.hintBox.style.display='block';
        _mjax(item.hintBox);
      }
    });

    res.className='ix-sb-res show '+(ok===inps.length?'ok':'no');
    if(ok===inps.length){
      res.innerHTML=_t('ix.sb.allCorrect',{n:inps.length});
      revealBtn.style.display='none';
      retrySb.style.display='inline-block';
      _markDone(box);
    } else {
      var hints=inps.map(function(it,i){return '<small>'+_t('ix.sb.stepN',{n:i+1})+'<em>'+it.hint+'</em></small>';}).join(' &nbsp;|&nbsp; ');
      res.innerHTML=_t('ix.sb.someCorrect',{ok:ok,total:inps.length})+hints;
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
    }
    _mjax(res);
  });

  _attachMathPalette(box,function(){return activeInp||(inps[0]&&inps[0].inp);},{
    onCheck:function(){go.click();}
  });

  var btnRow=document.createElement('div');btnRow.style.cssText='display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;';
  btnRow.appendChild(go);btnRow.appendChild(revealBtn);btnRow.appendChild(retrySb);
  box.appendChild(btnRow);box.appendChild(res);
}

function _buildSR(cfg,box){
  box.innerHTML='<span class="ix-badge sr">'+_t('ix.badge.sr')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var steps=document.createElement('div');steps.className='ix-sr-steps';
  steps.setAttribute('aria-live','polite');
  box.appendChild(steps);
  var revealed=0;
  var stepsArr=_loc(cfg,'steps')||[];

  var prompt=document.createElement('div');
  prompt.className='ix-sr-prompt';
  prompt.textContent='💡 ' + _t('ix.sr.predictPrompt');
  box.appendChild(prompt);

  var btnRow=document.createElement('div');btnRow.style.cssText='display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;';
  var btn=document.createElement('button');btn.type='button';btn.className='ix-sr-btn';btn.textContent=_t('ix.sr.showFirst');
  var allBtn=document.createElement('button');allBtn.type='button';allBtn.className='ix-sr-all-btn';allBtn.textContent=_t('ix.sr.showAll');

  function renderStep(idx){
    var d=document.createElement('div');d.className='ix-sr-step';
    var n=document.createElement('div');n.className='ix-sr-n';n.textContent=String(idx+1);
    var body=document.createElement('div');body.className='ix-sr-body';body.style.flex='1';body.innerHTML=stepsArr[idx];
    d.appendChild(n);d.appendChild(body);
    if(!window.STANDALONE_ANDROID){
      var vBtn=document.createElement('button');vBtn.type='button';vBtn.className='cs-voice-btn cs-voice-btn-sm no-print';
      vBtn.title='Listen to Step '+(idx+1);vBtn.setAttribute('aria-label','Listen to Step '+(idx+1));
      vBtn.innerHTML='<span>🔊</span>';
      vBtn.addEventListener('click',function(e){
        e.stopPropagation();
        if(window.CSVoiceTutor) window.CSVoiceTutor.toggleSpeak(vBtn, body);
      });
      d.appendChild(vBtn);
    }
    steps.appendChild(d);
    _mjax(d);
  }

  btn.addEventListener('click',function(){
    if(revealed<stepsArr.length){
      renderStep(revealed);
      revealed++;
      if(revealed<stepsArr.length){
        btn.textContent=_t('ix.sr.showNext',{n:revealed,m:stepsArr.length});
        prompt.style.display='flex';
      } else {
        btn.textContent=_t('ix.sr.restart');
        prompt.style.display='none';
        allBtn.style.display='none';
        _markDone(box);
      }
    } else {
      steps.innerHTML='';revealed=0;
      btn.textContent=_t('ix.sr.showFirst');
      prompt.style.display='flex';
      allBtn.style.display='inline-block';
    }
  });

  allBtn.addEventListener('click',function(){
    while(revealed<stepsArr.length){
      renderStep(revealed);
      revealed++;
    }
    btn.textContent=_t('ix.sr.restart');
    prompt.style.display='none';
    allBtn.style.display='none';
    _markDone(box);
  });

  btnRow.appendChild(btn);btnRow.appendChild(allBtn);
  box.appendChild(btnRow);
}

function _buildNUM(cfg,box){
  box.innerHTML='<span class="ix-badge num">'+_t('ix.badge.num')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  if(cfg.q){
    var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';
    p.innerHTML=_loc(cfg,'q');box.appendChild(p);
  }
  var wrap=document.createElement('div');wrap.className='ix-num-wrap';
  var row=document.createElement('div');row.className='ix-num-row';
  var inp=document.createElement('input');inp.type='text';inp.className='ix-num-inp';inp.placeholder='?';
  var plainTitle=String(cfg.ti||'Answer').replace(/<[^>]*>/g,'').trim();
  inp.setAttribute('aria-label',plainTitle);
  row.appendChild(inp);

  if(cfg.unit){
    var uSpan=document.createElement('span');uSpan.className='ix-num-unit';
    uSpan.innerHTML=_loc(cfg,'unit');row.appendChild(uSpan);
  }

  var go=document.createElement('button');go.type='button';go.className='ix-sb-go';go.textContent=_t('ix.num.check');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';
  revealBtn.textContent=_t('ix.num.showSol');revealBtn.style.display='none';
  var retryNum=_makeRetryBtn(cfg,box,_buildNUM);
  row.appendChild(go);row.appendChild(revealBtn);row.appendChild(retryNum);wrap.appendChild(row);
  _attachMathPalette(wrap,function(){return inp;},{
    onCheck:function(){go.click();}
  });

  var res=document.createElement('div');res.className='ix-fb';res.style.display='none';
  res.setAttribute('role','status');res.setAttribute('aria-live','polite');
  wrap.appendChild(res);

  var attempts=0;
  function parseVal(v){
    if(typeof v==='number')return v;
    var s=String(v==null?'':v).trim().toLowerCase().replace(/,/g,'');
    if(cfg.unit){
      var u=String(cfg.unit).trim().toLowerCase();
      if(s.length>u.length&&s.slice(-u.length)===u)s=s.slice(0,-u.length).trim();
    }
    if(/^[+-]?\d+\.?\d*$/.test(s))return parseFloat(s);
    if(/^[+-]?\d+\.?\d*\/[+-]?\d+\.?\d*$/.test(s)){
      var pt=s.split('/'),den=parseFloat(pt[1]);
      if(den!==0)return parseFloat(pt[0])/den;
    }
    return NaN;
  }

  function doCheck(){
    var raw=inp.value.trim();
    if(!raw)return;
    attempts++;
    var target=_loc(cfg,'a');
    var targetStr=String(target);
    var tol=(typeof cfg.tol==='number'&&cfg.tol>=0)?cfg.tol:1e-4;

    var ok=false,isClose=false;
    if(window.ClipSATAnswerCheck&&ClipSATAnswerCheck.equivalent(raw,targetStr)){
      ok=true;
    } else {
      var uN=parseVal(raw),tN=parseVal(target);
      if(!isNaN(uN)&&!isNaN(tN)){
        var diff=Math.abs(uN-tN);
        if(diff<=tol){
          ok=true;
        } else if(diff<=tol*5||(tN!==0&&diff/Math.abs(tN)<=0.05)){
          isClose=true;
        }
      }
    }

    res.style.display='block';
    if(ok){
      inp.classList.remove('bad');inp.classList.add('ok');inp.disabled=true;
      go.disabled=true;revealBtn.style.display='none';retryNum.style.display='inline-block';
      res.className='ix-fb ok';
      var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-num-sol">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
      res.innerHTML=_t('ix.num.correct')+solHtml;
      _markDone(box);
    } else {
      inp.classList.remove('ok');inp.classList.add('bad');
      res.className='ix-fb no';
      var msg=isClose?_t('ix.num.close'):_t('ix.num.incorrect');
      if(cfg.h){
        msg+='<span class="ix-num-hint">'+_t('ix.num.hintPrefix')+'<em>'+_loc(cfg,'h')+'</em></span>';
      }
      res.innerHTML=msg;
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
    }
    _mjax(res);
  }

  revealBtn.addEventListener('click',function(){
    var target=_loc(cfg,'a');
    inp.value=String(target);
    inp.classList.remove('bad');inp.classList.add('ok');inp.disabled=true;
    go.disabled=true;revealBtn.style.display='none';retryNum.style.display='inline-block';
    res.style.display='block';res.className='ix-fb ok';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-num-sol">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
    res.innerHTML='<strong>'+target+'</strong>'+solHtml;
    _markDone(box);
    _mjax(res);
  });

  go.addEventListener('click',doCheck);
  inp.addEventListener('keydown',function(e){if(e.key==='Enter')doCheck();});
  box.appendChild(wrap);
  _mjax(box);
}

function _buildORD(cfg,box){
  box.innerHTML='<span class="ix-badge ord">'+_t('ix.badge.ord')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  if(cfg.q||cfg.prompt){
    var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';
    p.innerHTML=_loc(cfg,cfg.q?'q':'prompt');box.appendChild(p);
  }
  var rawSteps=_loc(cfg,'items')||_loc(cfg,'steps')||[];
  var items=rawSteps.map(function(s,i){return {text:s,origIdx:i};});

  /* Permute initially so it is not already in sorted order */
  for(var s=items.length-1;s>0;s--){
    var r=Math.floor(Math.random()*(s+1));
    var tmp=items[s];items[s]=items[r];items[r]=tmp;
  }
  var isIdent=true;
  for(var k=0;k<items.length;k++){if(items[k].origIdx!==k){isIdent=false;break;}}
  if(isIdent&&items.length>1){var sw=items[0];items[0]=items[1];items[1]=sw;}

  var list=document.createElement('ol');list.className='ix-ord-list';
  box.appendChild(list);

  var attempts=0,isFinished=false;
  var btnRow=document.createElement('div');btnRow.style.cssText='display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-top:.6rem';
  var go=document.createElement('button');go.type='button';go.className='ix-sb-go';go.textContent=_t('ix.ord.check');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';
  revealBtn.textContent=_t('ix.ord.showCorrect');revealBtn.style.display='none';
  var retryOrd=_makeRetryBtn(cfg,box,_buildORD);
  btnRow.appendChild(go);btnRow.appendChild(revealBtn);btnRow.appendChild(retryOrd);box.appendChild(btnRow);

  var res=document.createElement('div');res.className='ix-fb';res.style.display='none';
  res.setAttribute('role','status');res.setAttribute('aria-live','polite');
  box.appendChild(res);

  var dragIdx=-1, grabbedIdx=-1, ptrSwapIdx=-1;
  function _focusOrdLi(pos){
    var lis=list.querySelectorAll('.ix-ord-item');
    if(lis[pos]&&lis[pos].focus)lis[pos].focus();
  }
  function renderList(){
    list.innerHTML='';
    items.forEach(function(item,idx){
      var li=document.createElement('li');li.className='ix-ord-item'+(grabbedIdx===idx?' is-grabbed':'');li.dataset.origIdx=item.origIdx;
      li.draggable=!isFinished;
      if(!isFinished){
        li.setAttribute('tabindex','0');
        li.setAttribute('aria-grabbed',grabbedIdx===idx?'true':'false');
      }
      li.addEventListener('keydown',function(e){
        if(isFinished)return;
        if(e.target!==li)return;
        if(e.key==='Enter'||e.key===' '){
          e.preventDefault();
          grabbedIdx=(grabbedIdx===idx)?-1:idx;
          renderList();
          _focusOrdLi(grabbedIdx>=0?grabbedIdx:idx);
          return;
        }
        if(e.key==='Escape'&&grabbedIdx>=0){
          e.preventDefault();
          grabbedIdx=-1;
          renderList();
          _focusOrdLi(idx);
          return;
        }
        var shouldMove=(grabbedIdx===idx)||(e.altKey||e.ctrlKey);
        if(shouldMove&&e.key==='ArrowUp'&&idx>0){
          e.preventDefault();
          var t=items[idx];items[idx]=items[idx-1];items[idx-1]=t;
          if(grabbedIdx===idx)grabbedIdx=idx-1;
          renderList();
          _focusOrdLi(idx-1);
        } else if(shouldMove&&e.key==='ArrowDown'&&idx<items.length-1){
          e.preventDefault();
          var t2=items[idx];items[idx]=items[idx+1];items[idx+1]=t2;
          if(grabbedIdx===idx)grabbedIdx=idx+1;
          renderList();
          _focusOrdLi(idx+1);
        }
      });
      li.addEventListener('dragstart',function(e){
        if(isFinished)return;
        dragIdx=idx;li.classList.add('dragging');
        if(e.dataTransfer){e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',String(idx));}catch(_){}}
      });
      li.addEventListener('dragover',function(e){
        if(isFinished||dragIdx<0||dragIdx===idx)return;
        e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';
      });
      li.addEventListener('drop',function(e){
        if(isFinished||dragIdx<0||dragIdx===idx)return;
        e.preventDefault();
        var moved=items.splice(dragIdx,1)[0];
        items.splice(idx,0,moved);
        dragIdx=-1;grabbedIdx=-1;renderList();
      });
      li.addEventListener('dragend',function(){dragIdx=-1;li.classList.remove('dragging');});
      var handle=document.createElement('span');handle.className='ix-ord-handle';
      handle.setAttribute('aria-hidden','true');handle.textContent='⠿';
      handle.addEventListener('pointerdown',function(pe){
        if(isFinished||pe.button>0)return;
        ptrSwapIdx=idx;
        if(handle.setPointerCapture){try{handle.setPointerCapture(pe.pointerId);}catch(_){}}
        function onMove(mv){
          if(ptrSwapIdx<0)return;
          var over=document.elementFromPoint&&document.elementFromPoint(mv.clientX,mv.clientY);
          var rowOver=over&&over.closest&&over.closest('.ix-ord-item');
          if(!rowOver||rowOver.parentNode!==list)return;
          var allRows=Array.prototype.slice.call(list.children);
          var targetIdx=allRows.indexOf(rowOver);
          if(targetIdx>=0&&targetIdx!==ptrSwapIdx){
            var m=items.splice(ptrSwapIdx,1)[0];
            items.splice(targetIdx,0,m);
            ptrSwapIdx=targetIdx;
            renderList();
          }
        }
        function onUp(){
          ptrSwapIdx=-1;
          document.removeEventListener('pointermove',onMove);
          document.removeEventListener('pointerup',onUp);
          document.removeEventListener('pointercancel',onUp);
        }
        document.addEventListener('pointermove',onMove);
        document.addEventListener('pointerup',onUp);
        document.addEventListener('pointercancel',onUp);
      });

      var body=document.createElement('div');body.className='ix-ord-body';body.innerHTML=item.text;

      var ctrls=document.createElement('div');ctrls.className='ix-ord-ctrls';

      var upBtn=document.createElement('button');upBtn.type='button';upBtn.className='ix-ord-btn up';
      upBtn.textContent='▲';upBtn.setAttribute('aria-label',_t('ix.ord.moveUp')+': Step '+(idx+1));
      if(idx===0||isFinished)upBtn.disabled=true;
      upBtn.addEventListener('click',function(){
        if(idx>0&&!isFinished){
          var t=items[idx];items[idx]=items[idx-1];items[idx-1]=t;
          renderList();
          _focusBtn(idx-1,'up');
        }
      });

      var dnBtn=document.createElement('button');dnBtn.type='button';dnBtn.className='ix-ord-btn dn';
      dnBtn.textContent='▼';dnBtn.setAttribute('aria-label',_t('ix.ord.moveDown')+': Step '+(idx+1));
      if(idx===items.length-1||isFinished)dnBtn.disabled=true;
      dnBtn.addEventListener('click',function(){
        if(idx<items.length-1&&!isFinished){
          var t=items[idx];items[idx]=items[idx+1];items[idx+1]=t;
          renderList();
          _focusBtn(idx+1,'dn');
        }
      });

      ctrls.appendChild(upBtn);ctrls.appendChild(dnBtn);
      li.appendChild(handle);li.appendChild(body);li.appendChild(ctrls);
      list.appendChild(li);
    });
    _mjax(list);
  }

  function _focusBtn(pos,dir){
    var lis=list.querySelectorAll('.ix-ord-item');
    if(lis[pos]){
      var btn=lis[pos].querySelector('.ix-ord-btn.'+(dir==='up'?'up':'dn'));
      if(btn&&!btn.disabled)btn.focus();
    }
  }

  renderList();
  _mjax(box);

  go.addEventListener('click',function(){
    if(isFinished)return;
    attempts++;
    var correct=0;
    var lis=list.querySelectorAll('.ix-ord-item');
    lis.forEach(function(li,idx){
      li.classList.remove('ok','bad');
      if(items[idx].origIdx===idx){
        correct++;li.classList.add('ok');
      } else {
        li.classList.add('bad');
      }
    });

    res.style.display='block';
    if(correct===items.length){
      isFinished=true;
      res.className='ix-fb ok';
      res.innerHTML=_t('ix.ord.allCorrect');
      go.disabled=true;revealBtn.style.display='none';retryOrd.style.display='inline-block';
      _markDone(box);
      renderList();
    } else {
      res.className='ix-fb no';
      res.innerHTML=_t('ix.ord.someCorrect',{n:correct,total:items.length});
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
    }
    _mjax(res);
  });

  revealBtn.addEventListener('click',function(){
    items.sort(function(a,b){return a.origIdx-b.origIdx;});
    isFinished=true;
    renderList();
    var lis=list.querySelectorAll('.ix-ord-item');
    lis.forEach(function(li){li.classList.add('ok');});
    res.style.display='block';res.className='ix-fb ok';
    res.innerHTML=_t('ix.ord.allCorrect');
    go.disabled=true;revealBtn.style.display='none';retryOrd.style.display='inline-block';
    _markDone(box);
    _mjax(res);
  });
}

function _buildCAT(cfg,box){
  box.innerHTML='<span class="ix-badge cat">'+_t('ix.badge.cat')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  if(cfg.q||cfg.prompt){
    var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';
    p.innerHTML=_loc(cfg,cfg.q?'q':'prompt');box.appendChild(p);
  }

  var cats=_loc(cfg,'categories')||_loc(cfg,'cats')||[];
  var rawItems=_loc(cfg,'items')||[];
  var items=rawItems.map(function(it){
    var catIdx=typeof it.cat==='number'?it.cat:cats.indexOf(it.cat);
    return {s:it.s||it.text||it,targetCat:catIdx,selectedCat:null};
  });

  var listWrap=document.createElement('div');listWrap.className='ix-cat-list';
  box.appendChild(listWrap);

  var attempts=0,isFinished=false;
  var btnRow=document.createElement('div');btnRow.style.cssText='display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-top:.6rem';
  var go=document.createElement('button');go.type='button';go.className='ix-sb-go';go.textContent=_t('ix.cat.check');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';
  revealBtn.textContent=_t('ix.cat.showCorrect');revealBtn.style.display='none';
  var retryCat=_makeRetryBtn(cfg,box,_buildCAT);
  btnRow.appendChild(go);btnRow.appendChild(revealBtn);btnRow.appendChild(retryCat);box.appendChild(btnRow);

  var res=document.createElement('div');res.className='ix-fb';res.style.display='none';
  res.setAttribute('role','status');res.setAttribute('aria-live','polite');
  box.appendChild(res);

  items.forEach(function(item,iIdx){
    var d=document.createElement('div');d.className='ix-cat-item';
    var stmt=document.createElement('div');stmt.className='ix-cat-stmt';stmt.innerHTML=_tex(item.s);
    var pills=document.createElement('div');pills.className='ix-cat-pills';
    pills.setAttribute('role','group');
    pills.setAttribute('aria-label',String(item.s).replace(/\\\(|\\\)/g,'').replace(/\$/g,'').replace(/<[^>]*>/g,'').trim()||('Item '+(iIdx+1)));

    cats.forEach(function(catName,cIdx){
      var btn=document.createElement('button');btn.type='button';btn.className='ix-cat-pill';
      btn.innerHTML=_tex(catName);btn.setAttribute('aria-pressed','false');
      var cleanCatLabel = String(catName).replace(/\\\(|\\\)/g,'').replace(/\$/g,'').replace(/<[^>]*>/g,'').trim();
      btn.setAttribute('aria-label', cleanCatLabel || ('Category ' + (cIdx + 1)));
      btn.addEventListener('click',function(){
        if(isFinished)return;
        item.selectedCat=cIdx;
        pills.querySelectorAll('.ix-cat-pill').forEach(function(b,idx){
          var isSel=(idx===cIdx);
          b.classList.toggle('sel',isSel);
          b.setAttribute('aria-pressed',isSel?'true':'false');
        });
      });
      pills.appendChild(btn);
    });

    d.appendChild(stmt);d.appendChild(pills);listWrap.appendChild(d);
  });

  _mjax(box);

  go.addEventListener('click',function(){
    if(isFinished)return;
    var allAnswered=items.every(function(it){return it.selectedCat!=null;});
    if(!allAnswered){
      res.style.display='block';res.className='ix-fb no';
      res.textContent=_isArLocale()?'يرجى تصنيف جميع العناصر قبل التحقق.':_t('ix.cat.incomplete');
      return;
    }
    attempts++;
    var correct=0;
    var itemEls=listWrap.querySelectorAll('.ix-cat-item');
    itemEls.forEach(function(el,idx){
      el.classList.remove('ok','bad');
      if(items[idx].selectedCat===items[idx].targetCat){
        correct++;el.classList.add('ok');
      } else {
        el.classList.add('bad');
      }
    });

    res.style.display='block';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-cat-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
    if(correct===items.length){
      isFinished=true;
      res.className='ix-fb ok';
      res.innerHTML=_t('ix.cat.allCorrect')+solHtml;
      go.disabled=true;revealBtn.style.display='none';retryCat.style.display='inline-block';
      listWrap.querySelectorAll('.ix-cat-pill').forEach(function(b){b.disabled=true;});
      _markDone(box);
    } else {
      res.className='ix-fb no';
      res.innerHTML=_t('ix.cat.someCorrect',{n:correct,total:items.length});
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
    }
    _mjax(res);
  });

  revealBtn.addEventListener('click',function(){
    isFinished=true;
    var itemEls=listWrap.querySelectorAll('.ix-cat-item');
    itemEls.forEach(function(el,idx){
      el.classList.remove('bad');el.classList.add('ok');
      items[idx].selectedCat=items[idx].targetCat;
      var pills=el.querySelectorAll('.ix-cat-pill');
      pills.forEach(function(btn,cIdx){
        var isTarget=(cIdx===items[idx].targetCat);
        btn.classList.toggle('sel',isTarget);
        btn.setAttribute('aria-pressed',isTarget?'true':'false');
        btn.disabled=true;
      });
    });
    res.style.display='block';res.className='ix-fb ok';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-cat-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
    res.innerHTML=_t('ix.cat.allCorrect')+solHtml;
    go.disabled=true;revealBtn.style.display='none';retryCat.style.display='inline-block';
    _markDone(box);
    _mjax(res);
  });
}

/* ── Self-contained mini expression evaluator + plotter for the fn (Function
   Explorer) activity type. Deliberately independent of the site's main
   Plot/register/evalFn (those live inside a *different* top-level IIFE and
   aren't reachable from here) — keeps this new feature isolated so it can't
   regress the 58 existing canvas explorers. ── */
var _FNM={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,arcsin:Math.asin,arccos:Math.acos,arctan:Math.atan,sec:function(v){return 1/Math.cos(v);},csc:function(v){return 1/Math.sin(v);},cot:function(v){return 1/Math.tan(v);},sqrt:Math.sqrt,cbrt:Math.cbrt||function(v){return v<0?-Math.pow(-v,1/3):Math.pow(v,1/3);},abs:Math.abs,ln:Math.log,log:Math.log10||function(v){return Math.log(v)/Math.LN10;},log10:Math.log10||function(v){return Math.log(v)/Math.LN10;},exp:Math.exp};
function _ixParseMath(exprStr,vars){
  if(typeof window!=='undefined'&&typeof window.CSMathEval==='function') return window.CSMathEval(exprStr,vars,{logBase10:true});
  var s=String(exprStr==null?'':exprStr).trim(),pos=0,L=s.length;
  function ws(){while(pos<L&&s.charCodeAt(pos)<=32)pos++;}
  function eat(c){ws();if(s.slice(pos,pos+c.length)===c){pos+=c.length;return true;}return false;}
  function pAdd(){var l=pMul();while(true){ws();if(pos<L&&s[pos]==='+'){pos++;l+=pMul();}else if(pos<L&&s[pos]==='-'){pos++;l-=pMul();}else break;}return l;}
  function pMul(){var l=pUn();while(true){ws();if(pos<L&&s[pos]==='*'&&s[pos+1]!=='*'){pos++;l*=pUn();}else if(pos<L&&s[pos]==='/'){pos++;l/=pUn();}else if(pos<L&&(s[pos]==='('||/[a-zA-Z_]/.test(s[pos]))){l*=pPow();}else break;}return l;}
  function pUn(){ws();if(pos<L&&s[pos]==='+'){pos++;return +pUn();}if(pos<L&&s[pos]==='-'){pos++;return -pUn();}return pPow();}
  function pPow(){var b=pPri();ws();if(eat('**')||eat('^'))return Math.pow(b,pUn());return b;}
  function pPri(){
    ws();if(pos>=L)throw 1;
    if(s[pos]==='('){pos++;var v=pAdd();if(!eat(')'))throw 1;return v;}
    var nm=/^(?:\d+\.?\d*|\.\d+)(?:[eE][+\-]?\d+)?/.exec(s.slice(pos));
    if(nm){pos+=nm[0].length;return parseFloat(nm[0]);}
    var id=/^[a-zA-Z_][a-zA-Z0-9_]*/.exec(s.slice(pos));
    if(id){
      var k=id[0];pos+=k.length;ws();
      if(eat('(')){var a=pAdd();if(!eat(')'))throw 1;var fn=_FNM[k.toLowerCase()];return fn?fn(a):NaN;}
      if(vars&&Object.prototype.hasOwnProperty.call(vars,k))return vars[k];
      if(k.toLowerCase()==='pi')return Math.PI;
      if(k==='e'||k==='E')return Math.E;
      return NaN;
    }
    throw 1;
  }
  try{var r=pAdd();ws();return pos===L?r:NaN;}catch(_){return NaN;}
}
function _fnEval(expr,x,params){
  try{
    var vars={x:x};
    Object.keys(params||{}).forEach(function(k){ vars[k]=Number(params[k]); });
    return _ixParseMath(expr,vars);
  }catch(err){return NaN;}
}

function _niceStep(span,maxTicks){
  var s=Math.abs(span);
  if(!isFinite(s)||s<=0)return 1;
  var rough=s/(maxTicks||6);
  var pow=Math.pow(10,Math.floor(Math.log10(rough)));
  var frac=rough/pow;
  var mult=frac<1.35?1:(frac<2.25?2:(frac<3.6?2.5:(frac<7.2?5:10)));
  return Math.round(mult*pow*1e9)/1e9;
}

function _ixSquareLatticeBounds(xrange,yrange,w,h,pad,fixedStep,squareOpt){
  var rx=Array.isArray(xrange)&&xrange.length>=2?xrange:[-5,5];
  var ry=Array.isArray(yrange)&&yrange.length>=2?yrange:[-5,5];
  var x0=+rx[0],x1=+rx[1],y0=+ry[0],y1=+ry[1];
  var baseSpanX=Math.max(1e-6,x1-x0),baseSpanY=Math.max(1e-6,y1-y0);
  var pw=w-pad.l-pad.r,ph=h-pad.t-pad.b;
  if(pw<=0||ph<=0||squareOpt===false){
    var sxF=fixedStep||_niceStep(baseSpanX,7);
    var syF=fixedStep||_niceStep(baseSpanY,5);
    return {xmin:x0,xmax:x1,ymin:y0,ymax:y1,xStep:sxF,yStep:syF,cellPx:0,isSquare:false};
  }
  function fitAxis(lo,hi,targetSpan,forceCenter){
    if(!forceCenter&&Math.abs(lo)<1e-9&&hi>0)return [0,targetSpan];
    var mid=(lo+hi)/2;
    return [mid-targetSpan/2,mid+targetSpan/2];
  }
  var ratio=baseSpanY/baseSpanX;
  if(squareOpt===true||(ratio>=0.35&&ratio<=2.85)){
    var s=Math.max(baseSpanX/pw,baseSpanY/ph);
    var xr=fitAxis(x0,x1,s*pw,squareOpt===true);
    var yr=fitAxis(y0,y1,s*ph,squareOpt===true);
    var stepIso=fixedStep||_niceStep(Math.min(xr[1]-xr[0],yr[1]-yr[0]),6);
    return {
      xmin:xr[0],xmax:xr[1],ymin:yr[0],ymax:yr[1],
      xStep:stepIso,yStep:stepIso,
      cellPx:stepIso/s,isSquare:true
    };
  }
  var tCols=Math.max(4,Math.round(pw/48));
  var tRows=Math.max(3,Math.round(ph/48));
  var xStep=fixedStep||_niceStep(baseSpanX,tCols);
  var yStep=_niceStep(baseSpanY,tRows);
  var cellPx=Math.min(pw/(baseSpanX/xStep),ph/(baseSpanY/yStep));
  var effX=(pw/cellPx)*xStep,effY=(ph/cellPx)*yStep;
  var xr2=fitAxis(x0,x1,effX,false);
  var yr2=fitAxis(y0,y1,effY,false);
  return {
    xmin:xr2[0],xmax:xr2[1],ymin:yr2[0],ymax:yr2[1],
    xStep:xStep,yStep:yStep,
    cellPx:cellPx,isSquare:true
  };
}

function _ixFmtAxisNum(n,d){
  var r=Number(n.toFixed(d==null?4:d));
  if(Math.abs(r)<1e-9)return '0';
  return r<0?('\u2212'+Math.abs(r)):String(r);
}
function _ixSyncSlider(el){
  if(!el||!el.style||typeof el.style.setProperty!=='function')return;
  var mn=parseFloat(el.min);if(!isFinite(mn))mn=0;
  var mx=parseFloat(el.max);if(!isFinite(mx))mx=100;
  var v=parseFloat(el.value);if(!isFinite(v))v=mn;
  var pct=mx>mn?Math.max(0,Math.min(100,((v-mn)/(mx-mn))*100)):0;
  el.style.setProperty('--val-pct',pct.toFixed(2)+'%');
}
function _ixIsAr(){
  return (window.i18n&&typeof window.i18n.getLocale==='function'&&window.i18n.getLocale()==='ar')||
         (typeof document!=='undefined'&&document.documentElement&&document.documentElement.lang==='ar')||
         (typeof document!=='undefined'&&document.body&&document.body.classList&&document.body.classList.contains('rtl'));
}
var _IX_SVG={
  play:'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause:'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  reset:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
};

function _drawFnPlot(canvas,cfg,params,hoverState){
  var dpr=window.devicePixelRatio||1, rect=canvas.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return;
  canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
  var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  var w=rect.width,h=rect.height,pad={l:38,r:18,t:14,b:24};
  var vb=_ixSquareLatticeBounds(cfg.xrange,cfg.yrange,w,h,pad,cfg.step,cfg.square);
  var xmin=vb.xmin,xmax=vb.xmax,ymin=vb.ymin,ymax=vb.ymax;
  var xStep=vb.xStep,yStep=vb.yStep;
  canvas._ixFnBounds={xmin:xmin,xmax:xmax,ymin:ymin,ymax:ymax,pad:pad,xStep:xStep,yStep:yStep,cellPx:vb.cellPx};
  function X(x){return pad.l+(x-xmin)/(xmax-xmin)*(w-pad.l-pad.r);}
  function Y(y){return h-pad.b-(y-ymin)/(ymax-ymin)*(h-pad.t-pad.b);}

  var isDark=document.body&&document.body.classList&&document.body.classList.contains('dark');
  ctx.clearRect(0,0,w,h);

  /* Minor 2x2 sub-lattice when square cells >= 38px */
  if(vb.cellPx>=38){
    var mxStep=xStep/2,myStep=yStep/2;
    if(ctx.save)ctx.save();
    ctx.strokeStyle=isDark?'rgba(255,255,255,0.04)':'rgba(19,39,70,0.035)';
    ctx.lineWidth=0.75;
    for(var kmx=Math.ceil(xmin/mxStep-1e-9);kmx<=Math.floor(xmax/mxStep+1e-9);kmx++){
      var mpx=X(Math.round(kmx*mxStep*1e9)/1e9);
      if(mpx<pad.l-0.5||mpx>w-pad.r+0.5)continue;
      ctx.beginPath();ctx.moveTo(mpx,pad.t);ctx.lineTo(mpx,h-pad.b);ctx.stroke();
    }
    for(var kmy=Math.ceil(ymin/myStep-1e-9);kmy<=Math.floor(ymax/myStep+1e-9);kmy++){
      var mpy=Y(Math.round(kmy*myStep*1e9)/1e9);
      if(mpy<pad.t-0.5||mpy>h-pad.b+0.5)continue;
      ctx.beginPath();ctx.moveTo(pad.l,mpy);ctx.lineTo(w-pad.r,mpy);ctx.stroke();
    }
    if(ctx.restore)ctx.restore();
  }

  /* Major square-lattice grid */
  ctx.strokeStyle=isDark?'rgba(255,255,255,0.08)':'rgba(19,39,70,0.075)';
  ctx.lineWidth=1;
  for(var kgx=Math.ceil(xmin/xStep-1e-9);kgx<=Math.floor(xmax/xStep+1e-9);kgx++){
    var gx=Math.round(kgx*xStep*1e9)/1e9,cx=X(gx);
    if(cx<pad.l-0.5||cx>w-pad.r+0.5)continue;
    ctx.beginPath();ctx.moveTo(cx,pad.t);ctx.lineTo(cx,h-pad.b);ctx.stroke();
  }
  for(var kgy=Math.ceil(ymin/yStep-1e-9);kgy<=Math.floor(ymax/yStep+1e-9);kgy++){
    var gy=Math.round(kgy*yStep*1e9)/1e9,cy=Y(gy);
    if(cy<pad.t-0.5||cy>h-pad.b+0.5)continue;
    ctx.beginPath();ctx.moveTo(pad.l,cy);ctx.lineTo(w-pad.r,cy);ctx.stroke();
  }
  if(ctx.strokeRect){
    if(ctx.save)ctx.save();
    ctx.strokeStyle=isDark?'rgba(255,255,255,0.08)':'rgba(19,39,70,0.075)';
    ctx.lineWidth=1;
    ctx.strokeRect(pad.l,pad.t,w-pad.l-pad.r,h-pad.t-pad.b);
    if(ctx.restore)ctx.restore();
  }

  /* Axes (x=0 and y=0, or clamped to edge if 0 is out of range) + crisp arrowheads */
  ctx.strokeStyle=isDark?'#94a3b8':'#64748b';
  ctx.fillStyle=isDark?'#cbd5e1':'#475569';
  ctx.lineWidth=1.5;
  var axisY=(0>=ymin-1e-9&&0<=ymax+1e-9)?Y(0):(h-pad.b);
  ctx.beginPath();ctx.moveTo(pad.l,axisY);ctx.lineTo(w-pad.r,axisY);ctx.stroke();
  if(ctx.closePath){
    ctx.beginPath();ctx.moveTo(w-pad.r,axisY);ctx.lineTo(w-pad.r-6,axisY-3);ctx.lineTo(w-pad.r-6,axisY+3);ctx.closePath();ctx.fill();
  }
  var axisX=(0>=xmin-1e-9&&0<=xmax+1e-9)?X(0):pad.l;
  ctx.beginPath();ctx.moveTo(axisX,pad.t);ctx.lineTo(axisX,h-pad.b);ctx.stroke();
  if(ctx.closePath){
    ctx.beginPath();ctx.moveTo(axisX,pad.t);ctx.lineTo(axisX-3,pad.t+6);ctx.lineTo(axisX+3,pad.t+6);ctx.closePath();ctx.fill();
  }

  /* Ticks and numeric labels with symmetric stride around 0 */
  ctx.font='12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle=isDark?'#cbd5e1':'#475569';
  var mults=[1,2,5,10,20,50,100];
  var unitPxX=Math.abs(X(xmin+xStep)-X(xmin)), minPxX=w<380?36:26, mX=1;
  for(var mix=0;mix<mults.length;mix++){mX=mults[mix];if(unitPxX*mX>=minPxX)break;}
  var lblStepX=Math.round(xStep*mX*1e9)/1e9;
  var hasOX0=0>=xmin-1e-9&&0<=xmax+1e-9, hasOY0=0>=ymin-1e-9&&0<=ymax+1e-9;

  ctx.textAlign='center';ctx.textBaseline='top';
  for(var ktx=Math.ceil(xmin/lblStepX-1e-9);ktx<=Math.floor(xmax/lblStepX+1e-9);ktx++){
    var tx=Math.round(ktx*lblStepX*1e9)/1e9;
    if(Math.abs(tx)<1e-9&&hasOX0&&hasOY0)continue;
    var tcx=X(tx);
    if(tcx<pad.l+10||tcx>w-pad.r-10)continue;
    var xlbl=_ixFmtAxisNum(tx,4);
    var ty=axisY+4;
    if(ty>h-13)ty=h-13;
    ctx.fillText(xlbl,tcx,ty);
  }

  var unitPxY=Math.abs(Y(ymin+yStep)-Y(ymin)), mY=1;
  for(var miy=0;miy<mults.length;miy++){mY=mults[miy];if(unitPxY*mY>=18)break;}
  var lblStepY=Math.round(yStep*mY*1e9)/1e9;
  ctx.textAlign='right';ctx.textBaseline='middle';
  for(var kty=Math.ceil(ymin/lblStepY-1e-9);kty<=Math.floor(ymax/lblStepY+1e-9);kty++){
    var tyVal=Math.round(kty*lblStepY*1e9)/1e9;
    if(Math.abs(tyVal)<1e-9)continue;
    var tcy=Y(tyVal);
    if(tcy<pad.t+8||tcy>h-pad.b-8)continue;
    var ylbl=_ixFmtAxisNum(tyVal,4);
    var txPos=axisX-5;
    if(txPos<22)txPos=22;
    ctx.fillText(ylbl,txPos,tcy);
  }

  /* Function curves with soft under-glow & asymptote break guard */
  var ph=h-pad.t-pad.b, jumpLim=ph*1.15;
  (cfg.fns||[]).forEach(function(fn){
    var col=fn.color||'#1E3A6E';
    if(isDark){
      if(col.toLowerCase()==='#1e3a6e'||col==='#1E3A6E')col='#60a5fa';
      else if(col.toLowerCase()==='#b8801f'||col==='#B8801F')col='#fbbf24';
    }
    var steps=Math.max(120,Math.round((w-pad.l-pad.r)*1.25));
    function strokeCurve(lw,alpha){
      if(ctx.save){ctx.save();if(alpha<1)ctx.globalAlpha=alpha;}
      ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();
      var started=false, prevCy=NaN;
      for(var i=0;i<=steps;i++){
        var xv=xmin+(i/steps)*(xmax-xmin);
        var yv=_fnEval(fn.expr,xv,params);
        if(!isFinite(yv)){started=false;prevCy=NaN;continue;}
        var cx=X(xv),cy=Y(yv);
        if(cy<pad.t-80||cy>h-pad.b+80||(started&&Math.abs(cy-prevCy)>jumpLim)){started=false;prevCy=NaN;continue;}
        if(!started){ctx.moveTo(cx,cy);started=true;}else{ctx.lineTo(cx,cy);}
        prevCy=cy;
      }
      ctx.stroke();
      if(ctx.restore)ctx.restore();
    }
    if(ctx.save&&ctx.restore) strokeCurve(6.5,0.14);
    strokeCurve(2.5,1);
  });

  /* Live hover crosshair & curve trace dots */
  if(hoverState&&hoverState.active&&isFinite(hoverState.x)){
    var hx=X(hoverState.x);
    if(hx>=pad.l&&hx<=w-pad.r){
      if(ctx.save&&ctx.setLineDash){
        ctx.save();ctx.setLineDash([4,4]);
        ctx.strokeStyle=isDark?'rgba(148,163,184,0.55)':'rgba(30,62,112,0.35)';
        ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(hx,pad.t);ctx.lineTo(hx,h-pad.b);ctx.stroke();
        ctx.restore();
      }
      (cfg.fns||[]).forEach(function(fn){
        var hy=_fnEval(fn.expr,hoverState.x,params);
        if(!isFinite(hy))return;
        var py=Y(hy);
        if(py<pad.t||py>h-pad.b)return;
        var col=fn.color||'#1E3A6E';
        if(isDark){
          if(col.toLowerCase()==='#1e3a6e'||col==='#1E3A6E')col='#60a5fa';
          else if(col.toLowerCase()==='#b8801f'||col==='#B8801F')col='#fbbf24';
        }
        if(ctx.save){ctx.save();ctx.globalAlpha=0.22;ctx.beginPath();ctx.arc(hx,py,8,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.restore();}
        ctx.beginPath();ctx.arc(hx,py,4.5,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();
        ctx.lineWidth=1.8;ctx.strokeStyle=isDark?'#0f172a':'#ffffff';ctx.stroke();
      });
    }
  }

  /* Optional legend if labeled functions exist */
  var labeledFns=(cfg.fns||[]).filter(function(f){return Boolean(f.label);});
  if(labeledFns.length>0){
    ctx.textAlign='right';ctx.textBaseline='top';
    var legX=w-pad.r-6,legY=pad.t+4;
    labeledFns.forEach(function(fn,idx){
      var col=fn.color||'#1E3A6E';
      if(isDark){
        if(col.toLowerCase()==='#1e3a6e'||col==='#1E3A6E')col='#60a5fa';
        else if(col.toLowerCase()==='#b8801f'||col==='#B8801F')col='#fbbf24';
      }
      ctx.fillStyle=col;
      ctx.font='600 12px system-ui, -apple-system, sans-serif';
      if(ctx.strokeText&&ctx.save){ctx.save();ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle=isDark?'#0f172a':'#ffffff';ctx.strokeText(fn.label,legX,legY+idx*16);ctx.restore();}
      ctx.fillText(fn.label,legX,legY+idx*16);
    });
  }
}

function _buildFN(cfg,box){
  box.innerHTML='<span class="ix-badge fn">'+_t('ix.badge.fn')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var wrap=document.createElement('div');wrap.className='ix-fn-wrap';
  var canvas=document.createElement('canvas');canvas.className='ix-fn-canvas';
  canvas.setAttribute('role','img');
  var hud=document.createElement('div');hud.className='ix-fn-hud no-print';hud.setAttribute('aria-hidden','true');
  wrap.appendChild(canvas);wrap.appendChild(hud);box.appendChild(wrap);
  var params={}, sliders=[], valEls={}, paramDefs=[], activeIdx=0;
  var hoverState={active:false,x:0};

  function updateAriaLabel(){
    var pStr=Object.keys(params).map(function(k){return k+'='+params[k];}).join(', ');
    var fStr=(cfg.fns||[]).map(function(f){return f.label||f.expr;}).join(', ');
    var lbl=(cfg.ti?String(cfg.ti).replace(/<[^>]*>/g,'').trim():'Graph')+': '+fStr+(pStr?' with '+pStr:'')+' on ['+cfg.xrange[0]+', '+cfg.xrange[1]+']';
    canvas.setAttribute('aria-label',lbl);
  }

  var animId=0, animStart=0, isStepping=false, playBtn=null;
  function stopAnim(){
    if(animId&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(animId);
    animId=0;
    sliders.forEach(function(s,idx){
      var c=s.parentNode;
      if(c&&c.classList)c.classList.remove('is-animating');
    });
    if(playBtn){
      playBtn.classList.remove('is-playing');
      playBtn.setAttribute('aria-pressed','false');
      var ar=_ixIsAr();
      playBtn.innerHTML=_IX_SVG.play+'<span>'+(ar?'تشغيل':'Play')+'</span>';
    }
  }

  if(cfg.params&&cfg.params.length){
    var toolbar=document.createElement('div');toolbar.className='ix-fn-toolbar no-print';
    var ar=_ixIsAr();
    playBtn=document.createElement('button');playBtn.type='button';playBtn.className='ix-fn-play';
    playBtn.setAttribute('aria-pressed','false');
    playBtn.setAttribute('aria-label',ar?'تحريك المتغيّر تلقائياً':'Animate active parameter');
    playBtn.innerHTML=_IX_SVG.play+'<span>'+(ar?'تشغيل':'Play')+'</span>';
    var rstBtn=document.createElement('button');rstBtn.type='button';rstBtn.className='ix-fn-reset';
    rstBtn.setAttribute('aria-label',ar?'إعادة ضبط المعاملات':'Reset parameters to default');
    rstBtn.innerHTML=_IX_SVG.reset+'<span>'+(ar?'إعادة':'Reset')+'</span>';
    toolbar.appendChild(playBtn);toolbar.appendChild(rstBtn);box.appendChild(toolbar);

    var controls=document.createElement('div');controls.className='ix-fn-controls';
    cfg.params.forEach(function(p,pIdx){
      params[p.name]=p.default;
      paramDefs.push(p);
      var row=document.createElement('div');row.className='ix-fn-ctrl';
      var lab=document.createElement('label');lab.innerHTML=_tex(p.label)+': <b class="ix-fn-val">'+p.default+'</b>';
      var slider=document.createElement('input');slider.type='range';
      slider.min=p.min;slider.max=p.max;slider.step=p.step||1;slider.value=p.default;
      _ixSyncSlider(slider);
      slider.setAttribute('aria-label',String(p.label).replace(/<[^>]*>/g,'').trim()||'Value');
      valEls[p.name]=lab.querySelector('.ix-fn-val');
      sliders.push(slider);
      slider.addEventListener('pointerdown',function(){activeIdx=pIdx;stopAnim();});
      slider.addEventListener('keydown',function(){activeIdx=pIdx;stopAnim();});
      slider.addEventListener('input',function(e){
        if(!isStepping&&e&&e.isTrusted!==false)activeIdx=pIdx;
        params[p.name]=parseFloat(slider.value);
        _ixSyncSlider(slider);
        if(valEls[p.name])valEls[p.name].textContent=slider.value;
        redraw();
        updateAriaLabel();
        _markDone(box);
      });
      row.appendChild(lab);row.appendChild(slider);controls.appendChild(row);
    });
    box.appendChild(controls);

    playBtn.addEventListener('click',function(){
      if(animId){stopAnim();return;}
      if(!sliders.length||typeof requestAnimationFrame!=='function')return;
      var sl=sliders[activeIdx]||sliders[0];
      var p=paramDefs[activeIdx]||paramDefs[0];
      var mn=parseFloat(sl.min);if(!isFinite(mn))mn=0;
      var mx=parseFloat(sl.max);if(!isFinite(mx))mx=100;
      if(mx<=mn)return;
      var step=parseFloat(sl.step)||(mx-mn)/100||0.1;
      var cur=parseFloat(sl.value);if(!isFinite(cur))cur=mn;
      var u0=Math.max(0,Math.min(1,(cur-mn)/(mx-mn)));
      var dur=6000;
      animStart=Date.now()-u0*dur;
      playBtn.classList.add('is-playing');
      playBtn.setAttribute('aria-pressed','true');
      var arNow=_ixIsAr();
      playBtn.innerHTML=_IX_SVG.pause+'<span>'+(arNow?'إيقاف':'Pause')+'</span>';
      if(sl.parentNode&&sl.parentNode.classList)sl.parentNode.classList.add('is-animating');
      function stepFn(){
        if(!animId)return;
        if((typeof document!=='undefined'&&document.hidden)||!sl.parentNode){stopAnim();return;}
        var cycle=((Date.now()-animStart)%(2*dur))/dur;
        var u=cycle<=1?cycle:2-cycle;
        var raw=mn+u*(mx-mn);
        var q=mn+Math.round((raw-mn)/step)*step;
        q=Math.max(mn,Math.min(mx,Math.round(q*1e6)/1e6));
        if(Math.abs(q-parseFloat(sl.value))>1e-9){
          isStepping=true;
          sl.value=String(q);
          _ixSyncSlider(sl);
          params[p.name]=q;
          if(valEls[p.name])valEls[p.name].textContent=String(q);
          redraw();
          updateAriaLabel();
          isStepping=false;
        }
        animId=requestAnimationFrame(stepFn);
      }
      animId=requestAnimationFrame(stepFn);
    });

    rstBtn.addEventListener('click',function(){
      stopAnim();
      paramDefs.forEach(function(p,idx){
        params[p.name]=p.default;
        var sl=sliders[idx];
        if(sl){sl.value=p.default;_ixSyncSlider(sl);}
        if(valEls[p.name])valEls[p.name].textContent=String(p.default);
      });
      redraw();
      updateAriaLabel();
    });
  }
  updateAriaLabel();

  function redraw(){_drawFnPlot(canvas,cfg,params,hoverState);}
  canvas.setAttribute('tabindex','0');
  canvas.addEventListener('keydown',function(e){
    if(document.documentElement&&document.documentElement.classList&&document.documentElement.classList.contains('device-tv')&&!canvas.classList.contains('tv-adjust-mode')&&/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key))return;
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home'&&e.key!=='End')return;
    var fb=canvas._ixFnBounds;
    var x0=fb?fb.xmin:cfg.xrange[0], x1=fb?fb.xmax:cfg.xrange[1];
    var step=Math.max(0.1, (x1-x0)/(e.shiftKey?40:20));
    var cur=hoverState.active?hoverState.x:(x0+x1)/2;
    if(e.key==='ArrowLeft')cur=Math.max(x0,cur-step);
    else if(e.key==='ArrowRight')cur=Math.min(x1,cur+step);
    else if(e.key==='Home')cur=x0;
    else cur=x1;
    e.preventDefault();
    hoverState.active=true;hoverState.x=cur;
    var y0=(cfg.fns&&cfg.fns.length)?_fnEval(cfg.fns[0].expr,cur,params):NaN;
    hud.textContent='x = '+_ixFmtAxisNum(cur,2)+(isFinite(y0)?(' · y = '+_ixFmtAxisNum(y0,2)):'');
    if(hud.classList)hud.classList.add('is-visible');
    redraw();
  });
  canvas.addEventListener('blur',function(){
    hoverState.active=false;
    if(hud.classList)hud.classList.remove('is-visible');
    redraw();
  });
  canvas.addEventListener('pointermove',function(e){
    var rect=canvas.getBoundingClientRect();
    if(!rect||rect.width<2)return;
    var padL=38,padR=18,px=e.clientX-rect.left;
    var pw=rect.width-padL-padR;
    if(pw<=0||px<padL||px>rect.width-padR){
      hoverState.active=false;
      if(hud.classList)hud.classList.remove('is-visible');
      redraw();return;
    }
    var fb=canvas._ixFnBounds;
    var x0=fb?fb.xmin:cfg.xrange[0],x1=fb?fb.xmax:cfg.xrange[1];
    var wx=x0+((px-padL)/pw)*(x1-x0);
    hoverState.active=true;hoverState.x=wx;
    var y0=(cfg.fns&&cfg.fns.length)?_fnEval(cfg.fns[0].expr,wx,params):NaN;
    hud.textContent='x = '+_ixFmtAxisNum(wx,2)+(isFinite(y0)?(' · y = '+_ixFmtAxisNum(y0,2)):'');
    if(hud.classList)hud.classList.add('is-visible');
    redraw();
  });
  canvas.addEventListener('pointerleave',function(){
    hoverState.active=false;
    if(hud.classList)hud.classList.remove('is-visible');
    redraw();
  });

  box._ixRedraw=redraw;
  redraw();
  setTimeout(redraw,60);
  if(window.ResizeObserver){
    var fnRo=new ResizeObserver(function(){redraw();});
    fnRo.observe(wrap);
  }
  if(window.IntersectionObserver){
    var obs=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting)redraw();
        else if(animId)stopAnim();
      });
    },{threshold:0.01});
    obs.observe(canvas);
  } else {
    setTimeout(redraw,50);
  }
  if(typeof window.addEventListener==='function'){
    var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(redraw,120);});
  }

  if(window.MutationObserver&&document.body&&document.body.nodeType===1){
    var _plLastDark=document.body.classList.contains('dark');
    var themeObs=new MutationObserver(function(mutations){
      for(var i=0;i<mutations.length;i++){
        if(mutations[i].attributeName==='class'){
          var nowDark=document.body.classList.contains('dark');
          if(nowDark!==_plLastDark){ _plLastDark=nowDark; redraw(); }
          break;
        }
      }
    });
    themeObs.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
}

function _buildGP(cfg,box){
  box.innerHTML='<span class="ix-badge gp">'+_t('ix.badge.gp')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';p.innerHTML=_loc(cfg,'q');box.appendChild(p);

  var xrange=cfg.xrange||[-5,5];
  var yrange=cfg.yrange||[-5,5];
  var rawTargets=_loc(cfg,'targets')||[];
  var targets=rawTargets.map(function(t,i){
    var pt=Array.isArray(t.target)?t.target:[0,0];
    return {
      idx:i,
      label:t.label||('Point '+(i+1)),
      target:[pt[0],pt[1]],
      tol:(typeof t.tol==='number'&&t.tol>0)?t.tol:0.45,
      type:t.type||'point'
    };
  });

  // Target status chips
  var targetsWrap=document.createElement('div');targetsWrap.className='ix-gp-targets';
  var targetPills=[];
  targets.forEach(function(tgt){
    var pill=document.createElement('span');pill.className='ix-gp-target-pill';
    pill.innerHTML='• '+_tex(tgt.label);
    pill.setAttribute('data-tgt-idx',String(tgt.idx));
    targetsWrap.appendChild(pill);
    targetPills.push(pill);
  });
  box.appendChild(targetsWrap);

  // Canvas wrap + canvas
  var wrap=document.createElement('div');wrap.className='ix-gp-wrap';
  var canvas=document.createElement('canvas');canvas.className='ix-gp-canvas';
  canvas.style.touchAction='none';
  canvas.setAttribute('role','img');canvas.setAttribute('tabindex','0');
  var gpAria=String(cfg.ti||'Interactive Coordinate Grid').replace(/<[^>]*>/g,'').trim();
  canvas.setAttribute('aria-label',gpAria||'Interactive Coordinate Grid');
  var hud=document.createElement('div');hud.className='ix-gp-hud';hud.textContent='(0, 0)';
  wrap.appendChild(canvas);wrap.appendChild(hud);box.appendChild(wrap);

  var isTvGp=typeof document!=='undefined'&&document.documentElement&&document.documentElement.classList&&document.documentElement.classList.contains('device-tv');
  var hint=document.createElement('div');hint.className='ix-gp-hint';
  hint.textContent=isTvGp?(_ixIsAr()?'اضغط OK على الشبكة لتحريك المؤشر بالأسهم وتحديد النقاط (أو انقر بالفأرة).':'Press OK on the grid to move the crosshair with D-Pad & plot points (or click with mouse).'):_t('ix.gp.hint');
  box.appendChild(hint);

  // Controls row
  var ctrls=document.createElement('div');ctrls.className='ix-sb-ctrls';ctrls.style.marginTop='.8rem';
  var checkBtn=document.createElement('button');checkBtn.type='button';checkBtn.className='ix-sb-go';checkBtn.textContent=_t('ix.gp.check');
  var clearBtn=document.createElement('button');clearBtn.type='button';clearBtn.className='ix-gp-btn-clear';clearBtn.textContent=_t('ix.gp.clear');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';revealBtn.style.display='none';revealBtn.textContent=_t('ix.gp.showSol');
  var retryGp=_makeRetryBtn(cfg,box,_buildGP);
  ctrls.appendChild(checkBtn);ctrls.appendChild(clearBtn);ctrls.appendChild(revealBtn);ctrls.appendChild(retryGp);box.appendChild(ctrls);

  var res=document.createElement('div');res.className='ix-fb';res.style.display='none';box.appendChild(res);

  var placedPoints=[];
  var attempts=0;
  var isFinished=false;
  var showTargetSolution=false;
  var hoverState={active:false,x:0,y:0,snapped:false,removingIdx:-1};
  var kbCursor=[0,0];
  var kbActive=false;
  var reduceMotion=(typeof window!=='undefined'&&window.matchMedia)?window.matchMedia('(prefers-reduced-motion: reduce)').matches:false;

  function _viewBounds(w,h,pad){
    return _ixSquareLatticeBounds(xrange,yrange,w,h,pad,cfg.step,cfg.square);
  }

  function redraw(){
    var dpr=window.devicePixelRatio||1;
    var rect=(canvas.getBoundingClientRect&&canvas.getBoundingClientRect())||{width:480,height:320};
    if(rect.width<2||rect.height<2)return;
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    if(!canvas.getContext)return;
    var ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var w=rect.width,h=rect.height,pad={l:38,r:20,t:20,b:26};
    var vb=_viewBounds(w,h,pad);
    var xmin=vb.xmin,xmax=vb.xmax,ymin=vb.ymin,ymax=vb.ymax;
    var xStep=vb.xStep,yStep=vb.yStep;
    canvas._ixGpBounds={xmin:xmin,xmax:xmax,ymin:ymin,ymax:ymax,pad:pad,xStep:xStep,yStep:yStep,cellPx:vb.cellPx};
    function X(x){return pad.l+(x-xmin)/(xmax-xmin)*(w-pad.l-pad.r);}
    function Y(y){return h-pad.b-(y-ymin)/(ymax-ymin)*(h-pad.t-pad.b);}

    var isDark=document.body&&document.body.classList&&document.body.classList.contains('dark');
    ctx.clearRect(0,0,w,h);

    if(vb.cellPx>=36){
      var mxStep=xStep/2,myStep=yStep/2;
      if(ctx.save)ctx.save();
      ctx.strokeStyle=isDark?'rgba(255,255,255,0.04)':'rgba(19,39,70,0.035)';
      ctx.lineWidth=0.75;
      for(var kmx=Math.ceil(xmin/mxStep-1e-9);kmx<=Math.floor(xmax/mxStep+1e-9);kmx++){
        var mpx=X(Math.round(kmx*mxStep*1e9)/1e9);
        if(mpx<pad.l-0.5||mpx>w-pad.r+0.5)continue;
        ctx.beginPath();ctx.moveTo(mpx,pad.t);ctx.lineTo(mpx,h-pad.b);ctx.stroke();
      }
      for(var kmy=Math.ceil(ymin/myStep-1e-9);kmy<=Math.floor(ymax/myStep+1e-9);kmy++){
        var mpy=Y(Math.round(kmy*myStep*1e9)/1e9);
        if(mpy<pad.t-0.5||mpy>h-pad.b+0.5)continue;
        ctx.beginPath();ctx.moveTo(pad.l,mpy);ctx.lineTo(w-pad.r,mpy);ctx.stroke();
      }
      if(ctx.restore)ctx.restore();
    }

    // Major Square-Lattice Grid lines
    ctx.strokeStyle=isDark?'rgba(255,255,255,0.09)':'rgba(19,39,70,0.075)';
    ctx.lineWidth=1;
    for(var kgx=Math.ceil(xmin/xStep-1e-9);kgx<=Math.floor(xmax/xStep+1e-9);kgx++){
      var cx=X(Math.round(kgx*xStep*1e9)/1e9);if(cx<pad.l-0.5||cx>w-pad.r+0.5)continue;
      ctx.beginPath();ctx.moveTo(cx,pad.t);ctx.lineTo(cx,h-pad.b);ctx.stroke();
    }
    for(var kgy=Math.ceil(ymin/yStep-1e-9);kgy<=Math.floor(ymax/yStep+1e-9);kgy++){
      var cy=Y(Math.round(kgy*yStep*1e9)/1e9);if(cy<pad.t-0.5||cy>h-pad.b+0.5)continue;
      ctx.beginPath();ctx.moveTo(pad.l,cy);ctx.lineTo(w-pad.r,cy);ctx.stroke();
    }
    if(ctx.strokeRect){
      if(ctx.save)ctx.save();
      ctx.strokeStyle=isDark?'rgba(255,255,255,0.09)':'rgba(19,39,70,0.075)';
      ctx.lineWidth=1;
      ctx.strokeRect(pad.l,pad.t,w-pad.l-pad.r,h-pad.t-pad.b);
      if(ctx.restore)ctx.restore();
    }

    // Axes + arrowheads
    ctx.strokeStyle=isDark?'#94a3b8':'#64748b';
    ctx.fillStyle=isDark?'#cbd5e1':'#475569';
    ctx.lineWidth=1.5;
    var axisY=(0>=ymin-1e-9&&0<=ymax+1e-9)?Y(0):(h-pad.b);
    ctx.beginPath();ctx.moveTo(pad.l,axisY);ctx.lineTo(w-pad.r,axisY);ctx.stroke();
    if(ctx.closePath){
      ctx.beginPath();ctx.moveTo(w-pad.r,axisY);ctx.lineTo(w-pad.r-6,axisY-3);ctx.lineTo(w-pad.r-6,axisY+3);ctx.closePath();ctx.fill();
    }
    var axisX=(0>=xmin-1e-9&&0<=xmax+1e-9)?X(0):pad.l;
    ctx.beginPath();ctx.moveTo(axisX,pad.t);ctx.lineTo(axisX,h-pad.b);ctx.stroke();
    if(ctx.closePath){
      ctx.beginPath();ctx.moveTo(axisX,pad.t);ctx.lineTo(axisX-3,pad.t+6);ctx.lineTo(axisX+3,pad.t+6);ctx.closePath();ctx.fill();
    }

    // Axis numbers with symmetric stride around 0 + typographic minus
    ctx.font='12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle=isDark?'#cbd5e1':'#475569';
    var multsGp=[1,2,5,10,20,50,100];
    var unitPxGpX=Math.abs(X(xmin+xStep)-X(xmin)), minPxX=w<380?34:24, mGpX=1;
    for(var mix=0;mix<multsGp.length;mix++){mGpX=multsGp[mix];if(unitPxGpX*mGpX>=minPxX)break;}
    var lblStepGpX=Math.round(xStep*mGpX*1e9)/1e9;
    var hasOXGp=0>=xmin-1e-9&&0<=xmax+1e-9, hasOYGp=0>=ymin-1e-9&&0<=ymax+1e-9;

    ctx.textAlign='center';ctx.textBaseline='top';
    for(var ktx=Math.ceil(xmin/lblStepGpX-1e-9);ktx<=Math.floor(xmax/lblStepGpX+1e-9);ktx++){
      var tx=Math.round(ktx*lblStepGpX*1e9)/1e9;
      if(Math.abs(tx)<1e-9&&hasOXGp&&hasOYGp)continue;
      var tcx=X(tx);if(tcx<pad.l+8||tcx>w-pad.r-8)continue;
      ctx.fillText(_ixFmtAxisNum(tx,2),tcx,Math.min(axisY+4,h-13));
    }
    var unitPxGpY=Math.abs(Y(ymin+yStep)-Y(ymin)), mGpY=1;
    for(var miy=0;miy<multsGp.length;miy++){mGpY=multsGp[miy];if(unitPxGpY*mGpY>=18)break;}
    var lblStepGpY=Math.round(yStep*mGpY*1e9)/1e9;
    ctx.textAlign='right';ctx.textBaseline='middle';
    for(var kty=Math.ceil(ymin/lblStepGpY-1e-9);kty<=Math.floor(ymax/lblStepGpY+1e-9);kty++){
      var tyVal=Math.round(kty*lblStepGpY*1e9)/1e9;
      if(Math.abs(tyVal)<1e-9)continue;
      var tcy=Y(tyVal);if(tcy<pad.t+8||tcy>h-pad.b-8)continue;
      ctx.fillText(_ixFmtAxisNum(tyVal,2),Math.max(axisX-5,22),tcy);
    }

    // Target function curve (if completed or revealed)
    if((isFinished||showTargetSolution)&&cfg.curve){
      var ph=h-pad.t-pad.b, jumpLim=ph*1.15;
      ctx.strokeStyle=isDark?'#34d399':'#10b981';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      var started=false,steps=Math.max(120,Math.round((w-pad.l-pad.r)*1.25)), prevCy=NaN;
      for(var i=0;i<=steps;i++){
        var xv=xmin+(i/steps)*(xmax-xmin);
        var yv=_fnEval(cfg.curve,xv);
        if(!isFinite(yv)){started=false;prevCy=NaN;continue;}
        var scx=X(xv),scy=Y(yv);
        if(scy<pad.t-60||scy>h-pad.b+60||(started&&Math.abs(scy-prevCy)>jumpLim)){started=false;prevCy=NaN;continue;}
        if(!started){ctx.moveTo(scx,scy);started=true;}else{ctx.lineTo(scx,scy);}
        prevCy=scy;
      }
      ctx.stroke();
    }

    // Ghost magnetic snap preview under pointer
    if(!isFinished&&hoverState.active){
      if(hoverState.removingIdx>=0&&placedPoints[hoverState.removingIdx]){
        var rp=placedPoints[hoverState.removingIdx], rpx=X(rp.x), rpy=Y(rp.y);
        if(ctx.save&&ctx.setLineDash){ctx.save();ctx.setLineDash([3,3]);}
        ctx.beginPath();ctx.arc(rpx,rpy,11,0,Math.PI*2);
        ctx.strokeStyle=isDark?'#fb7185':'#e11d48';ctx.lineWidth=1.8;ctx.stroke();
        if(ctx.restore&&ctx.setLineDash)ctx.restore();
      } else {
        var gpx=X(hoverState.x), gpy=Y(hoverState.y);
        if(gpx>=pad.l&&gpx<=w-pad.r&&gpy>=pad.t&&gpy<=h-pad.b){
          if(ctx.save&&ctx.setLineDash){
            ctx.save();ctx.setLineDash([4,4]);
            ctx.strokeStyle=isDark?'rgba(96,165,250,0.4)':'rgba(30,62,112,0.28)';
            ctx.lineWidth=1;
            ctx.beginPath();ctx.moveTo(gpx,pad.t);ctx.lineTo(gpx,h-pad.b);ctx.stroke();
            ctx.beginPath();ctx.moveTo(pad.l,gpy);ctx.lineTo(w-pad.r,gpy);ctx.stroke();
            ctx.restore();
          }
          ctx.beginPath();ctx.arc(gpx,gpy,hoverState.snapped?7:5,0,Math.PI*2);
          ctx.strokeStyle=isDark?'#60a5fa':'#2563eb';ctx.lineWidth=1.6;ctx.stroke();
        }
      }
    }

    // Visible keyboard cursor reticle when navigating with Arrow keys
    if(!isFinished&&kbActive){
      var kpx=X(kbCursor[0]), kpy=Y(kbCursor[1]);
      if(ctx.save){ctx.save();}
      ctx.strokeStyle=isDark?'#fbbf24':'#b8781b';ctx.lineWidth=1.8;
      ctx.beginPath();ctx.arc(kpx,kpy,8,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(kpx-11,kpy);ctx.lineTo(kpx+11,kpy);ctx.moveTo(kpx,kpy-11);ctx.lineTo(kpx,kpy+11);ctx.stroke();
      if(ctx.restore){ctx.restore();}
    }

    // Points to draw
    var ptsToDraw=placedPoints;
    if(showTargetSolution){
      ptsToDraw=targets.map(function(tgt){return {x:tgt.target[0],y:tgt.target[1],label:tgt.label,targetOk:true};});
    }

    var nowMs=Date.now();
    ptsToDraw.forEach(function(pt){
      var px=X(pt.x),py=Y(pt.y);
      var col=pt.targetOk?(isDark?'#34d399':'#16a34a'):(isDark?'#60a5fa':'#2563eb');
      if(pt.bad)col=(isDark?'#f87171':'#dc2626');

      if(pt._born&&!reduceMotion){
        var age=nowMs-pt._born;
        if(age>=0&&age<240&&ctx.save){
          var prog=age/240;
          ctx.save();ctx.globalAlpha=(1-prog)*0.45;
          ctx.beginPath();ctx.arc(px,py,5+prog*14,0,Math.PI*2);
          ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();
          ctx.restore();
        }
      }

      // Halo
      ctx.beginPath();ctx.arc(px,py,8.5,0,Math.PI*2);
      ctx.fillStyle=pt.targetOk?'rgba(52,211,153,0.24)':'rgba(59,130,246,0.2)';
      ctx.fill();

      // Point circle
      ctx.beginPath();ctx.arc(px,py,4.6,0,Math.PI*2);
      ctx.fillStyle=col;ctx.fill();
      ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();

      // Coordinate text (clamped inside canvas so edge points never clip)
      ctx.font='600 12px system-ui, -apple-system, sans-serif';
      ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='bottom';
      var lbl=(pt.label?(pt.label+' '):'')+'('+_ixFmtAxisNum(pt.x,2)+', '+_ixFmtAxisNum(pt.y,2)+')';
      var lblX=Math.max(pad.l+24,Math.min(w-pad.r-24,px));
      var lblY=(py-22<pad.t)?(py+18):(py-9);
      if(ctx.strokeText&&ctx.save){ctx.save();ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle=isDark?'#0f172a':'#ffffff';ctx.strokeText(lbl,lblX,lblY);ctx.restore();}
      ctx.fillText(lbl,lblX,lblY);
    });
  }

  // Pointer snapping helper
  function snapCoord(val,step){
    return Math.round(val/step)*step;
  }

  function _probePoint(mx,my,w,h,isTouch){
    var pad={l:38,r:20,t:20,b:26};
    var vb=_viewBounds(w,h,pad);
    var xmin=vb.xmin,xmax=vb.xmax,ymin=vb.ymin,ymax=vb.ymax;
    var rawX=xmin+((mx-pad.l)/(w-pad.l-pad.r))*(xmax-xmin);
    var rawY=ymin+((h-pad.b-my)/(h-pad.t-pad.b))*(ymax-ymin);
    var hitRad=isTouch?22:14;
    var snapRad=isTouch?24:16;

    var removeIdx=-1;
    for(var i=0;i<placedPoints.length;i++){
      var pt=placedPoints[i];
      var px=pad.l+(pt.x-xmin)/(xmax-xmin)*(w-pad.l-pad.r);
      var py=h-pad.b-(pt.y-ymin)/(ymax-ymin)*(h-pad.t-pad.b);
      var rdx=mx-px,rdy=my-py;
      if(Math.sqrt(rdx*rdx+rdy*rdy)<=hitRad){removeIdx=i;break;}
    }

    var snapX=snapCoord(rawX,0.5);
    var snapY=snapCoord(rawY,0.5);
    var sdx=mx-(pad.l+(snapX-xmin)/(xmax-xmin)*(w-pad.l-pad.r));
    var sdy=my-(h-pad.b-(snapY-ymin)/(ymax-ymin)*(h-pad.t-pad.b));
    var distPixel=Math.sqrt(sdx*sdx+sdy*sdy);
    var snapped=distPixel<snapRad;
    return {
      removeIdx:removeIdx,
      snapped:snapped,
      x:snapped?snapX:Number(rawX.toFixed(1)),
      y:snapped?snapY:Number(rawY.toFixed(1))
    };
  }

  function _pulseRedraw(){
    if(reduceMotion||typeof requestAnimationFrame!=='function'){redraw();return;}
    var start=Date.now();
    (function tick(){
      redraw();
      if(Date.now()-start<240)requestAnimationFrame(tick);
    })();
  }

  canvas.style.touchAction='manipulation';
  var _lastPtrTouch=false;
  canvas.addEventListener('pointerdown',function(e){_lastPtrTouch=(e.pointerType==='touch');});

  canvas.addEventListener('click',function(e){
    if(isFinished)return;
    var rect=canvas.getBoundingClientRect();
    if(rect.width<2||rect.height<2)return;
    var mx=e.clientX-rect.left,my=e.clientY-rect.top;
    var w=rect.width,h=rect.height,pad={l:38,r:20,t:20,b:26};
    if(mx<pad.l-12||mx>w-pad.r+12||my<pad.t-12||my>h-pad.b+12)return;

    var resProbe=_probePoint(mx,my,w,h,_lastPtrTouch);
    if(resProbe.removeIdx>=0){
      placedPoints.splice(resProbe.removeIdx,1);
      hoverState.removingIdx=-1;
      redraw();
      return;
    }
    if(placedPoints.length>=targets.length+2)return;

    placedPoints.push({x:resProbe.x,y:resProbe.y,_born:Date.now()});
    _pulseRedraw();
  });

  // Keyboard accessible point cursor (Arrow keys move cursor, Enter/Space toggles point)
  canvas.addEventListener('keydown',function(e){
    if(isFinished)return;
    if(document.documentElement&&document.documentElement.classList&&document.documentElement.classList.contains('device-tv')&&!canvas.classList.contains('tv-adjust-mode')&&/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key))return;
    var step=e.shiftKey?0.5:1;
    if(e.key==='ArrowRight'){kbCursor[0]=Math.min(xrange[1],kbCursor[0]+step);e.preventDefault();kbActive=true;hud.textContent='('+_ixFmtAxisNum(kbCursor[0],1)+', '+_ixFmtAxisNum(kbCursor[1],1)+')';redraw();}
    else if(e.key==='ArrowLeft'){kbCursor[0]=Math.max(xrange[0],kbCursor[0]-step);e.preventDefault();kbActive=true;hud.textContent='('+_ixFmtAxisNum(kbCursor[0],1)+', '+_ixFmtAxisNum(kbCursor[1],1)+')';redraw();}
    else if(e.key==='ArrowUp'){kbCursor[1]=Math.min(yrange[1],kbCursor[1]+step);e.preventDefault();kbActive=true;hud.textContent='('+_ixFmtAxisNum(kbCursor[0],1)+', '+_ixFmtAxisNum(kbCursor[1],1)+')';redraw();}
    else if(e.key==='ArrowDown'){kbCursor[1]=Math.max(yrange[0],kbCursor[1]-step);e.preventDefault();kbActive=true;hud.textContent='('+_ixFmtAxisNum(kbCursor[0],1)+', '+_ixFmtAxisNum(kbCursor[1],1)+')';redraw();}
    else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();kbActive=true;
      var exIdx=-1;
      for(var ki=0;ki<placedPoints.length;ki++){
        if(Math.abs(placedPoints[ki].x-kbCursor[0])<0.05&&Math.abs(placedPoints[ki].y-kbCursor[1])<0.05){exIdx=ki;break;}
      }
      if(exIdx>=0){placedPoints.splice(exIdx,1);redraw();}
      else if(placedPoints.length<targets.length+2){placedPoints.push({x:kbCursor[0],y:kbCursor[1],_born:Date.now()});_pulseRedraw();}
    }
  });
  canvas.addEventListener('blur',function(){if(kbActive){kbActive=false;redraw();}});

  function _updateGpHud(e){
    var rect=canvas.getBoundingClientRect();
    var mx=e.clientX-rect.left,my=e.clientY-rect.top;
    var w=rect.width,h=rect.height,pad={l:38,r:20,t:20,b:26};
    if(w<2||h<2)return;
    kbActive=false;
    if(mx<pad.l-12||mx>w-pad.r+12||my<pad.t-12||my>h-pad.b+12){
      hoverState.active=false;redraw();return;
    }
    var pr=_probePoint(mx,my,w,h,e.pointerType==='touch');
    hoverState.active=true;hoverState.x=pr.x;hoverState.y=pr.y;hoverState.snapped=pr.snapped;hoverState.removingIdx=pr.removeIdx;
    if(pr.removeIdx>=0&&placedPoints[pr.removeIdx]){
      var rp=placedPoints[pr.removeIdx];
      hud.textContent=(_ixIsAr()?'× إزالة ':'× Remove ')+'('+_ixFmtAxisNum(rp.x,1)+', '+_ixFmtAxisNum(rp.y,1)+')';
    } else {
      hud.textContent='('+_ixFmtAxisNum(pr.x,1)+', '+_ixFmtAxisNum(pr.y,1)+')';
    }
    redraw();
  }
  canvas.addEventListener('mousemove',_updateGpHud);
  canvas.addEventListener('pointermove',_updateGpHud);
  canvas.addEventListener('mouseleave',function(){hoverState.active=false;redraw();});
  canvas.addEventListener('pointerleave',function(){hoverState.active=false;redraw();});

  clearBtn.addEventListener('click',function(){
    if(isFinished)return;
    placedPoints=[];
    targetPills.forEach(function(p){p.classList.remove('ok','bad');});
    res.style.display='none';
    redraw();
  });

  checkBtn.addEventListener('click',function(){
    if(isFinished)return;
    attempts++;
    var matchedTargets=0;
    var usedPoints={};

    targets.forEach(function(tgt,tIdx){
      var foundPoint=null;
      for(var i=0;i<placedPoints.length;i++){
        if(usedPoints[i])continue;
        var p=placedPoints[i];
        var pdx=p.x-tgt.target[0],pdy=p.y-tgt.target[1];
        var dist=Math.sqrt(pdx*pdx+pdy*pdy);
        if(dist<=tgt.tol){
          foundPoint=p;usedPoints[i]=true;break;
        }
      }
      var pill=targetPills[tIdx];
      if(foundPoint){
        matchedTargets++;
        foundPoint.targetOk=true;
        if(pill){pill.classList.remove('bad');pill.classList.add('ok');}
      } else {
        if(pill){pill.classList.remove('ok');pill.classList.add('bad');}
      }
    });

    res.style.display='block';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-gp-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';

    if(matchedTargets===targets.length){
      isFinished=true;
      res.className='ix-fb ok';
      res.innerHTML=_t('ix.gp.allCorrect')+solHtml;
      checkBtn.disabled=true;clearBtn.disabled=true;revealBtn.style.display='none';retryGp.style.display='inline-block';
      _markDone(box);
      redraw();
    } else {
      res.className='ix-fb no';
      res.innerHTML=_t('ix.gp.someCorrect',{n:matchedTargets,total:targets.length});
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
      redraw();
    }
    _mjax(res);
  });

  revealBtn.addEventListener('click',function(){
    isFinished=true;showTargetSolution=true;
    targetPills.forEach(function(p){p.classList.remove('bad');p.classList.add('ok');});
    res.style.display='block';res.className='ix-fb ok';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-gp-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
    res.innerHTML=_t('ix.gp.allCorrect')+solHtml;
    checkBtn.disabled=true;clearBtn.disabled=true;revealBtn.style.display='none';retryGp.style.display='inline-block';
    _markDone(box);
    redraw();
    _mjax(res);
  });

  box._ixRedraw=redraw;
  redraw();
  setTimeout(redraw,60);
  if(window.ResizeObserver){
    var gpRo=new ResizeObserver(function(){redraw();});
    gpRo.observe(wrap);
  }
  if(window.IntersectionObserver){
    var gpIo=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting)redraw();});
    },{threshold:0.01});
    gpIo.observe(canvas);
  }
  if(typeof window.addEventListener==='function'){
    var gpRt;
    window.addEventListener('resize',function(){clearTimeout(gpRt);gpRt=setTimeout(redraw,120);});
  }
  if(window.MutationObserver&&document.body&&document.body.nodeType===1){
    var _gpLastDark=document.body.classList.contains('dark');
    var gpThemeObs=new MutationObserver(function(mutations){
      for(var mi=0;mi<mutations.length;mi++){
        if(mutations[mi].attributeName==='class'){
          var nowDark=document.body.classList.contains('dark');
          if(nowDark!==_gpLastDark){ _gpLastDark=nowDark; redraw(); }
          break;
        }
      }
    });
    gpThemeObs.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
}

function _buildSE(cfg,box){
  box.innerHTML='<span class="ix-badge se">'+_t('ix.badge.se')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';p.innerHTML=_loc(cfg,'q');box.appendChild(p);

  var rawSteps=_loc(cfg,'steps')||[];
  var steps=rawSteps.map(function(st,i){
    var stmt=typeof st==='string'?st:(st.s||'');
    return {idx:i+1,s:stmt};
  });
  var targetError=(typeof cfg.errorStep==='number')?cfg.errorStep:0;

  var stepsList=document.createElement('div');stepsList.className='ix-se-steps';
  var stepBtns=[];

  steps.forEach(function(st){
    var btn=document.createElement('button');btn.type='button';btn.className='ix-se-step';
    btn.setAttribute('data-step-idx',String(st.idx));
    btn.innerHTML='<span class="ix-se-step-badge">'+_t('ix.se.stepN',{n:st.idx})+'</span>'
      +'<span class="ix-se-step-body">'+_tex(st.s)+'</span>'
      +'<span class="ix-se-status" aria-hidden="true"></span>';
    stepsList.appendChild(btn);
    stepBtns.push(btn);
  });

  if(cfg.allowNoFlaw!==false){
    var noErrBtn=document.createElement('button');noErrBtn.type='button';noErrBtn.className='ix-se-step ix-se-no-err';
    noErrBtn.setAttribute('data-step-idx','0');
    noErrBtn.innerHTML='<span class="ix-se-step-badge">✓</span>'
      +'<span class="ix-se-step-body">'+_t('ix.se.noError')+'</span>'
      +'<span class="ix-se-status" aria-hidden="true"></span>';
    stepsList.appendChild(noErrBtn);
    stepBtns.push(noErrBtn);
  }
  box.appendChild(stepsList);

  // Reasons section if provided
  var rawReasons=_loc(cfg,'reasons');
  var reasonsWrap=null;
  var reasonBtns=[];
  var selectedReason=null;

  if(Array.isArray(rawReasons)&&rawReasons.length>0){
    reasonsWrap=document.createElement('div');reasonsWrap.className='ix-se-reasons-wrap';
    reasonsWrap.style.display='none';
    var whyPrompt=document.createElement('div');whyPrompt.className='ix-se-why-prompt';
    whyPrompt.textContent=_t('ix.se.whyPrompt');reasonsWrap.appendChild(whyPrompt);
    var reasonsList=document.createElement('div');reasonsList.className='ix-se-reasons-list';
    rawReasons.forEach(function(rStr,rIdx){
      var rBtn=document.createElement('button');rBtn.type='button';rBtn.className='ix-se-reason-btn';
      rBtn.setAttribute('data-reason-idx',String(rIdx));
      rBtn.innerHTML=_tex(rStr);
      rBtn.addEventListener('click',function(){
        if(isFinished)return;
        selectedReason=rIdx;
        reasonBtns.forEach(function(b){b.classList.remove('sel');b.setAttribute('aria-pressed','false');});
        rBtn.classList.add('sel');rBtn.setAttribute('aria-pressed','true');
      });
      reasonsList.appendChild(rBtn);
      reasonBtns.push(rBtn);
    });
    reasonsWrap.appendChild(reasonsList);
    box.appendChild(reasonsWrap);
  }

  // Controls row
  var ctrls=document.createElement('div');ctrls.className='ix-sb-ctrls';ctrls.style.marginTop='.8rem';
  var checkBtn=document.createElement('button');checkBtn.type='button';checkBtn.className='ix-sb-go';checkBtn.textContent=_t('ix.se.check');
  var revealBtn=document.createElement('button');revealBtn.type='button';revealBtn.className='ix-sb-show-ans';revealBtn.style.display='none';revealBtn.textContent=_t('ix.se.showSol');
  var retrySe=_makeRetryBtn(cfg,box,_buildSE);
  ctrls.appendChild(checkBtn);ctrls.appendChild(revealBtn);ctrls.appendChild(retrySe);box.appendChild(ctrls);

  var res=document.createElement('div');res.className='ix-fb';res.style.display='none';box.appendChild(res);

  var selectedStep=null;
  var attempts=0;
  var isFinished=false;

  stepBtns.forEach(function(btn){
    btn.addEventListener('click',function(){
      if(isFinished)return;
      var sIdx=parseInt(btn.getAttribute('data-step-idx'),10);
      selectedStep=sIdx;
      stepBtns.forEach(function(b){b.classList.remove('sel');b.setAttribute('aria-pressed','false');});
      btn.classList.add('sel');btn.setAttribute('aria-pressed','true');
      if(reasonsWrap){
        reasonsWrap.style.display=(sIdx>0)?'block':'none';
      }
    });
  });

  checkBtn.addEventListener('click',function(){
    if(isFinished)return;
    if(selectedStep===null){
      res.style.display='block';res.className='ix-fb no';
      res.textContent='Please select a step first.';
      return;
    }
    attempts++;
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-se-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';

    var isStepCorrect=(selectedStep===targetError);
    var isReasonCorrect=true;
    if(isStepCorrect&&reasonsWrap&&typeof cfg.correctReason==='number'&&targetError>0){
      if(selectedReason!==cfg.correctReason)isReasonCorrect=false;
    }

    if(isStepCorrect&&isReasonCorrect){
      isFinished=true;
      stepBtns.forEach(function(b){
        b.disabled=true;
        var sIdx=parseInt(b.getAttribute('data-step-idx'),10);
        if(sIdx===targetError){
          b.classList.add(targetError>0?'err':'ok');
          var st=b.querySelector('.ix-se-status');
          if(st)st.textContent=targetError>0?'✗ Flaw':'✓ Correct';
        }
      });
      reasonBtns.forEach(function(rb){rb.disabled=true;});
      res.style.display='block';res.className='ix-fb ok';
      res.innerHTML=(targetError>0?_t('ix.se.correctFlaw',{n:targetError}):_t('ix.correct'))+solHtml;
      checkBtn.disabled=true;revealBtn.style.display='none';retrySe.style.display='inline-block';
      _markDone(box);
    } else {
      stepBtns.forEach(function(b){
        var sIdx=parseInt(b.getAttribute('data-step-idx'),10);
        if(sIdx===selectedStep)b.classList.add('bad');
      });
      res.style.display='block';res.className='ix-fb no';
      if(isStepCorrect&&!isReasonCorrect){
        res.innerHTML='Step '+selectedStep+' is indeed the flaw, but check the reason chosen.';
      } else {
        res.innerHTML=_t('ix.se.incorrect')+(cfg.h?('<div class="ix-sb-hint-box" style="margin-top:.4rem;font-size:.82rem">'+_t('ix.num.hintPrefix')+_loc(cfg,'h')+'</div>'):'');
      }
      if(attempts>=2){
        revealBtn.style.display='inline-block';
      }
    }
    _mjax(res);
  });

  revealBtn.addEventListener('click',function(){
    isFinished=true;
    stepBtns.forEach(function(b){
      b.disabled=true;
      var sIdx=parseInt(b.getAttribute('data-step-idx'),10);
      if(sIdx===targetError){
        b.classList.add(targetError>0?'err':'ok');
        var st=b.querySelector('.ix-se-status');
        if(st)st.textContent=targetError>0?'✗ Flaw':'✓ Correct';
      } else {
        b.classList.remove('sel','bad');
      }
    });
    if(reasonsWrap&&typeof cfg.correctReason==='number'){
      reasonsWrap.style.display='block';
      reasonBtns.forEach(function(rb,i){
        rb.disabled=true;
        if(i===cfg.correctReason)rb.classList.add('sel','ok');
      });
    }
    res.style.display='block';res.className='ix-fb ok';
    var solHtml=(cfg.sol||cfg.ex)?('<div class="ix-se-sol" style="margin-top:.4rem;font-size:.85rem;color:var(--ink)">'+_loc(cfg,cfg.sol?'sol':'ex')+'</div>'):'';
    res.innerHTML=(targetError>0?_t('ix.se.correctFlaw',{n:targetError}):_t('ix.correct'))+solHtml;
    checkBtn.disabled=true;revealBtn.style.display='none';retrySe.style.display='inline-block';
    _markDone(box);
    _mjax(res);
  });
}

function _buildMS(cfg,box){
  box.innerHTML='<span class="ix-badge ms">'+_t('ix.badge.ms')+'</span>';
  var h=document.createElement('h3');h.innerHTML=_loc(cfg,'ti');box.appendChild(h);
  var p=document.createElement('p');p.style.cssText='margin:.3rem 0 .65rem;font-size:.9rem';p.innerHTML=_loc(cfg,'q');box.appendChild(p);

  var rawParts=_loc(cfg,'parts')||[];
  var totalMarks=0;
  var allRubricItems=[];
  rawParts.forEach(function(pt,ptIdx){
    var pMarks=pt.marks||(pt.rubric?pt.rubric.length:0);
    totalMarks+=pMarks;
    (pt.rubric||[]).forEach(function(item,iIdx){
      allRubricItems.push({
        partIdx:ptIdx,
        itemIdx:iIdx,
        code:item.code||'M1',
        text:_tex(item.text||''),
        marks:item.marks||1
      });
    });
  });

  var metaWrap=document.createElement('div');metaWrap.className='ix-ms-meta';
  var chip=document.createElement('span');chip.className='ix-ms-total-chip';
  chip.textContent=_t('ix.ms.totalMarks',{n:totalMarks});
  metaWrap.appendChild(chip);box.appendChild(metaWrap);

  var toggleBtn=document.createElement('button');toggleBtn.type='button';toggleBtn.className='ix-ms-btn-toggle';
  toggleBtn.textContent=_t('ix.ms.openRubric');
  box.appendChild(toggleBtn);

  var rubricWrap=document.createElement('div');rubricWrap.className='ix-ms-rubric';
  rubricWrap.style.display='none';

  // Live Score Card
  var scoreCard=document.createElement('div');scoreCard.className='ix-ms-score-card';
  var scoreHeader=document.createElement('div');scoreHeader.className='ix-ms-score-header';
  var scoreLabel=document.createElement('span');scoreLabel.className='ix-ms-score-label';scoreLabel.textContent='Examiner Score:';
  var scoreNum=document.createElement('span');scoreNum.className='ix-ms-score-num';scoreNum.textContent='0 / '+totalMarks+' (0%)';
  scoreHeader.appendChild(scoreLabel);scoreHeader.appendChild(scoreNum);scoreCard.appendChild(scoreHeader);

  var progressTrack=document.createElement('div');progressTrack.className='ix-ms-progress';
  var progressFill=document.createElement('div');progressFill.className='ix-ms-progress-fill';progressFill.style.width='0%';
  progressTrack.appendChild(progressFill);scoreCard.appendChild(progressTrack);

  var gradePill=document.createElement('div');gradePill.className='ix-ms-grade-pill';gradePill.textContent=_t('ix.ms.grade',{grade:'—'});
  scoreCard.appendChild(gradePill);rubricWrap.appendChild(scoreCard);

  // Parts
  var markButtons=[];
  var earnedMarks=0;

  function updateScore(){
    earnedMarks=0;
    markButtons.forEach(function(b){
      if(b.getAttribute('data-earned')==='1')earnedMarks+=parseInt(b.getAttribute('data-marks')||'1',10);
    });
    var pct=totalMarks>0?Math.round((earnedMarks/totalMarks)*100):0;
    scoreNum.textContent=earnedMarks+' / '+totalMarks+' ('+pct+'%)';
    progressFill.style.width=pct+'%';

    if(pct>=80){progressFill.style.backgroundColor='#10b981';}
    else if(pct>=50){progressFill.style.backgroundColor='#2563eb';}
    else {progressFill.style.backgroundColor='#f59e0b';}

    var projGrade='—';
    if(cfg.boundaries&&Array.isArray(cfg.boundaries)){
      for(var i=0;i<cfg.boundaries.length;i++){
        var b=cfg.boundaries[i];
        if(earnedMarks>=b.min){
          projGrade=_loc(b,'grade');break;
        }
      }
    } else {
      if(pct>=90)projGrade='Grade 9 / A* (Exceptional)';
      else if(pct>=75)projGrade='Grade 8 / A (Excellent)';
      else if(pct>=60)projGrade='Grade 6 / B (Proficient)';
      else if(pct>=45)projGrade='Grade 4 / C (Passing)';
      else projGrade='Needs Practice';
    }
    gradePill.textContent=_t('ix.ms.grade',{grade:projGrade});
  }

  rawParts.forEach(function(pt,ptIdx){
    var partEl=document.createElement('div');partEl.className='ix-ms-part';
    var head=document.createElement('div');head.className='ix-ms-part-head';
    head.innerHTML='<b>'+_tex(pt.label||('Part '+(ptIdx+1)))+'</b> <span class="ix-ms-part-marks">['+(pt.marks||(pt.rubric?pt.rubric.length:0))+' marks]</span>';
    partEl.appendChild(head);

    var itemList=document.createElement('div');itemList.className='ix-ms-rubric-items';
    (pt.rubric||[]).forEach(function(rb){
      var row=document.createElement('div');row.className='ix-ms-item';
      var codeChip=document.createElement('span');codeChip.className='ix-ms-code '+String(rb.code||'M1').toLowerCase().slice(0,1);
      codeChip.textContent=rb.code||'M1';

      var desc=document.createElement('div');desc.className='ix-ms-desc';desc.innerHTML=_tex(_loc(rb,'text'));

      var mBtn=document.createElement('button');mBtn.type='button';mBtn.className='ix-ms-mark-btn';
      mBtn.setAttribute('data-earned','0');
      mBtn.setAttribute('data-marks',String(rb.marks||1));
      mBtn.setAttribute('aria-pressed','false');
      mBtn.textContent='+'+(rb.marks||1)+' Mark';

      mBtn.addEventListener('click',function(){
        var cur=mBtn.getAttribute('data-earned')==='1';
        mBtn.setAttribute('data-earned',cur?'0':'1');
        mBtn.setAttribute('aria-pressed',cur?'false':'true');
        mBtn.classList.toggle('earned',!cur);
        mBtn.textContent=cur?('+'+(rb.marks||1)+' Mark'):('✓ '+(rb.marks||1)+' Mark');
        row.classList.toggle('ok',!cur);
        updateScore();
      });

      row.appendChild(codeChip);row.appendChild(desc);row.appendChild(mBtn);
      itemList.appendChild(row);
      markButtons.push(mBtn);
    });
    partEl.appendChild(itemList);
    rubricWrap.appendChild(partEl);
  });

  // Examiner Report Tip box
  if(cfg.examinerTip||cfg.examinerTip_ar){
    var tipBox=document.createElement('div');tipBox.className='ix-ms-tip-box';
    tipBox.innerHTML='<strong>'+_t('ix.ms.examinerTip')+'</strong><div style="margin-top:.3rem;line-height:1.45">'+_tex(_loc(cfg,'examinerTip'))+'</div>';
    rubricWrap.appendChild(tipBox);
  }

  box.appendChild(rubricWrap);

  var isOpen=false;
  toggleBtn.addEventListener('click',function(){
    isOpen=!isOpen;
    rubricWrap.style.display=isOpen?'block':'none';
    toggleBtn.textContent=isOpen?_t('ix.ms.hideRubric'):_t('ix.ms.openRubric');
    if(isOpen){
      _markDone(box);
      updateScore();
      _mjax(rubricWrap);
    }
  });
}

function _decorateIxBox(box,loc){
  // Android app: no Listen / Report Error controls (voice + error-flag modules are not bundled offline).
  if(window.STANDALONE_ANDROID)return;
  var badgeEl=box.querySelector('.ix-badge');
  if(!badgeEl||(badgeEl.parentNode&&badgeEl.parentNode.classList&&badgeEl.parentNode.classList.contains('ix-box-top')))return;
  var topRow=document.createElement('div');
  topRow.className='ix-box-top';
  var actWrap=document.createElement('div');
  actWrap.className='ix-box-actions no-print';

  var vBtn=document.createElement('button');
  vBtn.type='button';
  vBtn.className='cs-voice-btn no-print';
  vBtn.title=(loc==='ar'?'استمع إلى شرح النشاط التفاعلي':'Listen to interactive activity walkthrough');
  vBtn.setAttribute('aria-label',vBtn.title);
  vBtn.innerHTML='<span>🔊</span><span>'+(loc==='ar'?'اشرح صوتياً':'Explain')+'</span>';
  vBtn.setAttribute('onclick','window.CSVoiceTutor&&window.CSVoiceTutor.explainIxBox(this)');

  var fBtn=document.createElement('button');
  fBtn.type='button';
  fBtn.className='cs-flag-btn no-print';
  fBtn.title=(loc==='ar'?'الإبلاغ عن خطأ في هذا النشاط':'Report an error in this activity');
  fBtn.setAttribute('aria-label',fBtn.title);
  fBtn.innerHTML='<span>🚩</span><span class="cs-flag-lbl">'+(loc==='ar'?'إبلاغ عن خطأ':'Report Error')+'</span>';
  fBtn.setAttribute('onclick','window.CSErrorFlagManager&&window.CSErrorFlagManager.openReportPopover(this,event)');

  actWrap.appendChild(vBtn);
  actWrap.appendChild(fBtn);
  if(badgeEl.parentNode&&badgeEl.parentNode.insertBefore){
    badgeEl.parentNode.insertBefore(topRow,badgeEl);
  }
  topRow.appendChild(badgeEl);
  topRow.appendChild(actWrap);
}

function _inject(chId){
  var cfg=D[chId];if(!cfg)return;
  var sec=document.getElementById(chId);if(!sec)return;
  var loc=window.i18n?window.i18n.getLocale():'en';
  var existing=sec.querySelector('.ix-section');
  if(existing){
    /* already built — rebuild only if the locale changed since (so a live
       toggle re-translates chrome + any reviewed-chapter Arabic content) */
    if(existing.getAttribute('data-ix-locale')===loc)return;
    existing.remove();
  }
  var list=Array.isArray(cfg)?cfg:[cfg]; /* D entries may be one config object (legacy) or an array of several */
  var wrap=document.createElement('div');wrap.className='ix-section';
  wrap.setAttribute('data-ix-locale',loc);
  var hd=document.createElement('div');hd.className='ix-head';
  var hdRow=document.createElement('div');hdRow.className='ix-head-row';
  var hdTitle=document.createElement('span');hdTitle.className='ix-head-title';
  hdTitle.textContent='✦ '+_t('ix.head');
  var progPill=document.createElement('span');progPill.className='ix-prog-pill no-print';
  progPill.textContent=(loc==='ar')
    ?('0 / '+list.length+' مكتمل')
    :('0 / '+list.length+' completed');
  hdRow.appendChild(hdTitle);
  hdRow.appendChild(progPill);
  var progTrack=document.createElement('div');progTrack.className='ix-prog-track no-print';
  progTrack.setAttribute('aria-hidden','true');
  var progFill=document.createElement('div');progFill.className='ix-prog-fill';
  progFill.style.width='0%';
  progTrack.appendChild(progFill);
  hd.appendChild(hdRow);
  hd.appendChild(progTrack);
  wrap.appendChild(hd);
  var boxes=[];
  var savedDone=_loadIxDone();
  var activeIdx=-1;
  var host=document.createElement('div');
  host.className='ix-arena-host';
  list.forEach(function(c,idx){
    var box=document.createElement('div');box.className='ix-box';
    var ixKey=chId+':'+idx;
    box.dataset.ixKey=ixKey;
    box.dataset.ixChapter=chId;
    box._ixSecWrap=wrap;
    box._ixHost=host;
    box._csDecorate=function(){ _decorateIxBox(box, window.i18n?window.i18n.getLocale():loc); };
    if(c.t==='qc')_buildQC(c,box);
    else if(c.t==='mt')_buildMT(c,box);
    else if(c.t==='tf')_buildTF(c,box);
    else if(c.t==='sb')_buildSB(c,box);
    else if(c.t==='sr')_buildSR(c,box);
    else if(c.t==='fn')_buildFN(c,box);
    else if(c.t==='num')_buildNUM(c,box);
    else if(c.t==='ord')_buildORD(c,box);
    else if(c.t==='cat')_buildCAT(c,box);
    else if(c.t==='gp')_buildGP(c,box);
    else if(c.t==='se')_buildSE(c,box);
    else if(c.t==='ms')_buildMS(c,box);
    if(savedDone[ixKey]) box.classList.add('ix-done');
    else if(activeIdx<0) activeIdx=idx;
    _decorateIxBox(box,loc);
    boxes.push(box);
    host.appendChild(box);
  });
  if(activeIdx<0) activeIdx=0;
  wrap._ixBoxes=boxes;
  wrap._ixHost=host;
  wrap._ixActiveIdx=activeIdx;
  wrap.classList.add('ix-arena-mode');

  var launchCard=document.createElement('div');
  launchCard.className='ix-arena-launch-card no-print';
  var launchInfo=document.createElement('div');
  launchInfo.className='ix-arena-launch-info';
  var launchSub=document.createElement('p');
  launchSub.className='ix-arena-launch-sub';
  launchSub.textContent=(loc==='ar')
    ?('حل جميع الأنشطة التفاعلية ('+list.length+') في شاشة واحدة مركزة بدون تمرير.')
    :('Solve all '+list.length+' interactive activities in a focused zero-scroll lab.');
  launchInfo.appendChild(launchSub);
  var launchBtn=document.createElement('button');
  launchBtn.type='button';
  launchBtn.className='ix-arena-launch-btn';
  launchBtn.innerHTML='<span class="ix-alb-ico" aria-hidden="true">▶</span> <span>'+(loc==='ar'?'ابدأ التدريب التفاعلي ('+list.length+')':'Open Interactive Lab ('+list.length+')')+'</span>';
  launchBtn.addEventListener('click',function(ev){
    ev.preventDefault();
    if(window.CSIxArena && typeof window.CSIxArena.open==='function'){
      window.CSIxArena.open(wrap, wrap._ixActiveIdx || 0, launchBtn);
    }
  });
  launchCard.appendChild(launchInfo);
  launchCard.appendChild(launchBtn);
  wrap.appendChild(launchCard);
  wrap.appendChild(host);

  _syncSectionProgress(wrap);
  var qWrap = sec.querySelector('.ch-quiz-wrap');
  if (qWrap) sec.insertBefore(wrap, qWrap);
  else sec.appendChild(wrap);
  _mjax(host);
}

/* ── Zero-Scroll Emerald-Teal Interactive Practice Lab Arena (#ix-arena-overlay) ── */
(function _initIxArena(){
  var _state = { secWrap: null, idx: 0, box: null, triggerBtn: null, mo: null, fitTimer: 0 };

  function _ar(){
    return (window.CLIPSAT_LOCALE==='ar') || _isArLocale();
  }

  function _ensureArena(){
    var ov = document.getElementById('ix-arena-overlay');
    if(ov) return ov;
    ov = document.createElement('div');
    ov.id = 'ix-arena-overlay';
    ov.className = 'ix-arena-overlay no-print';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-hidden', 'true');
    ov.inert = true;

    var fsBtnHtml = window.STANDALONE_ANDROID ? '' :
      '<button type="button" id="ix-arena-fs-btn" class="ix-arena-hbtn" aria-label="Full screen" title="Full screen">'
      + '<svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><use href="#i-maximize"/></svg>'
      + '</button>';

    ov.innerHTML = ''
      + '<div class="ix-arena-hdr">'
      +   '<div class="ix-arena-title-grp">'
      +     '<span class="ix-arena-brand">✦ <span id="ix-arena-title">Interactive Lab</span></span>'
      +     '<span id="ix-arena-counter" class="ix-arena-pill">1 / 1</span>'
      +     '<span id="ix-arena-done" class="ix-arena-pill is-done-pill">0 / 1</span>'
      +   '</div>'
      +   '<div class="ix-arena-hacts">'
      +     fsBtnHtml
      +     '<button type="button" id="ix-arena-close" class="ix-arena-close-btn">✕ <span>Exit</span></button>'
      +   '</div>'
      + '</div>'
      + '<div id="ix-arena-body" class="ix-arena-body"></div>'
      + '<div class="ix-arena-ftr">'
      +   '<button type="button" id="ix-arena-prev" class="ix-arena-nav-btn">← Prev</button>'
      +   '<div id="ix-arena-steps" class="ix-arena-steps" role="navigation"></div>'
      +   '<button type="button" id="ix-arena-next" class="ix-arena-nav-btn">Next →</button>'
      + '</div>';
    document.body.appendChild(ov);

    ov.querySelector('#ix-arena-close').addEventListener('click', closeArena);
    ov.querySelector('#ix-arena-prev').addEventListener('click', function(){ go(_state.idx - 1); });
    ov.querySelector('#ix-arena-next').addEventListener('click', function(){ go(_state.idx + 1); });
    var fsBtn = ov.querySelector('#ix-arena-fs-btn');
    if(fsBtn){
      fsBtn.addEventListener('click', function(){
        var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if(fsEl){
          var ex = document.exitFullscreen || document.webkitExitFullscreen;
          if(typeof ex === 'function'){ try { var p1 = ex.call(document); if(p1 && p1.catch) p1.catch(function(){}); } catch(_){} }
        } else {
          var rq = ov.requestFullscreen || ov.webkitRequestFullscreen;
          if(typeof rq === 'function'){ try { var p2 = rq.call(ov); if(p2 && p2.catch) p2.catch(function(){}); } catch(_){} }
        }
      });
    }
    var bodyEl = ov.querySelector('#ix-arena-body');
    bodyEl.addEventListener('click', function(){ _scheduleRefit(80); });
    bodyEl.addEventListener('change', function(){ _scheduleRefit(60); });
    bodyEl.addEventListener('input', function(){ _scheduleRefit(120); });

    document.addEventListener('keydown', function(e){
      if(!ov.classList.contains('show')) return;
      if(e.key === 'Escape'){
        if(document.documentElement.classList.contains('device-tv')) return;
        var openMp = ov.querySelector('.ix-math-palette.open');
        if(openMp && typeof openMp._csCloseToCheck === 'function'){ openMp._csCloseToCheck(); return; }
        e.preventDefault();
        closeArena();
      }
    });
    window.addEventListener('resize', function(){ if(ov.classList.contains('show')) _scheduleRefit(50); });
    window.addEventListener('orientationchange', function(){ if(ov.classList.contains('show')) _scheduleRefit(140); });
    document.addEventListener('fullscreenchange', function(){
      var btn = ov.querySelector('#ix-arena-fs-btn');
      if(btn){
        var isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        var use = btn.querySelector('use');
        if(use) use.setAttribute('href', isFs ? '#i-minimize' : '#i-maximize');
        btn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
      }
      if(ov.classList.contains('show')) _scheduleRefit(80);
    });
    return ov;
  }

  function _restoreBox(){
    var bx = _state.box;
    if(!bx) return;
    bx.style.transform = '';
    bx.style.transformOrigin = '';
    bx.style.width = '';
    bx.style.maxWidth = '';
    bx.style.maxHeight = '';
    bx.style.flexShrink = '';
    bx.style.margin = '';
    bx.classList.remove('ix-arena-active-box');
    var host = bx._ixHost || (_state.secWrap && _state.secWrap._ixHost);
    if(host && bx.parentNode !== host) host.appendChild(bx);
    _state.box = null;
  }

  function _scheduleRefit(ms){
    clearTimeout(_state.fitTimer);
    _state.fitTimer = setTimeout(refit, ms || 40);
  }

  function refit(){
    var ov = document.getElementById('ix-arena-overlay');
    if(!ov || !ov.classList.contains('show') || !_state.box) return;
    var bodyEl = ov.querySelector('#ix-arena-body');
    var bx = _state.box;
    if(!bodyEl) return;
    var isTv = document.documentElement.classList.contains('device-tv') || document.documentElement.getAttribute('data-platform') === 'tv';
    var isMobile = !isTv && (window.innerWidth <= 767 || document.documentElement.classList.contains('device-mobile'));
    var hasCanvas = Boolean(bx.querySelector('canvas'));
    var availW = Math.max(240, bodyEl.clientWidth - (isMobile ? 16 : 36));
    var availH = Math.max(160, bodyEl.clientHeight - (isMobile ? 16 : 24));
    var stageW = isMobile ? availW : Math.min(availW, isTv ? 1660 : (availW >= 960 ? 1244 : availW));
    bx.style.transform = '';
    bx.style.transformOrigin = 'center center';
    bx.style.width = isMobile ? '100%' : (stageW + 'px');
    bx.style.maxWidth = isMobile ? '100%' : (stageW + 'px');
    bx.style.maxHeight = 'none';
    bx.style.flexShrink = '0';
    bx.style.margin = '0 auto';
    var natW = Math.max(bx.scrollWidth || 0, bx.offsetWidth || stageW);
    var natH = Math.max(bx.scrollHeight || 0, bx.offsetHeight || 0);
    if(isMobile || hasCanvas){
      bodyEl.classList.toggle('is-scrollable', isMobile || natH > availH);
      return;
    }
    if(natW > 0 && natH > 0){
      var sc = Math.min(1, availW / natW, availH / natH);
      if(sc >= 0.86 && sc < 0.999){
        bodyEl.classList.remove('is-scrollable');
        bx.style.transform = 'scale(' + sc.toFixed(4) + ')';
        var vTrim = Math.ceil((natH * (1 - sc)) / 2);
        var hTrim = Math.ceil((natW * (1 - sc)) / 2);
        bx.style.margin = (-vTrim) + 'px ' + (-hTrim) + 'px';
      } else if(sc < 0.86){
        /* Never crush typography below 86% — keep full legible 100% size and scroll cleanly */
        bodyEl.classList.add('is-scrollable');
      } else {
        bodyEl.classList.remove('is-scrollable');
      }
    }
  }

  function _syncArenaChrome(){
    var ov = document.getElementById('ix-arena-overlay');
    var sw = _state.secWrap;
    if(!ov || !sw || !sw._ixBoxes) return;
    var boxes = sw._ixBoxes;
    var total = boxes.length;
    var ar = _ar();
    var doneCount = 0;
    for(var i=0; i<total; i++){
      if(boxes[i].classList.contains('ix-done')) doneCount++;
    }
    ov.querySelector('#ix-arena-title').textContent = ar ? 'مختبر التدريب التفاعلي' : 'Interactive Lab';
    ov.querySelector('#ix-arena-counter').textContent = (ar ? 'النشاط ' : 'Activity ') + (_state.idx + 1) + ' / ' + total;
    var dp = ov.querySelector('#ix-arena-done');
    dp.textContent = doneCount + ' / ' + total + ' ✓';
    dp.classList.toggle('is-complete', doneCount === total);
    var closeSpan = ov.querySelector('#ix-arena-close span');
    if(closeSpan) closeSpan.textContent = ar ? 'خروج' : 'Exit';
    var prevBtn = ov.querySelector('#ix-arena-prev');
    var nextBtn = ov.querySelector('#ix-arena-next');
    prevBtn.textContent = ar ? '→ السابق' : '← Prev';
    nextBtn.textContent = ar ? 'التالي ←' : 'Next →';
    prevBtn.disabled = _state.idx <= 0;
    nextBtn.disabled = _state.idx >= total - 1;
    var stepsEl = ov.querySelector('#ix-arena-steps');
    stepsEl.querySelectorAll('.ix-arena-step').forEach(function(sb, si){
      var d = boxes[si].classList.contains('ix-done');
      sb.classList.toggle('is-active', si === _state.idx);
      sb.classList.toggle('is-done', d);
      sb.textContent = d ? (String(si+1) + ' ✓') : String(si+1);
      if(si === _state.idx) sb.setAttribute('aria-current', 'step');
      else sb.removeAttribute('aria-current');
    });
  }

  function go(idx){
    var ov = _ensureArena();
    var sw = _state.secWrap;
    if(!sw || !sw._ixBoxes || !sw._ixBoxes.length) return;
    var total = sw._ixBoxes.length;
    idx = Math.max(0, Math.min(total - 1, idx));
    ov.querySelectorAll('.ix-math-palette.open').forEach(function(mp){ if(mp.close) mp.close(); });
    _restoreBox();
    _state.idx = idx;
    sw._ixActiveIdx = idx;
    var bx = sw._ixBoxes[idx];
    _state.box = bx;
    bx.classList.remove('is-deck-hidden');
    bx.classList.add('ix-arena-active-box');
    var bodyEl = ov.querySelector('#ix-arena-body');
    bodyEl.innerHTML = '';
    bodyEl.appendChild(bx);
    _syncArenaChrome();
    if(bx._ixRedraw){
      bx._ixRedraw();
      if(typeof requestAnimationFrame==='function') requestAnimationFrame(function(){ bx._ixRedraw(); refit(); });
    }
    _mjax(bx);
    refit();
    setTimeout(function(){ if(bx._ixRedraw) bx._ixRedraw(); refit(); }, 180);
  }

  function openArena(secWrap, startIdx, triggerBtn){
    if(!secWrap || !secWrap._ixBoxes || !secWrap._ixBoxes.length) return;
    var ov = _ensureArena();
    _state.secWrap = secWrap;
    _state.triggerBtn = triggerBtn || document.activeElement;
    var stepsEl = ov.querySelector('#ix-arena-steps');
    stepsEl.innerHTML = '';
    secWrap._ixBoxes.forEach(function(_, si){
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'ix-arena-step';
      sb.setAttribute('aria-label', (_ar() ? 'النشاط ' : 'Activity ') + (si + 1));
      sb.addEventListener('click', function(){ go(si); });
      stepsEl.appendChild(sb);
    });
    ov.inert = false;
    ov.removeAttribute('inert');
    ov.setAttribute('aria-hidden', 'false');
    ov.classList.add('show');
    document.documentElement.classList.add('ix-arena-open');
    if(!window.STANDALONE_ANDROID && typeof window.__csTryWebCBTFullscreen === 'function'){
      window.__csTryWebCBTFullscreen();
    }
    if(_state.mo){ _state.mo.disconnect(); _state.mo = null; }
    if(window.MutationObserver){
      _state.mo = new MutationObserver(function(){ _scheduleRefit(60); });
      _state.mo.observe(ov.querySelector('#ix-arena-body'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    go(typeof startIdx === 'number' ? startIdx : (secWrap._ixActiveIdx || 0));
    if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    if(document.documentElement.classList.contains('device-tv') && window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function'){
      setTimeout(function(){ window.CSTvNav.focusFirstInScope(); }, 80);
    }
  }

  function closeArena(){
    var ov = document.getElementById('ix-arena-overlay');
    if(!ov) return;
    if(_state.mo){ _state.mo.disconnect(); _state.mo = null; }
    clearTimeout(_state.fitTimer);
    ov.querySelectorAll('.ix-math-palette.open').forEach(function(mp){ if(mp.close) mp.close(); });
    _restoreBox();
    var sw = _state.secWrap;
    if(sw) _syncSectionProgress(sw);
    ov.classList.remove('show');
    ov.setAttribute('aria-hidden', 'true');
    ov.inert = true;
    document.documentElement.classList.remove('ix-arena-open');
    if(!window.STANDALONE_ANDROID && (document.fullscreenElement || document.webkitFullscreenElement)){
      try {
        var exFs = document.exitFullscreen || document.webkitExitFullscreen;
        if(typeof exFs === 'function'){ var rFs = exFs.call(document); if(rFs && typeof rFs.catch === 'function') rFs.catch(function(){}); }
      } catch(_e){}
    }
    if(typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    var trig = _state.triggerBtn;
    _state.triggerBtn = null;
    if(trig && typeof trig.focus === 'function' && document.body.contains(trig)){
      try { trig.focus({ preventScroll: true }); } catch(_){}
    }
  }

  function syncIfActive(secWrap){
    if(_state.secWrap === secWrap){
      var ov = document.getElementById('ix-arena-overlay');
      if(ov && ov.classList.contains('show')) _syncArenaChrome();
    }
  }

  window.CSIxArena = {
    open: openArena,
    close: closeArena,
    go: go,
    refit: refit,
    syncIfActive: syncIfActive
  };
}());

/* Inject every chapter on this page that has data */
function _injectAll(){
  Object.keys(D).forEach(function(id){ _inject(id); });
}
/* Exposed so the i18n module (defined later, outside this IIFE) can trigger
   a re-translate of already-injected widgets when the user toggles locale,
   and test suites can exercise builder functions directly. */
window.ClipSATIX={
  refreshAll:_injectAll,
  _buildNUM:_buildNUM,
  _buildORD:_buildORD,
  _buildCAT:_buildCAT,
  _buildGP:_buildGP,
  _buildSE:_buildSE,
  _buildMS:_buildMS,
  _buildQC:_buildQC,
  _buildMT:_buildMT,
  _buildTF:_buildTF,
  _buildSB:_buildSB,
  _buildSR:_buildSR,
  _buildFN:_buildFN
};

/* Also inject via IntersectionObserver when chapters scroll into view */
var _observed=false;
function _observe(){
  if(_observed||!window.IntersectionObserver)return;
  _observed=true;
  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){if(e.isIntersecting)_inject(e.target.id);});
  },{rootMargin:'0px 0px 200px 0px',threshold:0.05});
  Object.keys(D).forEach(function(id){
    var el=document.getElementById(id);
    if(el)obs.observe(el);
  });
}

/* Inject once BOTH the track's data has arrived and the DOM has settled (the
   same 800ms-after-DOMContentLoaded point the inline data used to inject at). */
var _domReady=false,_hasData=false;
function _go(){ if(_domReady&&_hasData){ _injectAll(); _observe(); } }
function _register(fn){ fn(D); _hasData=true; _go(); }
/* Data files push a function onto window.__ixData; one that ran before this
   engine is queued, and later pushes register directly. */
var _queued=window.__ixData||[];
window.__ixData={push:_register};
_queued.forEach(_register);

function _loadTrackData(){
  var m=/(?:^|\s)track-([\w-]+)/.exec(document.body.className||'');
  if(!m||IX_TRACKS.indexOf(m[1])<0)return;
  var sc=document.createElement('script');
  sc.src='/js/ix/'+m[1]+'.js?v=20261119b';
  sc.async=true;
  document.head.appendChild(sc);
}
function _onDomReady(){
  _loadTrackData();
  setTimeout(function(){_domReady=true;_go();},50);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',_onDomReady);
else _onDomReady();

/* Subscribe to clipsat:chapter-change */
document.addEventListener('clipsat:chapter-change', function(ev){
  var chId = ev && ev.detail && (ev.detail.chapterId || ev.detail.id);
  if(chId) setTimeout(function(){_inject(chId);},600);
});
document.addEventListener('click', function(ev){
  if(ev && ev.target && ev.target.closest && ev.target.closest('#dmToggle, #hcToggle')){
    var redrawIx=function(){
      document.querySelectorAll('.ix-box').forEach(function(b){ if(b._ixRedraw) b._ixRedraw(); });
    };
    if(typeof requestAnimationFrame==='function') requestAnimationFrame(redrawIx);
    setTimeout(redrawIx, 0);
  }
}, true);

})();

/* ─────────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════
   MATH VOCABULARY — global underline + definition popup
   ══════════════════════════════════════════════════════ */
