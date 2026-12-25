/* ═══════════════════════════════════════════════════════════════════════════
   02e-question-bank-and-syllabus.js — Question Bank Loader, QB & Syllabus Map
   Extracted from 02-core-app.js (Pillar 5 Modularization).
   Provides window.CS_loadTrackBank, window.QB, window.SM, window._ensureFigures,
   window._shuffle, window._shuffleQ, window._ensureBankExam, and genFullExam.
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  "use strict";

  /* ===================== FULL EXAM QUESTION BANK ===================== */
  var VALID_BANK_TRACKS = {
    calculus:1, algebra:1, apab:1, apbc:1, igcse:1, igcsebio:1, asbio:1, a2bio:1, alg2:1, geo:1, precalc:1,
    qudrat:1, tahsili:1, tahphys:1, tahchem:1, tahbio:1, sat:1, satrw:1, act:1, acter:1, aslevel:1, a2level:1,
    est:1, estlw:1, est2:1, est2l2:1, est2phys:1, est2chem:1, est2bio:1,
    act2:1, act2l2:1, act2phys:1, act2chem:1, act2bio:1, gmat:1, gmatdi:1, gmatvr:1,
    appc:1, apstats:1, apchem:1, apbio:1, apphys1:1, apphys2:1, apphyscm:1, apphyscem:1, apush:1, ibsl:1, ibhl:1, linalg:1, mvc:1, odes:1,
    addmath:1, mathai:1, edexcel:1, pgat:1, pgatv:1, qudratv:1, step:1, gaten:1, olympiad:1, aqao:1, aqaas:1, aqaa2:1
  };
  var SUB_BANK={'edexcel-4ma1-f':'edexcel','edexcel-4ma1-h':'edexcel','edexcel-4xma1':'edexcel','edexcel-4mb1':'edexcel','edexcel-4pm1':'addmath','alevel-p1':'aslevel','alevel-p2':'aslevel','alevel-m':'aslevel','alevel-s1':'aslevel','alevel-p3':'a2level','alevel-s2':'a2level','ib-myp':'ibsl','ib-aa-sl':'ibsl','ib-ai-sl':'ibsl','ib-aa-hl':'ibhl','ib-ai-hl':'ibhl','ib-hl-p3':'ibhl'};
  window.VALID_BANK_TRACKS = VALID_BANK_TRACKS;
  window.fullExamBank = {};
  window.CS_BANK_LOADED = {};
  window.CS_SHARD_CACHE = {};

  function _cdnUrl(p){
    var base = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    return base ? (base + p) : p;
  }
  window._csCdnUrl = _cdnUrl;

  function _normalizePool(data){
    if(data && !data.pool && (data.easy||data.medium||data.hard)){
      var _cvt=function(a,diff){
        return(a||[]).map(function(q){
          return Object.assign({}, q, {
            type: q.type || 'mcq',
            difficulty: q.difficulty || diff,
            domain: q.domain || q.topic || 'Mathematics',
            text: q.text || q.q || '',
            choices: q.choices || [],
            answer: q.answer,
            ans: q.ans,
            sol: q.sol || q.exp || q.expl || '',
            hints: q.hints,
            figure: q.figure || q.fig,
            marks: q.marks,
            paper: q.paper,
            course: q.course,
            ibSection: q.ibSection,
            calc: q.calc
          });
        });
      };
      data.pool=_cvt(data.easy,'easy').concat(_cvt(data.medium,'medium')).concat(_cvt(data.hard,'hard'));
    }
    return data;
  }

  function _fetchRawShard(trackId, cleanTid){
    var key = trackId + ':' + cleanTid;
    if(window.CS_SHARD_CACHE[key]) return Promise.resolve(window.CS_SHARD_CACHE[key]);
    return fetch(_cdnUrl('/bank-shards/' + trackId + '/' + cleanTid + '.json?v=20261117a'))
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(shard){
        if(shard) window.CS_SHARD_CACHE[key] = shard;
        return shard;
      })
      .catch(function(){ return null; });
  }

  window.CS_loadTrackBank = function(trackId){
    trackId = SUB_BANK[trackId] || trackId;
    if(!trackId || !VALID_BANK_TRACKS[trackId]) return Promise.resolve(null);
    if(window.CS_BANK_LOADED[trackId]) return window.CS_BANK_LOADED[trackId];
    var p = fetch(_cdnUrl('/bank-shards/' + trackId + '/_index.json?v=20261117a'))
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(idx){
        if(idx && Array.isArray(idx.canonicalTopics) && idx.canonicalTopics.length){
          return Promise.all(idx.canonicalTopics.map(function(tid){
            var clean = String(tid).replace(/[^a-zA-Z0-9_-]/g, '');
            return _fetchRawShard(trackId, clean);
          })).then(function(shards){
            var seen = {};
            var pool = [];
            shards.forEach(function(s){
              if(!s || !Array.isArray(s.pool)) return;
              s.pool.forEach(function(q){
                if(!q) return;
                var qk = q.id || (q.text || q.q || '');
                if(qk && seen[qk]) return;
                if(qk) seen[qk] = 1;
                pool.push(q);
              });
            });
            return {
              track: trackId,
              schemaVersion: idx.schemaVersion || 2,
              letters: idx.letters,
              sections: idx.sections,
              pool: pool
            };
          });
        }
        return fetch(_cdnUrl('/bank-data/' + trackId + '.json?v=20261117a'))
          .then(function(r2){ return r2.ok ? r2.json() : null; });
      })
      .then(function(data){
        if(data){
          _normalizePool(data);
          if(Array.isArray(data.pool) && data.pool.length){
            window.fullExamBank[trackId] = data;
            if(typeof window.QB_migrate === 'function') window.QB_migrate(trackId);
            return data;
          }
        }
        delete window.CS_BANK_LOADED[trackId];
        return null;
      })
      .catch(function(){
        delete window.CS_BANK_LOADED[trackId];
        return null;
      });
    window.CS_BANK_LOADED[trackId] = p;
    return p;
  };

  /* Lightweight per-chapter shard loader (~15-60 KB vs ~2 MB full bank) for instant topic drills */
  window.CS_loadTopicShard = function(trackId, topicId){
    trackId = SUB_BANK[trackId] || trackId;
    if(!trackId || !VALID_BANK_TRACKS[trackId] || !topicId) return window.CS_loadTrackBank(trackId);
    var full = window.fullExamBank && window.fullExamBank[trackId];
    if(full && Array.isArray(full.pool)){
      var filtered = full.pool.filter(function(q){ return q.topic_id === topicId; });
      if(filtered.length) return Promise.resolve({ track: trackId, topic_id: topicId, pool: filtered });
    }
    var cleanTid = String(topicId).replace(/[^a-zA-Z0-9_-]/g, '');
    return _fetchRawShard(trackId, cleanTid).then(function(shard){
      if(!shard) return window.CS_loadTrackBank(trackId);
      if(Array.isArray(shard.pool) && shard.pool.length){
        return shard;
      }
      if(Array.isArray(shard.aliasTopics) && shard.aliasTopics.length){
        return Promise.all(shard.aliasTopics.map(function(cid){
          var cleanCid = String(cid).replace(/[^a-zA-Z0-9_-]/g, '');
          return _fetchRawShard(trackId, cleanCid);
        })).then(function(subShards){
          var seen = {};
          var merged = [];
          subShards.forEach(function(ss){
            if(!ss || !Array.isArray(ss.pool)) return;
            ss.pool.forEach(function(q){
              if(!q) return;
              var qk = q.id || (q.text || q.q || '');
              if(qk && seen[qk]) return;
              if(qk) seen[qk] = 1;
              merged.push(q);
            });
          });
          if(merged.length){
            var resolved = { track: trackId, topic_id: topicId, pool: merged };
            window.CS_SHARD_CACHE[trackId + ':' + cleanTid] = resolved;
            return resolved;
          }
          return window.CS_loadTrackBank(trackId);
        });
      }
      return window.CS_loadTrackBank(trackId);
    }).catch(function(){
      return window.CS_loadTrackBank(trackId);
    });
  };

  window.CS_ensureQuizPool = function(trackId, topicSlug){
    return topicSlug ? window.CS_loadTopicShard(trackId, topicSlug) : window.CS_loadTrackBank(trackId);
  };

  /* WP-22: Zero eager network fetch on initial page load — shards load strictly on demand */
  window.CS_bankReady = Promise.resolve(null);

  /* ===================== QB — Question Bank Module ===================== */
  window.QB = (function(){
    var _banks = {};
    function register(viewId, questions){
      _banks[viewId] = (_banks[viewId]||[]).concat(questions);
    }
    function get(viewId){ return _banks[viewId]||[]; }
    function getById(id){
      var parts=String(id||'').split('-'); var viewId=parts[0];
      var pool=get(viewId);
      for(var i=0;i<pool.length;i++){ if(pool[i].id===id) return pool[i]; }
      return null;
    }
    function filter(viewId, opts){
      return get(viewId).filter(function(q){
        if(opts.difficulty && q.difficulty!==opts.difficulty) return false;
        if(opts.domain && q.domain!==opts.domain) return false;
        if(opts.type && q.type!==opts.type) return false;
        if(opts.tags && opts.tags.length){
          var match=opts.tags.some(function(t){ return (q.tags||[]).indexOf(t)!==-1; });
          if(!match) return false;
        }
        return true;
      });
    }
    return {register:register, get:get, getById:getById, filter:filter};
  }());

  var _migratedTracks = {};
  window.QB_migrate = function(onlyTrackId){
    var keys = onlyTrackId ? [onlyTrackId] : Object.keys(window.fullExamBank||{});
    keys.forEach(function(viewId){
      if(_migratedTracks[viewId]) return;
      var bank=window.fullExamBank && window.fullExamBank[viewId];
      if(!bank) return;
      _migratedTracks[viewId] = true;
      var raw;
      if(bank.pool){ raw=bank.pool; }
      else{
        raw=[].concat(
          (bank.easy||[]).map(function(q){return Object.assign({},q,{difficulty:'easy'});}),
          (bank.medium||[]).map(function(q){return Object.assign({},q,{difficulty:'medium'});}),
          (bank.hard||[]).map(function(q){return Object.assign({},q,{difficulty:'hard'});})
        );
      }
      raw=raw.filter(Boolean);
      var questions=raw.map(function(q,i){
        var diff=q.difficulty||'medium';
        var domSlug=(q.domain||'gen').toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
        return {
          id:         viewId+'-'+domSlug+'-'+String(i+1).padStart(3,'0'),
          viewId:     viewId,
          type:       q.type||'mcq',
          domain:     q.domain||'Mathematics',
          tags:       q.tags||[],
          difficulty: diff,
          text:       q.text||q.q||'',
          choices:    q.choices,
          answer:     q.answer,
          gridIn:     q.gridIn,
          sol:        q.sol||'',
          hints:      q.hints,
          fig:        q.fig,
          figure:     q.figure,
          src:        q.src||''
        };
      });
      window.QB.register(viewId, questions);
    });
  };
  window.CS_bankReady.then(function(){ window.QB_migrate(); });

  /* ===================== SM — Syllabus Map Module ===================== */
  window.SM = (function(){
    var _maps = {};
    function register(map){ _maps[map.viewId]=map; }
    function get(viewId){ return _maps[viewId]||null; }
    function topicForQuestion(q){
      var map=_maps[q.viewId]; if(!map) return null;
      for(var i=0;i<map.topics.length;i++){
        var t=map.topics[i]; var tags=q.tags||[];
        for(var j=0;j<tags.length;j++){ if(t.tags.indexOf(tags[j])!==-1) return t; }
      }
      return null;
    }
    return {register:register, get:get, topicForQuestion:topicForQuestion};
  }());

  /* Exam track syllabus maps register via 16b-syllabus-maps.js (study-hub-extras.js). */

  /* ===================== FIGURE RENDERER LAZY LOADER ===================== */
  var _figuresPromise=null;
  window._ensureFigures=function(){
    if(window._renderFig&&window.renderMathFigure) return Promise.resolve();
    if(_figuresPromise) return _figuresPromise;
    _figuresPromise=new Promise(function(resolve,reject){
      var s=document.createElement('script');
      s.src='/js/figures.js?v=20261127a';
      s.onload=function(){ window._renderFig&&window.renderMathFigure?resolve():reject(new Error('figures.js did not register')); };
      s.onerror=function(){ _figuresPromise=null; reject(new Error('The figures could not load. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
    return _figuresPromise;
  };
  ['pointerdown','focusin'].forEach(function(ev){
    document.addEventListener(ev,function(e){
      if(!window._renderFig&&e.target&&e.target.closest&&e.target.closest('.ch-quiz-wrap, #cs-quiz-modal')) window._ensureFigures().catch(function(){});
    },true);
  });

  /* ===================== SHARED HELPERS ===================== */
  window._shuffle = function(arr, rng){var r=typeof rng==='function'?rng:Math.random;var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;};

  window._shuffleQ = function(q, rng){
    if(!q) return q;
    var choicesKey = q.choices ? 'choices' : (q.options ? 'options' : null);
    if(!choicesKey || !q[choicesKey] || q[choicesKey].length < 2) return q;
    var chArr = q[choicesKey];
    var joinedCh = chArr.map(function(c){ return String(c || ''); }).join(' | ');
    if(q.fixedChoices || q.isQC || q.topic_id === 'qud-compare' || /القيمة الأولى أكبر|العمود\s*[AB12١٢أب]\s*أكبر|Quantity A is greater|Column [AB12I] is greater|A is greater|All of the above|None of the above|Both [A-D] and [A-D]|جميع ما سبق|لا شيء مما سبق|المعطيات غير كافية|لا يمكن تحديده/i.test(joinedCh)){
      return Object.assign({}, q);
    }
    var answerKey = (typeof q.answer!=='undefined') ? 'answer' : (typeof q.ans!=='undefined' ? 'ans' : (typeof q.correct!=='undefined' ? 'correct' : null));
    var origAns = answerKey ? q[answerKey] : 0;
    if(typeof origAns !== 'number') return q;
    var order = window._shuffle(q[choicesKey].map(function(_,i){return i;}), rng);
    var copy = {};
    for(var k in q) if(Object.prototype.hasOwnProperty.call(q,k)) copy[k]=q[k];
    copy[choicesKey] = order.map(function(i){return q[choicesKey][i];});
    if(Array.isArray(q.choices_ar) && q.choices_ar.length === q[choicesKey].length) copy.choices_ar = order.map(function(i){return q.choices_ar[i];});
    var newAns = order.indexOf(origAns);
    if(answerKey) copy[answerKey] = newAns;
    if(typeof q.answer!=='undefined') copy.answer = newAns;
    if(typeof q.ans!=='undefined') copy.ans = newAns;
    return copy;
  };

  /* ===================== FULL EXAM GENERATOR LAZY LOADER ===================== */
  var _bankExamPromise=null;
  function _loadBankExam(){
    if(window.CSBankExam) return Promise.resolve();
    if(_bankExamPromise) return _bankExamPromise;
    _bankExamPromise=new Promise(function(resolve,reject){
      var s=document.createElement('script');
      s.src='/js/bank-exam.js';
      s.onload=function(){ window.CSBankExam?resolve():reject(new Error('bank-exam.js did not register')); };
      s.onerror=function(){ _bankExamPromise=null; reject(new Error('The exam generator could not load. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
    return _bankExamPromise;
  }
  window._ensureBankExam=function(){ return Promise.all([_loadBankExam(),window._ensureFigures()]).then(function(){}); };
  ['pointerdown','focusin'].forEach(function(ev){
    document.addEventListener(ev,function(e){
      if(!window.CSBankExam&&e.target&&e.target.closest&&e.target.closest('.testgen')) window._ensureBankExam().catch(function(){});
    },true);
  });
  window.genFullExam=function(btn,examName,viewId,sectionTitles,qPerSection){
    if(typeof window._csGenFullExamAIHook === 'function'){
      var hooked = window._csGenFullExamAIHook(btn,examName,viewId,sectionTitles,qPerSection);
      if(hooked !== undefined){
        return Promise.resolve(hooked).then(function(res){
          document.dispatchEvent(new CustomEvent('clipsat:full-exam-ready',{detail:{btn:btn,viewId:viewId}}));
          return res;
        });
      }
    }
    var self=this, args=arguments;
    return window._ensureBankExam().then(function(){
      var r = window.CSBankExam.genFullExam.apply(self,args);
      return Promise.resolve(r).then(function(val){
        document.dispatchEvent(new CustomEvent('clipsat:full-exam-ready',{detail:{btn:btn,viewId:viewId}}));
        return val;
      });
    },function(err){
      var box=btn&&btn.closest&&btn.closest('.testgen'), out=box&&box.querySelector('.tg-out');
      if(out){ out.innerHTML=''; var p=document.createElement('p'); p.className='tg-empty'; p.style.color='#dc2626'; p.textContent=err.message; out.appendChild(p); }
    });
  };
})();
