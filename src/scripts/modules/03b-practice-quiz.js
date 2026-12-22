/* ── AI practice quiz (deferred) ─────────────────────────────────────────
   Split out of 03-ai-chat-and-practice-quiz.js (Plan 5 Phase 5.015, ADR 0036)
   and shipped as public/js/practice-quiz.js. Its only entry point is
   window.launchPracticeQuiz(mistake), reached from "Still unsure" in the
   mistakes review (13-mistakes-review.js); 03's loader stub fetches this
   file on first use and hands the call on through window.CSPracticeQuiz.
   Globals it relies on are all eager: _openrouterChat (03), escHtml (13),
   openAISettings / openCloudAuthModal / openChatWith / _shuffle / CSExport. */
(function(){
/* ═══════════════════════════════════════════════════════════════
   PRACTICE QUIZ — AI-generated 5 questions on the same trick
   Triggered by "Still unsure" in flashcard review
   ═══════════════════════════════════════════════════════════════ */

/* Standalone AI caller (uses the shared Groq provider above, outside
   the chat IIFE). A personal key (stored in ⚙ Settings) skips the shared
   free-tier limit entirely. */
window._callAIRaw = function(systemPrompt, userMsg){
  return window._openrouterChat(systemPrompt, userMsg, {maxTokens:2048, temperature:0.7});
};

/* Launch the practice quiz overlay */
window.launchPracticeQuiz = function(mistake){
  /* Remove any existing practice overlay */
  var old = document.getElementById('pq-overlay');
  if(old) old.remove();
  window._closeMqReview && window._closeMqReview();

  /* Build loading screen */
  var ov = document.createElement('div');
  ov.id = 'pq-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:99600;display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto';
  ov.innerHTML = '<div style="background:var(--panel);border-radius:16px;padding:32px 28px;max-width:560px;width:90%;text-align:center">'
    + '<h3 style="color:var(--indigo);margin:0 0 8px">Generating Practice Quiz&hellip;</h3>'
    + '<p style="color:var(--muted);font-size:.88rem">Creating 5 questions on the same trick</p>'
    + '<div style="margin-top:16px;height:4px;background:var(--line);border-radius:4px;overflow:hidden">'
    + '<div id="pq-bar" style="height:100%;width:0%;background:var(--indigo);transition:width 18s linear"></div></div>'
    + '</div>';
  document.body.appendChild(ov);
  setTimeout(function(){ var b=document.getElementById('pq-bar'); if(b) b.style.width='90%'; }, 50);

  var topic = mistake.src || '';
  var systemPrompt = 'You are an expert math tutor. Output ONLY raw JSON — no prose, no markdown, no fences. For any math notation use \\( \\) for inline math and \\[ \\] for display math — never use dollar signs.';
  var userMsg = 'A student got this WRONG:\n'
    + 'Question: ' + mistake.q + '\n'
    + 'Their answer: ' + mistake.wrong + '  |  Correct: ' + mistake.right + '\n'
    + (topic ? 'Topic: ' + topic + '\n' : '')
    + '\nOutput EXACTLY this structure — nothing else, no text before or after:\n'
    + '[{"q":"question text","choices":["A) ...","B) ...","C) ...","D) ..."],"answer":"A"}]\n\n'
    + 'Create 5 NEW MCQ questions that drill the same mathematical concept with different numbers. '
    + 'First character of your response MUST be [  Last character MUST be ]';

  window._callAIRaw(systemPrompt, userMsg).then(function(raw){
    var qs = _extractQuizJSON(raw);
    if(!qs || qs.length === 0) throw new Error('Empty response — try again');
    /* This AI prompt asks for a letter-string answer ("A") with the letter
       baked into each choice's own text ("A) ..."), rather than a numeric
       index — so the shared _shuffleQ helper doesn't apply. Strip the AI's
       baked-in prefix (the renderer already labels buttons by position) and
       shuffle choice order ourselves, remapping the answer letter to match,
       so the correct answer isn't always "A". */
    qs = qs.map(function(qo){
      if(!qo || !Array.isArray(qo.choices) || !qo.choices.length) return qo;
      var letters=['A','B','C','D','E','F'];
      var origLetter=String(qo.answer||'').trim().charAt(0).toUpperCase();
      var origIdx=letters.indexOf(origLetter);
      var stripped=qo.choices.map(function(c){return String(c||'').replace(/^[A-Za-z][)\.]\s*/,'');});
      var order=window._shuffle(stripped.map(function(_,i){return i;}));
      var newIdx=origIdx>=0?order.indexOf(origIdx):0;
      var copy={}; for(var k in qo) if(Object.prototype.hasOwnProperty.call(qo,k)) copy[k]=qo[k];
      copy.choices=order.map(function(i){return stripped[i];});
      copy.answer=letters[newIdx]||'A';
      return copy;
    });
    showPracticeQuiz(ov, qs, mistake);
  }).catch(function(err){
    var msg = err.message || String(err);
    var hint, extraBtn = '';
    if(msg.indexOf('NOT_SIGNED_IN') > -1){
      hint = 'Sign in to generate a practice quiz — it\'s free and takes 10 seconds.';
      extraBtn = '<button onclick="document.getElementById(\'pq-overlay\').remove();window.openCloudAuthModal&&window.openCloudAuthModal()" '
        + 'style="padding:8px 18px;background:#1d4ed8;color:#fff;border:none;border-radius:8px;cursor:pointer">Sign in</button>';
    } else if(msg.indexOf('429') > -1 || msg.indexOf('limit reached') > -1){
      hint = 'Daily AI limit reached (20 credits per day; a photo/PDF costs 2). Please try again tomorrow, or review your previous mistakes!';
    } else {
      hint = 'Could not generate quiz. ' + escHtml(msg);
    }
    ov.innerHTML = '<div style="background:var(--panel);border-radius:16px;padding:28px;max-width:480px;width:90%;text-align:center">'
      + '<p style="color:var(--ink);font-size:.9rem">'+hint+'</p>'
      + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
      + extraBtn
      + '<button onclick="document.getElementById(\'pq-overlay\').remove();window.launchPracticeQuiz(window._lastMistake||{})" '
      + 'style="padding:8px 18px;background:var(--paper-2);color:var(--ink);border:1px solid var(--line);border-radius:8px;cursor:pointer">↻ Retry</button>'
      + '<button onclick="document.getElementById(\'pq-overlay\').remove()" '
      + 'style="padding:8px 18px;background:var(--line);color:var(--ink);border:none;border-radius:8px;cursor:pointer">Close</button>'
      + '</div></div>';
  });
  window._lastMistake = mistake;
};

/* Robust JSON extraction — handles markdown fences, preamble text, wrapped objects */
function _extractQuizJSON(raw){
  if(!raw) return null;
  // Strip markdown fences
  var text = raw.replace(/```json\s*/gi,'').replace(/```\s*/g,'').trim();

  function _tryParse(s){
    try{ var p=JSON.parse(s); if(Array.isArray(p)&&p.length) return p; if(p&&Array.isArray(p.questions)&&p.questions.length) return p.questions; if(p&&Array.isArray(p.items)&&p.items.length) return p.items; }catch(e){} return null;
  }

  // Strategy 1: direct parse
  var r=_tryParse(text); if(r) return r;

  // Strategy 2: greedy [ ... ] match
  var m=text.match(/\[[\s\S]*\]/); if(m){ r=_tryParse(m[0]); if(r) return r; }

  // Strategy 3: find first { ... } objects with "q" key and collect them
  var objs=[]; var re=/\{[^{}]*"q"\s*:[^{}]*\}/g; var hit;
  while((hit=re.exec(text))!==null){ try{ objs.push(JSON.parse(hit[0])); }catch(e){} }
  if(objs.length) return objs;

  // Strategy 4: relaxed — any array of objects
  var m2=text.match(/\[\s*\{[\s\S]*?\}\s*\]/); if(m2){ r=_tryParse(m2[0]); if(r) return r; }

  // Strategy 5: repair unescaped LaTeX backslashes (AI often omits JSON escaping)
  // Double any backslash NOT already escaping " \ or /
  var fixed=text.replace(/\\(?!["\\/])/g,'\\\\');
  r=_tryParse(fixed); if(r) return r;
  var mf=fixed.match(/\[[\s\S]*\]/); if(mf){ r=_tryParse(mf[0]); if(r) return r; }

  return null;
}

function showPracticeQuiz(ov, questions, origMistake){
  var total = questions.length;
  var current = 0;
  var score = 0;
  var userAnswers = [];

  function renderQ(){
    if(current >= total){
      showPQResult(ov, score, total, origMistake, userAnswers, questions);
      return;
    }
    var qo = questions[current];
      var pct = Math.round(((current+1)/total)*100);
      var _fmtBi = window.CSFormatBilingual || function(s){ return s; };
      var _loc = window.CSItemLocale;
      var _isArUI = _loc ? _loc.isAr() : ((typeof document !== 'undefined') && ((document.documentElement && document.documentElement.lang === 'ar') || (document.body && document.body.classList.contains('rtl'))));
      var rawStem = _loc ? _loc.text(qo) : ((_isArUI && qo.text_ar) ? qo.text_ar : (qo.q || qo.text || ''));
      var rawChoices = _loc ? _loc.choices(qo) : ((_isArUI && Array.isArray(qo.choices_ar) && qo.choices_ar.length) ? qo.choices_ar : (qo.choices || []));
      var rawSol = _loc ? _loc.sol(qo) : ((_isArUI && qo.sol_ar) ? qo.sol_ar : (qo.sol || qo.explanation || ''));
      var qRendered = typeof window.CSQuizMath==='function'?window.CSQuizMath(rawStem):escHtml(rawStem);
      var pqHintHtml = (window.CSHintEngine && typeof window.CSHintEngine.renderHintWidget === 'function')
        ? window.CSHintEngine.renderHintWidget({
            text: rawStem,
            domain: (origMistake && (origMistake.domain || origMistake.src)) || 'Mathematics',
            sol: rawSol,
            hints: _loc ? _loc.hints(qo) : qo.hints,
            hints_ar: qo.hints_ar
          }, 'pq-' + current)
        : '';
      ov.innerHTML = '<div style="background:var(--panel);border-radius:16px;padding:24px 28px;max-width:580px;width:90%;margin:auto;position:relative" dir="' + (_isArUI ? 'rtl' : 'ltr') + '">'
      + '<div style="position:absolute;top:10px;right:14px;display:flex;align-items:center;gap:6px">'
      + '<button type="button" id="pq-open-cbt-btn" class="cs-open-cbt-btn" style="padding:4px 10px;font-size:.74rem">' + (_isArUI ? 'CBT' : 'CBT Mode') + '</button>'
      + '<button onclick="document.getElementById(\'pq-overlay\').remove()" style="background:none;border:none;font-size:1.4rem;line-height:1;cursor:pointer;color:var(--muted);padding:2px 6px;border-radius:4px" title="Close">&times;</button>'
      + '</div>'
      + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;padding-inline-end:110px">'
      + '<span style="font-size:.78rem;color:var(--muted)">'+(_isArUI ? ('تدريب سريع &mdash; السؤال '+(current+1)+' من '+total) : ('Practice Quiz &mdash; Question '+(current+1)+' of '+total))+'</span>'
      + '<div style="flex:1;height:4px;background:var(--line);border-radius:4px;overflow:hidden">'
      + '<div style="height:100%;width:'+pct+'%;background:var(--indigo)"></div></div>'
      + '</div>'
      + '<p style="font-size:.95rem;line-height:1.7;color:var(--ink);margin:0 0 20px" id="pq-qtext">'+_fmtBi(qRendered)+'</p>'
      + '<div id="pq-choices">'
      + rawChoices.map(function(c,i){
          var letter = String.fromCharCode(65+i);
          var dispLtr = _isArUI ? (['أ','ب','ج','د','هـ'][i] || letter) : letter;
          var hasPrefix = _isArUI && /^\s*(?:\(?[أبجده]|\d+[.)])/i.test(String(c || ''));
          var s = typeof window.CSAutoMath==='function' ? window.CSAutoMath(c) : c;
          var m = typeof window.CSQuizMath==='function' ? window.CSQuizMath(s) : escHtml(s);
          return '<button onclick="pqPick(\''+letter+'\')" id="pqbtn-'+letter+'" '
            + 'style="display:block;width:100%;text-align:'+(_isArUI?'right':'left')+';padding:10px 14px;margin-bottom:8px;'
            + 'border:1.5px solid var(--line);border-radius:9px;background:var(--paper);'
            + 'color:var(--ink);cursor:pointer;font-size:.9rem;transition:background .15s">'+(_isArUI && !hasPrefix ? '<span style="font-weight:700;margin-inline-end:6px">'+dispLtr+'.</span>' : '')+_fmtBi(m)+'</button>';
        }).join('')
      + '</div>'
      + pqHintHtml
      + '<div id="pq-feedback" style="min-height:24px"></div>'
      + '</div>';
    var pqCbtBtn = ov.querySelector('#pq-open-cbt-btn');
    if (pqCbtBtn) {
      pqCbtBtn.addEventListener('click', function () {
        var cbtQs = questions.map(function (it) {
          var ansLetter = String(it.answer || '').trim().charAt(0).toUpperCase();
          var ansIdx = Math.max(0, ['A', 'B', 'C', 'D', 'E'].indexOf(ansLetter));
          return {
            text: it.q || it.text || '',
            text_ar: it.text_ar || '',
            choices: Array.isArray(it.choices) ? it.choices.slice() : [],
            choices_ar: Array.isArray(it.choices_ar) ? it.choices_ar.slice() : undefined,
            answer: ansIdx,
            sol: it.sol || it.explanation || '',
            sol_ar: it.sol_ar || '',
            domain: (origMistake && (origMistake.domain || origMistake.src)) || 'Practice'
          };
        });
        ov.remove();
        if (typeof window.openCustomCBT === 'function') {
          window.openCustomCBT({
            title: _isArUI ? 'تدريب سريع (CBT)' : 'Practice Quiz (CBT)',
            trackId: window.CLIPSAT_TRACK || 'sat',
            questions: cbtQs,
            practice: true,
            lang: _isArUI ? 'ar' : 'en',
            source: 'ai-practice-quiz'
          });
        }
      });
    }
    /* Run MathJax twice: 80ms for DOM settle, 700ms safety net for slow init */
    (function(el){
      function _t(){ try{ if(window.MathJax){ if(typeof MathJax.typesetPromise==='function') MathJax.typesetPromise([el]).catch(function(){}); else if(typeof MathJax.typeset==='function') MathJax.typeset([el]); else setTimeout(_t,400); } else { setTimeout(_t,400); } }catch(e){} }
      setTimeout(_t, 80);
      setTimeout(_t, 700);
    })(ov);
  }

  window.pqPick = function(letter){
    /* Disable all buttons */
    var qo = questions[current];
    var correct = (qo.answer||'').trim().charAt(0).toUpperCase();
    var isRight = letter === correct;
    if(isRight) score++;
    userAnswers.push({q:qo.q, chosen:letter, correct:correct, right:(isRight)});

    /* Colour buttons */
    ['A','B','C','D'].forEach(function(l){
      var btn = document.getElementById('pqbtn-'+l);
      if(!btn) return;
      btn.onclick = null;
      btn.style.cursor = 'default';
      if(l === correct) btn.classList.add('pq-opt-correct');
      else if(l === letter && !isRight) btn.classList.add('pq-opt-wrong');
    });

    var _loc = window.CSItemLocale;
    var _isArFB = Boolean((_loc && _loc.isAr()) || (typeof document !== 'undefined' && ((document.documentElement && document.documentElement.lang === 'ar') || (document.body && document.body.classList.contains('rtl')))));
    var _arLetters = { A: 'أ', B: 'ب', C: 'ج', D: 'د', E: 'هـ' };
    var _dispAns = _isArFB ? (_arLetters[correct] || correct) : correct;
    var fb = document.getElementById('pq-feedback');
    var pqSol = qo.sol || qo.explanation || '';
    var pqSolHtml = pqSol ? (typeof window.CSFormatDualSolution === 'function' ? window.CSFormatDualSolution(escHtml(pqSol), { trackId: window.CLIPSAT_TRACK || '', ar: _isArFB }) : '<div style="margin-top:8px">' + escHtml(pqSol) + '</div>') : '';
    if(fb){
      fb.innerHTML = '<div>' + (isRight
        ? ('<span style="color:#16a34a;font-weight:700">&#x2713; ' + (_isArFB ? 'إجابة صحيحة!' : 'Correct!') + '</span>')
        : ('<span style="color:#dc2626;font-weight:700">&#x2717; ' + (_isArFB ? ('الإجابة الصحيحة هي ' + _dispAns) : ('Answer is ' + _dispAns)) + '</span>'))
        + ' &nbsp;<button onclick="pqNext()" style="margin-inline-start:10px;padding:4px 16px;'
        + 'background:#1d4ed8;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600">'
        + (current+1<total ? (_isArFB ? 'التالي &larr;' : 'Next &rarr;') : (_isArFB ? 'عرض النتيجة' : 'See Results'))+'</button></div>' + pqSolHtml;
      if(typeof window.CSRenderMathIn === 'function') window.CSRenderMathIn(fb);
    }
  };

  window.pqNext = function(){ current++; renderQ(); };

  renderQ();
}

function showPQResult(ov, score, total, origMistake, userAnswers, questions){
  if(window.CSGamify && typeof window.CSGamify.addXP === 'function'){
    window.CSGamify.addXP(10 + score * 5);
  }
  if(window.ML && typeof window.ML.add === 'function' && Array.isArray(userAnswers)){
    userAnswers.forEach(function(ua, idx){
      if(!ua || ua.right) return;
      var pqItem = (questions && questions[idx]) || {};
      window.ML.add({
        id: pqItem.id || ('pq-' + Date.now() + '-' + idx),
        viewId: window.CLIPSAT_TRACK || (origMistake && origMistake.viewId) || 'sat',
        q: String(ua.q || 'Practice Quiz Question').slice(0, 300),
        wrong: String(ua.chosen || ''),
        right: String(ua.correct || ''),
        domain: pqItem.domain || (origMistake && origMistake.domain) || 'Practice',
        src: 'practice-quiz',
        sol: pqItem.sol || pqItem.exp || '',
        choices: Array.isArray(pqItem.choices) ? pqItem.choices : []
      });
    });
  }
  var pct = Math.round(score/total*100);
  var passed = pct >= 60;
  ov.innerHTML = '<div style="background:var(--panel);border-radius:16px;padding:32px 28px;max-width:520px;width:90%;margin:auto;text-align:center">'
    + '<h3 style="color:var(--indigo);margin:0 0 6px">'+score+' / '+total+' correct</h3>'
    + '<div style="height:10px;background:var(--line);border-radius:10px;overflow:hidden;margin:14px 0">'
    + '<div style="height:100%;width:'+pct+'%;background:'+(passed?'#16a34a':'#ef4444')+';border-radius:10px"></div></div>'
    + '<p style="color:var(--muted);font-size:.88rem;margin-bottom:20px">'
    + (passed ? 'Great job! You\'ve got this concept.' : 'Keep practising — you\'re getting there!')
    + '</p>'
    + (!passed
      ? '<button onclick="pqExplain()" style="display:block;width:100%;padding:11px;background:#1d4ed8;color:#fff;border:none;border-radius:9px;cursor:pointer;font-weight:700;font-size:.95rem;margin-bottom:10px">AI Explain this topic to me</button>'
      : '')
    + '<button onclick="window.launchPracticeQuiz(window._pqMistake)" style="display:block;width:100%;padding:9px;background:var(--paper-2);color:var(--ink);border:1px solid var(--line);border-radius:9px;cursor:pointer;margin-bottom:8px">&#128260; Try 5 more questions</button>'
    + '<button onclick="document.getElementById(\'pq-overlay\').remove()" style="display:block;width:100%;padding:7px;background:transparent;border:none;color:var(--muted);cursor:pointer;font-size:.82rem">Close</button>'
    + '</div>';

  window._pqMistake = origMistake;
  window._pqData = {score:score,total:total,userAnswers:userAnswers,questions:questions};

  window.pqExplain = function(){
    document.getElementById('pq-overlay').remove();
    var msg = 'I got ' + score + ' out of ' + total + ' on a practice quiz about this topic.\n\n'
      + 'Original mistake:\nQuestion: ' + origMistake.q + '\n'
      + 'I answered: ' + origMistake.wrong + '\nCorrect: ' + origMistake.right + '\n\n'
      + 'Please explain the underlying concept step by step, and show me the key trick to solve these correctly.';
    if(window.openChatWith) window.openChatWith(msg);
  };
}


  window.CSPracticeQuiz={launch:window.launchPracticeQuiz};
})();
