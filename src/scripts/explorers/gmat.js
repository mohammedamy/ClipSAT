/* Canvas explorers for the gmat track (GMAT Focus Edition Quantitative Reasoning).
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

  /* 7. gmat-exponents-roots: Exponential Common-Base & Prime Factor Reduction */
  (function(){
    var canvas=document.getElementById('gmatExpCanvas'); if(!canvas) return;
    var bEl=document.getElementById('gmatExpBase'), nEl=document.getElementById('gmatExpPow');
    var base=parseInt((bEl&&bEl.value)||3,10), nMin=parseInt((nEl&&nEl.value)||3,10);
    var view={xmin:-0.5,xmax:3.5,ymin:0,ymax:1600};
    wireDataToggle(document.getElementById('gmatExpDataBtn'), document.getElementById('gmatExpDataPanel'));
    function draw(ctx,w,ht){
      var mult=1 + base + base*base;
      var t0=Math.pow(base, nMin), t1=t0*base, t2=t1*base, tot=t0*mult;
      var topY=Math.max(50, Math.ceil(tot*1.12));
      view.ymax=topY;
      var P=new Plot(ctx,w,ht,view,{l:38,r:14,t:12,b:24}); P.clear(); P.grid();
      var vals=[t0, t1, t2, tot];
      var lbls=['b^n', 'b^(n+1)', 'b^(n+2)', 'Sum'];
      for(var i=0;i<4;i++){
        P.segment(i, 0, i, vals[i], i===3 ? AMBER2 : INDIGO, 18);
        P.label(i, vals[i]+topY*0.03, String(vals[i]), INK, 'center');
        P.label(i, -topY*0.04, lbls[i], MUTED, 'center');
      }
      _set('gmatExpMult', String(mult));
      _set('gmatExpVal', String(tot));
      var d=document.getElementById('gmatExpDataDesc'), r=document.getElementById('gmatExpDataRows');
      if(d) d.textContent=base+'^'+nMin+'(1+'+base+'+'+base+'^2) = '+t0+' x '+mult+' = '+tot+'.';
      if(r) renderDataRows(r, [['Base^MinPow', base+'^'+nMin+' = '+t0], ['Bracket Multiplier', String(mult)], ['Exact Sum', String(tot)]]);
    }
    function upd(){ base=parseInt(bEl.value,10); nMin=parseInt(nEl.value,10); _set('gmatExpBaseV', String(base)); _set('gmatExpPowV', String(nMin)); redrawAll(); }
    register(canvas, draw);
    if(bEl) bEl.addEventListener('input', upd);
    if(nEl) nEl.addEventListener('input', upd);
  })();

  /* 8. gmat-inequalities-abs: Absolute-Value Distance & Integer Lattice Interval */
  (function(){
    var canvas=document.getElementById('gmatIneqCanvas'); if(!canvas) return;
    var cEl=document.getElementById('gmatIneqC'), rEl=document.getElementById('gmatIneqR');
    var cVal=parseInt((cEl&&cEl.value)||1,10), rVal=parseInt((rEl&&rEl.value)||3,10);
    var view={xmin:-11,xmax:13,ymin:0,ymax:3};
    wireDataToggle(document.getElementById('gmatIneqDataBtn'), document.getElementById('gmatIneqDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:24,r:14,t:12,b:22}); P.clear(); P.grid();
      var lo=cVal-rVal, hi=cVal+rVal;
      P.segment(-10, 1.5, 12, 1.5, LINE, 2);
      P.segment(lo, 1.5, hi, 1.5, INDIGO, 7);
      for(var x=lo;x<=hi;x++){
        P.dot(x, 1.5, (x===lo||x===hi)?AMBER2:TEAL, (x===lo||x===hi)?6.5:4.5);
      }
      P.dot(cVal, 1.5, ROSE, 5.5);
      P.label(lo, 2.15, String(lo), AMBER2, 'center');
      P.label(cVal, 0.85, 'c='+cVal, ROSE, 'center');
      P.label(hi, 2.15, String(hi), AMBER2, 'center');
      _set('gmatIneqInt', '['+lo+', '+hi+']');
      _set('gmatIneqCnt', (2*rVal+1)+' / '+(2*rVal-1));
      var d=document.getElementById('gmatIneqDataDesc'), r=document.getElementById('gmatIneqDataRows');
      if(d) d.textContent='|x - ('+cVal+')| <= '+rVal+' spans ['+lo+', '+hi+'] enclosing '+(2*rVal+1)+' closed ('+(2*rVal-1)+' open) integers.';
      if(r) renderDataRows(r, [['Center c', String(cVal)], ['Radius r', String(rVal)], ['Interval', '['+lo+', '+hi+']'], ['Closed / Open Ints', (2*rVal+1)+' / '+(2*rVal-1)]]);
    }
    function upd(){ cVal=parseInt(cEl.value,10); rVal=parseInt(rEl.value,10); _set('gmatIneqCV', String(cVal)); _set('gmatIneqRV', String(rVal)); redrawAll(); }
    register(canvas, draw);
    if(cEl) cEl.addEventListener('input', upd);
    if(rEl) rEl.addEventListener('input', upd);
  })();

  /* 9. gmat-word-problems-sets: Overlapping Matrix & Venn Balance (Total = 100) */
  (function(){
    var canvas=document.getElementById('gmatSetsCanvas'); if(!canvas) return;
    var aEl=document.getElementById('gmatSetsA'), bEl=document.getElementById('gmatSetsB'), oEl=document.getElementById('gmatSetsOut');
    var nA=parseInt((aEl&&aEl.value)||48,10), nB=parseInt((bEl&&bEl.value)||44,10), nOut=parseInt((oEl&&oEl.value)||24,10);
    var view={xmin:-0.5,xmax:3.5,ymin:0,ymax:85};
    wireDataToggle(document.getElementById('gmatSetsDataBtn'), document.getElementById('gmatSetsDataPanel'));
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:14,t:12,b:24}); P.clear(); P.grid();
      var both=Math.max(0, Math.min(nA, nB, nA+nB+nOut-100));
      var onlyA=Math.max(0, nA-both), onlyB=Math.max(0, nB-both), onlyOne=onlyA+onlyB;
      var vals=[onlyA, both, onlyB, nOut];
      var lbls=['Only A', 'Both', 'Only B', 'Neither'];
      var cols=[INDIGO, AMBER2, TEAL, MUTED];
      for(var i=0;i<4;i++){
        P.segment(i, 0, i, vals[i], cols[i], 20);
        P.label(i, vals[i]+3, String(vals[i]), INK, 'center');
        P.label(i, -4.5, lbls[i], MUTED, 'center');
      }
      _set('gmatSetsBoth', String(both));
      _set('gmatSetsOnlyOne', String(onlyOne));
      var d=document.getElementById('gmatSetsDataDesc'), r=document.getElementById('gmatSetsDataRows');
      if(d) d.textContent='Of 100 members: Only A='+onlyA+', Both='+both+', Only B='+onlyB+', Neither='+nOut+'.';
      if(r) renderDataRows(r, [['Only A', String(onlyA)], ['Intersection', String(both)], ['Only B', String(onlyB)], ['Exactly One Set', String(onlyOne)], ['Neither', String(nOut)]]);
    }
    function upd(){ nA=parseInt(aEl.value,10); nB=parseInt(bEl.value,10); nOut=parseInt(oEl.value,10); _set('gmatSetsAV', String(nA)); _set('gmatSetsBV', String(nB)); _set('gmatSetsOutV', String(nOut)); redrawAll(); }
    register(canvas, draw);
    if(aEl) aEl.addEventListener('input', upd);
    if(bEl) bEl.addEventListener('input', upd);
    if(oEl) oEl.addEventListener('input', upd);
  })();
})(window.CSExplorerKit);
