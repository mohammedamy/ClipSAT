/* Interactive historical data explorers for /apush/ & /ar/apush/ (AP U.S. History — 9 CED Periods, Web-Only). */
(function (K) {
  'use strict';
  if (!K) return;
  var Plot = K.Plot, redrawAll = K.redrawAll, wireDataToggle = K.wireDataToggle,
      renderDataRows = K.renderDataRows, attachChallenge = K.attachChallenge, _set = K._set;
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, MUTED, PAPER, WHITE, AXIS, TEAL, ROSE;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2;
    LINE = c.LINE; MUTED = c.MUTED; PAPER = c.PAPER; WHITE = c.WHITE;
    AXIS = c.AXIS; TEAL = c.TEAL; ROSE = c.ROSE;
  }
  _colors();
  function register(canvas, drawFn) {
    K.register(canvas, function () { _colors(); return drawFn.apply(this, arguments); });
  }
  function bind(el, fn) {
    if (!el) return;
    el.addEventListener('input', fn);
    el.addEventListener('change', fn);
  }

  /* 1. apush-u1: Columbian Exchange & Demographic Shift Lab */
  (function () {
    var canvas = document.getElementById('apushU1Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU1Yr'), dEl = document.getElementById('apushU1Dis');
    var yr = parseFloat((yEl && yEl.value) || '1550'), shock = parseFloat((dEl && dEl.value) || '4');
    wireDataToggle(document.getElementById('apushU1DataBtn'), document.getElementById('apushU1DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Advance the timeline past 1570 with epidemic shock >= 4 to observe why Spanish estates shifted from encomienda toward the asiento.', ar: 'قدّم الزمن لما بعد 1570 مع شدة أوبئة 4 أو أكثر لتلاحظ سبب تحوّل المزارع الإسبانية من الإينكوميندا إلى نظام الأسيينتو.' },
        check: function () { return yr >= 1570 && shock >= 4; }
      });
    }
    function draw(ctx, w, ht) {
      var k = 0.008 * shock;
      var pop = Math.max(5, 100 * Math.exp(-k * Math.max(0, yr - 1492)));
      var eurGain = Math.round(6 + ((yr - 1492) / 115) * 34);
      var sys = pop > 55 ? 'Early Encomienda Tribute' : (pop > 22 ? 'Encomienda -> Asiento Shift' : 'Entrenched Transatlantic Asiento');
      var P = new Plot(ctx, w, ht, { xmin: 1492, xmax: 1607, ymin: 0, ymax: 112 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return Math.max(5, 100 * Math.exp(-k * Math.max(0, t - 1492))); }, ROSE, 2.5);
      P.curve(function (t) { return 40 + ((t - 1492) / 115) * 38; }, TEAL, 2);
      P.dot(yr, pop, INDIGO, 7);
      P.label(Math.min(1588, Math.max(1512, yr)), Math.min(104, pop + 10), Math.round(pop) + '%', INK, 'center');
      _set('apushU1YrVal', String(Math.round(yr)));
      _set('apushU1DisVal', String(Math.round(shock)));
      _set('apushU1Pop', Math.round(pop) + '%');
      _set('apushU1Eur', '+' + eurGain + '%');
      _set('apushU1Sys', sys);
      var d = document.getElementById('apushU1DataDesc'), rw = document.getElementById('apushU1DataRows');
      if (d) d.textContent = 'Year ' + Math.round(yr) + ' (epidemic shock ' + shock + '/5): Indigenous index ' + Math.round(pop) + '%, European caloric gain +' + eurGain + '%.';
      if (rw) renderDataRows(rw, [['Year', String(Math.round(yr))], ['Indigenous Index', Math.round(pop) + '%'], ['European Caloric Gain', '+' + eurGain + '%'], ['Labor Regime', sys]]);
    }
    function upd() { yr = parseFloat((yEl && yEl.value) || '1550'); shock = parseFloat((dEl && dEl.value) || '4'); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(dEl, upd);
  })();

  /* 2. apush-u2: Colonial Region & Atlantic Trade Lab */
  (function () {
    var canvas = document.getElementById('apushU2Canvas'); if (!canvas) return;
    var rEl = document.getElementById('apushU2Reg'), yEl = document.getElementById('apushU2Yr');
    var reg = parseInt((rEl && rEl.value) || '3', 10), yr = parseInt((yEl && yEl.value) || '1700', 10);
    var META = {
      1: { name: 'New England', crop: 'Timber, Fish & Ships', base: 1, slope: 0.016, gov: 'Puritan Town Meetings' },
      2: { name: 'Middle Colonies', crop: 'Wheat & Port Trade', base: 3, slope: 0.032, gov: 'Proprietary Assemblies' },
      3: { name: 'Chesapeake', crop: 'Tobacco Plantations', base: 4, slope: 0.27, gov: 'House of Burgesses' },
      4: { name: 'Lower South', crop: 'Rice & Indigo Estates', base: 10, slope: 0.40, gov: 'Planter Assemblies' },
    };
    wireDataToggle(document.getElementById('apushU2DataBtn'), document.getElementById('apushU2DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Select Chesapeake (3) or Lower South (4) after 1720 to see enslaved population shares exceed 30%.', ar: 'اختر تشيسابيك (3) أو الجنوب الأدنى (4) بعد عام 1720 لتلاحظ تجاوز نسبة المستعبدين 30%.' },
        check: function () { return reg >= 3 && yr >= 1720; }
      });
    }
    function draw(ctx, w, ht) {
      var m = META[reg] || META[3];
      var slv = Math.min(64, Math.round(m.base + m.slope * Math.max(0, yr - 1620)));
      var P = new Plot(ctx, w, ht, { xmin: 1620, xmax: 1750, ymin: 0, ymax: 70 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return Math.min(64, m.base + m.slope * Math.max(0, t - 1620)); }, INDIGO, 2.6);
      P.dot(yr, slv, ROSE, 7);
      P.label(Math.min(1730, Math.max(1640, yr)), Math.min(64, slv + 6), slv + '%', INK, 'center');
      _set('apushU2RegVal', reg + ' (' + m.name + ')');
      _set('apushU2YrVal', String(yr));
      _set('apushU2Crop', m.crop);
      _set('apushU2Slv', slv + '%');
      _set('apushU2Gov', m.gov);
      var d = document.getElementById('apushU2DataDesc'), rw = document.getElementById('apushU2DataRows');
      if (d) d.textContent = m.name + ' in ' + yr + ': ' + m.crop + ', enslaved share ~' + slv + '%.';
      if (rw) renderDataRows(rw, [['Region', m.name], ['Year', String(yr)], ['Primary Export', m.crop], ['Enslaved Share', slv + '%'], ['Governance', m.gov]]);
    }
    function upd() { reg = parseInt((rEl && rEl.value) || '3', 10); yr = parseInt((yEl && yEl.value) || '1700', 10); redrawAll(); }
    register(canvas, draw); bind(rEl, upd); bind(yEl, upd);
  })();

  /* 3. apush-u3: Constitutional Ratification & Hamilton Plan Lab */
  (function () {
    var canvas = document.getElementById('apushU3Canvas'); if (!canvas) return;
    var bEl = document.getElementById('apushU3Bor'), fEl = document.getElementById('apushU3Fed');
    var bor = parseInt((bEl && bEl.value) || '1', 10), fed = parseInt((fEl && fEl.value) || '6', 10);
    wireDataToggle(document.getElementById('apushU3DataBtn'), document.getElementById('apushU3DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Enable the Bill of Rights pledge (1) and set balanced federal power (5–7) to reach at least 11 ratifying states.', ar: 'فعّل التعهد بوثيقة الحقوق (1) واضبط السلطة الاتحادية المتوازنة (5–7) للوصول إلى 11 ولاية مصادِقة على الأقل.' },
        check: function () { return bor === 1 && fed >= 5 && fed <= 7; }
      });
    }
    function draw(ctx, w, ht) {
      var states = Math.min(13, Math.max(4, (bor ? 9 : 6) + (fed >= 4 && fed <= 7 ? 3 : (fed > 7 ? -1 : 0))));
      var view = fed >= 8 ? 'Hamilton Loose Construction' : (fed <= 3 ? 'Strict Anti-Federalist / Articles' : 'Balanced Federalism');
      var pty = fed >= 7 ? 'Federalist Coalition' : (fed <= 4 ? 'Democratic-Republican Base' : 'Constitutional Consensus');
      var P = new Plot(ctx, w, ht, { xmin: 0, xmax: 4, ymin: 0, ymax: 15 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.segment(0, 9, 4, 9, AMBER, 1.8);
      P.label(3.4, 9.6, '9-State Min', AMBER, 'center');
      P.segment(1.3, 0, 1.3, states, states >= 9 ? TEAL : ROSE, 34);
      P.label(1.3, states + 0.8, states + ' / 13 States', INK, 'center');
      P.segment(2.7, 0, 2.7, fed * 1.2, INDIGO, 34);
      P.label(2.7, fed * 1.2 + 0.8, 'Fed ' + fed + '/10', INK, 'center');
      _set('apushU3BorVal', bor ? '1 (Yes)' : '0 (No)');
      _set('apushU3FedVal', String(fed));
      _set('apushU3Rat', states + ' / 13');
      _set('apushU3Int', view);
      _set('apushU3Pty', pty);
      var d = document.getElementById('apushU3DataDesc'), rw = document.getElementById('apushU3DataRows');
      if (d) d.textContent = 'Bill of Rights pledge ' + (bor ? 'ON' : 'OFF') + ', federal authority ' + fed + '/10 -> ' + states + ' of 13 ratifying states.';
      if (rw) renderDataRows(rw, [['Bill of Rights Pledge', bor ? 'Yes' : 'No'], ['Ratifying States', states + ' / 13'], ['Constitutional View', view], ['Coalition', pty]]);
    }
    function upd() { bor = parseInt((bEl && bEl.value) || '1', 10); fed = parseInt((fEl && fEl.value) || '6', 10); redrawAll(); }
    register(canvas, draw); bind(bEl, upd); bind(fEl, upd);
  })();

  /* 4. apush-u4: Market Revolution & Freight Cost Lab */
  (function () {
    var canvas = document.getElementById('apushU4Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU4Yr'), iEl = document.getElementById('apushU4Inf');
    var yr = parseInt((yEl && yEl.value) || '1835', 10), inf = parseInt((iEl && iEl.value) || '2', 10);
    wireDataToggle(document.getElementById('apushU4DataBtn'), document.getElementById('apushU4DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Switch transport tech to Erie Canal (2) or Railroad (3) after 1830 to slash freight cost below $12/ton.', ar: 'بدّل تقنية النقل إلى قناة إيري (2) أو السكة الحديدية (3) بعد عام 1830 لخفض تكلفة الشحن دون 12 دولاراً للطن.' },
        check: function () { return inf >= 2 && yr >= 1830; }
      });
    }
    function draw(ctx, w, ht) {
      var cost = inf === 1 ? 95 - (yr - 1815) * 0.4 : (inf === 2 ? Math.max(6, 22 - (yr - 1815) * 0.55) : Math.max(4, 16 - (yr - 1815) * 0.38));
      var days = inf === 1 ? 20 : (inf === 2 ? 8 : 3);
      var lbl = inf === 1 ? '1 (Wagon)' : (inf === 2 ? '2 (Erie Canal)' : '3 (Railroad)');
      var axis = inf === 1 ? 'Local / Mississippi River' : 'Northeast <-> Midwest';
      var P = new Plot(ctx, w, ht, { xmin: 1815, xmax: 1848, ymin: 0, ymax: 105 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return 95 - (t - 1815) * 0.4; }, ROSE, 1.8);
      P.curve(function (t) { return Math.max(6, 22 - (t - 1815) * 0.55); }, TEAL, 2.3);
      P.curve(function (t) { return Math.max(4, 16 - (t - 1815) * 0.38); }, INDIGO, 2.3);
      P.dot(yr, cost, AMBER, 7);
      P.label(Math.min(1842, Math.max(1820, yr)), Math.min(98, cost + 9), '$' + cost.toFixed(1) + '/t', INK, 'center');
      _set('apushU4YrVal', String(yr));
      _set('apushU4InfVal', lbl);
      _set('apushU4Cost', '$' + cost.toFixed(2));
      _set('apushU4Days', days + ' days');
      _set('apushU4Sec', axis);
      var d = document.getElementById('apushU4DataDesc'), rw = document.getElementById('apushU4DataRows');
      if (d) d.textContent = lbl + ' in ' + yr + ': $' + cost.toFixed(2) + '/ton, ' + days + ' days NYC-Buffalo transit.';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Mode', lbl], ['Freight Cost', '$' + cost.toFixed(2) + '/ton'], ['Transit Time', days + ' days'], ['Economic Axis', axis]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '1835', 10); inf = parseInt((iEl && iEl.value) || '2', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(iEl, upd);
  })();

  /* 5. apush-u5: Civil War Mobilization & Reconstruction Lab */
  (function () {
    var canvas = document.getElementById('apushU5Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU5Yr'), eEl = document.getElementById('apushU5Enf');
    var yr = parseInt((yEl && yEl.value) || '1865', 10), enf = parseInt((eEl && eEl.value) || '4', 10);
    wireDataToggle(document.getElementById('apushU5DataBtn'), document.getElementById('apushU5DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move from 1869 (enforcement 5) to 1877 (enforcement 1) to observe how withdrawing federal troops reduced Black voting access.', ar: 'انتقل من عام 1869 (إنفاذ 5) إلى عام 1877 (إنفاذ 1) لملاحظة أثر انسحاب القوات الاتحادية في تراجع حق التصويت.' },
        check: function () { return yr >= 1875 && enf <= 2; }
      });
    }
    function draw(ctx, w, ht) {
      var phase = yr <= 1865 ? 'Civil War & Emancipation' : (yr <= 1872 ? 'Radical Reconstruction' : 'Redemption & Retreat');
      var voteIdx = yr < 1867 ? 12 : Math.max(10, Math.min(82, Math.round(enf * 16 - Math.max(0, yr - 1872) * 6)));
      var mil = yr <= 1863 ? 'Emancipation Proclamation (1863)' : (yr <= 1866 ? '13th Amendment (1865)' : (yr <= 1871 ? '14th & 15th Amendments' : 'Compromise of 1877'));
      var P = new Plot(ctx, w, ht, { xmin: 1861, xmax: 1877, ymin: 0, ymax: 95 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return t < 1867 ? 10 : Math.max(12, Math.min(82, enf * 16 - Math.max(0, t - 1872) * 6)); }, INDIGO, 2.6);
      P.dot(yr, voteIdx, voteIdx >= 50 ? TEAL : ROSE, 7);
      P.label(Math.min(1874, Math.max(1864, yr)), Math.min(88, voteIdx + 8), voteIdx + '%', INK, 'center');
      _set('apushU5YrVal', String(yr));
      _set('apushU5EnfVal', String(enf));
      _set('apushU5Phase', phase);
      _set('apushU5Vote', voteIdx + '% index');
      _set('apushU5Mil', mil);
      var d = document.getElementById('apushU5DataDesc'), rw = document.getElementById('apushU5DataRows');
      if (d) d.textContent = yr + ' (' + phase + '): federal enforcement ' + enf + '/5 -> Black male suffrage index ' + voteIdx + '%.';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Phase', phase], ['Enforcement', enf + '/5'], ['Suffrage Index', voteIdx + '%'], ['Milestone', mil]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '1865', 10); enf = parseInt((eEl && eEl.value) || '4', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(eEl, upd);
  })();

  /* 6. apush-u6: Gilded Age Industry, Tariff & Populist Silver Lab */
  (function () {
    var canvas = document.getElementById('apushU6Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU6Yr'), mEl = document.getElementById('apushU6Mon');
    var yr = parseInt((yEl && yEl.value) || '1892', 10), mon = parseInt((mEl && mEl.value) || '1', 10);
    wireDataToggle(document.getElementById('apushU6DataBtn'), document.getElementById('apushU6DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Compare Gold Standard (1) against Bimetallism (2) in 1894 to see how Free Silver targeted crop deflation and farm mortgages.', ar: 'قارن معيار الذهب (1) بالفضة الحرة (2) في عام 1894 لتلاحظ كيف عالجت الفضة انكماش أسعار المحاصيل وديون المزارعين.' },
        check: function () { return mon === 2 && yr >= 1890; }
      });
    }
    function draw(ctx, w, ht) {
      var wheat = Math.round(Math.max(42, 100 - (yr - 1870) * 1.9 + (mon === 2 ? 22 : 0)));
      var debt = wheat < 68 ? 'Severe (Deflation Squeeze)' : 'Eased (Mild Inflation)';
      var mov = yr < 1880 ? 'The Grange (Munn v. IL)' : (yr < 1892 ? 'Farmers Alliances' : 'Populist Omaha Platform');
      var P = new Plot(ctx, w, ht, { xmin: 1870, xmax: 1898, ymin: 30, ymax: 115 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return Math.max(42, 100 - (t - 1870) * 1.9); }, ROSE, 2.4);
      P.curve(function (t) { return Math.min(108, Math.max(42, 100 - (t - 1870) * 1.9 + 22)); }, TEAL, 2.2);
      P.dot(yr, wheat, INDIGO, 7);
      P.label(Math.min(1893, Math.max(1874, yr)), Math.min(108, wheat + 7), wheat + ' idx', INK, 'center');
      _set('apushU6YrVal', String(yr));
      _set('apushU6MonVal', mon === 1 ? '1 (Gold Standard)' : '2 (Free Silver 16:1)');
      _set('apushU6Def', wheat + '% of 1870');
      _set('apushU6Debt', debt);
      _set('apushU6Mov', mov);
      var d = document.getElementById('apushU6DataDesc'), rw = document.getElementById('apushU6DataRows');
      if (d) d.textContent = yr + ' under ' + (mon === 1 ? 'Gold Standard' : 'Free Silver') + ': wheat price index ' + wheat + '% of 1870.';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Monetary Policy', mon === 1 ? 'Gold Standard' : 'Free Silver 16:1'], ['Wheat Index', wheat + '%'], ['Farm Debt Burden', debt], ['Movement', mov]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '1892', 10); mon = parseInt((mEl && mEl.value) || '1', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(mEl, upd);
  })();

  /* 7. apush-u7: Depression, New Deal & WWII Mobilization Lab */
  (function () {
    var canvas = document.getElementById('apushU7Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU7Yr'), pEl = document.getElementById('apushU7Pol');
    var yr = parseInt((yEl && yEl.value) || '1935', 10), pol = parseInt((pEl && pEl.value) || '2', 10);
    var U = { 1929:3.2,1930:8.7,1931:15.9,1932:23.6,1933:24.9,1934:21.7,1935:20.1,1936:16.9,1937:14.3,1938:19.0,1939:17.2,1940:14.6,1941:9.9,1942:4.7,1943:1.9,1944:1.2,1945:1.9 };
    wireDataToggle(document.getElementById('apushU7DataBtn'), document.getElementById('apushU7DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Advance to 1943–1944 with WWII Mobilization (3) to observe unemployment falling below 2% as war spending surged.', ar: 'انتقل إلى 1943–1944 مع خيار التعبئة للحرب العالمية الثانية (3) لملاحظة هبوط البطالة دون 2%.' },
        check: function () { return yr >= 1943 && pol === 3; }
      });
    }
    function draw(ctx, w, ht) {
      var baseU = U[yr] != null ? U[yr] : 15;
      var adjU = pol === 1 ? Math.min(28, baseU + 3) : (pol === 3 ? Math.max(1.2, baseU - 4) : baseU);
      var gdp = pol === 1 ? 4.2 : (pol === 2 ? 9.5 : 41.0);
      var act = yr <= 1932 ? 'Smoot-Hawley / RFC' : (yr <= 1934 ? 'FDIC, CCC & AAA' : (yr <= 1939 ? 'Social Security & Wagner Act' : 'Lend-Lease & War Production Board'));
      var P = new Plot(ctx, w, ht, { xmin: 1929, xmax: 1945, ymin: 0, ymax: 30 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { var k = Math.round(t); return U[k] != null ? U[k] : 12; }, ROSE, 2.6);
      P.dot(yr, adjU, INDIGO, 7);
      P.label(Math.min(1943, Math.max(1931, yr)), Math.min(28, adjU + 2.5), adjU.toFixed(1) + '%', INK, 'center');
      _set('apushU7YrVal', String(yr));
      _set('apushU7PolVal', pol === 1 ? '1 (Hoover)' : (pol === 2 ? '2 (New Deal)' : '3 (WWII Mobilization)'));
      _set('apushU7Unemp', adjU.toFixed(1) + '%');
      _set('apushU7Gdp', gdp.toFixed(1) + '%');
      _set('apushU7Act', act);
      var d = document.getElementById('apushU7DataDesc'), rw = document.getElementById('apushU7DataRows');
      if (d) d.textContent = 'Year ' + yr + ': unemployment ' + adjU.toFixed(1) + '%, federal spending ~' + gdp.toFixed(1) + '% of GDP.';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Unemployment', adjU.toFixed(1) + '%'], ['Federal Spend/GDP', gdp.toFixed(1) + '%'], ['Key Policy', act]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '1935', 10); pol = parseInt((pEl && pEl.value) || '2', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(pEl, upd);
  })();

  /* 8. apush-u8: Cold War, Vietnam & Civil Rights Era Lab */
  (function () {
    var canvas = document.getElementById('apushU8Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU8Yr'), fEl = document.getElementById('apushU8Foc');
    var yr = parseInt((yEl && yEl.value) || '1965', 10), foc = parseInt((fEl && fEl.value) || '1', 10);
    wireDataToggle(document.getElementById('apushU8DataBtn'), document.getElementById('apushU8DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Slide past 1974 to see how Vietnam and Watergate drove public trust in Washington below 40%.', ar: 'حرّك المؤشر لما بعد 1974 لترى كيف هبطت ثقة الجمهور بالحكومة دون 40% بعد فيتنام وووترغيت.' },
        check: function () { return yr >= 1974; }
      });
    }
    function draw(ctx, w, ht) {
      var trust = yr <= 1964 ? 75 : Math.max(26, Math.round(75 - (yr - 1964) * 3.1));
      var troops = yr < 1965 ? 16 : (yr <= 1969 ? Math.min(543, 184 + (yr - 1965) * 95) : (yr <= 1973 ? Math.max(0, 420 - (yr - 1969) * 105) : 0));
      var key = yr <= 1954 ? 'Brown v. Board (1954)' : (yr <= 1964 ? 'Civil Rights Act (1964)' : (yr <= 1968 ? 'Voting Rights Act & Tet' : (yr <= 1974 ? 'Détente & Watergate' : 'Stagflation & Camp David')));
      var P = new Plot(ctx, w, ht, { xmin: 1948, xmax: 1980, ymin: 0, ymax: 90 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return t <= 1964 ? 75 : Math.max(26, 75 - (t - 1964) * 3.1); }, INDIGO, 2.6);
      P.curve(function (t) { return t < 1965 ? 7 : Math.min(68, 7 + (t - 1964) * 17); }, TEAL, 2.2);
      P.dot(yr, trust, ROSE, 7);
      P.label(Math.min(1976, Math.max(1952, yr)), Math.min(84, trust + 7), trust + '% trust', INK, 'center');
      _set('apushU8YrVal', String(yr));
      _set('apushU8FocVal', foc === 1 ? '1 (Civil Rights)' : '2 (Cold War)');
      _set('apushU8Tr', trust + '%');
      _set('apushU8Troop', troops + 'k');
      _set('apushU8Key', key);
      var d = document.getElementById('apushU8DataDesc'), rw = document.getElementById('apushU8DataRows');
      if (d) d.textContent = 'Year ' + yr + ': trust in federal government ' + trust + '%, Vietnam troops ' + troops + 'k (' + key + ').';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Public Trust', trust + '%'], ['Vietnam Troops', troops + 'k'], ['Turning Point', key]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '1965', 10); foc = parseInt((fEl && fEl.value) || '1', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(fEl, upd);
  })();

  /* 9. apush-u9: Post-1980 Economy, Globalization & Sunbelt Lab */
  (function () {
    var canvas = document.getElementById('apushU9Canvas'); if (!canvas) return;
    var yEl = document.getElementById('apushU9Yr'), tEl = document.getElementById('apushU9Trd');
    var yr = parseInt((yEl && yEl.value) || '2000', 10), trd = parseInt((tEl && tEl.value) || '4', 10);
    wireDataToggle(document.getElementById('apushU9DataBtn'), document.getElementById('apushU9DataPanel'));
    if (attachChallenge) {
      attachChallenge(canvas, {
        prompt: { en: 'Move past 2008 with Global Integration >= 4 to observe service/tech employment exceeding 82% and Sunbelt population above 50%.', ar: 'حرّك المؤشر لما بعد 2008 مع اندماج عالمي 4 أو أكثر لتلاحظ تجاوز وظائف الخدمات والتقنية 82% وحصة حزام الشمس 50%.' },
        check: function () { return yr >= 2008 && trd >= 4; }
      });
    }
    function draw(ctx, w, ht) {
      var svc = Math.min(86, Math.round(70 + ((yr - 1980) / 44) * 14 + (trd - 3) * 1.2));
      var sun = Math.min(56, Math.round(42 + ((yr - 1980) / 44) * 12));
      var era = yr < 1992 ? 'Reaganomics & End of Cold War' : (yr < 2001 ? 'NAFTA & Dot-Com Boom' : (yr < 2010 ? 'Post-9/11 & 2008 Crash' : 'Digital & Polarized Era'));
      var P = new Plot(ctx, w, ht, { xmin: 1980, xmax: 2024, ymin: 35, ymax: 95 }, { l: 42, r: 16, t: 18, b: 26 });
      P.clear(); P.grid();
      P.curve(function (t) { return Math.min(86, 70 + ((t - 1980) / 44) * 14); }, INDIGO, 2.5);
      P.curve(function (t) { return Math.min(56, 42 + ((t - 1980) / 44) * 12); }, TEAL, 2.2);
      P.dot(yr, svc, AMBER, 7);
      P.label(Math.min(2018, Math.max(1986, yr)), Math.min(91, svc + 5), svc + '% svc', INK, 'center');
      _set('apushU9YrVal', String(yr));
      _set('apushU9TrdVal', String(trd));
      _set('apushU9Svc', svc + '%');
      _set('apushU9Sun', sun + '%');
      _set('apushU9Era', era);
      var d = document.getElementById('apushU9DataDesc'), rw = document.getElementById('apushU9DataRows');
      if (d) d.textContent = 'Year ' + yr + ': service/tech share ' + svc + '%, Sunbelt population share ' + sun + '% (' + era + ').';
      if (rw) renderDataRows(rw, [['Year', String(yr)], ['Service/Tech Jobs', svc + '%'], ['Sunbelt Pop Share', sun + '%'], ['Era', era]]);
    }
    function upd() { yr = parseInt((yEl && yEl.value) || '2000', 10); trd = parseInt((tEl && tEl.value) || '4', 10); redrawAll(); }
    register(canvas, draw); bind(yEl, upd); bind(tEl, upd);
  })();
})(window.CSExplorerKit);
