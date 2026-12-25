/* Canvas explorers for /aqaas/ — 8 bespoke CSExplorerKit labs + 9-family Main Functions explorer. */
(function (K) {
  "use strict";
  if (!K) return;
  var Plot = K.Plot, fmt = K.fmt, attachChallenge = K.attachChallenge, wireDataToggle = K.wireDataToggle, renderDataRows = K.renderDataRows;
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, TEAL, ROSE, AXIS;
  function _colors() {
    var c = K.colors();
    INK = c.INK; INDIGO = c.INDIGO; INDIGO2 = c.INDIGO2; AMBER = c.AMBER; AMBER2 = c.AMBER2; TEAL = c.TEAL; ROSE = c.ROSE; AXIS = c.AXIS;
  }
  _colors();
  function register(canvas, fn) { K.register(canvas, function () { _colors(); return fn.apply(this, arguments); }); }

  function _comb(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  function _erf(x) {
    var sg = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    return sg * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  }

  function _mountLab(cfg) {
    var canvas = document.getElementById(cfg.canvasId);
    if (!canvas || canvas._aqaMounted) return;
    canvas._aqaMounted = true;
    var s0 = document.getElementById(cfg.s0Id), s1 = document.getElementById(cfg.s1Id);
    var v0 = document.getElementById(cfg.v0Id), v1 = document.getElementById(cfg.v1Id);
    var r0 = document.getElementById(cfg.r0Id), r1 = document.getElementById(cfg.r1Id), r2 = document.getElementById(cfg.r2Id);
    var dBtn = document.getElementById(cfg.dataBtnId), dPanel = document.getElementById(cfg.dataPanelId), dDesc = document.getElementById(cfg.dataDescId), dRows = document.getElementById(cfg.dataRowsId);
    wireDataToggle(dBtn, dPanel);

    var chApi = attachChallenge(canvas, {
      prompt: cfg.prompt,
      check: function () {
        var a = s0 ? parseFloat(s0.value) : 0, b = s1 ? parseFloat(s1.value) : 0;
        var m = cfg.mode;
        if (m === 'bounds_calc') return (0.5 * b / Math.max(1, a)) * 100 < 3;
        if (m === 'quad_disc') return Math.abs(a * a - 4 * b) < 1.5;
        if (m === 'compound_growth') return 1000 * Math.pow(1 + a / 100, b) >= 2000;
        if (m === 'sector_seg') return Math.abs(a - 4) < 0.25 && 0.5 * a * a * b > 16;
        if (m === 'rel_vel') return Math.abs(Math.sqrt(a * a + b * b) - 5) < 0.25;
        if (m === 'matrix_trans_4mb1') return Math.abs(Math.abs(1.5 * a - 0.5 * b * b) - 2) < 0.25 || Math.abs(1.5 * a - 0.5 * b * b) < 0.15;
        if (m === 'hist_density') return Math.abs(a / Math.max(1, b) - 3.0) < 0.15;
        if (m === 'quad_sys') return Math.abs((2 - a) * (2 - a) - 4 * (1 - b)) < 1.5;
        if (m === 'geom_series') return Math.abs(a / Math.max(0.05, 1 - b) - 8) < 0.6;
        if (m === 'cast_circle') return a > 90 && a < 270;
        if (m === 'linear_law') return b > 0.1;
        if (m === 'tangent_normal') return Math.abs(a) < 0.45;
        if (m === 'binomial') return Math.abs(a * b - 5) < 0.25;
        if (m === 'harmonic') return Math.abs(a - 3) < 0.3 && Math.abs(b - 4) < 0.3;
        if (m === 'trapezium') return a >= 10;
        if (m === 'cosine_embed') return Math.abs(Math.abs(a - b) - 90) < 6;
        if (m === 'ztest') return Math.abs(a) >= 1.96;
        if (m === 'incline_energy') return Math.tan(a * Math.PI / 180) > b;
        return Math.abs(a - b) < 1;
      }
    });

    function draw(ctx, w, h) {
      var a = s0 ? parseFloat(s0.value) : 1;
      var b = s1 ? parseFloat(s1.value) : 1;
      if (v0) v0.textContent = fmt(a, Math.abs(a) < 1 ? 2 : 1);
      if (v1) v1.textContent = fmt(b, Math.abs(b) < 1 ? 2 : 1);
      var m = cfg.mode;
      var view = { xmin: -4.5, xmax: 4.5, ymin: -4, ymax: 4.5 };
      if (m === 'bounds_calc' || m === 'hist_density' || m === 'binomial') view = { xmin: 0, xmax: 14, ymin: 0, ymax: 10 };
      if (m === 'compound_growth') view = { xmin: 0, xmax: 12.5, ymin: 900, ymax: 4500 };
      if (m === 'cast_circle' || m === 'cosine_embed') view = { xmin: -1.6, xmax: 1.6, ymin: -1.6, ymax: 1.6, square: true, step: 0.5 };
      if (m === 'ztest') view = { xmin: -3.6, xmax: 3.6, ymin: -0.05, ymax: 0.46 };
      if (m === 'trapezium') view = { xmin: 0, xmax: 4.5, ymin: 0, ymax: 2.2 };
      if (m === 'geom_series') view = { xmin: 0, xmax: 11, ymin: -1, ymax: 12 };
      if (m === 'incline_energy') view = { xmin: -0.5, xmax: 5.5, ymin: -0.5, ymax: 4.5, square: true, step: 1 };
      if (m === 'cobweb') view = { xmin: 0, xmax: 4.2, ymin: 0, ymax: 4.2, square: true, step: 1 };
      if (m === 'harmonic') view = { xmin: 0, xmax: 6.5, ymin: -7.5, ymax: 7.5 };
      if (m === 'slopefield') view = { xmin: 0, xmax: 4.5, ymin: 0, ymax: 5.2 };

      var P = new Plot(ctx, w, h, view, { l: 38, r: 16, t: 16, b: 26 });
      P.clear(); P.grid();
      var o0 = '—', o1 = '—', o2 = '—', rows = [];

      if (m === 'bounds_calc') {
        var half = b / 2, lb = a - half, ub = a + half, pct = (half / Math.max(0.1, a)) * 100;
        P.polygon([[2, 2], [12, 2], [12, 7], [2, 7]], 'rgba(29,78,216,0.12)', INDIGO, 1.8);
        P.segment(7 - Math.min(4, half * 2), 4.5, 7 + Math.min(4, half * 2), 4.5, AMBER2, 5);
        P.dot(7 - Math.min(4, half * 2), 4.5, TEAL, 6);
        P.dot(7 + Math.min(4, half * 2), 4.5, ROSE, 6);
        P.label(7, 5.6, lb.toFixed(2) + ' ≤ x < ' + ub.toFixed(2), INK, 'center');
        o0 = '[' + lb.toFixed(2) + ', ' + ub.toFixed(2) + ')'; o1 = (lb * lb).toFixed(1) + ' .. ' + (ub * ub).toFixed(1); o2 = pct.toFixed(2) + '%';
        rows = [['Lower Bound', lb.toFixed(2)], ['Upper Bound', ub.toFixed(2)], ['Max % Error', o2]];
      } else if (m === 'quad_disc') {
        var disc = a * a - 4 * b, vx = -a / 2, vy = b - a * a / 4;
        P.curve(function (x) { return x * x + a * x + b; }, INDIGO, 2.5);
        P.dot(vx, vy, AMBER2, 6.5);
        o0 = '(' + vx.toFixed(1) + ', ' + vy.toFixed(1) + ')'; o1 = disc.toFixed(1); o2 = disc > 0.01 ? '2 Real Roots' : (Math.abs(disc) <= 0.01 ? 'Repeated Root' : 'No Real Roots');
        rows = [['Vertex', o0], ['Discriminant Δ', o1], ['Root Type', o2]];
      } else if (m === 'compound_growth') {
        P.curve(function (t) { return 1000 * Math.pow(1 + a / 100, t); }, INDIGO, 2.6);
        P.curve(function (t) { return 1000 * (1 + (a / 100) * t); }, TEAL, 1.8, [4, 4]);
        var compA = 1000 * Math.pow(1 + a / 100, b), simpA = 1000 * (1 + (a / 100) * b);
        P.dot(b, compA, AMBER2, 6.5);
        o0 = (1 + a / 100).toFixed(2); o1 = '£' + compA.toFixed(0); o2 = '£' + simpA.toFixed(0);
        rows = [['Multiplier', o0], ['Compound Balance', o1], ['Simple Balance', o2]];
      } else if (m === 'func_comp') {
        P.curve(function (x) { return x; }, AXIS, 1.2, [4, 4]);
        P.curve(function (x) { return 0.5 * x * x + b - 1.5; }, INDIGO, 2.4);
        P.curve(function (x) { return x + b; }, TEAL, 2.0);
        var gx = a + b, fgx = 0.5 * gx * gx + b - 1.5;
        P.dot(a, fgx, AMBER2, 6);
        o0 = fgx.toFixed(2); o1 = (a - b).toFixed(2); o2 = 'y = x symmetry';
        rows = [['x₀', a.toFixed(1)], ['f(g(x₀))', o0], ['g⁻¹(x₀)', o1]];
      } else if (m === 'sector_seg') {
        var r = Math.min(3.8, a), th = b;
        P.circle(0, 0, r, INDIGO2, 1.8);
        var pts = [[0, 0]];
        for (var i = 0; i <= 24; i++) { var ang = i * th / 24; pts.push([r * Math.cos(ang), r * Math.sin(ang)]); }
        P.polygon(pts, 'rgba(200,144,42,0.28)', AMBER2, 2);
        var arc = a * th, sArea = 0.5 * a * a * th, segA = 0.5 * a * a * (th - Math.sin(th));
        o0 = arc.toFixed(2) + ' cm'; o1 = sArea.toFixed(2) + ' cm²'; o2 = segA.toFixed(2) + ' cm²';
        rows = [['Arc Length', o0], ['Sector Area', o1], ['Segment Area', o2]];
      } else if (m === 'rel_vel') {
        P.arrow(0, 0, a, b, INDIGO, 2.6);
        P.segment(0, 0, a, 0, TEAL, 1.8, [3, 3]);
        P.segment(a, 0, a, b, ROSE, 1.8, [3, 3]);
        var mag = Math.sqrt(a * a + b * b);
        var brg = (Math.atan2(a, b) * 180 / Math.PI + 360) % 360;
        o0 = mag.toFixed(2); o1 = Math.round(brg).toString().padStart(3, '0') + '°'; o2 = '(' + (a / Math.max(0.01, mag)).toFixed(2) + ', ' + (b / Math.max(0.01, mag)).toFixed(2) + ')';
        rows = [['Magnitude |v|', o0], ['Bearing', o1], ['Unit Vector', o2]];
      } else if (m === 'matrix_trans_4mb1') {
        var det = 1.5 * a - 0.5 * b * b;
        P.polygon([[0, 0], [1, 0], [1, 1], [0, 1]], 'rgba(100,116,139,0.18)', AXIS, 1.4);
        P.polygon([[0, 0], [a, b], [a + 0.5 * b, b + 1.5], [0.5 * b, 1.5]], 'rgba(29,78,216,0.24)', INDIGO, 2.2);
        o0 = det.toFixed(2); o1 = Math.abs(det).toFixed(2) + '×'; o2 = det >= 0 ? 'Preserved' : 'Reversed';
        rows = [['det(M)', o0], ['Area Scale', o1], ['Orientation', o2]];
      } else if (m === 'hist_density') {
        var fd = a / Math.max(1, b);
        P.polygon([[1, 0], [3, 0], [3, 2.0], [1, 2.0]], 'rgba(14,159,143,0.25)', TEAL, 2);
        var xEnd = Math.min(13, 3 + b * 0.25);
        P.polygon([[3, 0], [xEnd, 0], [xEnd, Math.min(9.5, fd)], [3, Math.min(9.5, fd)]], 'rgba(29,78,216,0.28)', INDIGO, 2.2);
        o0 = fd.toFixed(2); o1 = a.toFixed(0); o2 = (20 + a).toFixed(0);
        rows = [['Frequency Density', o0], ['Class 2 Area', o1], ['Combined N', o2]];
      } else if (m === 'quad_sys') {
        P.curve(function (x) { return 0.5 * x * x - 1; }, INDIGO, 2.4);
        P.curve(function (x) { return a * x + b; }, TEAL, 2.2);
        var dSys = a * a + 2 * (b + 1);
        o0 = dSys.toFixed(2); o1 = dSys > 0.05 ? '2 pts' : (Math.abs(dSys) <= 0.05 ? '1 pt (Tangent)' : '0 pts'); o2 = Math.abs(dSys) <= 0.05 ? 'Tangent' : (dSys > 0 ? 'Secant' : 'Disjoint');
        rows = [['Discriminant', o0], ['Intersections', o1], ['Geometry', o2]];
      } else if (m === 'geom_series') {
        var sum = 0, sInf = a / Math.max(0.05, 1 - b);
        for (var n = 0; n < 10; n++) { sum += a * Math.pow(b, n); P.dot(n + 1, Math.min(11.5, sum), INDIGO, 5); }
        P.hline(Math.min(11.5, sInf), AMBER2, [4, 4]);
        o0 = sInf.toFixed(2); o1 = sum.toFixed(2); o2 = Math.abs(b) < 1 ? 'Convergent' : 'Divergent';
        rows = [['S∞', o0], ['S₁₀', o1], ['Status', o2]];
      } else if (m === 'cast_circle') {
        P.circle(0, 0, 1, INDIGO2, 2);
        var rad = a * Math.PI / 180;
        P.segment(0, 0, Math.cos(rad), Math.sin(rad), AMBER2, 2.5);
        P.dot(Math.cos(rad), Math.sin(rad), ROSE, 6.5);
        var qn = a < 90 ? 'Q1 (+,+)' : (a < 180 ? 'Q2 (−,+)' : (a < 270 ? 'Q3 (−,−)' : 'Q4 (+,−)'));
        o0 = Math.sin(rad).toFixed(2); o1 = Math.cos(rad).toFixed(2); o2 = qn;
        rows = [['sin θ', o0], ['cos θ', o1], ['Quadrant', qn]];
      } else if (m === 'linear_law') {
        P.curve(function (x) { return Math.log(Math.max(0.2, a)) + b * x; }, INDIGO, 2.5);
        P.dot(0, Math.log(Math.max(0.2, a)), AMBER2, 6);
        o0 = Math.log(Math.max(0.2, a)).toFixed(2); o1 = b.toFixed(2); o2 = b > 0 ? 'Growth' : (b < 0 ? 'Decay' : 'Constant');
        rows = [['ln(A) Intercept', o0], ['Slope k', o1], ['Behavior', o2]];
      } else if (m === 'tangent_normal') {
        var f = function (x) { return b * 0.4 * x * x - 1; };
        var y0 = f(a), mT = b * 0.8 * a;
        P.curve(f, INDIGO, 2.5);
        P.curve(function (x) { return y0 + mT * (x - a); }, AMBER2, 2, [4, 3]);
        P.dot(a, y0, ROSE, 6.5);
        o0 = mT.toFixed(2); o1 = Math.abs(mT) < 0.02 ? 'Vertical' : (-1 / mT).toFixed(2); o2 = b > 0 ? 'Concave Up' : 'Concave Down';
        rows = [['Tangent Slope', o0], ['Normal Slope', o1], ['Curvature', o2]];
      } else if (m === 'binomial') {
        var nB = Math.round(a), mu = nB * b, sd = Math.sqrt(mu * (1 - b));
        for (var k = 0; k <= nB; k++) {
          var pk = _comb(nB, k) * Math.pow(b, k) * Math.pow(1 - b, nB - k) * 24;
          P.polygon([[k + 0.6, 0], [k + 1.4, 0], [k + 1.4, pk], [k + 0.6, pk]], 'rgba(29,78,216,0.28)', INDIGO, 1.5);
        }
        o0 = mu.toFixed(2); o1 = sd.toFixed(2); o2 = String(Math.floor((nB + 1) * b));
        rows = [['Mean np', o0], ['SD', o1], ['Mode', o2]];
      } else if (m === 'pfrac') {
        P.vline(-1, AMBER2, [4, 4]); P.vline(2, TEAL, [4, 4]);
        P.curve(function (x) { return (Math.abs(x + 1) < 0.1 || Math.abs(x - 2) < 0.1) ? NaN : a / (x + 1) + b / (x - 2); }, INDIGO, 2.5);
        o0 = (a - 0.5 * b).toFixed(2); o1 = (a + b).toFixed(2); o2 = 'x = −1, x = 2';
        rows = [['y-intercept', o0], ['A + B', o1], ['Vertical Asym.', o2]];
      } else if (m === 'cobweb') {
        P.curve(function (x) { return x; }, AXIS, 1.4, [4, 4]);
        P.curve(function (x) { return Math.sqrt(Math.max(0, b * x + 0.5)); }, INDIGO, 2.4);
        var xCur = a;
        for (var st = 0; st < 4; st++) {
          var xNext = Math.sqrt(Math.max(0, b * xCur + 0.5));
          P.segment(xCur, xCur, xCur, xNext, AMBER2, 1.6);
          P.segment(xCur, xNext, xNext, xNext, TEAL, 1.6);
          xCur = xNext;
        }
        o0 = Math.sqrt(Math.max(0, b * a + 0.5)).toFixed(2); o1 = xCur.toFixed(3); o2 = 'Converging';
        rows = [['x₁', o0], ['x₄', o1], ['x₀', a.toFixed(2)]];
      } else if (m === 'harmonic') {
        var R = Math.sqrt(a * a + b * b), alp = Math.atan2(b, a) * 180 / Math.PI;
        P.curve(function (x) { return a * Math.cos(x) + b * Math.sin(x); }, INDIGO, 2.5);
        P.hline(R, AMBER2, [4, 4]); P.hline(-R, AMBER2, [4, 4]);
        o0 = R.toFixed(2); o1 = alp.toFixed(1) + '°'; o2 = '±' + R.toFixed(2);
        rows = [['Amplitude R', o0], ['Phase α', o1], ['Bounds', o2]];
      } else if (m === 'slopefield') {
        for (var gx = 0.4; gx <= 4.2; gx += 0.6) {
          for (var gy = 0.4; gy <= 4.6; gy += 0.6) {
            var sl = b * gy * (1 - gy / 4);
            var len = 0.18 / Math.sqrt(1 + sl * sl);
            P.segment(gx - len, gy - sl * len, gx + len, gy + sl * len, INDIGO2, 1.3);
          }
        }
        P.curve(function (x) { return 4 / (1 + ((4 - a) / Math.max(0.1, a)) * Math.exp(-b * x)); }, AMBER2, 2.5);
        o0 = (b * a * (1 - a / 4)).toFixed(2); o1 = 'y = 2.0'; o2 = a < 2 ? 'Concave Up' : 'Concave Down';
        rows = [['Initial Slope', o0], ['Inflection', o1], ['Concavity', o2]];
      } else if (m === 'trapezium') {
        var nT = Math.round(a), dx = 4 / nT, fn = function (x) { return 0.3 + b * 0.08 * x * x; }, tSum = 0;
        for (var ti = 0; ti < nT; ti++) {
          var xl = ti * dx, xr = (ti + 1) * dx;
          tSum += 0.5 * dx * (fn(xl) + fn(xr));
          P.polygon([[xl, 0], [xr, 0], [xr, fn(xr)], [xl, fn(xl)]], 'rgba(200,144,42,0.22)', AMBER2, 1.2);
        }
        P.curve(fn, INDIGO, 2.5);
        var ex = 0.3 * 4 + b * 0.08 * 64 / 3;
        o0 = tSum.toFixed(3); o1 = ex.toFixed(3); o2 = tSum >= ex ? 'Overestimate' : 'Underestimate';
        rows = [['Trapezium Tn', o0], ['Exact Integral', o1], ['Bias', o2]];
      } else if (m === 'cosine_embed') {
        P.circle(0, 0, 1, INDIGO2, 1.8);
        var t1 = a * Math.PI / 180, t2 = b * Math.PI / 180, dAng = Math.abs(a - b);
        P.arrow(0, 0, Math.cos(t1), Math.sin(t1), INDIGO, 2.5);
        P.arrow(0, 0, Math.cos(t2), Math.sin(t2), TEAL, 2.5);
        o0 = Math.cos(t1 - t2).toFixed(3); o1 = dAng.toFixed(0) + '°'; o2 = Math.abs(dAng - 90) < 3 ? 'Orthogonal' : (Math.cos(t1 - t2) > 0 ? 'Acute' : 'Obtuse');
        rows = [['Dot Product', o0], ['Angle Δθ', o1], ['State', o2]];
      } else if (m === 'ztest') {
        P.curve(function (x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }, INDIGO, 2.5);
        var tail = 0.5 * (1 - _erf(Math.abs(a) / Math.SQRT2));
        P.vline(a, ROSE, [3, 3]); P.vline(-a, ROSE, [3, 3]);
        o0 = tail.toFixed(4); o1 = (2 * tail).toFixed(4); o2 = (2 * tail) < (b / 100) ? 'Reject H₀' : 'Retain H₀';
        rows = [['One-Tail P', o0], ['Two-Tail p', o1], ['Decision', o2]];
      } else if (m === 'incline_energy') {
        var angR = a * Math.PI / 180, topY = 4 * Math.tan(angR) * 0.6;
        P.polygon([[0.5, 0.2], [4.5, 0.2], [4.5, Math.min(4.2, 0.2 + topY)]], 'rgba(100,116,139,0.22)', AXIS, 2);
        var tanT = Math.tan(angR);
        o0 = tanT.toFixed(2); o1 = b.toFixed(2); o2 = tanT > b ? 'Sliding' : 'Equilibrium';
        rows = [['tan θ', o0], ['Friction μ', o1], ['State', o2]];
      }

      if (r0) r0.textContent = o0;
      if (r1) r1.textContent = o1;
      if (r2) r2.textContent = o2;
      renderDataRows(dRows, dDesc, rows, 'Live model values synced with active sliders.');
      if (chApi && chApi.update) chApi.update();
    }

    register(canvas, draw);
    [s0, s1].forEach(function (el) {
      if (el) el.addEventListener('input', function () {
        if (window.CSExplorerKit && window.CSExplorerKit.redrawAll) window.CSExplorerKit.redrawAll();
      });
    });
  }

  _mountLab({"canvasId":"aqaasU1ExCanvas","mode":"quad_sys","s0Id":"aqaasU1ExS0","s1Id":"aqaasU1ExS1","v0Id":"aqaasU1ExV0","v1Id":"aqaasU1ExV1","r0Id":"aqaasU1ExR0","r1Id":"aqaasU1ExR1","r2Id":"aqaasU1ExR2","dataBtnId":"aqaasU1ExDataBtn","dataPanelId":"aqaasU1ExDataPanel","dataDescId":"aqaasU1ExDataDesc","dataRowsId":"aqaasU1ExDataRows","prompt":{"en":"Adjust slope m and intercept c until the line is tangent to the parabola (Δ ≈ 0).","ar":"اضبط الميل m والمقطع c حتى يصبح المستقيم مماساً للقطع المكافئ (Δ ≈ 0)."}});
  _mountLab({"canvasId":"aqaasU2ExCanvas","mode":"func_comp","s0Id":"aqaasU2ExS0","s1Id":"aqaasU2ExS1","v0Id":"aqaasU2ExV0","v1Id":"aqaasU2ExV1","r0Id":"aqaasU2ExR0","r1Id":"aqaasU2ExR1","r2Id":"aqaasU2ExR2","dataBtnId":"aqaasU2ExDataBtn","dataPanelId":"aqaasU2ExDataPanel","dataDescId":"aqaasU2ExDataDesc","dataRowsId":"aqaasU2ExDataRows","prompt":{"en":"Adjust a and h to observe how vertical scaling preserves x-intercepts while shifting changes them.","ar":"اضبط a و h لملاحظة ثبات المقاطع السينية عند التمدد الرأسي وتغيرها عند الإزاحة."}});
  _mountLab({"canvasId":"aqaasU3ExCanvas","mode":"perp_lines","s0Id":"aqaasU3ExS0","s1Id":"aqaasU3ExS1","v0Id":"aqaasU3ExV0","v1Id":"aqaasU3ExV1","r0Id":"aqaasU3ExR0","r1Id":"aqaasU3ExR1","r2Id":"aqaasU3ExR2","dataBtnId":"aqaasU3ExDataBtn","dataPanelId":"aqaasU3ExDataPanel","dataDescId":"aqaasU3ExDataDesc","dataRowsId":"aqaasU3ExDataRows","prompt":{"en":"Position B so the perpendicular bisector passes strictly through the origin or has slope −1.","ar":"عدّل إحداثيات B بحيث يكون ميل العمودي المنصف يساوي −1."}});
  _mountLab({"canvasId":"aqaasU4ExCanvas","mode":"geom_series","s0Id":"aqaasU4ExS0","s1Id":"aqaasU4ExS1","v0Id":"aqaasU4ExV0","v1Id":"aqaasU4ExV1","r0Id":"aqaasU4ExR0","r1Id":"aqaasU4ExR1","r2Id":"aqaasU4ExR2","dataBtnId":"aqaasU4ExDataBtn","dataPanelId":"aqaasU4ExDataPanel","dataDescId":"aqaasU4ExDataDesc","dataRowsId":"aqaasU4ExDataRows","prompt":{"en":"Adjust a and r so the sum to infinity S∞ equals exactly 8.","ar":"اضبط a و r لكي يساوي المجموع إلى اللانهاية S∞ العدد 8 بالضبط."}});
  _mountLab({"canvasId":"aqaasU5ExCanvas","mode":"cast_circle","s0Id":"aqaasU5ExS0","s1Id":"aqaasU5ExS1","v0Id":"aqaasU5ExV0","v1Id":"aqaasU5ExV1","r0Id":"aqaasU5ExR0","r1Id":"aqaasU5ExR1","r2Id":"aqaasU5ExR2","dataBtnId":"aqaasU5ExDataBtn","dataPanelId":"aqaasU5ExDataPanel","dataDescId":"aqaasU5ExDataDesc","dataRowsId":"aqaasU5ExDataRows","prompt":{"en":"Rotate θ into Quadrant II or III where cos θ < 0 and verify the reference angle.","ar":"أدر الزاوية إلى الربع الثاني أو الثالث حيث تكون قيمة cos سالبة."}});
  _mountLab({"canvasId":"aqaasU6ExCanvas","mode":"linear_law","s0Id":"aqaasU6ExS0","s1Id":"aqaasU6ExS1","v0Id":"aqaasU6ExV0","v1Id":"aqaasU6ExV1","r0Id":"aqaasU6ExR0","r1Id":"aqaasU6ExR1","r2Id":"aqaasU6ExR2","dataBtnId":"aqaasU6ExDataBtn","dataPanelId":"aqaasU6ExDataPanel","dataDescId":"aqaasU6ExDataDesc","dataRowsId":"aqaasU6ExDataRows","prompt":{"en":"Set k > 0 to observe exponential growth mapping to a positive-slope straight line in log space.","ar":"اجعل k > 0 لملاحظة تحوّل النمو الأسي إلى خط مستقيم بميل موجب في الفضاء اللوغاريتمي."}});
  _mountLab({"canvasId":"aqaasU7ExCanvas","mode":"tangent_normal","s0Id":"aqaasU7ExS0","s1Id":"aqaasU7ExS1","v0Id":"aqaasU7ExV0","v1Id":"aqaasU7ExV1","r0Id":"aqaasU7ExR0","r1Id":"aqaasU7ExR1","r2Id":"aqaasU7ExR2","dataBtnId":"aqaasU7ExDataBtn","dataPanelId":"aqaasU7ExDataPanel","dataDescId":"aqaasU7ExDataDesc","dataRowsId":"aqaasU7ExDataRows","prompt":{"en":"Slide x₀ near a local extremum where tangent gradient approaches 0.","ar":"حرّك x₀ نحو النقطة الحرجة حيث يقترب ميل المماس من الصفر."}});
  _mountLab({"canvasId":"aqaasU8ExCanvas","mode":"binomial","s0Id":"aqaasU8ExS0","s1Id":"aqaasU8ExS1","v0Id":"aqaasU8ExV0","v1Id":"aqaasU8ExV1","r0Id":"aqaasU8ExR0","r1Id":"aqaasU8ExR1","r2Id":"aqaasU8ExR2","dataBtnId":"aqaasU8ExDataBtn","dataPanelId":"aqaasU8ExDataPanel","dataDescId":"aqaasU8ExDataDesc","dataRowsId":"aqaasU8ExDataRows","prompt":{"en":"Adjust n and p to produce a symmetric distribution centered at mean = 5.","ar":"اضبط n و p لإنتاج توزيع متماثل متوسطه يساوي 5."}});
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_aqaasu2_mainfnCanvas', dataBtnId: 'uge_aqaasu2_mainfnDataBtn', prefix: 'uge_aqaasu2_mainfn', defaultFn: 'cubic' });
})(window.CSExplorerKit);
