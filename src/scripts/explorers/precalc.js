/* Canvas explorers for the precalc track (Plan 5 Phase 5.015, ADR 0039).
   Moved verbatim out of modules/02-core-app.js. build.js minifies this file to
   public/js/ex/precalc.js, which base.njk loads only on the precalc page, right after
   engine.js. The shared helpers come from window.CSExplorerKit (end of 02). The
   plot colours follow the theme, so they are re-read before every draw. */
(function(K){
  "use strict";
  if(!K) return;
  var makeDraggable=K.makeDraggable, attachChallenge=K.attachChallenge, fmt=K.fmt, Plot=K.Plot, redrawAll=K.redrawAll, wireDataToggle=K.wireDataToggle, renderDataRows=K.renderDataRows, dfdx=K.dfdx, integrate=K.integrate, arrow=K.arrow, _deg=K._deg, _fitView=K._fitView, _clip=K._clip, _set=K._set, _slider=K._slider, _num=K._num;
  var INK, INDIGO, INDIGO2, AMBER, AMBER2, LINE, GRID, MUTED, PAPER, WHITE, AXIS, FONT, TEAL, ROSE, GREEN, RED, PURPLE, SLATE;
  function _colors(){ var c=K.colors(); INK=c.INK; INDIGO=c.INDIGO; INDIGO2=c.INDIGO2; AMBER=c.AMBER; AMBER2=c.AMBER2; LINE=c.LINE; GRID=c.GRID; MUTED=c.MUTED; PAPER=c.PAPER; WHITE=c.WHITE; AXIS=c.AXIS; FONT=c.FONT; TEAL=c.TEAL; ROSE=c.ROSE; GREEN=c.GREEN; RED=c.RED; PURPLE=c.PURPLE; SLATE=c.SLATE; }
  _colors();
  function register(canvas, drawFn){ K.register(canvas, function(){ _colors(); return drawFn.apply(this, arguments); }); }

  /* ══════════════════════════════════════════════════════════════════
     PRECALC — Pillar 2 MVP roadmap item: "retrofit the tracks with zero
     canvas explorers ... with at least 3 each." Precalc had none; these
     three reuse the same shared Plot/register/redrawAll helpers as every
     other track's explorers above, guarded by `if(!canvas) return` so
     they're inert on every page that isn't the Precalc track.
     ══════════════════════════════════════════════════════════════════ */

  /* PRECALC CH 2 — the unit circle: P = (cos θ, sin θ) traced live */
  (function(){
    var canvas=document.getElementById('ucCanvas'); if(!canvas) return;
    var view={xmin:-1.6,xmax:1.6,ymin:-1.1,ymax:1.1,square:true};
    var thetaDeg=40;
    var dataBtn=document.getElementById('ucDataBtn'), dataPanel=document.getElementById('ucDataPanel'),
        dataDesc=document.getElementById('ucDataDesc'), dataRows=document.getElementById('ucDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(cx,cy,tanv,secv,cscv,cotv,quad){
      if(!dataDesc) return;
      dataDesc.textContent='Point on the unit circle at θ = '+thetaDeg+'°, coordinates ('+fmt(cx,3)+', '+fmt(cy,3)+'), quadrant '+quad+'.';
      renderDataRows(dataRows,[
        ['θ',thetaDeg+'°'],
        ['x = cos θ',fmt(cx,3)],
        ['y = sin θ',fmt(cy,3)],
        ['tan θ',isNaN(tanv)?'undefined':fmt(tanv,3)],
        ['sec θ = 1/cos θ',isNaN(secv)?'undefined':fmt(secv,3)],
        ['csc θ = 1/sin θ',isNaN(cscv)?'undefined':fmt(cscv,3)],
        ['cot θ = cos θ/sin θ',isNaN(cotv)?'undefined':fmt(cotv,3)],
        ['quadrant',quad]
      ]);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:26,r:10,t:10,b:20}); P.clear();
      var c=P.ctx, N=120, i, a, px, py;
      c.beginPath();
      for(i=0;i<=N;i++){ a=2*Math.PI*i/N; px=P.X(Math.cos(a)); py=P.Y(Math.sin(a)); if(i===0) c.moveTo(px,py); else c.lineTo(px,py); }
      c.closePath(); c.lineWidth=1.4; c.strokeStyle=LINE; c.stroke();
      c.strokeStyle=AXIS; c.lineWidth=1;
      c.beginPath(); c.moveTo(P.X(view.xmin),P.Y(0)); c.lineTo(P.X(view.xmax),P.Y(0)); c.stroke();
      c.beginPath(); c.moveTo(P.X(0),P.Y(view.ymin)); c.lineTo(P.X(0),P.Y(view.ymax)); c.stroke();
      var theta=thetaDeg*Math.PI/180, cx=Math.cos(theta), cy=Math.sin(theta);
      P.segment(0,0,cx,0,INDIGO,3);
      P.segment(cx,0,cx,cy,AMBER2,2.4,[4,3]);
      P.segment(0,0,cx,cy,INK,2);
      P.dot(cx,cy,INK,5.5);
      _set('ucCos', fmt(cx,3));
      _set('ucSin', fmt(cy,3));
      var tanv = Math.abs(cx)<1e-6 ? NaN : cy/cx;
      var secv = Math.abs(cx)<1e-6 ? NaN : 1/cx;
      var cscv = Math.abs(cy)<1e-6 ? NaN : 1/cy;
      var cotv = Math.abs(cy)<1e-6 ? NaN : cx/cy;
      _set('ucTan', isNaN(tanv) ? 'undefined' : fmt(tanv,3));
      _set('ucSec', isNaN(secv) ? 'undefined' : fmt(secv,3));
      _set('ucCsc', isNaN(cscv) ? 'undefined' : fmt(cscv,3));
      _set('ucCot', isNaN(cotv) ? 'undefined' : fmt(cotv,3));
      var d=((thetaDeg%360)+360)%360;
      var quad = (d%90===0) ? '—' : ['I','II','III','IV'][Math.floor(d/90)];
      _set('ucQuad', quad);
      updateDataView(cx,cy,tanv,secv,cscv,cotv,quad);
    }
    register(canvas,draw);
    var s=document.getElementById('ucT');
    function upd(){ thetaDeg=parseInt(s.value,10); document.getElementById('ucTlab').textContent=thetaDeg+'°'; redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* PRECALC CH 3 — eccentricity: one focus-distance parameter e sweeps
     circle → ellipse → parabola → hyperbola, same a=3 throughout. */
  (function(){
    var canvas=document.getElementById('pcConicCanvas'); if(!canvas) return;
    var view={xmin:-8.7,xmax:8.7,ymin:-6,ymax:6,square:true};
    var A=3, e=0;
    var dataBtn=document.getElementById('pcConicDataBtn'), dataPanel=document.getElementById('pcConicDataPanel'),
        dataDesc=document.getElementById('pcConicDataDesc'), dataRows=document.getElementById('pcConicDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(shape,cVal){
      if(!dataDesc) return;
      dataDesc.textContent='Eccentricity e = '+fmt(e,2)+' → '+shape+'. '+(shape==='parabola'?'Focal length p':'Focus distance c')+' = '+fmt(cVal,3)+'.';
      var rows=[], i, t;
      if(shape==='hyperbola'){
        var b2=A*Math.sqrt(e*e-1), Tmax=1.35;
        for(i=0;i<6;i++){ t=-Tmax+2*Tmax*i/5; rows.push([fmt(A*Math.cosh(t)),fmt(b2*Math.sinh(t))]); }
        for(i=0;i<6;i++){ t=-Tmax+2*Tmax*i/5; rows.push([fmt(-A*Math.cosh(t)),fmt(b2*Math.sinh(t))]); }
      } else if(shape==='parabola'){
        var p=A/2;
        for(i=0;i<9;i++){ var x=-6+12*i/8; rows.push([fmt(x),fmt((x*x)/(4*p))]); }
      } else {
        var b=A*Math.sqrt(Math.max(1e-6,1-e*e));
        for(i=0;i<12;i++){ t=i/12*2*Math.PI; rows.push([fmt(A*Math.cos(t)),fmt(b*Math.sin(t))]); }
      }
      renderDataRows(dataRows,rows);
    }
    function clipRect(P){
      var c=P.ctx; c.save(); c.beginPath();
      c.rect(P.pad.l,P.pad.t,P.w-P.pad.l-P.pad.r,P.h-P.pad.t-P.pad.b); c.clip();
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:12,b:24}); P.clear(); P.grid();
      var c=P.ctx, i, N=200, t, cLab=document.getElementById('cnCLab');
      if(e<0.985){
        var b=A*Math.sqrt(Math.max(1e-6,1-e*e));
        clipRect(P); c.beginPath();
        for(i=0;i<=N;i++){ t=2*Math.PI*i/N; var ex=P.X(A*Math.cos(t)), ey=P.Y(b*Math.sin(t)); if(i===0) c.moveTo(ex,ey); else c.lineTo(ex,ey); }
        c.closePath(); c.lineWidth=2.6; c.strokeStyle=INDIGO; c.stroke(); c.restore();
        var cc=A*e;
        if(cLab) cLab.textContent='c (focus distance)';
        if(cc>0.05){ P.dot(cc,0,AMBER2,4); P.dot(-cc,0,AMBER2,4); }
        var shapeLbl = e<0.02 ? 'circle' : 'ellipse';
        document.getElementById('cnShape').textContent = shapeLbl;
        document.getElementById('cnC').textContent=fmt(cc,3);
        updateDataView(shapeLbl,cc);
      } else if(e>1.015){
        var b2=A*Math.sqrt(e*e-1), Tmax=1.35;
        clipRect(P);
        c.beginPath();
        for(i=0;i<=N;i++){ t=-Tmax+2*Tmax*i/N; var hx=P.X(A*Math.cosh(t)), hy=P.Y(b2*Math.sinh(t)); if(i===0) c.moveTo(hx,hy); else c.lineTo(hx,hy); }
        c.lineWidth=2.6; c.strokeStyle=INDIGO; c.stroke();
        c.beginPath();
        for(i=0;i<=N;i++){ t=-Tmax+2*Tmax*i/N; var hx2=P.X(-A*Math.cosh(t)), hy2=P.Y(b2*Math.sinh(t)); if(i===0) c.moveTo(hx2,hy2); else c.lineTo(hx2,hy2); }
        c.stroke(); c.restore();
        P.segment(view.xmin,(b2/A)*view.xmin,view.xmax,(b2/A)*view.xmax,AXIS,1.2,[4,4]);
        P.segment(view.xmin,-(b2/A)*view.xmin,view.xmax,-(b2/A)*view.xmax,AXIS,1.2,[4,4]);
        var cc2=A*e;
        if(cLab) cLab.textContent='c (focus distance)';
        P.dot(cc2,0,AMBER2,4); P.dot(-cc2,0,AMBER2,4);
        document.getElementById('cnShape').textContent='hyperbola';
        document.getElementById('cnC').textContent=fmt(cc2,3);
        updateDataView('hyperbola',cc2);
      } else {
        var p=A/2;
        P.curve(function(x){ return (x*x)/(4*p); }, INDIGO, 2.6);
        P.dot(0,p,AMBER2,4);
        if(cLab) cLab.textContent='p (focal length)';
        document.getElementById('cnShape').textContent='parabola';
        document.getElementById('cnC').textContent=fmt(p,3);
        updateDataView('parabola',p);
      }
    }
    register(canvas,draw);
    var s=document.getElementById('cnE');
    function upd(){ e=parseInt(s.value,10)/100; document.getElementById('cnELab').textContent=fmt(e,2); redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* PRECALC CH 6 — exponential growth & decay, P(t) = P0 e^{rt} */
  (function(){
    var canvas=document.getElementById('pcGdCanvas'); if(!canvas) return;
    var view={xmin:0,xmax:18,ymin:0,ymax:6};
    var r=0.08;
    var dataBtn=document.getElementById('pcGdDataBtn'), dataPanel=document.getElementById('pcGdDataPanel'),
        dataDesc=document.getElementById('pcGdDataDesc'), dataRows=document.getElementById('pcGdDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(f,model){
      if(!dataDesc) return;
      var desc='P(t) = e^('+fmt(r,3)+'t), rate r = '+(r>=0?'+':'')+fmt(r*100,1)+'% ('+model+'). P(10) = '+fmt(f(10),3)+'.';
      if(Math.abs(r)>=0.001){ desc += r>0 ? ' Doubling time = '+fmt(Math.LN2/r,2)+'.' : ' Half-life = '+fmt(Math.LN2/-r,2)+'.'; }
      dataDesc.textContent=desc;
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var t=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(t),fmt(f(t))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:28,r:12,t:12,b:24}); P.clear(); P.grid();
      var f=function(t){ return Math.exp(r*t); };
      P.curve(f, INDIGO, 2.6);
      P.segment(view.xmin,1,view.xmax,1,AXIS,1,[3,3]);
      P.dot(0,1,INK,4.5);
      document.getElementById('gdP10').textContent=fmt(f(10),3);
      var model = r>0.001?'growth': r<-0.001?'decay':'constant';
      document.getElementById('gdModel').textContent = model;
      var lab=document.getElementById('gdDblLab'), val=document.getElementById('gdDbl');
      if(lab&&val){
        if(Math.abs(r)<0.001){ lab.textContent='—'; val.textContent='—'; }
        else if(r>0){ lab.textContent='doubling time'; val.textContent=fmt(Math.LN2/r,2); }
        else { lab.textContent='half-life'; val.textContent=fmt(Math.LN2/-r,2); }
      }
      updateDataView(f,model);
    }
    register(canvas,draw);
    var s=document.getElementById('gdR');
    function upd(){ r=parseFloat(s.value)/100; document.getElementById('gdRlab').textContent=(r>=0?'+':'')+fmt(r*100,1)+'%'; redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* PC CH 1 (pc-trig) — SSA ambiguous case, Law of Sines box. A sits at
     the origin, side b runs from A to C at angle A, and a circle of
     radius a about C meets the base ray y=0, x>0 in the possible B's.
     Default a=6, b=8, A=30° = Worked Example 1.3 (two triangles). */
  (function(){
    var canvas=document.getElementById('pcSsaCanvas'); if(!canvas) return;
    var a=6, b=8, A=30;
    wireDataToggle(document.getElementById('pcSsaDataBtn'),document.getElementById('pcSsaDataPanel'));
    function solve(){
      var Ar=A*Math.PI/180, cx=b*Math.cos(Ar), cy=b*Math.sin(Ar), disc=a*a-cy*cy, xs=[];
      if(disc>=-1e-9){
        var s=Math.sqrt(Math.max(0,disc));
        [cx+s, cx-s].forEach(function(x){
          if(x>1e-6 && !xs.some(function(y){ return Math.abs(y-x)<1e-6; })) xs.push(x);
        });
      }
      var tris=xs.map(function(x){
        var B=_deg(Math.atan2(cy, cx-x)); B=180-B;          /* interior angle at B between BA=(−x,0) and BC */
        return {x:x, B:B, C:180-A-B, c:x};
      });
      return {cx:cx, cy:cy, h:cy, tris:tris};
    }
    function draw(ctx,w,h){
      var S=solve(), pad={l:30,r:12,t:14,b:26};
      var view=_fitView(Math.min(-1,S.cx-1.5), Math.max(S.cx+a, b, 4)+1.5, -1.5, S.cy+Math.max(2,Math.min(a,S.cy)), w,h,pad);
      var P=new Plot(ctx,w,h,view,pad); P.clear(); P.grid();
      var c=P.ctx;
      /* circle of radius a about C */
      _clip(P,function(){ c.beginPath(); c.arc(P.X(S.cx),P.Y(S.cy),Math.abs(P.X(a)-P.X(0)),0,2*Math.PI);
        c.setLineDash([5,4]); c.strokeStyle=MUTED; c.lineWidth=1.3; c.stroke(); });
      /* height b sin A */
      P.segment(S.cx,S.cy,S.cx,0,AXIS,1.2,[3,3]);
      var cols=[INDIGO,AMBER2];
      S.tris.forEach(function(T,i){
        c.save(); c.beginPath(); c.moveTo(P.X(0),P.Y(0)); c.lineTo(P.X(S.cx),P.Y(S.cy)); c.lineTo(P.X(T.x),P.Y(0)); c.closePath();
        c.fillStyle = i===0 ? 'rgba(30,58,110,.13)' : 'rgba(200,144,42,.16)'; c.fill(); c.restore();
        P.segment(S.cx,S.cy,T.x,0,cols[i],2.4);
        P.dot(T.x,0,cols[i],5);
      });
      P.segment(0,0,S.cx,S.cy,INK,2.4);
      P.dot(0,0,INK,4); P.dot(S.cx,S.cy,INK,4);
      c.font=FONT; c.fillStyle=INK; c.textAlign='left'; c.textBaseline='bottom';
      c.fillText('A',P.X(0)+6,P.Y(0)-4); c.fillText('C',P.X(S.cx)+6,P.Y(S.cy)-4);
      S.tris.forEach(function(T,i){ c.fillStyle=cols[i]; c.fillText('B'+(i+1),P.X(T.x)+4,P.Y(0)-6); });
      var n=S.tris.length;
      _set('pcSsaH',fmt(S.h,3));
      _set('pcSsaCount', n===1 && Math.abs(a-S.h)<1e-9 ? '1 (right triangle)' : String(n));
      _set('pcSsaB1', n>0 ? fmt(S.tris[0].B,1)+'°, '+fmt(S.tris[0].C,1)+'°' : '—');
      _set('pcSsaB2', n>1 ? fmt(S.tris[1].B,1)+'°, '+fmt(S.tris[1].C,1)+'°' : '—');
      var desc=document.getElementById('pcSsaDataDesc');
      if(desc) desc.textContent='Given a = '+fmt(a,1)+', b = '+fmt(b,1)+', A = '+A+'°. The height from C to the base is b sin A = '+fmt(S.h,3)+'. '
        +(n===0 ? 'Since a < b sin A, side a cannot reach the base: no triangle.'
          : n===1 ? 'Exactly one triangle: B = '+fmt(S.tris[0].B,1)+'°, C = '+fmt(S.tris[0].C,1)+'°.'
          : 'Since b sin A < a < b, two triangles: B = '+fmt(S.tris[0].B,1)+'° or '+fmt(S.tris[1].B,1)+'°.');
      var rows=[['a, b, A',fmt(a,1)+', '+fmt(b,1)+', '+A+'°'],['b sin A',fmt(S.h,3)],['triangles',String(n)]];
      S.tris.forEach(function(T,i){ rows.push(['triangle '+(i+1)+': B, C, c', fmt(T.B,1)+'°, '+fmt(T.C,1)+'°, '+fmt(T.c,2)]); });
      renderDataRows(document.getElementById('pcSsaDataRows'),rows);
    }
    register(canvas,draw);
    function upd(){
      a=parseFloat(sa.value); b=parseFloat(sb.value); A=parseInt(sA.value,10);
      _set('pcSsaAV',fmt(a,1)); _set('pcSsaBV',fmt(b,1)); _set('pcSsaAngV',A+'°');
      redrawAll();
    }
    var sa=_slider('pcSsaA',upd), sb=_slider('pcSsaB',upd), sA=_slider('pcSsaAng',upd);
    upd();
  })();

  /* PC CH 5 (pc-polar) — limaçon r = a + b cos θ, Common polar curves
     table. Default a=b=2 = Worked Example 5.3's cardioid. */
  (function(){
    var canvas=document.getElementById('pcLimaconCanvas'); if(!canvas) return;
    var a=2, b=2, T=360;
    wireDataToggle(document.getElementById('pcLimaconDataBtn'),document.getElementById('pcLimaconDataPanel'));
    function r(t){ return a+b*Math.cos(t); }
    function shape(){
      if(b===0) return a===0 ? 'the pole only' : 'circle (b = 0)';
      if(a===0) return 'circle through the pole (a = 0)';
      if(a===b) return 'cardioid (a = b)';
      return a<b ? 'limaçon with inner loop (a < b)' : 'limaçon, no loop (a > b)';
    }
    function draw(ctx,w,h){
      var M=Math.max(a+b,1)*1.1, pad={l:30,r:12,t:14,b:26};
      var P=new Plot(ctx,w,h,_fitView(-M,M,-M,M,w,h,pad),pad); P.clear(); P.grid();
      var c=P.ctx, Tr=T*Math.PI/180, N=Math.max(2,Math.round(T/1.5));
      /* full curve faint, traced part bold */
      [[2*Math.PI,LINE,1.4],[Tr,INDIGO,2.6]].forEach(function(spec){
        c.save(); c.beginPath();
        for(var i=0;i<=N;i++){ var t=spec[0]*i/N, rr=r(t), X=P.X(rr*Math.cos(t)), Y=P.Y(rr*Math.sin(t)); if(i) c.lineTo(X,Y); else c.moveTo(X,Y); }
        c.strokeStyle=spec[1]; c.lineWidth=spec[2]; c.lineJoin='round'; c.stroke(); c.restore();
      });
      var rp=r(Tr), px=rp*Math.cos(Tr), py=rp*Math.sin(Tr);
      P.segment(0,0,px,py,AMBER2,1.6,[4,3]);
      P.dot(px,py,AMBER2,5);
      _set('pcLimType',shape());
      _set('pcLimMax',fmt(a+b,2));
      _set('pcLimMin',fmt(a-b,2)+(a-b<0?' (negative: inner loop)':''));
      _set('pcLimPt','('+fmt(rp,2)+', '+T+'°)');
      var desc=document.getElementById('pcLimaconDataDesc');
      if(desc) desc.textContent='r = '+fmt(a,1)+' + '+fmt(b,1)+' cos θ: '+shape()+'. Largest r is a + b = '+fmt(a+b,2)+' at θ = 0; at θ = π, r = a − b = '+fmt(a-b,2)+'. The curve is symmetric about the polar axis because cos(−θ) = cos θ.';
      var rows=[]; [0,45,90,135,180,225,270,315].forEach(function(d){ var t=d*Math.PI/180, rr=r(t); rows.push([d+'°',fmt(rr,3),'('+fmt(rr*Math.cos(t),2)+', '+fmt(rr*Math.sin(t),2)+')']); });
      renderDataRows(document.getElementById('pcLimaconDataRows'),rows);
    }
    register(canvas,draw);
    function upd(){
      a=parseFloat(sa.value); b=parseFloat(sb.value); T=parseInt(st.value,10);
      _set('pcLimAV',fmt(a,1)); _set('pcLimBV',fmt(b,1)); _set('pcLimTV',T+'°');
      redrawAll();
    }
    var sa=_slider('pcLimA',upd), sb=_slider('pcLimB',upd), st=_slider('pcLimT',upd);
    upd();
  })();

  /* PC CH 7 (pc-rational) — f(x) = a(x−z)(x−h)/((x−v)(x−h)), Asymptotes
     and holes box. Default a=2, z=2, v=3, h=−2 = Worked Example 7.1. */
  (function(){
    var canvas=document.getElementById('pcRatCanvas'); if(!canvas) return;
    var k=2, z=2, v=3, hh=-2;
    wireDataToggle(document.getElementById('pcRatDataBtn'),document.getElementById('pcRatDataPanel'));
    function fac(r){ return r===0 ? 'x' : (r>0 ? '(x − '+r+')' : '(x + '+(-r)+')'); }
    function analyse(){
      var num=[z,hh], den=[v,hh], holes=[];
      /* cancel common factors one at a time (multiset) */
      for(var i=num.length-1;i>=0;i--){
        var j=den.indexOf(num[i]);
        if(j>=0){ holes.push(num[i]); num.splice(i,1); den.splice(j,1); }
      }
      function g(x){ var p=k; num.forEach(function(r){ p*=(x-r); }); den.forEach(function(r){ p/=(x-r); }); return p; }
      var va=den.slice().filter(function(r,i,arr){ return arr.indexOf(r)===i; });
      /* a cancelled root that still zeroes the reduced denominator is an asymptote, not a hole */
      var realHoles=holes.filter(function(r){ return va.indexOf(r)<0; }).filter(function(r,i,arr){ return arr.indexOf(r)===i; });
      var zeros=num.filter(function(r){ return va.indexOf(r)<0 && realHoles.indexOf(r)<0; }).filter(function(r,i,arr){ return arr.indexOf(r)===i; });
      return {g:g, va:va, holes:realHoles, zeros:zeros, deg:num.length-den.length};
    }
    function draw(ctx,w,h){
      var A=analyse(), view={xmin:-7,xmax:7,ymin:-8,ymax:8};
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var gap=(view.xmax-view.xmin)/320*1.2;
      A.va.forEach(function(x){ P.vline(x,AMBER2,[6,4]); });
      if(A.deg===0 && !flat) P.segment(view.xmin,k,view.xmax,k,AMBER2,1.4,[6,4]);
      P.curve(function(x){
        for(var i=0;i<A.va.length;i++) if(Math.abs(x-A.va[i])<gap) return NaN;
        return A.g(x);
      },INDIGO,2.6);
      A.holes.forEach(function(x){ var y=A.g(x); if(isFinite(y)) P.ring(x,y,INDIGO,5); });
      A.zeros.forEach(function(x){ P.dot(x,0,INDIGO,4); });
      var eq='f(x) = '+(k===1?'':k===-1?'−':_num(k))+fac(z)+fac(hh)+' / ('+fac(v)+fac(hh)+')';
      var flat=!A.va.length && A.deg===0 && A.zeros.length===0 && A.holes.length>0 && Math.abs(A.g(1e3)-k)<1e-9;
      _set('pcRatEq',eq);
      _set('pcRatHole', A.holes.length ? A.holes.map(function(x){ return '('+x+', '+fmt(A.g(x),3)+')'; }).join(', ') : 'none');
      _set('pcRatVA', A.va.length ? A.va.map(function(x){ return 'x = '+x; }).join(', ') : 'none');
      _set('pcRatHA', flat ? 'none: f(x) = '+_num(k)+' except at the holes' : A.deg===0 ? 'y = '+_num(k) : (A.deg<0 ? 'y = 0' : 'none (oblique)'));
      _set('pcRatZero', A.zeros.length ? A.zeros.map(function(x){ return 'x = '+x; }).join(', ') : 'none');
      var desc=document.getElementById('pcRatDataDesc');
      if(desc) desc.textContent=eq+'. Holes: '+(A.holes.length?A.holes.map(function(x){ return 'x = '+x; }).join(', '):'none')
        +'. Vertical asymptotes: '+(A.va.length?A.va.map(function(x){ return 'x = '+x; }).join(', '):'none')
        +'. Horizontal asymptote: '+(flat?'none, f is constant '+_num(k)+' away from the holes':A.deg===0?'y = '+_num(k):(A.deg<0?'y = 0':'none'))+'.';
      var rows=[]; [-6,-4,-3,-1,0,1,4,6].forEach(function(x){
        var isHole=A.holes.indexOf(x)>=0, isVA=A.va.indexOf(x)>=0;
        rows.push([String(x), isVA ? 'undefined (asymptote)' : isHole ? 'undefined (hole)' : fmt(A.g(x),3)]);
      });
      renderDataRows(document.getElementById('pcRatDataRows'),rows);
    }
    register(canvas,draw);
    function upd(){
      k=parseFloat(sk.value); z=parseInt(sz.value,10); v=parseInt(sv.value,10); hh=parseInt(sh.value,10);
      if(k===0){ k=0.5; sk.value=0.5; }            /* a = 0 is not a rational function of this form */
      _set('pcRatKV',fmt(k,1)); _set('pcRatZV',String(z)); _set('pcRatVV',String(v)); _set('pcRatHV',String(hh));
      redrawAll();
    }
    var sk=_slider('pcRatK',upd), sz=_slider('pcRatZ',upd), sv=_slider('pcRatV',upd), sh=_slider('pcRatH',upd);
    upd();
  })();

  /* PC CH 8 (pc-sequences) — geometric partial sums S_n and S∞, Geometric
     sequences & series box. Default a1=6/5, r=2/5 = Worked Example 8.2. */
  (function(){
    var canvas=document.getElementById('pcGeoCanvas'); if(!canvas) return;
    var a1=1.2, r=0.4, n=10;
    wireDataToggle(document.getElementById('pcGeoDataBtn'),document.getElementById('pcGeoDataPanel'));
    function Sn(m){ return Math.abs(r-1)<1e-12 ? a1*m : a1*(1-Math.pow(r,m))/(1-r); }
    function draw(ctx,w,h){
      var conv=Math.abs(r)<1-1e-12, Sinf=conv ? a1/(1-r) : NaN, vals=[], lo=0, hi=0;
      for(var m=1;m<=n;m++){ var s=Sn(m); vals.push(s); lo=Math.min(lo,s); hi=Math.max(hi,s); }
      if(conv){ lo=Math.min(lo,Sinf); hi=Math.max(hi,Sinf); }
      var pad=Math.max((hi-lo)*0.12,0.5);
      var P=new Plot(ctx,w,h,{xmin:0,xmax:n+1,ymin:lo-pad,ymax:hi+pad},{l:44,r:12,t:14,b:26}); P.clear(); P.grid();
      if(conv) P.segment(0,Sinf,n+1,Sinf,AMBER2,1.8,[6,4]);
      for(var i=0;i<vals.length;i++){
        if(i) P.segment(i,vals[i-1],i+1,vals[i],LINE,1.2);
        P.dot(i+1,vals[i],INDIGO,4);
      }
      _set('pcGeoSn',fmt(Sn(n),5));
      _set('pcGeoSinf',conv ? fmt(Sinf,5) : 'diverges (|r| ≥ 1)');
      _set('pcGeoGap',conv ? fmt(Sinf-Sn(n),5) : '—');
      var desc=document.getElementById('pcGeoDataDesc');
      if(desc) desc.textContent='a₁ = '+fmt(a1,2)+', r = '+fmt(r,2)+'. S'+n+' = '+fmt(Sn(n),5)+'. '
        +(conv ? 'Because |r| < 1, the partial sums approach S∞ = a₁/(1 − r) = '+fmt(Sinf,5)+'.' : 'Because |r| ≥ 1, the partial sums do not approach a finite limit.');
      var rows=[]; for(var j=1;j<=Math.min(n,12);j++) rows.push([String(j),fmt(a1*Math.pow(r,j-1),5),fmt(Sn(j),5)]);
      renderDataRows(document.getElementById('pcGeoDataRows'),rows);
    }
    register(canvas,draw);
    function upd(){
      a1=parseFloat(sa.value); r=parseFloat(sr.value); n=parseInt(sn.value,10);
      _set('pcGeoAV',fmt(a1,2)); _set('pcGeoRV',fmt(r,2)); _set('pcGeoNV',String(n));
      redrawAll();
    }
    var sa=_slider('pcGeoA',upd), sr=_slider('pcGeoR',upd), sn=_slider('pcGeoN',upd);
    upd();
  })();

  /* PC CH 4 (pc-vectors) — dot product, angle, projection, Dot product &
     angle box. Default u=⟨6,2⟩, v=⟨3,4⟩ = Worked Example 4.2. */
  (function(){
    var canvas=document.getElementById('pcProjCanvas'); if(!canvas) return;
    var u1=6, u2=2, v1=3, v2=4;
    wireDataToggle(document.getElementById('pcProjDataBtn'),document.getElementById('pcProjDataPanel'));
    function draw(ctx,w,h){
      var M=Math.max(6,Math.abs(u1),Math.abs(u2),Math.abs(v1),Math.abs(v2))+0.8, pad={l:30,r:12,t:14,b:26};
      var P=new Plot(ctx,w,h,_fitView(-M,M,-M,M,w,h,pad),pad); P.clear(); P.grid();
      var c=P.ctx, dot=u1*v1+u2*v2, vv=v1*v1+v2*v2, uu=Math.sqrt(u1*u1+u2*u2), vn=Math.sqrt(vv);
      var ok=vv>0, t=ok?dot/vv:0, p1=t*v1, p2=t*v2;
      if(ok){ var L=4*M; _clip(P,function(){ P.segment(-L*v1/vn,-L*v2/vn,L*v1/vn,L*v2/vn,LINE,1.1,[2,4]); }); }
      if(ok) P.segment(u1,u2,p1,p2,MUTED,1.4,[5,4]);
      /* projection first and thicker, so v (drawn on top) stays visible when they overlap */
      if(ok && (Math.abs(p1)>1e-9||Math.abs(p2)>1e-9)) arrow(c,P.X(0),P.Y(0),P.X(p1),P.Y(p2),AMBER2,5);
      arrow(c,P.X(0),P.Y(0),P.X(v1),P.Y(v2),INDIGO,2.2);
      arrow(c,P.X(0),P.Y(0),P.X(u1),P.Y(u2),INK,2.6);
      c.font=FONT; c.textBaseline='bottom'; c.textAlign='left';
      c.fillStyle=INK; c.fillText('u',P.X(u1)+5,P.Y(u2)-3);
      c.fillStyle=INDIGO; c.fillText('v',P.X(v1)+5,P.Y(v2)-3);
      var ang=(uu>0&&ok) ? _deg(Math.acos(Math.max(-1,Math.min(1,dot/(uu*vn))))) : NaN;
      _set('pcProjDot',String(dot));
      _set('pcProjAng',isFinite(ang) ? fmt(ang,1)+'°'+(dot===0?' (perpendicular)':'') : 'undefined (zero vector)');
      _set('pcProjVec',ok ? '⟨'+fmt(p1,3)+', '+fmt(p2,3)+'⟩' : 'undefined (v = 0)');
      _set('pcProjScal',ok ? fmt(dot/vn,3) : '—');
      var desc=document.getElementById('pcProjDataDesc');
      if(desc) desc.textContent='u = ⟨'+u1+', '+u2+'⟩, v = ⟨'+v1+', '+v2+'⟩. u · v = '+u1+'('+v1+') + '+u2+'('+v2+') = '+dot+'. '
        +(ok ? '|v|² = '+vv+', so proj_v u = ('+dot+'/'+vv+')v = ⟨'+fmt(p1,3)+', '+fmt(p2,3)+'⟩'+(isFinite(ang)?', and the angle between u and v is '+fmt(ang,1)+'°.':'.') : 'v is the zero vector, so there is no projection.');
      renderDataRows(document.getElementById('pcProjDataRows'),[
        ['u, v','⟨'+u1+', '+u2+'⟩, ⟨'+v1+', '+v2+'⟩'],['u · v',String(dot)],['|u|, |v|',fmt(uu,3)+', '+fmt(vn,3)],
        ['angle θ',isFinite(ang)?fmt(ang,1)+'°':'—'],['proj_v u',ok?'⟨'+fmt(p1,3)+', '+fmt(p2,3)+'⟩':'—']
      ]);
    }
    register(canvas,draw);
    function upd(){
      u1=parseInt(s1.value,10); u2=parseInt(s2.value,10); v1=parseInt(s3.value,10); v2=parseInt(s4.value,10);
      _set('pcProjU1V',String(u1)); _set('pcProjU2V',String(u2)); _set('pcProjV1V',String(v1)); _set('pcProjV2V',String(v2));
      redrawAll();
    }
    var s1=_slider('pcProjU1',upd), s2=_slider('pcProjU2',upd), s3=_slider('pcProjV1',upd), s4=_slider('pcProjV2',upd);
    upd();
  })();

  /* ===================== CONTINUITY CASES EXPLORER ===================== */
  function initContExplorer(pfx){
    var canvas=document.getElementById(pfx+'Canvas'); if(!canvas) return;
    var sX=document.getElementById(pfx+'X'), sCase=document.getElementById(pfx+'Case');
    var elXV=document.getElementById(pfx+'XV'), elXOut=document.getElementById(pfx+'XOut'),
        elFxOut=document.getElementById(pfx+'FxOut'), elLeftLim=document.getElementById(pfx+'LeftLim'),
        elRightLim=document.getElementById(pfx+'RightLim'), elStatus=document.getElementById(pfx+'Status');
    var dataBtn=document.getElementById(pfx+'DataBtn'), dataPanel=document.getElementById(pfx+'DataPanel'),
        dataDesc=document.getElementById(pfx+'DataDesc'), dataRows=document.getElementById(pfx+'DataRows');
    wireDataToggle(dataBtn,dataPanel);

    var cVal = 1;
    var currCase = 'cont';
    var xVal = 0.525;
    var view = {xmin: -0.5, xmax: 2.5, ymin: -2, ymax: 5};

    function evalCase(tCase, x){
      var eps = 1e-6;
      if(tCase === 'cont'){
        var y = 0.5*(x-cVal)*(x-cVal) + 1.5;
        return {
          y: y, leftLim: '1.500', rightLim: '1.500', fAtC: 1.5,
          name: 'Case 1 · Continuous',
          cond1: true, cond2: true, cond3: true,
          status: 'Continuous at c = 1 ✔ (f(c)=1.5, lim=1.5)'
        };
      } else if(tCase === 'hole'){
        var isHole = Math.abs(x - cVal) < eps;
        return {
          y: isHole ? null : (x + 1), leftLim: '2.000', rightLim: '2.000', fAtC: null,
          name: 'Case 2 · Removable (Hole)',
          cond1: false, cond2: true, cond3: false,
          status: 'Removable Discontinuity ❌ (f(1) is undefined)'
        };
      } else if(tCase === 'pt'){
        var isPt = Math.abs(x - cVal) < eps;
        return {
          y: isPt ? 3.8 : (x + 1), leftLim: '2.000', rightLim: '2.000', fAtC: 3.8,
          name: 'Case 3 · Removable (Displaced Point)',
          cond1: true, cond2: true, cond3: false,
          status: 'Removable Discontinuity ❌ (f(1)=3.8 ≠ lim=2.0)'
        };
      } else if(tCase === 'jump'){
        var yJump = x < cVal ? (x + 0.5) : (x + 2);
        return {
          y: yJump, leftLim: '1.500', rightLim: '3.000', fAtC: 3.0,
          name: 'Case 4 · Jump Discontinuity',
          cond1: true, cond2: false, cond3: false,
          status: 'Jump Discontinuity ❌ (lim x→1⁻ ≠ lim x→1⁺)'
        };
      } else if(tCase === 'inf'){
        var isInf = Math.abs(x - cVal) < eps;
        var yInf = isInf ? null : 1 / (x - cVal);
        return {
          y: yInf, leftLim: '−∞', rightLim: '+∞', fAtC: null,
          name: 'Case 5 · Infinite Discontinuity',
          cond1: false, cond2: false, cond3: false,
          status: 'Infinite Discontinuity ❌ (Vertical asymptote x = 1)'
        };
      } else {
        var isOsc = Math.abs(x - cVal) < eps;
        var yOsc = isOsc ? 0 : Math.sin(2 / (x - cVal));
        return {
          y: yOsc, leftLim: 'DNE (oscillates)', rightLim: 'DNE (oscillates)', fAtC: 0,
          name: 'Case 6 · Oscillating Discontinuity',
          cond1: true, cond2: false, cond3: false,
          status: 'Essential Discontinuity ❌ (Infinitely oscillates in [−1, 1])'
        };
      }
    }

    function updateDataView(){
      if(!dataDesc) return;
      var cur = evalCase(currCase, xVal);
      var yStr = cur.y === null ? 'undefined' : fmt(cur.y, 3);
      dataDesc.textContent = 'Continuity Analysis for ' + cur.name + ' at c = 1. Current input probe x = ' + fmt(xVal, 3) + ', output f(x) = ' + yStr + '. Left-hand limit: ' + cur.leftLim + ', Right-hand limit: ' + cur.rightLim + '. Continuity Checklist: (1) f(c) defined: ' + (cur.cond1 ? 'Yes' : 'No') + '; (2) lim exists: ' + (cur.cond2 ? 'Yes' : 'No') + '; (3) lim = f(c): ' + (cur.cond3 ? 'Yes' : 'No') + '. Conclusion: ' + cur.status + '.';

      var rows = [];
      var samplePoints = [0.0, 0.5, 0.8, 0.95, 0.99, 1.0, 1.01, 1.05, 1.2, 1.5, 2.0];
      for(var i=0; i<samplePoints.length; i++){
        var px = samplePoints[i];
        var pInfo = evalCase(currCase, px);
        var pY = pInfo.y === null ? 'undefined' : fmt(pInfo.y, 3);
        rows.push([fmt(px, 2), pY, pInfo.leftLim, pInfo.rightLim, pInfo.status]);
      }
      renderDataRows(dataRows, rows);
    }

    function draw(ctx, w, h){
      var P = new Plot(ctx, w, h, view, {l: 34, r: 14, t: 16, b: 26});
      P.clear(); P.grid();

      var cur = evalCase(currCase, xVal);

      if(currCase === 'cont'){
        P.curve(function(x){ return 0.5*(x-cVal)*(x-cVal) + 1.5; }, INDIGO, 2.6);
        P.dot(cVal, 1.5, INDIGO, 5.5);
      } else if(currCase === 'hole'){
        P.curve(function(x){ return x + 1; }, INDIGO, 2.6);
        P.ring(cVal, 2.0, INDIGO, 5.5);
      } else if(currCase === 'pt'){
        P.curve(function(x){ return x + 1; }, INDIGO, 2.6);
        P.ring(cVal, 2.0, INDIGO, 5.5);
        P.dot(cVal, 3.8, AMBER2, 6.0);
      } else if(currCase === 'jump'){
        var cLeft = ctx; cLeft.save(); cLeft.beginPath();
        cLeft.rect(P.pad.l, P.pad.t, P.X(cVal) - P.pad.l, P.h - P.pad.t - P.pad.b); cLeft.clip();
        P.curve(function(x){ return x + 0.5; }, INDIGO, 2.6);
        cLeft.restore();
        var cRight = ctx; cRight.save(); cRight.beginPath();
        cRight.rect(P.X(cVal), P.pad.t, P.w - P.pad.r - P.X(cVal), P.h - P.pad.t - P.pad.b); cRight.clip();
        P.curve(function(x){ return x + 2.0; }, INDIGO, 2.6);
        cRight.restore();
        P.ring(cVal, 1.5, INDIGO, 5.5);
        P.dot(cVal, 3.0, INDIGO, 5.5);
      } else if(currCase === 'inf'){
        P.vline(cVal, ROSE, [5, 4]);
        var cLInf = ctx; cLInf.save(); cLInf.beginPath();
        cLInf.rect(P.pad.l, P.pad.t, P.X(cVal) - P.pad.l, P.h - P.pad.t - P.pad.b); cLInf.clip();
        P.curve(function(x){ return 1/(x-cVal); }, INDIGO, 2.4);
        cLInf.restore();
        var cRInf = ctx; cRInf.save(); cRInf.beginPath();
        cRInf.rect(P.X(cVal), P.pad.t, P.w - P.pad.r - P.X(cVal), P.h - P.pad.t - P.pad.b); cRInf.clip();
        P.curve(function(x){ return 1/(x-cVal); }, INDIGO, 2.4);
        cRInf.restore();
      } else if(currCase === 'osc'){
        P.curve(function(x){
          if(Math.abs(x - cVal) < 0.005) return null;
          return Math.sin(2 / (x - cVal));
        }, INDIGO, 1.8);
        P.dot(cVal, 0, AMBER2, 4.5);
      }

      P.vline(xVal, 'rgba(184,128,31,.45)', [4, 4]);
      if(cur.y !== null && isFinite(cur.y) && cur.y >= view.ymin && cur.y <= view.ymax){
        P.dot(xVal, cur.y, AMBER2, 5.5);
        P.segment(xVal, 0, xVal, cur.y, 'rgba(184,128,31,.35)', 1.2, [3, 3]);
      }

      if(elXV) elXV.textContent = fmt(xVal, 2);
      if(elXOut) elXOut.textContent = fmt(xVal, 3);
      if(elFxOut) elFxOut.textContent = cur.y === null ? 'undefined' : fmt(cur.y, 3);
      if(elLeftLim) elLeftLim.textContent = cur.leftLim;
      if(elRightLim) elRightLim.textContent = cur.rightLim;
      if(elStatus) elStatus.textContent = cur.status;

      updateDataView();
    }

    register(canvas, draw);

    function syncState(){
      if(sCase) currCase = sCase.value;
      if(sX){
        var raw = parseFloat(sX.value);
        xVal = 1.0 + (raw / 20) * 0.95;
        if(Math.abs(xVal - 1.0) < 0.01) xVal = raw < 0 ? 0.985 : 1.015;
      }
      updateDataView();
      redrawAll();
    }

    if(sX){ sX.addEventListener('input', syncState); sX.addEventListener('change', syncState); }
    if(sCase){
      sCase.addEventListener('change', function(){
        if(sCase.value === 'endpoint' && sX && parseFloat(sX.value) < 0){ sX.value = 10; }
        syncState();
      });
    }
    syncState();
  }

  /* ===================== EPSILON-N SEQUENCE LIMIT EXPLORER ===================== */
  function initSeqLimExplorer(pfx){
    var canvas=document.getElementById(pfx+'Canvas'); if(!canvas) return;
    var sEps=document.getElementById(pfx+'Eps'), sN=document.getElementById(pfx+'N');
    var elEpsV=document.getElementById(pfx+'EpsV'), elNV=document.getElementById(pfx+'NV'),
        elMinN=document.getElementById(pfx+'MinN'), elStatus=document.getElementById(pfx+'Status');
    var dataBtn=document.getElementById(pfx+'DataBtn'), dataPanel=document.getElementById(pfx+'DataPanel'),
        dataDesc=document.getElementById(pfx+'DataDesc'), dataRows=document.getElementById(pfx+'DataRows');
    wireDataToggle(dataBtn,dataPanel);

    var LVal = 1.5;
    function seqTerm(n){ return (3*n - 1) / (2*n + 5); }
    var view = {xmin: 0, xmax: 32, ymin: 0.2, ymax: 2.0};

    var epsVal = 0.20, nCutoff = 10;

    function getMinN(eps){
      var raw = (17 / eps - 10) / 4;
      return Math.max(1, Math.ceil(raw));
    }

    function updateDataView(){
      if(!dataDesc) return;
      var minN = getMinN(epsVal);
      var isValid = nCutoff >= minN;
      dataDesc.textContent = 'Precise (ε, N) limit definition for sequence a_n = (3n − 1)/(2n + 5) converging to L = 1.5. Chosen tolerance ε = ' + fmt(epsVal, 2) + ' (corridor [' + fmt(LVal - epsVal, 2) + ', ' + fmt(LVal + epsVal, 2) + ']). Cutoff index N = ' + nCutoff + '. Minimum required index N* = ' + minN + '. For all terms n > ' + nCutoff + ', terms are ' + (isValid ? 'ALL SAFELY CONTAINED inside corridor ✔' : 'ESCAPING the corridor (increase N to ≥ ' + minN + ') ❌') + '.';

      var rows = [];
      for(var n=1; n<=Math.min(25, view.xmax); n++){
        var val = seqTerm(n);
        var diff = Math.abs(val - LVal);
        var inCorridor = diff < epsVal;
        var role = (n <= nCutoff) ? 'Pre-cutoff (n ≤ N)' : (inCorridor ? 'Post-cutoff (Inside ✔)' : 'Post-cutoff (Escapes ❌)');
        rows.push([n, fmt(val, 3), fmt(diff, 3), role]);
      }
      renderDataRows(dataRows, rows);
    }

    function draw(ctx, w, h){
      var P = new Plot(ctx, w, h, view, {l: 34, r: 14, t: 16, b: 26});
      P.clear(); P.grid();

      var minN = getMinN(epsVal);
      var isValid = nCutoff >= minN;

      var Ytop = P.Y(LVal + epsVal), Ybot = P.Y(LVal - epsVal);
      ctx.fillStyle = isValid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)';
      ctx.fillRect(P.pad.l, Ytop, P.w - P.pad.l - P.pad.r, Ybot - Ytop);

      P.segment(0, LVal + epsVal, view.xmax, LVal + epsVal, isValid ? GREEN : RED, 1.2, [4, 4]);
      P.segment(0, LVal - epsVal, view.xmax, LVal - epsVal, isValid ? GREEN : RED, 1.2, [4, 4]);

      P.segment(0, LVal, view.xmax, LVal, AMBER2, 1.4, [6, 4]);
      P.vline(nCutoff, INDIGO2, [5, 4]);

      for(var n=1; n<=view.xmax; n++){
        var val = seqTerm(n);
        var diff = Math.abs(val - LVal);
        var inCorridor = diff < epsVal;

        if(n <= nCutoff){
          P.dot(n, val, AXIS, 3.5);
        } else {
          P.dot(n, val, inCorridor ? GREEN : RED, 5.0);
        }
      }

      if(elEpsV) elEpsV.textContent = fmt(epsVal, 2);
      if(elNV) elNV.textContent = nCutoff;
      if(elMinN) elMinN.textContent = minN;
      if(elStatus){
        elStatus.textContent = isValid ? 'All terms past N inside corridor ✔' : 'Escapes: need N ≥ ' + minN + ' ❌';
        elStatus.style.color = isValid ? 'var(--emerald, #10b981)' : 'var(--crimson, #ef4444)';
      }

      updateDataView();
    }

    register(canvas, draw);

    function syncState(){
      if(sEps) epsVal = parseFloat(sEps.value);
      if(sN) nCutoff = parseInt(sN.value, 10);
      updateDataView();
      redrawAll();
    }

    if(sEps){ sEps.addEventListener('input', syncState); sEps.addEventListener('change', syncState); }
    if(sN){ sN.addEventListener('input', syncState); sN.addEventListener('change', syncState); }
    syncState();
  }

  /* ===================== ALL 6 TRIGONOMETRIC RATIOS EXPLORER ===================== */
  function initSixTrigExplorer(pfx){
    var canvas = document.getElementById(pfx + 'Canvas'); if(!canvas) return;
    var sFn = document.getElementById(pfx + 'Fn'), sTheta = document.getElementById(pfx + 'Theta');
    var dataBtn = document.getElementById(pfx + 'DataBtn'), dataPanel = document.getElementById(pfx + 'DataPanel'),
        dataDesc = document.getElementById(pfx + 'DataDesc'), dataRows = document.getElementById(pfx + 'DataRows');
    wireDataToggle(dataBtn, dataPanel);

    var fnKey = 'sin', thetaDeg = 60;
    

    function evalSix(rad){
      var s = Math.sin(rad), c = Math.cos(rad);
      var zSin = Math.abs(s) < 1e-5, zCos = Math.abs(c) < 1e-5;
      return {
        sin: zSin ? 0 : s,
        cos: zCos ? 0 : c,
        tan: zCos ? NaN : (zSin ? 0 : s / c),
        csc: zSin ? NaN : 1 / s,
        sec: zCos ? NaN : 1 / c,
        cot: zSin ? NaN : (zCos ? 0 : c / s)
      };
    }

    function fmtRatio(v){
      return (v === null || isNaN(v) || !isFinite(v)) ? 'undefined' : fmt(v, 3);
    }

    function updateDataView(){
      var rad = thetaDeg * Math.PI / 180;
      var cur = evalSix(rad);
      if(dataDesc){
        dataDesc.textContent = 'Active angle θ = ' + thetaDeg + '° (' + fmt(rad, 3) + ' rad). ' +
          'sin θ = ' + fmtRatio(cur.sin) + ', cos θ = ' + fmtRatio(cur.cos) + ', tan θ = ' + fmtRatio(cur.tan) +
          ', csc θ = ' + fmtRatio(cur.csc) + ', sec θ = ' + fmtRatio(cur.sec) + ', cot θ = ' + fmtRatio(cur.cot) + '.';
      }
      if(dataRows){
        var samples = [0, 30, 45, 60, 90, 120, 135, 150, 180, 270, 360];
        if(samples.indexOf(thetaDeg) === -1) samples.unshift(thetaDeg);
        var rows = [];
        for(var i = 0; i < samples.length; i++){
          var d = samples[i], r = d * Math.PI / 180, v = evalSix(r);
          rows.push([
            d + '° (' + fmt(r, 2) + ' rad)',
            fmtRatio(v.sin), fmtRatio(v.cos), fmtRatio(v.tan),
            fmtRatio(v.csc), fmtRatio(v.sec), fmtRatio(v.cot)
          ]);
        }
        renderDataRows(dataRows, rows);
      }
    }

    function draw(ctx, w, h){
      ctx.clearRect(0, 0, w, h);
      var splitX = Math.round(w * 0.38);

      /* --- LEFT PANE: UNIT CIRCLE GEOMETRY --- */
      var padL = {l: 18, r: Math.max(12, w - splitX + 6), t: 22, b: 24};
      var viewUC = _fitView(-1.55, 1.55, -1.55, 1.55, w, h, padL);
      var Puc = new Plot(ctx, w, h, viewUC, padL);

      var c = ctx;
      c.save();
      c.beginPath();
      c.rect(padL.l, padL.t, w - padL.l - padL.r, h - padL.t - padL.b);
      c.clip();

      /* Axes */
      Puc.segment(viewUC.xmin, 0, viewUC.xmax, 0, AXIS, 1);
      Puc.segment(0, viewUC.ymin, 0, viewUC.ymax, AXIS, 1);

      /* Unit Circle x^2 + y^2 = 1 */
      c.beginPath();
      for(var i = 0; i <= 120; i++){
        var a = 2 * Math.PI * i / 120;
        var ux = Puc.X(Math.cos(a)), uy = Puc.Y(Math.sin(a));
        if(i === 0) c.moveTo(ux, uy); else c.lineTo(ux, uy);
      }
      c.closePath();
      c.lineWidth = 1.6;
      c.strokeStyle = AXIS;
      c.stroke();

      var rad = thetaDeg * Math.PI / 180;
      var vals = evalSix(rad);
      var cx = vals.cos, cy = vals.sin;

      /* Reference triangle legs: cos(theta) and sin(theta) */
      Puc.segment(0, 0, cx, 0, INDIGO, 2.8);
      Puc.segment(cx, 0, cx, cy, AMBER2, 2.8);
      Puc.segment(0, 0, cx, cy, INK, 2.2);

      /* Geometric tangent/secant or cotangent/cosecant segment on unit circle */
      if((fnKey === 'tan' || fnKey === 'sec') && isFinite(vals.tan)){
        var sgnX = cx >= 0 ? 1 : -1;
        var ty = vals.tan * sgnX;
        Puc.segment(sgnX, -3, sgnX, 3, LINE, 1, [3, 3]);
        Puc.segment(sgnX, 0, sgnX, ty, TEAL, 3.0);
        Puc.segment(0, 0, sgnX, ty, INDIGO2, 1.8, [4, 3]);
        Puc.dot(sgnX, ty, TEAL, 4.5);
      } else if((fnKey === 'cot' || fnKey === 'csc') && isFinite(vals.cot)){
        var sgnY = cy >= 0 ? 1 : -1;
        var cotX = vals.cot * sgnY;
        Puc.segment(-3, sgnY, 3, sgnY, LINE, 1, [3, 3]);
        Puc.segment(0, sgnY, cotX, sgnY, TEAL, 3.0);
        Puc.segment(0, 0, cotX, sgnY, AMBER2, 1.8, [4, 3]);
        Puc.dot(cotX, sgnY, TEAL, 4.5);
      }

      Puc.dot(cx, cy, INK, 5.2);
      c.restore();

      c.font = FONT;
      c.fillStyle = MUTED;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText((K.t ? K.t('Unit Circle P(cos θ, sin θ)', 'دائرة الوحدة P(cos θ, sin θ)') : 'Unit Circle P(cos θ, sin θ)'), padL.l + 2, 4);

      /* Divider line between panes */
      c.save();
      c.strokeStyle = LINE;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(splitX, 8);
      c.lineTo(splitX, h - 8);
      c.stroke();
      c.restore();

      /* --- RIGHT PANE: CARTESIAN WAVE GRAPH y = f(θ) --- */
      var padR = {l: splitX + 32, r: 14, t: 22, b: 24};
      var viewW = {xmin: -2 * Math.PI, xmax: 2 * Math.PI, ymin: -3.5, ymax: 3.5, square: true};
      var Pw = new Plot(ctx, w, h, viewW, padR);

      c.save();
      c.beginPath();
      c.rect(padR.l, padR.t, w - padR.l - padR.r, h - padR.t - padR.b);
      c.clip();

      var wLatStep = (Pw.v && Pw.v.stepX) ? Pw.v.stepX : 1;
      for(var kgy = Math.ceil(Pw.v.ymin / wLatStep - 1e-9); kgy <= Math.floor(Pw.v.ymax / wLatStep + 1e-9); kgy++){
        var gy = Math.round(kgy * wLatStep * 1e9) / 1e9;
        if(Math.abs(gy) < 1e-9) continue;
        Pw.segment(Pw.v.xmin, gy, Pw.v.xmax, gy, GRID, 1);
      }
      for(var kgx = Math.ceil(Pw.v.xmin / wLatStep - 1e-9); kgx <= Math.floor(Pw.v.xmax / wLatStep + 1e-9); kgx++){
        var gx = Math.round(kgx * wLatStep * 1e9) / 1e9;
        if(Math.abs(gx) < 1e-9) continue;
        Pw.segment(gx, Pw.v.ymin, gx, Pw.v.ymax, GRID, 1);
      }
      for(var pk = -2; pk <= 2; pk++){
        if(pk === 0) continue;
        var pxPi = pk * Math.PI;
        if(pxPi >= Pw.v.xmin && pxPi <= Pw.v.xmax) Pw.segment(pxPi, Pw.v.ymin, pxPi, Pw.v.ymax, LINE, 1, [3, 3]);
      }
      Pw.segment(Pw.v.xmin, 0, Pw.v.xmax, 0, AXIS, 1.3);
      Pw.segment(0, Pw.v.ymin, 0, Pw.v.ymax, AXIS, 1.3);

      /* Reciprocal guide curve for csc (sin) or sec (cos) */
      if(fnKey === 'csc'){
        Pw.curve(function(x){ return Math.sin(x); }, AXIS, 1.4, [4, 4]);
      } else if(fnKey === 'sec'){
        Pw.curve(function(x){ return Math.cos(x); }, AXIS, 1.4, [4, 4]);
      }

      /* Vertical asymptotes for tan, sec, csc, cot */
      var asymK = [];
      if(fnKey === 'tan' || fnKey === 'sec'){
        asymK = [-3, -1, 1, 3]; /* (k * pi / 2) where cos = 0 */
      } else if(fnKey === 'csc' || fnKey === 'cot'){
        asymK = [-4, -2, 0, 2, 4]; /* (k * pi / 2) where sin = 0 */
      }
      for(var ai = 0; ai < asymK.length; ai++){
        Pw.vline(asymK[ai] * Math.PI / 2, ROSE, [5, 4]);
      }

      /* Active function curve y = f(x) */
      var fWave = function(x){
        var s = Math.sin(x), co = Math.cos(x);
        if(fnKey === 'sin') return s;
        if(fnKey === 'cos') return co;
        if(fnKey === 'tan') return Math.abs(co) < 0.06 ? NaN : s / co;
        if(fnKey === 'csc') return Math.abs(s) < 0.06 ? NaN : 1 / s;
        if(fnKey === 'sec') return Math.abs(co) < 0.06 ? NaN : 1 / co;
        if(fnKey === 'cot') return Math.abs(s) < 0.06 ? NaN : co / s;
        return s;
      };
      Pw.curve(fWave, INDIGO, 2.6);

      /* Active angle probe on wave graph */
      Pw.vline(rad, 'rgba(200,144,42,0.55)', [4, 3]);
      var activeY = vals[fnKey];
      if(isFinite(activeY) && activeY >= viewW.ymin && activeY <= viewW.ymax){
        Pw.segment(rad, 0, rad, activeY, AMBER2, 2.2);
        Pw.dot(rad, activeY, AMBER2, 5.8);
      }
      c.restore();

      /* Axis labels on wave graph */
      c.font = FONT;
      c.fillStyle = MUTED;
      c.textAlign = 'center';
      c.textBaseline = 'top';
      var piTicks = [
        {x: -2*Math.PI, lbl: '−2π'},
        {x: -Math.PI, lbl: '−π'},
        {x: 0, lbl: '0'},
        {x: Math.PI, lbl: 'π'},
        {x: 2*Math.PI, lbl: '2π'}
      ];
      for(var ti = 0; ti < piTicks.length; ti++){
        c.fillText(piTicks[ti].lbl, Pw.X(piTicks[ti].x), h - padR.b + 5);
      }
      c.textAlign = 'left';
      c.fillStyle = INDIGO;
      var fnTitleMap = {
        sin: 'Wave: y = sin(θ)  [Period 2π, Range [−1, 1]]',
        cos: 'Wave: y = cos(θ)  [Period 2π, Range [−1, 1]]',
        tan: 'Wave: y = tan(θ) = sin θ/cos θ  [Period π, Asymptotes cos θ = 0]',
        csc: 'Wave: y = csc(θ) = 1/sin θ  [Period 2π, Range |y| ≥ 1]',
        sec: 'Wave: y = sec(θ) = 1/cos θ  [Period 2π, Range |y| ≥ 1]',
        cot: 'Wave: y = cot(θ) = cos θ/sin θ  [Period π, Asymptotes sin θ = 0]'
      };
      c.fillText(fnTitleMap[fnKey] || '', padR.l, 4);

      /* Update all 6 readouts */
      _set(pfx + 'ThetaV', thetaDeg + '°');
      _set(pfx + 'Sin', fmtRatio(vals.sin));
      _set(pfx + 'Cos', fmtRatio(vals.cos));
      _set(pfx + 'Tan', fmtRatio(vals.tan));
      _set(pfx + 'Csc', fmtRatio(vals.csc));
      _set(pfx + 'Sec', fmtRatio(vals.sec));
      _set(pfx + 'Cot', fmtRatio(vals.cot));
      updateDataView();
    }

    register(canvas, draw);

    function sync(){
      if(sFn) fnKey = sFn.value;
      if(sTheta) thetaDeg = parseInt(sTheta.value, 10);
      updateDataView();
      redrawAll();
    }
    if(sFn) sFn.addEventListener('change', sync);
    if(sTheta){ sTheta.addEventListener('input', sync); sTheta.addEventListener('change', sync); }
    sync();
  }

  /* ===================== ALL 6 INVERSE TRIGONOMETRIC FUNCTIONS EXPLORER ===================== */
  function initSixInvTrigExplorer(pfx){
    var canvas = document.getElementById(pfx + 'Canvas'); if(!canvas) return;
    var sFn = document.getElementById(pfx + 'Fn'), sX = document.getElementById(pfx + 'X');
    var dataBtn = document.getElementById(pfx + 'DataBtn'), dataPanel = document.getElementById(pfx + 'DataPanel'),
        dataDesc = document.getElementById(pfx + 'DataDesc'), dataRows = document.getElementById(pfx + 'DataRows');
    wireDataToggle(dataBtn, dataPanel);

    var fnKey = 'arcsin', xVal = 0.5;
    

    var SPECS = {
      arcsin: {
        name: 'arcsin(x) = sin⁻¹(x)',
        fwdName: 'sin(θ)',
        domTxt: '[−1, 1]',
        rangeTxt: '[−π/2, π/2] (−90° to 90°)',
        arcType: 'right', /* [-pi/2, pi/2] */
        inDom: function(x){ return Math.abs(x) <= 1; },
        evalInv: function(x){ return Math.abs(x) <= 1 ? Math.asin(x) : NaN; },
        evalFwd: function(t){ return (t >= -Math.PI/2 && t <= Math.PI/2) ? Math.sin(t) : NaN; },
        samples: [-1, -0.866, -0.707, -0.5, 0, 0.5, 0.707, 0.866, 1]
      },
      arccos: {
        name: 'arccos(x) = cos⁻¹(x)',
        fwdName: 'cos(θ)',
        domTxt: '[−1, 1]',
        rangeTxt: '[0, π] (0° to 180°)',
        arcType: 'top', /* [0, pi] */
        inDom: function(x){ return Math.abs(x) <= 1; },
        evalInv: function(x){ return Math.abs(x) <= 1 ? Math.acos(x) : NaN; },
        evalFwd: function(t){ return (t >= 0 && t <= Math.PI) ? Math.cos(t) : NaN; },
        samples: [-1, -0.866, -0.707, -0.5, 0, 0.5, 0.707, 0.866, 1]
      },
      arctan: {
        name: 'arctan(x) = tan⁻¹(x)',
        fwdName: 'tan(θ)',
        domTxt: '(−∞, ∞)',
        rangeTxt: '(−π/2, π/2) (−90° to 90°)',
        arcType: 'right',
        inDom: function(){ return true; },
        evalInv: function(x){ return Math.atan(x); },
        evalFwd: function(t){ return (t > -Math.PI/2 + 0.05 && t < Math.PI/2 - 0.05) ? Math.tan(t) : NaN; },
        samples: [-3, -1.732, -1, -0.577, 0, 0.577, 1, 1.732, 3]
      },
      arccsc: {
        name: 'arccsc(x) = csc⁻¹(x)',
        fwdName: 'csc(θ)',
        domTxt: '(−∞, −1] ∪ [1, ∞)',
        rangeTxt: '[−π/2, 0) ∪ (0, π/2]',
        arcType: 'right_no_zero',
        inDom: function(x){ return Math.abs(x) >= 1; },
        evalInv: function(x){ return Math.abs(x) >= 1 ? Math.asin(1 / x) : NaN; },
        evalFwd: function(t){ return (t >= -Math.PI/2 && t <= Math.PI/2 && Math.abs(t) > 0.08) ? 1 / Math.sin(t) : NaN; },
        samples: [-3, -2, -1.414, -1.155, -1, 1, 1.155, 1.414, 2, 3]
      },
      arcsec: {
        name: 'arcsec(x) = sec⁻¹(x)',
        fwdName: 'sec(θ)',
        domTxt: '(−∞, −1] ∪ [1, ∞)',
        rangeTxt: '[0, π/2) ∪ (π/2, π]',
        arcType: 'top_no_halfpi',
        inDom: function(x){ return Math.abs(x) >= 1; },
        evalInv: function(x){ return Math.abs(x) >= 1 ? Math.acos(1 / x) : NaN; },
        evalFwd: function(t){ return (t >= 0 && t <= Math.PI && Math.abs(t - Math.PI/2) > 0.08) ? 1 / Math.cos(t) : NaN; },
        samples: [-3, -2, -1.414, -1.155, -1, 1, 1.155, 1.414, 2, 3]
      },
      arccot: {
        name: 'arccot(x) = cot⁻¹(x)',
        fwdName: 'cot(θ)',
        domTxt: '(−∞, ∞)',
        rangeTxt: '(0, π) (0° to 180°)',
        arcType: 'top',
        inDom: function(){ return true; },
        evalInv: function(x){ return Math.PI / 2 - Math.atan(x); },
        evalFwd: function(t){ return (t > 0.08 && t < Math.PI - 0.08) ? Math.cos(t) / Math.sin(t) : NaN; },
        samples: [-3, -1.732, -1, -0.577, 0, 0.577, 1, 1.732, 3]
      }
    };

    function updateDataView(){
      var S = SPECS[fnKey] || SPECS.arcsin;
      var y = S.evalInv(xVal);
      var ok = isFinite(y);
      if(dataDesc){
        dataDesc.textContent = S.name + ' with Domain ' + S.domTxt + ' and Principal Range ' + S.rangeTxt + '. ' +
          (ok ? 'At x = ' + fmt(xVal, 2) + ', principal angle θ = ' + fmt(y, 3) + ' rad (' + fmt(y * 180 / Math.PI, 1) + '°).'
              : 'Input x = ' + fmt(xVal, 2) + ' is outside the domain ' + S.domTxt + '.');
      }
      if(dataRows){
        var rows = [];
        for(var i = 0; i < S.samples.length; i++){
          var sx = S.samples[i], sy = S.evalInv(sx);
          rows.push([
            fmt(sx, 3),
            isFinite(sy) ? fmt(sy, 3) + ' rad' : 'undefined',
            isFinite(sy) ? fmt(sy * 180 / Math.PI, 1) + '°' : 'undefined',
            isFinite(sy) ? '(' + fmt(sy, 2) + ', ' + fmt(sx, 2) + ')' : '—'
          ]);
        }
        renderDataRows(dataRows, rows);
      }
    }

    function draw(ctx, w, h){
      ctx.clearRect(0, 0, w, h);
      var S = SPECS[fnKey] || SPECS.arcsin;
      var splitX = Math.round(w * 0.64);

      /* --- LEFT PANE: CARTESIAN GRAPH OF f^-1(x) & RESTRICTED f(θ) --- */
      var padL = {l: 30, r: Math.max(14, w - splitX + 8), t: 22, b: 24};
      var viewG = _fitView(-3.4, 3.4, -3.4, 3.4, w, h, padL);
      var Pg = new Plot(ctx, w, h, viewG, padL);
      Pg.grid();

      var c = ctx;
      c.save();
      c.beginPath();
      c.rect(padL.l, padL.t, w - padL.l - padL.r, h - padL.t - padL.b);
      c.clip();

      /* Mirror line y = x */
      Pg.segment(-5, -5, 5, 5, AXIS, 1.3, [5, 4]);

      /* Horizontal asymptotes / principal range bounds for f^-1(x) */
      if(fnKey === 'arctan'){
        Pg.hline(Math.PI / 2, ROSE, [4, 4]);
        Pg.hline(-Math.PI / 2, ROSE, [4, 4]);
      } else if(fnKey === 'arccot'){
        Pg.hline(Math.PI, ROSE, [4, 4]);
        Pg.hline(0, ROSE, [4, 4]);
      } else if(fnKey === 'arccsc'){
        Pg.hline(0, ROSE, [4, 4]);
      } else if(fnKey === 'arcsec'){
        Pg.hline(Math.PI / 2, ROSE, [4, 4]);
      }

      /* Restricted forward branch y = f(x) in dashed indigo */
      Pg.curve(S.evalFwd, 'rgba(30,58,110,0.45)', 2.0, [4, 3]);

      /* Inverse function y = f^-1(x) in bold amber */
      if(fnKey === 'arccsc' || fnKey === 'arcsec'){
        Pg.curve(function(x){ return x <= -1 ? S.evalInv(x) : NaN; }, AMBER2, 2.8);
        Pg.curve(function(x){ return x >= 1 ? S.evalInv(x) : NaN; }, AMBER2, 2.8);
      } else {
        Pg.curve(S.evalInv, AMBER2, 2.8);
      }

      /* Active point (x, y) on f^-1 and reflected point (y, x) on restricted f */
      var yVal = S.evalInv(xVal);
      var ok = isFinite(yVal);
      Pg.vline(xVal, ok ? 'rgba(200,144,42,0.45)' : 'rgba(225,29,72,0.55)', [3, 3]);
      if(ok){
        Pg.segment(xVal, yVal, yVal, xVal, TEAL, 1.5, [3, 3]);
        Pg.dot(yVal, xVal, INDIGO, 4.8);
        Pg.dot(xVal, yVal, AMBER2, 5.8);
      }
      c.restore();

      c.font = FONT;
      c.fillStyle = INDIGO;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.fillText('Amber: y = ' + S.name + '   |   Dashed Indigo: restricted ' + S.fwdName, padL.l, 4);

      /* Divider */
      c.save();
      c.strokeStyle = LINE;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(splitX, 8);
      c.lineTo(splitX, h - 8);
      c.stroke();
      c.restore();

      /* --- RIGHT PANE: UNIT CIRCLE PRINCIPAL RANGE ARC --- */
      var padR = {l: splitX + 12, r: 12, t: 24, b: 24};
      var viewUC = _fitView(-1.35, 1.35, -1.35, 1.35, w, h, padR);
      var Puc = new Plot(ctx, w, h, viewUC, padR);

      Puc.segment(-1.25, 0, 1.25, 0, AXIS, 1);
      Puc.segment(0, -1.25, 0, 1.25, AXIS, 1);

      /* Full faint unit circle */
      c.beginPath();
      for(var i = 0; i <= 100; i++){
        var a = 2 * Math.PI * i / 100;
        var ux = Puc.X(Math.cos(a)), uy = Puc.Y(Math.sin(a));
        if(i === 0) c.moveTo(ux, uy); else c.lineTo(ux, uy);
      }
      c.closePath();
      c.lineWidth = 1.3;
      c.strokeStyle = LINE;
      c.stroke();

      /* Highlight Principal Range Arc on Unit Circle */
      var aStart = (S.arcType.indexOf('right') === 0) ? -Math.PI / 2 : 0;
      var aEnd = (S.arcType.indexOf('right') === 0) ? Math.PI / 2 : Math.PI;
      c.beginPath();
      for(var j = 0; j <= 60; j++){
        var ang = aStart + (aEnd - aStart) * j / 60;
        var ax = Puc.X(Math.cos(ang)), ay = Puc.Y(Math.sin(ang));
        if(j === 0) c.moveTo(ax, ay); else c.lineTo(ax, ay);
      }
      c.lineWidth = 3.5;
      c.strokeStyle = AMBER2;
      c.stroke();

      /* Active angle ray on Unit Circle if in domain */
      if(ok){
        var rcx = Math.cos(yVal), rcy = Math.sin(yVal);
        Puc.segment(0, 0, rcx, rcy, INDIGO, 2.4);
        Puc.dot(rcx, rcy, AMBER2, 5.2);
      }

      c.font = FONT;
      c.fillStyle = MUTED;
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillText('Principal Range Arc', (splitX + w) / 2, 4);
      c.fillStyle = ok ? INDIGO : ROSE;
      c.fillText(ok ? ('θ = ' + fmt(yVal * 180 / Math.PI, 1) + '°') : 'Outside Domain ' + S.domTxt, (splitX + w) / 2, h - 20);

      /* Readouts */
      _set(pfx + 'XV', fmt(xVal, 2));
      _set(pfx + 'XOut', fmt(xVal, 3));
      _set(pfx + 'RadOut', ok ? (fmt(yVal, 3) + ' rad') : 'undefined (outside domain)');
      _set(pfx + 'DegOut', ok ? (fmt(yVal * 180 / Math.PI, 1) + '°') : 'undefined');
      _set(pfx + 'DomOut', S.domTxt);
      _set(pfx + 'RangeOut', S.rangeTxt);
      _set(pfx + 'CheckOut', ok ? (S.fwdName.replace('θ', fmt(yVal, 2)) + ' = ' + fmt(xVal, 3)) : 'Requires x ∈ ' + S.domTxt);
      updateDataView();
    }

    register(canvas, draw);

    function sync(){
      if(sFn){
        var newFn = sFn.value;
        /* Automatically snap xVal into valid domain when switching to arccsc/arcsec or arcsin/arccos */
        if((newFn === 'arccsc' || newFn === 'arcsec') && Math.abs(xVal) < 1){
          xVal = xVal >= 0 ? 1.5 : -1.5;
          if(sX) sX.value = xVal;
        } else if((newFn === 'arcsin' || newFn === 'arccos') && Math.abs(xVal) > 1){
          xVal = xVal >= 0 ? 0.5 : -0.5;
          if(sX) sX.value = xVal;
        }
        fnKey = newFn;
      }
      if(sX) xVal = parseFloat(sX.value);
      updateDataView();
      redrawAll();
    }
    if(sFn) sFn.addEventListener('change', sync);
    if(sX){ sX.addEventListener('input', sync); sX.addEventListener('change', sync); }
    sync();
  }

  // Initialize precalc track explorers
  initContExplorer('pcCont');
  initSeqLimExplorer('pcSeq');
  /* upgraded via CSMountSixTrigExplorer: pcTrig6 */
  /* upgraded via CSMountSixInvTrigExplorer: pcInvTrig6 */
  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-START === */
  window.CSMountSixTrigExplorer && window.CSMountSixTrigExplorer({ canvasId: 'pcTrig6Canvas', dataBtnId: 'pcTrig6DataBtn', prefix: 'pcTrig6' });
  window.CSMountSixInvTrigExplorer && window.CSMountSixInvTrigExplorer({ canvasId: 'pcInvTrig6Canvas', dataBtnId: 'pcInvTrig6DataBtn', prefix: 'pcInvTrig6' });
  window.CSMountSixTrigExplorer && window.CSMountSixTrigExplorer({ canvasId: 'uge_pccircles_trig6Canvas', dataBtnId: 'uge_pccircles_trig6DataBtn', prefix: 'uge_pccircles_trig6' });
  window.CSMountSixInvTrigExplorer && window.CSMountSixInvTrigExplorer({ canvasId: 'uge_pccircles_invtrig6Canvas', dataBtnId: 'uge_pccircles_invtrig6DataBtn', prefix: 'uge_pccircles_invtrig6' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_pcexp_mainfnCanvas', dataBtnId: 'uge_pcexp_mainfnDataBtn', prefix: 'uge_pcexp_mainfn', defaultFn: 'logarithmic' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_pcrational_mainfnCanvas', dataBtnId: 'uge_pcrational_mainfnDataBtn', prefix: 'uge_pcrational_mainfn', defaultFn: 'rational' });
  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-END === */
})(window.CSExplorerKit);

