/* Canvas explorers for the gmat track (GMAT Focus Edition QR + DI).
   Compiled by build.js to public/js/ex/gmat.js and loaded lazily on /gmat/ and /ar/gmat/. */
(function(K){
  "use strict";
  if(!K) return;
  var fmt=K.fmt, Plot=K.Plot, redrawAll=K.redrawAll, wireDataToggle=K.wireDataToggle, renderDataRows=K.renderDataRows, _set=K._set;
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, GRID, MUTED, PAPER, WHITE, AXIS, FONT, TEAL, ROSE, GREEN, RED;
  function _colors(){ var c=K.colors(); INK=c.INK; INDIGO=c.INDIGO; INDIGO2=c.INDIGO2; AMBER=c.AMBER; AMBER2=c.AMBER2; LINE=c.LINE; GRID=c.GRID; MUTED=c.MUTED; PAPER=c.PAPER; WHITE=c.WHITE; AXIS=c.AXIS; FONT=c.FONT; TEAL=c.TEAL; ROSE=c.ROSE; GREEN=c.GREEN; RED=c.RED; }
  _colors();
  function register(canvas, drawFn){ K.register(canvas, function(){ _colors(); return drawFn.apply(this, arguments); }); }

  /* 1. gmat-about: Section Score & Unanswered Penalty Explorer */
  (function(){
    var canvas=document.getElementById('gmatAboutCanvas'); if(!canvas) return;
    var accEl=document.getElementById('gmatAboutAcc'), leftEl=document.getElementById('gmatAboutLeft');
    var acc=parseFloat((accEl&&accEl.value)||80), left=parseInt((leftEl&&leftEl.value)||0,10);
    var view={xmin:40,xmax:100,ymin:58,ymax:92};
    wireDataToggle(document.getElementById('gmatAboutDataBtn'), document.getElementById('gmatAboutDataPanel'));
    function proj(r, u){ return Math.max(60, Math.min(90, Math.round(60 + (r - 40)*0.5 - u*2.8))); }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:34,r:14,t:12,b:22}); P.clear(); P.grid();
      P.curve(function(x){ return proj(x, 0); }, AXIS, 1.8);
      P.curve(function(x){ return proj(x, left); }, INDIGO, 2.6);
      var sc=proj(acc, left);
      P.vline(acc, AMBER2, [4,4]); P.dot(acc, sc, AMBER2, 5.5);
      _set('gmatAboutSec', String(sc));
      _set('gmatAboutPace', (45/(21-Math.min(5,left))).toFixed(2)+' min/Q');
      _set('gmatAboutPen', (left===0 ? '0 pts' : ('-'+Math.round(left*2.8)+' pts')));
      var d=document.getElementById('gmatAboutDataDesc'), r=document.getElementById('gmatAboutDataRows');
      if(d) d.textContent='Accuracy '+acc+'%, '+left+' unanswered item(s) -> projected score '+sc+' (on 60-90 scale).';
      if(r) renderDataRows(r, [['Accuracy', acc+'%'], ['Unanswered', String(left)], ['Projected Section Score', String(sc)], ['QR Optimal Pace', '2.14 min/Q']]);
    }
    function upd(){ acc=parseFloat(accEl.value); left=parseInt(leftEl.value,10); _set('gmatAboutAccV', acc+'%'); _set('gmatAboutLeftV', String(left)); redrawAll(); }
    register(canvas, draw);
    if(accEl) accEl.addEventListener('input', upd);
    if(leftEl) leftEl.addEventListener('input', upd);
  })();

  /* 2. gmat-number-properties: Units Digit Cyclicity Explorer */
  (function(){
    var canvas=document.getElementById('gmatNumPropCanvas'); if(!canvas) return;
    var bEl=document.getElementById('gmatNumBase'), eEl=document.getElementById('gmatNumExp');
    var base=parseInt((bEl&&bEl.value)||7,10), exp=parseInt((eEl&&eEl.value)||19,10);
    var view={xmin:0.5,xmax:4.5,ymin:0,ymax:10.5};
    wireDataToggle(document.getElementById('gmatNumDataBtn'), document.getElementById('gmatNumDataPanel'));
    function cyc(b){ var arr=[]; var v=b%10; for(var i=0;i<4;i++){ arr.push(v); v=(v*b)%10; } return arr; }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:30,r:14,t:12,b:22}); P.clear(); P.grid();
      var arr=cyc(base), rem=exp%4, activeIdx=(rem===0?3:rem-1);
      for(var i=0;i<4;i++){
        P.segment(i+1, 0, i+1, arr[i], i===activeIdx ? AMBER2 : INDIGO, 16);
        P.dot(i+1, arr[i], i===activeIdx ? AMBER2 : INDIGO, 5);
        P.label(i+1, arr[i]+0.55, String(arr[i]), INK, 'center');
      }
      _set('gmatNumCycle', '['+arr.join(', ')+']');
      _set('gmatNumRem', String(rem));
      _set('gmatNumUnit', String(arr[activeIdx]));
      var d=document.getElementById('gmatNumDataDesc'), r=document.getElementById('gmatNumDataRows');
      if(d) d.textContent=base+'^'+exp+' mod 10 = '+arr[activeIdx]+' (cycle ['+arr.join(', ')+'], n mod 4 = '+rem+').';
      if(r) renderDataRows(r, [['Base Digit', String(base)], ['Exponent', String(exp)], ['n mod 4', String(rem)], ['Units Digit', String(arr[activeIdx])]]);
    }
    function upd(){ base=parseInt(bEl.value,10); exp=parseInt(eEl.value,10); _set('gmatNumBaseV', String(base)); _set('gmatNumExpV', String(exp)); redrawAll(); }
    register(canvas, draw);
    if(bEl) bEl.addEventListener('input', upd);
    if(eEl) eEl.addEventListener('input', upd);
  })();

  /* 3. gmat-percents-ratios-rates: Mixture Weighted Average Balance */
  (function(){
    var canvas=document.getElementById('gmatRatesCanvas'); if(!canvas) return;
    var c1El=document.getElementById('gmatMixC1'), c2El=document.getElementById('gmatMixC2'), wEl=document.getElementById('gmatMixW');
    var c1=parseFloat((c1El&&c1El.value)||15), c2=parseFloat((c2El&&c2El.value)||75), wA=parseFloat((wEl&&wEl.value)||40);
    var view={xmin:0,xmax:100,ymin:-1.2,ymax:2.2};
    wireDataToggle(document.getElementById('gmatRatesDataBtn'), document.getElementById('gmatRatesDataPanel'));
    function gcd(a,b){ return b===0?a:gcd(b,a%b); }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:28,r:14,t:12,b:22}); P.clear(); P.grid();
      var mix=(wA*c1 + (100-wA)*c2)/100;
      P.segment(c1, 0.4, c2, 0.4, INDIGO, 4);
      P.dot(c1, 0.4, TEAL, 6); P.label(c1, 0.9, 'A '+c1+'%', TEAL, 'center');
      P.dot(c2, 0.4, INDIGO2, 6); P.label(c2, 0.9, 'B '+c2+'%', INDIGO2, 'center');
      P.dot(mix, 0.4, AMBER2, 7.5); P.label(mix, -0.4, 'Mix '+mix.toFixed(1)+'%', AMBER2, 'center');
      var g=gcd(Math.round(wA), Math.round(100-wA));
      _set('gmatMixOut', mix.toFixed(1)+'%');
      _set('gmatMixRatio', (Math.round(wA)/g)+' : '+(Math.round(100-wA)/g));
      var d=document.getElementById('gmatRatesDataDesc'), r=document.getElementById('gmatRatesDataRows');
      if(d) d.textContent='Blending '+wA+'% of '+c1+'% Solution A with '+(100-wA)+'% of '+c2+'% Solution B yields '+mix.toFixed(1)+'%.';
      if(r) renderDataRows(r, [['Solution A', c1+'% ('+wA+'% vol)'], ['Solution B', c2+'% ('+(100-wA)+'% vol)'], ['Blended Conc', mix.toFixed(1)+'%']]);
    }
    function upd(){ c1=parseFloat(c1El.value); c2=parseFloat(c2El.value); wA=parseFloat(wEl.value); _set('gmatMixC1V', c1+'%'); _set('gmatMixC2V', c2+'%'); _set('gmatMixWV', wA+'%'); redrawAll(); }
    register(canvas, draw);
    if(c1El) c1El.addEventListener('input', upd);
    if(c2El) c2El.addEventListener('input', upd);
    if(wEl) wEl.addEventListener('input', upd);
  })();

  /* 4. gmat-algebra-equations: Quadratic Vertex & Sign Explorer */
  (function(){
    var canvas=document.getElementById('gmatAlgCanvas'); if(!canvas) return;
    var bEl=document.getElementById('gmatAlgB'), cEl=document.getElementById('gmatAlgC');
    var b=parseFloat((bEl&&bEl.value)||-2), c=parseFloat((cEl&&cEl.value)||-3);
    var view={xmin:-6,xmax:6,ymin:-10,ymax:10};
    wireDataToggle(document.getElementById('gmatAlgDataBtn'), document.getElementById('gmatAlgDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:28,r:12,t:12,b:20}); P.clear(); P.grid();
      P.hline(0, AXIS, [4,4]);
      P.curve(function(x){ return x*x + b*x + c; }, INDIGO, 2.5);
      var vx=-b/2, vy=vx*vx+b*vx+c, disc=b*b-4*c;
      P.dot(vx, vy, AMBER2, 6);
      var rootsStr='No real roots';
      if(disc>=0){
        var r1=(-b-Math.sqrt(disc))/2, r2=(-b+Math.sqrt(disc))/2;
        P.dot(r1, 0, TEAL, 5); P.dot(r2, 0, TEAL, 5);
        rootsStr=r1.toFixed(2)+', '+r2.toFixed(2);
      }
      _set('gmatAlgDisc', String(disc));
      _set('gmatAlgRoots', rootsStr);
      _set('gmatAlgMin', vy.toFixed(2));
      var d=document.getElementById('gmatAlgDataDesc'), rw=document.getElementById('gmatAlgDataRows');
      if(d) d.textContent='x² + ('+b+')x + ('+c+') has discriminant '+disc+' and vertex ('+vx.toFixed(2)+', '+vy.toFixed(2)+').';
      if(rw) renderDataRows(rw, [['Discriminant', String(disc)], ['Vertex', '('+vx.toFixed(2)+', '+vy.toFixed(2)+')'], ['Roots', rootsStr]]);
    }
    function upd(){ b=parseFloat(bEl.value); c=parseFloat(cEl.value); _set('gmatAlgBV', String(b)); _set('gmatAlgCV', String(c)); redrawAll(); }
    register(canvas, draw);
    if(bEl) bEl.addEventListener('input', upd);
    if(cEl) cEl.addEventListener('input', upd);
  })();

  /* 5. gmat-functions-sequences: Universal 9-Family Explorer */
  if(window.CSMountMainFunctionsExplorer){
    window.CSMountMainFunctionsExplorer({
      canvasId:'uge_gmatfunctionssequences_mainfnCanvas',
      dataBtnId:'uge_gmatfunctionssequences_mainfnDataBtn',
      prefix:'uge_gmatfunctionssequences_mainfn',
      defaultFn:'linear'
    });
  }

  /* 6. gmat-counting-probability-stats: Two-Set Venn Overlap Explorer */
  (function(){
    var canvas=document.getElementById('gmatProbCanvas'); if(!canvas) return;
    var aEl=document.getElementById('gmatProbA'), bEl=document.getElementById('gmatProbB'), iEl=document.getElementById('gmatProbBoth');
    var nA=parseInt((aEl&&aEl.value)||52,10), nB=parseInt((bEl&&bEl.value)||44,10), nBoth=parseInt((iEl&&iEl.value)||18,10);
    var view={xmin:-4,xmax:4,ymin:-2.5,ymax:2.5,square:true};
    wireDataToggle(document.getElementById('gmatProbDataBtn'), document.getElementById('gmatProbDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:16,r:16,t:12,b:12}); P.clear();
      P.polygon([[-3.75,-2.25],[3.75,-2.25],[3.75,2.25],[-3.75,2.25]], 'rgba(148,163,184,0.07)', LINE, 1.4);
      P.label(-3.55, 1.98, 'U = 100', MUTED, 'left');
      var effBoth=Math.min(nBoth, nA, nB), union=nA+nB-effBoth, neither=Math.max(0, 100-union);
      var frac=effBoth/Math.max(1, Math.min(nA, nB)), sep=1.62-0.92*frac, rad=1.48;
      P.circle(-sep, 0.12, rad, INDIGO, 2.4, 'rgba(30,58,110,0.14)');
      P.circle(sep, 0.12, rad, TEAL, 2.4, 'rgba(13,148,136,0.14)');
      P.label(-sep-0.25, 1.85, 'Set A ('+nA+')', INDIGO, 'center');
      P.label(sep+0.25, 1.85, 'Set B ('+nB+')', TEAL, 'center');
      P.label(-sep-0.62, 0.12, 'A only: '+(nA-effBoth), INDIGO, 'center');
      P.label(0, effBoth>0 ? 0.12 : -1.32, 'A \u2229 B: '+effBoth, AMBER2, 'center');
      P.label(sep+0.62, 0.12, 'B only: '+(nB-effBoth), TEAL, 'center');
      P.label(0, -1.92, 'Neither (of 100): '+neither, MUTED, 'center');
      _set('gmatProbUnion', String(union));
      _set('gmatProbNeither', String(neither));
      _set('gmatProbCond', (nB>0?(effBoth/nB).toFixed(3):'0'));
      var d=document.getElementById('gmatProbDataDesc'), r=document.getElementById('gmatProbDataRows');
      if(d) d.textContent='|A \u222a B| = '+nA+' + '+nB+' \u2212 '+effBoth+' = '+union+'; P(A|B) = '+(nB>0?(effBoth/nB).toFixed(3):'0')+'.';
      if(r) renderDataRows(r, [['A only', String(nA-effBoth)], ['Both', String(effBoth)], ['B only', String(nB-effBoth)], ['Neither', String(neither)], ['Union', String(union)]]);
    }
    function upd(){ nA=parseInt(aEl.value,10); nB=parseInt(bEl.value,10); nBoth=parseInt(iEl.value,10); _set('gmatProbAV', String(nA)); _set('gmatProbBV', String(nB)); _set('gmatProbBothV', String(nBoth)); redrawAll(); }
    register(canvas, draw);
    if(aEl) aEl.addEventListener('input', upd);
    if(bEl) bEl.addEventListener('input', upd);
    if(iEl) iEl.addEventListener('input', upd);
  })();

  /* 7. gmat-data-sufficiency: DS Constraint Intersection Explorer */
  (function(){
    var canvas=document.getElementById('gmatDsCanvas'); if(!canvas) return;
    var s1El=document.getElementById('gmatDsS1'), s2El=document.getElementById('gmatDsS2');
    var s1=parseInt((s1El&&s1El.value)||5,10), s2=parseInt((s2El&&s2El.value)||3,10);
    var view={xmin:0,xmax:9,ymin:0,ymax:3};
    wireDataToggle(document.getElementById('gmatDsDataBtn'), document.getElementById('gmatDsDataPanel'));
    function isPrime(n){ if(n<2) return false; for(var i=2;i*i<=n;i++) if(n%i===0) return false; return true; }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:20,r:16,t:14,b:20}); P.clear(); P.grid();
      var matches=[];
      for(var x=1;x<=8;x++){
        var inS1=(x<=s1), inS2=(x>=s2 && isPrime(x));
        var both=inS1 && inS2;
        if(both) matches.push(x);
        P.dot(x, 1.5, both ? AMBER2 : (inS1 ? INDIGO : LINE), both ? 8 : 5);
        P.label(x, 0.9, String(x), INK, 'center');
      }
      var verdict = matches.length===1 ? 'Together Sufficient' : (matches.length>1 ? 'Together Insufficient ('+matches.length+')' : 'Empty / Contradiction');
      _set('gmatDsVerdict', verdict);
      _set('gmatDsSet', '{'+matches.join(', ')+'}');
      var d=document.getElementById('gmatDsDataDesc'), r=document.getElementById('gmatDsDataRows');
      if(d) d.textContent='Integers <= '+s1+' intersecting primes >= '+s2+' yield {'+matches.join(', ')+'}. Verdict: '+verdict+'.';
      if(r) renderDataRows(r, [['Stmt (1): n <=', String(s1)], ['Stmt (2): Prime >=', String(s2)], ['Valid Set', '{'+matches.join(', ')+'}'], ['Verdict', verdict]]);
    }
    function upd(){ s1=parseInt(s1El.value,10); s2=parseInt(s2El.value,10); _set('gmatDsS1V', String(s1)); _set('gmatDsS2V', String(s2)); redrawAll(); }
    register(canvas, draw);
    if(s1El) s1El.addEventListener('input', upd);
    if(s2El) s2El.addEventListener('input', upd);
  })();

  /* 8. gmat-table-graphics-di: Scatterplot Trendline & Residual Explorer */
  (function(){
    var canvas=document.getElementById('gmatDiTableCanvas'); if(!canvas) return;
    var mEl=document.getElementById('gmatDiSlope'), xEl=document.getElementById('gmatDiPt');
    var sl=parseFloat((mEl&&mEl.value)||2.5), xP=parseFloat((xEl&&xEl.value)||30);
    var view={xmin:0,xmax:60,ymin:0,ymax:170};
    var pts=[[10,42],[20,65],[30,95],[40,112],[50,148]];
    wireDataToggle(document.getElementById('gmatDiDataBtn'), document.getElementById('gmatDiDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:14,t:12,b:22}); P.clear(); P.grid();
      var yObs=95;
      for(var i=0;i<pts.length;i++){
        P.dot(pts[i][0], pts[i][1], pts[i][0]===xP?AMBER2:INDIGO, 5.5);
        if(pts[i][0]===xP) yObs=pts[i][1];
      }
      P.curve(function(x){ return sl*x + 15; }, TEAL, 2.3);
      var yHat=sl*xP + 15, res=yObs - yHat;
      P.segment(xP, yHat, xP, yObs, ROSE, 2.2);
      _set('gmatDiPred', yHat.toFixed(1));
      _set('gmatDiResid', (res>=0?'+':'')+res.toFixed(1));
      var d=document.getElementById('gmatDiDataDesc'), r=document.getElementById('gmatDiDataRows');
      if(d) d.textContent='Trend y = '+sl+'x + 15 at x = '+xP+': observed '+yObs+', predicted '+yHat.toFixed(1)+', residual '+(res>=0?'+':'')+res.toFixed(1)+'.';
      if(r) renderDataRows(r, [['Slope', sl.toFixed(2)], ['x Selected', String(xP)], ['Predicted', yHat.toFixed(1)], ['Residual', (res>=0?'+':'')+res.toFixed(1)]]);
    }
    function upd(){ sl=parseFloat(mEl.value); xP=parseFloat(xEl.value); _set('gmatDiSlopeV', sl.toFixed(2)); _set('gmatDiPtV', String(xP)); redrawAll(); }
    register(canvas, draw);
    if(mEl) mEl.addEventListener('input', upd);
    if(xEl) xEl.addEventListener('input', upd);
  })();

  /* 9. gmat-two-part-msr: Break-Even Cost Curve Solver */
  (function(){
    var canvas=document.getElementById('gmatTpaCanvas'); if(!canvas) return;
    var fEl=document.getElementById('gmatTpaFixed'), uEl=document.getElementById('gmatTpaUnit');
    var df=parseFloat((fEl&&fEl.value)||600), dc=parseFloat((uEl&&uEl.value)||6);
    var view={xmin:0,xmax:220,ymin:0,ymax:5500};
    wireDataToggle(document.getElementById('gmatTpaDataBtn'), document.getElementById('gmatTpaDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:38,r:14,t:12,b:22}); P.clear(); P.grid();
      var baseF=600, baseC=24;
      P.curve(function(q){ return (baseF+df) + (baseC-dc)*q; }, INDIGO, 2.4);
      P.curve(function(q){ return baseF + baseC*q; }, TEAL, 2.4);
      var qBe=df/dc, costBe=baseF + baseC*qBe;
      if(qBe<=220) P.dot(qBe, costBe, AMBER2, 6);
      var gain150=dc*150 - df;
      _set('gmatTpaBe', qBe.toFixed(0)+' units');
      _set('gmatTpaGain', (gain150>=0?'+$':'-$')+Math.abs(Math.round(gain150)));
      var d=document.getElementById('gmatTpaDataDesc'), r=document.getElementById('gmatTpaDataRows');
      if(d) d.textContent='Fixed delta $'+df+' / Unit saving $'+dc+' -> break-even at '+qBe.toFixed(0)+' units.';
      if(r) renderDataRows(r, [['Fixed Delta', '$'+df], ['Unit Saving', '$'+dc], ['Break-Even Units', qBe.toFixed(0)], ['Net @ 150', (gain150>=0?'+$':'-$')+Math.abs(Math.round(gain150))]]);
    }
    function upd(){ df=parseFloat(fEl.value); dc=parseFloat(uEl.value); _set('gmatTpaFixedV', '$'+df); _set('gmatTpaUnitV', '$'+dc); redrawAll(); }
    register(canvas, draw);
    if(fEl) fEl.addEventListener('input', upd);
    if(uEl) uEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
