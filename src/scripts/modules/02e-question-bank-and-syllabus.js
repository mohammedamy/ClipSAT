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
    calculus:1, algebra:1, apab:1, apbc:1, igcse:1, alg2:1, geo:1,
    qudrat:1, tahsili:1, tahphys:1, tahchem:1, tahbio:1, sat:1, act:1, aslevel:1, a2level:1,
    sat:1, satrw:1, act:1, acter:1, aslevel:1, a2level:1, est:1, estlw:1, est2:1, est2l2:1, est2phys:1, est2chem:1, est2bio:1, act2:1, act2l2:1, act2phys:1, act2chem:1, act2bio:1, gmat:1, gmatdi:1, gmatvr:1,
    appc:1, apstats:1, ibsl:1, ibhl:1, linalg:1, mvc:1, odes:1,
    addmath:1, mathai:1, edexcel:1, pgat:1, pgatv:1, qudratv:1, gaten:1, olympiad:1, satrw:1, acter:1, estlw:1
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

  /* ── Register all exam track syllabus maps ── */
  (function(){
    var R=window.SM.register.bind(window.SM);

    R({viewId:'sat', name:'Digital SAT Math', topics:[
      {id:'sat-algebra',   label:'Algebra',                    tags:['linear','inequality','system','slope'],        examWeight:35, chapterId:'sat-linear'},
      {id:'sat-advanced',  label:'Advanced Math',              tags:['quadratic','polynomial','rational','radical'],  examWeight:35, chapterId:'sat-quad'},
      {id:'sat-problem',   label:'Problem-Solving & Data',     tags:['ratio','percent','statistics','data'],          examWeight:15, chapterId:'sat-data'},
      {id:'sat-geometry',  label:'Geometry & Trigonometry',    tags:['circle','triangle','trig','geometry'],          examWeight:15, chapterId:'sat-geo'}
    ]});

    R({viewId:'est', name:'EST I Math', topics:[
      {id:'est-number',    label:'Number & Operations',        tags:['number','integer','fraction'],                  examWeight:20, chapterId:'est-about'},
      {id:'est-algebra',   label:'Algebra',                    tags:['linear','quadratic','equation'],                examWeight:30, chapterId:'est-algebra'},
      {id:'est-functions', label:'Functions',                  tags:['function','domain','range','composite'],        examWeight:25, chapterId:'est-functions'},
      {id:'est-geometry',  label:'Geometry & Measurement',     tags:['geometry','area','volume','trig'],              examWeight:25, chapterId:'est-geometry'}
    ]});

    R({viewId:'act', name:'ACT Math', topics:[
      {id:'act-prepre',    label:'Preparing for HS Math',      tags:['number','fraction','integer'],                  examWeight:20, chapterId:'act-numbers'},
      {id:'act-essential', label:'Essential Skills',           tags:['ratio','percent','proportion'],                  examWeight:15, chapterId:'act-about'},
      {id:'act-algebra',   label:'Algebra',                    tags:['linear','quadratic','polynomial'],              examWeight:15, chapterId:'act-algebra'},
      {id:'act-functions', label:'Functions',                  tags:['function','exponential','logarithm'],           examWeight:15, chapterId:'act-functions'},
      {id:'act-geometry',  label:'Geometry',                   tags:['geometry','circle','triangle'],                 examWeight:20, chapterId:'act-planegeo'},
      {id:'act-stats',     label:'Statistics & Probability',   tags:['statistics','probability','data'],              examWeight:15, chapterId:'act-stats'}
    ]});

    R({viewId:'igcse', name:'Cambridge IGCSE 0580', topics:[
      {id:'igcse-number',  label:'Number',                     tags:['number','fraction','percentage','ratio'],       examWeight:30, chapterId:'ig-number'},
      {id:'igcse-algebra', label:'Algebra & Graphs',           tags:['algebra','quadratic','function','graph'],       examWeight:30, chapterId:'ig-algebra'},
      {id:'igcse-geometry',label:'Geometry',                   tags:['geometry','circle','angle','construction'],     examWeight:20, chapterId:'ig-geometry'},
      {id:'igcse-stats',   label:'Statistics & Probability',   tags:['statistics','probability','data'],              examWeight:20, chapterId:'ig-stats'}
    ]});

    R({viewId:'aslevel', name:'Cambridge AS Level 9709', topics:[
      {id:'as-pure1',      label:'Pure Mathematics 1',         tags:['functions','coordinate','sequence','trig','calculus'],  examWeight:40, chapterId:'as-algebra'},
      {id:'as-mech',       label:'Mechanics',                  tags:['forces','kinematics','newton','energy'],               examWeight:30, chapterId:'as-mechanics'},
      {id:'as-stats',      label:'Statistics',                 tags:['probability','distribution','binomial','normal'],      examWeight:30, chapterId:'as-stats'}
    ]});

    R({viewId:'a2level', name:'Cambridge A2 Level 9709', topics:[
      {id:'a2-pure3',      label:'Pure Mathematics 3',         tags:['complex','differential','integration','vector'],       examWeight:40, chapterId:'a2l-functions'},
      {id:'a2-mech',       label:'Mechanics',                  tags:['circular','momentum','rigid'],                         examWeight:30, chapterId:'a2l-mechanics'},
      {id:'a2-stats',      label:'Statistics',                 tags:['poisson','hypothesis','chi','regression'],             examWeight:30, chapterId:'a2l-poisson'}
    ]});

    R({viewId:'ibsl', name:'IB DP Mathematics SL (AA & AI)', topics:[
      {id:'ibsl-t1',       label:'Topic 1: Number & Algebra',          tags:['sequences','binomial','logarithm','amortization','proof'],      examWeight:14, chapterId:'ibsl-t1'},
      {id:'ibsl-t2',       label:'Topic 2: Functions',                 tags:['function','inverse','exponential','quadratic','modelling'],     examWeight:16, chapterId:'ibsl-t2'},
      {id:'ibsl-t3',       label:'Topic 3: Geometry & Trigonometry',   tags:['circle','trig','sine-rule','cosine-rule','voronoi'],            examWeight:16, chapterId:'ibsl-t3'},
      {id:'ibsl-t4',       label:'Topic 4: Statistics & Probability',  tags:['statistics','normal','binomial','regression','conditional'],    examWeight:18, chapterId:'ibsl-t4'},
      {id:'ibsl-t5',       label:'Topic 5: Calculus',                  tags:['derivative','integral','kinematics','optimization','trapezoid'],examWeight:18, chapterId:'ibsl-t5'},
      {id:'ibsl-ai',       label:'AI SL Extensions (Voronoi, Chi-Sq & t-Test)', tags:['voronoi','chi-squared','t-test','spearman'],          examWeight:9,  chapterId:'ibsl-ai'},
      {id:'ibsl-aa',       label:'AA SL Analytical Proofs, Exact Trig & Kinematics', tags:['binomial','proof','exact-trig','kinematics'],    examWeight:9,  chapterId:'ibsl-aa'}
    ]});

    R({viewId:'ibhl', name:'IB DP Mathematics HL (AA & AI)', topics:[
      {id:'ibhl-t1',       label:'Topic 1: Number & Algebra (Complex & Matrices)', tags:['complex','induction','de-moivre','matrix','eigenvalue'], examWeight:15, chapterId:'ibhl-t1'},
      {id:'ibhl-t2',       label:'Topic 2: Functions (Polynomials & Rational)',    tags:['rational','odd-even','transformation','vieta','modulus'],examWeight:13, chapterId:'ibhl-t2'},
      {id:'ibhl-t3',       label:'Topic 3: Geometry, Trig & 3D Vectors',           tags:['vector3d','planes','cross-product','trig-identities'],  examWeight:15, chapterId:'ibhl-t3'},
      {id:'ibhl-t4',       label:'Topic 4: Statistics & Probability Distributions',tags:['bayes','continuous-rv','poisson','chi-squared'],        examWeight:15, chapterId:'ibhl-t4'},
      {id:'ibhl-t5',       label:'Topic 5: HL Calculus & Differential Equations',  tags:['limits','differential-equations','maclaurin','euler'],  examWeight:22, chapterId:'ibhl-t5'},
      {id:'ibhl-aa',       label:'AA HL Deep Dive (Proofs, Series & ODEs)',        tags:['induction','maclaurin','integrating-factor'],           examWeight:10, chapterId:'ibhl-aa'},
      {id:'ibhl-aihl',     label:'AI HL Extensions (Graph Theory, Phase Portraits & Markov)', tags:['graph-theory','markov','coupled-ode','phase-portrait'], examWeight:10, chapterId:'ibhl-aihl'}
    ]});

    R({viewId:'appc', name:'AP Precalculus', topics:[
      {id:'appc-u1',       label:'Polynomial & Rational Functions',  tags:['polynomial','rational','rate-of-change'],        examWeight:18, chapterId:'appc-u1'},
      {id:'appc-u1b',      label:'Rational Asymptotes & Polynomial Inequalities', tags:['asymptote','end-behavior','inequality'], examWeight:14, chapterId:'appc-u1b'},
      {id:'appc-u2',       label:'Exponential & Logarithmic',        tags:['exponential','logarithm','half-life'],           examWeight:16, chapterId:'appc-u2'},
      {id:'appc-u2b',      label:'Logarithmic Modeling & Semi-Log Linearization', tags:['semi-log','residual','logistic'],   examWeight:12, chapterId:'appc-u2b'},
      {id:'appc-u3',       label:'Trigonometric & Polar',            tags:['sinusoidal','polar','trig'],                     examWeight:16, chapterId:'appc-u3'},
      {id:'appc-u3b',      label:'Polar Roses, Limacons & Complex Polar Form', tags:['polar-graph','de-moivre','complex'],   examWeight:12, chapterId:'appc-u3b'},
      {id:'appc-u4',       label:'Functions Involving Parameters',   tags:['parametric','vector','implicit'],                examWeight:12, chapterId:'appc-u4'}
    ]});

    R({viewId:'apstats', name:'AP Statistics', topics:[
      {id:'aps-explore',   label:'Exploring One- & Two-Variable Data', tags:['distribution','summary','graph'],              examWeight:16, chapterId:'aps-u1'},
      {id:'aps-collect',   label:'Collecting Data (Sampling & Design)', tags:['sampling','experiment','bias'],               examWeight:12, chapterId:'aps-u2'},
      {id:'aps-prob',      label:'Probability & Random Variables',   tags:['probability','normal','binomial','geometric'],   examWeight:16, chapterId:'aps-u3'},
      {id:'aps-inference', label:'Sampling Distributions & CI',      tags:['confidence','sampling-distribution','clt'],      examWeight:14, chapterId:'aps-u4'},
      {id:'aps-u5',        label:'Inference for Categorical Data (Proportions)', tags:['z-test','proportion','p-value'],     examWeight:14, chapterId:'aps-u5'},
      {id:'aps-u6',        label:'Inference for Quantitative Data (Means)', tags:['t-test','paired','degrees-of-freedom'],   examWeight:14, chapterId:'aps-u6'},
      {id:'aps-u7',        label:'Chi-Square Tests & Inference for Slopes', tags:['chi-square','slope-inference','gof'],     examWeight:14, chapterId:'aps-u7'}
    ]});

    R({viewId:'qudrat', name:'Qudrat (GAT — قدرات كمي)', topics:[
      {id:'qud-arithmetic', label:'Arithmetic & Number Sense',         tags:['number','fraction','divisibility','lcm'],        examWeight:14, chapterId:'qud-arithmetic'},
      {id:'qud-ratio',      label:'Ratios, Proportions & Percentages', tags:['ratio','percent','zakat','discount'],            examWeight:12, chapterId:'qud-ratio'},
      {id:'qud-algebra',    label:'Algebra, Exponents & Radicals',     tags:['equation','inequality','exponent','radical'],    examWeight:14, chapterId:'qud-algebra'},
      {id:'qud-geometry',   label:'Geometry & Shaded Regions',         tags:['geometry','shaded','circle','triangle','area'],  examWeight:18, chapterId:'qud-geometry'},
      {id:'qud-word',       label:'Word Problems, Motion & Work',      tags:['motion','speed','work','age','mixture'],         examWeight:12, chapterId:'qud-word'},
      {id:'qud-compare',    label:'Quantitative Comparison (المقارنات)', tags:['comparison','compare','quantity'],              examWeight:12, chapterId:'qud-compare'},
      {id:'qud-patterns',   label:'Sequences, Clock Angles & Cycles',  tags:['pattern','sequence','clock','calendar'],         examWeight:6,  chapterId:'qud-patterns'},
      {id:'qud-data',       label:'Statistics, Pie/Bar Charts & Prob', tags:['statistics','probability','pie','bar','mean'],   examWeight:6,  chapterId:'qud-data'},
      {id:'qud-strategy',   label:'High-Speed Qiyas Shortcuts',        tags:['shortcut','backsolve','plug-in','mental'],       examWeight:6,  chapterId:'qud-about'}
    ]});

    R({viewId:'tahsili', name:'Tahsili (SAAT — تحصيلي رياضيات)', topics:[
      {id:'tah-logic',      label:'Y1: Logic, Reasoning & Proof',      tags:['logic','contrapositive','polygon','similarity'], examWeight:8,  chapterId:'tah-about'},
      {id:'tah-algebra',    label:'Y2: Matrices, Determinants & Complex', tags:['matrix','determinant','cramer','complex'],    examWeight:12, chapterId:'tah-algebra'},
      {id:'tah-functions',  label:'Y2/Y3: Polynomial, Rational & Inverse', tags:['polynomial','rational','asymptote','domain'],examWeight:10, chapterId:'tah-functions'},
      {id:'tah-sequences',  label:'Y2: Sequences, Series & Binomial',  tags:['arithmetic','geometric','infinite','binomial'],  examWeight:8,  chapterId:'tah-sequences'},
      {id:'tah-trig',       label:'Y2/Y3: Trigonometry & Identities',  tags:['trig','sine-law','cosine-law','double-angle'],   examWeight:10, chapterId:'tah-trig'},
      {id:'tah-geometry',   label:'Y1/Y3: Conic Sections, Vectors & Polar', tags:['conic','ellipse','hyperbola','vector','polar'],examWeight:14, chapterId:'tah-geometry'},
      {id:'tah-explog',     label:'Y3: Exponential & Logarithmic',     tags:['exponential','logarithm','change-of-base'],      examWeight:8,  chapterId:'tah-explog'},
      {id:'tah-calc1',      label:'Y3: Limits & Differential Calculus',tags:['limit','derivative','tangent','critical-point'], examWeight:12, chapterId:'tah-calc1'},
      {id:'tah-calc2',      label:'Y3: Integral Calculus & Area',      tags:['integral','antiderivative','area','ftc'],        examWeight:10, chapterId:'tah-calc2'},
      {id:'tah-stats',      label:'Y2/Y3: Probability & Normal Dist',  tags:['probability','conditional','binomial','normal'], examWeight:8,  chapterId:'tah-stats'}
    ]});

    R({viewId:'precalc', name:'Precalculus', topics:[
      {id:'pc-functions',  label:'Functions',                  tags:['function','composition','inverse'],                    examWeight:25, chapterId:'pc-rational'},
      {id:'pc-trig',       label:'Trigonometry',               tags:['trig','unit-circle','identities'],                    examWeight:30, chapterId:'pc-trig'},
      {id:'pc-advanced',   label:'Advanced Topics',            tags:['complex','polar','conics','vectors'],                  examWeight:45, chapterId:'pc-polar'}
    ]});

    R({viewId:'addmath', name:'Additional Mathematics', topics:[
      {id:'am-functions', label:'Functions & Quadratics', tags:['function','modulus','inverse','quadratic'], examWeight:25, chapterId:'am-functions-quadratics'},
      {id:'am-calc', label:'Calculus & Rates', tags:['differentiation','integration','rates','chain-rule'], examWeight:35, chapterId:'am-differentiation-rates'},
      {id:'am-trig', label:'Trigonometry & Circular Measure', tags:['radian','sector','trig','identity'], examWeight:20, chapterId:'am-trigonometry-circular'},
      {id:'am-vectors', label:'Vectors & Kinematics', tags:['vector','dot-product','kinematics','velocity'], examWeight:20, chapterId:'am-vectors-2d'}
    ]});

    R({viewId:'mathai', name:'Math for AI & Data Science', topics:[
      {id:'ai-vectors', label:'Vectors & Embeddings', tags:['vector','norm','embedding','cosine'], examWeight:25, chapterId:'ai-vectors-embeddings'},
      {id:'ai-matrices', label:'Matrices & Neural Layers', tags:['matrix','activation','relu','dense'], examWeight:25, chapterId:'ai-matrices-linear-layers'},
      {id:'ai-optimization', label:'Gradient Descent & Loss', tags:['gradient','loss','optimization','descent'], examWeight:25, chapterId:'ai-gradient-descent'},
      {id:'ai-probability', label:'Probability, Bayes & PCA', tags:['bayes','mle','regression','pca'], examWeight:25, chapterId:'ai-probability-bayes'}
    ]});

    R({viewId:'edexcel', name:'Pearson Edexcel IGCSE (4MA1 · 4XMA1 · 4MB1)', topics:[
      {id:'edx-foundation', label:'Foundation Core: Number, Ratio, Algebra, Geometry & Data', tags:['percentage','ratio','polygon','bearing','SOHCAHTOA'], examWeight:18, chapterId:'edx-foundation-core'},
      {id:'edx-number', label:'Number, Surds, Bounds & Set Theory', tags:['surds','bounds','sets','venn'], examWeight:14, chapterId:'edx-number-surds-sets'},
      {id:'edx-algebra', label:'Algebraic Fractions, Quadratics & Series', tags:['algebra','quadratic','functions','sequences'], examWeight:28, chapterId:'edx-algebra-quadratics'},
      {id:'edx-geometry', label:'Circle Theorems, 3D Trig & Vectors', tags:['circle','trigonometry','vectors','mensuration'], examWeight:22, chapterId:'edx-geometry-circles'},
      {id:'edx-calc-stats', label:'Differentiation, Kinematics & Histograms', tags:['differentiation','kinematics','histogram','probability'], examWeight:10, chapterId:'edx-calculus-kinematics'},
      {id:'edx-4mb1-matrices', label:'Matrices, Matrix Transformations & Factor Theorem (4MB1)', tags:['matrix','determinant','inverse','factor-theorem','4mb1'], examWeight:8, chapterId:'edx-matrices-factor-4mb1'}
    ]});

    R({viewId:'gaten', name:'English GAT & SAAT (Qiyas)', topics:[
      {id:'ge-gat-quant', label:'GAT Arithmetic Shortcuts, Ratios & Motion', tags:['arithmetic','ratios','work','motion'], examWeight:30, chapterId:'ge-arithmetic-shortcuts'},
      {id:'ge-gat-qc', label:'GAT Quantitative Comparisons & Data', tags:['comparison','geometry','statistics','counting'], examWeight:20, chapterId:'ge-quant-comparisons'},
      {id:'ge-saat-alg', label:'SAAT Logic, Matrices, Functions & Logs', tags:['matrices','complex','rational','logarithms'], examWeight:25, chapterId:'ge-saat-algebra-matrices'},
      {id:'ge-saat-calc', label:'SAAT Conics, Vectors & Calculus', tags:['conics','vectors','limits','derivatives','integrals'], examWeight:25, chapterId:'ge-saat-calculus'}
    ]});

    R({viewId:'olympiad', name:'Contest Math & Olympiad (NSMO & KAUST)', topics:[
      {id:'ol-alg-nt', label:'Olympiad Algebra, Vieta & Number Theory', tags:['vieta','inequalities','modular','diophantine'], examWeight:20, chapterId:'ol-algebraic-techniques'},
      {id:'ol-combo', label:'Bijective Counting, Recurrences & Probability', tags:['combinatorics','pigeonhole','recurrence','probability'], examWeight:15, chapterId:'ol-combinatorics-counting'},
      {id:'ol-geom', label:'Olympiad Circle Geometry, Ceva & Stewart', tags:['circles','power-of-point','ceva','stewart'], examWeight:15, chapterId:'ol-euclidean-circles'},
      {id:'ol-inv', label:'Invariants, Monovariants & Combinatorial Games', tags:['invariants','coloring','extremal','games'], examWeight:10, chapterId:'ol-invariants-extremal'},
      {id:'ol-nsmo', label:'NSMO of KSA (Mawhiba Stages 1–3 & IMO Pathway)', tags:['nsmo','mawhiba','lte','functional-equations'], examWeight:20, chapterId:'ol-nsmo-stage1-2'},
      {id:'ol-kaust', label:'KAUST Mathematics Competition (KMC & Academy)', tags:['kaust','kmc','roots-of-unity','relay','markov'], examWeight:20, chapterId:'ol-kaust-kmc-qualifier'}
    ]});

    R({viewId:'act2', name:'ACT Subject Test Math 1', topics:[
      {id:'act2-alg', label:'Algebra, Functions & Systems', tags:['algebra','quadratic','polynomial','system'], examWeight:40, chapterId:'act2-algebra'},
      {id:'act2-geo', label:'Plane, Coordinate & 3D Geometry', tags:['geometry','coordinate','circle','triangle'], examWeight:35, chapterId:'act2-planegeo'},
      {id:'act2-trig-stat', label:'Trigonometry, Statistics & Probability', tags:['trigonometry','statistics','probability'], examWeight:25, chapterId:'act2-trig'}
    ]});

    R({viewId:'gmat', name:'GMAT™ Focus Quantitative Reasoning', topics:[
      {id:'gmat-arith-pct', label:'Number Properties, Percents & Exponents', tags:['number-properties','percents','exponents','radicals'], examWeight:35, chapterId:'gmat-number-properties'},
      {id:'gmat-alg-ineq', label:'Linear & Quadratic Algebra, Inequalities & Absolute Value', tags:['algebra','inequalities','absolute-value'], examWeight:35, chapterId:'gmat-algebra-equations'},
      {id:'gmat-word-prob', label:'Word Problems, Functions, Counting & Probability', tags:['word-problems','rates','functions','combinatorics','probability'], examWeight:30, chapterId:'gmat-word-problems-sets'}
    ]});

    R({viewId:'gmatdi', name:'GMAT™ Focus Data Insights', topics:[
      {id:'gmatdi-ds', label:'Data Sufficiency (Algebra, Number Props & Word Problems)', tags:['data-sufficiency','algebra','number-properties','statistics'], examWeight:35, chapterId:'gmatdi-ds-algebra'},
      {id:'gmatdi-tab-gfx', label:'Table Analysis & Graphics Interpretation', tags:['table-analysis','graphics','charts'], examWeight:35, chapterId:'gmatdi-table-analysis'},
      {id:'gmatdi-tpa-msr', label:'Two-Part Analysis & Multi-Source Reasoning', tags:['two-part','msr','tradeoffs'], examWeight:30, chapterId:'gmatdi-two-part'}
    ]});

    R({viewId:'gmatvr', name:'GMAT™ Focus Verbal Reasoning', topics:[
      {id:'gmatvr-cr-core', label:'Critical Reasoning: Assumptions, Strengthen, Weaken & Evaluate', tags:['assumptions','strengthen','weaken','evaluate'], examWeight:45, chapterId:'gmatvr-cr-assumptions'},
      {id:'gmatvr-cr-logic', label:'Critical Reasoning: Structure, Boldface, Paradox & Flaws', tags:['boldface','paradox','flaws','inference'], examWeight:20, chapterId:'gmatvr-cr-paradox-flaws'},
      {id:'gmatvr-rc', label:'Reading Comprehension: Main Idea, Inference & Evidence', tags:['reading','main-idea','inference','structure'], examWeight:35, chapterId:'gmatvr-rc-main-purpose'}
    ]});

    R({viewId:'est2phys', name:'EST II Physics', topics:[
      {id:'est2phys-mech', label:'Mechanics, Dynamics & Energy', tags:['kinematics','dynamics','energy','momentum'], examWeight:38, chapterId:'est2phys-mechanics-kinematics'},
      {id:'est2phys-em-wv', label:'Waves, Optics, Electricity & Magnetism', tags:['waves','optics','circuits','magnetism'], examWeight:40, chapterId:'est2phys-electricity-circuits'},
      {id:'est2phys-th-md', label:'Thermal Fluids & Modern Physics', tags:['thermal','fluids','modern','nuclear'], examWeight:22, chapterId:'est2phys-thermal-fluids'}
    ]});

    R({viewId:'est2chem', name:'EST II Chemistry', topics:[
      {id:'est2chem-at-st', label:'Atomic Structure, Bonding, Stoichiometry & Gases', tags:['atomic','bonding','stoichiometry','gases'], examWeight:42, chapterId:'est2chem-atomic-periodic'},
      {id:'est2chem-eq-ac', label:'Thermochemistry, Kinetics & Acid-Base Equilibrium', tags:['thermochemistry','kinetics','equilibrium','acids'], examWeight:36, chapterId:'est2chem-equilibrium-acids-bases'},
      {id:'est2chem-rx-og', label:'Redox, Electrochemistry & Organic Chemistry', tags:['redox','electrochemistry','organic'], examWeight:22, chapterId:'est2chem-redox-electrochemistry'}
    ]});

    R({viewId:'est2bio', name:'EST II Biology', topics:[
      {id:'est2bio-cell-gn', label:'Cell Biochemistry, Energetics & Genetics', tags:['cells','enzymes','genetics','biotech'], examWeight:45, chapterId:'est2bio-cell-biochemistry'},
      {id:'est2bio-ev-ph', label:'Evolution, Physiology & Plant Systems', tags:['evolution','physiology','plants'], examWeight:35, chapterId:'est2bio-human-physiology'},
      {id:'est2bio-ecol', label:'Ecology, Population Dynamics & Behavior', tags:['ecology','populations','behavior'], examWeight:20, chapterId:'est2bio-ecology-behavior'}
    ]});

    R({viewId:'act2phys', name:'ACT 2 Physics', topics:[
      {id:'act2phys-mech', label:'Kinematics, Rotational Forces, Work & Waves', tags:['kinematics','rotational','energy','waves','optics'], examWeight:50, chapterId:'act2phys-kinematics-vectors'},
      {id:'act2phys-em-qm', label:'Electrostatics, Magnetism, Thermodynamics & Quantum', tags:['circuits','electromagnetism','thermodynamics','quantum'], examWeight:50, chapterId:'act2phys-electrostatics-dc'}
    ]});

    R({viewId:'act2chem', name:'ACT 2 Chemistry', topics:[
      {id:'act2chem-mat-rx', label:'Atomic Theory, Bonding, Stoichiometry & Solutions', tags:['matter','bonding','stoichiometry','gases'], examWeight:50, chapterId:'act2chem-matter-atomic-theory'},
      {id:'act2chem-eq-og', label:'Energetics, Equilibrium, Acid-Base Redox & Labs', tags:['kinetics','equilibrium','acids','organic','lab'], examWeight:50, chapterId:'act2chem-chemical-equilibrium'}
    ]});

    R({viewId:'act2bio', name:'ACT 2 Biology', topics:[
      {id:'act2bio-cell-gn', label:'Biochemistry, Respiration, Inheritance & Gene Expression', tags:['biochemistry','respiration','mendelian','dna'], examWeight:50, chapterId:'act2bio-biochemistry-cells'},
      {id:'act2bio-sys-ec', label:'Evolution, Organ Systems, Botany & Ecosystems', tags:['evolution','homeostasis','botany','ecosystems'], examWeight:50, chapterId:'act2bio-organ-systems-homeostasis'}
    ]});

    R({viewId:'pgat', name:'Post-Graduate Qudrat (PGAT · قدرات الجامعيين)', topics:[
      {id:'pgat-arith-alg', label:'Arithmetic, Ratios, Algebra & Mental Speed', tags:['arithmetic','ratios','work','motion','exponents','surds'], examWeight:25, chapterId:'pgat-arithmetic-ratios'},
      {id:'pgat-qc', label:'Graduate Quantitative Comparisons (المقارنات الكمية)', tags:['comparison','qc','inequalities','powers'], examWeight:28, chapterId:'pgat-quant-comparisons'},
      {id:'pgat-logic-seq', label:'Deductive Logic, Syllogisms, Sequences & Matrices', tags:['logic','syllogism','venn','sequences','matrices'], examWeight:27, chapterId:'pgat-logic-deduction'},
      {id:'pgat-spatial-data', label:'Spatial Geometry, Cube Nets & Data Analysis', tags:['spatial','cube-net','geometry','statistics','probability'], examWeight:20, chapterId:'pgat-geometry-spatial'}
    ]});

    R({viewId:'satrw', name:'Digital SAT Reading & Writing', topics:[
      {id:'satrw-craft', label:'Words in Context & Structure/Purpose', tags:['vocabulary','structure','cross-text'], examWeight:28, chapterId:'satrw-words-context'},
      {id:'satrw-info', label:'Central Ideas, Evidence & Inferences', tags:['central-idea','evidence','charts'], examWeight:26, chapterId:'satrw-central-ideas'},
      {id:'satrw-conv', label:'Standard English Conventions', tags:['boundaries','semicolons','verbs','modifiers'], examWeight:26, chapterId:'satrw-conventions-bounds'},
      {id:'satrw-expr', label:'Expression: Transitions & Synthesis', tags:['transitions','synthesis'], examWeight:20, chapterId:'satrw-rhetorical-trans'}
    ]});

    R({viewId:'acter', name:'ACT English & Reading', topics:[
      {id:'acter-eng', label:'Sentence Structure, Punctuation & Style', tags:['clauses','commas','conciseness','organization'], examWeight:58, chapterId:'acter-sentence-struct'},
      {id:'acter-read', label:'Key Ideas, Craft, POV & Paired Texts', tags:['reading','tone','pov','paired-passages'], examWeight:42, chapterId:'acter-key-ideas'}
    ]});

    R({viewId:'estlw', name:'EST I Literacy (Reading & Writing)', topics:[
      {id:'estlw-lit1', label:'Literacy I: Reading, Coupled Evidence & Charts', tags:['reading','evidence','rhetoric','paired'], examWeight:54, chapterId:'estlw-reading-ideas'},
      {id:'estlw-lit2', label:'Literacy II: Expression, Concord & Punctuation', tags:['transitions','agreement','punctuation'], examWeight:46, chapterId:'estlw-writing-expression'}
    ]});

    R({viewId:'qudratv', name:'GAT Qudrat Verbal (القدرات اللفظي)', topics:[
      {id:'qudv-an-cp', label:'Verbal Analogies & Completion', tags:['analogies','completion'], examWeight:35, chapterId:'qudv-analogies'},
      {id:'qudv-cx-od', label:'Contextual Error & Odd-One-Out', tags:['contextual-error','odd-word'], examWeight:25, chapterId:'qudv-context-error'},
      {id:'qudv-rd', label:'Reading Comprehension Passages', tags:['reading'], examWeight:25, chapterId:'qudv-reading-comp'},
      {id:'qudv-ct-rv', label:'Hijri Centuries & Root Synthesis', tags:['centuries','review'], examWeight:15, chapterId:'qudv-centuries-dates'}
    ]});

    R({viewId:'pgatv', name:'PGAT Verbal & Critical (قدرات الجامعيين اللفظي)', topics:[
      {id:'pgatv-an-cp', label:'Graduate Analogies & Completion', tags:['analogies','completion'], examWeight:25, chapterId:'pgatv-analogies'},
      {id:'pgatv-cx-od', label:'Scholarly Context Error & Outliers', tags:['contextual-error','odd-word'], examWeight:20, chapterId:'pgatv-context-error'},
      {id:'pgatv-rd', label:'Deep Research Reading Comprehension', tags:['reading'], examWeight:25, chapterId:'pgatv-reading-comp'},
      {id:'pgatv-cr-dd', label:'Critical Reasoning & Deduction', tags:['critical-reasoning','deduction'], examWeight:30, chapterId:'pgatv-critical-arg'}
    ]});

    R({viewId:'tahphys', name:'SAAT Tahsili Physics (الفيزياء — التحصيلي)', topics:[
      {id:'tphy-mech', label:'Kinematics, Newton Laws & Energy', tags:['kinematics','forces','energy','momentum'], examWeight:40, chapterId:'tphy-kinematics'},
      {id:'tphy-th-wv', label:'Fluids, Thermo, Waves & Optics', tags:['thermo','optics','waves','sound'], examWeight:25, chapterId:'tphy-waves'},
      {id:'tphy-em-md', label:'Electrostatics, Circuits & Nuclear', tags:['electrostatics','circuits','nuclear','quantum'], examWeight:35, chapterId:'tphy-circuits'}
    ]});

    R({viewId:'tahchem', name:'SAAT Tahsili Chemistry (الكيمياء — التحصيلي)', topics:[
      {id:'tche-at-st', label:'Atomic Trends, Bonding & Stoichiometry', tags:['atomic','bonding','vsepr','mole'], examWeight:38, chapterId:'tche-atomic'},
      {id:'tche-gs-eq', label:'Gases, Solutions, Thermo & Equilibrium', tags:['gases','molarity','equilibrium','kinetics'], examWeight:30, chapterId:'tche-gases'},
      {id:'tche-ac-og', label:'Acids/pH, Redox Cells & Organic', tags:['acids','ph','redox','organic'], examWeight:32, chapterId:'tche-organic'}
    ]});

    R({viewId:'tahbio', name:'SAAT Tahsili Biology (الأحياء — التحصيلي)', topics:[
      {id:'tbio-cl-gn', label:'Cell Transport, Bioenergetics & Genetics', tags:['cells','osmosis','atp','dna'], examWeight:38, chapterId:'tbio-cells'},
      {id:'tbio-tx-pl', label:'Microbes Taxonomy, Plants & Zoology', tags:['taxonomy','viruses','plants','animals'], examWeight:32, chapterId:'tbio-microbes'},
      {id:'tbio-hm-ec', label:'Human Physiology, Immunity & Ecology', tags:['human','immunity','ecology','biomes'], examWeight:30, chapterId:'tbio-human'}
    ]});

    R({viewId:'act2l2', name:'ACT Subject Test Math 2', topics:[
      {id:'act2l2-alg', label:'Complex Numbers, Matrices & Sequences', tags:['complex','matrix','vector','sequence'], examWeight:30, chapterId:'act2l2-complex'},
      {id:'act2l2-fn-trig', label:'Advanced Functions, Trig & Polar', tags:['functions','trigonometry','polar','limits'], examWeight:35, chapterId:'act2l2-trig-polar'},
      {id:'act2l2-conic-stat', label:'Conic Sections, 3D Geometry & Statistics', tags:['conics','3d-geometry','probability','regression'], examWeight:35, chapterId:'act2l2-conics-3d-stats'}
    ]});

    R({viewId:'est2', name:'EST II Math Level 1', topics:[
      {id:'est2-alg', label:'Algebra & Functions', tags:['algebra','functions','polynomial','system'], examWeight:42, chapterId:'est2-algebra'},
      {id:'est2-geo', label:'Coordinate, Plane & Solid Geometry', tags:['geometry','coordinate','solid','trig'], examWeight:36, chapterId:'est2-geometry'},
      {id:'est2-stat', label:'Statistics, Counting & Probability', tags:['statistics','probability','counting'], examWeight:22, chapterId:'est2-stats'}
    ]});

    R({viewId:'est2l2', name:'EST II Math Level 2', topics:[
      {id:'est2l2-alg', label:'Complex Numbers, Sequences & Functions', tags:['complex','sequence','functions','matrix'], examWeight:38, chapterId:'est2l2-complex'},
      {id:'est2l2-calc-stat', label:'Limits, Probability & Normal Distribution', tags:['limits','calculus','probability','statistics'], examWeight:32, chapterId:'est2l2-intro-calculus'},
      {id:'est2l2-trig-conic', label:'Trigonometry, Polar & Conic Sections', tags:['trigonometry','polar','conics','vectors'], examWeight:30, chapterId:'est2l2-trig-polar-conics'}
    ]});

    R({viewId:'apab', name:'AP Calculus AB', topics:[
      {id:'apab-lim', label:'Limits & Continuity', tags:['limits','continuity','ivt'], examWeight:12, chapterId:'apab-u1'},
      {id:'apab-diff', label:'Differentiation & Applications', tags:['derivative','chain-rule','implicit','optimization','related-rates'], examWeight:43, chapterId:'apab-u2'},
      {id:'apab-int', label:'Integration, Differential Equations & Accumulation', tags:['integral','ftc','ode','area','volume'], examWeight:45, chapterId:'apab-u6'}
    ]});

    R({viewId:'apbc', name:'AP Calculus BC', topics:[
      {id:'apbc-int', label:'Advanced Integration & Logistic ODEs', tags:['ibp','partial-fractions','improper','logistic','euler'], examWeight:35, chapterId:'apbc-c1'},
      {id:'apbc-param', label:'Parametric, Polar & Vector Calculus', tags:['parametric','polar','vector','arc-length'], examWeight:30, chapterId:'apbc-c3'},
      {id:'apbc-series', label:'Infinite Sequences, Taylor & Maclaurin Series', tags:['series','convergence','taylor','maclaurin','lagrange'], examWeight:35, chapterId:'apbc-c6'}
    ]});

    R({viewId:'algebra', name:'Algebra I', topics:[
      {id:'alg1-lin', label:'Linear Equations, Inequalities & Systems', tags:['linear','inequality','system','slope'], examWeight:40, chapterId:'ag-linear'},
      {id:'alg1-quad', label:'Polynomials, Factoring & Quadratics', tags:['polynomial','factoring','quadratic','discriminant'], examWeight:35, chapterId:'ag-quadratics'},
      {id:'alg1-exp', label:'Exponents, Radicals & Data', tags:['exponent','radical','rational','statistics'], examWeight:25, chapterId:'ag-exponents'}
    ]});

    R({viewId:'geo', name:'Euclidean & Coordinate Geometry', topics:[
      {id:'geo-tri', label:'Congruence, Similarity & Right Triangles', tags:['triangle','congruence','similarity','pythagorean','trig'], examWeight:40, chapterId:'geo-triangles'},
      {id:'geo-circ', label:'Polygons, Circles & Arc/Sector Measure', tags:['polygon','circle','chord','tangent','sector'], examWeight:35, chapterId:'geo-circles'},
      {id:'geo-3d', label:'Coordinate Geometry, Transformations & 3D Solids', tags:['coordinate','transformation','volume','surface-area'], examWeight:25, chapterId:'geo-solids'}
    ]});

    R({viewId:'alg2', name:'Algebra II', topics:[
      {id:'alg2-poly', label:'Polynomial, Rational & Radical Functions', tags:['polynomial','rational','radical','complex'], examWeight:40, chapterId:'a2-polynomials'},
      {id:'alg2-exp', label:'Exponential, Logarithmic & Sequences', tags:['exponential','logarithm','sequence','series'], examWeight:30, chapterId:'a2-exponential'},
      {id:'alg2-trig', label:'Trigonometry, Conics, Matrices & Probability', tags:['trigonometry','conics','matrices','probability'], examWeight:30, chapterId:'a2-trig'}
    ]});

    R({viewId:'calculus', name:'University Calculus I–II', topics:[
      {id:'calc-diff', label:'Limits, Derivatives & Applications', tags:['limit','derivative','optimization','related-rates'], examWeight:35, chapterId:'ch-derivatives'},
      {id:'calc-int', label:'Definite/Indefinite Integrals & Applications', tags:['integral','ftc','volume','techniques'], examWeight:35, chapterId:'ch-integrals'},
      {id:'calc-series', label:'Infinite Series, Parametric/Polar & ODEs', tags:['series','taylor','parametric','polar','ode'], examWeight:30, chapterId:'ch-series'}
    ]});

    R({viewId:'linalg', name:'Linear Algebra', topics:[
      {id:'la-sys', label:'Vectors, Linear Systems, RREF & Matrices', tags:['vector','rref','matrix','inverse','determinant'], examWeight:35, chapterId:'la-systems'},
      {id:'la-sub', label:'Vector Spaces, Subspaces & Linear Transformations', tags:['subspace','basis','dimension','rank-nullity','transformation'], examWeight:30, chapterId:'la-vectorspaces'},
      {id:'la-eig', label:'Eigenvalues, Diagonalization, Orthogonality & SVD', tags:['eigenvalue','eigenvector','gram-schmidt','least-squares'], examWeight:35, chapterId:'la-eigen'}
    ]});

    R({viewId:'mvc', name:'Multivariable Calculus', topics:[
      {id:'mvc-diff', label:'Partial Derivatives, Gradients & Lagrange Multipliers', tags:['partial','gradient','directional','hessian','lagrange'], examWeight:35, chapterId:'mvc-partials'},
      {id:'mvc-mult', label:'Double & Triple Integrals (Polar, Cylindrical, Spherical)', tags:['double-integral','triple-integral','jacobian','spherical'], examWeight:30, chapterId:'mvc-double-integrals'},
      {id:'mvc-vec', label:'Vector Fields, Line/Surface Integrals, Green, Stokes & Divergence', tags:['line-integral','greens-theorem','stokes','divergence'], examWeight:35, chapterId:'mvc-surface-divergence-stokes'}
    ]});

    R({viewId:'odes', name:'Differential Equations', topics:[
      {id:'ode-1st', label:'First-Order Separable, Linear & Exact ODEs', tags:['separable','integrating-factor','exact','autonomous'], examWeight:25, chapterId:'ode-separable'},
      {id:'ode-2nd', label:'Second-Order Linear ODEs, Resonance & Variation of Parameters', tags:['characteristic','undetermined','variation-of-parameters','wronskian'], examWeight:30, chapterId:'ode-second-order'},
      {id:'ode-adv', label:'Laplace Transforms, Linear Systems, Series & Numerical ODEs', tags:['laplace','phase-plane','power-series','runge-kutta'], examWeight:45, chapterId:'ode-laplace-transforms'}
    ]});
  }());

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
      if(!window._renderFig&&e.target&&e.target.closest&&e.target.closest('.ch-quiz-wrap')) window._ensureFigures().catch(function(){});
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
