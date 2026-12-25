(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════════════════════
     CLIP-SAT COMPUTER-BASED TESTING (CBT) EXAM SIMULATOR
     Authentic testing environment for Digital SAT, Qiyas (GAT/SAAT),
     ACT, EST, Cambridge IGCSE / A-Level, AP, and IB Mathematics.
     Features: Single-question flow, Question Navigator Palette,
     Mark for Review, Pre-Submission Review Screen, Scaled Score Engine,
     and Deep Domain Diagnostics.
     ═══════════════════════════════════════════════════════════════════ */

  var _tmr = null, _secs = 0, _totalSecs = 0;
  var _trackId = '', _pidx = 0;
  var _paper = null;
  var _pool = [];
  var _poolMeta = [];
  var _curIdx = 0;
  var _answers = {}; // qIndex -> string or choice index
  var _flags = {}; // qIndex -> bool
  var _viewMode = 'cbt'; // 'cbt' (single question) or 'all' (stacked review)
  var _isSubmitted = false;
  var _cbtPracticeMode = false;
  var _checkedItems = {};
  var _unansweredCheckWarnIdx = -1;
  var _lastDownloadArgs = null;
  var _lastCustomCBTConfig = null;
  var _cbtFitRaf = 0;
  var _cbtFitTimers = [];
  var _cbtFitResizeBound = false;
  var _satFullPool = [];
  var _satAdaptiveState = null;
  var _satBankState = null;
  var _satBankIndexCache = {};
  var _satBankShardCache = {};
  var _bookBankState = null;
  var _bookBankIndexCache = {};
  var _bookBankShardCache = {};

  function _cbtIsAr() {
    if (window.i18n && typeof window.i18n.getLocale === 'function') return window.i18n.getLocale() === 'ar';
    return Boolean(document.documentElement && document.documentElement.dir === 'rtl');
  }

  function _isTestingMode() {
    if (_paper && _paper.isSatBank) {
      return Boolean(_satBankState && _satBankState.mode === 'module');
    }
    if (_paper && _paper.isBookBank) {
      return Boolean(_bookBankState && _bookBankState.mode === 'timed');
    }
    return !_cbtPracticeMode;
  }

  function _isVirtualizedStandardCBT() {
    if (_isSubmitted || (_paper && (_paper.isSatBank || _paper.isBookBank))) return false;
    if (_viewMode !== 'cbt') return false;
    return Boolean(window.STANDALONE_ANDROID) || (_pool && _pool.length > 65);
  }

  function _findPaperIndex(trackId, predicate, fallbackIdx) {
    var list = PAPERS[trackId] || [];
    for (var i = 0; i < list.length; i++) {
      if (predicate(list[i], i)) return i;
    }
    return fallbackIdx || 0;
  }

  function _cbtScaleCrop(cropObj, kind) {
    var w = (cropObj && +cropObj.w > 0) ? +cropObj.w : 120;
    var h = (cropObj && +cropObj.h > 0) ? +cropObj.h : 24;
    var s = 1;
    if (kind === 'diagram') {
      s = Math.min(1, 460 / w, 310 / h);
      if (w < 460 && h < 310) s = Math.min(1.15, 420 / w, 290 / h);
    } else if (kind === 'stem') {
      s = Math.min(1.68, 940 / w, h > 160 ? Math.max(1.28, 410 / h) : 1.68);
    } else if (kind === 'choice') {
      s = Math.min(1.65, 460 / w, h > 65 ? Math.max(1.25, 155 / h) : 1.65);
    } else {
      s = Math.min(1.58, 900 / w);
    }
    return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
  }

  function _satBankBaseUrls(bankTrack) {
    var tr = bankTrack === 'satrw' ? 'satrw' : 'sat';
    var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    var localBase = (cdnPrefix ? (cdnPrefix + '/downloads/' + tr + '/bank-packs/') : ('/downloads/' + tr + '/bank-packs/'));
    if (window.STANDALONE_ANDROID) return [localBase];
    var isProdNoCdn = !cdnPrefix && typeof location !== 'undefined' && /(?:^|\.)(?:clipsat\.org|github\.io)$/i.test(location.hostname || '');
    var rawBase = 'https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + tr + '/bank-packs/';
    return isProdNoCdn ? [rawBase, localBase] : [localBase, rawBase];
  }

  function _fetchSatBankJson(relPath, bankTrack) {
    var urls = _satBankBaseUrls(bankTrack);
    function tryIdx(idx) {
      return fetch(urls[idx] + relPath).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(function (err) {
        if (idx + 1 < urls.length) return tryIdx(idx + 1);
        throw err;
      });
    }
    return tryIdx(0);
  }

  function _loadSatBankIndex(tier, bankTrack) {
    var tr = bankTrack === 'satrw' ? 'satrw' : 'sat';
    var key = tr + ':' + tier;
    if (_satBankIndexCache[key]) return Promise.resolve(_satBankIndexCache[key]);
    return _fetchSatBankJson('cbt/' + tier + '-index.json', tr).then(function (data) {
      _satBankIndexCache[key] = data;
      return data;
    });
  }

  function _loadSatBankShard(tier, shardId, bankTrack) {
    var tr = bankTrack === 'satrw' ? 'satrw' : 'sat';
    var pad = shardId < 10 ? ('0' + shardId) : String(shardId);
    var key = tr + ':' + tier + '-' + pad;
    if (_satBankShardCache[key]) return Promise.resolve(_satBankShardCache[key]);
    return _fetchSatBankJson('cbt/' + tier + '-' + pad + '.json', tr).then(function (data) {
      _satBankShardCache[key] = data;
      return data;
    });
  }

  function _saveSatBankProgress() {
    if (!_satBankState || _satBankState.mode !== 'full') return;
    var tr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    try {
      localStorage.setItem('clipsat_' + tr + '_bank_v1_' + _satBankState.tier, JSON.stringify({
        answers: _satBankState.fullAnswers || {},
        checked: _satBankState.fullChecked || {},
        flags: _satBankState.fullFlags || {},
        domainFilter: _satBankState.domainFilter || 'all',
        lastOrigIdx: (_pool[_curIdx] && typeof _pool[_curIdx].origIdx === 'number') ? _pool[_curIdx].origIdx : 0
      }));
    } catch (_e) { }
  }

  function _loadSatBankProgress(tier, bankTrack) {
    var tr = bankTrack === 'satrw' ? 'satrw' : 'sat';
    try {
      var raw = localStorage.getItem('clipsat_' + tr + '_bank_v1_' + tier);
      if (raw) return JSON.parse(raw);
    } catch (_e) { }
    return null;
  }

  function _syncFullStateFromActive() {
    if (!_satBankState || _satBankState.mode !== 'full') return;
    _satBankState.fullAnswers = _satBankState.fullAnswers || {};
    _satBankState.fullFlags = _satBankState.fullFlags || {};
    _satBankState.fullChecked = _satBankState.fullChecked || {};
    for (var i = 0; i < _pool.length; i++) {
      var oid = _pool[i].origIdx;
      if (_answers[i] !== undefined && _answers[i] !== null && String(_answers[i]).trim() !== '') {
        _satBankState.fullAnswers[oid] = _answers[i];
      } else {
        delete _satBankState.fullAnswers[oid];
      }
      if (_flags[i]) _satBankState.fullFlags[oid] = true;
      else delete _satBankState.fullFlags[oid];
    }
  }

  /* ── WP-42: 3PL IRT & 2-Stage Adaptive Digital SAT Engine ────────────── */
  var _SAT_DOMAIN_QUOTAS = [
    { name: 'Algebra', count: 8 },
    { name: 'Advanced Math', count: 8 },
    { name: 'Problem-Solving and Data Analysis', count: 3 },
    { name: 'Geometry and Trigonometry', count: 3 }
  ];

  function _getItemIRT(q) {
    if (q && q.irt && typeof q.irt.a === 'number' && typeof q.irt.b === 'number') {
      return { a: q.irt.a, b: q.irt.b, c: typeof q.irt.c === 'number' ? q.irt.c : (q.type === 'mcq' ? 0.25 : 0) };
    }
    var diff = String((q && q.difficulty) || 'medium').toLowerCase();
    var b = diff === 'easy' ? -1.1 : (diff === 'hard' ? 1.3 : 0.1);
    return { a: 1.25, b: b, c: (q && q.type === 'mcq') ? 0.25 : 0.0 };
  }

  function _compute3PLEAP(items, outcomes) {
    var nodes = 61;
    var minT = -4.0, maxT = 4.0, step = (maxT - minT) / (nodes - 1);
    var thetas = new Array(nodes);
    var logPost = new Array(nodes);
    var maxLP = -Infinity;
    for (var g = 0; g < nodes; g++) {
      var th = minT + g * step;
      thetas[g] = th;
      var lp = -0.5 * th * th;
      for (var i = 0; i < items.length; i++) {
        var prm = _getItemIRT(items[i]);
        var z = -1.702 * prm.a * (th - prm.b);
        var ez = z > 35 ? Infinity : (z < -35 ? 0 : Math.exp(z));
        var p = prm.c + (1 - prm.c) / (1 + ez);
        if (p < 1e-9) p = 1e-9;
        if (p > 1 - 1e-9) p = 1 - 1e-9;
        var y = outcomes[i] ? 1 : 0;
        lp += y ? Math.log(p) : Math.log(1 - p);
      }
      logPost[g] = lp;
      if (lp > maxLP) maxLP = lp;
    }
    var sumW = 0, sumTW = 0;
    var weights = new Array(nodes);
    for (var j = 0; j < nodes; j++) {
      var w = Math.exp(logPost[j] - maxLP);
      weights[j] = w;
      sumW += w;
      sumTW += thetas[j] * w;
    }
    var mean = sumW > 0 ? (sumTW / sumW) : 0;
    var sumVar = 0;
    for (var k = 0; k < nodes; k++) {
      var d = thetas[k] - mean;
      sumVar += d * d * weights[k];
    }
    var sem = sumW > 0 ? Math.sqrt(Math.max(0.01, sumVar / sumW)) : 1.0;
    return { theta: Math.round(mean * 1000) / 1000, sem: Math.round(sem * 1000) / 1000 };
  }

  function _thetaToSatScaled(theta, sem, routedTrack, rawCorrect, totalItems) {
    // Map logit [-3.0, +2.6] -> [200, 800], rounded to nearest 10
    var norm = (theta + 2.8) / 5.2;
    if (norm < 0) norm = 0;
    if (norm > 1) norm = 1;
    var rawScaled = 200 + norm * 600;
    if (totalItems > 0 && rawCorrect >= totalItems && routedTrack !== 'standard') {
      rawScaled = 800;
    } else if (totalItems > 0 && rawCorrect === 0) {
      rawScaled = 200;
    }
    if (routedTrack === 'standard') {
      // Authentic College Board routing ceiling on Standard/Lower Module 2
      rawScaled = Math.min(rawScaled, (totalItems > 0 && rawCorrect >= totalItems) ? 640 : 620);
    }
    var scaled = Math.max(200, Math.min(800, Math.round(rawScaled / 10) * 10));
    var ciBand = Math.max(10, Math.min(60, Math.round((sem * 105) / 10) * 10));
    return {
      score: scaled,
      ci: ciBand,
      low: Math.max(200, scaled - ciBand),
      high: Math.min(800, scaled + ciBand),
      theta: theta,
      sem: sem,
      routedTrack: routedTrack || 'hard'
    };
  }

  function _drawSatAdaptiveModule(rawPool, opts) {
    opts = opts || {};
    var stage = opts.stage || 1;
    var adaptiveTrack = opts.adaptiveTrack || 'routing'; // 'routing' | 'hard' | 'standard'
    var excludeIds = opts.excludeIds || new Set();
    var targetSpr = typeof opts.sprCount === 'number' ? opts.sprCount : (stage === 2 ? 6 : 5);
    var targetTotal = 22;

    var avail = (rawPool || []).filter(function (q) {
      return q && !excludeIds.has(q.id) && (q.type === 'mcq' || q.type === 'spr');
    });

    function inBand(q) {
      var b = _getItemIRT(q).b;
      if (stage === 2 && adaptiveTrack === 'hard') return b >= 0.05;
      if (stage === 2 && adaptiveTrack === 'standard') return b <= 0.65;
      return b >= -1.85 && b <= 1.75;
    }

    function shuf(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    var used = new Set();
    var chosenSpr = [];
    var chosenMcq = [];

    // Allocate SPRs across the 4 domains proportionally (2 Alg, 2 Adv, 1 PSDA/Geo, +1 for 6-SPR M2)
    var sprDomainPlan = targetSpr >= 6
      ? { 'Algebra': 2, 'Advanced Math': 2, 'Problem-Solving and Data Analysis': 1, 'Geometry and Trigonometry': 1 }
      : { 'Algebra': 2, 'Advanced Math': 2, 'Problem-Solving and Data Analysis': 1, 'Geometry and Trigonometry': 0 };

    _SAT_DOMAIN_QUOTAS.forEach(function (dq) {
      var domPool = avail.filter(function (q) { return q.domain === dq.name; });
      var bandDom = domPool.filter(inBand);
      var src = bandDom.length >= dq.count ? bandDom : domPool;

      var wantSpr = sprDomainPlan[dq.name] || 0;
      var wantMcq = dq.count - wantSpr;

      var sprCands = shuf(src.filter(function (q) { return q.type === 'spr'; }));
      if (sprCands.length < wantSpr) {
        sprCands = sprCands.concat(shuf(domPool.filter(function (q) { return q.type === 'spr' && sprCands.indexOf(q) === -1; })));
      }
      for (var s = 0; s < sprCands.length && wantSpr > 0; s++) {
        if (!used.has(sprCands[s].id)) {
          used.add(sprCands[s].id);
          chosenSpr.push(sprCands[s]);
          wantSpr--;
        }
      }
      wantMcq += wantSpr; // if domain lacked SPR, fill slot with MCQ and top up SPR below

      var mcqPool = src.filter(function (q) { return q.type === 'mcq' && !used.has(q.id); });
      // Prioritize >= 30% figure items per domain
      var figMcq = shuf(mcqPool.filter(function (q) { return Boolean(q.figure || q.fig); }));
      var plainMcq = shuf(mcqPool.filter(function (q) { return !(q.figure || q.fig); }));
      var orderedMcq = figMcq.slice(0, Math.ceil(wantMcq * 0.35)).concat(shuf(figMcq.slice(Math.ceil(wantMcq * 0.35)).concat(plainMcq)));
      if (orderedMcq.length < wantMcq) {
        orderedMcq = orderedMcq.concat(shuf(domPool.filter(function (q) { return q.type === 'mcq' && !used.has(q.id) && orderedMcq.indexOf(q) === -1; })));
      }
      for (var m = 0; m < orderedMcq.length && wantMcq > 0; m++) {
        if (!used.has(orderedMcq[m].id)) {
          used.add(orderedMcq[m].id);
          chosenMcq.push(orderedMcq[m]);
          wantMcq--;
        }
      }
    });

    // Top up if needed to exact targetTotal
    while (chosenSpr.length < targetSpr) {
      var extraSpr = avail.find(function (q) { return q.type === 'spr' && !used.has(q.id); });
      if (!extraSpr) break;
      used.add(extraSpr.id);
      chosenSpr.push(extraSpr);
    }
    while (chosenSpr.length + chosenMcq.length < targetTotal) {
      var extraMcq = avail.find(function (q) { return q.type === 'mcq' && !used.has(q.id); });
      if (!extraMcq) break;
      used.add(extraMcq.id);
      chosenMcq.push(extraMcq);
    }

    // Sort MCQs and SPRs smoothly by IRT difficulty b so each subset progresses naturally
    chosenMcq.sort(function (a, b) { return _getItemIRT(a).b - _getItemIRT(b).b; });
    chosenSpr.sort(function (a, b) { return _getItemIRT(a).b - _getItemIRT(b).b; });

    // Intersperse SPR items across authentic Bluebook positions (never clumped all at the end)
    var sprSlots = chosenSpr.length === 6 ? [3, 7, 11, 15, 18, 20] : [3, 8, 12, 16, 20];
    var sprSlotSet = {};
    for (var si = 0; si < chosenSpr.length && si < sprSlots.length; si++) sprSlotSet[sprSlots[si]] = true;

    var finalModule = [];
    var mi = 0, pi = 0;
    for (var pos = 0; pos < targetTotal; pos++) {
      if (sprSlotSet[pos] && pi < chosenSpr.length) {
        finalModule.push(chosenSpr[pi++]);
      } else if (mi < chosenMcq.length) {
        finalModule.push(chosenMcq[mi++]);
      } else if (pi < chosenSpr.length) {
        finalModule.push(chosenSpr[pi++]);
      }
    }
    return finalModule;
  }

  function _matchSprValue(userAns, targetOrList) {
    var val = userAns != null ? String(userAns).trim().toLowerCase() : '';
    if (!val) return false;
    var list = Array.isArray(targetOrList) ? targetOrList : [targetOrList];
    var toN = function (s) {
      if (!s) return NaN;
      s = String(s).trim().replace(/,/g, '');
      if (s.indexOf('/') !== -1) {
        var p = s.split('/');
        var n = parseFloat(p[0]), d = parseFloat(p[1]);
        return (d !== 0 && !isNaN(n) && !isNaN(d)) ? (n / d) : NaN;
      }
      return parseFloat(s);
    };
    var vn = toN(val);
    var valNoComma = val.replace(/,/g, '');
    for (var i = 0; i < list.length; i++) {
      var rawTarget = list[i] != null ? String(list[i]).trim().toLowerCase() : '';
      if (!rawTarget) continue;
      if (val === rawTarget || valNoComma === rawTarget.replace(/,/g, '')) return true;
      if (window.ClipSATAnswerCheck && typeof window.ClipSATAnswerCheck.equivalent === 'function') {
        try { if (window.ClipSATAnswerCheck.equivalent(val, rawTarget)) return true; } catch (_e) { }
      }
      var tn = toN(rawTarget);
      if (!isNaN(vn) && !isNaN(tn)) {
        var decPart = rawTarget.split('.')[1] || '';
        var tol = decPart.length >= 3 ? 1.5e-3 : 1e-4;
        if (Math.abs(vn - tn) <= tol) return true;
      }
    }
    return false;
  }

  function _gradeSingleItemQuick(q, userAns) {
    if (!q) return false;
    if (q.type === 'spr') {
      var accepted = (Array.isArray(q.sprAnswers) && q.sprAnswers.length)
        ? q.sprAnswers
        : [q.sprAnswer != null ? q.sprAnswer : (q.ans != null ? q.ans : '')];
      return _matchSprValue(userAns, accepted);
    }
    var chosen = (userAns !== undefined && userAns !== null) ? parseInt(userAns, 10) : -1;
    return chosen === q.answer;
  }

  function _routeSatModule2(m1Items, m1Outcomes, fullPool) {
    var eap = _compute3PLEAP(m1Items, m1Outcomes);
    var rawM1 = 0;
    for (var i = 0; i < m1Outcomes.length; i++) { if (m1Outcomes[i]) rawM1++; }
    var routedTrack = (eap.theta >= 0.15 || rawM1 >= 15) ? 'hard' : 'standard';
    var exclude = new Set(m1Items.map(function (q) { return q.id; }));
    var m2Items = _drawSatAdaptiveModule(fullPool, {
      stage: 2,
      adaptiveTrack: routedTrack,
      excludeIds: exclude,
      sprCount: 6
    });
    return {
      routedTrack: routedTrack,
      m1Theta: eap.theta,
      m1Sem: eap.sem,
      m1Raw: rawM1,
      module2Items: m2Items
    };
  }

  function _complexityScore(q) {
    if (!q) return 0;
    var text = String(q.text || q.q || '');
    var sol = String(q.sol || q.solution || q.exp || q.expl || '');
    var score = Math.min(text.length, 600) * 0.12 + Math.min(sol.length, 900) * 0.15;
    var latexMatches = (text + ' ' + sol).match(/\\(?:frac|sqrt|int|sum|lim|sin|cos|tan|log|ln|binom|vec|matrix|begin)/g);
    if (latexMatches) score += latexMatches.length * 6;
    if (/\([b-d]\)|\([ii]+\)/i.test(text)) score += 25;
    if (q.figure || q.fig || q.table) score += 10;
    return score;
  }

  var _DIFF_PROFILES = {
    foundation_core:      { easy: 0.55, medium: 0.45, hard: 0.00 },
    standard_extended_sl: { easy: 0.28, medium: 0.47, hard: 0.25 },
    extended_frq_sec_b:   { easy: 0.00, medium: 0.50, hard: 0.50 },
    advanced_hl_a2:       { easy: 0.18, medium: 0.47, hard: 0.35 },
    investigation_finals: { easy: 0.00, medium: 0.35, hard: 0.65 }
  };

  function _pickBalancedWithProgression(pool, allPool, targetCount, tracker, diffProfileName) {
    var seenKeys = new Set();
    var filterUnique = function (arr) {
      var out = [];
      for (var i = 0; i < arr.length; i++) {
        var q = arr[i];
        var k = (q.id || q.text || q.q || '').trim();
        if (k && !seenKeys.has(k)) {
          out.push(q);
        }
      }
      return out;
    };
    var shuffleArr = function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    };
    var pickFromTier = function (bucket, targetCount, figRatio) {
      if (targetCount <= 0 || !bucket.length) return [];
      var shuf = shuffleArr(bucket);
      var withFig = shuf.filter(function (q) { return !!(q.figure || q.fig || q.table); });
      var noFig = shuf.filter(function (q) { return !(q.figure || q.fig || q.table); });
      var targetFigs = Math.min(withFig.length, Math.max(1, Math.ceil(targetCount * 0.30)));
      var chosen = [];
      for (var f = 0; f < withFig.length && chosen.length < targetFigs; f++) {
        var qf = withFig[f];
        var kf = (qf.id || qf.text || qf.q || '').trim();
        if (!seenKeys.has(kf) && (!tracker || tracker.add(qf))) {
          seenKeys.add(kf);
          chosen.push(qf);
        }
      }
      var rem = noFig.concat(withFig);
      for (var r = 0; r < rem.length && chosen.length < targetCount; r++) {
        var qr = rem[r];
        var kr = (qr.id || qr.text || qr.q || '').trim();
        if (!seenKeys.has(kr) && (!tracker || tracker.add(qr))) {
          seenKeys.add(kr);
          chosen.push(qr);
        }
      }
      chosen.sort(function (a, b) { return _complexityScore(a) - _complexityScore(b); });
      return chosen;
    };

    var prof = _DIFF_PROFILES[diffProfileName || 'standard_extended_sl'] || _DIFF_PROFILES.standard_extended_sl;
    var easyQ = prof.easy > 0 && targetCount >= 2 ? Math.max(1, Math.round(targetCount * prof.easy)) : 0;
    var hardQ = prof.hard > 0 && targetCount >= 2 ? Math.max(1, Math.round(targetCount * prof.hard)) : (prof.hard > 0 && targetCount === 1 ? 1 : 0);
    if (easyQ + hardQ > targetCount) {
      if (prof.hard === 0) easyQ = targetCount;
      else if (prof.easy === 0) hardQ = targetCount;
      else hardQ = Math.max(0, targetCount - easyQ);
    }
    var medQ = Math.max(0, targetCount - easyQ - hardQ);

    var easyBucket = pool.filter(function (q) { return (q.difficulty || 'medium').toLowerCase() === 'easy'; });
    var medBucket = pool.filter(function (q) { return (q.difficulty || 'medium').toLowerCase() === 'medium'; });
    var hardBucket = prof.hard === 0 ? [] : pool.filter(function (q) { return (q.difficulty || 'medium').toLowerCase() === 'hard'; });

    var pEasy = pickFromTier(easyBucket, easyQ, 0.35).map(function (q) { return Object.assign({}, q, { difficulty: 'easy' }); });
    var pMed = pickFromTier(medBucket, medQ, 0.35).map(function (q) { return Object.assign({}, q, { difficulty: 'medium' }); });
    var pHard = pickFromTier(hardBucket, hardQ, 0.35).map(function (q) { return Object.assign({}, q, { difficulty: 'hard' }); });

    var picked = pEasy.concat(pMed).concat(pHard);

    // Backfill if needed from pool or allPool while preserving difficulty constraints & progression
    var backfillSources = [pool, allPool || []];
    for (var sIdx = 0; sIdx < backfillSources.length && picked.length < targetCount; sIdx++) {
      var src = shuffleArr(filterUnique(backfillSources[sIdx]));
      for (var b = 0; b < src.length && picked.length < targetCount; b++) {
        var qb = src[b];
        if (prof.hard === 0 && (qb.difficulty || 'medium').toLowerCase() === 'hard') continue;
        var kb = (qb.id || qb.text || qb.q || '').trim();
        if (!seenKeys.has(kb)) {
          seenKeys.add(kb);
          picked.push(qb);
        }
      }
    }

    var diffRank = { easy: 1, medium: 2, hard: 3 };
    picked.sort(function (a, b) {
      var da = diffRank[(a.difficulty || 'medium').toLowerCase()] || 2;
      var db = diffRank[(b.difficulty || 'medium').toLowerCase()] || 2;
      if (da !== db) return da - db;
      var ba = _getItemIRT(a).b, bb = _getItemIRT(b).b;
      if (Math.abs(ba - bb) > 1e-6) return ba - bb;
      return _complexityScore(a) - _complexityScore(b);
    });
    return picked;
  }

  var MENA_BILINGUAL_TRACKS = {
    qudrat: 1, qudratv: 1, tahsili: 1, pgat: 1, pgatv: 1, gaten: 1, 'gat-en': 1, 'saat-en': 1, step: 1,
    sat: 1, satrw: 1, acter: 1, est: 1, estlw: 1, est2: 1, est2l2: 1,
    est2phys: 1, est2chem: 1, est2bio: 1, act2phys: 1, act2chem: 1, act2bio: 1,
    igcse: 1, igcsebio: 1, asbio: 1, a2bio: 1, aqao: 1, aqaas: 1, aqaa2: 1, gmat: 1, gmatdi: 1, gmatvr: 1
  };

  function _resolveBankTrack(viewId) {
    var m = {
      'ib-myp': 'ibsl',
      'ib-aa-sl': 'ibsl',
      'ib-ai-sl': 'ibsl',
      'ib-aa-hl': 'ibhl',
      'ib-ai-hl': 'ibhl',
      'ib-hl-p3': 'ibhl',
      'gat-en': 'gaten',
      'saat-en': 'gaten',
      'edexcel-4ma1-f': 'edexcel',
      'edexcel-4ma1-h': 'edexcel',
      'edexcel-4xma1': 'edexcel',
      'edexcel-4xma1-f': 'edexcel',
      'edexcel-4xma1-h': 'edexcel',
      'edexcel-4mb1': 'edexcel',
      'edexcel-4pm1': 'addmath',
      'alevel-p1': 'aslevel',
      'alevel-p2': 'aslevel',
      'alevel-p3': 'a2level',
      'alevel-m': 'aslevel',
      'alevel-s1': 'aslevel',
      'alevel-s2': 'a2level'
    };
    return m[viewId] || viewId;
  }

  function _activeExamLang(trackId) {
    try {
      var saved = (typeof localStorage !== 'undefined' && localStorage.getItem('clipsat_exam_lang')) || '';
      if (saved === 'both' && (trackId === 'qudratv' || trackId === 'pgatv' || trackId === 'satrw' || trackId === 'acter' || trackId === 'estlw' || trackId === 'step')) saved = '';
      if (saved === 'ar' || saved === 'en' || saved === 'both') {
        if (MENA_BILINGUAL_TRACKS[trackId]) return saved;
      }
    } catch (_e) { }
    if (trackId === 'qudratv' || trackId === 'pgatv' || trackId === 'satrw' || trackId === 'acter' || trackId === 'estlw' || trackId === 'step') return ((document.documentElement && document.documentElement.lang === 'ar') || (document.body && document.body.classList.contains('rtl'))) ? 'ar' : 'en';
    if (trackId === 'qudrat' || trackId === 'tahsili' || trackId === 'tahphys' || trackId === 'tahchem' || trackId === 'tahbio' || trackId === 'pgat') return 'both';
    if (typeof document !== 'undefined') {
      if ((document.documentElement && document.documentElement.lang === 'ar') || (document.body && document.body.classList.contains('rtl'))) {
        return MENA_BILINGUAL_TRACKS[trackId] ? 'ar' : 'en';
      }
    }
    return 'en';
  }

  var PAPERS = {
    qudrat: [
      { name: 'القسم الكمي — قسم محوسب رسمي (Qudrat CBT · 24 Qs · 25 min)', minutes: 25, qCount: 24, calc: false, qcRatio: 0.292, domains: ['arithmetic', 'algebra', 'geometry', 'ratio', 'percent', 'speed', 'comparison'] },
      { name: 'قسم المقارنات الكمية (Quantitative Comparisons · 20 Qs)', minutes: 20, qCount: 20, calc: false, qcOnly: true, domains: ['comparison', 'arithmetic', 'geometry'] },
      { name: 'تمرين سرعة المحوسب 40 ث/سؤال (40s/Q CBT Pacing Drill · 24 Qs · 16 min)', minutes: 16, qCount: 24, calc: false, qcRatio: 0.292, domains: ['arithmetic', 'algebra', 'geometry', 'ratio', 'percent', 'speed', 'comparison'] },
      { name: 'القدرات الكتاب 1: التأسيس والحساب المتقدم (1,313 Qs)', minutes: 0, qCount: 1313, calc: false, bookTrack: 'qudrat', bookPackId: 'q1' },
      { name: 'القدرات الكتاب 2: بنك الاختبارات القياسي (575 Qs)', minutes: 0, qCount: 575, calc: false, bookTrack: 'qudrat', bookPackId: 'q2' },
      { name: 'القدرات الكتاب 3: الرسوم البيانية والبيانات (370 Qs)', minutes: 0, qCount: 370, calc: false, bookTrack: 'qudrat', bookPackId: 'q3' },
      { name: 'القدرات الكتاب 4: الدليل المتقن الشامل (2,162 Qs)', minutes: 0, qCount: 2162, calc: false, bookTrack: 'qudrat', bookPackId: 'q4' },
      { name: 'القدرات الكتاب 5: نماذج محوسبة حديثة (604 Qs)', minutes: 0, qCount: 604, calc: false, bookTrack: 'qudrat', bookPackId: 'q5' },
      { name: 'القدرات الكتاب 6: المنهج الكامل الموسّع (2,572 Qs)', minutes: 0, qCount: 2572, calc: false, bookTrack: 'qudrat', bookPackId: 'q6' },
      { name: 'القدرات الكتاب 7: تجميعات المحوسب المكثفة (476 Qs)', minutes: 0, qCount: 476, calc: false, bookTrack: 'qudrat', bookPackId: 'q7' }
    ],
    tahsili: [
      { name: 'سباق قسم قياس الرسمي — 25-Min Qiyas Section Sprint (22 Qs · 25 min)', minutes: 25, qCount: 22, calc: false, domains: ['functions', 'algebra', 'trig', 'vectors', 'matrices', 'calculus', 'probability'] },
      { name: 'تدريب ClipSAT الموسّع للرياضيات — Extended Math Drill (50 Qs · 50 min)', minutes: 50, qCount: 50, calc: false, domains: ['functions', 'algebra', 'trig', 'vectors', 'matrices', 'calculus', 'probability'] },
      { name: 'التحصيلي الجزء 1: المنطق والهندسة والمصفوفات (1,427 Qs)', minutes: 0, qCount: 1427, calc: false, bookTrack: 'tahsili', bookPackId: 'p1' },
      { name: 'التحصيلي الجزء 2: الدوال والتفاضل والتكامل (1,322 Qs)', minutes: 0, qCount: 1322, calc: false, bookTrack: 'tahsili', bookPackId: 'p2' },
      { name: 'التحصيلي الجزء 3: بنوك الاختبارات المحوسبة (400 Qs)', minutes: 0, qCount: 400, calc: false, bookTrack: 'tahsili', bookPackId: 'p3' },
      { name: 'التحصيلي الجزء 4: المراجعة النهائية الشاملة (250 Qs)', minutes: 0, qCount: 250, calc: false, bookTrack: 'tahsili', bookPackId: 'p4' }
    ],
    pgat: [
      { name: 'قدرات الجامعيين — قسم محوسب متكامل (PGAT Section CBT)', minutes: 25, qCount: 24, calc: false, qcRatio: 0.30, domains: ['arithmetic', 'algebra', 'comparison', 'geometry', 'logical', 'sequences', 'data'] },
      { name: 'قدرات الجامعيين — الاختبار المحوسب الكامل (Full 6-Section PGAT)', minutes: 125, qCount: 120, calc: false, qcRatio: 0.30, domains: ['arithmetic', 'algebra', 'comparison', 'geometry', 'logical', 'sequences', 'data'] },
      { name: 'تدريب المنطق والمتتابعات والأشكال المكانية (Logic, Sequences & Spatial)', minutes: 32, qCount: 30, calc: false, domains: ['logical', 'sequences', 'spatial', 'geometry'] },
      { name: 'تدريب المقارنات الكمية للجامعيين (Graduate Quantitative Comparisons)', minutes: 25, qCount: 25, calc: false, qcOnly: true, domains: ['comparison'] }
    ],
    qudratv: [
      { name: 'القدرات اللفظي — الاختبار المحوسب الشامل (Full GAT Verbal CBT)', minutes: 62, qCount: 65, calc: false, domains: ['analogies', 'completion', 'context', 'odd', 'reading', 'centuries', 'synthesis'] },
      { name: 'القسم اللفظي المحوسب الفردي (Single CBT Block)', minutes: 25, qCount: 24, calc: false, domains: ['analogies', 'completion', 'context', 'reading'] },
      { name: 'تدريب التناظر اللفظي والخطأ السياقي (Analogies & Context Errors)', minutes: 28, qCount: 30, calc: false, domains: ['analogies', 'context'] },
      { name: 'ورشة استيعاب المقروء والقرون الهجرية (Reading & Hijri Centuries)', minutes: 25, qCount: 24, calc: false, domains: ['reading', 'centuries'] }
    ],
    pgatv: [
      { name: 'قدرات الجامعيين اللفظي والنقدي — الاختبار الشامل (PGAT Verbal CBT)', minutes: 62, qCount: 60, calc: false, domains: ['analogies', 'completion', 'context', 'odd', 'reading', 'critical', 'deduction'] },
      { name: 'قسم التفكير النقدي والاستنباط المنطقي (Critical & Deduction CBT)', minutes: 25, qCount: 24, calc: false, domains: ['critical', 'deduction'] },
      { name: 'تدريب المقروء البحثي والخطأ السياقي العلمي (Research Reading & Context)', minutes: 30, qCount: 30, calc: false, domains: ['reading', 'context', 'odd'] },
      { name: 'سبر التناظر الأكاديمي وإكمال الجمل الفكرية (Graduate Verbal Drill)', minutes: 22, qCount: 24, calc: false, domains: ['analogies', 'completion'] }
    ],
    tahphys: [
      { name: 'التحصيلي فيزياء — اختبار محوسب شامل (SAAT Physics Full CBT)', minutes: 60, qCount: 60, calc: false, domains: ['kinematics', 'newton', 'energy', 'thermodynamics', 'waves', 'electrostatics', 'circuits', 'quantum'] },
      { name: 'الميكانيكا والحرارة والموائع (Mechanics & Thermo High-Yield Sprint)', minutes: 30, qCount: 30, calc: false, domains: ['kinematics', 'newton', 'energy', 'thermodynamics'] },
      { name: 'الموجات والكهرباء والمغناطيسية والحديثة (Waves, E&M & Quantum Sprint)', minutes: 30, qCount: 30, calc: false, domains: ['waves', 'electrostatics', 'circuits', 'quantum'] }
    ],
    tahchem: [
      { name: 'التحصيلي كيمياء — اختبار محوسب شامل (SAAT Chemistry Full CBT)', minutes: 60, qCount: 60, calc: false, domains: ['atomic', 'bonding', 'stoichiometry', 'gases', 'thermochemistry', 'acids', 'redox', 'organic'] },
      { name: 'الذرة والروابط والمول والغازات (Structure, Bonding & Stoichiometry Sprint)', minutes: 30, qCount: 30, calc: false, domains: ['atomic', 'bonding', 'stoichiometry', 'gases'] },
      { name: 'الحرارة والاتزان والأحماض والعضوية (Thermo, Acids, Redox & Organic Sprint)', minutes: 30, qCount: 30, calc: false, domains: ['thermochemistry', 'acids', 'redox', 'organic'] }
    ],
    tahbio: [
      { name: 'التحصيلي أحياء — اختبار محوسب شامل (SAAT Biology Full CBT)', minutes: 60, qCount: 60, calc: false, domains: ['cell', 'mitosis', 'genetics', 'classification', 'plant', 'vertebrates', 'human', 'ecology'] },
      { name: 'الخلية والطاقة والوراثة والميكروبات (Cell, Genetics & Microbiology Sprint)', minutes: 30, qCount: 30, calc: false, domains: ['cell', 'mitosis', 'genetics', 'classification'] },
      { name: 'النبات والحيوان وجسم الإنسان والبيئة (Botany, Zoology, Physiology & Ecology)', minutes: 30, qCount: 30, calc: false, domains: ['plant', 'vertebrates', 'human', 'ecology'] }
    ],
    sat: [
      { name: 'Digital SAT® Math — Full 2-Stage Adaptive Test (Module 1 + Module 2)', minutes: 35, qCount: 22, calc: true, adaptiveTwoStage: true, satStratified: true, stage: 1, domains: ['algebra', 'advanced', 'problem-solving', 'geometry'] },
      { name: 'Digital SAT® Math — Module 1 (Routing Stage)', minutes: 35, qCount: 22, calc: true, satStratified: true, stage: 1, domains: ['algebra', 'advanced', 'problem-solving', 'geometry'] },
      { name: 'Digital SAT® Math — Module 2 (Hard Adaptive Stage)', minutes: 35, qCount: 22, calc: true, satStratified: true, stage: 2, adaptiveTrack: 'hard', domains: ['algebra', 'advanced', 'problem-solving', 'geometry'] },
      { name: 'Digital SAT® Math — Module 2 (Standard Adaptive Stage)', minutes: 35, qCount: 22, calc: true, satStratified: true, stage: 2, adaptiveTrack: 'standard', domains: ['algebra', 'advanced', 'problem-solving', 'geometry'] },
      { name: 'Digital SAT® Math Bank — ALL EASY (770 Questions)', minutes: 35, qCount: 770, calc: true, satBankTier: 'easy' },
      { name: 'Digital SAT® Math Bank — ALL MEDIUM (680 Questions)', minutes: 35, qCount: 680, calc: true, satBankTier: 'medium' },
      { name: 'Digital SAT® Math Bank — ALL HARD (645 Questions)', minutes: 35, qCount: 645, calc: true, satBankTier: 'hard' }
    ],
    igcse: [
      { name: 'Cambridge IGCSE® 0580 — Paper 1 (Core · Non-Calculator)', minutes: 90, qCount: 18, calc: false, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['number', 'algebra', 'geometry', 'trigonometry', 'probability', 'statistics'] },
      { name: 'Cambridge IGCSE® 0580 — Paper 3 (Core · Calculator Allowed)', minutes: 90, qCount: 18, calc: true, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['number', 'algebra', 'mensuration', 'geometry', 'trigonometry', 'statistics'] },
      { name: 'Cambridge IGCSE® 0580 — Paper 2 (Extended · Non-Calculator)', minutes: 120, qCount: 20, calc: false, diffProfile: 'standard_extended_sl', domains: ['number', 'algebra', 'geometry', 'trigonometry', 'probability', 'statistics'] },
      { name: 'Cambridge IGCSE® 0580 — Paper 4 (Extended · Calculator Allowed)', minutes: 120, qCount: 24, calc: true, diffProfile: 'standard_extended_sl', domains: ['number', 'algebra', 'mensuration', 'geometry', 'trigonometry', 'statistics'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 1F (Foundation · Non-Calculator)', minutes: 120, qCount: 20, calc: false, bankId: 'edexcel', difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'number', 'algebra', 'coordinate', 'geometry'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 2F (Foundation · Calculator)', minutes: 120, qCount: 20, calc: true, bankId: 'edexcel', difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'number', 'algebra', 'circle', 'geometry'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 1H (Higher · Non-Calculator)', minutes: 120, qCount: 22, calc: false, bankId: 'edexcel', diffProfile: 'standard_extended_sl', domains: ['number', 'algebra', 'functions', 'geometry', 'trigonometry', 'differentiation', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 2H (Higher · Calculator)', minutes: 120, qCount: 22, calc: true, bankId: 'edexcel', diffProfile: 'standard_extended_sl', domains: ['surds', 'quadratic', 'series', 'circle', 'vector', 'kinematics', 'statistics'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM1 — Unit 1H (Non-Calculator)', minutes: 120, qCount: 20, calc: false, bankId: 'edexcel', diffProfile: 'standard_extended_sl', domains: ['number', 'surds', 'algebra', 'quadratic', 'coordinate', 'circle'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM2 — Unit 2H (Calculator)', minutes: 120, qCount: 20, calc: true, bankId: 'edexcel', diffProfile: 'standard_extended_sl', domains: ['functions', 'series', 'trigonometry', 'vector', 'differentiation', 'histogram', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® Math B (4MB1) — Paper 1 (Non-Calculator)', minutes: 90, qCount: 26, calc: false, bankId: 'edexcel', diffProfile: 'standard_extended_sl', domains: ['matrices', 'factor theorem', 'number', 'algebra', 'trigonometry', 'calculus'] },
      { name: 'Pearson Edexcel IGCSE® Math B (4MB1) — Paper 2 (Extended · Calculator)', minutes: 150, qCount: 11, calc: true, bankId: 'edexcel', structuredOnly: true, diffProfile: 'extended_frq_sec_b', domains: ['matrices', 'factor theorem', 'circle', 'vector', 'kinematics', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 1 (No Calculator)', minutes: 120, qCount: 11, calc: false, bankId: 'addmath', diffProfile: 'advanced_hl_a2', domains: ['functions', 'quadratic', 'polynomial', 'logarithm', 'trigonometry', 'differentiation'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 2 (Calculator Allowed)', minutes: 120, qCount: 11, calc: true, bankId: 'addmath', diffProfile: 'advanced_hl_a2', domains: ['functions', 'binomial', 'circular', 'differentiation', 'integration', 'kinematics', 'vector'] }
    ],
    act: [
      { name: 'ACT® Mathematics — Enhanced 4-Choice CBT (45 Qs: 41 scored + 4 field-test · 50 min)', minutes: 50, qCount: 45, calc: true, domains: ['pre-algebra', 'elementary-algebra', 'intermediate-algebra', 'coordinate-geometry', 'plane-geometry', 'trigonometry'] },
      { name: 'ACT® Math Book 1 — Preparation Textbook (225 Qs)', minutes: 0, qCount: 225, calc: true, bookTrack: 'act', bookPackId: 'prep' },
      { name: 'ACT® Math Book 2 — 20 Timed 40-Q Drills (800 Qs · 50 min pacing)', minutes: 0, qCount: 800, calc: true, bookTrack: 'act', bookPackId: 'exams' }
    ],
    satrw: [
      { name: 'Digital SAT® Reading & Writing — Module 1 (Adaptive Routing)', minutes: 32, qCount: 27, calc: false, domains: ['Craft', 'Information', 'Conventions', 'Expression'] },
      { name: 'Digital SAT® Reading & Writing — Module 2 (Upper Tier)', minutes: 32, qCount: 27, calc: false, domains: ['Craft', 'Information', 'Conventions', 'Expression'] },
      { name: 'Digital SAT® R&W Book 1 — Complete Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: false, bookTrack: 'satrw', bookPackId: 'prep' },
      { name: 'Digital SAT® R&W Book 2 — 20 Timed Simulation Modules (540 Qs)', minutes: 0, qCount: 540, calc: false, bookTrack: 'satrw', bookPackId: 'exams' },
      { name: 'Digital SAT® Reading & Writing Bank — ALL EASY (701 Questions)', minutes: 32, qCount: 701, calc: false, satBankTier: 'easy', satBankTrack: 'satrw' },
      { name: 'Digital SAT® Reading & Writing Bank — ALL MEDIUM (676 Questions)', minutes: 32, qCount: 676, calc: false, satBankTier: 'medium', satBankTrack: 'satrw' },
      { name: 'Digital SAT® Reading & Writing Bank — ALL HARD (653 Questions)', minutes: 32, qCount: 653, calc: false, satBankTier: 'hard', satBankTrack: 'satrw' }
    ],
    acter: [
      { name: 'ACT® English — Mechanics, Style & Organization (50 Qs)', minutes: 35, qCount: 50, calc: false, domains: ['Conventions', 'Knowledge of Language', 'Production of Writing'] },
      { name: 'ACT® Reading — 4 Passages & Paired Synthesis (36 Qs)', minutes: 40, qCount: 36, calc: false, domains: ['Key Ideas', 'Craft', 'Integration'] }
    ],
    estlw: [
      { name: 'EST I — Literacy I: Reading Comprehension & Graphs (52 Qs)', minutes: 65, qCount: 52, calc: false, domains: ['Literacy I'] },
      { name: 'EST I — Literacy II: Writing, Expression & Punctuation (44 Qs)', minutes: 35, qCount: 44, calc: false, domains: ['Literacy II'] }
    ],
    step: [
      { name: 'ETEC / Qiyas STEP — Full 100-Question CBT Simulation (40/30/20/10)', minutes: 165, qCount: 100, calc: false, domains: ['Reading', 'Structure', 'Listening', 'Compositional', 'Blueprint'] },
      { name: 'STEP Reading Comprehension Intensive (40 Qs · 65 min)', minutes: 65, qCount: 40, calc: false, domains: ['Reading Comprehension'] },
      { name: 'STEP Structure & Grammar Drill (30 Qs · 35 min)', minutes: 35, qCount: 30, calc: false, domains: ['Structure & Grammar'] },
      { name: 'STEP Listening (Audio) & Compositional Analysis Sprint (30 Qs)', minutes: 40, qCount: 30, calc: false, domains: ['Listening Comprehension', 'Compositional Analysis'] },
      { name: 'STEP Book 1 — Complete Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: false, bookTrack: 'step', bookPackId: 'prep' },
      { name: 'STEP Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: false, bookTrack: 'step', bookPackId: 'exams' }
    ],
    est: [
      { name: 'EST I — Section 3: Mathematics (No Calculator)', minutes: 25, qCount: 20, calc: false, domains: ['algebra', 'functions', 'geometry'] },
      { name: 'EST I — Section 4: Mathematics (Calculator Permitted)', minutes: 55, qCount: 38, calc: true, domains: ['algebra', 'functions', 'geometry', 'statistics'] },
      { name: 'EST I Math Book 1 — Preparation Textbook (225 Qs)', minutes: 0, qCount: 225, calc: true, bookTrack: 'est', bookPackId: 'prep' },
      { name: 'EST I Math Book 2 — 20 Timed Practice Exams (760 Qs)', minutes: 0, qCount: 760, calc: true, bookTrack: 'est', bookPackId: 'exams' }
    ],
    est2: [
      { name: 'EST II — Mathematics Level 1', minutes: 60, qCount: 50, calc: true, domains: ['algebra', 'geometry', 'trigonometry', 'statistics'] },
      { name: 'EST II L1 Book 1 — Preparation Textbook (225 Qs)', minutes: 0, qCount: 225, calc: true, bookTrack: 'est2', bookPackId: 'prep' },
      { name: 'EST II L1 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'est2', bookPackId: 'exams' }
    ],
    est2l2: [
      { name: 'EST II — Mathematics Level 2 (Advanced)', minutes: 60, qCount: 50, calc: true, diffProfile: 'advanced_hl_a2', domains: ['algebra', 'complex', 'vectors', 'matrices', 'calculus', 'trigonometry'] },
      { name: 'EST II L2 Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'est2l2', bookPackId: 'prep' },
      { name: 'EST II L2 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'est2l2', bookPackId: 'exams' }
    ],
    est2phys: [
      { name: 'EST II Subject Test — Physics (60 Qs · 60 min · Scientific Calc)', minutes: 60, qCount: 60, calc: true, domains: ['Mechanics', 'Dynamics', 'Energy', 'Waves', 'Electricity', 'Magnetism', 'Thermal', 'Modern'] },
      { name: 'EST II Physics Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'est2phys', bookPackId: 'prep' },
      { name: 'EST II Physics Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'est2phys', bookPackId: 'exams' }
    ],
    est2chem: [
      { name: 'EST II Subject Test — Chemistry (60 Qs · 60 min · Calc & Periodic Table)', minutes: 60, qCount: 60, calc: true, domains: ['Atomic', 'Bonding', 'Stoichiometry', 'States', 'Thermochemistry', 'Equilibrium', 'Redox', 'Organic'] },
      { name: 'EST II Chemistry — Extended 85-Q Benchmark (60 min · Calc & Periodic Table)', minutes: 60, qCount: 85, calc: true, domains: ['Atomic', 'Bonding', 'Stoichiometry', 'States', 'Thermochemistry', 'Equilibrium', 'Redox', 'Organic'] },
      { name: 'EST II Chemistry Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'est2chem', bookPackId: 'prep' },
      { name: 'EST II Chemistry Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'est2chem', bookPackId: 'exams' }
    ],
    est2bio: [
      { name: 'EST II Subject Test — Biology (60 Qs · 60 min · No Calculator)', minutes: 60, qCount: 60, calc: false, domains: ['Cell', 'Energetics', 'Division', 'Molecular', 'Evolution', 'Physiology', 'Plant', 'Ecology'] },
      { name: 'EST II Biology — Extended 80-Q Benchmark (60 min · No Calculator)', minutes: 60, qCount: 80, calc: false, domains: ['Cell', 'Energetics', 'Division', 'Molecular', 'Evolution', 'Physiology', 'Plant', 'Ecology'] },
      { name: 'EST II Biology Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: false, bookTrack: 'est2bio', bookPackId: 'prep' },
      { name: 'EST II Biology Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: false, bookTrack: 'est2bio', bookPackId: 'exams' }
    ],
    apab: [
      { name: 'AP® Calculus AB — Section I Part A (Non-Calculator)', minutes: 60, qCount: 28, calc: false, typeFilter: 'mcq', domains: ['limits', 'derivatives', 'integrals', 'applications'] },
      { name: 'AP® Calculus AB — Section I Part B (Graphing Calculator)', minutes: 40, qCount: 14, calc: true, typeFilter: 'mcq', domains: ['derivatives', 'integrals', 'applications'] },
      { name: 'AP® Calculus AB — Section II Part A Free Response (Graphing Calculator)', minutes: 30, qCount: 2, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Calculus AB — Section II Part B Free Response (No Calculator)', minutes: 60, qCount: 4, calc: false, structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
    ],
    apbc: [
      { name: 'AP® Calculus BC — Section I Part A (Non-Calculator)', minutes: 60, qCount: 28, calc: false, typeFilter: 'mcq', diffProfile: 'advanced_hl_a2', domains: ['derivatives', 'integrals', 'series', 'parametrics', 'polars'] },
      { name: 'AP® Calculus BC — Section I Part B (Graphing Calculator)', minutes: 40, qCount: 14, calc: true, typeFilter: 'mcq', diffProfile: 'advanced_hl_a2', domains: ['derivatives', 'integrals', 'series', 'vector-calculus'] },
      { name: 'AP® Calculus BC — Section II Part A Free Response (Graphing Calculator)', minutes: 30, qCount: 2, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Calculus BC — Section II Part B Free Response (No Calculator)', minutes: 60, qCount: 4, calc: false, structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
    ],
    appc: [
      { name: 'AP® Precalculus — Section I Part A (Non-Calculator)', minutes: 65, qCount: 28, calc: false, typeFilter: 'mcq', domains: ['polynomials', 'rationals', 'exponential', 'logarithmic', 'trigonometry'] },
      { name: 'AP® Precalculus — Section I Part B (Graphing Calculator)', minutes: 40, qCount: 12, calc: true, typeFilter: 'mcq', domains: ['trigonometry', 'parameters', 'matrices'] },
      { name: 'AP® Precalculus — Section II Part A Free Response (Graphing Calculator)', minutes: 30, qCount: 2, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Precalculus — Section II Part B Free Response (No Calculator)', minutes: 30, qCount: 2, calc: false, structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
    ],
    apstats: [
      { name: 'AP® Statistics — Section I Multiple Choice', minutes: 90, qCount: 40, calc: true, typeFilter: 'mcq', domains: ['exploring-data', 'sampling-experimentation', 'probability', 'inference'] },
      { name: 'AP® Statistics — Section II Multi-Part Free Response', minutes: 90, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
    ],
    apchem: [
      { name: 'AP® Chemistry — Section I Multiple Choice (60 Qs · 90 min · Calculator)', minutes: 90, qCount: 60, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Chemistry — Section II Structured Free Response (7 FRQs · 105 min)', minutes: 105, qCount: 7, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Chemistry Book 1 — Complete CED Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apchem', bookPackId: 'prep' },
      { name: 'AP® Chemistry Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apchem', bookPackId: 'exams' }
    ],
    apbio: [
      { name: 'AP® Biology — Section I Multiple Choice (60 Qs · 90 min · Calculator)', minutes: 90, qCount: 60, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Biology — Section II Structured Free Response (6 FRQs · 90 min)', minutes: 90, qCount: 6, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Biology Book 1 — Complete CED Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apbio', bookPackId: 'prep' },
      { name: 'AP® Biology Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apbio', bookPackId: 'exams' }
    ],
    apush: [
      { name: 'AP® U.S. History — Section I Part A Multiple Choice (55 Qs · 55 min · No Calculator)', minutes: 55, qCount: 55, calc: false, typeFilter: 'mcq' },
      { name: 'AP® U.S. History — Section I-B & II Structured FRQs (3 SAQ + 1 DBQ + 1 LEQ · 140 min)', minutes: 140, qCount: 5, calc: false, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® U.S. History Book 1 — Complete CED Preparation Book (225 Qs)', minutes: 0, qCount: 225, calc: false, bookTrack: 'apush', bookPackId: 'prep' },
      { name: 'AP® U.S. History Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: false, bookTrack: 'apush', bookPackId: 'exams' }
    ],
    igcsebio: [
      { name: 'Cambridge IGCSE Biology 0610 — Paper 2 Extended MCQ (40 Qs · 45 min)', minutes: 45, qCount: 40, calc: true },
      { name: 'Cambridge IGCSE Biology 0610 — Paper 4 Theory Drill (35 Qs · 75 min)', minutes: 75, qCount: 35, calc: true },
      { name: 'Cambridge 0610 Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'igcsebio', bookPackId: 'prep' },
      { name: 'Cambridge 0610 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'igcsebio', bookPackId: 'exams' }
    ],
    asbio: [
      { name: 'Cambridge AS Biology 9700 — Paper 1 Multiple Choice (40 Qs · 75 min)', minutes: 75, qCount: 40, calc: true },
      { name: 'Cambridge AS Biology 9700 — Paper 2 Structured Drill (35 Qs · 75 min)', minutes: 75, qCount: 35, calc: true },
      { name: 'Cambridge 9700 AS Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'asbio', bookPackId: 'prep' },
      { name: 'Cambridge 9700 AS Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'asbio', bookPackId: 'exams' }
    ],
    a2bio: [
      { name: 'Cambridge A2 Biology 9700 — Paper 4 Theory Simulation (40 Qs · 120 min)', minutes: 120, qCount: 40, calc: true },
      { name: 'Cambridge A2 Biology 9700 — Paper 5 Planning & Analysis (25 Qs · 75 min)', minutes: 75, qCount: 25, calc: true },
      { name: 'Cambridge 9700 A2 Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'a2bio', bookPackId: 'prep' },
      { name: 'Cambridge 9700 A2 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'a2bio', bookPackId: 'exams' }
    ],
    aqao: [
      { name: 'AQA GCSE 8300 — Paper 1H Higher Non-Calc (40 Qs · 90 min)', minutes: 90, qCount: 40, calc: false },
      { name: 'AQA GCSE 8300 — Paper 2H/3H Higher Calc (40 Qs · 90 min)', minutes: 90, qCount: 40, calc: true },
      { name: 'OxfordAQA 9260 — Extension 1E/2E (45 Qs · 120 min)', minutes: 120, qCount: 45, calc: true },
      { name: 'OxfordAQA 9233 (2029) — Extension P1/P2 (40 Qs · 90 min)', minutes: 90, qCount: 40, calc: true },
      { name: 'AQA O/GCSE Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'aqao', bookPackId: 'prep' },
      { name: 'AQA O/GCSE Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'aqao', bookPackId: 'exams' }
    ],
    aqaas: [
      { name: 'AQA AS 7356 — Paper 1 Pure & Mechanics (35 Qs · 90 min)', minutes: 90, qCount: 35, calc: true },
      { name: 'AQA AS 7356 — Paper 2 Pure & Statistics (35 Qs · 90 min)', minutes: 90, qCount: 35, calc: true },
      { name: 'OxfordAQA 9660 — Unit P1 / PSM1 (35 Qs · 90 min)', minutes: 90, qCount: 35, calc: true },
      { name: 'OxfordAQA 9760 (2028) — Units 1–3 (30 Qs · 75 min)', minutes: 75, qCount: 30, calc: true },
      { name: 'AQA AS Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'aqaas', bookPackId: 'prep' },
      { name: 'AQA AS Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'aqaas', bookPackId: 'exams' }
    ],
    aqaa2: [
      { name: 'AQA A-level 7357 — Paper 1 Pure (40 Qs · 120 min)', minutes: 120, qCount: 40, calc: true },
      { name: 'AQA A-level 7357 — Paper 2 Pure & Mech (40 Qs · 120 min)', minutes: 120, qCount: 40, calc: true },
      { name: 'AQA A-level 7357 — Paper 3 Pure & Stats (40 Qs · 120 min)', minutes: 120, qCount: 40, calc: true },
      { name: 'OxfordAQA 9660 P2 / 9760 Units 4–6 (30–45 Qs)', minutes: 150, qCount: 45, calc: true },
      { name: 'AQA A2 Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'aqaa2', bookPackId: 'prep' },
      { name: 'AQA A2 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'aqaa2', bookPackId: 'exams' }
    ],
    apphys1: [
      { name: 'AP® Physics 1 — Section I Multiple Choice (40 Qs · 80 min · 2025–26 CED)', minutes: 80, qCount: 40, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Physics 1 — Section II Structured Free Response (4 FRQs · 100 min)', minutes: 100, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Physics 1 Book 1 — Complete Preparation Book incl. Fluids (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apphys1', bookPackId: 'prep' },
      { name: 'AP® Physics 1 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apphys1', bookPackId: 'exams' }
    ],
    apphys2: [
      { name: 'AP® Physics 2 — Section I Multiple Choice (40 Qs · 80 min · 2025–26 CED)', minutes: 80, qCount: 40, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Physics 2 — Section II Structured Free Response (4 FRQs · 100 min)', minutes: 100, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Physics 2 Book 1 — Complete Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apphys2', bookPackId: 'prep' },
      { name: 'AP® Physics 2 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apphys2', bookPackId: 'exams' }
    ],
    apphyscm: [
      { name: 'AP® Physics C: Mechanics — Section I MCQ (40 Qs · 80 min · Calculus-Based)', minutes: 80, qCount: 40, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Physics C: Mechanics — Section II Structured FRQ (4 FRQs · 100 min)', minutes: 100, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Physics C: Mechanics Book 1 — Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apphyscm', bookPackId: 'prep' },
      { name: 'AP® Physics C: Mechanics Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apphyscm', bookPackId: 'exams' }
    ],
    apphyscem: [
      { name: 'AP® Physics C: E&M — Section I MCQ (40 Qs · 80 min · Calculus-Based)', minutes: 80, qCount: 40, calc: true, typeFilter: 'mcq' },
      { name: 'AP® Physics C: E&M — Section II Structured FRQ (4 FRQs · 100 min)', minutes: 100, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'AP® Physics C: E&M Book 1 — Preparation Book (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'apphyscem', bookPackId: 'prep' },
      { name: 'AP® Physics C: E&M Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'apphyscem', bookPackId: 'exams' }
    ],
    aslevel: [
      { name: 'Cambridge 9709 — Paper 1 (Pure Mathematics 1)', minutes: 115, qCount: 11, calc: true, domains: ['Indices, Surds', 'Simultaneous', 'Graphs', 'Coordinate', 'Trigonometry', 'Differentiation', 'Circular', 'Sequences'] },
      { name: 'Cambridge 9709 — Paper 2 (Pure Mathematics 2)', minutes: 75, qCount: 8, calc: true, domains: ['Pure Mathematics 2'] },
      { name: 'Cambridge 9709 — Paper 4 (Mechanics)', minutes: 75, qCount: 7, calc: true, bankId: 'aslevel', domains: ['Forces', 'Newton', 'Energy', 'Kinematics'] },
      { name: 'Cambridge 9709 — Paper 5 (Probability & Statistics 1)', minutes: 75, qCount: 7, calc: true, domains: ['Data', 'Permutations', 'Probability', 'Discrete', 'Binomial', 'Normal'] },
      { name: 'Edexcel IAL — Pure Mathematics 1 (WMA11)', minutes: 90, qCount: 10, calc: true, domains: ['Indices, Surds', 'Simultaneous', 'Graphs', 'Coordinate', 'Circular', 'Trigonometry', 'Differentiation'] },
      { name: 'Edexcel IAL — Pure Mathematics 2 (WMA12)', minutes: 90, qCount: 9, calc: true, domains: ['Pure Mathematics 2', 'Sequences', 'Series', 'Trigonometry', 'Differentiation'] },
      { name: 'Edexcel IAL — Mechanics 1 (WME01)', minutes: 90, qCount: 8, calc: true, bankId: 'aslevel', domains: ['Forces', 'Newton', 'Kinematics'] },
      { name: 'Edexcel IAL — Statistics 1 (WST01)', minutes: 90, qCount: 7, calc: true, domains: ['Data', 'Probability', 'Discrete', 'Normal'] }
    ],
    a2level: [
      { name: 'Cambridge 9709 — Paper 3 (Pure Mathematics 3)', minutes: 110, qCount: 11, calc: true, diffProfile: 'advanced_hl_a2', domains: ['Functions', 'Logarithmic', 'Trigonometry', 'Differentiation', 'Integration', 'Algebra', 'Complex', 'Vectors', 'Numerical', 'Differential'] },
      { name: 'Cambridge 9709 — Paper 4 (A-Level Mechanics)', minutes: 75, qCount: 7, calc: true, bankId: 'a2level', diffProfile: 'advanced_hl_a2', domains: ['Mechanics: Momentum'] },
      { name: 'Cambridge 9709 — Paper 5 (Probability & Statistics 1)', minutes: 75, qCount: 7, calc: true, bankId: 'aslevel', diffProfile: 'standard_extended_sl', domains: ['Data', 'Permutations', 'Probability', 'Discrete', 'Binomial', 'Normal'] },
      { name: 'Cambridge 9709 — Paper 6 (Probability & Statistics 2)', minutes: 75, qCount: 7, calc: true, diffProfile: 'advanced_hl_a2', domains: ['Poisson', 'Continuous', 'Sampling', 'Hypothesis'] },
      { name: 'Edexcel IAL — Pure Mathematics 3 (WMA13)', minutes: 90, qCount: 9, calc: true, diffProfile: 'advanced_hl_a2', domains: ['Functions', 'Logarithmic', 'Trigonometry', 'Differentiation', 'Integration', 'Numerical'] },
      { name: 'Edexcel IAL — Pure Mathematics 4 (WMA14)', minutes: 90, qCount: 8, calc: true, diffProfile: 'advanced_hl_a2', domains: ['Algebra', 'Integration', 'Vectors', 'Differential'] },
      { name: 'Edexcel IAL — Mechanics 2 (WME02)', minutes: 90, qCount: 8, calc: true, bankId: 'a2level', diffProfile: 'advanced_hl_a2', domains: ['Mechanics: Momentum'] },
      { name: 'Edexcel IAL — Statistics 2 (WST02)', minutes: 90, qCount: 7, calc: true, diffProfile: 'advanced_hl_a2', domains: ['Poisson', 'Continuous', 'Sampling', 'Hypothesis'] }
    ],
    ibsl: [
      {
        name: 'IB Math AA SL — Paper 1 (No Calculator)',
        minutes: 90, qCount: 9, calc: false, courseFilter: 'ib-aa-sl', paperFilter: 'P1',
        subSections: [
          { sectionTitle: 'Paper 1 Section A — Short-Response (No Technology)', qCount: 6, calc: false, courseFilter: 'ib-aa-sl', paperFilter: 'P1', ibSectionFilter: 'Section A', diffProfile: 'standard_extended_sl' },
          { sectionTitle: 'Paper 1 Section B — Extended-Response (No Technology)', qCount: 3, calc: false, courseFilter: 'ib-aa-sl', paperFilter: 'P1', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
        ]
      },
      {
        name: 'IB Math AA SL — Paper 2 (GDC Required)',
        minutes: 90, qCount: 9, calc: true, courseFilter: 'ib-aa-sl', paperFilter: 'P2',
        subSections: [
          { sectionTitle: 'Paper 2 Section A — Short-Response (GDC Required)', qCount: 6, calc: true, courseFilter: 'ib-aa-sl', paperFilter: 'P2', ibSectionFilter: 'Section A', diffProfile: 'standard_extended_sl' },
          { sectionTitle: 'Paper 2 Section B — Extended-Response (GDC Required)', qCount: 3, calc: true, courseFilter: 'ib-aa-sl', paperFilter: 'P2', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
        ]
      },
      { name: 'IB Math AI SL — Paper 1 (GDC Short-Response)', minutes: 90, qCount: 13, calc: true, courseFilter: 'ib-ai-sl', paperFilter: 'P1', ibSectionFilter: 'Section A', diffProfile: 'standard_extended_sl' },
      { name: 'IB Math AI SL — Paper 2 (GDC Extended-Response)', minutes: 90, qCount: 5, calc: true, courseFilter: 'ib-ai-sl', paperFilter: 'P2', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'IB MYP Mathematics — Standard eAssessment (On-Screen · GDC)', minutes: 120, qCount: 14, calc: true, courseFilter: 'ib-myp', paperFilter: 'MYP-Std', difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core' },
      { name: 'IB MYP Mathematics — Extended eAssessment (On-Screen · GDC)', minutes: 120, qCount: 16, calc: true, courseFilter: 'ib-myp', paperFilter: 'MYP-Ext', diffProfile: 'standard_extended_sl' }
    ],
    ibhl: [
      {
        name: 'IB Math AA HL — Paper 1 (No Calculator)',
        minutes: 120, qCount: 12, calc: false, courseFilter: 'ib-aa-hl', paperFilter: 'P1',
        subSections: [
          { sectionTitle: 'Paper 1 Section A — Short-Response (No Technology)', qCount: 9, calc: false, courseFilter: 'ib-aa-hl', paperFilter: 'P1', ibSectionFilter: 'Section A', diffProfile: 'advanced_hl_a2' },
          { sectionTitle: 'Paper 1 Section B — Extended-Response (No Technology)', qCount: 3, calc: false, courseFilter: 'ib-aa-hl', paperFilter: 'P1', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
        ]
      },
      {
        name: 'IB Math AA HL — Paper 2 (GDC Required)',
        minutes: 120, qCount: 12, calc: true, courseFilter: 'ib-aa-hl', paperFilter: 'P2',
        subSections: [
          { sectionTitle: 'Paper 2 Section A — Short-Response (GDC Required)', qCount: 9, calc: true, courseFilter: 'ib-aa-hl', paperFilter: 'P2', ibSectionFilter: 'Section A', diffProfile: 'advanced_hl_a2' },
          { sectionTitle: 'Paper 2 Section B — Extended-Response (GDC Required)', qCount: 3, calc: true, courseFilter: 'ib-aa-hl', paperFilter: 'P2', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
        ]
      },
      { name: 'IB Math AA HL — Paper 3 (Investigation · GDC Required)', minutes: 75, qCount: 2, calc: true, courseFilter: 'ib-aa-hl', paperFilter: 'P3', ibSectionFilter: 'Paper 3', structuredOnly: true, minIrtB: 0.25, diffProfile: 'investigation_finals' },
      { name: 'IB Math AI HL — Paper 1 (GDC Short-Response)', minutes: 120, qCount: 15, calc: true, courseFilter: 'ib-ai-hl', paperFilter: 'P1', ibSectionFilter: 'Section A', diffProfile: 'advanced_hl_a2' },
      { name: 'IB Math AI HL — Paper 2 (GDC Extended-Response)', minutes: 120, qCount: 6, calc: true, courseFilter: 'ib-ai-hl', paperFilter: 'P2', ibSectionFilter: 'Section B', structuredOnly: true, diffProfile: 'extended_frq_sec_b' },
      { name: 'IB Math AI HL — Paper 3 (Investigation · GDC Required)', minutes: 75, qCount: 2, calc: true, courseFilter: 'ib-ai-hl', paperFilter: 'P3', ibSectionFilter: 'Paper 3', structuredOnly: true, minIrtB: 0.25, diffProfile: 'investigation_finals' }
    ],
    act2: [
      { name: 'ACT® International Subject Test — Mathematics 1 (CBT)', minutes: 60, qCount: 50, calc: true, domains: ['algebra', 'functions', 'geometry', 'trigonometry', 'statistics'] },
      { name: 'ACT 2 Math L1 Book 1 — Preparation Textbook (225 Qs)', minutes: 0, qCount: 225, calc: true, bookTrack: 'act2', bookPackId: 'prep' },
      { name: 'ACT 2 Math L1 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'act2', bookPackId: 'exams' }
    ],
    act2l2: [
      { name: 'ACT® International Subject Test — Mathematics 2 (Advanced CBT)', minutes: 60, qCount: 50, calc: true, diffProfile: 'advanced_hl_a2', domains: ['complex', 'matrices', 'vectors', 'functions', 'trigonometry', 'limits'] },
      { name: 'ACT 2 Math L2 Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'act2l2', bookPackId: 'prep' },
      { name: 'ACT 2 Math L2 Book 2 — 20 Timed Practice Exams (800 Qs)', minutes: 0, qCount: 800, calc: true, bookTrack: 'act2l2', bookPackId: 'exams' }
    ],
    act2phys: [
      {
        name: 'ACT® International Subject Test — Physics CBT (76 Qs · Two 45-min Sessions)',
        minutes: 90,
        qCount: 76,
        calc: true,
        domains: ['Kinematics', 'Forces', 'Work', 'Waves', 'Electrostatics', 'Electromagnetism', 'Thermodynamics', 'Quantum'],
        subSections: [
          { sectionTitle: 'Session 1 — Mechanics, Waves & Optics (38 Qs · 45 min · Calculator)', qCount: 38, calc: true, domains: ['Kinematics', 'Forces', 'Work', 'Waves'] },
          { sectionTitle: 'Session 2 — E&M, Thermodynamics & Quantum (38 Qs · 45 min · Calculator)', qCount: 38, calc: true, domains: ['Electrostatics', 'Electromagnetism', 'Thermodynamics', 'Quantum'] }
        ]
      },
      { name: 'ACT 2 Physics Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'act2phys', bookPackId: 'prep' },
      { name: 'ACT 2 Physics Book 2 — 20 Timed Session Papers (760 Qs)', minutes: 0, qCount: 760, calc: true, bookTrack: 'act2phys', bookPackId: 'exams' }
    ],
    act2chem: [
      {
        name: 'ACT® International Subject Test — Chemistry CBT (76 Qs · Two 45-min Sessions)',
        minutes: 90,
        qCount: 76,
        calc: true,
        domains: ['Matter', 'Bonding', 'Reactions', 'Gases', 'Energetics', 'Equilibrium', 'Acids', 'Organic'],
        subSections: [
          { sectionTitle: 'Session 1 — Atomic Theory, Bonding, Stoichiometry & Gases (38 Qs · 45 min)', qCount: 38, calc: true, domains: ['Matter', 'Bonding', 'Reactions', 'Gases'] },
          { sectionTitle: 'Session 2 — Kinetics, Equilibrium, Acids-Redox & Lab (38 Qs · 45 min)', qCount: 38, calc: true, domains: ['Energetics', 'Equilibrium', 'Acids', 'Organic'] }
        ]
      },
      { name: 'ACT 2 Chemistry Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'act2chem', bookPackId: 'prep' },
      { name: 'ACT 2 Chemistry Book 2 — 20 Timed Session Papers (760 Qs)', minutes: 0, qCount: 760, calc: true, bookTrack: 'act2chem', bookPackId: 'exams' }
    ],
    act2bio: [
      {
        name: 'ACT® International Subject Test — Biology CBT (76 Qs · Two 45-min Sessions · No Calc)',
        minutes: 90,
        qCount: 76,
        calc: false,
        domains: ['Biochemistry', 'Respiration', 'Mendelian', 'Gene', 'Natural', 'Organ', 'Botany', 'Ecosystems'],
        subSections: [
          { sectionTitle: 'Session 1 — Biochemistry, Energetics, Inheritance & DNA (38 Qs · 45 min)', qCount: 38, calc: false, domains: ['Biochemistry', 'Respiration', 'Mendelian', 'Gene'] },
          { sectionTitle: 'Session 2 — Evolution, Physiology, Botany & Ecology (38 Qs · 45 min)', qCount: 38, calc: false, domains: ['Natural', 'Organ', 'Botany', 'Ecosystems'] }
        ]
      },
      { name: 'ACT 2 Biology Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: false, bookTrack: 'act2bio', bookPackId: 'prep' },
      { name: 'ACT 2 Biology Book 2 — 20 Timed Session Papers (760 Qs)', minutes: 0, qCount: 760, calc: false, bookTrack: 'act2bio', bookPackId: 'exams' }
    ],
    gmat: [
      {
        name: 'GMAT™ Focus Edition — Quantitative Reasoning CBT (21 Problem Solving Qs · 45 min · No Calc)',
        minutes: 45,
        qCount: 21,
        calc: false,
        diffProfile: 'advanced_hl_a2',
        domains: ['Arithmetic', 'Percents', 'Linear', 'Exponents', 'Inequalities', 'Functions', 'Word Problems', 'Counting', 'GMAT QR Strategy']
      },
      { name: 'GMAT™ Focus QR Book 1 — Preparation Textbook (225 Qs)', minutes: 0, qCount: 225, calc: false, bookTrack: 'gmat', bookPackId: 'prep' },
      { name: 'GMAT™ Focus QR Book 2 — 20 Timed Exams (420 Qs)', minutes: 0, qCount: 420, calc: false, bookTrack: 'gmat', bookPackId: 'exams' }
    ],
    gmatdi: [
      {
        name: 'GMAT™ Focus Edition — Data Insights CBT (20 Qs · 45 min · On-Screen Calculator)',
        minutes: 45,
        qCount: 20,
        calc: true,
        diffProfile: 'advanced_hl_a2',
        domains: ['DS — Number', 'DS — Algebra', 'DS — Word', 'Table Analysis', 'Graphics', 'Two-Part', 'Multi-Source']
      },
      { name: 'GMAT™ Focus DI Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: true, bookTrack: 'gmatdi', bookPackId: 'prep' },
      { name: 'GMAT™ Focus DI Book 2 — 20 Timed Exams (400 Qs)', minutes: 0, qCount: 400, calc: true, bookTrack: 'gmatdi', bookPackId: 'exams' }
    ],
    gmatvr: [
      {
        name: 'GMAT™ Focus Edition — Verbal Reasoning CBT (23 CR & RC Qs · 45 min · No Calc)',
        minutes: 45,
        qCount: 23,
        calc: false,
        diffProfile: 'advanced_hl_a2',
        domains: ['CR — Assumptions', 'CR — Strengthen', 'CR — Structure', 'CR — Paradox', 'RC — Main Idea', 'RC — Inference', 'RC — Business']
      },
      { name: 'GMAT™ Focus VR Book 1 — Preparation Textbook (200 Qs)', minutes: 0, qCount: 200, calc: false, bookTrack: 'gmatvr', bookPackId: 'prep' },
      { name: 'GMAT™ Focus VR Book 2 — 20 Timed Exams (460 Qs)', minutes: 0, qCount: 460, calc: false, bookTrack: 'gmatvr', bookPackId: 'exams' }
    ],
    addmath: [
      { name: 'Cambridge IGCSE® 0606 — Paper 1 (Non-Calculator · 80 Marks)', minutes: 120, qCount: 11, calc: false, diffProfile: 'advanced_hl_a2', domains: ['functions', 'quadratic', 'polynomial', 'logarithm', 'trigonometry', 'differentiation', 'integration'] },
      { name: 'Cambridge IGCSE® 0606 — Paper 2 (Calculator Allowed · 80 Marks)', minutes: 120, qCount: 11, calc: true, diffProfile: 'advanced_hl_a2', domains: ['functions', 'binomial', 'circular', 'permutation', 'differentiation', 'integration', 'kinematics', 'vector'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 1 (Non-Calculator)', minutes: 120, qCount: 11, calc: false, diffProfile: 'advanced_hl_a2', domains: ['functions', 'quadratic', 'polynomial', 'logarithm', 'trigonometry', 'differentiation'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 2 (Calculator Allowed)', minutes: 120, qCount: 11, calc: true, diffProfile: 'advanced_hl_a2', domains: ['functions', 'binomial', 'circular', 'differentiation', 'integration', 'kinematics', 'vector'] }
    ],
    edexcel: [
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 1F (Foundation Tier · Non-Calculator)', minutes: 120, qCount: 20, calc: false, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'number', 'algebra', 'coordinate', 'circle'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 2F (Foundation Tier · Calculator)', minutes: 120, qCount: 20, calc: true, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'number', 'algebra', 'coordinate', 'circle'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 1H (Higher Tier · Non-Calculator)', minutes: 120, qCount: 22, calc: false, diffProfile: 'standard_extended_sl', domains: ['number', 'algebra', 'functions', 'geometry', 'trigonometry', 'differentiation', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® 4MA1 — Paper 2H (Higher Tier · Calculator)', minutes: 120, qCount: 22, calc: true, diffProfile: 'standard_extended_sl', domains: ['surds', 'quadratic', 'series', 'circle', 'vector', 'kinematics', 'statistics'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM1 — Unit 1F (Foundation · Non-Calculator)', minutes: 120, qCount: 20, calc: false, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'number', 'algebra', 'coordinate'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM2 — Unit 2F (Foundation · Calculator)', minutes: 120, qCount: 20, calc: true, difficulties: ['easy', 'medium'], maxIrtB: 0.85, diffProfile: 'foundation_core', domains: ['foundation', 'functions', 'circle', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM1 — Unit 1H (Higher · Non-Calculator)', minutes: 120, qCount: 20, calc: false, diffProfile: 'standard_extended_sl', domains: ['number', 'algebra', 'coordinate', 'circle'] },
      { name: 'Pearson Edexcel IGCSE® Modular 4WM2 — Unit 2H (Higher · Calculator)', minutes: 120, qCount: 20, calc: true, diffProfile: 'standard_extended_sl', domains: ['functions', 'trigonometry', 'differentiation', 'histogram'] },
      { name: 'Pearson Edexcel IGCSE® Math B (4MB1) — Paper 1 (Short Compulsory · Non-Calculator)', minutes: 90, qCount: 26, calc: false, diffProfile: 'standard_extended_sl', domains: ['matrices', 'factor theorem', 'number', 'algebra', 'trigonometry', 'calculus'] },
      { name: 'Pearson Edexcel IGCSE® Math B (4MB1) — Paper 2 (Extended Structured · Calculator)', minutes: 150, qCount: 11, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b', domains: ['matrices', 'factor theorem', 'circle', 'vector', 'kinematics', 'probability'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 1 (Non-Calculator)', minutes: 120, qCount: 11, calc: false, bankId: 'addmath', diffProfile: 'advanced_hl_a2', domains: ['functions', 'quadratic', 'polynomial', 'logarithm', 'trigonometry', 'differentiation'] },
      { name: 'Pearson Edexcel IGCSE® Further Pure (4PM1) — Paper 2 (Calculator Allowed)', minutes: 120, qCount: 11, calc: true, bankId: 'addmath', diffProfile: 'advanced_hl_a2', domains: ['functions', 'binomial', 'circular', 'differentiation', 'integration', 'kinematics', 'vector'] }
    ],
    gaten: [
      { name: 'ETEC / Qiyas English GAT — Quantitative Aptitude CBT', minutes: 25, qCount: 24, calc: false, subtrackFilter: 'gat-en', domains: ['GAT Arithmetic', 'GAT Ratios', 'GAT Quantitative', 'GAT Data'] },
      { name: 'ETEC / Qiyas English SAAT — Mathematics Achievement CBT', minutes: 25, qCount: 24, calc: false, subtrackFilter: 'saat-en', domains: ['SAAT Logic', 'SAAT Functions', 'SAAT Trigonometry', 'SAAT Differential'] },
      { name: 'English GAT Book 1: Foundations & Number Sense (1,313 Qs)', minutes: 0, qCount: 1313, calc: false, bookTrack: 'qudrat', bookPackId: 'q1' },
      { name: 'English GAT Book 2: Complete Test Bank (575 Qs)', minutes: 0, qCount: 575, calc: false, bookTrack: 'qudrat', bookPackId: 'q2' },
      { name: 'English GAT Book 3: Data Charts & Graphs (370 Qs)', minutes: 0, qCount: 370, calc: false, bookTrack: 'qudrat', bookPackId: 'q3' },
      { name: 'English GAT Book 4: Complete Guide & Rules (2,162 Qs)', minutes: 0, qCount: 2162, calc: false, bookTrack: 'qudrat', bookPackId: 'q4' },
      { name: 'English GAT Book 5: Advanced Problem Models (604 Qs)', minutes: 0, qCount: 604, calc: false, bookTrack: 'qudrat', bookPackId: 'q5' },
      { name: 'English GAT Book 6: Comprehensive Mastery (2,572 Qs)', minutes: 0, qCount: 2572, calc: false, bookTrack: 'qudrat', bookPackId: 'q6' },
      { name: 'English GAT Book 7: Intensive Past Questions (476 Qs)', minutes: 0, qCount: 476, calc: false, bookTrack: 'qudrat', bookPackId: 'q7' },
      { name: 'English SAAT Part 1: Logic, Geometry & Algebra (1,427 Qs)', minutes: 0, qCount: 1427, calc: false, bookTrack: 'tahsili', bookPackId: 'p1' },
      { name: 'English SAAT Part 2: Functions, Trig & Calculus (1,322 Qs)', minutes: 0, qCount: 1322, calc: false, bookTrack: 'tahsili', bookPackId: 'p2' },
      { name: 'English SAAT Part 3: Full Exam Papers Bank (400 Qs)', minutes: 0, qCount: 400, calc: false, bookTrack: 'tahsili', bookPackId: 'p3' },
      { name: 'English SAAT Part 4: Intensive Timed Reviews (250 Qs)', minutes: 0, qCount: 250, calc: false, bookTrack: 'tahsili', bookPackId: 'p4' }
    ],
    olympiad: [
      { name: 'NSMO of KSA (Mawhiba) — National Olympiad CBT Simulation', minutes: 90, qCount: 25, calc: false, typeFilter: 'mcq', diffProfile: 'advanced_hl_a2', domains: ['NSMO of KSA', 'Olympiad Algebra', 'Modular Arithmetic', 'Diophantine', 'Circle Geometry', 'Invariants'] },
      { name: 'KAUST Mathematics Competition (KMC) — Qualifier & Thuwal Finals CBT', minutes: 90, qCount: 25, calc: false, typeFilter: 'mcq', diffProfile: 'advanced_hl_a2', domains: ['KAUST', 'Olympiad Algebra', 'Recurrence', 'Bijective Counting', 'Triangle Centers'] },
      { name: 'MAA AMC 10/12 & Kangaroo Math Arabia — Competition Simulation', minutes: 75, qCount: 25, calc: false, typeFilter: 'mcq', diffProfile: 'advanced_hl_a2', domains: ['Olympiad Algebra', 'Modular Arithmetic', 'Diophantine', 'Bijective Counting', 'Recurrence', 'Circle Geometry', 'Triangle Centers', 'Invariants'] },
      { name: 'Olympiad Stage 1 — Integer Entry Qualifier (000–999 · No Calculator)', minutes: 90, qCount: 15, calc: false, typeFilter: 'spr', diffProfile: 'advanced_hl_a2' },
      { name: 'Olympiad Stage 2 — National Finals Deductive Proof Paper (No Calculator)', minutes: 120, qCount: 6, calc: false, structuredOnly: true, diffProfile: 'investigation_finals' }
    ],
    mathai: [
      { name: 'Math for AI & Data Science — Foundations Assessment (Part A: Linear Algebra & Optimization)', minutes: 60, qCount: 20, calc: true, domains: ['Vectors', 'Matrices', 'Gradient Descent'] },
      { name: 'Math for AI & Data Science — Statistical Modeling & PCA (Part B)', minutes: 60, qCount: 20, calc: true, domains: ['Probability', 'Distributions', 'Regression', 'Principal Component'] }
    ],
    algebra: [
      { name: 'Algebra I — Comprehensive End-of-Course Exam (Part 1: Non-Calculator)', minutes: 45, qCount: 20, calc: false, domains: ['linear', 'inequalities', 'systems', 'exponents', 'polynomials'] },
      { name: 'Algebra I — Comprehensive End-of-Course Exam (Part 2: Calculator)', minutes: 45, qCount: 20, calc: true, domains: ['functions', 'quadratics', 'exponential', 'radicals', 'data'] }
    ],
    geo: [
      { name: 'Euclidean & Analytic Geometry — Comprehensive Exam', minutes: 60, qCount: 30, calc: true, domains: ['angles', 'triangles', 'congruence', 'similarity', 'trigonometry', 'circles', 'volume'] }
    ],
    alg2: [
      { name: 'Algebra II — Comprehensive End-of-Course Assessment', minutes: 60, qCount: 30, calc: true, domains: ['functions', 'complex', 'polynomials', 'rational', 'exponential', 'logarithmic', 'sequences', 'conics'] }
    ],
    precalc: [
      { name: 'Pre-Calculus — Comprehensive Examination (Section I MCQ)', minutes: 60, qCount: 30, calc: true, domains: ['functions', 'trigonometry', 'identities', 'vectors', 'polar', 'conics', 'matrices', 'limits'] },
      { name: 'Pre-Calculus Honors — Section II Multi-Part Free Response (6-pt FRQ)', minutes: 45, qCount: 4, calc: true, structuredOnly: true, diffProfile: 'extended_frq_sec_b' }
    ],
    calculus: [
      { name: 'Differential & Integral Calculus — Part A (Non-Calculator)', minutes: 50, qCount: 22, calc: false, domains: ['limits', 'derivatives', 'applications', 'integrals'] },
      { name: 'Differential & Integral Calculus — Part B (Graphing Calculator)', minutes: 40, qCount: 16, calc: true, domains: ['derivatives', 'integrals', 'differential-equations', 'series'] }
    ],
    linalg: [
      { name: 'University Linear Algebra — Midterm Examination (Systems, Matrices & Spaces)', minutes: 75, qCount: 20, calc: false, diffProfile: 'advanced_hl_a2', domains: ['vectors', 'systems', 'matrices', 'determinants', 'subspaces'] },
      { name: 'University Linear Algebra — Final Examination (Eigenvalues, Orthogonality & SVD)', minutes: 90, qCount: 25, calc: false, diffProfile: 'advanced_hl_a2', domains: ['transformations', 'eigenvalues', 'orthogonality', 'symmetric'] }
    ],
    mvc: [
      { name: 'Multivariable Calculus — Midterm Exam (3D Vectors, Partial Derivatives & Gradients)', minutes: 75, qCount: 20, calc: false, diffProfile: 'advanced_hl_a2', domains: ['vectors', 'curves', 'partial', 'gradient', 'optimization'] },
      { name: 'Multivariable Calculus — Final Exam (Multiple Integrals & Vector Calculus)', minutes: 90, qCount: 25, calc: false, diffProfile: 'advanced_hl_a2', domains: ['double', 'triple', 'line-integrals', 'green', 'stokes', 'divergence'] }
    ],
    odes: [
      { name: 'Ordinary Differential Equations — Comprehensive University Exam', minutes: 90, qCount: 25, calc: false, diffProfile: 'advanced_hl_a2', domains: ['first-order', 'separable', 'second-order', 'laplace', 'systems', 'series', 'boundary'] }
    ]
  };
  PAPERS['ib-myp'] = PAPERS.ibsl.slice(4, 6);
  PAPERS['ib-aa-sl'] = PAPERS.ibsl.slice(0, 2);
  PAPERS['ib-ai-sl'] = PAPERS.ibsl.slice(2, 4);
  PAPERS['ib-aa-hl'] = PAPERS.ibhl.slice(0, 3);
  PAPERS['ib-ai-hl'] = PAPERS.ibhl.slice(3, 6);
  PAPERS['ib-hl-p3'] = [PAPERS.ibhl[2], PAPERS.ibhl[5]];
  PAPERS['gat-en'] = [PAPERS.gaten[0]];
  PAPERS['saat-en'] = [PAPERS.gaten[1]];
  PAPERS['edexcel-4ma1-f'] = PAPERS.edexcel.slice(0, 2);
  PAPERS['edexcel-4ma1-h'] = PAPERS.edexcel.slice(2, 4);
  PAPERS['edexcel-4xma1'] = PAPERS.edexcel.slice(4, 8);
  PAPERS['edexcel-4xma1-f'] = PAPERS.edexcel.slice(4, 6);
  PAPERS['edexcel-4xma1-h'] = PAPERS.edexcel.slice(6, 8);
  PAPERS['edexcel-4mb1'] = PAPERS.edexcel.slice(8, 10);
  PAPERS['edexcel-4pm1'] = PAPERS.addmath.slice(2, 4);
  PAPERS['alevel-p1'] = [PAPERS.aslevel[0], PAPERS.aslevel[4]];
  PAPERS['alevel-p2'] = [PAPERS.aslevel[1], PAPERS.aslevel[5]];
  PAPERS['alevel-p3'] = [PAPERS.a2level[0], PAPERS.a2level[4], PAPERS.a2level[5]];
  PAPERS['alevel-m']  = [PAPERS.aslevel[2], PAPERS.a2level[1], PAPERS.aslevel[6], PAPERS.a2level[6]];
  PAPERS['alevel-s1'] = [PAPERS.aslevel[3], PAPERS.aslevel[7]];
  PAPERS['alevel-s2'] = [PAPERS.a2level[3], PAPERS.a2level[7]];

  function _ensureBank(viewId) {
    var canonicalId = _resolveBankTrack(viewId);
    if (window.fullExamBank && window.fullExamBank[canonicalId] && window.fullExamBank[canonicalId].pool) {
      return Promise.resolve(window.fullExamBank[canonicalId]);
    }
    if (window.CS_loadTrackBank) {
      return window.CS_loadTrackBank(canonicalId);
    }
    return fetch('/bank-data/' + canonicalId + '.json?v=20261105a')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d) {
          window.fullExamBank = window.fullExamBank || {};
          window.fullExamBank[canonicalId] = d;
        }
        return d;
      })
      .catch(function () { return null; });
  }

  function _cleanCapturedFigureHtml(rawHtml) {
    if (!rawHtml || typeof rawHtml !== 'string') return rawHtml || '';
    return rawHtml
      .replace(/\bcs-stack-table\b/g, '')
      .replace(/\sdata-label="[^"]*"/g, '');
  }

  function _fmtTableCell(val) {
    var s = val != null ? String(val) : '';
    var auto = typeof window.CSAutoMath === 'function' ? window.CSAutoMath(s) : s;
    return typeof _fmtBi === 'function' ? _fmtBi(auto) : auto;
  }

  function _renderQFig(q, activeLang) {
    var f = (window.CSItemLocale && typeof window.CSItemLocale.figure === 'function')
      ? window.CSItemLocale.figure(q, activeLang)
      : ((activeLang === 'ar' && q.figure_ar) ? q.figure_ar : (q.figure || q.fig || q.table));
    if (!f && q.figureHtml) return _cleanCapturedFigureHtml(q.figureHtml);
    if (!f) return '';
    if (typeof f === 'string') return _cleanCapturedFigureHtml(f);
    if ((f.type === 'table' || Array.isArray(f.headers) || Array.isArray(f.rows)) && !(Array.isArray(f.data) || Array.isArray(f.values) || Array.isArray(f.cells) || f.type === 'two_way_table' || f.type === 'twoWayTable' || (Array.isArray(f.rows) && f.rows[0] && typeof f.rows[0] === 'object' && !Array.isArray(f.rows[0])))) {
      var capRaw = (activeLang === 'ar' && (f.caption_ar || f.title_ar)) ? (f.caption_ar || f.title_ar) : (f.caption || f.title || '');
      var capHtml = capRaw ? ('<div class="cs-cbt-tbl-cap">' + _fmtTableCell(capRaw) + '</div>') : '';
      var hdrs = (Array.isArray(f.headers) ? f.headers : []).map(function (th) {
        return '<th>' + _fmtTableCell(th) + '</th>';
      }).join('');
      var rawRows = Array.isArray(f.rows) ? f.rows : (Array.isArray(f.data) ? f.data : []);
      var rws = rawRows.map(function (r) {
        return '<tr>' + (Array.isArray(r) ? r.map(function (c) {
          return '<td>' + _fmtTableCell(c) + '</td>';
        }).join('') : '<td>' + _fmtTableCell(r) + '</td>') + '</tr>';
      }).join('');
      var tblCls = 'exam-table cs-cbt-tbl' + (f.orientation === 'horizontal' ? ' exam-table-horiz' : '');
      return '<div class="exam-table-wrap cs-cbt-tbl-wrap">' + capHtml + '<table class="' + tblCls + '">' + (hdrs ? '<thead><tr>' + hdrs + '</tr></thead>' : '') + '<tbody>' + rws + '</tbody></table></div>';
    }
    if (window._renderFig) return _cleanCapturedFigureHtml(window._renderFig(f));
    if (window.renderMathFigure) return _cleanCapturedFigureHtml(window.renderMathFigure(f));
    return '';
  }

  function _isQuantComp(q) {
    if (!q) return false;
    if (q.qc_col_a && q.qc_col_b) return true;
    if (q.domain === 'Quantitative Comparisons' || q.domain === 'Quantitative Comparison') return true;
    var t = (q.text || q.q || '').trim();
    return (
      t.indexOf('قارن') !== -1 ||
      t.indexOf('Compare') !== -1 ||
      (t.indexOf('العمود A') !== -1 && t.indexOf('العمود B') !== -1) ||
      (t.indexOf('العمود أ') !== -1 && t.indexOf('العمود ب') !== -1) ||
      (t.indexOf('Quantity A') !== -1 && t.indexOf('Quantity B') !== -1) ||
      (t.indexOf('القيمة الأولى') !== -1 && t.indexOf('القيمة الثانية') !== -1) ||
      Boolean(q.val1 && q.val2)
    );
  }

  function _parseCompBoxes(q, langMode) {
    if (q && (q.qc_col_a || q.qc_col_a_ar)) {
      var mode = langMode || 'both';
      var caAr = q.qc_col_a_ar || q.qc_col_a || '';
      var cbAr = q.qc_col_b_ar || q.qc_col_b || '';
      var caEn = q.qc_col_a || q.qc_col_a_ar || '';
      var cbEn = q.qc_col_b || q.qc_col_b_ar || '';
      var ctxAr = q.qc_context_ar || '';
      var ctxEn = q.qc_context || '';
      var v1, v2, ctxOut;
      if (mode === 'ar') {
        v1 = caAr; v2 = cbAr; ctxOut = ctxAr || ctxEn;
      } else if (mode === 'en') {
        v1 = caEn; v2 = cbEn; ctxOut = ctxEn || ctxAr;
      } else {
        v1 = (caAr && caEn && caAr !== caEn) ? (caAr + ' <span class="cbt-comp-sub">(' + caEn + ')</span>') : (caAr || caEn);
        v2 = (cbAr && cbEn && cbAr !== cbEn) ? (cbAr + ' <span class="cbt-comp-sub">(' + cbEn + ')</span>') : (cbAr || cbEn);
        ctxOut = (ctxAr && ctxEn && ctxAr !== ctxEn) ? (ctxAr + ' / ' + ctxEn) : (ctxAr || ctxEn);
      }
      return { context: ctxOut, val1: v1, val2: v2 };
    }

    var t = (q.text || q.q || '').trim();
    var val1 = q.val1 || '', val2 = q.val2 || '', context = q.context || '';

    if (!val1 && !val2) {
      var clean = t.replace(/<strong>قارن\s*\/?\s*Compare:?<\/strong>/i, '').trim();
      var emMatch = clean.match(/<em>([\s\S]*?)<\/em>/i);
      var arPart = clean.replace(/<em>[\s\S]*?<\/em>/i, '').trim();
      var enPart = emMatch ? emMatch[1].trim() : '';

      var colAMatch = arPart.match(/(?:العمود\s*[Aأ]|القيمة\s*الأولى|Quantity\s*A)\s*[:：\-]?\s*([^\n\r<]+)/i);
      var colBMatch = arPart.match(/(?:العمود\s*[Bب]|القيمة\s*الثانية|Quantity\s*B)\s*[:：\-]?\s*([^\n\r<]+)/i);

      var splitColA = arPart.split(/(?:العمود\s*[Aأ]|القيمة\s*الأولى|Quantity\s*A)\s*[:：\-]?/i);
      if (splitColA.length > 1) {
        var rawCtx = splitColA[0].replace(/<br\s*\/?>/gi, ' ').trim();
        if (rawCtx) {
          context = rawCtx;
        }
      }

      if (colAMatch) val1 = colAMatch[1].trim();
      if (colBMatch) val2 = colBMatch[1].trim();

      if (enPart) {
        var enColAMatch = enPart.match(/Quantity\s*A\s*[:：\-]?\s*([^\n\r<]+)/i);
        var enColBMatch = enPart.match(/Quantity\s*B\s*[:：\-]?\s*([^\n\r<]+)/i);
        var enSplit = enPart.split(/Quantity\s*A\s*[:：\-]?/i);
        var enCtx = (enSplit.length > 1) ? enSplit[0].replace(/<br\s*\/?>/gi, ' ').trim() : '';

        if (enCtx && context && context !== enCtx) {
          context = context + ' / ' + enCtx;
        } else if (!context && enCtx) {
          context = enCtx;
        }

        if (enColAMatch && enColAMatch[1].trim() !== val1) {
          val1 = val1 + ' <span class="cbt-comp-sub">(' + enColAMatch[1].trim() + ')</span>';
        }
        if (enColBMatch && enColBMatch[1].trim() !== val2) {
          val2 = val2 + ' <span class="cbt-comp-sub">(' + enColBMatch[1].trim() + ')</span>';
        }
      }
    }
    return { context: context, val1: val1, val2: val2 };
  }

  function _filterPoolForPaper(rawPool, paper) {
    var base = (rawPool || []).filter(function (q) {
      var d = (q.domain || '').toLowerCase();
      return d.indexOf('format') === -1 && d.indexOf('strategy') === -1 && d.indexOf('overview') === -1;
    });
    if (!paper) return base;

    // WP-37: Strict No-Calculator filter — never admit calc:true items into a No-Calc paper
    if (paper.calc === false) {
      base = base.filter(function (q) { return q.calc === false; });
    }
    if (paper.subtrackFilter) {
      var subFiltered = base.filter(function (q) { return q.subtrack === paper.subtrackFilter; });
      if (subFiltered.length) base = subFiltered;
    }
    if (paper.courseFilter) {
      var wantCrs = String(paper.courseFilter).toLowerCase();
      var crsFiltered = base.filter(function (q) {
        var qc = String(q.course || '').toLowerCase();
        return qc === wantCrs || (wantCrs === 'ib-myp' && qc.indexOf('ib-myp') === 0);
      });
      if (crsFiltered.length) base = crsFiltered;
    }
    if (paper.paperFilter) {
      var pFiltered = base.filter(function (q) {
        return q.paper && q.paper.indexOf(paper.paperFilter) !== -1;
      });
      if (pFiltered.length >= Math.min(2, paper.qCount || 2)) base = pFiltered;
    }
    if (paper.ibSectionFilter) {
      var ibSF = base.filter(function (q) { return q.ibSection === paper.ibSectionFilter; });
      if (ibSF.length >= Math.min(2, paper.qCount || 2)) base = ibSF;
    }
    if (paper.difficulties && paper.difficulties.length) {
      var df = base.filter(function (q) {
        return paper.difficulties.indexOf((q.difficulty || 'medium').toLowerCase()) !== -1;
      });
      var strictNoHard = paper.difficulties.indexOf('hard') === -1;
      if (df.length >= Math.min(4, paper.qCount || 4) || (strictNoHard && df.length > 0)) base = df;
    }
    if (typeof paper.maxIrtB === 'number') {
      var maxBF = base.filter(function (q) { return _getItemIRT(q).b <= paper.maxIrtB; });
      if (maxBF.length >= Math.min(4, paper.qCount || 4)) base = maxBF;
    }
    if (typeof paper.minIrtB === 'number') {
      var minBF = base.filter(function (q) { return _getItemIRT(q).b >= paper.minIrtB; });
      if (minBF.length >= Math.min(2, paper.qCount || 2)) base = minBF;
    }
    if (paper.structuredOnly) {
      var sFiltered = base.filter(function (q) { return q.type === 'structured' || q.type === 'proof'; });
      if (sFiltered.length) base = sFiltered;
    } else if (paper.typeFilter) {
      var tFiltered = base.filter(function (q) { return q.type === paper.typeFilter; });
      if (tFiltered.length) base = tFiltered;
    }
    if (paper.qcOnly) {
      var qcFiltered = base.filter(function (q) { return _isQuantComp(q); });
      if (qcFiltered.length) base = qcFiltered;
    }
    return base;
  }

  function _drawPaperPool(rawPool, paper, tracker) {
    if (paper && Array.isArray(paper.subSections) && paper.subSections.length) {
      var combined = [];
      paper.subSections.forEach(function (sub) {
        var subItems = _drawPaperPool(rawPool, sub, tracker).map(function (q) {
          return Object.assign({}, q, {
            sectionTitle: sub.sectionTitle || '',
            calc: typeof sub.calc === 'boolean' ? sub.calc : q.calc
          });
        });
        combined = combined.concat(subItems);
      });
      return combined;
    }
    if (paper && (paper.satStratified || paper.adaptiveTwoStage)) {
      return _drawSatAdaptiveModule(rawPool, {
        stage: paper.stage || 1,
        adaptiveTrack: paper.adaptiveTrack || 'routing',
        sprCount: (paper.stage === 2) ? 6 : 5
      });
    }
    var strictBase = _filterPoolForPaper(rawPool, paper);
    var domainFilter = paper && paper.domains;
    var pool = strictBase;
    if (domainFilter && domainFilter.length) {
      var filtered = strictBase.filter(function (q) {
        var d = ((q.domain || '') + ' ' + (q.text || q.q || '')).toLowerCase();
        return domainFilter.some(function (f) { return d.indexOf(f.toLowerCase()) !== -1; });
      });
      if (filtered.length >= Math.min(8, strictBase.length)) pool = filtered;
    }
    var targetCount = Math.min((paper && paper.qCount) || 20, strictBase.length);
    var effProfile = (paper && paper.diffProfile) || (paper && paper.difficulties && paper.difficulties.indexOf('hard') === -1 ? 'foundation_core' : 'standard_extended_sl');
    if (paper && typeof paper.qcRatio === 'number' && paper.qcRatio > 0 && targetCount >= 8) {
      var qcPool = strictBase.filter(function (q) { return _isQuantComp(q); });
      var nonQcPool = pool.filter(function (q) { return !_isQuantComp(q); });
      var qcTarget = Math.min(qcPool.length, Math.round(targetCount * paper.qcRatio));
      var nonQcTarget = Math.max(0, targetCount - qcTarget);
      var pickedNonQc = _pickBalancedWithProgression(nonQcPool, nonQcPool, nonQcTarget, tracker, effProfile);
      var pickedQc = _pickBalancedWithProgression(qcPool, qcPool, qcTarget, tracker, effProfile);
      return pickedNonQc.concat(pickedQc);
    }
    // IMPORTANT: pass strictBase (already No-Calc / subtrack / course / tier filtered) as backfill source!
    return _pickBalancedWithProgression(pool, strictBase, targetCount, tracker, effProfile);
  }

  function _isQuestionAnswered(idx) {
    var ans = _answers[idx];
    if (ans === undefined || ans === null) return false;
    if (typeof ans === 'object') {
      return window.CSStructuredFRQ ? window.CSStructuredFRQ.isStateAnswered(ans) : Object.keys(ans).length > 0;
    }
    return String(ans).trim() !== '';
  }

  function _setAndroidCBTMode(mode) {
    var overlay = document.getElementById('mock-exam-overlay');
    if (overlay) {
      overlay.classList.toggle('cbt-active-q', mode === 'active');
      overlay.classList.toggle('cbt-review-mode', mode === 'review');
      overlay.classList.toggle('cbt-results-mode', mode === 'results');
    }
    var progHud = document.getElementById('cbt-arena-progress');
    if (progHud && mode !== 'active') {
      progHud.style.display = 'none';
    }
    if (window.STANDALONE_ANDROID) {
      try {
        if (window.ClipSATNative && typeof window.ClipSATNative.setImmersiveMode === 'function') {
          window.ClipSATNative.setImmersiveMode(mode !== 'off');
        }
      } catch (_eImm) { }
      try {
        if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
      } catch (_eBack) { }
    }
    if (mode !== 'active') _closeAndroidMoreMenu();
  }

  function _clearAndroidCBTFitTimers() {
    if (_cbtFitRaf) {
      cancelAnimationFrame(_cbtFitRaf);
      _cbtFitRaf = 0;
    }
    while (_cbtFitTimers.length) {
      clearTimeout(_cbtFitTimers.pop());
    }
  }

  function _closeAndroidMoreMenu(restoreFocus) {
    var menu = document.getElementById('cbt-more-menu');
    var wasOpen = Boolean(menu && menu.classList.contains('show'));
    if (menu) menu.classList.remove('show');
    var btn = document.getElementById('cbt-more-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (restoreFocus && wasOpen && btn && document.documentElement && document.documentElement.classList.contains('device-tv')) {
      try {
        if (window.CSTvNav && typeof window.CSTvNav.focusElement === 'function') window.CSTvNav.focusElement(btn);
        else btn.focus({ preventScroll: true });
      } catch (_f) {}
    }
  }

  function _positionAndroidMoreMenu(menu, btn) {
    if (!menu || !btn) return;
    var vw = window.innerWidth || 960;
    var vh = window.innerHeight || 540;
    var br = btn.getBoundingClientRect();
    var isRtl = Boolean(document.documentElement && document.documentElement.dir === 'rtl');
    menu.style.position = 'fixed';
    menu.style.zIndex = '98500';
    menu.style.right = 'auto';
    menu.style.bottom = 'auto';
    var mw = menu.offsetWidth || 220;
    var mh = menu.offsetHeight || 180;
    var left = isRtl ? br.left : (br.right - mw);
    left = Math.max(8, Math.min(vw - mw - 8, Math.round(left)));
    var top = Math.round(br.bottom + 6);
    if (top + mh > vh - 10) {
      top = Math.max(8, Math.round(br.top - mh - 6));
    }
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  }

  window.cbtToggleAndroidMoreMenu = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var menu = document.getElementById('cbt-more-menu');
    var btn = document.getElementById('cbt-more-btn');
    if (!menu) return;
    var next = !menu.classList.contains('show');
    if (next) {
      menu.classList.add('show');
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        _positionAndroidMoreMenu(menu, btn);
      }
      if (typeof _updateHeaderTools === 'function') {
        try { _updateHeaderTools(); } catch (_eH) {}
      }
      if (document.documentElement && document.documentElement.classList.contains('device-tv')) {
        var firstItem = menu.querySelector('button:not([disabled])');
        if (firstItem) {
          setTimeout(function () {
            try {
              if (window.CSTvNav && typeof window.CSTvNav.focusElement === 'function') window.CSTvNav.focusElement(firstItem);
              else firstItem.focus({ preventScroll: true });
            } catch (_f) {}
          }, 20);
        }
      }
      if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    } else {
      _closeAndroidMoreMenu(true);
      if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    }
  };

  function _syncCBTViewportHeight() {
    var ov = document.getElementById('mock-exam-overlay');
    if (!ov || !ov.classList.contains('show')) return;
    var ih = window.innerHeight || 0;
    var vvh = (window.visualViewport && window.visualViewport.height) ? window.visualViewport.height : ih;
    var h = Math.round(vvh > 120 && ih > 120 ? Math.min(ih, vvh) : (ih || vvh));
    if (h > 120) {
      ov.style.setProperty('--cbt-vh', h + 'px');
    } else {
      ov.style.removeProperty('--cbt-vh');
    }
    ov.scrollTop = 0;
  }

  function _fitAndroidCBTQuestion() {
    _syncCBTViewportHeight();
    var overlay = document.getElementById('mock-exam-overlay');
    var body = document.getElementById('mock-exam-body');
    if (!overlay || !body || !overlay.classList.contains('show') || !overlay.classList.contains('cbt-active-q')) return;
    if (_isSubmitted || _viewMode !== 'cbt') return;
    var card = body.querySelector('.mock-q:not(.cbt-hidden)');
    if (!card) return;

    // Reset previous dynamic adjustments before measuring
    card.removeAttribute('data-cbt-fit');
    card.style.zoom = '';
    card.style.transform = '';
    card.style.transformOrigin = '';
    card.style.removeProperty('max-height');
    card.style.removeProperty('overflow');
    card.style.flexShrink = '';
    card.style.removeProperty('margin-top');
    card.style.removeProperty('margin-bottom');
    card.style.removeProperty('margin-left');
    card.style.removeProperty('margin-right');
    var fbSlot = card.querySelector('.cbt-check-feedback-slot');
    var hasFb = Boolean(fbSlot && fbSlot.textContent && fbSlot.textContent.trim().length > 0);
    card.classList.toggle('cbt-has-fb', hasFb);
    card.classList.remove('cbt-split-fig', 'cbt-allow-y-scroll', 'cbt-split-text', 'cbt-has-sfrq', 'cbt-sfrq-split');
    overlay.classList.remove('cbt-body-scroll');
    var figWrap = card.querySelector('.mock-q-figure');
    var figSvg = figWrap ? figWrap.querySelector('svg') : null;
    var figImg = figWrap ? figWrap.querySelector('img') : null;
    if (figSvg) { figSvg.style.maxHeight = ''; figSvg.style.maxWidth = ''; }
    if (figImg) { figImg.style.maxHeight = ''; figImg.style.maxWidth = ''; }
    card.querySelectorAll('.katex-display, table').forEach(function (el) {
      if (el.tagName === 'TABLE') {
        el.classList.remove('cs-stack-table', 'cs-tbl-compact', 'cs-tbl-tight');
      }
      el.style.fontSize = '';
      el.style.zoom = '';
      el.style.transform = '';
      el.style.transformOrigin = '';
    });

    var availH = body.clientHeight;
    var availW = body.clientWidth;
    if (!availH || !availW) return;

    // Adaptive 2x2 choice grid: only use 2x2 for genuinely short choices;
    // on TV or split-figure screens, force 1-column full-width whenever choices are long
    var isTv = Boolean(document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv'));
    var useSplit = Boolean(figWrap) && availW >= 540 && availW > availH * 1.05;
    var chList = card.querySelector('.mock-choices-list');
    var canShort2x2 = false;
    if (chList) {
      chList.classList.remove('cbt-choices-grid-2x2');
      var choiceTexts = chList.querySelectorAll('.mock-choice-text');
      var wideLimit = isTv ? 40 : 48;
      var anyTooLongFor2x2 = useSplit;
      if (choiceTexts.length >= 2 && choiceTexts.length <= 4) {
        var allShort = true;
        var allCompactMobile = true;
        for (var ci = 0; ci < choiceTexts.length; ci++) {
          var ct = choiceTexts[ci];
          var plain = (ct.textContent || '').replace(/\s+/g, ' ').trim();
          var hasComplex = Boolean(ct.querySelector('table, svg.mfig-svg, img, br, .katex-display'));
          if (plain.length > wideLimit || hasComplex) {
            anyTooLongFor2x2 = true;
          }
          if (plain.length > 28 || hasComplex || ct.querySelector('svg.mfig-svg')) {
            allShort = false;
            allCompactMobile = false;
          }
          if (plain.length > 20) allCompactMobile = false;
        }
        if (anyTooLongFor2x2) {
          chList.classList.remove('cbt-choices-wide-2x2');
        }
        canShort2x2 = allShort && !anyTooLongFor2x2;
        if (canShort2x2 && (availW >= 620 || (allCompactMobile && availW >= 340))) chList.classList.add('cbt-choices-grid-2x2');
      } else {
        chList.classList.remove('cbt-choices-wide-2x2');
      }
    }

    var hasSfrq = Boolean(card.querySelector('.cs-sfrq-widget'));
    if (hasSfrq) {
      card.classList.add('cbt-has-sfrq');
      if (availW >= 820 && availH >= 420) {
        card.classList.add('cbt-sfrq-split');
      }
    }

    // Short landscape screens: put question text left and choices right when no diagram or structured FRQ
    if (!figWrap && !hasSfrq && availW >= 620 && availH < 560 && !isTv) {
      card.classList.add('cbt-split-text');
    }

    // Side-by-side layout on landscape phones, tablets, desktops, and TV when a diagram or table is present
    if (useSplit) {
      card.classList.add('cbt-split-fig');
      var splitFigH = Math.max(110, Math.floor(availH - 24));
      if (figSvg) figSvg.style.maxHeight = splitFigH + 'px';
      if (figImg) figImg.style.maxHeight = splitFigH + 'px';
    } else if (figWrap) {
      var initFigH = hasFb
        ? Math.max(86, Math.min(165, Math.floor(availH * 0.24)))
        : Math.max(105, Math.min(220, Math.floor(availH * 0.34)));
      if (figSvg) figSvg.style.maxHeight = initFigH + 'px';
      if (figImg) figImg.style.maxHeight = initFigH + 'px';
    }

    // Enforce zero horizontal overflow on wide display math or 2D tables
    if (typeof window.CSFitWideMath === 'function') window.CSFitWideMath(card);
    if (typeof window.CSFitTables === 'function') window.CSFitTables(card);
    var innerW = Math.max(180, (useSplit ? Math.floor(availW * 0.54) : availW) - 24);
    card.querySelectorAll('.katex-display, table').forEach(function (el) {
      var hostW = el.parentElement ? el.parentElement.clientWidth : innerW;
      var limW = Math.max(120, Math.min(hostW || innerW, innerW));
      var curW = Math.max(el.scrollWidth || 0, el.offsetWidth || 0);
      if (curW > limW + 1) {
        var z1 = Math.max(0.45, ((limW - 2) / curW) * 0.98);
        el.style.zoom = z1.toFixed(3);
      }
    });

    // Progressive vertical fit so EVERY question + figure + table + choices fits 100% on one screen with zero scrolling
    function overflowsY() {
      return body.scrollHeight > body.clientHeight + 1 || card.scrollHeight > card.clientHeight + 1;
    }

    if (overflowsY() && canShort2x2 && chList && !chList.classList.contains('cbt-choices-grid-2x2')) {
      chList.classList.add('cbt-choices-grid-2x2');
    }
    if (overflowsY() && !figWrap && !hasSfrq && availW >= 620 && !isTv && !card.classList.contains('cbt-split-text')) {
      card.classList.add('cbt-split-text');
    }

    var cbtTables = card.querySelectorAll('table');
    if (overflowsY() && cbtTables.length) {
      cbtTables.forEach(function (t) { t.classList.add('cs-tbl-compact'); });
    }
    if (overflowsY() && figWrap && !useSplit) {
      var figSteps = [0.28, 0.23, 0.19, 0.15];
      for (var fi = 0; fi < figSteps.length && overflowsY(); fi++) {
        var hCap = Math.max(72, Math.floor(availH * figSteps[fi]));
        if (figSvg) figSvg.style.maxHeight = hCap + 'px';
        if (figImg) figImg.style.maxHeight = hCap + 'px';
      }
    }

    for (var tier = 1; tier <= 4 && overflowsY(); tier++) {
      card.setAttribute('data-cbt-fit', String(tier));
      if (tier === 2 && cbtTables.length) {
        cbtTables.forEach(function (t) { t.classList.add('cs-tbl-tight'); });
      }
      if (tier === 2 && figWrap && !useSplit) {
        var compactH = Math.max(72, Math.floor(availH * 0.17));
        if (figSvg) figSvg.style.maxHeight = compactH + 'px';
        if (figImg) figImg.style.maxHeight = compactH + 'px';
      }
      if (tier === 3 && figWrap && useSplit) {
        var splitCap = Math.max(96, Math.floor(availH * 0.72));
        if (figSvg) figSvg.style.maxHeight = splitCap + 'px';
        if (figImg) figImg.style.maxHeight = splitCap + 'px';
      }
    }

    if (overflowsY() && cbtTables.length && !useSplit) {
      cbtTables.forEach(function (t) {
        var curZ = parseFloat(t.style.zoom) || 1;
        if (curZ > 0.78) t.style.zoom = '0.78';
      });
    }

    // Final horizontal width lock after density shifts
    if (typeof window.CSFitWideMath === 'function') window.CSFitWideMath(card);
    if (typeof window.CSFitTables === 'function') window.CSFitTables(card);
    card.querySelectorAll('.katex-display, table').forEach(function (el) {
      var hostW = el.parentElement ? el.parentElement.clientWidth : innerW;
      var curW = Math.max(el.scrollWidth || 0, el.offsetWidth || 0);
      if (hostW > 80 && curW > hostW + 1) {
        var curZoom = parseFloat(el.style.zoom) || 1;
        var nextZoom = Math.max(0.42, curZoom * ((hostW - 2) / curW) * 0.98);
        el.style.zoom = nextZoom.toFixed(3);
      }
    });

    // After layout, verify no 2x2 choice overflows horizontally or wraps excessively tall
    if (chList && (chList.classList.contains('cbt-choices-wide-2x2') || chList.classList.contains('cbt-choices-grid-2x2'))) {
      var rows2x2 = chList.querySelectorAll('.mock-choice-row');
      for (var ri = 0; ri < rows2x2.length; ri++) {
        var rw = rows2x2[ri];
        var txtNode = rw.querySelector('.mock-choice-text');
        if (rw.scrollHeight > 118 || (txtNode && txtNode.scrollWidth > txtNode.clientWidth + 4)) {
          chList.classList.remove('cbt-choices-wide-2x2', 'cbt-choices-grid-2x2');
          break;
        }
      }
    }

    // Deterministic cross-browser exact-fit scaling (ZERO vertical & horizontal scrolling on all platforms)
    card.style.setProperty('max-height', 'none', 'important');
    card.style.setProperty('overflow', 'visible', 'important');
    card.style.flexShrink = '0';
    var csBody = window.getComputedStyle ? window.getComputedStyle(body) : null;
    var padY = csBody ? ((parseFloat(csBody.paddingTop) || 0) + (parseFloat(csBody.paddingBottom) || 0)) : 16;
    var padX = csBody ? ((parseFloat(csBody.paddingLeft) || 0) + (parseFloat(csBody.paddingRight) || 0)) : 16;
    var topBarsH = 0;
    for (var bi = 0; bi < body.children.length; bi++) {
      var ch = body.children[bi];
      if (ch === card || (ch.classList && ch.classList.contains('cbt-hidden'))) continue;
      var chCs = window.getComputedStyle ? window.getComputedStyle(ch) : null;
      if (chCs && chCs.display === 'none') continue;
      var chMb = chCs ? ((parseFloat(chCs.marginTop) || 0) + (parseFloat(chCs.marginBottom) || 0)) : 0;
      topBarsH += (ch.offsetHeight || 0) + chMb;
    }
    var targetH = Math.max(100, body.clientHeight - padY - topBarsH - 8);
    var targetW = Math.max(180, body.clientWidth - padX - 6);
    var natH = Math.max(card.scrollHeight || 0, card.offsetHeight || 0);
    var natW = Math.max(card.scrollWidth || 0, card.offsetWidth || 0);
    var applyScale = function (s) {
      card.style.transform = 'scale(' + s.toFixed(4) + ')';
      card.style.transformOrigin = 'center center';
      var curH = Math.max(card.scrollHeight || 0, card.offsetHeight || 0, natH);
      var curW = Math.max(card.scrollWidth || 0, card.offsetWidth || 0, natW);
      var vTrim = Math.ceil((curH * (1 - s)) / 2) + 2;
      card.style.setProperty('margin-top', (-vTrim) + 'px', 'important');
      card.style.setProperty('margin-bottom', (-vTrim) + 'px', 'important');
      if (curW > targetW + 1) {
        var hTrim = Math.ceil((curW * (1 - s)) / 2) + 2;
        card.style.setProperty('margin-left', (-hTrim) + 'px', 'important');
        card.style.setProperty('margin-right', (-hTrim) + 'px', 'important');
      } else {
        card.style.removeProperty('margin-left');
        card.style.removeProperty('margin-right');
      }
    };
    if (natH > targetH + 1 || natW > targetW + 1) {
      var scale = Math.max(0.42, Math.min(targetH / natH, targetW / natW) * 0.98);
      applyScale(scale);
      if (body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth + 1) {
        var extraY = body.scrollHeight > body.clientHeight ? ((body.clientHeight - padY - 4) / Math.max(1, body.scrollHeight - padY)) : 1;
        var extraX = body.scrollWidth > body.clientWidth ? ((body.clientWidth - padX - 4) / Math.max(1, body.scrollWidth - padX)) : 1;
        scale = Math.max(0.38, scale * Math.min(extraY, extraX) * 0.97);
        applyScale(scale);
      }
    } else {
      card.style.removeProperty('max-height');
      card.style.removeProperty('overflow');
      card.style.flexShrink = '';
    }
    overlay.classList.remove('cbt-body-scroll');
    body.scrollTop = 0;
    body.scrollLeft = 0;
  }

  function _scheduleAndroidCBTFit() {
    _clearAndroidCBTFitTimers();
    _cbtFitRaf = requestAnimationFrame(function () {
      _cbtFitRaf = 0;
      _fitAndroidCBTQuestion();
    });
    var bodyEl = document.getElementById('mock-exam-body');
    if (bodyEl) {
      bodyEl.querySelectorAll('img').forEach(function (img) {
        if (!img._cbtFitWired && !img.complete) {
          img._cbtFitWired = true;
          img.addEventListener('load', function () { _fitAndroidCBTQuestion(); }, { once: true });
          img.addEventListener('error', function () { _fitAndroidCBTQuestion(); }, { once: true });
        }
      });
    }
    // Re-fit after async KaTeX typesetting, diagram/image loads, and macOS Fullscreen Space animation (~650ms) settle
    [120, 320, 750, 950, 1400].forEach(function (ms) {
      _cbtFitTimers.push(setTimeout(function () { _fitAndroidCBTQuestion(); }, ms));
    });
    if (!_cbtFitResizeBound) {
      _cbtFitResizeBound = true;
      var _onWinResize = function () { _syncCBTViewportHeight(); _scheduleAndroidCBTFit(); };
      window.addEventListener('resize', _onWinResize);
      if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
        window.visualViewport.addEventListener('resize', _onWinResize);
      }
      window.addEventListener('orientationchange', function () {
        _cbtFitTimers.push(setTimeout(function () { _syncCBTViewportHeight(); _scheduleAndroidCBTFit(); }, 120));
      });
      document.addEventListener('fullscreenchange', function () {
        _syncCBTViewportHeight();
        _syncFullscreenBtn();
        _updateFooterNav();
        _scheduleAndroidCBTFit();
      });
      document.addEventListener('webkitfullscreenchange', function () {
        _syncCBTViewportHeight();
        _syncFullscreenBtn();
        _updateFooterNav();
        _scheduleAndroidCBTFit();
      });
      document.addEventListener('click', function (ev) {
        var menu = document.getElementById('cbt-more-menu');
        if (menu && menu.classList.contains('show')) {
          if (!ev.target || (!ev.target.closest('#cbt-more-menu') && !ev.target.closest('#cbt-more-btn'))) {
            _closeAndroidMoreMenu(false);
          }
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') {
          var menu = document.getElementById('cbt-more-menu');
          if (menu && menu.classList.contains('show')) {
            ev.stopPropagation();
            ev.preventDefault();
            _closeAndroidMoreMenu(true);
          }
        }
      });
    }
  }
  window.__csRefitCBT = _scheduleAndroidCBTFit;

  var _stepSpeechActiveBtn = null;
  function _stopStepAudio() {
    try {
      if (typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.stop === 'function') {
        window.CSListeningAudio.stop();
      }
    } catch (_sa0) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_sa) {}
    if (_stepSpeechActiveBtn) {
      try {
        _stepSpeechActiveBtn.classList.remove('is-playing');
        var ic = _stepSpeechActiveBtn.querySelector('.cbt-listen-ic, .cs-listen-ic');
        var lb = _stepSpeechActiveBtn.querySelector('.cbt-listen-lbl, .cs-listen-lbl');
        var isAr = document.documentElement && document.documentElement.lang === 'ar';
        if (ic) ic.textContent = '▶';
        if (lb) lb.textContent = isAr ? 'استماع للصوت' : 'Play Audio';
      } catch (_sb) {}
      _stepSpeechActiveBtn = null;
    }
  }
  window.cbtToggleStepAudio = function (btn, qIdx) {
    var q = _pool && _pool[qIdx];
    if (!q) return;
    var preUrl = (typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function')
      ? window.CSListeningAudio.resolveUrl(q)
      : (q.audio || '');
    if (preUrl && typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.playUrl === 'function') {
      var pEl = btn && btn.closest ? btn.closest('.cs-listen-player') : null;
      window.CSListeningAudio.playUrl(preUrl, btn, pEl);
      return;
    }
    var wasSame = (_stepSpeechActiveBtn && _stepSpeechActiveBtn === btn && btn.classList.contains('is-playing'));
    _stopStepAudio();
    if (wasSame) return;
    var isAr = document.documentElement && document.documentElement.lang === 'ar';
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      var hint = btn && btn.parentElement && btn.parentElement.querySelector('.cbt-listen-hint');
      if (hint) hint.textContent = isAr ? 'الصوت التلقائي غير مدعوم في هذا المتصفح — النص المسموع معروض بالأسفل' : 'Speech playback unavailable on this browser — full listening script is displayed below';
      return;
    }
    var raw = String(q.text || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/🎙️\s*\[[^\]]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return;
    try {
      var utter = new window.SpeechSynthesisUtterance(raw);
      utter.lang = 'en-US';
      utter.rate = 0.94;
      utter.pitch = 1.0;
      _stepSpeechActiveBtn = btn;
      if (btn) {
        btn.classList.add('is-playing');
        var ic = btn.querySelector('.cbt-listen-ic, .cs-listen-ic');
        var lb = btn.querySelector('.cbt-listen-lbl, .cs-listen-lbl');
        if (ic) ic.textContent = '⏹';
        if (lb) lb.textContent = isAr ? 'إيقاف الصوت' : 'Stop Audio';
      }
      utter.onend = function () { _stopStepAudio(); };
      utter.onerror = function () { _stopStepAudio(); };
      window.speechSynthesis.speak(utter);
    } catch (_se) {
      _stopStepAudio();
    }
  };

  function _goToQuestion(idx) {
    if (idx < 0 || idx >= _pool.length) return;
    _stopStepAudio();
    _curIdx = idx;
    if (!_isSubmitted && _viewMode === 'cbt') _setAndroidCBTMode('active');

    var body = document.getElementById('mock-exam-body');
    if (!body) return;

    if (_paper && _paper.isSatBank && !_isSubmitted && _viewMode === 'cbt') {
      _renderSatBankActiveQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      _saveSatBankProgress();
      body.scrollTop = 0;
      _scheduleAndroidCBTFit();
      return;
    }

    if (_paper && _paper.isBookBank && !_isSubmitted && _viewMode === 'cbt') {
      _renderBookBankActiveQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      _saveBookBankProgress();
      body.scrollTop = 0;
      _scheduleAndroidCBTFit();
      return;
    }

    if (_isVirtualizedStandardCBT()) {
      _renderActiveVirtualizedStandardQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      body.scrollTop = 0;
      _scheduleAndroidCBTFit();
      return;
    }

    var qs = body.querySelectorAll('.mock-q');
    qs.forEach(function (el, i) {
      if (_viewMode === 'all') {
        el.classList.remove('cbt-hidden');
      } else {
        if (i === idx) el.classList.remove('cbt-hidden');
        else el.classList.add('cbt-hidden');
      }
    });

    _updateHeaderTools();
    _updateFooterNav();
    if (!_isTestingMode() && !_isSubmitted && _checkedItems[idx]) {
      _renderStandardCheckFeedback(idx);
    }
    _typesetMath(_viewMode === 'all' ? body : (document.getElementById('mock-q-' + idx) || body));

    body.scrollTop = 0;
    _scheduleAndroidCBTFit();
  }

  function _toggleFlag() {
    _flags[_curIdx] = !_flags[_curIdx];
    _updateHeaderTools();
    _updateFooterNav();
  }

  function _toggleViewMode() {
    _viewMode = (_viewMode === 'cbt' ? 'all' : 'cbt');
    var ovMode = document.getElementById('mock-exam-overlay');
    if (ovMode) ovMode.classList.toggle('cbt-active-q', _viewMode === 'cbt');
    _syncCBTViewportHeight();
    if (_paper && _paper.isSatBank && _viewMode === 'all') {
      var body = document.getElementById('mock-exam-body');
      if (body) {
        var html = _buildSatBankControlBarHtml();
        _pool.forEach(function (q, i) {
          html += _buildSatBankQCardHtml(q, i, _getCachedSatBankAsset(q), true);
        });
        body.innerHTML = html;
        _updateHeaderTools();
        _updateFooterNav();
        body.scrollTop = 0;
        return;
      }
    }
    if (!(_paper && (_paper.isSatBank || _paper.isBookBank)) && !_isSubmitted) {
      _renderQuestionsDOM(_viewMode === 'all');
    }
    _goToQuestion(_curIdx);
  }

  function _isFullscreenActive() {
    var ov = document.getElementById('mock-exam-overlay');
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement || (ov && ov.classList.contains('cbt-pseudo-fs')));
  }

  function _syncFullscreenBtn() {
    var fsBtn = document.getElementById('cbt-fs-btn');
    if (!fsBtn) return;
    var ar = _cbtIsAr();
    var active = _isFullscreenActive();
    var ic = typeof window.csIcon === 'function' ? window.csIcon(active ? 'minimize' : 'maximize', 14) : (active ? '⤢' : '⛶');
    var lbl = active ? (ar ? 'إنهاء' : 'Exit Full') : (ar ? 'ملء الشاشة' : 'Full Screen');
    fsBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    fsBtn.setAttribute('aria-label', active ? (ar ? 'إنهاء ملء الشاشة' : 'Exit Full Screen') : (ar ? 'ملء الشاشة' : 'Full Screen'));
    fsBtn.title = active ? (ar ? 'إنهاء ملء الشاشة (Esc)' : 'Exit Full Screen (Esc)') : (ar ? 'ملء الشاشة' : 'Full Screen');
    fsBtn.classList.toggle('is-fs-active', active);
    fsBtn.innerHTML = ic + ' <span class="cbt-fs-lbl">' + lbl + '</span>';
  }

  function _exitFullscreenSafe() {
    var ov = document.getElementById('mock-exam-overlay');
    var hadPseudo = Boolean(ov && ov.classList.contains('cbt-pseudo-fs'));
    if (ov) ov.classList.remove('cbt-pseudo-fs');
    try {
      var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (!fsEl) {
        if (hadPseudo) { _syncCBTViewportHeight(); _syncFullscreenBtn(); _scheduleAndroidCBTFit(); }
        return hadPseudo;
      }
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof ex === 'function') {
        var res = ex.call(document);
        if (res && typeof res.catch === 'function') res.catch(function () {});
      }
      _syncCBTViewportHeight();
      _syncFullscreenBtn();
      return true;
    } catch (_fsE) {
      _syncCBTViewportHeight();
      _syncFullscreenBtn();
      return hadPseudo;
    }
  }

  function _toggleFullscreen() {
    if (_isFullscreenActive()) {
      _exitFullscreenSafe();
      return;
    }
    if (document.documentElement && document.documentElement.classList.contains('device-tv')) {
      return;
    }
    var ov = document.getElementById('mock-exam-overlay');
    var fallbackPseudo = function () {
      if (ov) {
        ov.classList.add('cbt-pseudo-fs');
        _syncCBTViewportHeight();
        _syncFullscreenBtn();
        _scheduleAndroidCBTFit();
      }
    };
    try {
      var target = document.documentElement || ov;
      var req = target && (target.requestFullscreen || target.webkitRequestFullscreen);
      if (typeof req === 'function') {
        var res = req.call(target);
        if (res && typeof res.then === 'function') {
          res.then(function () {
            _syncCBTViewportHeight();
            _syncFullscreenBtn();
            _scheduleAndroidCBTFit();
          }).catch(fallbackPseudo);
        } else {
          setTimeout(function () {
            if (!document.fullscreenElement && !document.webkitFullscreenElement) fallbackPseudo();
            else { _syncCBTViewportHeight(); _syncFullscreenBtn(); _scheduleAndroidCBTFit(); }
          }, 80);
        }
      } else {
        fallbackPseudo();
      }
    } catch (_fsReq) {
      fallbackPseudo();
    }
  }

  function _updateHeaderTools() {
    var ar = _cbtIsAr();
    var isAndroid = Boolean(window.STANDALONE_ANDROID);
    var flagBtn = document.getElementById('cbt-flag-btn');
    if (flagBtn) {
      var isFlagged = !!_flags[_curIdx];
      flagBtn.classList.toggle('flagged', isFlagged);
      var flagIc = typeof window.csIcon === 'function' ? window.csIcon('flag', 14) : '';
      flagBtn.innerHTML = isAndroid
        ? flagIc
        : (isFlagged ? (flagIc + (ar ? ' مميز' : ' Flagged')) : (flagIc + (ar ? ' تمييز' : ' Flag')));
      flagBtn.style.display = _isSubmitted ? 'none' : 'inline-flex';
    }
    var modeBtn = document.getElementById('cbt-mode-switch-btn');
    if (modeBtn) {
      var isTest = _isTestingMode();
      modeBtn.classList.toggle('practice-on', !isTest);
      var bookIc = typeof window.csIcon === 'function' ? window.csIcon('book', 14) : '';
      var clkIc = typeof window.csIcon === 'function' ? window.csIcon('clock', 14) : '';
      modeBtn.innerHTML = isTest ? (bookIc + (ar ? ' وضع التدريب' : ' Practice Mode')) : (clkIc + (ar ? ' وضع الاختبار' : ' Testing Mode'));
      modeBtn.title = isTest
        ? 'Switch to untimed Practice Mode to check answers as you go'
        : 'Switch to timed Testing Mode (no answer checking until submit)';
      modeBtn.style.display = _isSubmitted ? 'none' : (isAndroid ? 'flex' : 'inline-flex');
    }
    var modeMirror = document.querySelector('#cbt-more-menu [data-cbt-mode-mirror="1"]');
    if (modeMirror) {
      var isTestM = _isTestingMode();
      var bookIcM = typeof window.csIcon === 'function' ? window.csIcon('book', 14) : '';
      var clkIcM = typeof window.csIcon === 'function' ? window.csIcon('clock', 14) : '';
      modeMirror.innerHTML = isTestM ? (bookIcM + ' ' + (ar ? 'وضع التدريب' : 'Practice Mode')) : (clkIcM + ' ' + (ar ? 'وضع الاختبار' : 'Testing Mode'));
      modeMirror.style.display = _isSubmitted ? 'none' : 'flex';
    }
    var isTvHdr = Boolean(document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv'));
    if (!isAndroid && !isTvHdr && !document.getElementById('cbt-fs-btn')) {
      var hdrEl = document.getElementById('mock-exam-header');
      var timerEl = document.getElementById('mock-exam-timer');
      if (hdrEl) {
        var newFs = document.createElement('button');
        newFs.id = 'cbt-fs-btn';
        newFs.type = 'button';
        newFs.className = 'hdr-btn cbt-fs-btn';
        newFs.addEventListener('click', _toggleFullscreen);
        if (timerEl && timerEl.parentNode === hdrEl) hdrEl.insertBefore(newFs, timerEl);
        else hdrEl.appendChild(newFs);
      }
    }
    _syncFullscreenBtn();
    var curQ = _pool[_curIdx];
    var effCalc = (_paper && typeof _paper.calc === 'boolean') ? _paper.calc : (curQ && typeof curQ.calc === 'boolean' ? curQ.calc : null);
    if (typeof effCalc === 'boolean' && !_isSubmitted) {
      if (effCalc === false && typeof window.closeFloatingCalc === 'function') {
        window.closeFloatingCalc();
      }
      if (typeof window.setFloatingCalcLocked === 'function') {
        window.setFloatingCalcLocked(effCalc === false, (_paper && _paper.name) || '');
      }
    }
    var titleEl = document.getElementById('mock-exam-title');
    if (titleEl && _paper) {
      if (isAndroid) {
        var isWideAnd = Boolean(typeof document !== 'undefined' && document.documentElement && document.documentElement.classList && (document.documentElement.classList.contains('device-tv') || document.documentElement.classList.contains('device-tablet')));
        var qTxt = isWideAnd
          ? ((ar ? ('س' + (_curIdx + 1) + ' من ' + _pool.length) : ('Q' + (_curIdx + 1) + ' of ' + _pool.length)) + '  |  ' + (_paper.name || ''))
          : ((_curIdx + 1) + '/' + _pool.length);
        titleEl.innerHTML = '<button type="button" class="cbt-and-qpill" onclick="window.toggleCBTPalette()" aria-label="Question navigator">'
          + '<span class="cbt-and-qpill-txt">' + qTxt + '</span>'
          + '<span class="cbt-and-qpill-sub">▾</span>'
          + '</button>';
      } else if (typeof effCalc === 'boolean' && !_isSubmitted) {
        var calcBadge = effCalc
          ? '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>'
          : '<span style="background:#b91c1c;padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:700;white-space:nowrap;flex-shrink:0">🚫 No Calc</span>';
        titleEl.innerHTML = '<span>' + _paper.name + '</span> ' + calcBadge;
      }
    }
  }

  function _shouldUseWide2x2Choices(choicesArr) {
    if (!Array.isArray(choicesArr) || choicesArr.length < 2 || choicesArr.length > 4) return false;
    var isTv = Boolean(typeof document !== 'undefined' && document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv'));
    var maxLen = isTv ? 36 : 44;
    for (var i = 0; i < choicesArr.length; i++) {
      var raw = String(choicesArr[i] == null ? '' : choicesArr[i]);
      if (/<table\b|<br\b|\\frac\b|\\sqrt\b|\\begin\b|\\displaystyle\b/i.test(raw)) return false;
      var plain = raw.replace(/<[^>]*>/g, ' ').replace(/\\\(|\\\)|\\\[|\\\]/g, '').replace(/\s+/g, ' ').trim();
      if (plain.length > maxLen) return false;
    }
    return true;
  }

  function _syncCBTArenaHud(answeredCount) {
    var overlay = document.getElementById('mock-exam-overlay');
    var hdr = document.getElementById('mock-exam-header');
    if (!overlay || !hdr) return;
    var hud = document.getElementById('cbt-arena-progress');
    if (_isSubmitted || !_pool.length || overlay.classList.contains('cbt-review-mode') || overlay.classList.contains('cbt-results-mode')) {
      if (hud) hud.style.display = 'none';
      return;
    }
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'cbt-arena-progress';
      hud.className = 'cbt-arena-progress';
      hud.setAttribute('aria-hidden', 'true');
      hdr.insertAdjacentElement('afterend', hud);
    }
    var ar = _cbtIsAr();
    var total = Math.max(1, _pool.length);
    var curNum = Math.min(total, Math.max(1, _curIdx + 1));
    var pct = Math.max(4, Math.min(100, Math.round((curNum / total) * 100)));
    var qLabel = ar
      ? (curNum + ' / ' + total + ' سؤال')
      : (curNum + ' / ' + total + ' Questions');
    var statusLabel = ar
      ? ('المجاب: ' + answeredCount + ' / ' + total)
      : ('Answered: ' + answeredCount + ' / ' + total);
    hud.style.display = 'flex';
    hud.innerHTML = '<div class="cbt-arena-prog-pill">'
      + '<div class="cbt-arena-prog-fill" style="width:' + pct + '%"></div>'
      + '<span class="cbt-arena-prog-txt">' + qLabel + '</span>'
      + '</div>'
      + '<span class="cbt-arena-prog-frac">' + curNum + '/' + total + '</span>'
      + '<span class="cbt-arena-score-pill">' + statusLabel + '</span>';
  }

  function _updateFooterNav() {
    var footer = document.getElementById('mock-exam-footer');
    if (!footer || _isSubmitted) return;

    var ar = _cbtIsAr();
    var isLast = (_curIdx === _pool.length - 1);
    var isFirst = (_curIdx === 0);

    var answeredCount = 0;
    for (var i = 0; i < _pool.length; i++) {
      if (_isQuestionAnswered(i)) answeredCount++;
    }
    _syncCBTArenaHud(answeredCount);

    var isSatBank = Boolean(_paper && _paper.isSatBank);
    var isBookBank = Boolean(_paper && _paper.isBookBank);
    var isSatFull = Boolean((isSatBank && _paper.satBankMode === 'full') || (isBookBank && _paper.bookBankMode === 'full'));
    var showCheck = !_isTestingMode();
    var isTvDev = Boolean(typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('device-tv'));
    var tvLegendHtml = isTvDev
      ? ('<div class="cbt-remote-legend" aria-hidden="true">'
        + (ar ? '[▲▼◀▶] تنقل · [OK] اختيار / تأكيد · [← رجوع] خروج' : '[▲▼◀▶ / A–D] Select · [OK] Confirm · [← Back] Exit')
        + '</div>')
      : '';

    if (window.STANDALONE_ANDROID) {
      var andCheckHtml = showCheck
        ? '<button type="button" class="cbt-nav-btn cbt-footer-check-btn cbt-and-check" onclick="window.cbtCheckCurrentAnswer()">' + (ar ? '✓ تحقق' : '✓ Check') + '</button>'
        : '';
      var andNextHtml = (isLast || isSatFull)
        ? '<button type="button" class="cbt-nav-btn cbt-nav-primary cbt-and-next" onclick="window.cbtShowReviewScreen()">' + (ar ? 'إنهاء الاختبار ✓' : 'Finish ✓') + '</button>'
        : '<button type="button" class="cbt-nav-btn cbt-nav-primary cbt-and-next" onclick="window.cbtNextQuestion()">' + (ar ? 'السؤال التالي ←' : 'Next Question →') + '</button>';
      footer.innerHTML = '<div class="mock-cbt-nav cbt-and-footer-nav">'
        + '<button type="button" class="cbt-nav-btn cbt-and-prev" onclick="window.cbtPrevQuestion()" ' + (isFirst ? 'disabled' : '') + '>' + (ar ? '→ السابق' : '← Prev') + '</button>'
        + tvLegendHtml
        + andCheckHtml
        + andNextHtml
        + '</div>';
      return;
    }

    var checkBtnHtml = showCheck
      ? '<button type="button" class="cbt-nav-btn cbt-footer-check-btn" onclick="window.cbtCheckCurrentAnswer()">✓ Check Answer</button>'
      : '';
    var _ic = function (n) { return typeof window.csIcon === 'function' ? window.csIcon(n, 14) : ''; };
    var viewAllBtnHtml = (isSatBank || isBookBank || _pool.length > 65)
      ? ''
      : '<button type="button" class="cbt-nav-btn" style="padding:6px 12px;font-size:.78rem" onclick="window.cbtToggleViewMode()">' + (_viewMode === 'cbt' ? _ic('grid') + '<span class="cbt-hide-sm"> View All</span>' : _ic('layers') + '<span class="cbt-hide-sm"> Single Q</span>') + '</button>';

    var html = '<div class="mock-cbt-nav">'
      + '<button type="button" class="cbt-nav-btn" onclick="window.cbtPrevQuestion()" ' + (isFirst ? 'disabled' : '') + '>←<span class="cbt-hide-sm"> Previous</span></button>'
      + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
      + '  <button type="button" class="cbt-q-pill" onclick="window.toggleCBTPalette()">'
      + '    <span>▤ <span class="cbt-hide-sm">Question </span>' + (_curIdx + 1) + '<span class="cbt-hide-sm"> of </span><span class="cbt-show-sm">/</span>' + _pool.length + '</span>'
      + '    <span class="cbt-q-pill-count">' + answeredCount + '/' + _pool.length + '</span>'
      + '  </button>'
      + checkBtnHtml
      + viewAllBtnHtml
      + '  <span class="cbt-remote-legend cbt-hide-sm" aria-hidden="true">[A–D] Select</span>'
      + '</div>';

    if (isLast || isSatFull) {
      var finishLabel = isSatFull
        ? 'Finish<span class="cbt-hide-sm"> &amp; Score Attempted</span>'
        : '<span class="cbt-hide-sm">Review &amp; </span>Finish →';
      html += '<div style="display:flex;gap:6px">';
      if (isSatFull && !isLast) {
        html += '<button type="button" class="cbt-nav-btn" onclick="window.cbtShowReviewScreen()">' + finishLabel + '</button>';
        html += '<button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.cbtNextQuestion()">Next Question →</button>';
      } else {
        html += '<button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.cbtShowReviewScreen()">' + finishLabel + '</button>';
      }
      html += '</div>';
    } else {
      html += '<button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.cbtNextQuestion()">Next Question →</button>';
    }
    html += '</div>';

    footer.innerHTML = html;
  }

  window.cbtPrevQuestion = function () {
    if (_curIdx > 0) _goToQuestion(_curIdx - 1);
  };

  window.cbtNextQuestion = function () {
    if (_curIdx < _pool.length - 1) _goToQuestion(_curIdx + 1);
    else window.cbtShowReviewScreen();
  };

  window.cbtToggleViewMode = function () {
    _toggleViewMode();
  };

  window.toggleCBTPalette = function () {
    var modal = document.getElementById('cbt-palette-modal');
    if (!modal) return;
    if (modal.classList.contains('show')) {
      modal.classList.remove('show');
    } else {
      _renderPalette(modal);
      modal.classList.add('show');
    }
  };

  window.closeCBTPalette = function () {
    var modal = document.getElementById('cbt-palette-modal');
    if (modal) modal.classList.remove('show');
  };

  function _renderPalette(container) {
    var ar = _cbtIsAr();
    var answeredCount = 0;
    var flaggedCount = 0;
    var gridHtml = '';

    for (var i = 0; i < _pool.length; i++) {
      var ans = _isQuestionAnswered(i);
      var flg = !!_flags[i];
      var act = (i === _curIdx);
      if (ans) answeredCount++;
      if (flg) flaggedCount++;

      var cls = 'cbt-pal-item' + (ans ? ' answered' : '') + (flg ? ' flagged' : '') + (act ? ' active' : '');
      gridHtml += '<button type="button" class="' + cls + '" onclick="window.cbtJumpQuestion(' + i + ')">' + (i + 1) + '</button>';
    }

    container.innerHTML = [
      '<div class="cbt-palette-card">',
      '<div class="cbt-pal-hdr">',
      '<h4>' + (ar ? 'لوحة التنقل بين الأسئلة' : 'Question Navigator Palette') + '</h4>',
      '<button type="button" class="mock-exit-btn" onclick="window.closeCBTPalette()" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">&times;</button>',
      '</div>',
      '<div class="cbt-pal-legend">',
      '<span style="display:flex;align-items:center;gap:5px"><span class="cbt-pal-swatch-ans"></span> ' + (ar ? 'تمت الإجابة (' : 'Answered (') + answeredCount + ')</span>',
      '<span style="display:flex;align-items:center;gap:5px"><span class="cbt-pal-swatch-unans"></span> ' + (ar ? 'غير مجاب (' : 'Unanswered (') + (_pool.length - answeredCount) + ')</span>',
      '<span style="display:flex;align-items:center;gap:5px">🚩 ' + (ar ? 'مميز للمراجعة (' : 'Marked for Review (') + flaggedCount + ')</span>',
      '</div>',
      '<div class="cbt-palette-grid">' + gridHtml + '</div>',
      '<div class="cbt-pal-foot">',
      '<button type="button" class="cbt-nav-btn" onclick="window.cbtShowReviewScreen()">' + (ar ? 'شاشة ملخص المراجعة' : 'Review Summary Screen') + '</button>',
      '<button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.closeCBTPalette()">' + (ar ? 'العودة للسؤال الحالي' : 'Back to Current Question') + '</button>',
      '</div>',
      '</div>'
    ].join('');
  }

  window.cbtJumpQuestion = function (idx) {
    window.closeCBTPalette();
    _goToQuestion(idx);
  };

  window.cbtShowReviewScreen = function () {
    window.closeCBTPalette();
    _setAndroidCBTMode('review');
    var body = document.getElementById('mock-exam-body');
    if (!body) return;
    var ar = _cbtIsAr();

    var answeredCount = 0;
    var flaggedCount = 0;
    var rowsHtml = '';
    var largePool = _pool.length > 80;
    var unansShown = 0;
    var omittedUnans = 0;

    for (var i = 0; i < _pool.length; i++) {
      var q = _pool[i];
      var ans = _isQuestionAnswered(i);
      var flg = !!_flags[i];
      if (ans) answeredCount++;
      if (flg) flaggedCount++;

      if (largePool && !ans && !flg) {
        if (unansShown >= 50) {
          omittedUnans++;
          continue;
        }
        unansShown++;
      }

      var statusBadge = ans
        ? '<span class="cbt-status-badge is-ok">' + (ar ? '✓ مجاب' : '✓ Answered') + '</span>'
        : '<span class="cbt-status-badge is-warn">' + (ar ? '⚠️ غير مجاب' : '⚠️ Unanswered') + '</span>';

      var flagBadge = flg
        ? '<span class="cbt-status-badge is-flag">' + (ar ? '🚩 للمراجعة' : '🚩 For Review') + '</span>'
        : '';

      rowsHtml += '<div class="cbt-rev-row">'
        + '<div style="display:flex;align-items:center;gap:12px">'
        + '  <span class="cbt-rev-qnum">#' + (i + 1) + '</span>'
        + '  <span class="cbt-rev-dom">' + (q.domain || (ar ? 'الرياضيات والعلوم' : 'Mathematics')) + '</span>'
        + '</div>'
        + '<div style="display:flex;align-items:center;gap:8px">'
        + statusBadge + flagBadge
        + '  <button type="button" class="cbt-nav-btn" onclick="window.cbtReturnToQuestion(' + i + ')">' + (ar ? 'انتقال للسؤال ←' : 'Go to Q →') + '</button>'
        + '</div>'
        + '</div>';
    }
    if (omittedUnans > 0) {
      rowsHtml += '<div class="cbt-rev-more">' + (ar ? ('… بالإضافة إلى ' + omittedUnans + ' سؤالاً غير مجاب. استخدم لوحة الأسئلة للانتقال إلى أي سؤال.') : ('… plus ' + omittedUnans + ' more unanswered questions. Use Question Navigator Palette to jump to any question number.')) + '</div>';
    }

    var alertMsg = (answeredCount === _pool.length)
      ? '<div class="cbt-review-alert is-ok">' + (ar ? ('أحسنت! أجبت عن جميع الأسئلة (' + _pool.length + '). هل أنت مستعد للتسليم؟') : ('Great job! You have answered all ' + _pool.length + ' questions. Ready to submit?')) + '</div>'
      : '<div class="cbt-review-alert is-warn">' + (ar ? ('تنبيه: لا يزال لديك <strong>' + (_pool.length - answeredCount) + ' سؤال/أسئلة غير مجابة</strong>. هل تريد إنهاء الاختبار الآن؟') : ('Notice: You still have <strong>' + (_pool.length - answeredCount) + ' unanswered question(s)</strong>. Are you sure you want to finish now?')) + '</div>';

    body.innerHTML = [
      '<div class="cbt-rev-wrap">',
      '<div class="cbt-rev-card">',
      '<h3 class="cbt-rev-title">' + (ar ? 'مراجعة قسم الاختبار' : 'Examination Section Review') + '</h3>',
      '<p class="cbt-rev-sub">' + (ar ? 'راجع إجاباتك والأسئلة المميزة قبل تسليم ورقة الاختبار.' : 'Check your answers and flagged items before submitting your paper.') + '</p>',
      alertMsg,
      '<div class="cbt-rev-list">' + rowsHtml + '</div>',
      '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">',
      '<button type="button" class="cbt-nav-btn" onclick="window.cbtReturnToQuestion(' + _curIdx + ')">' + (ar ? 'العودة إلى الأسئلة →' : '← Return to Questions') + '</button>',
      '<button type="button" class="mock-submit-btn" onclick="submitMockExam()">' + (ar ? 'تسليم الاختبار النهائي ✓' : 'Submit Final Examination ✓') + '</button>',
      '</div>',
      '</div>',
      '</div>'
    ].join('');

    var footer = document.getElementById('mock-exam-footer');
    if (footer) footer.innerHTML = '';
  };

  window.cbtReturnToQuestion = function (idx) {
    if (_paper && _paper.isSatBank && _viewMode === 'cbt') {
      _curIdx = idx || 0;
      _renderSatBankActiveQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      return;
    }
    if (_paper && _paper.isBookBank && _viewMode === 'cbt') {
      _curIdx = idx || 0;
      _renderBookBankActiveQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      return;
    }
    // Re-render questions into body and jump
    _renderQuestionsDOM();
    _goToQuestion(idx || 0);
  };

  function _typesetMath(el) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          ignoredClasses: ['katex', 'katex-display', 'katex-html', 'katex-mathml', 'sr-only'],
          output: 'html',
          throwOnError: false
        });
      } catch (e) { }
    } else if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([el]).then(function () { _scheduleAndroidCBTFit(); }).catch(function () { });
    }
    if (typeof document !== 'undefined' && document.createTreeWalker && el) {
      try {
        var tw = document.createTreeWalker(el, 4, null, false);
        var tn;
        while ((tn = tw.nextNode())) {
          if (tn.nodeValue && tn.nodeValue.indexOf('\\$') !== -1) {
            var p = tn.parentElement;
            if (!p || !p.closest || !p.closest('.katex,script,style')) {
              tn.nodeValue = tn.nodeValue.replace(/\\\$/g, '$');
            }
          }
        }
      } catch (_e2) { }
    }
    _scheduleAndroidCBTFit();
  }

  function _bindStructuredFRQHook() {
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.setOnChangeHook === 'function') {
      window.CSStructuredFRQ.setOnChangeHook(function (qIdx, st) {
        _answers[qIdx] = Object.assign({}, st);
        _updateFooterNav();
      });
    }
  }
  _bindStructuredFRQHook();

  var _prevSetExamLang = window.ClipSATSetExamLang;
  window.ClipSATSetExamLang = function (lang, btn) {
    try { localStorage.setItem('clipsat_exam_lang', lang); } catch (_e) { }
    if (typeof _prevSetExamLang === 'function') {
      try { _prevSetExamLang(lang, btn); } catch (_e2) { }
    } else if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('cs-lang-ar', 'cs-lang-en', 'cs-lang-both');
      document.body.classList.add('cs-lang-' + lang);
      document.querySelectorAll('.cs-lt-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lang') === lang);
      });
    }
    if (!_isSubmitted && typeof document !== 'undefined' && document.body && document.body.classList.contains('cbt-open') && _pool && _pool.length) {
      if (_paper && _paper.isBookBank && _bookBankState) {
        _renderBookBankActiveQuestion();
        _updateHeaderTools();
        _updateFooterNav();
        return;
      }
      _renderQuestionsDOM();
      _goToQuestion(_curIdx);
    }
  };

  function _selectBilingualStem(q, activeLang) {
    var _loc = window.CSItemLocale;
    var enTxt = (q.text || q.q || '').trim();
    var arTxt = (q.text_ar || '').trim();
    if(_loc && _loc.isBoilerplateAr(arTxt)) arTxt = '';
    if (!arTxt) return enTxt;
    var hasEmbeddedBi = /en-trans|<em>/i.test(enTxt) && /[\u0600-\u06FF]/.test(enTxt);
    if (activeLang === 'ar') {
      return arTxt;
    }
    if (activeLang === 'both') {
      if (hasEmbeddedBi) return enTxt;
      if (!arTxt || !enTxt || arTxt === enTxt) return arTxt || enTxt;
      return '<span class="q-lang-wrap"><span class="q-lang-ar" dir="rtl">' + arTxt + '</span><span class="q-lang-en en-trans" dir="ltr">' + enTxt + '</span></span>';
    }
    return enTxt;
  }

  function _selectBilingualChoices(q, activeLang) {
    var _loc = window.CSItemLocale;
    var enCh = Array.isArray(q.choices) ? q.choices : [];
    var arCh = Array.isArray(q.choices_ar) && q.choices_ar.length === enCh.length && !(_loc && q.choices_ar.some(_loc.isBoilerplateAr)) ? q.choices_ar : null;
    if (!arCh) return enCh;
    if (activeLang === 'ar') {
      return enCh.map(function (c, idx) {
        var a = String(arCh[idx] || '').trim();
        return a || String(c || '');
      });
    }
    if (activeLang === 'both') {
      return enCh.map(function (c, idx) {
        var a = String(arCh[idx] || '').trim();
        var e = String(c || '').trim();
        if (!a || !e || a === e || /[\u0600-\u06FF]/.test(e)) return e || a;
        return '<span class="q-lang-wrap"><span class="q-lang-ar" dir="rtl">' + a + '</span> <span class="q-lang-en en-trans" dir="ltr">(' + e + ')</span></span>';
      });
    }
    return enCh;
  }

  function _buildStandardQCardHtml(q, i, activeLang, isArPaper, letters, isVisible) {
    var _fmtBi = window.CSFormatBilingual || function (s) { return s; };
    var isPre = Boolean(q.preRendered);
    var isComp = !isPre && _isQuantComp(q);
    var isStructured = !isPre && (q.type === 'structured' || q.type === 'proof') && Array.isArray(q.parts) && q.parts.length > 0 && Boolean(window.CSStructuredFRQ);
    var figHtml = isPre ? (q.figure || '') : _renderQFig(q, activeLang);
    var qText = isPre ? (q.text || q.q || '').trim() : _selectBilingualStem(q, activeLang);
    var activeChoices = isPre ? (q.choices || []) : _selectBilingualChoices(q, activeLang);
    var diffKey = ['easy', 'medium', 'hard'].indexOf((q.difficulty || '').toLowerCase()) !== -1
      ? q.difficulty.toLowerCase()
      : 'medium';
    var diffLabel = isArPaper
      ? (diffKey === 'easy' ? 'أساسي' : (diffKey === 'hard' ? 'متقدم / تحدي' : 'قياسي'))
      : (diffKey === 'easy' ? 'Foundational' : (diffKey === 'hard' ? 'Challenging' : 'Standard'));
    var diffCls = diffKey === 'easy' ? 'is-easy' : (diffKey === 'hard' ? 'is-hard' : 'is-med');
    var secBanner = '';
    if (q.sectionTitle) {
      var _itemCalc = (typeof q.calc === 'boolean') ? q.calc : ((_paper && typeof _paper.calc === 'boolean') ? _paper.calc : undefined);
      secBanner = '<div class="cbt-sec-banner">'
        + '<span>' + q.sectionTitle + (q.partLabel ? ' · ' + q.partLabel : '') + '</span>'
        + (typeof _itemCalc === 'boolean'
          ? '<span class="cbt-calc-tag ' + (_itemCalc ? 'is-ok' : 'is-no') + '">' + (_itemCalc ? (isArPaper ? 'مسموح بالآلة الحاسبة' : 'Calculator Permitted') : (isArPaper ? 'بدون آلة حاسبة' : 'No Calculator')) + '</span>'
          : '')
        + '</div>';
    }
    var marksBadge = q.marks
      ? '<span class="cbt-marks-badge">[' + q.marks + ' ' + (q.marks === 1 ? (isArPaper ? 'درجة' : 'mark') : (isArPaper ? 'درجات' : 'marks')) + ']</span>'
      : '';

    var isAndClean = Boolean(window.STANDALONE_ANDROID && !_isSubmitted && _viewMode === 'cbt');
    var useArLetters = Boolean(isArPaper || activeLang === 'ar' || (document.documentElement && document.documentElement.dir === 'rtl'));
    var effLetters = useArLetters ? ['أ', 'ب', 'ج', 'د', 'هـ'] : (letters || ['A', 'B', 'C', 'D', 'E']);
    var hasSplitSurface = Boolean(figHtml || isComp || (qText && qText.length > 360));
    var h = '<div class="mock-q' + (isVisible ? '' : ' cbt-hidden') + (figHtml ? ' has-fig' : '') + (hasSplitSurface ? ' mock-q-has-split' : '') + '" id="mock-q-' + i + '" dir="' + (useArLetters ? 'rtl' : 'ltr') + '">';
    if (!isAndClean) {
      h += secBanner
        + '<div class="mq-num" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">'
        + '  <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px">'
        + '    <span class="cbt-q-counter">' + (isArPaper ? 'السؤال ' + (i + 1) + ' من ' + _pool.length : 'Question ' + (i + 1) + ' of ' + _pool.length) + '</span>'
        + '    <span class="cbt-domain-pill">' + (q.domain || 'Math') + '</span>'
        + '    <span class="cbt-diff-badge ' + diffCls + '">' + diffLabel + '</span>'
        + marksBadge
        + '  </div>'
        + '</div>';
    }

    h += '<div class="mock-q-layout">';
    if (figHtml) {
      h += '<div class="mock-q-figure">' + figHtml + '</div>';
    }
    h += '<div class="mock-q-main">';

    if (isComp) {
      var comp = _parseCompBoxes(q, activeLang);
      h += '<div class="mq-text" dir="rtl" style="font-weight:700;margin-bottom:10px">' + (activeLang === 'en' ? 'Compare the two quantities:' : (activeLang === 'ar' ? 'قارن بين القيمتين التاليتين:' : 'قارن بين القيمتين التاليتين / Compare the two quantities:')) + '</div>';
      if (comp.context) {
        h += '<div class="mock-qc-context">' + _fmtBi(comp.context) + '</div>';
      }
      h += '<div class="mock-qc-grid">'
        + '<div class="mock-qc-box">'
        + '<div class="cbt-qc-col-lbl is-a">' + (activeLang === 'en' ? 'Column A' : (activeLang === 'ar' ? 'القيمة الأولى' : 'القيمة الأولى (Column A)')) + '</div>'
        + '<div class="cbt-qc-col-val">' + _fmtBi(comp.val1 || qText) + '</div>'
        + '</div>'
        + '<div class="mock-qc-box">'
        + '<div class="cbt-qc-col-lbl is-b">' + (activeLang === 'en' ? 'Column B' : (activeLang === 'ar' ? 'القيمة الثانية' : 'القيمة الثانية (Column B)')) + '</div>'
        + '<div class="cbt-qc-col-val">' + _fmtBi(comp.val2 || '—') + '</div>'
        + '</div>'
        + '</div>';
    } else {
      var stepAudioUrl = (typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function')
        ? window.CSListeningAudio.resolveUrl(q)
        : (q.audio || '');
      var isStepListen = Boolean(stepAudioUrl)
        || (String(q.domain || '').toLowerCase().indexOf('listening') !== -1)
        || (String(q.topic_id || '').indexOf('step-listening') === 0)
        || (String(q.text || '').indexOf('🎙️') !== -1);
      var arUi = (activeLang === 'ar') || (document.documentElement && document.documentElement.lang === 'ar');
      var renderedStem = (isPre ? qText : _fmtBi(qText));
      if (stepAudioUrl && typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.renderPlayer === 'function') {
        h += window.CSListeningAudio.renderPlayer(stepAudioUrl, { qIdx: i, lang: arUi ? 'ar' : 'en', extraClass: 'cbt-listen-bar' });
        if (typeof window.CSListeningAudio.formatStemWithTranscript === 'function') {
          renderedStem = window.CSListeningAudio.formatStemWithTranscript(renderedStem, true, arUi);
        }
      } else if (isStepListen) {
        h += '<div class="cbt-listen-bar">'
          + '<button type="button" class="cbt-listen-btn" data-qidx="' + i + '" onclick="window.cbtToggleStepAudio&&window.cbtToggleStepAudio(this,' + i + ')" aria-label="' + (arUi ? 'تشغيل الصوت لسؤال الاستماع في STEP' : 'Play STEP Listening Audio') + '">'
          + '<span class="cbt-listen-ic" aria-hidden="true"><svg class="cs-icon" viewBox="0 0 24 24" width="15" height="15"><use href="#i-volume"/></svg></span>'
          + '<span class="cbt-listen-lbl">' + (arUi ? 'استماع للتسجيل الصوتي' : 'Listen to Audio') + '</span>'
          + '</button>'
          + '<span class="cbt-listen-hint">' + (arUi ? 'قسم فهم المسموع STEP · اضغط للاستماع إلى النص المنطوق' : 'STEP Listening Audio · Tap to hear the spoken script') + '</span>'
          + '</div>';
      }
      h += '<div class="mq-text">' + renderedStem + '</div>';
    }

      var isSPR = (q.type === 'spr' || q.isSPR);
      var isFRQ = (q.type === 'frq');
      var isSpk = (q.type === 'speaking' && !window.STANDALONE_ANDROID && typeof window.__csRenderSpk === 'function');
      var currentAns = _answers[i];

      if (isSpk) {
        h += window.__csRenderSpk(q, { lang: activeLang });
      } else if (isStructured) {
      h += window.CSStructuredFRQ.renderCBTWidget(q, i, currentAns, {
        lang: activeLang,
        formatMath: _fmtBi
      });
    } else {
      if (isFRQ) {
        h += '<div style="margin:12px 0">'
          + '<label class="cbt-frq-lbl">Structured Mathematical Working Space (Optional Scratchpad):</label>'
          + '<textarea class="mock-frq-area" placeholder="Write your step-by-step derivation, equations, and working here..."></textarea>'
          + '</div>';
      }

      if (isSPR || (isFRQ && (!activeChoices || !activeChoices.length))) {
        h += '<div class="mock-spr-wrap">'
          + '<label class="cbt-frq-lbl">' + (isFRQ ? 'Final Verified Numerical / Algebraic Answer:' : (isArPaper ? 'الإجابة الرقمية (Grid-in):' : 'Student-Produced Response (Grid-in):')) + '</label>'
          + '<input type="text" class="mock-spr-input" name="mq' + i + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="' + (currentAns != null && typeof currentAns !== 'object' ? String(currentAns).replace(/"/g, '&quot;') : '') + '" placeholder="e.g. 7/4 or 1.75" oninput="window.cbtRecordAnswer(' + i + ', this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();if(window.cbtCheckCurrentAnswer)window.cbtCheckCurrentAnswer();}">'
          + '</div>';
      } else if (activeChoices && activeChoices.length) {
        if (isFRQ) {
          h += '<div class="cbt-frq-select-lbl">Select your verified final analytical result for CBT auto-grading:</div>';
        }
        var wide2x2Cls = _shouldUseWide2x2Choices(activeChoices) ? ' cbt-choices-wide-2x2 cbt-choices-grid-2x2' : '';
        h += '<div class="mock-choices-list' + wide2x2Cls + '">';
        activeChoices.forEach(function (c, ci) {
          var letLabel = effLetters[ci] || String.fromCharCode(65 + ci);
          var chText = isPre ? String(c || '') : (typeof window.CSAutoMath === 'function' ? window.CSAutoMath(c) : String(c || ''));
          var plainChoice = String(c || '').replace(/<[^>]*>/g, '').replace(/\\\(|\\\)/g, '').replace(/"/g, '&quot;').trim();
          var isChecked = (currentAns === ci);
          h += '<div class="mock-choice-wrap">'
            + '<label class="mock-choice-row' + (isChecked ? ' is-selected' : '') + '" data-choice-idx="' + (ci % 5) + '">'
            + '<input type="radio" name="mq' + i + '" value="' + ci + '" aria-label="' + letLabel + ': ' + plainChoice + '" ' + (isChecked ? 'checked' : '') + ' onchange="window.cbtRecordAnswer(' + i + ', ' + ci + ')">'
            + '<span class="mock-choice-let">' + letLabel + '</span>'
            + '<span class="mock-choice-text">' + (isPre ? chText : _fmtBi(chText)) + '</span>'
            + '<span class="mock-choice-check" aria-hidden="true">✓</span>'
            + '</label>'
            + (isAndClean ? '' : '<button type="button" class="cbt-strike-btn" title="' + (isArPaper ? 'استبعاد الخيار (شطب)' : 'Cross out / eliminate option') + '" aria-label="' + (isArPaper ? 'استبعاد الخيار ' + letLabel : 'Cross out option ' + letLabel) + '" aria-pressed="false" onclick="window.cbtToggleStrike(' + i + ',' + ci + ',this)"><span style="text-decoration:line-through">' + letLabel + '</span></button>')
            + '</div>';
        });
        h += '</div>';
      }
    }

    if (!isAndClean) {
      h += '<div class="cbt-practice-actions" style="display:' + (!_isTestingMode() && !_isSubmitted ? 'flex' : 'none') + '">'
        + '<button type="button" class="cbt-check-ans-btn" onclick="window.cbtCheckCurrentAnswer()">' + (isArPaper ? '✓ تحقق من الإجابة' : '✓ Check Answer') + '</button>'
        + '</div>';
    }
    h += '<div class="cbt-check-feedback-slot"></div></div></div></div>';
    return h;
  }

  function _buildStandardPoolMeta(poolArr, isArPaper) {
    var _loc = window.CSItemLocale;
    return (poolArr || []).map(function (q) {
      var _arSol = (q.sol_ar && !(_loc && _loc.isBoilerplateAr(q.sol_ar))) ? q.sol_ar : '';
      var solStr = (isArPaper && _arSol) ? _arSol : (q.sol || q.expl || '');
      return {
        answer: q.answer,
        ans: q.sprAnswer || q.finalAnswer || q.ans || q.answer,
        sprAnswer: q.sprAnswer || q.finalAnswer || q.ans || '',
        sprAnswers: Array.isArray(q.sprAnswers) ? q.sprAnswers : undefined,
        type: (q.type === 'frq' && (!q.choices || !q.choices.length)) ? 'spr' : (q.type || 'mcq'),
        isSPR: Boolean(q.isSPR),
        marks: q.marks || 1,
        domain: q.domain || 'Math',
        sol: solStr,
        sol_ar: _arSol
      };
    });
  }

  function _renderActiveVirtualizedStandardQuestion() {
    var body = document.getElementById('mock-exam-body');
    if (!body || !_pool.length) return;
    if (_curIdx < 0 || _curIdx >= _pool.length) _curIdx = 0;
    var activeLang = (_paper && _paper.lang) ? _paper.lang : _activeExamLang(_trackId);
    var isArPaper = (activeLang === 'ar');
    var letters = (_paper && Array.isArray(_paper.letters) && _paper.letters.length)
      ? _paper.letters
      : (isArPaper ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D', 'E']);
    body.innerHTML = _buildStandardQCardHtml(_pool[_curIdx], _curIdx, activeLang, isArPaper, letters, true);
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.bindCanvases === 'function') {
      window.CSStructuredFRQ.bindCanvases(body);
    }
    if (!_isTestingMode() && !_isSubmitted && _checkedItems[_curIdx]) {
      _renderStandardCheckFeedback(_curIdx);
    }
    _typesetMath(body);
  }

  function _renderQuestionsDOM(forceAllCards) {
    var body = document.getElementById('mock-exam-body');
    if (!body) return;

    var activeLang = (_paper && _paper.lang) ? _paper.lang : _activeExamLang(_trackId);
    var isArPaper = (activeLang === 'ar');
    var letters = (_paper && Array.isArray(_paper.letters) && _paper.letters.length)
      ? _paper.letters
      : (isArPaper ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D', 'E']);

    _poolMeta = _buildStandardPoolMeta(_pool, isArPaper);

    if (!forceAllCards && _isVirtualizedStandardCBT()) {
      body.removeAttribute('data-pool');
      _renderActiveVirtualizedStandardQuestion();
      return;
    }

    var h = '';
    _pool.forEach(function (q, i) {
      h += _buildStandardQCardHtml(q, i, activeLang, isArPaper, letters, _viewMode === 'all' || i === _curIdx);
    });

    body.innerHTML = h;
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.bindCanvases === 'function') {
      window.CSStructuredFRQ.bindCanvases(body);
    }
    if (!window.STANDALONE_ANDROID && _poolMeta.length <= 65) {
      body.setAttribute('data-pool', JSON.stringify(_poolMeta));
    } else {
      body.removeAttribute('data-pool');
    }
  }

  window.cbtToggleStrike = function (qIdx, ci, btn) {
    var wrap = btn && btn.closest('.mock-choice-wrap');
    if (!wrap) return;
    var struck = !wrap.classList.contains('cbt-struck');
    wrap.classList.toggle('cbt-struck', struck);
    if (btn) {
      btn.setAttribute('aria-pressed', struck ? 'true' : 'false');
    }
  };

  window.cbtRecordAnswer = function (qIdx, val) {
    _answers[qIdx] = val;
    if (_unansweredCheckWarnIdx === qIdx) _unansweredCheckWarnIdx = -1;
    var qEl = document.getElementById('mock-q-' + qIdx);
    if (qEl) {
      var rows = qEl.querySelectorAll('.mock-choice-row');
      rows.forEach(function (r, ci) {
        var checked = (val === ci);
        r.classList.remove('cbt-choice-correct', 'cbt-choice-wrong');
        r.classList.toggle('is-selected', checked);
        r.style.borderColor = '';
        r.style.background = '';
        r.style.fontWeight = '';
      });
      var sprInp = qEl.querySelector('.mock-spr-input');
      if (sprInp) {
        sprInp.classList.remove('cbt-spr-ok', 'cbt-spr-bad', 'cbt-spr-info');
        sprInp.style.borderColor = '';
        sprInp.style.background = '';
      }
      var slot = qEl.querySelector('.cbt-check-feedback-slot');
      if (slot && !_isSubmitted) slot.innerHTML = '';
    }
    if (_checkedItems[qIdx]) delete _checkedItems[qIdx];
    _updateFooterNav();
    if (_paper && _paper.isSatBank) {
      if (_satBankState && _satBankState.fullChecked && _pool[qIdx]) {
        delete _satBankState.fullChecked[_pool[qIdx].origIdx];
      }
      _syncFullStateFromActive();
      _saveSatBankProgress();
    }
    if (_paper && _paper.isBookBank) {
      if (_bookBankState && _bookBankState.fullChecked && _pool[qIdx]) {
        delete _bookBankState.fullChecked[_pool[qIdx].origIdx];
      }
      _syncBookFullStateFromActive();
      _saveBookBankProgress();
    }
  };

  function _enterCBTModalLock(){
    var ov = document.getElementById('mock-exam-overlay');
    if (ov) {
      ov.inert = false;
      ov.removeAttribute('inert');
      ov.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('cbt-open');
    _setAndroidCBTMode('active');
    _syncCBTViewportHeight();
    var cp = document.getElementById('chatPanel');
    if(cp){
      cp.classList.remove('open');
      cp.setAttribute('aria-hidden', 'true');
      try{ cp.setAttribute('inert', ''); }catch(e){}
    }
    var cf = document.getElementById('chatFab');
    if(cf) cf.setAttribute('aria-expanded', 'false');
  }

  function _unwrapMark(mark){
    var p = mark && mark.parentNode;
    if(!p) return;
    while(mark.firstChild) p.insertBefore(mark.firstChild, mark);
    p.removeChild(mark);
    if(p.normalize) p.normalize();
  }

  window.cbtHighlightSelection = function(){
    var sel = window.getSelection ? window.getSelection() : null;
    if(!sel || !sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    var anc = range.commonAncestorContainer;
    var ancEl = anc.nodeType === 1 ? anc : anc.parentElement;
    if(!ancEl) return;
    var stemRoot = ancEl.closest('.mq-text, .mock-qc-context, .mock-qc-box, .mock-stem, .mock-q-body, .mock-q');
    if(!stemRoot || !stemRoot.closest('#mock-exam-body')) return;

    var existingMark = ancEl.closest('mark.cbt-hl');
    if(existingMark){
      _unwrapMark(existingMark);
      sel.removeAllRanges();
      return;
    }
    if(range.collapsed) return;

    var mark = document.createElement('mark');
    mark.className = 'cbt-hl';
    try{
      range.surroundContents(mark);
      sel.removeAllRanges();
      return;
    }catch(e){}

    // Multi-element range fallback: wrap each text slice cleanly inside stemRoot
    var walker = document.createTreeWalker(stemRoot, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while((n = walker.nextNode())){
      if(!n.nodeValue || !n.nodeValue.trim()) continue;
      if(n.parentElement && n.parentElement.closest('mark.cbt-hl, svg, .katex-mathml')) continue;
      if(range.intersectsNode && range.intersectsNode(n)) nodes.push(n);
    }
    for(var i = 0; i < nodes.length; i++){
      var tn = nodes[i];
      var s = (tn === range.startContainer) ? range.startOffset : 0;
      var en = (tn === range.endContainer) ? range.endOffset : tn.nodeValue.length;
      if(en <= s) continue;
      var target = s > 0 ? tn.splitText(s) : tn;
      if(en - s < target.nodeValue.length) target.splitText(en - s);
      var m = document.createElement('mark');
      m.className = 'cbt-hl';
      target.parentNode.insertBefore(m, target);
      m.appendChild(target);
    }
    sel.removeAllRanges();
  };

  window.cbtClearHighlights = function(){
    var qEl = document.getElementById('mock-q-' + _curIdx);
    var marks = qEl ? qEl.querySelectorAll('mark.cbt-hl') : [];
    if(!marks.length){
      var mb = document.getElementById('mock-exam-body');
      marks = mb ? mb.querySelectorAll('mark.cbt-hl') : [];
    }
    for(var i = 0; i < marks.length; i++) _unwrapMark(marks[i]);
  };

  function _buildCBTToolsHtml(prefixHtml, calcBtnHtml){
    var ar = _cbtIsAr();
    var ic = function (n) { return typeof window.csIcon === 'function' ? window.csIcon(n, 14) : ''; };
    if (window.STANDALONE_ANDROID) {
      var ptItem = (_trackId === 'est2chem' || _trackId === 'act2chem' || _trackId === 'tahchem')
        ? '<button type="button" class="cbt-more-item" id="cbt-pt-btn" onclick="window.cbtToggleAndroidMoreMenu();window.openFormulaModal&&window.openFormulaModal(\'periodic\')">' + ic('grid') + ' ' + (ar ? 'الجدول الدوري' : 'Periodic Table') + '</button>'
        : '';
      var calcItem = calcBtnHtml
        ? '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.toggleFloatingCalc&&window.toggleFloatingCalc()">' + ic('calc') + ' ' + (ar ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
        : '';
      return '<button type="button" class="cbt-flag-btn cbt-and-icon-btn" id="cbt-flag-btn" onclick="window.cbtToggleFlagCurrent()" aria-label="' + (ar ? 'تمييز السؤال' : 'Flag question') + '">' + ic('flag') + '</button>'
        + '<div class="cbt-more-wrap">'
        + '<button type="button" class="hdr-btn cbt-and-icon-btn" id="cbt-more-btn" aria-haspopup="true" aria-expanded="false" aria-label="' + (ar ? 'أدوات إضافية' : 'More tools') + '" onclick="window.cbtToggleAndroidMoreMenu(event)">⋯</button>'
        + '<div id="cbt-more-menu" class="cbt-more-menu" role="menu">'
        + '<button type="button" class="cbt-more-item" id="cbt-mode-switch-btn" onclick="window.cbtToggleAndroidMoreMenu();window.cbtTogglePracticeMode()">' + ic('book') + ' ' + (ar ? 'وضع التدريب' : 'Practice Mode') + '</button>'
        + '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.openFormulaModal&&window.openFormulaModal()">' + ic('sigma') + ' ' + (ar ? 'ورقة القوانين' : 'Formulas') + '</button>'
        + ptItem
        + calcItem
        + (prefixHtml ? '<div class="cbt-more-lang">' + prefixHtml + '</div>' : '')
        + '</div>'
        + '</div>';
    }
    var isChem = (_trackId === 'est2chem' || _trackId === 'act2chem' || _trackId === 'tahchem');
    var webMorePt = isChem
      ? '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.openFormulaModal&&window.openFormulaModal(\'periodic\')">' + ic('grid') + ' ' + (ar ? 'الجدول الدوري' : 'Periodic Table') + '</button>'
      : '';
    var webMoreCalc = calcBtnHtml
      ? '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.toggleFloatingCalc&&window.toggleFloatingCalc()">' + ic('calc') + ' ' + (ar ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
      : '';
    var fsActive = _isFullscreenActive();
    var fsLabel = fsActive ? (ar ? 'إنهاء' : 'Exit Full') : (ar ? 'ملء الشاشة' : 'Full Screen');
    return '<div class="cbt-web-inline-tools">'
      + (prefixHtml || '')
      + '<button type="button" class="hdr-btn" id="cbt-mode-switch-btn" onclick="window.cbtTogglePracticeMode()" title="' + (ar ? 'التبديل بين وضع الاختبار المؤقت ووضع التدريب' : 'Switch between timed Testing Mode and untimed Practice Mode') + '">' + ic('book') + ' ' + (ar ? 'وضع التدريب' : 'Practice Mode') + '</button>'
      + (calcBtnHtml || '')
      + '<button type="button" class="hdr-btn" id="cbt-hl-btn" onclick="window.cbtHighlightSelection()" title="' + (ar ? 'تظليل النص المحدد' : 'Highlight selected question text') + '">' + ic('edit') + ' ' + (ar ? 'تظليل' : 'Highlight') + '</button>'
      + '<button type="button" class="hdr-btn" id="cbt-hl-clear-btn" onclick="window.cbtClearHighlights()" title="' + (ar ? 'مسح التظليل' : 'Clear highlights') + '">' + (ar ? 'مسح' : 'Clear') + '</button>'
      + (isChem
        ? '<button type="button" class="hdr-btn" id="cbt-pt-btn" onclick="window.openFormulaModal&&window.openFormulaModal(\'periodic\')" title="' + (ar ? 'الجدول الدوري للعناصر (IUPAC)' : 'IUPAC Periodic Table of Elements') + '">' + ic('grid') + ' ' + (ar ? 'الجدول الدوري' : 'Periodic Table') + '</button>'
        : '')
      + '<button type="button" class="hdr-btn" onclick="window.openFormulaModal&&window.openFormulaModal()" title="' + (ar ? 'ورقة القوانين المرجعية' : 'Reference Formulas') + '">' + ic('sigma') + ' ' + (ar ? 'القوانين' : 'Formulas') + '</button>'
      + '<button type="button" class="hdr-btn" id="cbt-scratchpad-btn" onclick="window.toggleWhiteboard&&window.toggleWhiteboard()" title="' + (ar ? 'فتح لوح المسودة (Alt+S)' : 'Open Scratchpad (Alt+S)') + '">' + ic('edit') + ' ' + (ar ? 'مسودة' : 'Scratchpad') + '</button>'
      + '</div>'
      + '<button type="button" class="cbt-flag-btn" id="cbt-flag-btn" onclick="window.cbtToggleFlagCurrent()">' + ic('flag') + ' ' + (ar ? 'تمييز' : 'Flag') + '</button>'
      + '<button type="button" class="hdr-btn cbt-fs-btn" id="cbt-fs-btn" aria-pressed="' + (fsActive ? 'true' : 'false') + '" aria-label="' + fsLabel + '" onclick="window.cbtToggleFullscreen()" title="' + fsLabel + '">' + ic(fsActive ? 'minimize' : 'maximize') + ' <span class="cbt-fs-lbl">' + fsLabel + '</span></button>'
      + '<div class="cbt-more-wrap cbt-web-more-wrap">'
      + '<button type="button" class="hdr-btn cbt-and-icon-btn" id="cbt-more-btn" aria-haspopup="true" aria-expanded="false" aria-label="' + (ar ? 'أدوات إضافية' : 'More tools') + '" onclick="window.cbtToggleAndroidMoreMenu(event)">⋯</button>'
      + '<div id="cbt-more-menu" class="cbt-more-menu" role="menu">'
      + '<button type="button" class="cbt-more-item" data-cbt-mode-mirror="1" onclick="window.cbtToggleAndroidMoreMenu();window.cbtTogglePracticeMode()">' + ic('book') + ' ' + (ar ? 'وضع التدريب' : 'Practice Mode') + '</button>'
      + webMoreCalc
      + '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.openFormulaModal&&window.openFormulaModal()">' + ic('sigma') + ' ' + (ar ? 'ورقة القوانين' : 'Formulas') + '</button>'
      + webMorePt
      + '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.toggleWhiteboard&&window.toggleWhiteboard()">' + ic('edit') + ' ' + (ar ? 'مسودة' : 'Scratchpad') + '</button>'
      + '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.cbtHighlightSelection()">' + ic('edit') + ' ' + (ar ? 'تظليل' : 'Highlight') + '</button>'
      + '<button type="button" class="cbt-more-item" onclick="window.cbtToggleAndroidMoreMenu();window.cbtClearHighlights()">' + ic('x') + ' ' + (ar ? 'مسح التظليل' : 'Clear Highlights') + '</button>'
      + (prefixHtml ? '<div class="cbt-more-lang">' + prefixHtml + '</div>' : '')
      + '</div>'
      + '</div>';
  }

  window.cbtToggleFlagCurrent = function (idx) {
    if (typeof idx !== 'number' || isNaN(idx)) idx = _curIdx;
    _flags[idx] = !_flags[idx];
    var qEl = document.getElementById('mock-q-' + idx);
    if (qEl) {
      var btn = qEl.querySelector('.cbt-flag-btn');
      if (btn) {
        var flg = !!_flags[idx];
        var ar = _cbtIsAr();
        btn.classList.toggle('flagged', flg);
        var fIc = typeof window.csIcon === 'function' ? window.csIcon('flag', 14) : '';
        btn.innerHTML = flg ? (fIc + (ar ? ' مميز' : ' Flagged')) : (fIc + (ar ? ' تمييز' : ' Flag'));
      }
    }
    _updateHeaderTools();
    _updateFooterNav();
    if (_paper && _paper.isSatBank) {
      _syncFullStateFromActive();
      _saveSatBankProgress();
    }
    if (_paper && _paper.isBookBank) {
      _syncBookFullStateFromActive();
      _saveBookBankProgress();
    }
  };

  window.openMockExam = function (viewId, pidx, opts) {
    if (typeof window.__csTryWebCBTFullscreen === 'function') window.__csTryWebCBTFullscreen();
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    opts = opts || {};
    var trackId = String(viewId || '').toLowerCase().trim();
    if (!trackId && typeof window !== 'undefined') {
      if (window.location && window.location.pathname) {
        var match = window.location.pathname.match(/\/([a-z0-9_-]+)/);
        if (match && match[1] && match[1] !== 'home') trackId = match[1];
      }
      if (!trackId && window.CLIPSAT_TRACK && window.CLIPSAT_TRACK !== 'home') {
        trackId = window.CLIPSAT_TRACK;
      }
    }
    if (!trackId) trackId = 'sat';

    pidx = parseInt(pidx, 10) || 0;
    if (!opts._skipPackRedirect && trackId === 'satrw' && PAPERS.satrw && PAPERS.satrw[pidx] && PAPERS.satrw[pidx].satBankTier) {
      return window.openSatrwBankCBT(PAPERS.satrw[pidx].satBankTier, opts);
    }
    if (!opts._skipPackRedirect && !window.STANDALONE_ANDROID && trackId === 'sat' && PAPERS.sat && PAPERS.sat[pidx] && PAPERS.sat[pidx].satBankTier) {
      return window.openSatBankCBT(PAPERS.sat[pidx].satBankTier, opts);
    }
    if (!opts._skipPackRedirect && !window.STANDALONE_ANDROID && PAPERS[trackId] && PAPERS[trackId][pidx] && PAPERS[trackId][pidx].bookPackId) {
      var bp = PAPERS[trackId][pidx];
      if (typeof window.openBookPackCBT === 'function') {
        return window.openBookPackCBT(bp.bookTrack || trackId, bp.bookPackId, Object.assign({}, opts, { hostTrack: trackId }));
      }
      if (bp.bookTrack === 'tahsili' && typeof window.openTahsiliBankCBT === 'function') {
        return window.openTahsiliBankCBT(bp.bookPackId, Object.assign({}, opts, { hostTrack: trackId }));
      }
      if (typeof window.openQudratBankCBT === 'function') {
        return window.openQudratBankCBT(bp.bookPackId, Object.assign({}, opts, { hostTrack: trackId }));
      }
    }
    _trackId = trackId;
    _pidx = pidx;
    _curIdx = 0;
    _answers = {};
    _flags = {};
    _viewMode = 'cbt';
    _isSubmitted = false;
    _cbtPracticeMode = Boolean(opts.practice);
    _checkedItems = {};
    _poolMeta = [];
    _paper = null;
    _pool = [];
    _unansweredCheckWarnIdx = -1;
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.resetStore === 'function') {
      window.CSStructuredFRQ.resetStore();
    }
    _bindStructuredFRQHook();
    _lastCustomCBTConfig = null;
    _lastDownloadArgs = null;
    _satBankState = null;
    _bookBankState = null;

    var overlay = document.getElementById('mock-exam-overlay');
    if (!overlay) return;

    var body = document.getElementById('mock-exam-body');
    if (body) {
      body.innerHTML = '<div class="cbt-loading-box">'
        + '<div class="ai-spinner" style="margin:0 auto 16px"></div>'
        + '<p style="font-size:1.05rem;font-weight:600;margin-bottom:6px">Preparing Computer-Based Test (CBT) environment…</p>'
        + '<p class="cbt-loading-sub">Loading question bank & rendering engine for ' + trackId.toUpperCase() + '</p>'
        + '</div>';
    }
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Computer-Based Mock Exam Simulator');
    overlay.classList.add('show');
    _enterCBTModalLock();

    var loadFigures = (typeof window._ensureFigures === 'function')
      ? window._ensureFigures().catch(function () { })
      : Promise.resolve();

    var papersPre = PAPERS[trackId] || [
      { name: trackId.toUpperCase() + ' Comprehensive CBT Practice', minutes: 45, qCount: 15, calc: true }
    ];
    var paperPre = papersPre[pidx] || papersPre[0];
    var effectiveBankId = (paperPre && paperPre.bankId) || trackId;

    return Promise.all([_ensureBank(effectiveBankId), loadFigures]).then(function (res) {
      var bank = res[0];
      if (!bank) {
        if (body) {
          body.innerHTML = '<div class="cbt-loading-box">'
            + '<div style="font-size:2.4rem;margin-bottom:12px">⚠️</div>'
            + '<h3 class="cbt-err-title">Question Bank Unavailable</h3>'
            + '<p class="cbt-loading-sub" style="max-width:480px;margin:0 auto 20px">The question bank for "<strong>' + trackId.toUpperCase() + '</strong>" could not be loaded. Please check your network connection and try again.</p>'
            + '<div style="display:flex;gap:12px;justify-content:center">'
            + '  <button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.openMockExam(\'' + trackId + '\',' + pidx + ')">↻ Retry</button>'
            + '  <button type="button" class="cbt-nav-btn" onclick="window.closeMockExam()">✕ Close</button>'
            + '</div></div>';
        }
        return;
      }

      var papers = PAPERS[trackId] || [
        { name: trackId.toUpperCase() + ' Comprehensive CBT Practice', minutes: 45, qCount: 15, calc: true }
      ];
      var paper = papers[pidx] || papers[0];
      _paper = paper;
      var isUntimedPaper = Boolean(paper && (paper.minutes === 0 || paper.satBankTier || paper.bookPackId));
      if (typeof opts.practice !== 'boolean' && isUntimedPaper) {
        _cbtPracticeMode = true;
      }

      // Extract pool
      var allPool = [];
      if (Array.isArray(bank.pool) && bank.pool.length) {
        allPool = bank.pool.slice();
      } else if (bank.easy || bank.medium || bank.hard) {
        var cvt = function (a, diff) {
          return (a || []).map(function (q) {
            return Object.assign({}, q, {
              type: q.type || 'mcq',
              difficulty: diff,
              domain: q.domain || 'Mathematics',
              text: q.text || q.q || '',
              choices: q.choices || [],
              answer: q.answer,
              sol: q.sol || q.expl || '',
              figure: q.figure || q.fig
            });
          });
        };
        allPool = cvt(bank.easy, 'easy').concat(cvt(bank.medium, 'medium')).concat(cvt(bank.hard, 'hard'));
      }

      if (window.STANDALONE_ANDROID) {
        allPool = allPool.filter(function (q) { return q && q.type !== 'speaking'; });
      }
      var tracker = window.ClipSATRedundancy ? window.ClipSATRedundancy.tracker() : null;
      var picked = _drawPaperPool(allPool, paper, tracker);

      _lastDownloadArgs = null;
      _satFullPool = allPool.slice();
      _satAdaptiveState = (paper && paper.adaptiveTwoStage)
        ? { stage: 1, m1Pool: null, m1Answers: null, m1Outcomes: null, routedTrack: null, m1Theta: 0, m1Sem: 1 }
        : null;
      _pool = picked.map(function (q) {
        var isFixed = q.fixedChoices || _isQuantComp(q);
        return (!isFixed && window._shuffleQ) ? window._shuffleQ(q) : q;
      });
      if (!_pool.length) {
        if (body) {
          body.innerHTML = '<div class="cbt-loading-box">'
            + '<h3 class="cbt-warn-inline" style="font-size:1.2rem;margin-bottom:8px">No Questions Available</h3>'
            + '<p class="cbt-loading-sub" style="margin-bottom:16px">No questions could be matched for this paper.</p>'
            + '<button type="button" class="cbt-nav-btn" onclick="window.closeMockExam()">✕ Close</button>'
            + '</div>';
        }
        return;
      }

      // Render Header Tools
      var titleEl = document.getElementById('mock-exam-title');
      var initCalc = (typeof paper.calc === 'boolean') ? paper.calc : (picked[0] ? (picked[0].calc !== false) : true);
      if (titleEl) {
        var calcBadge = initCalc
          ? '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>'
          : '<span style="background:#b91c1c;padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:700;white-space:nowrap;flex-shrink:0">🚫 No Calc</span>';
        titleEl.innerHTML = '<span>' + paper.name + '</span> ' + calcBadge;
      }

      if (typeof window.setFloatingCalcLocked === 'function') {
        window.setFloatingCalcLocked(initCalc === false, paper.name);
      }

      var hdr = document.getElementById('mock-exam-header');
      if (hdr) {
        var toolsDiv = hdr.querySelector('.mock-tools-wrap');
        if (!toolsDiv) {
          toolsDiv = document.createElement('div');
          toolsDiv.className = 'mock-tools-wrap';
          toolsDiv.style.cssText = 'display:flex;align-items:center;gap:5px;margin-left:auto;margin-right:8px';
          var timerEl = document.getElementById('mock-exam-timer');
          if (timerEl) hdr.insertBefore(toolsDiv, timerEl);
        }

        var _cbtAr1 = document.documentElement && document.documentElement.lang === 'ar';
        var calcBtnHtml = (paper.calc !== false)
          ? '<button type="button" class="hdr-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="' + (_cbtAr1 ? 'فتح الآلة الحاسبة' : 'Open Graphing Calculator (Alt+C)') + '">' + (window.csIcon ? window.csIcon('calc', 14) : '') + ' ' + (_cbtAr1 ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
          : '';

        var langToggleHtml = '';
        if (MENA_BILINGUAL_TRACKS[trackId]) {
          var curLang = _activeExamLang(trackId);
          langToggleHtml = '<div class="cs-lang-toggle-group" style="margin-right:4px">'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'ar' ? ' active' : '') + '" data-lang="ar" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'ar\',this)" title="Arabic Only">🇸🇦 عربي</button>'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'en' ? ' active' : '') + '" data-lang="en" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'en\',this)" title="English Only">🇬🇧 English</button>'
            + ((typeof trackId !== 'undefined' ? trackId : _trackId) === 'qudratv' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'pgatv' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'satrw' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'acter' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'estlw' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'step' ? '' : '<button type="button" class="cs-lt-btn' + (curLang === 'both' ? ' active' : '') + '" data-lang="both" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'both\',this)" title="Bilingual">🌐 ثنائي</button>')
            + '</div>';
        }

        toolsDiv.innerHTML = _buildCBTToolsHtml(langToggleHtml, calcBtnHtml);
      }

      _secs = isUntimedPaper ? 0 : ((paper.minutes || 45) * 60);
      _totalSecs = _secs;

      // Render questions DOM and navigate to question 0
      _renderQuestionsDOM();
      _goToQuestion(0);

      if (_tmr) clearInterval(_tmr);
      if (_cbtPracticeMode || _secs <= 0) {
        var ptEl = document.getElementById('mock-exam-timer');
        if (ptEl) {
          ptEl.textContent = (_activeExamLang(_trackId) === 'ar') ? 'تدريب · بلا مؤقت' : 'Practice · Untimed';
          ptEl.style.color = '';
          ptEl.classList.remove('is-low-time');
          ptEl.classList.add('is-practice-timer');
        }
      } else {
        _renderTimer();
        _tmr = setInterval(function () {
          _secs--;
          _renderTimer();
          if (_secs <= 0) {
            clearInterval(_tmr);
            _tmr = null;
            submitMockExam();
          }
        }, 1000);
      }
    }).catch(function (err) {
      console.error('CBT initialization error:', err);
      if (body) {
        body.innerHTML = '<div style="text-align:center;padding:60px 20px">'
          + '<div style="font-size:2.4rem;margin-bottom:12px">⚠️</div>'
          + '<h3 class="cbt-err-title" style="font-size:1.25rem;font-weight:700;margin-bottom:8px">CBT Preparation Error</h3>'
          + '<p style="color:var(--muted,#64748b);font-size:.92rem;max-width:480px;margin:0 auto 20px">' + String((err && err.message) || 'An unexpected error occurred while loading CBT.') + '</p>'
          + '<div style="display:flex;gap:12px;justify-content:center">'
          + '  <button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.openMockExam(\'' + trackId + '\',' + pidx + ')">↻ Retry</button>'
          + '  <button type="button" class="cbt-nav-btn" onclick="window.closeMockExam()">✕ Close</button>'
          + '</div></div>';
      }
    });
  };

  function _buildSatBankControlBarHtml() {
    if (!_satBankState) return '';
    var tier = _satBankState.tier;
    var tr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    var isRw = tr === 'satrw';
    var idxData = _satBankState.indexData;
    var mode = _satBankState.mode;
    var domFilter = _satBankState.domainFilter || 'all';
    var doms = isRw
      ? ['Information and Ideas', 'Craft and Structure', 'Expression of Ideas', 'Standard English Conventions']
      : ['Algebra', 'Advanced Math', 'Problem-Solving and Data Analysis', 'Geometry and Trigonometry'];
    var domOpts = '<option value="all"' + (domFilter === 'all' ? ' selected' : '') + '>All Domains (' + idxData.total + ' Qs)</option>';
    doms.forEach(function (dn) {
      var cnt = idxData.items.filter(function (x) { return x.domain === dn; }).length;
      domOpts += '<option value="' + dn + '"' + (domFilter === dn ? ' selected' : '') + '>' + dn + ' (' + cnt + ')</option>';
    });
    var pracPdfUrl = '/downloads/' + tr + '/bank-packs/clipsat-' + tr + '-all-' + tier + '-practice.pdf';
    var akPdfUrl = '/downloads/' + tr + '/bank-packs/clipsat-' + tr + '-all-' + tier + '-answerkey.pdf';
    var pdfTitlePrefix = isRw ? 'Digital SAT R&W All ' : 'Digital SAT All ';
    var modLabel = isRw ? 'Testing Mode (27-Q Timed · 32 min)' : 'Testing Mode (22-Q Timed · 35 min)';
    return '<div id="cs-sat-bank-bar" class="cs-sat-bank-bar">'
      + '<div class="cs-sat-bar-primary" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
      + '  <span class="cbt-hide-sm" style="font-weight:800;color:var(--indigo,#1e3a6e)">Mode:</span>'
      + '  <select aria-label="Practice mode" onchange="window.cbtSetSatBankMode(this.value)">'
      + '    <option value="full"' + (mode === 'full' ? ' selected' : '') + '>Practice Mode (Untimed · Check Answer)</option>'
      + '    <option value="module"' + (mode === 'module' ? ' selected' : '') + '>' + modLabel + '</option>'
      + '  </select>'
      + (mode === 'full'
        ? ('  <select aria-label="Filter by SAT domain" onchange="window.cbtSetSatBankDomain(this.value)">' + domOpts + '</select>')
        : '')
      + '</div>'
      + '<div class="cs-sat-bar-secondary" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
      + (window.STANDALONE_ANDROID ? '' : (
          '  <a class="cs-sat-bar-pdf-link" href="' + pracPdfUrl + '" target="_blank" rel="noopener nofollow" onclick="return window._openDownloadInBrowser?window._openDownloadInBrowser(event,this.href,\'' + pdfTitlePrefix + tier + ' Practice PDF\'):true" title="Open ClipSAT Branded Practice PDF">📄<span class="cbt-hide-sm"> Practice PDF</span><span class="cbt-show-sm"> PDF</span></a>'
        + '  <a class="cs-sat-bar-pdf-link" href="' + akPdfUrl + '" target="_blank" rel="noopener nofollow" onclick="return window._openDownloadInBrowser?window._openDownloadInBrowser(event,this.href,\'' + pdfTitlePrefix + tier + ' Answer Key PDF\'):true" title="Open Answer Key & Solutions PDF">✓<span class="cbt-hide-sm"> Key PDF</span><span class="cbt-show-sm"> Key</span></a>'
      ))
      + '  <span style="display:inline-flex;align-items:center;gap:4px">'
      + '    <label class="cbt-hide-sm" style="font-size:.76rem;font-weight:700;margin-left:4px">Jump Q#</label>'
      + '    <input type="number" id="cs-sat-jump-inp" min="1" max="' + _pool.length + '" value="' + (_curIdx + 1) + '" aria-label="Jump to question number" style="width:60px" onkeydown="if(event.key===\'Enter\'){event.preventDefault();window.cbtJumpSatBankInput();}">'
      + '    <button type="button" class="cbt-nav-btn" style="padding:4px 9px;font-size:.75rem;min-height:32px" onclick="window.cbtJumpSatBankInput()">Go</button>'
      + '  </span>'
      + (mode === 'full'
        ? '  <button type="button" class="cbt-nav-btn" style="padding:4px 9px;font-size:.75rem;min-height:32px" onclick="window.cbtResetSatBankProgress()">↺<span class="cbt-hide-sm"> Reset</span></button>'
        : '')
      + '</div>'
      + '</div>';
  }

  window.cbtToggleMobileCropZoom = function (el) {
    if (!el || !el.closest) return;
    var qCard = el.closest('.mock-q');
    var img = (el.tagName === 'IMG') ? el : (qCard ? qCard.querySelector('.mq-fig .cs-cbt-crop-img, .mq-text .cs-cbt-crop-img') : null);
    if (!img) return;
    var zoomed = img.classList.toggle('cs-crop-zoomed');
    var btn = qCard ? qCard.querySelector('.cbt-mobile-zoom-btn') : null;
    if (btn) {
      if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.textContent;
      var isArUi = qCard && qCard.getAttribute('dir') === 'rtl';
      btn.textContent = zoomed ? (isArUi ? '🔎 ملاءمة للشاشة' : '🔎 Fit to screen') : btn.dataset.origLabel;
    }
  };

  function _buildSatBankQCardHtml(q, i, asset, isVisible) {
    var diffKey = (q.difficulty || 'medium').toLowerCase();
    var diffLabel = diffKey === 'easy' ? 'Foundational' : (diffKey === 'hard' ? 'Challenging' : 'Standard');
    var diffStyle = diffKey === 'easy'
      ? 'background:#dcfce7;color:#166534;border:1px solid #bbf7d0'
      : (diffKey === 'hard'
        ? 'background:#fee2e2;color:#991b1b;border:1px solid #fecaca'
        : 'background:#fef3c7;color:#92400e;border:1px solid #fde68a');
    var currentAns = _answers[i];
    var isTesting = _isTestingMode();
    var isChecked = Boolean(!isTesting && !_isSubmitted && _satBankState && _satBankState.fullChecked && _satBankState.fullChecked[q.origIdx]);
    var isAndClean = Boolean(window.STANDALONE_ANDROID && !_isSubmitted && _viewMode === 'cbt');
    var stemSz = asset && asset.stem ? _cbtScaleCrop(asset.stem, 'stem') : null;
    var stemZoomBtn = (!isAndClean && asset && asset.stem && asset.stem.w >= 360)
      ? '<button type="button" class="cbt-mobile-zoom-btn" onclick="window.cbtToggleMobileCropZoom(this)">🔍 Tap stem to zoom</button>'
      : '';
    var stemHtml = asset && asset.stem
      ? (stemZoomBtn + '<img class="cs-cbt-crop-img" src="' + asset.stem.src + '" width="' + stemSz.w + '" height="' + stemSz.h + '" style="width:' + stemSz.w + 'px;max-width:100%;height:auto" onclick="if(window.innerWidth<=680&&window.cbtToggleMobileCropZoom)window.cbtToggleMobileCropZoom(this)" alt="SAT Question ' + (i + 1) + '">')
      : (asset && asset.stemHtml
        ? ('<div class="cs-satrw-stem-prose">' + _bookHtml(asset.stemHtml) + '</div>')
        : '<div class="cbt-loading-box">Loading question…</div>');

    var h = '<div class="mock-q' + (isVisible ? '' : ' cbt-hidden') + '" id="mock-q-' + i + '" dir="ltr">';
    if (!isAndClean) {
      var satDiffCls = (q.difficulty || '').toLowerCase() === 'easy' ? 'is-easy' : ((q.difficulty || '').toLowerCase() === 'hard' ? 'is-hard' : 'is-med');
      h += '<div class="mq-num" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:6px">'
        + '  <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px">'
        + '    <span style="font-weight:800;font-size:.92rem;color:#fde047">Question ' + (i + 1) + ' of ' + _pool.length + '</span>'
        + '    <span style="font-size:.75rem;background:rgba(168,85,247,.26);border:1px solid rgba(216,180,254,.4);padding:2px 10px;border-radius:999px;color:#f3e8ff;font-weight:700">' + (q.domain || 'Math') + (q.skill ? ' · ' + q.skill : '') + '</span>'
        + '    <span class="cbt-diff-badge ' + satDiffCls + '">' + diffLabel + '</span>'
        + '    <span style="font-size:.72rem;color:#e9d5ff;font-family:var(--mono,monospace)">#' + (q.origIdx + 1) + ' (' + q.id + ')</span>'
        + '  </div>'
        + '</div>';
    }
    var satAudioUrl = (typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.resolveUrl === 'function')
      ? window.CSListeningAudio.resolveUrl(q)
      : (q.audio || '');
    if (satAudioUrl && typeof window !== 'undefined' && window.CSListeningAudio && typeof window.CSListeningAudio.renderPlayer === 'function') {
      h += window.CSListeningAudio.renderPlayer(satAudioUrl, { qIdx: i, lang: 'en', extraClass: 'cbt-listen-bar' });
    }
    h += '<div class="mq-text" style="margin-bottom:14px">' + stemHtml + '</div>';

    if (q.type === 'spr') {
      h += '<div class="mock-spr-wrap">'
        + '<label class="cbt-frq-lbl">Student-Produced Response (Grid-in):</label>'
        + '<input type="text" class="mock-spr-input" name="mq' + i + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="' + (currentAns != null && typeof currentAns !== 'object' ? String(currentAns).replace(/"/g, '&quot;') : '') + '" placeholder="e.g. 7/4 or 1.75" oninput="window.cbtRecordAnswer(' + i + ', this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();if(window.cbtCheckCurrentAnswer)window.cbtCheckCurrentAnswer();}">'
        + '</div>';
    } else if (asset && (Array.isArray(asset.choices) || Array.isArray(asset.choicesHtml))) {
      var letters = ['A', 'B', 'C', 'D'];
      var isTextChoices = Array.isArray(asset.choicesHtml) && asset.choicesHtml.length === 4 && !Array.isArray(asset.choices);
      var chList = isTextChoices ? asset.choicesHtml : asset.choices;
      var hasTallChoices = !isTextChoices && asset.choices.some(function (c) { return c && c.h >= 55 && c.w >= 100; });
      h += '<div class="mock-choices-list cbt-choices-wide-2x2 cbt-choices-grid-2x2' + (hasTallChoices ? ' mock-choices-grid-2' : '') + '">';
      chList.forEach(function (chObj, ci) {
        var letLabel = letters[ci] || String.fromCharCode(65 + ci);
        var isSel = (currentAns === ci);
        var rowCls = isSel ? ' is-selected' : '';
        if (isChecked) {
          if (ci === q.answer) rowCls += ' cbt-choice-correct';
          else if (isSel && ci !== q.answer) rowCls += ' cbt-choice-wrong';
        }
        var chInner = isTextChoices
          ? _bookHtml(chObj)
          : (function () {
            var chSz = _cbtScaleCrop(chObj, 'choice');
            return '<img class="cs-cbt-choice-img" src="' + chObj.src + '" width="' + chSz.w + '" height="' + chSz.h + '" style="width:' + chSz.w + 'px;max-width:100%;height:auto" alt="Choice ' + letLabel + '">';
          })();
        h += '<div class="mock-choice-wrap">'
          + '<label class="mock-choice-row' + rowCls + '" data-choice-idx="' + (ci % 5) + '">'
          + '<input type="radio" name="mq' + i + '" value="' + ci + '" aria-label="Choice ' + letLabel + '" ' + (isSel ? 'checked' : '') + ' onchange="window.cbtRecordAnswer(' + i + ', ' + ci + ')">'
          + '<span class="mock-choice-let">' + letLabel + '</span>'
          + '<span class="mock-choice-text">' + chInner + '</span>'
          + '<span class="mock-choice-check" aria-hidden="true">✓</span>'
          + '</label>'
          + (isAndClean ? '' : '<button type="button" class="cbt-strike-btn" title="Cross out / eliminate option" aria-label="Cross out option ' + letLabel + '" aria-pressed="false" onclick="window.cbtToggleStrike(' + i + ',' + ci + ',this)"><span style="text-decoration:line-through">' + letLabel + '</span></button>')
          + '</div>';
      });
      h += '</div>';
    }

    if (!isTesting && !_isSubmitted && (!isAndClean || (_unansweredCheckWarnIdx === i && !isChecked))) {
      h += '<div class="cbt-practice-actions">'
        + (isAndClean ? '' : '<button type="button" class="cbt-check-ans-btn" onclick="window.cbtCheckCurrentAnswer()">✓ Check Answer</button>');
      if (_unansweredCheckWarnIdx === i && !isChecked) {
        h += '<span class="cbt-warn-inline">Select or enter an answer first, or</span>'
          + '<button type="button" class="cbt-reveal-ans-btn" onclick="window.cbtCheckCurrentAnswer(true)">Show Answer</button>';
      }
      h += '</div>';
    }

    if (isChecked && asset && (asset.sol || asset.ratHtml)) {
      var wasAnswered = _isQuestionAnswered(i);
      var okNow = wasAnswered && _gradeSingleItemQuick(q, currentAns);
      var ansDisplay = q.type === 'mcq'
        ? ('Choice ' + ['A', 'B', 'C', 'D'][q.answer])
        : (Array.isArray(q.sprAnswers) && q.sprAnswers.length ? q.sprAnswers.join(' or ') : q.sprAnswer);
      var solBodyHtml = asset.sol
        ? (function () {
          var solSz = _cbtScaleCrop(asset.sol, 'sol');
          return '<img class="cs-cbt-crop-img" src="' + asset.sol.src + '" width="' + solSz.w + '" height="' + solSz.h + '" style="width:' + solSz.w + 'px;max-width:100%;height:auto" alt="Official Rationale">';
        })()
        : ('<div class="cs-satrw-rat-prose">' + _bookHtml(asset.ratHtml) + '</div>');
      var fbCls = !wasAnswered ? 'is-info' : (okNow ? 'is-ok' : 'is-bad');
      var fbHeadline = !wasAnswered
        ? ('📖 Official Answer: <code>' + ansDisplay + '</code>')
        : ((okNow ? '✓ Correct Answer' : '✗ Incorrect') + ' · Official Answer: <code>' + ansDisplay + '</code>');
      h += '<div class="mock-res-feedback ' + fbCls + '">'
        + '<div class="mock-res-head">' + fbHeadline + '</div>'
        + '<div class="mock-res-expl-card">'
        + '<div class="mock-res-expl-title">Official Explanation:</div>'
        + solBodyHtml
        + '</div></div>';
    }

    h += '</div>';
    return h;
  }

  function _getCachedSatBankAsset(q) {
    if (!_satBankState) return null;
    var tr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    var shSize = _satBankState.indexData.shardSize || 25;
    var shId = Math.floor(q.origIdx / shSize);
    var pad = shId < 10 ? ('0' + shId) : String(shId);
    var shard = _satBankShardCache[tr + ':' + _satBankState.tier + '-' + pad];
    return shard && shard.items ? shard.items[String(q.origIdx)] : null;
  }

  function _renderSatBankActiveQuestion() {
    var body = document.getElementById('mock-exam-body');
    if (!body || !_satBankState || !_pool.length) return;
    var tr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    var q = _pool[_curIdx];
    var shSize = _satBankState.indexData.shardSize || 25;
    var shId = Math.floor(q.origIdx / shSize);
    var cached = _getCachedSatBankAsset(q);

    if (cached) {
      body.innerHTML = _buildSatBankControlBarHtml() + _buildSatBankQCardHtml(q, _curIdx, cached, true);
      _scheduleAndroidCBTFit();
      // Prefetch next question's shard
      if (_curIdx + 1 < _pool.length) {
        var nextSh = Math.floor(_pool[_curIdx + 1].origIdx / shSize);
        _loadSatBankShard(_satBankState.tier, nextSh, tr).catch(function () { });
      }
      return;
    }

    body.innerHTML = _buildSatBankControlBarHtml()
      + '<div class="cbt-loading-box"><div class="ai-spinner" style="margin:0 auto 12px"></div><p>Loading Question ' + (_curIdx + 1) + '…</p></div>';

    var renderIdx = _curIdx;
    _loadSatBankShard(_satBankState.tier, shId, tr).then(function () {
      if (_curIdx !== renderIdx || _isSubmitted || !_satBankState) return;
      var asset = _getCachedSatBankAsset(q);
      body.innerHTML = _buildSatBankControlBarHtml() + _buildSatBankQCardHtml(q, renderIdx, asset, true);
      _scheduleAndroidCBTFit();
      if (renderIdx + 1 < _pool.length) {
        var nextSh = Math.floor(_pool[renderIdx + 1].origIdx / shSize);
        _loadSatBankShard(_satBankState.tier, nextSh, tr).catch(function () { });
      }
    }).catch(function (err) {
      body.innerHTML = _buildSatBankControlBarHtml()
        + '<div class="cbt-err-title" style="text-align:center;padding:40px">Failed to load question shard: ' + String(err && err.message || err) + '</div>';
    });
  }

  function _hydrateSatBankItems(indices) {
    if (!_satBankState) return Promise.resolve();
    var tr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    var shSize = _satBankState.indexData.shardSize || 25;
    var needed = {};
    indices.forEach(function (i) {
      var q = _pool[i];
      if (!q) return;
      var shId = Math.floor(q.origIdx / shSize);
      needed[shId] = true;
    });
    return Promise.all(Object.keys(needed).map(function (shId) {
      return _loadSatBankShard(_satBankState.tier, parseInt(shId, 10), tr);
    }));
  }

  function _drawSatrwTimedModule(allItems) {
    var quotas = [
      ['Craft and Structure', 7],
      ['Information and Ideas', 7],
      ['Standard English Conventions', 7],
      ['Expression of Ideas', 6]
    ];
    function shuf(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    var used = {};
    var picked = [];
    quotas.forEach(function (pair) {
      var domPool = shuf(allItems.filter(function (q) { return q.domain === pair[0]; }));
      for (var k = 0; k < domPool.length && k < pair[1]; k++) {
        used[domPool[k].origIdx] = true;
        picked.push(domPool[k]);
      }
    });
    if (picked.length < 27) {
      shuf(allItems).forEach(function (q) {
        if (picked.length < 27 && !used[q.origIdx]) {
          used[q.origIdx] = true;
          picked.push(q);
        }
      });
    }
    return picked.slice(0, 27);
  }

  function _applySatBankPool(mode, domainFilter) {
    if (!_satBankState) return;
    _syncFullStateFromActive();
    var idxData = _satBankState.indexData;
    var isRw = _satBankState.bankTrack === 'satrw';
    _satBankState.mode = mode;
    _satBankState.domainFilter = domainFilter || 'all';
    if (_tmr) { clearInterval(_tmr); _tmr = null; }

    var allWrapped = idxData.items.map(function (it) {
      var b = it.difficulty === 'easy' ? -1.1 : (it.difficulty === 'hard' ? 1.3 : 0.1);
      return Object.assign({}, it, {
        origIdx: it.idx,
        irt: { a: 1.3, b: b, c: it.type === 'mcq' ? 0.25 : 0.0 }
      });
    });

    if (mode === 'module') {
      var modMins = isRw ? 32 : 35;
      var modQs = isRw ? 27 : 22;
      _paper = Object.assign({}, _paper, { satBankMode: 'module', minutes: modMins, qCount: modQs });
      _pool = isRw ? _drawSatrwTimedModule(allWrapped) : _drawSatAdaptiveModule(allWrapped, { stage: 1, sprCount: 5 });
      _answers = {};
      _flags = {};
      _checkedItems = {};
      _curIdx = 0;
      _viewMode = 'cbt';
      _isSubmitted = false;
      _secs = modMins * 60;
      _totalSecs = _secs;
      _hydrateSatBankItems(_pool.map(function (_q, idx) { return idx; })).then(function () {
        _renderSatBankActiveQuestion();
        _updateHeaderTools();
        _updateFooterNav();
        _renderTimer();
        _tmr = setInterval(function () {
          _secs--;
          _renderTimer();
          if (_secs <= 0) {
            clearInterval(_tmr);
            _tmr = null;
            submitMockExam();
          }
        }, 1000);
      });
      return;
    }

    // Full Bank Mode
    _paper = Object.assign({}, _paper, { satBankMode: 'full', minutes: 0 });
    _pool = (domainFilter && domainFilter !== 'all')
      ? allWrapped.filter(function (q) { return q.domain === domainFilter; })
      : allWrapped;
    _paper.qCount = _pool.length;
    _answers = {};
    _flags = {};
    var restoredIdx = 0;
    var targetOrig = _satBankState.lastOrigIdx || 0;
    _pool.forEach(function (q, i) {
      if (_satBankState.fullAnswers && _satBankState.fullAnswers[q.origIdx] !== undefined) {
        _answers[i] = _satBankState.fullAnswers[q.origIdx];
      }
      if (_satBankState.fullFlags && _satBankState.fullFlags[q.origIdx]) {
        _flags[i] = true;
      }
      if (q.origIdx === targetOrig) restoredIdx = i;
    });
    _curIdx = restoredIdx;
    _viewMode = 'cbt';
    _isSubmitted = false;
    _secs = 0;
    _totalSecs = 0;
    var timerEl = document.getElementById('mock-exam-timer');
    if (timerEl) {
      timerEl.textContent = window.STANDALONE_ANDROID ? '📖 Practice' : 'Practice · Untimed';
      timerEl.style.color = '';
      timerEl.classList.remove('is-low-time');
      timerEl.classList.add('is-practice-timer');
    }
    _renderSatBankActiveQuestion();
    _updateHeaderTools();
    _updateFooterNav();
  }

  function _renderStandardCheckFeedback(qIdx, wasBlankReveal) {
    var qEl = document.getElementById('mock-q-' + qIdx);
    var q = _pool[qIdx];
    if (!qEl || !q) return;
    var slot = qEl.querySelector('.cbt-check-feedback-slot');
    if (!slot) return;
    var activeLang = (_paper && _paper.lang) ? _paper.lang : _activeExamLang(_trackId);
    var isArPaper = (activeLang === 'ar');
    var letters = (_paper && Array.isArray(_paper.letters) && _paper.letters.length)
      ? _paper.letters
      : (isArPaper ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D', 'E']);
    var _fmtBi = window.CSFormatBilingual || function (s) { return s; };
    var userAns = _answers[qIdx];
    var isPre = Boolean(q.preRendered);
    var isStructured = !isPre && (q.type === 'structured' || q.type === 'proof') && Array.isArray(q.parts) && q.parts.length > 0 && Boolean(window.CSStructuredFRQ);
    var isSPR = !isStructured && (q.type === 'spr' || q.isSPR || (q.type === 'frq' && (!q.choices || !q.choices.length)));
    var _loc = window.CSItemLocale;
    var _arSol = (q.sol_ar && !(_loc && _loc.isBoilerplateAr(q.sol_ar))) ? q.sol_ar : '';
    var solRaw = (isArPaper && _arSol) ? _arSol : (q.sol || q.expl || '');
    var solFormatted = solRaw && !isPre && typeof window.CSFormatSolutionMarkdown === 'function' ? window.CSFormatSolutionMarkdown(solRaw) : solRaw;
    var solHtml = solFormatted ? (isPre ? solFormatted : _fmtBi(typeof window.CSAutoMath === 'function' ? window.CSAutoMath(solFormatted) : solFormatted)) : '';
    if (solHtml && typeof window.CSFormatDualSolution === 'function') solHtml = window.CSFormatDualSolution(solHtml, { trackId: _trackId, ar: isArPaper });

    if (isStructured) {
      var g = window.CSStructuredFRQ.gradeStructuredResponse(q, userAns, window.ClipSATAnswerCheck);
      var isFull = (g.ratio >= 0.999);
      var structCls = g.ratio >= 0.7 ? 'is-ok' : (g.ratio > 0 ? 'is-warn' : 'is-bad');
      slot.innerHTML = '<div class="mock-res-feedback ' + structCls + '">'
        + '<div class="mock-res-head">'
        + (isFull ? (isArPaper ? 'الدرجة الكاملة' : 'Full Marks') : (g.awardedMarks > 0 ? (isArPaper ? 'درجة جزئية' : 'Partial Credit') : (isArPaper ? 'راجع نموذج الإجابة' : 'Review Markscheme')))
        + ' — <span>' + g.awardedMarks + ' / ' + g.totalMarks + ' ' + (isArPaper ? 'درجات' : 'marks') + '</span></div>'
        + window.CSStructuredFRQ.renderPrintableMarkScheme(q, _fmtBi, activeLang)
        + (solHtml ? '<div class="mock-res-expl">' + solHtml + '</div>' : '')
        + '</div>';
      _typesetMath(slot);
      return;
    }

    var wasAnswered = _isQuestionAnswered(qIdx) && !wasBlankReveal;
    var okNow = wasAnswered && _gradeSingleItemQuick(q, userAns);

    if (isSPR) {
      var targetSpr = String(q.sprAnswer != null ? q.sprAnswer : (q.finalAnswer != null ? q.finalAnswer : (q.ans != null ? q.ans : ''))).trim();
      var sprInp = qEl.querySelector('.mock-spr-input');
      if (sprInp) {
        sprInp.classList.remove('cbt-spr-ok', 'cbt-spr-bad', 'cbt-spr-info');
        sprInp.style.borderColor = '';
        sprInp.style.background = '';
        sprInp.classList.add(!wasAnswered ? 'cbt-spr-info' : (okNow ? 'cbt-spr-ok' : 'cbt-spr-bad'));
      }
      var sprCls = !wasAnswered ? 'is-info' : (okNow ? 'is-ok' : 'is-bad');
      slot.innerHTML = '<div class="mock-res-feedback ' + sprCls + '">'
        + '<div class="mock-res-head">'
        + (!wasAnswered ? ((isArPaper ? 'الإجابة الصحيحة: ' : 'Official Answer: ') + '<code>' + targetSpr + '</code>') : ((okNow ? (isArPaper ? 'إجابة صحيحة' : 'Correct Answer') : (isArPaper ? 'إجابة غير صحيحة' : 'Incorrect')) + ' · ' + (isArPaper ? 'الإجابة الصحيحة: ' : 'Official Answer: ') + '<code>' + targetSpr + '</code>'))
        + '</div>'
        + (solHtml ? '<div class="mock-res-expl">' + solHtml + '</div>' : '')
        + '</div>';
      _typesetMath(slot);
      return;
    }

    var chosen = (userAns !== undefined && userAns !== null) ? parseInt(userAns, 10) : -1;
    var rows = qEl.querySelectorAll('.mock-choice-row');
    rows.forEach(function (row, ci) {
      row.classList.remove('cbt-choice-correct', 'cbt-choice-wrong');
      if (ci === q.answer) {
        row.style.background = '';
        row.style.borderColor = '';
        row.classList.add('cbt-choice-correct');
      } else if (wasAnswered && ci === chosen && !okNow) {
        row.style.background = '';
        row.style.borderColor = '';
        row.classList.add('cbt-choice-wrong');
      }
    });
    var ansLbl = (isArPaper ? 'الخيار ' : 'Choice ') + (letters[q.answer] || String.fromCharCode(65 + (q.answer || 0)));
    var mcqCls = !wasAnswered ? 'is-info' : (okNow ? 'is-ok' : 'is-bad');
    slot.innerHTML = '<div class="mock-res-feedback ' + mcqCls + '">'
      + '<div class="mock-res-head">'
      + (!wasAnswered ? ((isArPaper ? 'الإجابة الصحيحة: ' : 'Official Answer: ') + '<code>' + ansLbl + '</code>') : ((okNow ? (isArPaper ? 'إجابة صحيحة' : 'Correct Answer') : (isArPaper ? 'إجابة غير صحيحة' : 'Incorrect')) + ' · ' + (isArPaper ? 'الإجابة الصحيحة: ' : 'Official Answer: ') + '<code>' + ansLbl + '</code>'))
      + '</div>'
      + (solHtml ? '<div class="mock-res-expl">' + solHtml + '</div>' : '')
      + '</div>';
    _typesetMath(slot);
  }

  window.isCBTTestingMode = _isTestingMode;

  window.cbtTogglePracticeMode = function (forcePractice) {
    if (_isSubmitted || !_paper) return;
    if (_paper.isSatBank && _satBankState) {
      var target = typeof forcePractice === 'boolean'
        ? (forcePractice ? 'full' : 'module')
        : (_isTestingMode() ? 'full' : 'module');
      window.cbtSetSatBankMode(target);
      return;
    }
    if (_paper.isBookBank && _bookBankState) {
      var targetB = typeof forcePractice === 'boolean'
        ? (forcePractice ? 'full' : 'timed')
        : (_isTestingMode() ? 'full' : 'timed');
      window.cbtSetBookBankMode(targetB);
      return;
    }
    _cbtPracticeMode = (typeof forcePractice === 'boolean') ? forcePractice : !_cbtPracticeMode;
    _unansweredCheckWarnIdx = -1;
    if (_cbtPracticeMode) {
      if (_tmr) { clearInterval(_tmr); _tmr = null; }
      var tEl = document.getElementById('mock-exam-timer');
      if (tEl) {
        var isArT = (_activeExamLang(_trackId) === 'ar');
        tEl.textContent = window.STANDALONE_ANDROID ? (isArT ? '📖 تدريب' : '📖 Practice') : (isArT ? 'تدريب · بلا مؤقت' : 'Practice · Untimed');
        tEl.style.color = '';
        tEl.classList.remove('is-low-time');
        tEl.classList.add('is-practice-timer');
      }
    } else {
      if (_secs <= 0 && _paper && _paper.minutes > 0) {
        _secs = _paper.minutes * 60;
        _totalSecs = _secs;
      }
      _renderTimer();
      if (_secs > 0 && !_tmr) {
        _tmr = setInterval(function () {
          _secs--;
          _renderTimer();
          if (_secs <= 0) {
            clearInterval(_tmr);
            _tmr = null;
            submitMockExam();
          }
        }, 1000);
      }
    }
    if (_isVirtualizedStandardCBT()) {
      if (!_cbtPracticeMode) _checkedItems = {};
      _renderActiveVirtualizedStandardQuestion();
      _updateHeaderTools();
      _updateFooterNav();
      _scheduleAndroidCBTFit();
      return;
    }
    var body = document.getElementById('mock-exam-body');
    if (body) {
      body.querySelectorAll('.cbt-practice-actions').forEach(function (actEl) {
        actEl.style.display = _cbtPracticeMode ? 'flex' : 'none';
      });
      if (!_cbtPracticeMode) {
        body.querySelectorAll('.cbt-check-feedback-slot').forEach(function (sEl) { sEl.innerHTML = ''; });
        body.querySelectorAll('.mock-q').forEach(function (qEl, qi) {
          var selVal = _answers[qi];
          qEl.querySelectorAll('.mock-choice-row').forEach(function (r, ci) {
            var sel = (selVal === ci);
            r.classList.remove('cbt-choice-correct', 'cbt-choice-wrong');
            r.classList.toggle('is-selected', sel);
            r.style.borderColor = '';
            r.style.background = '';
            r.style.fontWeight = '';
          });
          var spr = qEl.querySelector('.mock-spr-input');
          if (spr) { spr.style.borderColor = ''; spr.style.background = ''; }
        });
      }
    }
    _updateHeaderTools();
    _updateFooterNav();
  };

  window.cbtCheckCurrentAnswer = function (revealIfBlank) {
    if (_isTestingMode() || _isSubmitted || !_pool[_curIdx]) return false;
    var answered = _isQuestionAnswered(_curIdx);
    if (!answered && !revealIfBlank) {
      _unansweredCheckWarnIdx = _curIdx;
      if (_paper && _paper.isSatBank && _satBankState) {
        _renderSatBankActiveQuestion();
      } else if (_paper && _paper.isBookBank && _bookBankState) {
        _renderBookBankActiveQuestion();
      } else {
        var qEl = document.getElementById('mock-q-' + _curIdx);
        var slot = qEl ? qEl.querySelector('.cbt-check-feedback-slot') : null;
        if (slot) {
          slot.innerHTML = '<div class="cbt-warn-inline" style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.84rem;font-weight:600">'
            + '<span>Select or enter an answer first, or</span>'
            + '<button type="button" class="cbt-reveal-ans-btn" onclick="window.cbtCheckCurrentAnswer(true)">Show Answer</button>'
            + '</div>';
        }
      }
      _scheduleAndroidCBTFit();
      return false;
    }
    _unansweredCheckWarnIdx = -1;
    if (_paper && _paper.isSatBank && _satBankState) {
      _satBankState.fullChecked = _satBankState.fullChecked || {};
      _satBankState.fullChecked[_pool[_curIdx].origIdx] = true;
      _syncFullStateFromActive();
      _saveSatBankProgress();
      _renderSatBankActiveQuestion();
      _scheduleAndroidCBTFit();
      return true;
    }
    if (_paper && _paper.isBookBank && _bookBankState) {
      _bookBankState.fullChecked = _bookBankState.fullChecked || {};
      _bookBankState.fullChecked[_pool[_curIdx].origIdx] = true;
      _syncBookFullStateFromActive();
      _saveBookBankProgress();
      _renderBookBankActiveQuestion();
      _scheduleAndroidCBTFit();
      return true;
    }
    _checkedItems[_curIdx] = true;
    _renderStandardCheckFeedback(_curIdx, !answered);
    _scheduleAndroidCBTFit();
    return true;
  };

  window.cbtSetSatBankMode = function (mode) {
    if (!_satBankState) return;
    _unansweredCheckWarnIdx = -1;
    _applySatBankPool(mode === 'module' ? 'module' : 'full', _satBankState.domainFilter || 'all');
  };

  window.cbtSetSatBankDomain = function (dom) {
    if (!_satBankState) return;
    _satBankState.lastOrigIdx = 0;
    _applySatBankPool('full', dom || 'all');
    _saveSatBankProgress();
  };

  window.cbtJumpSatBankInput = function () {
    var inp = document.getElementById('cs-sat-jump-inp');
    if (!inp) return;
    var n = parseInt(inp.value, 10);
    if (!isNaN(n) && n >= 1 && n <= _pool.length) {
      _goToQuestion(n - 1);
    }
  };

  window.cbtCheckSatBankCurrent = function (revealIfBlank) {
    return window.cbtCheckCurrentAnswer(revealIfBlank);
  };

  window.cbtResetSatBankProgress = function () {
    if (!_satBankState) return;
    if (!confirm('Reset your saved answers and flags for this SAT question bank?')) return;
    _satBankState.fullAnswers = {};
    _satBankState.fullChecked = {};
    _satBankState.fullFlags = {};
    _satBankState.lastOrigIdx = 0;
    var resetTr = _satBankState.bankTrack === 'satrw' ? 'satrw' : 'sat';
    try { localStorage.removeItem('clipsat_' + resetTr + '_bank_v1_' + _satBankState.tier); } catch (_e) { }
    _applySatBankPool('full', _satBankState.domainFilter || 'all');
  };

  window.openSatBankCBT = function (tier, opts) {
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    opts = opts || {};
    var bankTrack = (opts.bankTrack === 'satrw' || opts.track === 'satrw') ? 'satrw' : 'sat';
    var isRw = bankTrack === 'satrw';
    var normTier = String(tier || 'easy').toLowerCase().trim();
    if (normTier !== 'easy' && normTier !== 'medium' && normTier !== 'hard') normTier = 'easy';
    if (window.STANDALONE_ANDROID && !isRw) {
      var fallbackIdx = normTier === 'medium' ? 5 : (normTier === 'hard' ? 6 : 4);
      var satIdx = _findPaperIndex('sat', function (p) { return p && p.satBankTier === normTier; }, fallbackIdx);
      return window.openMockExam('sat', satIdx, Object.assign({ practice: true }, opts));
    }
    tier = normTier;
    _trackId = bankTrack;
    _pidx = tier === 'easy' ? 4 : (tier === 'medium' ? 5 : 6);
    _curIdx = 0;
    _answers = {};
    _flags = {};
    _viewMode = 'cbt';
    _isSubmitted = false;
    _cbtPracticeMode = false;
    _checkedItems = {};
    _unansweredCheckWarnIdx = -1;
    _lastDownloadArgs = null;
    _satAdaptiveState = null;
    _bookBankState = null;
    if (_tmr) { clearInterval(_tmr); _tmr = null; }

    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    var overlay = document.getElementById('mock-exam-overlay');
    if (!overlay) return;
    _poolMeta = [];
    var body = document.getElementById('mock-exam-body');
    if (body) {
      body.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--muted)">'
        + '<div class="ai-spinner" style="margin:0 auto 16px"></div>'
        + '<p style="font-size:1.05rem;font-weight:600;margin-bottom:6px">Preparing Digital SAT® ' + (isRw ? 'Reading &amp; Writing ' : '') + tier.toUpperCase() + ' CBT Bank…</p>'
        + '<p style="font-size:.85rem;color:var(--muted,#64748b)">Loading question index and ClipSAT practice pack</p>'
        + '</div>';
    }
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', isRw ? 'Digital SAT Reading and Writing Question Bank CBT Simulator' : 'Digital SAT Question Bank CBT Simulator');
    overlay.classList.add('show');
    _enterCBTModalLock();

    return _loadSatBankIndex(tier, bankTrack).then(function (idxData) {
      var saved = _loadSatBankProgress(tier, bankTrack) || {};
      _satBankState = {
        bankTrack: bankTrack,
        tier: tier,
        indexData: idxData,
        mode: opts.mode === 'module' ? 'module' : 'full',
        domainFilter: saved.domainFilter || 'all',
        fullAnswers: saved.answers || {},
        fullChecked: saved.checked || {},
        fullFlags: saved.flags || {},
        lastOrigIdx: saved.lastOrigIdx || 0
      };
      var hasCalc = !isRw;
      _paper = {
        name: idxData.title,
        minutes: 0,
        qCount: idxData.total,
        calc: hasCalc,
        isSatBank: true,
        satBankTrack: bankTrack,
        satBankTier: tier,
        satBankMode: _satBankState.mode
      };

      var titleEl = document.getElementById('mock-exam-title');
      if (titleEl) {
        var badgeHtml = hasCalc
          ? '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>'
          : '<span style="background:#b91c1c;padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:700;white-space:nowrap;flex-shrink:0">🚫 No Calc</span>';
        titleEl.innerHTML = '<span>' + _paper.name + '</span> ' + badgeHtml;
      }
      if (typeof window.setFloatingCalcLocked === 'function') {
        window.setFloatingCalcLocked(!hasCalc, _paper.name);
      }
      var hdr = document.getElementById('mock-exam-header');
      if (hdr) {
        var toolsDiv = hdr.querySelector('.mock-tools-wrap');
        if (!toolsDiv) {
          toolsDiv = document.createElement('div');
          toolsDiv.className = 'mock-tools-wrap';
          toolsDiv.style.cssText = 'display:flex;align-items:center;gap:5px;margin-left:auto;margin-right:8px';
          var timerEl = document.getElementById('mock-exam-timer');
          if (timerEl) hdr.insertBefore(toolsDiv, timerEl);
        }
        var _cbtAr2 = document.documentElement && document.documentElement.lang === 'ar';
        var calcBtnHtml = hasCalc
          ? '<button type="button" class="hdr-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="' + (_cbtAr2 ? 'فتح الآلة الحاسبة' : 'Open Graphing Calculator (Alt+C)') + '">' + (window.csIcon ? window.csIcon('calc', 14) : '') + ' ' + (_cbtAr2 ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
          : '';
        toolsDiv.innerHTML = _buildCBTToolsHtml('', calcBtnHtml);
      }

      _applySatBankPool(_satBankState.mode, _satBankState.domainFilter);
    }).catch(function () {
      var fbIdx = tier === 'medium' ? 5 : (tier === 'hard' ? 6 : 4);
      var sIdx = _findPaperIndex(bankTrack, function (p) { return p && p.satBankTier === tier; }, fbIdx);
      return window.openMockExam(bankTrack, sIdx, Object.assign({ practice: true, _skipPackRedirect: true }, opts));
    });
  };

  window.openSatrwBankCBT = function (tier, opts) {
    return window.openSatBankCBT(tier, Object.assign({}, opts, { bankTrack: 'satrw' }));
  };

  /* ═══════════════════════════════════════════════════════════════════
     QUDRAT (BOOKS 1–7: 8,072 Qs) & TAHSILI (PARTS 1–4: 3,399 Qs)
     VIRTUALIZED BOOK-PACK CBT ENGINE (Bilingual AR/EN + Rule Cards)
     ═══════════════════════════════════════════════════════════════════ */
  function _bookEsc(s) {
    return s != null && s !== ''
      ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
      : '';
  }

  function _bookHtml(s) {
    var str = String(s || '');
    if (typeof window.CSFormatSolutionMarkdown === 'function') {
      str = window.CSFormatSolutionMarkdown(str);
    }
    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      return window.DOMPurify.sanitize(str);
    }
    return str.replace(/<script[\s\S]*?<\/script>/gi, '');
  }

  var BOOK_TRACK_META = {
    qudrat: {
      label: 'Qudrat GAT',
      bilingual: true,
      calc: false,
      timedQs: 25,
      timedMin: 25,
      packs: [
        ['q1', 'Book 1 (1,313 Qs)', 'الكتاب 1 (1,313 س)'],
        ['q2', 'Book 2 (575 Qs)', 'الكتاب 2 (575 س)'],
        ['q3', 'Book 3 (370 Qs)', 'الكتاب 3 (370 س)'],
        ['q4', 'Book 4 (2,162 Qs)', 'الكتاب 4 (2,162 س)'],
        ['q5', 'Book 5 (604 Qs)', 'الكتاب 5 (604 س)'],
        ['q6', 'Book 6 (2,572 Qs)', 'الكتاب 6 (2,572 س)'],
        ['q7', 'Book 7 (476 Qs)', 'الكتاب 7 (476 س)']
      ]
    },
    tahsili: {
      label: 'Tahsili SAAT',
      bilingual: true,
      calc: false,
      timedQs: 25,
      timedMin: 25,
      packs: [
        ['p1', 'Part 1 (1,427 Qs)', 'الجزء 1 (1,427 س)'],
        ['p2', 'Part 2 (1,322 Qs)', 'الجزء 2 (1,322 س)'],
        ['p3', 'Part 3 (400 Qs)', 'الجزء 3 (400 س)'],
        ['p4', 'Part 4 (250 Qs)', 'الجزء 4 (250 س)']
      ]
    },
    est: {
      label: 'EST I Math',
      bilingual: false,
      calc: true,
      timedQs: 38,
      timedMin: 80,
      packs: [
        ['prep', 'Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Practice Exams (760 Qs)', '20 نموذج اختبار (760 س)']
      ]
    },
    est2: {
      label: 'EST II Math Level 1',
      bilingual: false,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    est2l2: {
      label: 'EST II Math Level 2',
      bilingual: false,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    act: {
      label: 'ACT Mathematics',
      bilingual: false,
      calc: true,
      timedQs: 40,
      timedMin: 50,
      packs: [
        ['prep', 'Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    act2: {
      label: 'ACT 2 Math Level 1',
      bilingual: false,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    act2l2: {
      label: 'ACT 2 Math Level 2',
      bilingual: false,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    gmat: {
      label: 'GMAT™ Focus Quantitative Reasoning',
      bilingual: true,
      calc: false,
      timedQs: 21,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Practice Exams (420 Qs)', '20 نموذج اختبار (420 س)']
      ]
    },
    gmatdi: {
      label: 'GMAT™ Focus Data Insights',
      bilingual: true,
      calc: true,
      timedQs: 20,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (400 Qs)', '20 نموذج اختبار (400 س)']
      ]
    },
    gmatvr: {
      label: 'GMAT™ Focus Verbal Reasoning',
      bilingual: true,
      calc: false,
      timedQs: 23,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (460 Qs)', '20 نموذج اختبار (460 س)']
      ]
    },
    est2phys: {
      label: 'EST II Subject Test — Physics',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    est2chem: {
      label: 'EST II Subject Test — Chemistry',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    est2bio: {
      label: 'EST II Subject Test — Biology',
      bilingual: true,
      calc: false,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    act2phys: {
      label: 'ACT 2 Subject Test — Physics',
      bilingual: true,
      calc: true,
      timedQs: 38,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Session Papers (760 Qs)', '20 نموذج اختبار (760 س)']
      ]
    },
    act2chem: {
      label: 'ACT 2 Subject Test — Chemistry',
      bilingual: true,
      calc: true,
      timedQs: 38,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Session Papers (760 Qs)', '20 نموذج اختبار (760 س)']
      ]
    },
    act2bio: {
      label: 'ACT 2 Subject Test — Biology',
      bilingual: true,
      calc: false,
      timedQs: 38,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Session Papers (760 Qs)', '20 نموذج اختبار (760 س)']
      ]
    },
    satrw: {
      label: 'Digital SAT Reading & Writing',
      bilingual: false,
      calc: false,
      timedQs: 27,
      timedMin: 32,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Practice Modules (540 Qs)', '20 اختباراً موقّتاً (540 س)']
      ]
    },
    acter: {
      label: 'ACT English & Reading',
      bilingual: false,
      calc: false,
      timedQs: 40,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Exams (800 Qs)', '20 اختباراً موقّتاً (800 س)']
      ]
    },
    estlw: {
      label: 'EST I Literacy (Reading & Writing)',
      bilingual: false,
      calc: false,
      timedQs: 40,
      timedMin: 45,
      packs: [
        ['prep', 'Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Exams (800 Qs)', '20 اختباراً موقّتاً (800 س)']
      ]
    },
    step: {
      label: 'ETEC / Qiyas STEP — English Proficiency',
      bilingual: false,
      calc: false,
      timedQs: 40,
      timedMin: 65,
      packs: [
        ['prep', 'STEP Preparation Book (200 Qs)', 'كتاب التأسيس والشرح STEP (200 س)'],
        ['exams', 'STEP 20 Timed Exams (800 Qs)', '20 نموذج اختبار STEP موقّت (800 س)']
      ]
    },
    apchem: {
      label: 'AP® Chemistry',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'CED Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    apbio: {
      label: 'AP® Biology',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 60,
      packs: [
        ['prep', 'CED Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    apush: {
      label: 'AP® U.S. History',
      bilingual: true,
      calc: false,
      timedQs: 40,
      timedMin: 45,
      packs: [
        ['prep', 'CED Preparation Book (225 Qs)', 'كتاب التأسيس والشرح (225 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    igcsebio: {
      label: 'Cambridge IGCSE Biology (0610)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 45,
      packs: [
        ['prep', 'Cambridge 0610 Prep Book (200 Qs)', 'كتاب التأسيس كامبريدج 0610 (200 س)'],
        ['exams', '20 Paper 2 Exams (800 Qs)', '20 نموذج ورقة ثانية (800 س)']
      ]
    },
    asbio: {
      label: 'Cambridge AS Biology (9700)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 75,
      packs: [
        ['prep', 'Cambridge 9700 AS Prep Book (200 Qs)', 'كتاب التأسيس كامبريدج 9700 AS (200 س)'],
        ['exams', '20 Paper 1 Exams (800 Qs)', '20 نموذج ورقة أولى (800 س)']
      ]
    },
    a2bio: {
      label: 'Cambridge A2 Biology (9700)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 120,
      packs: [
        ['prep', 'Cambridge 9700 A2 Prep Book (200 Qs)', 'كتاب التأسيس كامبريدج 9700 A2 (200 س)'],
        ['exams', '20 Paper 4 Exams (800 Qs)', '20 نموذج ورقة رابعة (800 س)']
      ]
    },
    aqao: {
      label: 'GCE AQA O/GCSE Math (8300 · 9260 · 9233)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 90,
      packs: [
        ['prep', 'AQA O/GCSE Prep Book (200 Qs)', 'كتاب التأسيس AQA O/GCSE (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار موقّت (800 س)']
      ]
    },
    aqaas: {
      label: 'GCE AQA AS Math (7356 · 9660 · 9760)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 90,
      packs: [
        ['prep', 'AQA AS Prep Book (200 Qs)', 'كتاب التأسيس AQA AS (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار موقّت (800 س)']
      ]
    },
    aqaa2: {
      label: 'GCE AQA A2 Math (7357 · 9660 · 9760)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 120,
      packs: [
        ['prep', 'AQA A2 Prep Book (200 Qs)', 'كتاب التأسيس AQA A2 (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار موقّت (800 س)']
      ]
    },
    apphys1: {
      label: 'AP® Physics 1 (Algebra-Based)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 80,
      packs: [
        ['prep', 'CED Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    apphys2: {
      label: 'AP® Physics 2 (Algebra-Based)',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 80,
      packs: [
        ['prep', 'CED Preparation Book (200 Qs)', 'كتاب التأسيس والشرح (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    apphyscm: {
      label: 'AP® Physics C: Mechanics',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 80,
      packs: [
        ['prep', 'Calculus Preparation Book (200 Qs)', 'كتاب التأسيس بالتفاضل (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    },
    apphyscem: {
      label: 'AP® Physics C: E&M',
      bilingual: true,
      calc: true,
      timedQs: 40,
      timedMin: 80,
      packs: [
        ['prep', 'Calculus Preparation Book (200 Qs)', 'كتاب التأسيس بالتفاضل (200 س)'],
        ['exams', '20 Timed Practice Exams (800 Qs)', '20 نموذج اختبار (800 س)']
      ]
    }
  };

  function _bookBankBaseUrls(bookTrack) {
    var tr = BOOK_TRACK_META[bookTrack] ? bookTrack : 'qudrat';
    var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    var localBase = (cdnPrefix ? (cdnPrefix + '/downloads/' + tr + '/bank-packs/') : ('/downloads/' + tr + '/bank-packs/'));
    if (window.STANDALONE_ANDROID) return [localBase];
    var isProdNoCdn = !cdnPrefix && typeof location !== 'undefined' && /(?:^|\.)(?:clipsat\.org|github\.io)$/i.test(location.hostname || '');
    var rawBase = 'https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + tr + '/bank-packs/';
    return isProdNoCdn ? [rawBase, localBase] : [localBase, rawBase];
  }

  function _fetchBookBankJson(bookTrack, relPath) {
    var urls = _bookBankBaseUrls(bookTrack);
    function tryIdx(idx) {
      return fetch(urls[idx] + relPath).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).catch(function (err) {
        if (idx + 1 < urls.length) return tryIdx(idx + 1);
        throw err;
      });
    }
    return tryIdx(0);
  }

  function _loadBookBankIndex(bookTrack, packId) {
    var cacheKey = bookTrack + ':' + packId;
    if (_bookBankIndexCache[cacheKey]) return Promise.resolve(_bookBankIndexCache[cacheKey]);
    return _fetchBookBankJson(bookTrack, 'cbt/' + packId + '-index.json').then(function (data) {
      _bookBankIndexCache[cacheKey] = data;
      return data;
    });
  }

  function _loadBookBankShard(bookTrack, packId, shardId) {
    var pad = shardId < 10 ? ('0' + shardId) : String(shardId);
    var key = bookTrack + ':' + packId + '-' + pad;
    if (_bookBankShardCache[key]) return Promise.resolve(_bookBankShardCache[key]);
    return _fetchBookBankJson(bookTrack, 'cbt/' + packId + '-' + pad + '.json').then(function (data) {
      _bookBankShardCache[key] = data;
      return data;
    });
  }

  function _saveBookBankProgress() {
    if (!_bookBankState || _bookBankState.mode !== 'full') return;
    try {
      localStorage.setItem('clipsat_book_cbt_v1_' + _bookBankState.bookTrack + '_' + _bookBankState.packId, JSON.stringify({
        answers: _bookBankState.fullAnswers || {},
        checked: _bookBankState.fullChecked || {},
        flags: _bookBankState.fullFlags || {},
        chapterFilter: _bookBankState.chapterFilter || 'all',
        sectionFilter: _bookBankState.sectionFilter || 'all',
        lastOrigIdx: (_pool[_curIdx] && typeof _pool[_curIdx].origIdx === 'number') ? _pool[_curIdx].origIdx : 0
      }));
    } catch (_e) { }
  }

  function _loadBookBankProgress(bookTrack, packId) {
    try {
      var raw = localStorage.getItem('clipsat_book_cbt_v1_' + bookTrack + '_' + packId);
      if (raw) return JSON.parse(raw);
    } catch (_e) { }
    return null;
  }

  function _syncBookFullStateFromActive() {
    if (!_bookBankState || _bookBankState.mode !== 'full') return;
    _bookBankState.fullAnswers = _bookBankState.fullAnswers || {};
    _bookBankState.fullFlags = _bookBankState.fullFlags || {};
    _bookBankState.fullChecked = _bookBankState.fullChecked || {};
    for (var i = 0; i < _pool.length; i++) {
      var oid = _pool[i].origIdx;
      if (_answers[i] !== undefined && _answers[i] !== null && String(_answers[i]).trim() !== '') {
        _bookBankState.fullAnswers[oid] = _answers[i];
      } else {
        delete _bookBankState.fullAnswers[oid];
      }
      if (_flags[i]) _bookBankState.fullFlags[oid] = true;
      else delete _bookBankState.fullFlags[oid];
    }
  }

  function _getCachedBookBankItem(q) {
    if (!_bookBankState || !q) return null;
    var shSize = _bookBankState.indexData.shardSize || 50;
    var shId = Math.floor(q.origIdx / shSize);
    var pad = shId < 10 ? ('0' + shId) : String(shId);
    var shard = _bookBankShardCache[_bookBankState.bookTrack + ':' + _bookBankState.packId + '-' + pad];
    return shard && shard.items ? shard.items[String(q.origIdx)] : null;
  }

  function _hydrateBookBankItems(indices) {
    if (!_bookBankState) return Promise.resolve();
    var shSize = _bookBankState.indexData.shardSize || 50;
    var needed = {};
    indices.forEach(function (i) {
      var q = _pool[i];
      if (!q) return;
      needed[Math.floor(q.origIdx / shSize)] = true;
    });
    return Promise.all(Object.keys(needed).map(function (shId) {
      return _loadBookBankShard(_bookBankState.bookTrack, _bookBankState.packId, parseInt(shId, 10));
    }));
  }

  function _buildBookBankControlBarHtml() {
    if (!_bookBankState) return '';
    var bt = _bookBankState.bookTrack;
    var pid = _bookBankState.packId;
    var idxData = _bookBankState.indexData;
    var mode = _bookBankState.mode;
    var chFilter = _bookBankState.chapterFilter || 'all';
    var secFilter = _bookBankState.sectionFilter || 'all';
    var trackMeta = BOOK_TRACK_META[bt] || BOOK_TRACK_META.qudrat;
    var lang = trackMeta.bilingual ? _activeExamLang(_trackId) : 'en';
    var isAr = (lang === 'ar');

    var packIds = trackMeta.packs || [];
    var packOpts = packIds.map(function (p) {
      return '<option value="' + p[0] + '"' + (p[0] === pid ? ' selected' : '') + '>' + _bookEsc(isAr ? p[2] : p[1]) + '</option>';
    }).join('');

    var chOpts = '<option value="all"' + (chFilter === 'all' ? ' selected' : '') + '>' + (isAr ? 'جميع الفصول والاختبارات (' + idxData.total + ' س)' : 'All Chapters & Tests (' + idxData.total + ' Qs)') + '</option>';
    (idxData.chapters || []).forEach(function (ch) {
      var lbl = isAr ? (ch.title_ar || ch.title) : ch.title;
      chOpts += '<option value="' + _bookEsc(ch.title) + '"' + (chFilter === ch.title ? ' selected' : '') + '>' + _bookEsc(lbl) + '</option>';
    });

    var secNames = {};
    (idxData.items || []).forEach(function (it) { if (it.section) secNames[it.section] = (secNames[it.section] || 0) + 1; });
    var secOpts = '<option value="all"' + (secFilter === 'all' ? ' selected' : '') + '>' + (isAr ? 'كل الأقسام' : 'All Sections') + '</option>';
    Object.keys(secNames).forEach(function (sn) {
      secOpts += '<option value="' + _bookEsc(sn) + '"' + (secFilter === sn ? ' selected' : '') + '>' + _bookEsc(sn) + ' (' + secNames[sn] + ')</option>';
    });

    var baseDl = '/downloads/' + bt + '/bank-packs/';
    var pageIsAr = Boolean(typeof document !== 'undefined' && document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl'));
    var preferArBook = (bt === 'qudrat' || bt === 'tahsili') && (lang === 'ar' || (lang === 'both' && pageIsAr));
    var pdfFile = preferArBook
      ? (idxData.pdf_ar || (idxData.pdf ? idxData.pdf.replace(/_ClipSAT\.pdf$/i, '_AR_ClipSAT.pdf') : ''))
      : (idxData.pdf || '');
    var docxFile = preferArBook
      ? (idxData.docx_ar || (idxData.docx ? idxData.docx.replace(/_ClipSAT\.docx$/i, '_AR_ClipSAT.docx') : ''))
      : (idxData.docx || '');
    var pdfHref = baseDl + _bookEsc(pdfFile);
    var docxHref = baseDl + _bookEsc(docxFile);
    var dlTitle = (preferArBook && idxData.title_ar) ? idxData.title_ar : (idxData.title || '');
    var timedLabelEn = 'Timed Mock (' + trackMeta.timedQs + ' Qs · ' + trackMeta.timedMin + ' min' + (trackMeta.calc ? ' · Calc' : ' · No Calc') + ')';
    var timedLabelAr = 'اختبار موقوت (' + trackMeta.timedQs + ' سؤال · ' + trackMeta.timedMin + ' د · بدون حاسبة)';

    return '<div id="cs-sat-bank-bar" class="cs-sat-bank-bar">'
      + '<div class="cs-sat-bar-primary" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
      + '  <select aria-label="Book Pack Selector" onchange="window.cbtSwitchBookPack(\'' + bt + '\',this.value)">' + packOpts + '</select>'
      + '  <select aria-label="CBT Mode" onchange="window.cbtSetBookBankMode(this.value)">'
      + '    <option value="full"' + (mode === 'full' ? ' selected' : '') + '>' + (isAr ? 'وضع التدريب (مفتوح + التحقق + القوانين)' : 'Practice Mode (Untimed · Check Answer)') + '</option>'
      + '    <option value="timed"' + (mode === 'timed' ? ' selected' : '') + '>' + (isAr ? timedLabelAr : timedLabelEn) + '</option>'
      + '  </select>'
      + (mode === 'full' || pid === 'exams'
        ? ('  <select aria-label="Chapter Filter" style="max-width:230px" onchange="window.cbtSetBookBankChapter(this.value)">' + chOpts + '</select>')
        : '')
      + (mode === 'full'
        ? ('  <select aria-label="Section Filter" onchange="window.cbtSetBookBankSection(this.value)">' + secOpts + '</select>')
        : '')
      + '</div>'
      + '<div class="cs-sat-bar-secondary" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
      + (pdfFile ? ('  <a class="cs-sat-bar-pdf-link" href="' + pdfHref + '" target="_blank" rel="noopener nofollow" data-dl-title="' + _bookEsc(dlTitle + ' PDF') + '" onclick="return window._openDownloadInBrowser?window._openDownloadInBrowser(event,this.href,this.getAttribute(\'data-dl-title\')):true">📄<span class="cbt-hide-sm">' + (preferArBook ? ' الكتاب بالعربية PDF' : ' Book PDF') + '</span></a>') : '')
      + (docxFile ? ('  <a class="cs-sat-bar-pdf-link" href="' + docxHref + '" target="_blank" rel="noopener nofollow" data-dl-title="' + _bookEsc(dlTitle + ' DOCX') + '" onclick="return window._openDownloadInBrowser?window._openDownloadInBrowser(event,this.href,this.getAttribute(\'data-dl-title\')):true">📝<span class="cbt-hide-sm">' + (preferArBook ? ' وورد عربي' : ' Word DOCX') + '</span></a>') : '')
      + '  <span style="display:inline-flex;align-items:center;gap:4px">'
      + '    <label class="cbt-hide-sm" style="font-size:.76rem;font-weight:700;margin-left:4px">Q#</label>'
      + '    <input type="number" id="cs-book-jump-inp" min="1" max="' + _pool.length + '" value="' + (_curIdx + 1) + '" aria-label="Jump to question" style="width:60px" onkeydown="if(event.key===\'Enter\'){event.preventDefault();window.cbtJumpBookBankInput();}">'
      + '    <button type="button" class="cbt-nav-btn" style="padding:4px 9px;font-size:.75rem;min-height:32px" onclick="window.cbtJumpBookBankInput()">Go</button>'
      + '  </span>'
      + (mode === 'full'
        ? '  <button type="button" class="cbt-nav-btn" style="padding:4px 9px;font-size:.75rem;min-height:32px" onclick="window.cbtResetBookBankProgress()">↺</button>'
        : '')
      + '</div>'
      + '</div>';
  }

  function _buildBookBankQCardHtml(q, i, itemData, isVisible) {
    var bt = (_bookBankState && _bookBankState.bookTrack) || 'qudrat';
    var trackMeta = BOOK_TRACK_META[bt] || BOOK_TRACK_META.qudrat;
    var lang = trackMeta.bilingual ? _activeExamLang(_trackId) : 'en';
    var isArOnly = (lang === 'ar');
    var dirAttr = isArOnly ? 'rtl' : 'ltr';
    var letters = isArOnly ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
    var currentAns = _answers[i];
    var isTesting = _isTestingMode();
    var isChecked = Boolean(!isTesting && !_isSubmitted && _bookBankState && _bookBankState.fullChecked && _bookBankState.fullChecked[q.origIdx]);

    if (!itemData) {
      return '<div class="mock-q' + (isVisible ? '' : ' cbt-hidden') + '" id="mock-q-' + i + '" dir="' + dirAttr + '"><div class="cbt-loading-box">Loading question…</div></div>';
    }

    var chLbl = (isArOnly ? (q.chapter_ar || q.chapter) : q.chapter) || '';
    var secLbl = q.section || '';
    var qLabelBadge = q.qLabel || ('#' + (q.origIdx + 1));

    var hasArStem = Boolean(itemData.text_ar && itemData.text_ar !== itemData.text);
    var stemHtml = '';
    if (lang === 'ar' && hasArStem) {
      stemHtml = '<div dir="rtl" class="cs-q-ar" style="font-size:1.08rem;line-height:1.7">' + _bookHtml(itemData.text_ar) + '</div>';
    } else if (lang === 'both' && hasArStem) {
      stemHtml = '<div dir="rtl" class="cs-q-ar" style="font-size:1.06rem;line-height:1.7;margin-bottom:8px;padding-bottom:8px;border-bottom:1px dashed var(--border)">' + _bookHtml(itemData.text_ar) + '</div>'
        + '<div dir="ltr" class="cs-q-en cbt-book-en-sub" style="font-size:.98rem;line-height:1.6">' + _bookHtml(itemData.text) + '</div>';
    } else {
      stemHtml = '<div dir="ltr" class="cs-q-en" style="font-size:1.04rem;line-height:1.65">' + _bookHtml(itemData.text) + '</div>';
    }

    // Rule Reference Box
    var ruleHtml = '';
    if (itemData.rule_title || itemData.rule_body) {
      var hasArRule = Boolean(itemData.rule_body_ar && itemData.rule_body_ar !== itemData.rule_body);
      var rTitle = (lang === 'ar' && itemData.rule_title_ar)
        ? itemData.rule_title_ar
        : ((lang === 'both' && itemData.rule_title_ar && itemData.rule_title_ar !== itemData.rule_title)
          ? (itemData.rule_title_ar + (itemData.rule_title ? ' · ' + itemData.rule_title : ''))
          : (itemData.rule_title || itemData.rule_title_ar || ''));
      var rBody = (lang === 'ar' && hasArRule)
        ? _bookHtml(itemData.rule_body_ar)
        : ((lang === 'both' && hasArRule)
          ? ('<div dir="rtl" style="margin-bottom:6px">' + _bookHtml(itemData.rule_body_ar) + '</div><div dir="ltr" class="cbt-book-en-sub">' + _bookHtml(itemData.rule_body || '') + '</div>')
          : _bookHtml(itemData.rule_body));
      ruleHtml = '<details class="cs-book-rule-box">'
        + '<summary>' + _bookEsc(isArOnly ? 'القاعدة والقانون: ' : 'Rule & Law Reference: ') + _bookEsc(rTitle) + '</summary>'
        + '<div style="margin-top:8px;font-size:.88rem;line-height:1.6">' + rBody + '</div>'
        + '</details>';
    }

    // Diagram Block (PNG inside clean themed card + tap-to-zoom + Arabic legend)
    var figHtml = '';
    if (itemData.fig && itemData.fig.src) {
      var isAndCleanBook = Boolean(window.STANDALONE_ANDROID && !_isSubmitted && _viewMode === 'cbt');
      var figSz = _cbtScaleCrop(itemData.fig, 'diagram');
      var figZoomBtn = (!isAndCleanBook && itemData.fig.w >= 300)
        ? '<button type="button" class="cbt-mobile-zoom-btn" onclick="window.cbtToggleMobileCropZoom(this)">' + (isArOnly ? 'تكبير الشكل' : 'Tap diagram to zoom') + '</button>'
        : '';
      var legendHtml = (itemData.fig.legend_ar && (lang === 'ar' || lang === 'both'))
        ? '<div dir="rtl" class="cbt-book-fig-legend">' + _bookEsc(itemData.fig.legend_ar) + '</div>'
        : '';
      figHtml = '<div class="mq-fig">'
        + figZoomBtn
        + '<img class="cs-cbt-crop-img" src="' + _bookEsc(itemData.fig.src) + '" width="' + figSz.w + '" height="' + figSz.h + '" style="width:' + figSz.w + 'px;max-width:100%;height:auto;display:block;margin:0 auto;border-radius:6px" onclick="if(window.cbtToggleMobileCropZoom)window.cbtToggleMobileCropZoom(this)" alt="Diagram ' + (i + 1) + '">'
        + legendHtml
        + '</div>';
    }

    // Side-by-side Quantitative Comparison boxes
    var qcHtml = '';
    if (itemData.isQC && (itemData.qc_col_a || itemData.qc_col_b)) {
      var colA = lang === 'ar' ? (itemData.qc_col_a_ar || itemData.qc_col_a)
        : (lang === 'both' ? (_bookHtml(itemData.qc_col_a_ar || itemData.qc_col_a) + '<div class="cbt-comp-sub" style="margin-top:4px">' + _bookHtml(itemData.qc_col_a) + '</div>') : _bookHtml(itemData.qc_col_a));
      var colB = lang === 'ar' ? (itemData.qc_col_b_ar || itemData.qc_col_b)
        : (lang === 'both' ? (_bookHtml(itemData.qc_col_b_ar || itemData.qc_col_b) + '<div class="cbt-comp-sub" style="margin-top:4px">' + _bookHtml(itemData.qc_col_b) + '</div>') : _bookHtml(itemData.qc_col_b));
      qcHtml = '<div class="mock-qc-grid">'
        + '<div class="mock-qc-box">'
        + '  <div class="cbt-qc-col-lbl is-a">' + (isArOnly ? 'القيمة الأولى (أ)' : (lang === 'both' ? 'القيمة الأولى · Column A' : 'Column A')) + '</div>'
        + '  <div class="cbt-qc-col-val">' + _bookHtml(colA) + '</div>'
        + '</div>'
        + '<div class="mock-qc-box">'
        + '  <div class="cbt-qc-col-lbl is-b">' + (isArOnly ? 'القيمة الثانية (ب)' : (lang === 'both' ? 'القيمة الثانية · Column B' : 'Column B')) + '</div>'
        + '  <div class="cbt-qc-col-val">' + _bookHtml(colB) + '</div>'
        + '</div>'
        + '</div>';
    }

    // 4-Choice MCQ List
    var choicesList = (itemData.choices || []);
    var choicesArList = (itemData.choices_ar || choicesList);
    var wideBookCls = _shouldUseWide2x2Choices(lang === 'ar' ? choicesArList : choicesList) ? ' cbt-choices-wide-2x2 cbt-choices-grid-2x2' : '';
    var choicesHtml = '<div class="mock-choices-list' + wideBookCls + '" style="margin-top:12px">';
    var bookUseArLetters = Boolean(lang === 'ar' || isArOnly || (document.documentElement && document.documentElement.dir === 'rtl'));
    var bookLetters = bookUseArLetters ? ['أ', 'ب', 'ج', 'د', 'هـ'] : (letters || ['A', 'B', 'C', 'D', 'E']);
    choicesList.forEach(function (chEn, ci) {
      var chAr = choicesArList[ci] || chEn;
      var chDisp = (lang === 'ar') ? _bookHtml(chAr)
        : (lang === 'both' && chAr !== chEn ? (_bookHtml(chAr) + ' <span style="opacity:.75;margin:0 4px">·</span> ' + _bookHtml(chEn)) : _bookHtml(chEn));
      var letLabel = bookLetters[ci] || String.fromCharCode(65 + ci);
      var isSel = (currentAns === ci);
      var rowCls = isSel ? ' is-selected' : '';
      if (isChecked) {
        if (ci === itemData.answer) rowCls += ' cbt-choice-correct';
        else if (isSel && ci !== itemData.answer) rowCls += ' cbt-choice-wrong';
      }
      choicesHtml += '<div class="mock-choice-wrap">'
        + '<label class="mock-choice-row' + rowCls + '" data-choice-idx="' + (ci % 5) + '">'
        + '<input type="radio" name="mq' + i + '" value="' + ci + '" aria-label="Choice ' + letLabel + '" ' + (isSel ? 'checked' : '') + ' onchange="window.cbtRecordAnswer(' + i + ', ' + ci + ')">'
        + '<span class="mock-choice-let">' + letLabel + '</span>'
        + '<span class="mock-choice-text">' + chDisp + '</span>'
        + '<span class="mock-choice-check" aria-hidden="true">✓</span>'
        + '</label>'
        + ((window.STANDALONE_ANDROID && !_isSubmitted && _viewMode === 'cbt') ? '' : '<button type="button" class="cbt-strike-btn" title="Cross out option" aria-label="Cross out option ' + letLabel + '" aria-pressed="false" onclick="window.cbtToggleStrike(' + i + ',' + ci + ',this)"><span style="text-decoration:line-through">' + letLabel + '</span></button>')
        + '</div>';
    });
    choicesHtml += '</div>';

    var isAndBookClean = Boolean(window.STANDALONE_ANDROID && !_isSubmitted && _viewMode === 'cbt');
    var actionsHtml = '';
    if (!isTesting && !_isSubmitted && (!isAndBookClean || (_unansweredCheckWarnIdx === i && !isChecked))) {
      actionsHtml += '<div class="cbt-practice-actions" style="margin-top:12px">'
        + (isAndBookClean ? '' : '<button type="button" class="cbt-check-ans-btn" onclick="window.cbtCheckCurrentAnswer()">' + (isArOnly ? '✓ تحقّق من الإجابة' : '✓ Check Answer') + '</button>');
      if (_unansweredCheckWarnIdx === i && !isChecked) {
        actionsHtml += '<span class="cbt-warn-inline">' + (isArOnly ? 'اختر إجابة أولاً أو' : 'Select an option first, or') + '</span>'
          + '<button type="button" class="cbt-reveal-ans-btn" onclick="window.cbtCheckCurrentAnswer(true)">' + (isArOnly ? 'إظهار الحل' : 'Show Solution') + '</button>';
      }
      actionsHtml += '</div>';
    }

    var feedbackHtml = '';
    if (isChecked) {
      var wasAnswered = _isQuestionAnswered(i);
      var okNow = wasAnswered && (parseInt(currentAns, 10) === itemData.answer);
      var ansText = (isArOnly ? choicesArList : choicesList)[itemData.answer] || '';
      var hasArSol = Boolean(itemData.sol_ar && itemData.sol_ar !== itemData.sol);
      var solContent = (lang === 'ar' && hasArSol)
        ? '<div dir="rtl">' + _bookHtml(itemData.sol_ar) + '</div>'
        : ((lang === 'both' && hasArSol)
          ? ('<div dir="rtl" style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px dashed rgba(248,250,252,.22)">' + _bookHtml(itemData.sol_ar) + '</div><div dir="ltr" class="cbt-book-en-sub">' + _bookHtml(itemData.sol) + '</div>')
          : ('<div dir="ltr">' + _bookHtml(itemData.sol) + '</div>'));
      var fbCls = !wasAnswered ? 'is-info' : (okNow ? 'is-ok' : 'is-bad');
      var fbHead = !wasAnswered
        ? (isArOnly ? 'الإجابة المعتمدة: ' : 'Official Answer: ') + letters[itemData.answer] + ' — ' + _bookHtml(ansText)
        : ((okNow ? (isArOnly ? 'إجابة صحيحة' : 'Correct Answer') : (isArOnly ? 'إجابة غير صحيحة' : 'Incorrect')) + ' · ' + letters[itemData.answer] + ' — ' + _bookHtml(ansText));
      var dualBookSol = typeof window.CSFormatDualSolution === 'function' ? window.CSFormatDualSolution(solContent, { trackId: bt || _trackId, ar: isArOnly }) : solContent;
      feedbackHtml = '<div class="mock-res-feedback ' + fbCls + '">'
        + '<div class="mock-res-head">' + fbHead + '</div>'
        + '<div class="mock-res-expl-card">'
        + dualBookSol
        + '</div></div>';
    }

    return '<div class="mock-q' + (isVisible ? '' : ' cbt-hidden') + '" id="mock-q-' + i + '" dir="' + dirAttr + '">'
      + (isAndBookClean ? '' : ('<div class="mq-num" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:6px">'
        + '  <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px">'
        + '    <span class="cbt-book-qnum">' + (isArOnly ? ('السؤال ' + (i + 1) + ' من ' + _pool.length) : ('Question ' + (i + 1) + ' of ' + _pool.length)) + '</span>'
        + (chLbl ? ('<span class="cbt-book-pill">' + _bookEsc(chLbl) + '</span>') : '')
        + (secLbl ? ('<span class="cbt-book-pill is-sec">' + _bookEsc(secLbl) + '</span>') : '')
        + (itemData.isQC ? '<span class="cbt-diff-badge is-med">QC · مقارنة</span>' : '')
        + '    <span class="cbt-book-code">' + _bookEsc(qLabelBadge) + '</span>'
        + '  </div>'
        + '</div>'))
      + '<div class="mq-text" style="margin-bottom:12px">' + stemHtml + '</div>'
      + ruleHtml
      + figHtml
      + qcHtml
      + choicesHtml
      + actionsHtml
      + feedbackHtml
      + '</div>';
  }

  function _renderBookBankActiveQuestion() {
    var body = document.getElementById('mock-exam-body');
    if (!body || !_bookBankState || !_pool.length) return;
    var q = _pool[_curIdx];
    var shSize = _bookBankState.indexData.shardSize || 50;
    var shId = Math.floor(q.origIdx / shSize);
    var cached = _getCachedBookBankItem(q);

    if (cached) {
      body.innerHTML = _buildBookBankControlBarHtml() + _buildBookBankQCardHtml(q, _curIdx, cached, true);
      _typesetMath(body);
      if (_curIdx + 1 < _pool.length) {
        _loadBookBankShard(_bookBankState.bookTrack, _bookBankState.packId, Math.floor(_pool[_curIdx + 1].origIdx / shSize)).catch(function () { });
      }
      return;
    }

    body.innerHTML = _buildBookBankControlBarHtml()
      + '<div class="cbt-loading-box"><div class="ai-spinner" style="margin:0 auto 12px"></div><p>Loading Question ' + (_curIdx + 1) + '…</p></div>';

    var renderIdx = _curIdx;
    _loadBookBankShard(_bookBankState.bookTrack, _bookBankState.packId, shId).then(function () {
      if (_curIdx !== renderIdx || _isSubmitted || !_bookBankState) return;
      var itemData = _getCachedBookBankItem(q);
      body.innerHTML = _buildBookBankControlBarHtml() + _buildBookBankQCardHtml(q, renderIdx, itemData, true);
      _typesetMath(body);
      if (renderIdx + 1 < _pool.length) {
        _loadBookBankShard(_bookBankState.bookTrack, _bookBankState.packId, Math.floor(_pool[renderIdx + 1].origIdx / shSize)).catch(function () { });
      }
    }).catch(function (err) {
      body.innerHTML = _buildBookBankControlBarHtml()
        + '<div class="cbt-loading-box"><div class="cbt-err-title">Failed to load book shard: ' + _bookEsc(err && err.message || err) + '</div></div>';
    });
  }

  function _applyBookBankPool(mode, chapterFilter, sectionFilter) {
    if (!_bookBankState) return;
    _syncBookFullStateFromActive();
    var idxData = _bookBankState.indexData;
    _bookBankState.mode = (mode === 'timed') ? 'timed' : 'full';
    _bookBankState.chapterFilter = chapterFilter || 'all';
    _bookBankState.sectionFilter = sectionFilter || 'all';
    if (_tmr) { clearInterval(_tmr); _tmr = null; }

    var bt = _bookBankState.bookTrack;
    var trackMeta = BOOK_TRACK_META[bt] || BOOK_TRACK_META.qudrat;
    var allWrapped = (idxData.items || []).map(function (it) {
      return Object.assign({}, it, {
        origIdx: it.idx,
        type: 'mcq',
        fixedChoices: Boolean(it.isQC),
        calc: Boolean(trackMeta.calc)
      });
    });

    if (_bookBankState.mode === 'timed') {
      var targetTimedQs = trackMeta.timedQs || 25;
      var targetTimedMin = trackMeta.timedMin || 25;
      var cand = allWrapped.filter(function (it) {
        if (_bookBankState.chapterFilter !== 'all' && it.chapter !== _bookBankState.chapterFilter) return false;
        if (_bookBankState.sectionFilter !== 'all' && it.section !== _bookBankState.sectionFilter) return false;
        return true;
      });
      if (!cand.length) cand = allWrapped;
      var picked = [];
      if (_bookBankState.packId === 'exams') {
        // Contiguous full-length Model Test (38 or 40 sequential questions)
        picked = cand.slice(0, targetTimedQs);
      } else {
        var step = Math.max(1, Math.floor(cand.length / targetTimedQs));
        for (var k = 0; k < cand.length && picked.length < targetTimedQs; k += step) {
          picked.push(cand[k]);
        }
      }
      _paper = Object.assign({}, _paper, { bookBankMode: 'timed', minutes: targetTimedMin, qCount: picked.length });
      _pool = picked;
      _answers = {};
      _flags = {};
      _checkedItems = {};
      _curIdx = 0;
      _viewMode = 'cbt';
      _isSubmitted = false;
      _secs = targetTimedMin * 60;
      _totalSecs = _secs;
      _hydrateBookBankItems(_pool.map(function (_q, idx) { return idx; })).then(function () {
        _renderBookBankActiveQuestion();
        _updateHeaderTools();
        _updateFooterNav();
        _renderTimer();
        _tmr = setInterval(function () {
          _secs--;
          _renderTimer();
          if (_secs <= 0) {
            clearInterval(_tmr);
            _tmr = null;
            submitMockExam();
          }
        }, 1000);
      });
      return;
    }

    _paper = Object.assign({}, _paper, { bookBankMode: 'full', minutes: 0 });
    _pool = allWrapped.filter(function (it) {
      if (_bookBankState.chapterFilter !== 'all' && it.chapter !== _bookBankState.chapterFilter) return false;
      if (_bookBankState.sectionFilter !== 'all' && it.section !== _bookBankState.sectionFilter) return false;
      return true;
    });
    if (!_pool.length) _pool = allWrapped;
    _paper.qCount = _pool.length;
    _answers = {};
    _flags = {};
    var restoredIdx = 0;
    var targetOrig = _bookBankState.lastOrigIdx || 0;
    _pool.forEach(function (q, i) {
      if (_bookBankState.fullAnswers && _bookBankState.fullAnswers[q.origIdx] !== undefined) {
        _answers[i] = _bookBankState.fullAnswers[q.origIdx];
      }
      if (_bookBankState.fullFlags && _bookBankState.fullFlags[q.origIdx]) {
        _flags[i] = true;
      }
      if (q.origIdx === targetOrig) restoredIdx = i;
    });
    _curIdx = restoredIdx;
    _viewMode = 'cbt';
    _isSubmitted = false;
    _secs = 0;
    _totalSecs = 0;
    var timerEl = document.getElementById('mock-exam-timer');
    if (timerEl) {
      timerEl.textContent = 'Practice · Untimed';
      timerEl.style.color = '';
      timerEl.classList.remove('is-low-time');
      timerEl.classList.add('is-practice-timer');
    }
    _renderBookBankActiveQuestion();
    _updateHeaderTools();
    _updateFooterNav();
  }

  window.cbtSwitchBookPack = function (bookTrack, packId) {
    _openBookPackCBT(bookTrack, packId, { hostTrack: _trackId });
  };
  window.cbtSetBookBankMode = function (mode) {
    if (!_bookBankState) return;
    _unansweredCheckWarnIdx = -1;
    _applyBookBankPool(mode === 'timed' ? 'timed' : 'full', _bookBankState.chapterFilter || 'all', _bookBankState.sectionFilter || 'all');
  };
  window.cbtSetBookBankChapter = function (ch) {
    if (!_bookBankState) return;
    _bookBankState.lastOrigIdx = 0;
    _applyBookBankPool('full', ch || 'all', _bookBankState.sectionFilter || 'all');
    _saveBookBankProgress();
  };
  window.cbtSetBookBankSection = function (sec) {
    if (!_bookBankState) return;
    _bookBankState.lastOrigIdx = 0;
    _applyBookBankPool('full', _bookBankState.chapterFilter || 'all', sec || 'all');
    _saveBookBankProgress();
  };
  window.cbtJumpBookBankInput = function () {
    var inp = document.getElementById('cs-book-jump-inp');
    if (!inp) return;
    var n = parseInt(inp.value, 10);
    if (!isNaN(n) && n >= 1 && n <= _pool.length) _goToQuestion(n - 1);
  };
  window.cbtResetBookBankProgress = function () {
    if (!_bookBankState) return;
    if (!confirm('Reset your saved answers and flags for this book pack?')) return;
    _bookBankState.fullAnswers = {};
    _bookBankState.fullChecked = {};
    _bookBankState.fullFlags = {};
    _bookBankState.lastOrigIdx = 0;
    try { localStorage.removeItem('clipsat_book_cbt_v1_' + _bookBankState.bookTrack + '_' + _bookBankState.packId); } catch (_e) { }
    _applyBookBankPool('full', _bookBankState.chapterFilter || 'all', _bookBankState.sectionFilter || 'all');
  };

  function _openBookPackCBT(bookTrack, packId, opts) {
    opts = opts || {};
    bookTrack = BOOK_TRACK_META[bookTrack] ? bookTrack : 'qudrat';
    var trackMeta = BOOK_TRACK_META[bookTrack];
    packId = String(packId || (trackMeta.packs[0] && trackMeta.packs[0][0]) || 'q1').toLowerCase().trim();
    _trackId = opts.hostTrack || bookTrack;
    _pidx = 0;
    _curIdx = 0;
    _answers = {};
    _flags = {};
    _viewMode = 'cbt';
    _isSubmitted = false;
    _cbtPracticeMode = false;
    _checkedItems = {};
    _unansweredCheckWarnIdx = -1;
    _lastDownloadArgs = null;
    _satAdaptiveState = null;
    _lastCustomCBTConfig = null;
    _lastDownloadArgs = null;
    _satBankState = null;
    if (_tmr) { clearInterval(_tmr); _tmr = null; }

    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    var overlay = document.getElementById('mock-exam-overlay');
    if (!overlay) return;
    _poolMeta = [];
    var body = document.getElementById('mock-exam-body');
    if (body) {
      body.innerHTML = '<div class="cbt-loading-box">'
        + '<div class="ai-spinner" style="margin:0 auto 16px"></div>'
        + '<p style="font-size:1.05rem;font-weight:600;margin-bottom:6px">Preparing ' + _bookEsc(trackMeta.label) + ' Complete Book CBT (' + _bookEsc(packId.toUpperCase()) + ')…</p>'
        + '<p class="cbt-loading-sub">Loading rules, diagrams, and worked solutions</p>'
        + '</div>';
    }
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', trackMeta.label + ' Complete Book CBT Simulator');
    overlay.classList.add('show');
    _enterCBTModalLock();

    return _loadBookBankIndex(bookTrack, packId).then(function (idxData) {
      var saved = _loadBookBankProgress(bookTrack, packId) || {};
      _bookBankState = {
        bookTrack: bookTrack,
        packId: packId,
        indexData: idxData,
        mode: opts.mode === 'timed' ? 'timed' : 'full',
        chapterFilter: saved.chapterFilter || 'all',
        sectionFilter: saved.sectionFilter || 'all',
        fullAnswers: saved.answers || {},
        fullChecked: saved.checked || {},
        fullFlags: saved.flags || {},
        lastOrigIdx: saved.lastOrigIdx || 0
      };
      var langNow = trackMeta.bilingual ? _activeExamLang(_trackId) : 'en';
      var hasCalc = Boolean(trackMeta.calc);
      _paper = {
        name: (langNow === 'ar' && idxData.title_ar) ? idxData.title_ar : idxData.title,
        minutes: 0,
        qCount: idxData.total,
        calc: hasCalc,
        isBookBank: true,
        bookTrack: bookTrack,
        bookPackId: packId,
        bookBankMode: _bookBankState.mode
      };
      var titleEl = document.getElementById('mock-exam-title');
      if (titleEl) {
        var badgeHtml = hasCalc
          ? '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>'
          : '<span style="background:#b91c1c;padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:700;white-space:nowrap;flex-shrink:0">🚫 No Calc</span>';
        titleEl.innerHTML = '<span>' + _bookEsc(_paper.name) + '</span> ' + badgeHtml;
      }
      if (typeof window.setFloatingCalcLocked === 'function') {
        window.setFloatingCalcLocked(!hasCalc, _paper.name);
      }
      var hdr = document.getElementById('mock-exam-header');
      if (hdr) {
        var toolsDiv = hdr.querySelector('.mock-tools-wrap');
        if (!toolsDiv) {
          toolsDiv = document.createElement('div');
          toolsDiv.className = 'mock-tools-wrap';
          toolsDiv.style.cssText = 'display:flex;align-items:center;gap:5px;margin-left:auto;margin-right:8px';
          var timerEl = document.getElementById('mock-exam-timer');
          if (timerEl) hdr.insertBefore(toolsDiv, timerEl);
        }
        var _cbtAr3 = document.documentElement && document.documentElement.lang === 'ar';
        var calcBtnHtml = hasCalc
          ? '<button type="button" class="hdr-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="' + (_cbtAr3 ? 'فتح الآلة الحاسبة' : 'Open Graphing Calculator (Alt+C)') + '">' + (window.csIcon ? window.csIcon('calc', 14) : '') + ' ' + (_cbtAr3 ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
          : '';
        var langToggleHtml = '';
        if (trackMeta.bilingual) {
          var curLang = _activeExamLang(_trackId);
          langToggleHtml = '<div class="cs-lang-toggle-group" style="margin-right:4px">'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'ar' ? ' active' : '') + '" data-lang="ar" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'ar\',this)" title="Arabic Only">🇸🇦 عربي</button>'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'en' ? ' active' : '') + '" data-lang="en" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'en\',this)" title="English Only">🇬🇧 English</button>'
            + ((typeof trackId !== 'undefined' ? trackId : _trackId) === 'qudratv' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'pgatv' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'satrw' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'acter' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'estlw' || (typeof trackId !== 'undefined' ? trackId : _trackId) === 'step' ? '' : '<button type="button" class="cs-lt-btn' + (curLang === 'both' ? ' active' : '') + '" data-lang="both" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'both\',this)" title="Bilingual">🌐 ثنائي</button>')
            + '</div>';
        }
        toolsDiv.innerHTML = _buildCBTToolsHtml(langToggleHtml, calcBtnHtml);
      }
      _applyBookBankPool(_bookBankState.mode, _bookBankState.chapterFilter, _bookBankState.sectionFilter);
    }).catch(function () {
      var bpIdx = _findPaperIndex(_trackId, function (p) { return p && p.bookPackId === packId && (!p.bookTrack || p.bookTrack === bookTrack); }, 0);
      return window.openMockExam(_trackId, bpIdx, Object.assign({ practice: true, _skipPackRedirect: true }, opts));
    });
  }

  window.openBookPackCBT = function (bookTrack, packId, opts) {
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    if (window.STANDALONE_ANDROID) {
      var targetTrack = (opts && opts.hostTrack) || bookTrack || 'qudrat';
      var pid = String(packId || '').toLowerCase().trim();
      var bpIdx = _findPaperIndex(targetTrack, function (p) {
        return p && p.bookPackId === pid && (!p.bookTrack || !bookTrack || p.bookTrack === bookTrack);
      }, 0);
      return window.openMockExam(targetTrack, bpIdx, Object.assign({ practice: true }, opts));
    }
    return _openBookPackCBT(bookTrack, packId, opts);
  };

  window.openQudratBankCBT = function (packId, opts) {
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    if (window.STANDALONE_ANDROID) {
      var targetTrackQ = (opts && opts.hostTrack) || 'qudrat';
      var qPid = String(packId || 'q1').toLowerCase().trim();
      var qIdx = _findPaperIndex(targetTrackQ, function (p) {
        return p && p.bookPackId === qPid && (!p.bookTrack || p.bookTrack === 'qudrat');
      }, 0);
      return window.openMockExam(targetTrackQ, qIdx, Object.assign({ practice: true }, opts));
    }
    return _openBookPackCBT('qudrat', packId || 'q1', opts);
  };

  window.openTahsiliBankCBT = function (packId, opts) {
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    if (window.STANDALONE_ANDROID) {
      var targetTrackT = (opts && opts.hostTrack) || 'tahsili';
      var tPid = String(packId || 'p1').toLowerCase().trim();
      var tIdx = _findPaperIndex(targetTrackT, function (p) {
        return p && p.bookPackId === tPid && (!p.bookTrack || p.bookTrack === 'tahsili');
      }, 0);
      return window.openMockExam(targetTrackT, tIdx, Object.assign({ practice: true }, opts));
    }
    return _openBookPackCBT('tahsili', packId || 'p1', opts);
  };

  window.openDownloadExamCBT = function (trackId, examFilename, examTitle, lang, opts) {
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    if (window.STANDALONE_ANDROID) {
      var dlMatch = String(examFilename || '').match(/(\d+)/);
      var dlIdx = dlMatch ? Math.max(0, parseInt(dlMatch[1], 10) - 1) : 0;
      return window.openMockExam(trackId || 'sat', dlIdx, opts);
    }
    opts = opts || {};
    trackId = String(trackId || 'sat').toLowerCase().trim();
    _trackId = trackId;
    _pidx = 0;
    _curIdx = 0;
    _answers = {};
    _flags = {};
    _viewMode = 'cbt';
    _isSubmitted = false;
    _cbtPracticeMode = Boolean(opts.practice);
    _checkedItems = {};
    _poolMeta = [];
    _unansweredCheckWarnIdx = -1;
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.resetStore === 'function') {
      window.CSStructuredFRQ.resetStore();
    }
    _bindStructuredFRQHook();
    _lastDownloadArgs = [trackId, examFilename, examTitle, lang];

    var cdnPrefix = String(window.CLIPSAT_CDN_BASE || '').replace(/\/+$/, '');
    var isProdNoCdn = !window.STANDALONE_ANDROID && !cdnPrefix && typeof location !== 'undefined' && /(?:^|\.)(?:clipsat\.org|github\.io)$/i.test(location.hostname || '');
    var rawGhExamUrl = window.STANDALONE_ANDROID ? ('/downloads/' + trackId + '/' + examFilename) : ('https://raw.githubusercontent.com/mohammedamy/ClipSAT/main/public/downloads/' + trackId + '/' + examFilename);
    var examUrl = (isProdNoCdn ? rawGhExamUrl : (cdnPrefix + '/downloads/' + trackId + '/' + examFilename));
    var overlay = document.getElementById('mock-exam-overlay');
    if (!overlay) {
      if (typeof window._openDownloadInBrowser === 'function') {
        window._openDownloadInBrowser(null, examUrl, examTitle || examFilename);
      } else {
        window.open(examUrl + '?cbt=1', '_blank');
      }
      return;
    }

    var body = document.getElementById('mock-exam-body');
    if (body) {
      body.innerHTML = '<div class="cbt-loading-box">'
        + '<div class="ai-spinner" style="margin:0 auto 16px"></div>'
        + '<p style="font-size:1.05rem;font-weight:600;margin-bottom:6px">Loading Official Practice Exam into CBT Simulator…</p>'
        + '<p class="cbt-loading-sub">' + (examTitle || examFilename) + '</p>'
        + '</div>';
    }
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Computer-Based Mock Exam Simulator');
    overlay.classList.add('show');
    _enterCBTModalLock();

    fetch(examUrl)
      .then(function (r) {
        if (!r.ok && examUrl !== rawGhExamUrl) return fetch(rawGhExamUrl);
        return r;
      })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (htmlText) {
        var doc = new DOMParser().parseFromString(htmlText, 'text/html');
        var payloadEl = doc.getElementById('clipsat-cbt-payload');
        if (!payloadEl) throw new Error('CBT payload missing in exam document.');
        var payload = JSON.parse(payloadEl.textContent);

        var loadedPool = (payload.questions || []).map(function (qm) {
          var qNode = doc.getElementById('fep-q-' + qm.qNum);
          var figNode = qNode ? qNode.querySelector('.fep-figure') : null;
          var bodyNode = qNode ? qNode.querySelector('.fep-qbody') : null;
          var solNode = doc.querySelector('#fep-sol-' + qm.qNum + ' .fep-sol-body');

          var choicesHtml = [];
          if (qm.type === 'mcq' && qNode) {
            var chNodes = qNode.querySelectorAll('.fep-choice .fep-ctext');
            chNodes.forEach(function (cn) { choicesHtml.push(cn.innerHTML); });
          } else if (qm.type === 'frq' && Array.isArray(qm.cbtChoicesHtml) && qm.cbtChoicesHtml.length) {
            choicesHtml = qm.cbtChoicesHtml.slice();
          }

          return {
            preRendered: true,
            qNum: qm.qNum,
            sectionTitle: qm.sectionTitle || '',
            partLabel: qm.partLabel || '',
            calc: Boolean(qm.calc),
            type: qm.type || 'mcq',
            difficulty: qm.difficulty || 'medium',
            marks: Number(qm.marks) || 1,
            domain: qm.domain || 'Mathematics',
            text: bodyNode ? bodyNode.innerHTML : '',
            figure: figNode ? figNode.innerHTML : '',
            choices: choicesHtml,
            answer: typeof qm.answer === 'number' ? qm.answer : 0,
            ans: qm.finalAnswerText || String(qm.answer || 0),
            sprAnswer: qm.finalAnswerText || '',
            sol: solNode ? solNode.innerHTML : ''
          };
        });

        if (!loadedPool.length) {
          throw new Error('No questions found in exam payload.');
        }

        _pool = loadedPool;
        var hasAnyCalc = _pool.some(function (q) { return q.calc !== false; });
        var hasNoCalc = _pool.some(function (q) { return q.calc === false; });
        var firstCalc = _pool[0] ? (_pool[0].calc !== false) : hasAnyCalc;

        _paper = {
          name: examTitle || (payload.paperTitle + ' — Exam #' + payload.examNumber),
          minutes: Number(payload.durationMinutes) || 60,
          qCount: _pool.length,
          calc: (hasAnyCalc && hasNoCalc) ? 'mixed' : hasAnyCalc,
          lang: payload.lang || lang || 'en',
          letters: payload.letters || ['A', 'B', 'C', 'D'],
          isDownloadExam: true,
          examFilename: examFilename,
          akFilename: payload.akFilename || ''
        };

        var titleEl = document.getElementById('mock-exam-title');
        if (titleEl) {
          var calcBadge = firstCalc
            ? '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>'
            : '<span style="background:#b91c1c;padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:700;white-space:nowrap;flex-shrink:0">🚫 No Calc</span>';
          titleEl.innerHTML = '<span>' + _paper.name + '</span> ' + calcBadge;
        }

        if (typeof window.setFloatingCalcLocked === 'function') {
          window.setFloatingCalcLocked(!firstCalc, _paper.name);
        }

        var hdr = document.getElementById('mock-exam-header');
        if (hdr) {
          var toolsDiv = hdr.querySelector('.mock-tools-wrap');
          if (!toolsDiv) {
            toolsDiv = document.createElement('div');
            toolsDiv.className = 'mock-tools-wrap';
            toolsDiv.style.cssText = 'display:flex;align-items:center;gap:5px;margin-left:auto;margin-right:8px';
            var timerEl = document.getElementById('mock-exam-timer');
            if (timerEl) hdr.insertBefore(toolsDiv, timerEl);
          }

          var _cbtAr4 = document.documentElement && document.documentElement.lang === 'ar';
          var calcBtnHtml = hasAnyCalc
            ? '<button type="button" class="hdr-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="' + (_cbtAr4 ? 'فتح الآلة الحاسبة' : 'Open Graphing Calculator (Alt+C)') + '">' + (window.csIcon ? window.csIcon('calc', 14) : '') + ' ' + (_cbtAr4 ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
            : '';

          var printLinkHtml = window.STANDALONE_ANDROID ? '' : ('<a class="hdr-btn" href="' + examUrl + '" target="_blank" rel="noopener nofollow" onclick="return window._openDownloadInBrowser?window._openDownloadInBrowser(event,this.href,document.title):true" style="text-decoration:none" title="Open Printable Exam Paper">🖨️ Paper</a>');

          toolsDiv.innerHTML = _buildCBTToolsHtml(printLinkHtml, calcBtnHtml);
        }

        _secs = (_paper.minutes || 60) * 60;
        _totalSecs = _secs;

        _renderQuestionsDOM();
        _goToQuestion(0);

        if (_tmr) clearInterval(_tmr);
        if (_cbtPracticeMode) {
          var ptEl2 = document.getElementById('mock-exam-timer');
          if (ptEl2) {
            ptEl2.textContent = 'Practice · Untimed';
            ptEl2.style.color = '';
            ptEl2.classList.remove('is-low-time');
            ptEl2.classList.add('is-practice-timer');
          }
        } else {
          _renderTimer();
          _tmr = setInterval(function () {
            _secs--;
            _renderTimer();
            if (_secs <= 0) {
              clearInterval(_tmr);
              _tmr = null;
              submitMockExam();
            }
          }, 1000);
        }
      })
      .catch(function () {
        var dlMatch = String(examFilename || '').match(/(\d+)/);
        var rawNum = dlMatch ? Math.max(0, parseInt(dlMatch[1], 10) - 1) : 0;
        var tKey = trackId || 'sat';
        var regList = (PAPERS[tKey] || []).map(function (p, i) { return (p && !p.bookPackId && !p.satBankTier) ? i : -1; }).filter(function (i) { return i >= 0; });
        var dlIdx = regList.length ? regList[rawNum % regList.length] : 0;
        return window.openMockExam(tKey, dlIdx, Object.assign({ _skipPackRedirect: true }, opts));
      });
  };

  window.openCustomCBT = function (cfg) {
    if (!cfg || !Array.isArray(cfg.questions) || !cfg.questions.length) return;
    if (typeof window.__csTryWebCBTFullscreen === 'function') window.__csTryWebCBTFullscreen();
    if (typeof window.__csEnsureMockExamShell === 'function') window.__csEnsureMockExamShell();
    var overlay = document.getElementById('mock-exam-overlay');
    if (!overlay) return;

    var trackId = String(cfg.trackId || window.CLIPSAT_TRACK || 'sat').toLowerCase().trim() || 'sat';
    var arUI = _cbtIsAr();
    var examLang = cfg.lang || (arUI ? 'ar' : _activeExamLang(trackId));
    var isArLang = (examLang === 'ar');
    var mins = parseInt(cfg.minutes, 10) || 0;
    var isPractice = (cfg.practice != null) ? Boolean(cfg.practice) : (mins <= 0);

    function _normalizeCustomQ(raw, idx) {
      if (!raw || typeof raw !== 'object') return null;
      var choices = Array.isArray(raw.choices) ? raw.choices.slice() : (Array.isArray(raw.options) ? raw.options.slice() : []);
      var choicesAr = Array.isArray(raw.choices_ar) ? raw.choices_ar.slice() : undefined;
      var ansIdx = (typeof raw.correctIndex === 'number') ? raw.correctIndex
        : (typeof raw.answer === 'number' ? raw.answer : null);
      if (ansIdx === null && typeof raw.answer === 'string' && choices.length) {
        var ltrPos = ['A', 'B', 'C', 'D', 'E'].indexOf(raw.answer.trim().charAt(0).toUpperCase());
        if (ltrPos >= 0 && ltrPos < choices.length) ansIdx = ltrPos;
      }
      var hasMcq = choices.length > 0 && typeof ansIdx === 'number' && ansIdx >= 0 && ansIdx < choices.length && raw.type !== 'frq' && raw.type !== 'spr';
      var qType = hasMcq ? 'mcq' : ((raw.type === 'spr' || raw.isSPR) ? 'spr' : ((Array.isArray(raw.parts) && raw.parts.length) ? (raw.type || 'structured') : (raw.type || (choices.length ? 'mcq' : 'frq'))));
      var sprVal = raw.sprAnswer != null ? String(raw.sprAnswer)
        : (raw.finalAnswer != null ? String(raw.finalAnswer)
          : (!hasMcq && raw.ans != null && String(raw.ans).trim() ? String(raw.ans)
            : (!hasMcq && raw.answer != null && typeof raw.answer !== 'number' ? String(raw.answer) : '')));
      return {
        id: raw.id || ('custom-' + (idx + 1)),
        text: raw.text || raw.q || raw.stem || raw.prompt || raw.question || '',
        text_ar: raw.text_ar || '',
        choices: choices,
        choices_ar: choicesAr,
        answer: hasMcq ? ansIdx : (ansIdx != null ? ansIdx : raw.answer),
        ans: sprVal,
        sprAnswer: sprVal || undefined,
        sprAnswers: Array.isArray(raw.sprAnswers) ? raw.sprAnswers : undefined,
        type: qType,
        isSPR: Boolean(raw.isSPR || qType === 'spr'),
        marks: Number(raw.marks || raw.points) || 1,
        domain: raw.domain || raw.topic || raw.sectionTitle || (isArLang ? 'اختبار مولّد' : 'Generated Quiz'),
        difficulty: raw.difficulty || raw.diff || 'medium',
        calc: typeof raw.calc === 'boolean' ? raw.calc : undefined,
        sectionTitle: raw.sectionTitle || '',
        partLabel: raw.partLabel || '',
        parts: Array.isArray(raw.parts) ? raw.parts : undefined,
        sol: raw.sol || raw.solution || raw.explanation || raw.exp || raw.expl || '',
        sol_ar: raw.sol_ar || '',
        figure: raw.figure || raw.fig || raw.table || null,
        figure_ar: raw.figure_ar || null,
        figureHtml: raw.figureHtml || null,
        preRendered: Boolean(raw.preRendered),
        qc_col_a: raw.qc_col_a,
        qc_col_b: raw.qc_col_b,
        qc_col_a_ar: raw.qc_col_a_ar,
        qc_col_b_ar: raw.qc_col_b_ar
      };
    }

    var normPool = cfg.questions.map(_normalizeCustomQ).filter(Boolean);
    if (!normPool.length) return;

    _lastCustomCBTConfig = cfg;
    _lastDownloadArgs = null;
    _trackId = trackId;
    _pidx = 0;
    _curIdx = 0;
    _answers = {};
    _flags = {};
    _viewMode = 'cbt';
    _isSubmitted = false;
    _cbtPracticeMode = isPractice;
    _checkedItems = {};
    _poolMeta = [];
    _satBankState = null;
    _bookBankState = null;
    _satAdaptiveState = null;
    _unansweredCheckWarnIdx = -1;
    if (window.CSStructuredFRQ && typeof window.CSStructuredFRQ.resetStore === 'function') {
      window.CSStructuredFRQ.resetStore();
    }
    _bindStructuredFRQHook();

    _paper = {
      name: cfg.title || (isArLang ? 'اختبار محوسب مولّد' : 'Generated Quiz (CBT)'),
      minutes: mins > 0 ? mins : Math.max(5, Math.round(normPool.length * 1.5)),
      q: normPool.length,
      lang: examLang,
      letters: Array.isArray(cfg.letters) ? cfg.letters : (isArLang ? ['أ', 'ب', 'ج', 'د', 'هـ'] : ['A', 'B', 'C', 'D', 'E']),
      calc: typeof cfg.calc === 'boolean' ? cfg.calc : undefined,
      isCustomCBT: true
    };
    _pool = normPool;

    overlay.classList.add('show');
    _enterCBTModalLock();

    var needsFigEngine = _pool.some(function (q) { return q.figure && typeof q.figure === 'object' && !q.figureHtml; });
    var figReady = (needsFigEngine && typeof window._ensureFigures === 'function')
      ? window._ensureFigures().catch(function () { })
      : Promise.resolve();

    figReady.then(function () {
      var titleEl = document.getElementById('mock-exam-title');
      if (titleEl) {
        titleEl.innerHTML = '<span>' + _paper.name + '</span>';
      }
      var hdr = document.getElementById('mock-exam-header');
      if (hdr) {
        var toolsDiv = hdr.querySelector('.mock-tools-wrap');
        if (!toolsDiv) {
          toolsDiv = document.createElement('div');
          toolsDiv.className = 'mock-tools-wrap';
          toolsDiv.style.cssText = 'display:flex;align-items:center;gap:5px;margin-left:auto;margin-right:8px';
          var timerEl0 = document.getElementById('mock-exam-timer');
          if (timerEl0) hdr.insertBefore(toolsDiv, timerEl0);
        }
        var _cbtAr5 = document.documentElement && document.documentElement.lang === 'ar';
        var calcBtnHtml = (_paper.calc !== false)
          ? '<button type="button" class="hdr-btn" onclick="window.toggleFloatingCalc&&window.toggleFloatingCalc()" title="' + (_cbtAr5 ? 'الآلة الحاسبة' : 'Calculator (Alt+C)') + '">' + (window.csIcon ? window.csIcon('calc', 14) : '') + ' ' + (_cbtAr5 ? 'الآلة الحاسبة' : 'Calculator') + '</button>'
          : '';
        var langToggleHtml = '';
        if (MENA_BILINGUAL_TRACKS[trackId]) {
          var curLang = _activeExamLang(trackId);
          langToggleHtml = '<div class="cs-lang-toggle-group" style="margin-right:4px">'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'ar' ? ' active' : '') + '" data-lang="ar" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'ar\',this)" title="Arabic Only">🇸🇦 عربي</button>'
            + '<button type="button" class="cs-lt-btn' + (curLang === 'en' ? ' active' : '') + '" data-lang="en" onclick="window.ClipSATSetExamLang&&window.ClipSATSetExamLang(\'en\',this)" title="English Only">🇬🇧 English</button>'
            + '</div>';
        }
        toolsDiv.innerHTML = _buildCBTToolsHtml(langToggleHtml, calcBtnHtml);
      }

      _secs = (!isPractice && mins > 0) ? (mins * 60) : 0;
      _totalSecs = _secs;

      _renderQuestionsDOM();
      _goToQuestion(0);

      if (_tmr) clearInterval(_tmr);
      var ptEl = document.getElementById('mock-exam-timer');
      if (_cbtPracticeMode || _secs <= 0) {
        if (ptEl) {
          ptEl.textContent = window.STANDALONE_ANDROID ? (isArLang ? '📖 تدريب' : '📖 Practice') : (isArLang ? 'تدريب · بلا مؤقت' : 'Practice · Untimed');
          ptEl.style.color = '';
          ptEl.classList.remove('is-low-time');
          ptEl.classList.add('is-practice-timer');
        }
      } else {
        _renderTimer();
        _tmr = setInterval(function () {
          _secs--;
          _renderTimer();
          if (_secs <= 0) {
            clearInterval(_tmr);
            _tmr = null;
            submitMockExam();
          }
        }, 1000);
      }
    });
  };

  window.retakeCurrentCBTExam = function () {
    if (_paper && _paper.isCustomCBT && _lastCustomCBTConfig) {
      window.openCustomCBT(_lastCustomCBTConfig);
      return;
    }
    if (_paper && _paper.isSatBank && _satBankState) {
      if (_satBankState.mode === 'module') {
        _applySatBankPool('module', _satBankState.domainFilter || 'all');
      } else if (_satBankState.bankTrack === 'satrw') {
        window.openSatrwBankCBT(_satBankState.tier);
      } else {
        window.openSatBankCBT(_satBankState.tier);
      }
    } else if (_paper && _paper.isBookBank && _bookBankState) {
      if (_bookBankState.mode === 'timed') {
        _applyBookBankPool('timed', _bookBankState.chapterFilter || 'all', _bookBankState.sectionFilter || 'all');
      } else {
        _openBookPackCBT(_bookBankState.bookTrack, _bookBankState.packId, { hostTrack: _trackId });
      }
    } else if (_lastDownloadArgs && _lastDownloadArgs.length >= 2) {
      window.openDownloadExamCBT(_lastDownloadArgs[0], _lastDownloadArgs[1], _lastDownloadArgs[2], _lastDownloadArgs[3]);
    } else {
      window.openMockExam(_trackId, _pidx);
    }
  };

  window.cbtToggleFullscreen = function () {
    _toggleFullscreen();
  };

  function _renderTimer() {
    var el = document.getElementById('mock-exam-timer');
    if (!el) return;
    var m = Math.floor(Math.max(0, _secs) / 60);
    var s = Math.max(0, _secs) % 60;
    var isTvTmr = Boolean(typeof document !== 'undefined' && document.documentElement && document.documentElement.classList.contains('device-tv'));
    var timeStr = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    el.textContent = isTvTmr ? ((_cbtIsAr() ? 'المؤقت: ' : 'Timer: ') + timeStr) : timeStr;
    el.style.color = '';
    el.classList.remove('is-practice-timer');
    el.classList.toggle('is-low-time', _secs > 0 && _secs < 300);
  }

  // Keyboard & Remote quick A–E / 1–5 choice selection inside active CBT
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !window.__csCbtArenaKeysBound) {
    window.__csCbtArenaKeysBound = true;
    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var ov = document.getElementById('mock-exam-overlay');
      if (!ov || !ov.classList.contains('show') || _isSubmitted || _viewMode !== 'cbt') return;
      if (ov.classList.contains('cbt-review-mode') || ov.classList.contains('cbt-results-mode')) return;
      var pal = document.getElementById('cbt-palette-modal');
      if (pal && pal.classList.contains('show')) return;
      var act = document.activeElement;
      if (act && /^(INPUT|TEXTAREA|SELECT)$/.test(act.tagName) && act.type !== 'radio') return;

      var rawK = String(e.key || '');
      var k = rawK.toUpperCase();
      var mapIdx = { A: 0, B: 1, C: 2, D: 3, E: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, 'أ': 0, 'ا': 0, 'ب': 1, 'ج': 2, 'د': 3, 'ه': 4 }[rawK] !== undefined
        ? { A: 0, B: 1, C: 2, D: 3, E: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, 'أ': 0, 'ا': 0, 'ب': 1, 'ج': 2, 'د': 3, 'ه': 4 }[rawK]
        : { A: 0, B: 1, C: 2, D: 3, E: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }[k];
      if (typeof mapIdx === 'number') {
        var qCard = document.getElementById('mock-q-' + _curIdx);
        var rows = qCard ? qCard.querySelectorAll('.mock-choice-row') : null;
        if (rows && rows[mapIdx]) {
          var rad = rows[mapIdx].querySelector('input[type="radio"]');
          if (rad && !rad.disabled) {
            e.preventDefault();
            rad.checked = true;
            window.cbtRecordAnswer(_curIdx, mapIdx);
            if (window.CSTvNav && typeof window.CSTvNav.focusElement === 'function' && document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv')) {
              window.CSTvNav.focusElement(rows[mapIdx]);
            }
          }
        }
      }
    });
  }

  function _getScaledScoreEstimate(trackId, correct, total) {
    var p = total > 0 ? (correct / total) : 0;
    var baseTrack = _resolveBankTrack(trackId);
    if (baseTrack === 'sat' || baseTrack === 'satrw' || baseTrack === 'est' || baseTrack === 'estlw' || baseTrack === 'est2' || baseTrack === 'est2l2' || baseTrack === 'est2phys' || baseTrack === 'est2chem' || baseTrack === 'est2bio') {
      var satScore = 200 + Math.round(p * 600);
      if (p >= 0.95) satScore = 800;
      else if (p >= 0.88) satScore = 740 + Math.round((p - 0.88) * 800);
      else if (p >= 0.75) satScore = 650 + Math.round((p - 0.75) * 690);
      else if (p >= 0.50) satScore = 500 + Math.round((p - 0.50) * 600);
      var lbl200 = {
        satrw: 'Projected SAT R&W Score',
        estlw: 'Projected EST Literacy Score',
        est: 'Projected EST I Math Score',
        est2: 'Projected EST II Math L1 Score',
        est2l2: 'Projected EST II Math L2 Score',
        est2phys: 'Projected EST II Physics Score',
        est2chem: 'Projected EST II Chemistry Score',
        est2bio: 'Projected EST II Biology Score'
      }[baseTrack] || 'Projected SAT Math Score';
      return { label: lbl200, value: satScore + ' / 800', badge: satScore >= 700 ? '95th+ Percentile' : 'Competitive' };
    }
    if (baseTrack === 'step') {
      var stRaw = Math.max(0, Math.min(100, Math.round(p * 100)));
      var stTier = stRaw >= 83 ? 'CEFR C1 (Advanced)' : (stRaw >= 68 ? 'CEFR B2 (Upper-Intermediate)' : (stRaw >= 52 ? 'CEFR B1 (Intermediate)' : 'CEFR A2 (Elementary)'));
      return { label: 'ETEC / Qiyas STEP Composite Score', value: stRaw + ' / 100', badge: stTier };
    }
    if (baseTrack === 'qudrat' || baseTrack === 'qudratv' || baseTrack === 'tahsili' || baseTrack === 'tahphys' || baseTrack === 'tahchem' || baseTrack === 'tahbio' || baseTrack === 'pgat' || baseTrack === 'pgatv') {
      var qScore = Math.round(50 + p * 50);
      return { label: 'Estimated Qiyas Scale Score', value: qScore + ' / 100', badge: qScore >= 90 ? 'ممتاز (Top 5%)' : 'جيد جداً' };
    }
    if (baseTrack === 'act' || baseTrack === 'acter' || baseTrack === 'act2' || baseTrack === 'act2l2' || baseTrack === 'act2phys' || baseTrack === 'act2chem' || baseTrack === 'act2bio') {
      var actScore = Math.max(1, Math.min(36, Math.round(p * 36)));
      var lblAct = {
        acter: 'Projected ACT English/Reading Score',
        act2: 'Projected ACT 2 Math L1 Score',
        act2l2: 'Projected ACT 2 Math L2 Score',
        act2phys: 'Projected ACT 2 Physics Score',
        act2chem: 'Projected ACT 2 Chemistry Score',
        act2bio: 'Projected ACT 2 Biology Score'
      }[baseTrack] || 'Projected ACT Math Score';
      return { label: lblAct, value: actScore + ' / 36', badge: actScore >= 30 ? 'Elite' : 'Standard' };
    }
    if (baseTrack === 'gmat' || baseTrack === 'gmatdi' || baseTrack === 'gmatvr') {
      var gmatTotal = Math.max(205, Math.min(805, Math.round((205 + p * 600) / 10) * 10 + 5));
      gmatTotal = Math.max(205, Math.min(805, gmatTotal));
      var gmatSec = Math.max(60, Math.min(90, Math.round(60 + p * 30)));
      var secCode = baseTrack === 'gmatdi' ? 'DI' : (baseTrack === 'gmatvr' ? 'V' : 'Q');
      var gmatLbl = baseTrack === 'gmatdi' ? 'Projected GMAT™ DI Scale' : (baseTrack === 'gmatvr' ? 'Projected GMAT™ Verbal Scale' : 'Projected GMAT™ Quant Scale');
      return { label: gmatLbl, value: secCode + ' ' + gmatSec + ' / 90 (Total ' + gmatTotal + ')', badge: gmatSec >= 84 ? 'Elite' : (gmatSec >= 78 ? 'Competitive' : 'Developing') };
    }
    if (baseTrack === 'aslevel' || baseTrack === 'a2level') {
      var alG = p >= 0.88 ? 'Grade A* (90–100 PUM)' : p >= 0.78 ? 'Grade A (80–89 PUM)' : p >= 0.68 ? 'Grade B (70–79 PUM)' : p >= 0.58 ? 'Grade C (60–69 PUM)' : p >= 0.48 ? 'Grade D (50–59 PUM)' : p >= 0.38 ? 'Grade E (40–49 PUM)' : 'Ungraded (U)';
      return { label: 'Projected A-Level / IAL Grade', value: alG, badge: p >= 0.78 ? 'Distinction' : p >= 0.48 ? 'Passing' : 'Needs Review' };
    }
    if (baseTrack === 'igcse' || baseTrack === 'edexcel' || baseTrack === 'addmath') {
      var g = p >= 0.85 ? 'Grade 9 (A*)' : p >= 0.72 ? 'Grade 8 (A)' : p >= 0.60 ? 'Grade 7 (A)' : p >= 0.50 ? 'Grade 6 (B)' : 'Grade 5 (C)';
      return { label: (baseTrack === 'addmath' ? 'Projected Cambridge Grade (0606 / 4PM1)' : baseTrack === 'edexcel' ? 'Projected Edexcel 4MA1 Grade' : 'Projected Cambridge Grade'), value: g, badge: p >= 0.72 ? 'Distinction' : 'Passing' };
    }
    if (baseTrack === 'gaten') {
      var gScore = Math.round(55 + p * 44);
      return { label: 'Projected Qiyas GAT/SAAT Score', value: gScore + ' / 100', badge: gScore >= 85 ? 'Top 5% STEM' : 'Standard' };
    }
    if (baseTrack === 'olympiad') {
      var oScore = Math.round(p * 150);
      return { label: 'Projected NSMO / KAUST / Olympiad Score', value: oScore + ' / 150', badge: oScore >= 105 ? 'NSMO / KMC Finalist & AIME Qualifier' : 'Contest Ready' };
    }
    if (baseTrack === 'mathai') {
      var aiPct = Math.round(p * 100);
      return { label: 'AI Math Mastery Score', value: aiPct + '%', badge: aiPct >= 80 ? 'Mastery (Level 4)' : aiPct >= 65 ? 'Proficient' : 'Developing' };
    }
    if (baseTrack === 'ibsl' || baseTrack === 'ibhl') {
      var ibG = p >= 0.80 ? 'Grade 7' : p >= 0.68 ? 'Grade 6' : p >= 0.55 ? 'Grade 5' : p >= 0.40 ? 'Grade 4' : 'Grade 3';
      return { label: 'Projected IB Boundary', value: ibG, badge: p >= 0.68 ? 'Top Band' : 'Standard' };
    }
    if (baseTrack === 'igcsebio' || baseTrack === 'asbio' || baseTrack === 'a2bio') {
      var caieG = p >= 0.85 ? (baseTrack === 'asbio' ? 'Grade a' : 'Grade A*') : p >= 0.72 ? (baseTrack === 'asbio' ? 'Grade a' : 'Grade A') : p >= 0.60 ? 'Grade B' : p >= 0.48 ? 'Grade C' : p >= 0.36 ? 'Grade D' : 'Grade E';
      return { label: 'Projected Cambridge CAIE Grade', value: caieG, badge: p >= 0.72 ? 'Distinction Band' : 'Pass Band' };
    }
    if (baseTrack === 'aqao') {
      var g91 = p >= 0.88 ? 'Grade 9' : p >= 0.78 ? 'Grade 8' : p >= 0.68 ? 'Grade 7' : p >= 0.58 ? 'Grade 6' : p >= 0.48 ? 'Grade 5' : p >= 0.38 ? 'Grade 4' : 'Grade 3';
      return { label: 'Projected AQA GCSE / OxfordAQA Grade', value: g91, badge: p >= 0.68 ? 'Top Band (7–9)' : p >= 0.38 ? 'Standard Pass (4–6)' : 'Below Pass' };
    }
    if (baseTrack === 'aqaas') {
      var asG = p >= 0.78 ? 'Grade A' : p >= 0.66 ? 'Grade B' : p >= 0.54 ? 'Grade C' : p >= 0.42 ? 'Grade D' : 'Grade E';
      return { label: 'Projected AQA AS / OxfordAQA Grade', value: asG, badge: p >= 0.66 ? 'High Pass' : 'Pass Band' };
    }
    if (baseTrack === 'aqaa2') {
      var a2G = p >= 0.86 ? 'Grade A*' : p >= 0.76 ? 'Grade A' : p >= 0.64 ? 'Grade B' : p >= 0.52 ? 'Grade C' : p >= 0.40 ? 'Grade D' : 'Grade E';
      return { label: 'Projected AQA A-level / OxfordAQA Grade', value: a2G, badge: p >= 0.76 ? 'Distinction (A/A*)' : 'Pass Band' };
    }
    if (baseTrack === 'apab' || baseTrack === 'apbc' || baseTrack === 'appc' || baseTrack === 'apstats' || baseTrack === 'apchem' || baseTrack === 'apbio' || baseTrack === 'apphys1' || baseTrack === 'apphys2' || baseTrack === 'apphyscm' || baseTrack === 'apphyscem' || baseTrack === 'apush') {
      var apScore = p >= 0.75 ? 5 : p >= 0.60 ? 4 : p >= 0.45 ? 3 : p >= 0.30 ? 2 : 1;
      return { label: 'Projected College Board AP Score', value: apScore + ' / 5', badge: apScore >= 4 ? 'Well Qualified' : apScore === 3 ? 'Qualified' : 'Needs Review' };
    }
    return { label: 'Accuracy Rating', value: Math.round(p * 100) + '%', badge: 'Completed' };
  }

  function submitMockExam() {
    if (_tmr) { clearInterval(_tmr); _tmr = null; }

    var body = document.getElementById('mock-exam-body');
    if (!body) return;

    // WP-42: Live 2-Stage Adaptive Digital SAT Transition (Module 1 -> Module 2)
    if (_paper && _paper.adaptiveTwoStage && _satAdaptiveState && _satAdaptiveState.stage === 1) {
      var m1Outcomes = _pool.map(function (q, qi) {
        return _gradeSingleItemQuick(q, _answers[qi]);
      });
      var route = _routeSatModule2(_pool, m1Outcomes, _satFullPool);
      _satAdaptiveState.stage = 2;
      _satAdaptiveState.m1Pool = _pool.slice();
      _satAdaptiveState.m1Answers = Object.assign({}, _answers);
      _satAdaptiveState.m1Outcomes = m1Outcomes;
      _satAdaptiveState.routedTrack = route.routedTrack;
      _satAdaptiveState.m1Theta = route.m1Theta;
      _satAdaptiveState.m1Sem = route.m1Sem;

      _pool = route.module2Items.map(function (q) {
        var isFixed = q.fixedChoices || _isQuantComp(q);
        return (!isFixed && window._shuffleQ) ? window._shuffleQ(q) : q;
      });
      _answers = {};
      _flags = {};
      _checkedItems = {};
      _curIdx = 0;
      _isSubmitted = false;
      _secs = (_paper.minutes || 35) * 60;
      _totalSecs = _secs;

      var titleM2 = document.getElementById('mock-exam-title');
      if (titleM2) {
        titleM2.innerHTML = '<span>Digital SAT® Math — Module 2 of 2 (Adaptive)</span> '
          + '<span style="background:rgba(255,255,255,.18);padding:2px 7px;border-radius:5px;font-size:.7rem;font-weight:600;white-space:nowrap;flex-shrink:0">🖩 Calc</span>';
      }

      _renderQuestionsDOM();
      _goToQuestion(0);
      _renderTimer();
      _tmr = setInterval(function () {
        _secs--;
        _renderTimer();
        if (_secs <= 0) {
          clearInterval(_tmr);
          _tmr = null;
          submitMockExam();
        }
      }, 1000);
      return;
    }

    // If finishing Stage 2 of 2-stage adaptive SAT, merge Module 1 + Module 2 (44 items) for combined IRT scoring & review
    if (_paper && _paper.adaptiveTwoStage && _satAdaptiveState && _satAdaptiveState.stage === 2 && Array.isArray(_satAdaptiveState.m1Pool)) {
      var m1Len = _satAdaptiveState.m1Pool.length;
      var mergedAnswers = {};
      Object.keys(_satAdaptiveState.m1Answers || {}).forEach(function (k) {
        mergedAnswers[parseInt(k, 10)] = _satAdaptiveState.m1Answers[k];
      });
      Object.keys(_answers || {}).forEach(function (k) {
        mergedAnswers[m1Len + parseInt(k, 10)] = _answers[k];
      });
      _pool = _satAdaptiveState.m1Pool.concat(_pool);
      _answers = mergedAnswers;
      _renderQuestionsDOM(true);
    }

    if (_paper && _paper.isSatBank && _satBankState) {
      var targetIdxs = [];
      if (_satBankState.mode === 'module') {
        for (var si = 0; si < _pool.length; si++) targetIdxs.push(si);
      } else {
        for (var fi = 0; fi < _pool.length; fi++) {
          if (_isQuestionAnswered(fi)) targetIdxs.push(fi);
        }
        if (!targetIdxs.length) {
          for (var d0 = 0; d0 < Math.min(10, _pool.length); d0++) targetIdxs.push(d0);
        }
      }
      var allCached = targetIdxs.every(function (idx) { return Boolean(_getCachedSatBankAsset(_pool[idx])); });
      if (!allCached) {
        _hydrateSatBankItems(targetIdxs).then(function () { submitMockExam(); });
        return;
      }
      var sbHtml = '';
      var sbPoolMeta = [];
      var sbSubPool = [];
      var sbSubAnswers = {};
      var sbSubFlags = {};
      targetIdxs.forEach(function (origPos, newPos) {
        var qObj = _pool[origPos];
        var asset = _getCachedSatBankAsset(qObj);
        sbSubPool.push(qObj);
        if (_answers[origPos] !== undefined) sbSubAnswers[newPos] = _answers[origPos];
        if (_flags[origPos]) sbSubFlags[newPos] = true;
        sbHtml += _buildSatBankQCardHtml(qObj, newPos, asset, true);
        sbPoolMeta.push({
          answer: qObj.answer,
          ans: qObj.sprAnswer || '',
          sprAnswer: qObj.sprAnswer || '',
          sprAnswers: qObj.sprAnswers || (qObj.sprAnswer ? [qObj.sprAnswer] : []),
          type: qObj.type || 'mcq',
          marks: 1,
          domain: qObj.domain || 'Math',
          sol: asset && asset.sol
            ? (function () { var sc = _cbtScaleCrop(asset.sol, 'sol'); return '<img class="cs-cbt-crop-img" src="' + asset.sol.src + '" width="' + sc.w + '" height="' + sc.h + '" style="width:' + sc.w + 'px;max-width:100%;height:auto" alt="Official Rationale">'; })()
            : (asset && asset.ratHtml ? ('<div class="cs-satrw-rat-prose">' + _bookHtml(asset.ratHtml) + '</div>') : '')
        });
      });
      _pool = sbSubPool;
      _answers = sbSubAnswers;
      _flags = sbSubFlags;
      _poolMeta = sbPoolMeta;
      body.innerHTML = sbHtml;
      if (!window.STANDALONE_ANDROID && sbPoolMeta.length <= 65) {
        body.setAttribute('data-pool', JSON.stringify(sbPoolMeta));
      } else {
        body.removeAttribute('data-pool');
      }
    }

    if (_paper && _paper.isBookBank && _bookBankState) {
      var bTargetIdxs = [];
      if (_bookBankState.mode === 'timed') {
        for (var bti = 0; bti < _pool.length; bti++) bTargetIdxs.push(bti);
      } else {
        for (var bfi = 0; bfi < _pool.length; bfi++) {
          if (_isQuestionAnswered(bfi)) bTargetIdxs.push(bfi);
        }
        if (!bTargetIdxs.length) {
          for (var bd0 = 0; bd0 < Math.min(10, _pool.length); bd0++) bTargetIdxs.push(bd0);
        }
      }
      var allBookCached = bTargetIdxs.every(function (idx) { return Boolean(_getCachedBookBankItem(_pool[idx])); });
      if (!allBookCached) {
        _hydrateBookBankItems(bTargetIdxs).then(function () { submitMockExam(); });
        return;
      }
      var bbHtml = '';
      var bbPoolMeta = [];
      var bbSubPool = [];
      var bbSubAnswers = {};
      var bbSubFlags = {};
      var bbMeta = BOOK_TRACK_META[_bookBankState.bookTrack] || BOOK_TRACK_META.qudrat;
      var bbLang = bbMeta.bilingual ? _activeExamLang(_trackId) : 'en';
      bTargetIdxs.forEach(function (origPos, newPos) {
        var qObj = _pool[origPos];
        var bItem = _getCachedBookBankItem(qObj) || {};
        bbSubPool.push(qObj);
        if (_answers[origPos] !== undefined) bbSubAnswers[newPos] = _answers[origPos];
        if (_flags[origPos]) bbSubFlags[newPos] = true;
        bbHtml += _buildBookBankQCardHtml(qObj, newPos, bItem, true);
        var hasArS = Boolean(bItem.sol_ar && bItem.sol_ar !== bItem.sol);
        var bSol = (bbLang === 'ar' && hasArS)
          ? _bookHtml(bItem.sol_ar)
          : ((bbLang === 'both' && hasArS)
            ? (_bookHtml(bItem.sol_ar) + '<hr style="border:none;border-top:1px dashed #cbd5e1;margin:6px 0">' + _bookHtml(bItem.sol || ''))
            : _bookHtml(bItem.sol || ''));
        bbPoolMeta.push({
          answer: typeof bItem.answer === 'number' ? bItem.answer : qObj.answer,
          type: 'mcq',
          marks: 1,
          domain: qObj.chapter || 'Mathematics',
          sol: bSol,
          sol_ar: _bookHtml(bItem.sol_ar || ''),
          choices: bbLang === 'ar' ? (bItem.choices_ar || bItem.choices || []) : (bItem.choices || []),
          choices_ar: bItem.choices_ar || bItem.choices || []
        });
      });
      _pool = bbSubPool;
      _answers = bbSubAnswers;
      _flags = bbSubFlags;
      _poolMeta = bbPoolMeta;
      body.innerHTML = bbHtml;
      if (!window.STANDALONE_ANDROID && bbPoolMeta.length <= 65) {
        body.setAttribute('data-pool', JSON.stringify(bbPoolMeta));
      } else {
        body.removeAttribute('data-pool');
      }
    } else if (!(_paper && _paper.isSatBank)) {
      if (_pool.length > 65) {
        var stdTargetIdxs = [];
        for (var sti = 0; sti < _pool.length; sti++) {
          if (_isQuestionAnswered(sti) || _flags[sti]) stdTargetIdxs.push(sti);
        }
        if (!stdTargetIdxs.length) {
          for (var sd0 = 0; sd0 < Math.min(10, _pool.length); sd0++) stdTargetIdxs.push(sd0);
        }
        var stdSubPool = [];
        var stdSubAnswers = {};
        var stdSubFlags = {};
        stdTargetIdxs.forEach(function (origPos, newPos) {
          stdSubPool.push(_pool[origPos]);
          if (_answers[origPos] !== undefined) stdSubAnswers[newPos] = _answers[origPos];
          if (_flags[origPos]) stdSubFlags[newPos] = true;
        });
        _pool = stdSubPool;
        _answers = stdSubAnswers;
        _flags = stdSubFlags;
        _renderQuestionsDOM(true);
      } else if (body.querySelectorAll('.mock-q').length !== _pool.length) {
        _renderQuestionsDOM(true);
      }
    }

    _isSubmitted = true;

    if (typeof window.setFloatingCalcLocked === 'function') {
      window.setFloatingCalcLocked(false);
    }
    if (typeof window.closeFloatingCalc === 'function') {
      window.closeFloatingCalc();
    }

    // Ensure all question cards are visible in review mode
    var allQEls = body.querySelectorAll('.mock-q');
    allQEls.forEach(function (el) { el.classList.remove('cbt-hidden'); });

    var pool = (_poolMeta && _poolMeta.length === _pool.length)
      ? _poolMeta
      : JSON.parse(body.getAttribute('data-pool') || '[]');
    var correct = 0, totalGraded = 0;
    var domainStats = {};
    var activeLang = (_paper && _paper.lang) ? _paper.lang : _activeExamLang(_trackId);
    var _fmtBi = window.CSFormatBilingual || function (s) { return s; };

    _pool.forEach(function (q, i) {
      var meta = pool[i] || {};
      var d = q.domain || meta.domain || 'Math';
      if (!domainStats[d]) domainStats[d] = { total: 0, correct: 0 };
      domainStats[d].total++;

      var qEl = document.getElementById('mock-q-' + i);
      if (!qEl) return;
      qEl.querySelectorAll('.mock-res-feedback, .cbt-practice-actions, .cbt-check-feedback-slot').forEach(function (el) { el.remove(); });

      var isStructured = !q.preRendered && (q.type === 'structured' || q.type === 'proof') && Array.isArray(q.parts) && q.parts.length > 0 && Boolean(window.CSStructuredFRQ);
      var isSPR = !isStructured && (meta.type === 'spr' || meta.isSPR);
      var sprInput = qEl.querySelector('.mock-spr-input');
      var radios = qEl.querySelectorAll('input[type=radio]');
      var userAns = _answers[i];
      var isRight = false;
      var targetAns = String(meta.sprAnswer != null ? meta.sprAnswer : (meta.ans != null ? meta.ans : (Array.isArray(meta.choices) && meta.answer != null ? meta.choices[meta.answer] : meta.answer))).trim().toLowerCase();

      if (isStructured) {
        totalGraded++;
        var g = window.CSStructuredFRQ.gradeStructuredResponse(q, userAns, window.ClipSATAnswerCheck);
        window.CSStructuredFRQ.toggleRubric(i, true);
        correct += g.ratio;
        domainStats[d].correct += g.ratio;
        isRight = (g.ratio >= 0.999);
        qEl.setAttribute('data-correct', isRight ? '1' : '0');

        var resBoxS = document.createElement('div');
        resBoxS.className = 'mock-res-feedback ' + (g.ratio >= 0.7 ? 'is-ok' : (g.ratio > 0 ? 'is-warn' : 'is-bad'));
        resBoxS.innerHTML = '<div class="mock-res-head">'
          + (isRight ? '✓ Full Marks Awarded' : (g.awardedMarks > 0 ? '◐ Partial Credit Awarded' : '✗ Review Markscheme & Rubric'))
          + ' — <span>' + g.awardedMarks + ' / ' + g.totalMarks + ' marks</span></div>'
          + window.CSStructuredFRQ.renderPrintableMarkScheme(q, _fmtBi, activeLang)
          + (meta.sol ? '<div class="mock-res-expl">' + (typeof window.CSFormatDualSolution === 'function' ? window.CSFormatDualSolution(meta.sol, { trackId: _trackId, ar: false }) : meta.sol) + '</div>' : '');
        qEl.appendChild(resBoxS);

      } else if (isSPR) {
        totalGraded++;
        var val = userAns != null ? String(userAns).trim().toLowerCase() : '';
        var acceptedList = (Array.isArray(meta.sprAnswers) && meta.sprAnswers.length)
          ? meta.sprAnswers
          : [targetAns];
        isRight = _matchSprValue(val, acceptedList);

        if (isRight) {
          correct++;
          domainStats[d].correct++;
          if (sprInput) {
            sprInput.style.borderColor = '';
            sprInput.style.background = '';
            sprInput.classList.add('cbt-spr-ok');
          }
        } else if (sprInput) {
          sprInput.style.borderColor = '';
          sprInput.style.background = '';
          sprInput.classList.add('cbt-spr-bad');
        }

        qEl.setAttribute('data-correct', isRight ? '1' : '0');

        var resBox = document.createElement('div');
        resBox.className = 'mock-res-feedback ' + (isRight ? 'is-ok' : 'is-bad');
        resBox.innerHTML = '<div class="mock-res-head">' + (isRight ? '✓ Correct Answer' : '✗ Incorrect') + '</div>'
          + '<div>Your Answer: <code>' + (val || '(Blank)') + '</code> · Correct: <code>' + targetAns + '</code></div>'
          + (meta.sol ? '<div class="mock-res-expl"><strong>Mathematical Explanation:</strong><br>' + meta.sol + '</div>' : '');
        qEl.appendChild(resBox);

      } else if (radios.length) {
        totalGraded++;
        var chosen = (userAns !== undefined && userAns !== null) ? parseInt(userAns, 10) : -1;
        isRight = (chosen === meta.answer);
        if (isRight) {
          correct++;
          domainStats[d].correct++;
        }

        qEl.setAttribute('data-correct', isRight ? '1' : '0');

        radios.forEach(function (r, ci) {
          var row = r.closest('.mock-choice-row');
          if (!row) return;
          row.classList.remove('cbt-choice-correct', 'cbt-choice-wrong');
          if (ci === meta.answer) {
            row.style.background = '';
            row.style.borderColor = '';
            row.classList.add('cbt-choice-correct');
          } else if (ci === chosen && !isRight) {
            row.style.background = '';
            row.style.borderColor = '';
            row.classList.add('cbt-choice-wrong');
          }
        });

        var resBox = document.createElement('div');
        resBox.className = 'mock-res-feedback ' + (isRight ? 'is-ok' : 'is-bad');
        resBox.innerHTML = '<div class="mock-res-head">' + (isRight ? '✓ Correct Answer' : '✗ Incorrect') + '</div>'
          + (meta.sol ? '<div class="mock-res-expl"><strong>Mathematical Explanation:</strong><br>' + meta.sol + '</div>' : '');
        qEl.appendChild(resBox);
      }
    });

    var pct = totalGraded ? Math.round((correct / totalGraded) * 100) : 0;
    var scaled = _getScaledScoreEstimate(_trackId, correct, totalGraded);
    if (_resolveBankTrack(_trackId) === 'sat' && _pool.length > 0) {
      var itemOutcomes = _pool.map(function (_q, qi) {
        var el = document.getElementById('mock-q-' + qi);
        return el ? (el.getAttribute('data-correct') === '1') : false;
      });
      var eapAll = _compute3PLEAP(_pool, itemOutcomes);
      var rTrack = (_satAdaptiveState && _satAdaptiveState.routedTrack) || ((_paper && _paper.adaptiveTrack) || 'hard');
      var satIrt = _thetaToSatScaled(eapAll.theta, eapAll.sem, rTrack, Math.round(correct), totalGraded);
      scaled = {
        label: 'Projected SAT Math Score',
        value: satIrt.score + ' / 800 (±' + satIrt.ci + ', θ=' + satIrt.theta.toFixed(2) + ', ' + (rTrack === 'standard' ? 'Standard M2' : 'Hard M2') + ')',
        badge: satIrt.score >= 700 ? '95th+ Percentile' : 'Competitive'
      };
    }
    var correctDisp = Math.abs(correct - Math.round(correct)) < 1e-6 ? String(Math.round(correct)) : (Math.round(correct * 10) / 10).toFixed(1);
    var mistakesCount = Math.max(0, Math.ceil(totalGraded - correct - 1e-6));

    var title = document.getElementById('mock-exam-title');
    if (title) {
      title.innerHTML = 'Examination Completed — <strong>Score: ' + correctDisp + '/' + totalGraded + ' (' + pct + '%)</strong>';
    }

    // Persist CBT attempt to local history, AccuracyLog, MistakeLog (ML), Gamify XP & Analytics
    try {
      var hist = JSON.parse(localStorage.getItem('clipsat_cbt_history') || '[]');
      if (!Array.isArray(hist)) hist = [];
      hist.unshift({
        track: _trackId,
        paper: (_paper && _paper.name) ? _paper.name : (_trackId.toUpperCase() + ' CBT'),
        score: Number(correctDisp) || 0,
        total: totalGraded,
        pct: pct,
        scaled: scaled ? scaled.value : '',
        ts: Date.now()
      });
      localStorage.setItem('clipsat_cbt_history', JSON.stringify(hist.slice(0, 30)));
    } catch (_) { }
    try {
      if (window.AccuracyLog && typeof window.AccuracyLog.record === 'function') {
        Object.keys(domainStats).forEach(function (dn) {
          var st = domainStats[dn];
          var cInt = Math.round(st.correct || 0);
          var wInt = Math.max(0, Math.round((st.total || 0) - (st.correct || 0)));
          for (var ci = 0; ci < cInt; ci++) window.AccuracyLog.record(_trackId, dn, true);
          for (var wi = 0; wi < wInt; wi++) window.AccuracyLog.record(_trackId, dn, false);
        });
      }
      if (window.ML && typeof window.ML.add === 'function' && Array.isArray(_pool)) {
        _pool.forEach(function (q, qi) {
          if (!q || !Array.isArray(q.choices) || typeof q.answer !== 'number') return;
          var chosen = _answers[qi];
          if (chosen !== undefined && chosen !== q.answer) {
            window.ML.add({
              id: q.id || (_trackId + '-cbt-' + qi),
              viewId: _trackId,
              domain: q.domain || 'General',
              q: q.text || q.q || '',
              wrong: q.choices[chosen] != null ? String(q.choices[chosen]) : String(chosen),
              right: q.choices[q.answer] != null ? String(q.choices[q.answer]) : String(q.answer)
            });
          }
        });
      }
      if (window.CSGamify && typeof window.CSGamify.addXP === 'function') {
        window.CSGamify.addXP(Math.max(15, Math.round(pct * 0.5)));
      }
      if (window.ClipSATAnalytics && typeof window.ClipSATAnalytics.track === 'function') {
        window.ClipSATAnalytics.track('mock_exam_complete', {
          track: _trackId,
          paper: (_paper && _paper.name) || '',
          score: Number(correctDisp) || 0,
          total: totalGraded,
          pct: pct
        });
      }
    } catch (_) { }

    // Build Domain Breakdown HTML
    var domainBarsHtml = '';
    Object.keys(domainStats).forEach(function (dName) {
      var st = domainStats[dName];
      var dPct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      var stCorrDisp = Math.abs(st.correct - Math.round(st.correct)) < 1e-6 ? String(Math.round(st.correct)) : (Math.round(st.correct * 10) / 10).toFixed(1);
      var barColor = dPct >= 80 ? '#34d399' : dPct >= 50 ? '#fbbf24' : '#fb7185';
      domainBarsHtml += '<div style="margin-bottom:8px">'
        + '<div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:700;margin-bottom:3px">'
        + '  <span>' + dName + '</span>'
        + '  <span>' + stCorrDisp + '/' + st.total + ' (' + dPct + '%)</span>'
        + '</div>'
        + '<div class="cbt-res-dom-track">'
        + '  <div style="width:' + dPct + '%;height:100%;background:' + barColor + ';border-radius:999px"></div>'
        + '</div>'
        + '</div>';
    });

    var heroHtml = [
      '<div id="cbt-results-hero" style="border-radius:14px;padding:24px;margin-bottom:24px">',
      '<div class="cbt-res-head">',
      '<div>',
      '<div class="cbt-res-eyebrow">Official CBT Performance Report</div>',
      '<h2 style="margin:4px 0 0;font-size:1.6rem;font-weight:800">' + (_paper ? _paper.name : 'Mathematics CBT') + '</h2>',
      '</div>',
      '<div style="text-align:right">',
      '<div class="cbt-res-score' + (pct >= 70 ? ' is-pass' : '') + '">' + correctDisp + ' <span class="cbt-res-score-tot">/ ' + totalGraded + ' (' + pct + '%)</span></div>',
      '<div class="cbt-res-scaled">' + scaled.label + ': ' + scaled.value + '</div>',
      '</div>',
      '</div>',
      '<div style="margin-bottom:18px">' + domainBarsHtml + '</div>',
      '<div class="cbt-res-foot">',
      '<div style="display:flex;gap:6px;flex-wrap:wrap" id="cbt-filter-group">',
      '<button type="button" class="cbt-nav-btn cbt-nav-primary" onclick="window.cbtFilterReview(\'all\', this)">All Questions (' + totalGraded + ')</button>',
      '<button type="button" class="cbt-nav-btn" onclick="window.cbtFilterReview(\'mistakes\', this)">Mistakes Only (' + mistakesCount + ')</button>',
      '<button type="button" class="cbt-nav-btn" onclick="window.cbtFilterReview(\'flagged\', this)">Flagged</button>',
      '</div>',
      '<div style="display:flex;gap:8px;flex-wrap:wrap">',
      '<button type="button" class="cbt-nav-btn cbt-print-btn" onclick="window.print()">' + (window.csIcon ? window.csIcon('print', 14) : '') + ' Save PDF</button>',
      '<button type="button" class="cbt-nav-btn" onclick="window.retakeCurrentCBTExam()">' + (window.csIcon ? window.csIcon('refresh', 14) : '') + ' Retake</button>',
      '</div>',
      '</div>',
      '</div>'
    ].join('');

    body.insertAdjacentHTML('afterbegin', heroHtml);
    _setAndroidCBTMode('results');

    var footer = document.getElementById('mock-exam-footer');
    if (footer) {
      footer.innerHTML = '<div style="display:flex;justify-content:space-between;width:100%">'
        + '<button class="mock-exit-btn" onclick="exitMockExam()">Close CBT Simulator</button>'
        + '<button class="cbt-nav-btn cbt-nav-primary" onclick="window.retakeCurrentCBTExam()">' + (window.csIcon ? window.csIcon('refresh', 14) : '') + ' Practice Again</button>'
        + '</div>';
    }

    _typesetMath(body);

    if (typeof window.closeFormulaModal === 'function') {
      window.closeFormulaModal();
    }
    if (window.CSGamify && window.CSGamify.wbActive && window.CSGamify.toggleWhiteboard) {
      window.CSGamify.toggleWhiteboard();
    }
    body.scrollTop = 0;
  }
  window.submitMockExam = submitMockExam;

  window.cbtFilterReview = function (filter, btn) {
    var body = document.getElementById('mock-exam-body');
    if (!body) return;

    if (btn) {
      var group = btn.parentElement.querySelectorAll('button');
      group.forEach(function (b) { b.classList.remove('cbt-nav-primary'); });
      btn.classList.add('cbt-nav-primary');
    }

    var qs = body.querySelectorAll('.mock-q');
    qs.forEach(function (qEl, i) {
      var isRight = (qEl.getAttribute('data-correct') === '1');
      var isFlagged = !!_flags[i];
      if (filter === 'mistakes') {
        qEl.style.display = isRight ? 'none' : 'block';
      } else if (filter === 'flagged') {
        qEl.style.display = isFlagged ? 'block' : 'none';
      } else {
        qEl.style.display = 'block';
      }
    });
  };

  function _hideCbtExitModal(modal) {
    if (!modal) return;
    modal.classList.remove('show');
    modal.inert = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  function _showCbtExitConfirm(answered, total, onConfirm) {
    var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl && fsEl !== document.documentElement) {
      _exitFullscreenSafe();
    }
    var ar = _cbtIsAr();
    var modal = document.getElementById('cs-cbt-exit-confirm');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cs-cbt-exit-confirm';
      modal.className = 'cs-cbt-exit-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal) {
          _hideCbtExitModal(modal);
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
        }
      });
      modal.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') {
          ev.stopPropagation();
          ev.preventDefault();
          _hideCbtExitModal(modal);
          if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
        }
      });
      document.body.appendChild(modal);
    }
    var titleTxt = ar ? 'الخروج من محاكي الاختبار؟' : 'Exit CBT Simulator?';
    var bodyTxt = ar
      ? ('لقد أجبت عن ' + answered + ' من ' + total + ' سؤالاً. هل تريد متابعة الاختبار أم الخروج الآن؟')
      : ('You have answered ' + answered + ' of ' + total + ' questions. Resume the exam or exit now?');
    modal.innerHTML = '<div class="cs-cbt-exit-card">'
      + '<h3>' + titleTxt + '</h3>'
      + '<p>' + bodyTxt + '</p>'
      + '<div class="cs-cbt-exit-btns">'
      + '  <button type="button" class="btn ghost" id="cs-cbt-resume-btn">' + (ar ? 'متابعة الاختبار' : 'Resume Exam') + '</button>'
      + '  <button type="button" class="btn primary" id="cs-cbt-leave-btn">' + (ar ? 'خروج من الاختبار' : 'Exit Exam') + '</button>'
      + '</div></div>';
    var resBtn = modal.querySelector('#cs-cbt-resume-btn');
    var leaveBtn = modal.querySelector('#cs-cbt-leave-btn');
    if (resBtn) {
      resBtn.onclick = function () {
        _hideCbtExitModal(modal);
        if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
      };
    }
    if (leaveBtn) {
      leaveBtn.onclick = function () {
        _hideCbtExitModal(modal);
        if (typeof onConfirm === 'function') onConfirm();
      };
    }
    modal.inert = false;
    modal.removeAttribute('inert');
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('show');
    if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    setTimeout(function () {
      var target = resBtn || leaveBtn;
      if (!target) return;
      try {
        if (document.documentElement && document.documentElement.classList.contains('device-tv') && window.CSTvNav && typeof window.CSTvNav.focusElement === 'function') {
          window.CSTvNav.focusElement(target);
        } else {
          target.focus({ preventScroll: true });
        }
      } catch (_f) {}
    }, 20);
  }

  function _performExitMockExam() {
    _exitFullscreenSafe();
    if (_tmr) { clearInterval(_tmr); _tmr = null; }
    _clearAndroidCBTFitTimers();
    _closeAndroidMoreMenu(false);

    var exitConfirm = document.getElementById('cs-cbt-exit-confirm');
    _hideCbtExitModal(exitConfirm);
    var pal = document.getElementById('cbt-palette-modal');
    if (pal) {
      pal.classList.remove('show');
      pal.inert = true;
      pal.setAttribute('aria-hidden', 'true');
    }
    var moreMenu = document.getElementById('cbt-more-menu');
    if (moreMenu) {
      moreMenu.classList.remove('show');
      moreMenu.setAttribute('aria-hidden', 'true');
    }

    try {
      if (typeof window.setFloatingCalcLocked === 'function') window.setFloatingCalcLocked(false);
    } catch (_e1) {}
    try {
      if (typeof window.closeFormulaModal === 'function') window.closeFormulaModal();
    } catch (_e2) {}
    try { _stopStepAudio(); } catch (_sa0) {}
    try {
      if (typeof window.closeFloatingCalc === 'function') window.closeFloatingCalc();
    } catch (_e3) {}
    try {
      if (window.CSGamify && window.CSGamify.wbActive && window.CSGamify.toggleWhiteboard) {
        window.CSGamify.toggleWhiteboard();
      }
    } catch (_e4) {}

    var overlay = document.getElementById('mock-exam-overlay');
    if (overlay) {
      if (document.activeElement && overlay.contains(document.activeElement) && typeof document.activeElement.blur === 'function') {
        try { document.activeElement.blur(); } catch (_b0) {}
      }
      overlay.classList.remove('show', 'cbt-body-scroll', 'cbt-active-q', 'cbt-review-mode', 'cbt-results-mode', 'cbt-pseudo-fs');
      overlay.style.removeProperty('--cbt-vh');
      overlay.style.display = '';
      overlay.inert = true;
      overlay.setAttribute('aria-hidden', 'true');
    }
    if (document.body) {
      document.body.classList.remove('cbt-open');
      document.body.style.overflow = '';
      document.body.inert = false;
      document.body.removeAttribute('inert');
    }
    if (document.documentElement) {
      document.documentElement.style.overflow = '';
    }
    var mainEl = document.querySelector('main');
    if (mainEl) { mainEl.inert = false; mainEl.removeAttribute('inert'); }
    ['#main-content', 'header.site', 'footer.site', '#cs-tv-rail', '.cs-mobile-tabbar', '#cs-mobile-bottom-nav'].forEach(function (sel) {
      var n = document.querySelector(sel);
      if (n) { n.inert = false; n.removeAttribute('inert'); n.removeAttribute('aria-hidden'); }
    });
    if (typeof window.CSSetBackgroundInert === 'function') window.CSSetBackgroundInert(false);
    _setAndroidCBTMode('off');
    try {
      if (typeof window.__csSyncBackState === 'function') window.__csSyncBackState();
    } catch (_eSync) {}

    // Defer heavy DOM teardown & TV focus restore to next frame so exit paints instantly (<16ms)
    requestAnimationFrame(function () {
      setTimeout(function () {
        var ov = document.getElementById('mock-exam-overlay');
        if (ov && !ov.classList.contains('show')) {
          var bodyEl = document.getElementById('mock-exam-body');
          if (bodyEl) bodyEl.innerHTML = '';
          var hud = document.getElementById('cbt-arena-progress');
          if (hud) hud.style.display = 'none';
        }
        if (document.documentElement && document.documentElement.classList.contains('device-tv') &&
            window.CSTvNav && typeof window.CSTvNav.focusFirstInScope === 'function') {
          try { window.CSTvNav.focusFirstInScope(); } catch (_ft) {}
        }
      }, 0);
    });
  }

  window.exitMockExam = function (forceImmediate) {
    if (!forceImmediate && !_isSubmitted && _totalSecs > 0 && _secs > 0) {
      var answered = 0;
      for (var i = 0; i < _pool.length; i++) { if (_isQuestionAnswered(i)) answered++; }
      _showCbtExitConfirm(answered, _pool.length, _performExitMockExam);
      return;
    }
    _performExitMockExam();
  };
  window.closeMockExam = window.exitMockExam;
  window.CSSatAdaptive = {
    DOMAIN_QUOTAS: _SAT_DOMAIN_QUOTAS,
    getItemIRT: _getItemIRT,
    compute3PLEAP: _compute3PLEAP,
    thetaToSatScaled: _thetaToSatScaled,
    drawSatAdaptiveModule: _drawSatAdaptiveModule,
    routeSatModule2: _routeSatModule2,
    gradeSingleItemQuick: _gradeSingleItemQuick,
    matchSprValue: _matchSprValue,
    scaleCrop: _cbtScaleCrop
  };
  window.CSMockExamConfig = {
    PAPERS: PAPERS,
    MENA_BILINGUAL_TRACKS: MENA_BILINGUAL_TRACKS,
    filterPoolForPaper: _filterPoolForPaper,
    drawPaperPool: _drawPaperPool,
    isQuantComp: _isQuantComp,
    parseCompBoxes: _parseCompBoxes,
    resolveBankTrack: _resolveBankTrack,
    getScaledScoreEstimate: _getScaledScoreEstimate
  };

})();
