/* Canvas explorers for the calculus track (Plan 5 Phase 5.015, ADR 0039).
   Moved verbatim out of modules/02-core-app.js. build.js minifies this file to
   public/js/ex/calculus.js, which base.njk loads only on the calculus page, right after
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

  /* ===================== LIMIT EXPLORER ===================== */
  (function(){
    var canvas=document.getElementById('limCanvas'); if(!canvas) return;
    var mode='hole', x=0.5;
    var view={xmin:-0.2,xmax:2.4,ymin:0,ymax:3.6};
    var slider=document.getElementById('limSlider'), sel=document.getElementById('limMode');
    var dataBtn=document.getElementById('limDataBtn'), dataPanel=document.getElementById('limDataPanel'),
        dataDesc=document.getElementById('limDataDesc'), dataRows=document.getElementById('limDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function f(xv){
      if(mode==='jump') return xv<1 ? (xv+0.5) : (0.5*xv+2);
      if(mode==='corner') return Math.abs(xv-1)+1.5;
      return xv+1;
    }
    function updateDataView(){
      var tgt = mode==='jump' ? 'DNE (1.5 ≠ 2.5)' : (mode==='corner' ? '1.500' : '2.000');
      _set('limTarget', tgt);
      if(!dataDesc) return;
      dataDesc.textContent=(mode==='jump'?'Piecewise jump discontinuity at x = 1 (left limit 1.5, right limit 2.5).':(mode==='corner'?'Continuous corner |x − 1| + 1.5 with limit 1.5 at x = 1.':'f(x) = (x² − 1)/(x − 1), removable hole at x = 1 with limit 2.'))+' At x = '+fmt(x,3)+', f(x) = '+fmt(f(x),3)+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var xv=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(xv), (mode==='hole'&&Math.abs(xv-1)<1e-9)?'undefined (hole)':fmt(f(xv))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      if(mode==='jump'){
        P.segment(-0.2,0.3,1,1.5,INDIGO,2.6);
        P.segment(1,2.5,2.4,3.2,INDIGO,2.6);
        P.ring(1,1.5,INDIGO,5.5);
        P.dot(1,2.5,INDIGO,5);
      } else {
        P.curve(f,INDIGO,2.6);
        if(mode==='hole') P.ring(1,2,INDIGO,5.5);
        else P.dot(1,1.5,INDIGO,4.5);
      }
      P.vline(x,'rgba(184,128,31,.5)',[4,4]);
      P.dot(x,f(x),AMBER2,5);
      P.segment(x,0,x,f(x),'rgba(184,128,31,.35)',1.2,[3,3]);
      updateDataView();
    }
    register(canvas,draw);
    function syncUi(){
      _set('limX',fmt(x,3)); _set('limXv',fmt(x,3)); _set('limFv',fmt(f(x),3));
      redrawAll();
    }
    function upd(){
      var t=parseInt(slider.value,10)/100;
      x=1+t*0.9; if(mode!=='corner'&&Math.abs(x-1)<0.012) x=(t<0?0.988:1.012);
      syncUi();
    }
    if(slider) slider.addEventListener('input',upd);
    if(sel) sel.addEventListener('change',function(){ mode=sel.value||'hole'; upd(); });
    if(makeDraggable&&slider){
      makeDraggable(canvas,function(px){
        var pl=canvas._csLastPlot; if(!pl) return;
        var wx=pl.v.xmin+((px-pl.pad.l)/Math.max(1,pl.w-pl.pad.l-pl.pad.r))*(pl.v.xmax-pl.v.xmin);
        var t=Math.max(-0.5,Math.min(0.5,(wx-1)/0.9));
        slider.value=String(Math.round(t*100));
        upd();
      });
    }
    upd();
  })();

  /* ===================== TANGENT EXPLORER ===================== */
  (function(){
    var fns={
      quad:{f:function(x){return 0.5*x*x;}, view:{xmin:-3.4,xmax:3.4,ymin:-1,ymax:6}},
      sin:{f:function(x){return Math.sin(x);}, view:{xmin:-1,xmax:7.3,ymin:-1.6,ymax:1.6}},
      cubic:{f:function(x){return x*x*x/3 - x;}, view:{xmin:-2.4,xmax:2.4,ymin:-1.6,ymax:1.6}}
    };
    var key='quad', a=null;
    var canvas=document.getElementById('tanCanvas'); if(!canvas) return;
    var sel=document.getElementById('tanFn'), slider=document.getElementById('tanSlider'),
        trace=document.getElementById('tanTrace');
    var dataBtn=document.getElementById('tanDataBtn'), dataPanel=document.getElementById('tanDataPanel'),
        dataDesc=document.getElementById('tanDataDesc'), dataRows=document.getElementById('tanDataRows');
    wireDataToggle(dataBtn,dataPanel);
    var FN_LABEL={ quad:'½x²', sin:'sin x', cubic:'⅓x³ − x' };
    function cur(){ return fns[key]; }
    function aFromSlider(){ var v=cur().view; return v.xmin+0.12*(v.xmax-v.xmin)+(parseInt(slider.value,10)/100)*0.76*(v.xmax-v.xmin); }
    function updateDataView(f,v,fa,m,tangent){
      if(!dataDesc) return;
      dataDesc.textContent='f(x) = '+FN_LABEL[key]+'. At a = '+fmt(a)+', f(a) = '+fmt(fa)+', tangent slope f′(a) = '+fmt(m)+'.'+(trace.checked?' The derivative curve f′(x) is also shown.':'');
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=v.xmin+(v.xmax-v.xmin)*i/(N-1); rows.push([fmt(x),fmt(f(x)),fmt(tangent(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var c=cur(), f=c.f, v=c.view;
      var P=new Plot(ctx,w,h,v,{l:34,r:12,t:14,b:26}); P.clear(); P.grid();
      if(trace.checked) P.curve(function(x){return dfdx(f,x);}, AMBER2, 2, [6,4]);
      P.curve(f,INDIGO,2.8);
      var m=dfdx(f,a), fa=f(a), L=(v.xmax-v.xmin)*0.28;
      var tangent=function(x){ return fa+m*(x-a); };
      P.segment(a-L,fa-m*L,a+L,fa+m*L,INDIGO2,2.4);
      if(trace.checked) P.dot(a,m,AMBER2,4.5);
      P.dot(a,fa,INDIGO,5.5);
      document.getElementById('tanF').textContent=fmt(fa);
      document.getElementById('tanD').textContent=fmt(m);
      document.getElementById('tanAv').textContent=fmt(a);
      updateDataView(f,v,fa,m,tangent);
    }
    a=aFromSlider();
    register(canvas,draw);
    function upd(){ a=aFromSlider(); draw_safe(); }
    function draw_safe(){ document.getElementById('tanAv').textContent=fmt(aFromSlider()); redrawAll(); }
    sel.addEventListener('change',function(){ key=sel.value; a=aFromSlider(); redrawAll(); });
    slider.addEventListener('input',function(){ a=aFromSlider(); redrawAll(); });
    trace.addEventListener('change',redrawAll);
  })();

  /* ===================== RIEMANN EXPLORER ===================== */
  (function(){
    var fns={
      parab:{f:function(x){return 0.25*x*x+0.5;}},
      sin:{f:function(x){return Math.sin(x)+1.2;}},
      line:{f:function(x){return 3-0.5*x;}}
    };
    var a=0,b=4, key='parab', n=6, rule='left';
    var view={xmin:-0.3,xmax:4.4,ymin:0,ymax:5};
    var canvas=document.getElementById('riCanvas'); if(!canvas) return;
    var sel=document.getElementById('riFn'), slider=document.getElementById('riSlider');
    var dataBtn=document.getElementById('riDataBtn'), dataPanel=document.getElementById('riDataPanel'),
        dataDesc=document.getElementById('riDataDesc'), dataRows=document.getElementById('riDataRows');
    wireDataToggle(dataBtn,dataPanel);
    var RULE_NAME={ left:'Left', right:'Right', mid:'Midpoint' };
    function f(){ return fns[key].f; }
    function sampleX(i,dx){ if(rule==='left') return a+i*dx; if(rule==='right') return a+(i+1)*dx; return a+(i+0.5)*dx; }
    function approx(){ var dx=(b-a)/n, s=0; for(var i=0;i<n;i++){ s+=f()(sampleX(i,dx))*dx; } return s; }
    function updateDataView(ap,ex){
      if(!dataDesc) return;
      var dx=(b-a)/n;
      dataDesc.textContent='Interval ['+fmt(a)+', '+fmt(b)+'] partitioned into '+n+' rectangles of width '+fmt(dx,3)+' using the '+(RULE_NAME[rule]||rule)+' rule. Approximate sum ≈ '+fmt(ap,3)+'. Exact value = '+fmt(ex,3)+' (error '+fmt(Math.abs(ex-ap),3)+').';
      var fn=f(), rows=[];
      for(var i=0;i<n;i++){ var xl=a+i*dx, xr=xl+dx, xs=sampleX(i,dx), hgt=fn(xs); rows.push([(i+1),'['+fmt(xl)+', '+fmt(xr)+']',fmt(xs),fmt(hgt),fmt(hgt*dx)]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var dx=(b-a)/n, fn=f();
      for(var i=0;i<n;i++){
        var xs=sampleX(i,dx), hgt=fn(xs), x0=P.X(a+i*dx), x1=P.X(a+(i+1)*dx), yb=P.Y(0), yt=P.Y(hgt);
        ctx.fillStyle='rgba(200,144,42,0.22)'; ctx.fillRect(x0, Math.min(yb,yt), (x1-x0), Math.abs(yb-yt));
        ctx.strokeStyle=AMBER; ctx.lineWidth=1; ctx.strokeRect(x0+0.5, Math.min(yb,yt)+0.5, (x1-x0)-1, Math.abs(yb-yt)-1);
      }
      P.curve(fn,INDIGO,2.8);
      var ex=integrate(fn,a,b,3000), ap=approx();
      document.getElementById('riApprox').textContent=fmt(ap,3);
      document.getElementById('riExact').textContent=fmt(ex,3);
      document.getElementById('riErr').textContent=fmt(Math.abs(ex-ap),3);
      document.getElementById('riNv').textContent=n;
      updateDataView(ap,ex);
    }
    register(canvas,draw);
    sel.addEventListener('change',function(){ key=sel.value; redrawAll(); });
    slider.addEventListener('input',function(){ n=parseInt(slider.value,10); redrawAll(); });
    document.querySelectorAll('#riCanvas')&&document.querySelectorAll('.radios button').forEach(function(btn){
      if(!btn.closest('.ex-controls').querySelector('#riSlider')) return;
      btn.addEventListener('click',function(){
        btn.parentNode.querySelectorAll('button').forEach(function(x){x.classList.remove('on');});
        btn.classList.add('on'); rule=btn.getAttribute('data-rule'); redrawAll();
      });
    });
  })();

  /* ===================== ACCUMULATION (FTC) ===================== */
  (function(){
    var f=function(t){ return 1.1+0.9*Math.sin(0.9*t); };
    var a0=0, b0=6.3, x=1.5;
    var topV={xmin:-0.2,xmax:6.6,ymin:0,ymax:2.4};
    var Amax;
    function A(xx){ return integrate(f,a0,xx,800); }
    var top=document.getElementById('accTop'), bot=document.getElementById('accBot');
    var slider=document.getElementById('accSlider');
    if(!top||!bot||!slider) return; /* only present on the Calculus page — every
      other track's page has no accTop/accBot/accSlider, so slider.addEventListener
      below threw "Cannot read properties of null" and killed the rest of this
      script block before window.goChapter (defined later in the same block) ever
      got assigned, leaving every non-Calculus track's chapter pane blank */
    var dataBtn=document.getElementById('accDataBtn'), dataPanel=document.getElementById('accDataPanel'),
        dataDesc=document.getElementById('accDataDesc'), dataRows=document.getElementById('accDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='f(t) = 1.1 + 0.9 sin(0.9t). A(x) = ∫₀ˣ f(t) dt, the accumulated area. At x = '+fmt(x)+', A(x) = '+fmt(A(x),3)+' and A′(x) = f(x) = '+fmt(f(x),3)+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var t=a0+(b0-a0)*i/(N-1); rows.push([fmt(t),fmt(f(t)),fmt(A(t),3)]); }
      renderDataRows(dataRows,rows);
    }
    function botView(){ return {xmin:-0.2,xmax:6.6,ymin:0,ymax:Amax*1.1}; }
    function drawTop(ctx,w,h){
      var P=new Plot(ctx,w,h,topV,{l:30,r:12,t:12,b:22}); P.clear(); P.grid();
      P.areaUnder(f,a0,x,'rgba(200,144,42,0.24)');
      P.curve(f,INDIGO,2.6);
      P.vline(x,'rgba(184,128,31,.55)',[4,4]);
      P.dot(x,f(x),AMBER2,4.5);
    }
    function drawBot(ctx,w,h){
      var P=new Plot(ctx,w,h,botView(),{l:30,r:12,t:12,b:22}); P.clear(); P.grid();
      P.curve(A,INDIGO2,2.6);
      var Ax=A(x), m=f(x), L=1.3;
      P.segment(x-L,Ax-m*L,x+L,Ax+m*L,AMBER,2,[5,4]); // slope of A equals f(x)
      P.vline(x,'rgba(184,128,31,.4)',[4,4]);
      P.dot(x,Ax,INDIGO,5);
      document.getElementById('accArea').textContent=fmt(Ax,3);
      document.getElementById('accSlope').textContent=fmt(m,3);
      document.getElementById('accXv').textContent=fmt(x);
      updateDataView();
    }
    Amax=A(b0);
    x=a0+0.35*(b0-a0);
    register(top,drawTop); register(bot,drawBot);
    slider.addEventListener('input',function(){ x=a0+(parseInt(slider.value,10)/100)*(b0-a0); x=Math.max(0.05,x); redrawAll(); });
  })();

  /* ===================== OPTIMIZATION (Calculus) ===================== */
  (function(){
    var canvas=document.getElementById('optCanvas'); if(!canvas) return;
    var L=10, W=8, xm=Math.min(L,W)/2;
    function V(x){ return x*(L-2*x)*(W-2*x); }
    var xstar=0, vstar=-Infinity;
    for(var t=0;t<=2000;t++){ var xx=xm*t/2000, vv=V(xx); if(vv>vstar){ vstar=vv; xstar=xx; } }
    var view={xmin:-0.15,xmax:xm+0.2,ymin:0,ymax:vstar*1.18}, x=1;
    var slider=document.getElementById('optX');
    var dataBtn=document.getElementById('optDataBtn'), dataPanel=document.getElementById('optDataPanel'),
        dataDesc=document.getElementById('optDataDesc'), dataRows=document.getElementById('optDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='V(x) = x(10 − 2x)(8 − 2x), the volume of a box folded from a '+L+'×'+W+' sheet with corner squares of side x cut out. Maximum V ≈ '+fmt(vstar,1)+' at x ≈ '+fmt(xstar,2)+'. At the current x = '+fmt(x,2)+', V = '+fmt(V(x),2)+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var xv=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(xv),fmt(V(xv),2)]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:36,r:12,t:14,b:26}); P.clear(); P.grid();
      P.curve(V,INDIGO,2.8);
      P.vline(xstar,'rgba(184,128,31,.4)',[4,4]);
      P.dot(xstar,vstar,AMBER2,5.5);
      P.dot(x,V(x),INDIGO,5);
      document.getElementById('optXv').textContent=fmt(x,2);
      document.getElementById('optV').textContent=fmt(V(x),2);
      document.getElementById('optMax').textContent='V ≈ '+fmt(vstar,1)+' at x ≈ '+fmt(xstar,2);
      updateDataView();
    }
    register(canvas,draw);
    slider.addEventListener('input',function(){ x=(parseInt(slider.value,10)/100)*xm; redrawAll(); });
    x=(25/100)*xm;
  })();

  /* ===================== AREA BETWEEN CURVES (Calculus) ===================== */
  (function(){
    var canvas=document.getElementById('abcCanvas'); if(!canvas) return;
    var c=2;
    function f(x){ return 4-x*x; }
    function g(x){ return x+c; }
    var view={xmin:-4,xmax:4,ymin:-3,ymax:5};
    var slider=document.getElementById('abcC');
    var dataBtn=document.getElementById('abcDataBtn'), dataPanel=document.getElementById('abcDataPanel'),
        dataDesc=document.getElementById('abcDataDesc'), dataRows=document.getElementById('abcDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(r,area){
      if(!dataDesc) return;
      dataDesc.textContent='f(x) = 4 − x² and g(x) = x '+(c>=0?'+ '+fmt(c,1):'− '+fmt(Math.abs(c),1))+'. '+(r?'They intersect at x = '+fmt(r[0],2)+' and x = '+fmt(r[1],2)+'. Enclosed area = '+fmt(area,3)+'.':'They do not intersect — no enclosed region.');
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(x),fmt(f(x)),fmt(g(x))]); }
      renderDataRows(dataRows,rows);
    }
    function roots(){ var disc=17-4*c; if(disc<0) return null; var s=Math.sqrt(disc); return [(-1-s)/2,(-1+s)/2]; }
    function fillBetween(P,ctx,a,b){
      ctx.save(); var pad=P.pad;
      ctx.beginPath(); ctx.rect(pad.l,pad.t,P.w-pad.l-pad.r,P.h-pad.t-pad.b); ctx.clip();
      ctx.beginPath(); var N=160; ctx.moveTo(P.X(a),P.Y(f(a)));
      for(var i=1;i<=N;i++){ var x=a+(b-a)*i/N; ctx.lineTo(P.X(x),P.Y(f(x))); }
      for(var j=N;j>=0;j--){ var x2=a+(b-a)*j/N; ctx.lineTo(P.X(x2),P.Y(g(x2))); }
      ctx.closePath(); ctx.fillStyle='rgba(200,144,42,0.22)'; ctx.fill(); ctx.restore();
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var r=roots(), area=0;
      if(r) fillBetween(P,ctx,r[0],r[1]);
      P.curve(f,INDIGO,2.8); P.curve(g,INDIGO2,2.4);
      if(r){
        P.dot(r[0],f(r[0]),AMBER2,5); P.dot(r[1],f(r[1]),AMBER2,5);
        area=integrate(function(x){ return f(x)-g(x); }, r[0], r[1], 2000);
        document.getElementById('abcLo').textContent='x = '+fmt(r[0],2)+' to '+fmt(r[1],2);
        document.getElementById('abcArea').textContent=fmt(area,3);
      } else { document.getElementById('abcLo').textContent='none'; document.getElementById('abcArea').textContent='0'; }
      document.getElementById('abcCv').textContent=fmt(c,1);
      document.getElementById('abcEq').textContent='y = 4 − x²   and   y = x '+(c>=0?'+ '+fmt(c,1):'− '+fmt(Math.abs(c),1));
      updateDataView(r, area);
    }
    register(canvas,draw);
    slider.addEventListener('input',function(){ c=parseFloat(slider.value); redrawAll(); });
  })();

  /* ===================== SLOPE FIELD (Calculus) ===================== */
  (function(){
    var canvas=document.getElementById('slopeCanvas_legacy_disabled'); if(!canvas) return;
    var fns={
      y:{f:function(x,y){return y;}, eq:'dy/dx = y', note:function(y0){return 'y = '+fmt(y0,2)+'·eˣ';}},
      x:{f:function(x,y){return x;}, eq:'dy/dx = x', note:function(y0){return 'y = x²/2 + '+fmt(y0,2);}},
      xmy:{f:function(x,y){return x-y;}, eq:'dy/dx = x − y', note:function(){return 'approaches y = x − 1';}}
    };
    var key='y', y0=1, view={xmin:-4,xmax:4,ymin:-4,ymax:4};
    var sel=document.getElementById('slopeFn'), sl=document.getElementById('slopeY0');
    var dataBtn=document.getElementById('slopeDataBtn'), dataPanel=document.getElementById('slopeDataPanel'),
        dataDesc=document.getElementById('slopeDataDesc'), dataRows=document.getElementById('slopeDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function f(x,y){ return fns[key].f(x,y); }
    /* Numerically steps the exact same solution curve drawSolution() draws
       (same Euler step hs), recording y at N evenly spaced target x's along
       the way — so the table matches the picture's own curve exactly,
       rather than being a separate re-derivation of it. */
    function sampleSolution(){
      var hs=0.03, N=9, targets=[], out={};
      for(var i=0;i<N;i++) targets.push(view.xmin+(view.xmax-view.xmin)*i/(N-1));
      function record(x,y){
        targets.forEach(function(t){ if(out[t]===undefined && Math.abs(x-t)<=hs/2) out[t]=y; });
      }
      var x=0, y=y0; record(x,y);
      while(x<view.xmax){ y+=f(x,y)*hs; x+=hs; record(x,y); if(Math.abs(y)>40) break; }
      x=0; y=y0;
      while(x>view.xmin){ y-=f(x,y)*hs; x-=hs; record(x,y); if(Math.abs(y)>40) break; }
      return targets.map(function(t){ return [t, out[t]]; });
    }
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='Slope field for '+fns[key].eq+', solution curve through (0, '+fmt(y0,1)+'): '+fns[key].note(y0)+'.';
      var samples=sampleSolution(), rows=[];
      for(var i=0;i<samples.length;i++){ rows.push([fmt(samples[i][0]), samples[i][1]===undefined?'—':fmt(samples[i][1])]); }
      renderDataRows(dataRows,rows);
    }
    function drawSolution(P,ctx,start){
      ctx.save(); var pad=P.pad;
      ctx.beginPath(); ctx.rect(pad.l,pad.t,P.w-pad.l-pad.r,P.h-pad.t-pad.b); ctx.clip();
      var hs=0.03, x, y;
      ctx.beginPath();
      x=0; y=start; ctx.moveTo(P.X(x),P.Y(y));
      while(x<view.xmax){ y+=f(x,y)*hs; x+=hs; ctx.lineTo(P.X(x),P.Y(y)); if(Math.abs(y)>40) break; }
      x=0; y=start; ctx.moveTo(P.X(x),P.Y(y));
      while(x>view.xmin){ y-=f(x,y)*hs; x-=hs; ctx.lineTo(P.X(x),P.Y(y)); if(Math.abs(y)>40) break; }
      ctx.strokeStyle=AMBER2; ctx.lineWidth=2.6; ctx.lineJoin='round'; ctx.stroke(); ctx.restore();
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var L=0.17;
      for(var gx=-4;gx<=4.001;gx+=0.5){
        for(var gy=-4;gy<=4.001;gy+=0.5){
          var ang=Math.atan(f(gx,gy)), dx=L*Math.cos(ang), dy=L*Math.sin(ang);
          P.segment(gx-dx,gy-dy,gx+dx,gy+dy,AXIS,1.2);
        }
      }
      drawSolution(P,ctx,y0);
      P.dot(0,y0,AMBER2,5);
      document.getElementById('slopeY0v').textContent=fmt(y0,1);
      document.getElementById('slopeEq').textContent=fns[key].eq;
      document.getElementById('slopeNote').textContent=fns[key].note(y0);
      updateDataView();
    }
    register(canvas,draw);
    sel.addEventListener('change',function(){ key=sel.value; redrawAll(); });
    sl.addEventListener('input',function(){ y0=parseFloat(sl.value); redrawAll(); });
  })();

  /* ===================== PARAMETRIC & POLAR (Calculus) ===================== */
  (function(){
    var canvas=document.getElementById('paramCanvas'); if(!canvas) return;
    var curves={
      ellipse:{ tmax:2*Math.PI, p:function(t){ return {x:2.5*Math.cos(t), y:1.6*Math.sin(t)}; } },
      cardioid:{ tmax:2*Math.PI, p:function(t){ var r=1.5*(1+Math.cos(t)); return {x:r*Math.cos(t), y:r*Math.sin(t)}; } },
      rose:{ tmax:2*Math.PI, p:function(t){ var r=2*Math.sin(3*t); return {x:r*Math.cos(t), y:r*Math.sin(t)}; } }
    };
    var key='ellipse', frac=0.42, view={xmin:-4,xmax:4,ymin:-3.2,ymax:3.2};
    var sel=document.getElementById('paramCurve'), sl=document.getElementById('paramT');
    var dataBtn=document.getElementById('paramDataBtn'), dataPanel=document.getElementById('paramDataPanel'),
        dataDesc=document.getElementById('paramDataDesc'), dataRows=document.getElementById('paramDataRows');
    wireDataToggle(dataBtn,dataPanel);
    var CURVE_LABEL={ ellipse:'ellipse ⟨2.5cos t, 1.6sin t⟩', cardioid:'cardioid r = 1.5(1+cos t)', rose:'rose r = 2sin(3t)' };
    function updateDataView(tcur,pt){
      if(!dataDesc) return;
      dataDesc.textContent='Tracing the '+CURVE_LABEL[key]+' from t = 0 to t = '+fmt(tcur,2)+'. Current point ('+fmt(pt.x,2)+', '+fmt(pt.y,2)+').';
      var N=9, rows=[], c=curves[key];
      for(var i=0;i<N;i++){ var t=tcur*i/(N-1), p=c.p(t); rows.push([fmt(t),fmt(p.x),fmt(p.y)]); }
      renderDataRows(dataRows,rows);
    }
    function poly(P,ctx,t0,t1,color,width){
      ctx.save(); var pad=P.pad;
      ctx.beginPath(); ctx.rect(pad.l,pad.t,P.w-pad.l-pad.r,P.h-pad.t-pad.b); ctx.clip();
      ctx.beginPath(); var N=400, c=curves[key];
      for(var i=0;i<=N;i++){ var t=t0+(t1-t0)*i/N, pt=c.p(t);
        if(i===0) ctx.moveTo(P.X(pt.x),P.Y(pt.y)); else ctx.lineTo(P.X(pt.x),P.Y(pt.y)); }
      ctx.strokeStyle=color; ctx.lineWidth=width; ctx.lineJoin='round'; ctx.stroke(); ctx.restore();
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var c=curves[key], tcur=frac*c.tmax;
      poly(P,ctx,0,c.tmax,LINE,1.6);
      poly(P,ctx,0,tcur,INDIGO,2.8);
      var pt=c.p(tcur); P.dot(pt.x,pt.y,AMBER2,5.5);
      document.getElementById('paramTv').textContent=fmt(tcur,2);
      document.getElementById('paramPt').textContent='('+fmt(pt.x,2)+', '+fmt(pt.y,2)+')';
      updateDataView(tcur,pt);
    }
    register(canvas,draw);
    sel.addEventListener('change',function(){ key=sel.value; redrawAll(); });
    sl.addEventListener('input',function(){ frac=parseInt(sl.value,10)/100; redrawAll(); });
  })();

  /* ===================== TAYLOR POLYNOMIALS (Calculus) ===================== */
  (function(){
    var canvas=document.getElementById('taylorCanvas'); if(!canvas) return;
    var N=2, view={xmin:-7,xmax:7,ymin:-2.6,ymax:2.6};
    var slider=document.getElementById('taylorN');
    var dataBtn=document.getElementById('taylorDataBtn'), dataPanel=document.getElementById('taylorDataPanel'),
        dataDesc=document.getElementById('taylorDataDesc'), dataRows=document.getElementById('taylorDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function fact(n){ var f=1; for(var i=2;i<=n;i++) f*=i; return f; }
    function taylor(x){ var s=0; for(var k=0;k<N;k++){ s+=Math.pow(-1,k)*Math.pow(x,2*k+1)/fact(2*k+1); } return s; }
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='Taylor polynomial for sin(x), degree '+(2*N-1)+' ('+N+' term'+(N===1?'':'s')+'), plotted against the real sin(x).';
      var Nn=9, rows=[];
      for(var i=0;i<Nn;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(Nn-1); rows.push([fmt(x),fmt(Math.sin(x)),fmt(taylor(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      P.curve(taylor,AMBER2,2.6);
      P.curve(Math.sin,INDIGO,2.8);
      document.getElementById('taylorNv').textContent=N;
      document.getElementById('taylorDeg').textContent='degree '+(2*N-1);
      updateDataView();
    }
    register(canvas,draw);
    slider.addEventListener('input',function(){ N=parseInt(slider.value,10); redrawAll(); });
  })();

  /* CH 0 — transform a parent function */
  (function(){
    var canvas=document.getElementById('fxnCanvas'); if(!canvas) return;
    var view={xmin:-5,xmax:5,ymin:-3,ymax:9}, a=1, h=0;
    function parent(x){ return x*x; }
    function g(x){ return a*(x-h)*(x-h); }
    var dataBtn=document.getElementById('fxnDataBtn'), dataPanel=document.getElementById('fxnDataPanel'),
        dataDesc=document.getElementById('fxnDataDesc'), dataRows=document.getElementById('fxnDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='g(x) = '+fmt(a,1)+'(x − '+fmt(h,1)+')². Vertex ('+fmt(h,1)+', 0), parabola '+(a>=0?'opens up':'opens down')+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(x),fmt(parent(x)),fmt(g(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:12,t:14,b:26}); P.clear(); P.grid();
      P.curve(parent,'rgba(86,97,115,.45)',1.6);
      P.curve(g,INDIGO,2.8);
      P.dot(h,g(h),AMBER2,5.5);
      document.getElementById('fxnVtx').textContent='('+fmt(h,1)+', 0)';
      document.getElementById('fxnDir').textContent=(a>=0?'opens up':'opens down');
      updateDataView();
    }
    register(canvas,draw);
    var sa=document.getElementById('fxnA'), sh=document.getElementById('fxnH');
    function upd(){
      a=parseInt(sa.value,10)/10; h=parseInt(sh.value,10)/10;
      document.getElementById('fxnAval').textContent=fmt(a,1);
      document.getElementById('fxnHval').textContent=fmt(h,1);
      redrawAll();
    }
    sa.addEventListener('input',upd); sh.addEventListener('input',upd); upd();
  })();

  /* CH 11 — partial sums of a geometric series */
  (function(){
    var canvas=document.getElementById('seriesCanvas'); if(!canvas) return;
    var N=6, NMAX=30, L=1;
    function partial(n){ return 1-Math.pow(0.5,n); }
    var view={xmin:0,xmax:NMAX,ymin:0,ymax:1.2};
    var dataBtn=document.getElementById('seriesDataBtn'), dataPanel=document.getElementById('seriesDataPanel'),
        dataDesc=document.getElementById('seriesDataDesc'), dataRows=document.getElementById('seriesDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(){
      if(!dataDesc) return;
      dataDesc.textContent='Series Σ(1/2)ⁿ, partial sums S(n) = 1 − (1/2)ⁿ. Limit as n→∞ is 1. At n = '+N+', S(n) = '+fmt(partial(N),4)+' (remaining distance to the limit: '+fmt(L-partial(N),4)+').';
      var rows=[];
      for(var n=1;n<=N;n++){ rows.push([n,fmt(partial(n),4)]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:34,r:12,t:14,b:26}); P.clear(); P.grid();
      P.segment(0,L,NMAX,L,'rgba(184,128,31,.7)',1.6,[5,5]);
      var c=P.ctx, n;
      c.strokeStyle='rgba(30,58,110,.35)'; c.lineWidth=1;
      for(n=2;n<=N;n++){ c.beginPath(); c.moveTo(P.X(n-1),P.Y(partial(n-1))); c.lineTo(P.X(n),P.Y(partial(n))); c.stroke(); }
      c.fillStyle=INDIGO;
      for(n=1;n<=N;n++){ c.beginPath(); c.arc(P.X(n),P.Y(partial(n)),3.2,0,7); c.fill(); }
      document.getElementById('serN').textContent=N;
      document.getElementById('serSv').textContent=fmt(partial(N),4);
      document.getElementById('serRv').textContent=fmt(L-partial(N),4);
      updateDataView();
    }
    register(canvas,draw);
    var s=document.getElementById('seriesN');
    function upd(){ N=parseInt(s.value,10); redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* CH 12 — vector addition */
  (function(){
    var canvas=document.getElementById('vecCanvas'); if(!canvas) return;
    var ux=3, uy=1, vmag=2.6, ang=50*Math.PI/180;
    var view={xmin:-3,xmax:6,ymin:-3,ymax:6,square:true,step:1};
    var dataBtn=document.getElementById('vecDataBtn'), dataPanel=document.getElementById('vecDataPanel'),
        dataDesc=document.getElementById('vecDataDesc'), dataRows=document.getElementById('vecDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(vx,vy,rx,ry){
      if(!dataDesc) return;
      var rmag=Math.sqrt(rx*rx+ry*ry);
      dataDesc.textContent='u = ⟨'+ux+', '+uy+'⟩ (fixed). v = ⟨'+fmt(vx,2)+', '+fmt(vy,2)+'⟩. Resultant u + v = ⟨'+fmt(rx,2)+', '+fmt(ry,2)+'⟩, magnitude '+fmt(rmag,3)+', angle '+fmt(Math.atan2(ry,rx)*180/Math.PI,1)+'°.';
      renderDataRows(dataRows,[
        ['u','⟨'+ux+', '+uy+'⟩',fmt(Math.sqrt(ux*ux+uy*uy),3)],
        ['v','⟨'+fmt(vx,2)+', '+fmt(vy,2)+'⟩',fmt(vmag,3)],
        ['u + v','⟨'+fmt(rx,2)+', '+fmt(ry,2)+'⟩',fmt(rmag,3)]
      ]);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear(); P.grid();
      var vx=vmag*Math.cos(ang), vy=vmag*Math.sin(ang), rx=ux+vx, ry=uy+vy;
      var ox=P.X(0), oy=P.Y(0), c=P.ctx;
      c.strokeStyle='rgba(86,97,115,.30)'; c.setLineDash([4,4]); c.lineWidth=1;
      c.beginPath(); c.moveTo(P.X(ux),P.Y(uy)); c.lineTo(P.X(rx),P.Y(ry)); c.lineTo(P.X(vx),P.Y(vy)); c.stroke(); c.setLineDash([]);
      arrow(c,ox,oy,P.X(ux),P.Y(uy),INDIGO,2.6);
      arrow(c,ox,oy,P.X(vx),P.Y(vy),AMBER2,2.6);
      arrow(c,ox,oy,P.X(rx),P.Y(ry),INK,3);
      document.getElementById('vcVx').textContent='\u27e8'+fmt(vx,2)+', '+fmt(vy,2)+'\u27e9';
      document.getElementById('vcMag').textContent=fmt(Math.sqrt(rx*rx+ry*ry),3);
      document.getElementById('vcAng').textContent=fmt(Math.atan2(ry,rx)*180/Math.PI,1)+'\u00b0';
      updateDataView(vx,vy,rx,ry);
    }
    register(canvas,draw);
    var s=document.getElementById('vecAng');
    function upd(){ ang=parseInt(s.value,10)*Math.PI/180; document.getElementById('vcA').textContent=parseInt(s.value,10)+'\u00b0'; redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* CH 13 — slicing a surface (partial derivative) */
  (function(){
    var canvas=document.getElementById('partialCanvas'); if(!canvas) return;
    var c=0, x0=1;
    function f(x,y){ return 3-0.2*x*x-0.15*y*y+0.25*x*y; }
    function g(x){ return f(x,c); }
    function fx(x,y){ return -0.4*x+0.25*y; }
    var view={xmin:-3.5,xmax:3.5,ymin:-1,ymax:4};
    var dataBtn=document.getElementById('partialDataBtn'), dataPanel=document.getElementById('partialDataPanel'),
        dataDesc=document.getElementById('partialDataDesc'), dataRows=document.getElementById('partialDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(m,y0,tangent){
      if(!dataDesc) return;
      dataDesc.textContent='f(x, y) = 3 − 0.2x² − 0.15y² + 0.25xy, sliced at y = c = '+fmt(c,1)+', giving g(x) = f(x, c). At x₀ = '+x0+', g(x₀) = '+fmt(y0,3)+', partial derivative fₓ(x₀, c) = '+fmt(m,3)+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(x),fmt(g(x)),fmt(tangent(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:32,r:12,t:14,b:26}); P.clear(); P.grid();
      P.curve(g,INDIGO,2.8);
      var m=fx(x0,c), y0=g(x0), Lh=1.6;
      var tangent=function(x){ return y0+m*(x-x0); };
      P.segment(x0-Lh,y0-m*Lh,x0+Lh,y0+m*Lh,AMBER2,2.2);
      P.dot(x0,y0,INK,5);
      document.getElementById('paF').textContent=fmt(g(x0),3);
      document.getElementById('paFx').textContent=fmt(m,3);
      updateDataView(m,y0,tangent);
    }
    register(canvas,draw);
    var s=document.getElementById('partialC');
    function upd(){ c=parseInt(s.value,10)/10; document.getElementById('paCval').textContent=fmt(c,1); redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* CH 12 — 3D helix view: the exact curve from Worked example 12.B,
     r(t) = <cos t, sin t, t>, with a point and velocity vector moving
     along it as t varies. Independent of the 2D vector-addition explorer
     above (a different topic in the same chapter) — same lazy-load-on-click
     discipline as the other ClipSAT3D explorers below. */
  (function(){
    var btn=document.getElementById('vec3dBtn'); if(!btn) return;
    var wrap=document.getElementById('vec3dWrap');
    var hint=document.getElementById('vec3dHint');
    var slider=document.getElementById('vec3dT');
    var tlab=document.getElementById('vh3dTlab');
    var rOut=document.getElementById('vh3dR');
    var speedOut=document.getElementById('vh3dSpeed');
    var built=false, H=null, pointMesh, velLine;
    var TMAX=4*Math.PI, HSCALE=4/TMAX, VLEN=1.4;
    var t=0;

    // r(t) exactly as printed in Example 12.B — x=cos t, y=sin t, z=t.
    // Rendered with world-Y as "up" (matching every other 3D explorer
    // here), so the rise (originally the z-component, t) climbs the Y
    // axis and the circle (x,y) lies flat in the X/Z plane.
    function rMath(tt){ return [Math.cos(tt), Math.sin(tt), tt]; }
    function worldPos(tt){ var p=rMath(tt); return [p[0], p[2]*HSCALE, p[1]]; }
    function worldVel(tt){ return [-Math.sin(tt), HSCALE, Math.cos(tt)]; }

    function buildCurveGeometry(T){
      var N=180, pts=[], i, tt, p;
      for(i=0;i<=N;i++){
        tt=TMAX*i/N; p=worldPos(tt);
        pts.push(new T.Vector3(p[0],p[1],p[2]));
      }
      return new T.BufferGeometry().setFromPoints(pts);
    }

    function build(mods){
      var T=mods.THREE, COLOR=ClipSAT3D.COLOR;
      H=ClipSAT3D.setup(wrap, mods, {az:0.8, el:0.4, dist:8.5, target:new T.Vector3(0,2,0)});

      var curveMat=new T.LineBasicMaterial({color:COLOR.INDIGO});
      H.scene.add(new T.Line(buildCurveGeometry(T), curveMat));

      var velGeo=new T.BufferGeometry();
      velGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(6),3));
      velLine=new T.Line(velGeo, new T.LineBasicMaterial({color:COLOR.AMBER, linewidth:2}));
      H.scene.add(velLine);

      pointMesh=new T.Mesh(new T.SphereGeometry(0.09,16,16), new T.MeshBasicMaterial({color:COLOR.INK}));
      H.scene.add(pointMesh);

      updateScene();
      H.render();
    }

    function updateScene(){
      if(!H) return;
      var p=worldPos(t), v=worldVel(t);
      var vlen=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]);
      pointMesh.position.set(p[0],p[1],p[2]);
      var pos=velLine.geometry.attributes.position;
      pos.setXYZ(0, p[0], p[1], p[2]);
      pos.setXYZ(1, p[0]+v[0]/vlen*VLEN, p[1]+v[1]/vlen*VLEN, p[2]+v[2]/vlen*VLEN);
      pos.needsUpdate=true;
      velLine.geometry.computeBoundingSphere();
    }

    function updateReadout(){
      var p=rMath(t), speed=Math.sqrt(Math.sin(t)*Math.sin(t)+Math.cos(t)*Math.cos(t)+1);
      tlab.textContent=fmt(t,2);
      rOut.textContent='⟨'+fmt(p[0],3)+', '+fmt(p[1],3)+', '+fmt(p[2],3)+'⟩';
      speedOut.textContent=fmt(speed,3);
    }

    function open3d(){
      wrap.hidden=false; hint.hidden=false;
      btn.setAttribute('aria-expanded','true');
      btn.textContent='🧊 Hide the 3D helix';
      if(built){ updateScene(); H.render(); return; }
      built=true;
      btn.disabled=true; btn.textContent='Loading 3D…';
      ClipSAT3D.load().then(function(mods){
        btn.disabled=false; btn.textContent='🧊 Hide the 3D helix';
        build(mods);
      }).catch(function(){
        built=false; // let a retry click actually retry, instead of re-showing an empty wrap forever
        btn.disabled=false; btn.textContent='🧊 View the helix from Example 12.B in 3D';
        wrap.hidden=true; hint.hidden=true;
        btn.setAttribute('aria-expanded','false');
        wrap.textContent='3D view failed to load — check your connection and try again.';
        wrap.hidden=false;
      });
    }
    function close3d(){
      wrap.hidden=true; hint.hidden=true;
      btn.setAttribute('aria-expanded','false');
      btn.textContent='🧊 View the helix from Example 12.B in 3D';
    }

    btn.addEventListener('click',function(){
      if(wrap.hidden) open3d(); else close3d();
    });
    slider.addEventListener('input',function(){
      t=parseInt(slider.value,10)/100;
      updateReadout();
      if(built){ updateScene(); H.render(); }
    });
    updateReadout();
  })();

  /* CH 13 — 3D surface view, refactored onto ClipSAT3D (was the one-off
     spike). Same f(x,y), same c-slider, same x0=1 point as the 2D slice
     above — just adds the surface those numbers actually live on. */
  (function(){
    var btn=document.getElementById('partial3dBtn'); if(!btn) return;
    var wrap=document.getElementById('partial3dWrap');
    var hint=document.getElementById('partial3dHint');
    var slider=document.getElementById('partialC');
    var built=false, H=null, surfaceMesh, planeMesh, tangentLine, pointMesh;
    var c=0, x0=1;
    function f(x,y){ return 3-0.2*x*x-0.15*y*y+0.25*x*y; }
    function fx(x,y){ return -0.4*x+0.25*y; }

    function buildSurfaceGeometry(T){
      var N=44, xmin=-3.5,xmax=3.5, ymin=-3.5,ymax=3.5;
      var geo=new T.PlaneGeometry(xmax-xmin, ymax-ymin, N, N);
      geo.rotateX(-Math.PI/2); // plane starts in XY; rotate so its "up" axis becomes world Z (height)
      var pos=geo.attributes.position;
      for(var i=0;i<pos.count;i++){
        /* BUGFIX (found while building the MVC track's own 3D explorers,
           which use this exact pattern correctly): rotateX(-PI/2) maps a
           vertex's pre-rotation local y to world z = -(local y), so
           reading domain_y back out as "-pos.getZ(i)" — the pre-fix
           formula — actually returns "local y" again, i.e. domain_y sits
           at world Z = -domain_y once you also account for how that
           local y was assigned in the first place, NOT world Z =
           domain_y like every other object in this same explorer
           (planeMesh/tangentLine/pointMesh below all place themselves at
           world Z = c, the raw slider value, unshifted). A concrete
           check: at x0=1, c=2, pointMesh sits at world Z=2 with height
           f(1,2)=2.7 (computed straight from c=2) — but the pre-fix
           surface showed height f(1,-2)=1.7 at that same world position,
           so the marker floated off the rendered surface everywhere
           except c=0. Dropping the negation (domain_y = pos.getZ(i)
           directly, matching the symmetric zero-shift domain here) makes
           the surface agree with where the plane/point/line already are. */
        var x=pos.getX(i), y=pos.getZ(i);
        pos.setY(i, f(x,y));
      }
      pos.needsUpdate=true;
      geo.computeVertexNormals();
      return geo;
    }

    function build(mods){
      var T=mods.THREE, COLOR=ClipSAT3D.COLOR;
      H=ClipSAT3D.setup(wrap, mods, {az:0.9, el:0.55, dist:11, target:new T.Vector3(0,1,0)});

      // Surface — schematic, not photorealistic: translucent fill + visible wireframe,
      // matching the "schematic, truthful, load-bearing only" figure convention used
      // everywhere else on the site.
      var surfGeo=buildSurfaceGeometry(T);
      var surfMat=new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.55, side:T.DoubleSide});
      surfaceMesh=new T.Mesh(surfGeo,surfMat);
      H.scene.add(surfaceMesh);
      var wireMat=new T.MeshBasicMaterial({color:COLOR.INDIGO, wireframe:true, transparent:true, opacity:0.25});
      H.scene.add(new T.Mesh(surfGeo,wireMat));

      // Slicing plane at y = c (amber, translucent) — the plane whose intersection
      // with the surface is exactly the curve g(x)=f(x,c) drawn in the 2D canvas.
      var planeGeo=new T.PlaneGeometry(7,5);
      var planeMat=new T.MeshBasicMaterial({color:COLOR.AMBER, transparent:true, opacity:0.22, side:T.DoubleSide});
      planeMesh=new T.Mesh(planeGeo,planeMat);
      planeMesh.rotation.x=Math.PI/2; // vertical plane, normal along world Y (the "c" axis)
      H.scene.add(planeMesh);

      // Tangent line + point, same numbers as the 2D readouts (#paF / #paFx).
      var tanGeo=new T.BufferGeometry();
      tanGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(6),3));
      var tanMat=new T.LineBasicMaterial({color:COLOR.AMBER, linewidth:2});
      tangentLine=new T.Line(tanGeo,tanMat);
      H.scene.add(tangentLine);
      pointMesh=new T.Mesh(new T.SphereGeometry(0.07,16,16), new T.MeshBasicMaterial({color:COLOR.INK}));
      H.scene.add(pointMesh);

      update();
      H.render();
    }

    function update(){
      if(!H) return;
      c=parseInt(slider.value,10)/10;
      planeMesh.position.set(0, 1.5, c);
      var m=fx(x0,c), y0=f(x0,c), Lh=1.6;
      var pos=tangentLine.geometry.attributes.position;
      pos.setXYZ(0, x0-Lh, y0-m*Lh, c);
      pos.setXYZ(1, x0+Lh, y0+m*Lh, c);
      pos.needsUpdate=true;
      tangentLine.geometry.computeBoundingSphere();
      pointMesh.position.set(x0, y0, c);
    }

    function open3d(){
      wrap.hidden=false; hint.hidden=false;
      btn.setAttribute('aria-expanded','true');
      btn.textContent='🧊 Hide 3D surface';
      if(built){ update(); H.render(); return; }
      built=true;
      btn.disabled=true; btn.textContent='Loading 3D…';
      ClipSAT3D.load().then(function(mods){
        btn.disabled=false; btn.textContent='🧊 Hide 3D surface';
        build(mods);
      }).catch(function(){
        built=false; // let a retry click actually retry, instead of re-showing an empty wrap forever
        btn.disabled=false; btn.textContent='🧊 View the full surface in 3D';
        wrap.hidden=true; hint.hidden=true;
        btn.setAttribute('aria-expanded','false');
        wrap.textContent='3D view failed to load — check your connection and try again.';
        wrap.hidden=false;
      });
    }
    function close3d(){
      wrap.hidden=true; hint.hidden=true;
      btn.setAttribute('aria-expanded','false');
      btn.textContent='🧊 View the full surface in 3D';
    }

    btn.addEventListener('click',function(){
      if(wrap.hidden) open3d(); else close3d();
    });
    slider.addEventListener('input',function(){ if(built){ update(); H.render(); } });
  })();

  /* CH 14 — double Riemann sum (heatmap grid) */
  (function(){
    var canvas=document.getElementById('doubleCanvas'); if(!canvas) return;
    var n=4, A=2, fmax=4, exact=8;
    function f(x,y){ return x+y; }
    var view={xmin:0,xmax:2,ymin:0,ymax:2};
    var dataBtn=document.getElementById('doubleDataBtn'), dataPanel=document.getElementById('doubleDataPanel'),
        dataDesc=document.getElementById('doubleDataDesc'), dataRows=document.getElementById('doubleDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(sum){
      if(!dataDesc) return;
      var dx=A/n;
      dataDesc.textContent='f(x, y) = x + y over ['+0+', '+A+']×['+0+', '+A+'], partitioned into an '+n+'×'+n+' grid ('+(n*n)+' cells, each '+fmt(dx,3)+'×'+fmt(dx,3)+', sampled at its midpoint). Riemann sum ≈ '+fmt(sum,3)+'. Exact double integral = '+exact+' (error '+fmt(Math.abs(exact-sum),3)+'). Too many cells to list individually at this n — this is the same sum the heatmap shades, not a re-derivation.';
      renderDataRows(dataRows,[
        ['grid',n+' × '+n],
        ['cells',n*n],
        ['cell size',fmt(dx,3)+' × '+fmt(dx,3)],
        ['Riemann sum (approx)',fmt(sum,3)],
        ['exact value',exact],
        ['error',fmt(Math.abs(exact-sum),3)]
      ]);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:30,r:12,t:14,b:26}); P.clear();
      var dx=A/n, sum=0, i, j, c=P.ctx;
      for(i=0;i<n;i++){ for(j=0;j<n;j++){
        var mx=(i+0.5)*dx, my=(j+0.5)*dx, val=f(mx,my); sum+=val*dx*dx;
        var al=0.12+0.6*(val/fmax);
        c.fillStyle='rgba(30,58,110,'+al.toFixed(3)+')';
        var px=P.X(i*dx), py=P.Y((j+1)*dx), pw=P.X((i+1)*dx)-px, ph=P.Y(j*dx)-py;
        c.fillRect(px,py,pw,ph);
      }}
      c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=1;
      var k;
      for(k=0;k<=n;k++){
        var gx=P.X(k*dx); c.beginPath(); c.moveTo(gx,P.Y(0)); c.lineTo(gx,P.Y(A)); c.stroke();
        var gy=P.Y(k*dx); c.beginPath(); c.moveTo(P.X(0),gy); c.lineTo(P.X(A),gy); c.stroke();
      }
      document.getElementById('dbCells').textContent=(n*n);
      document.getElementById('dbApprox').textContent=fmt(sum,3);
      document.getElementById('dbExact').textContent=exact;
      document.getElementById('dbNlab').textContent=n;
      updateDataView(sum);
    }
    register(canvas,draw);
    var s=document.getElementById('doubleN');
    function upd(){ n=parseInt(s.value,10); redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* CH 14 — 3D view: the same Riemann-sum boxes as stacked prisms of height
     f(midpoint), plus the exact plane z = x + y they approximate — the
     double integral IS the volume under that plane, and this is the volume.
     Shares n with the 2D grid slider (#doubleN) and ClipSAT3D with the
     partial-derivatives explorer above. Indigo = approximation (boxes),
     amber = exact (plane) — the same color coding the 2D readouts already
     use (.readrow.indigo for "approx", .readrow.amber for "exact"). */
  (function(){
    var btn=document.getElementById('double3dBtn'); if(!btn) return;
    var wrap=document.getElementById('double3dWrap');
    var hint=document.getElementById('double3dHint');
    var slider=document.getElementById('doubleN');
    var built=false, H=null, boxGroup=null, planeMesh=null;
    var A=2;
    function f(x,y){ return x+y; }

    function buildBoxes(T, COLOR, n){
      var group=new T.Group();
      var dx=A/n, shrink=0.92;
      var boxGeo=new T.BoxGeometry(1,1,1);
      var edgesGeo=new T.EdgesGeometry(boxGeo);
      var fillMat=new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.5, side:T.DoubleSide});
      var lineMat=new T.LineBasicMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.55});
      for(var i=0;i<n;i++){ for(var j=0;j<n;j++){
        var mx=(i+0.5)*dx, my=(j+0.5)*dx, val=f(mx,my);
        if(val<=0) continue; // f>0 on [0,2]^2 always, but guard degenerate n/height anyway
        var mesh=new T.Mesh(boxGeo, fillMat);
        mesh.scale.set(dx*shrink, val, dx*shrink);
        mesh.position.set(mx-1, val/2, my-1); // domain [0,2]^2 shifted to center at origin
        group.add(mesh);
        var edges=new T.LineSegments(edgesGeo, lineMat);
        edges.scale.copy(mesh.scale); edges.position.copy(mesh.position);
        group.add(edges);
      }}
      return group;
    }

    function build(mods){
      var T=mods.THREE, COLOR=ClipSAT3D.COLOR;
      H=ClipSAT3D.setup(wrap, mods, {az:0.7, el:0.5, dist:6.5, target:new T.Vector3(0,0.8,0),
        axisSegs:[[[-1.3,0,0],[1.3,0,0]],[[0,-0.2,0],[0,3,0]],[[0,0,-1.3],[0,0,1.3]]]});

      // Exact surface — flat here since f(x,y)=x+y is linear, which is exactly
      // the point: the boxes' staircase top approaches this plane as n grows.
      var planeGeo=new T.PlaneGeometry(2,2,1,1);
      planeGeo.rotateX(-Math.PI/2);
      var pos=planeGeo.attributes.position;
      // BUGFIX: see the matching comment in the partial-derivatives 3D
      // explorer above — domain_y must be pos.getZ(k)+shift (not
      // -pos.getZ(k)+shift) to agree with where buildBoxes() below
      // already places each box (mesh.position.set(mx-1, val/2, my-1) —
      // i.e. world Z = domain_y - 1, the same shift used here).
      for(var k=0;k<pos.count;k++){ pos.setY(k, f(pos.getX(k)+1, pos.getZ(k)+1)); }
      pos.needsUpdate=true; planeGeo.computeVertexNormals();
      var planeMat=new T.MeshLambertMaterial({color:COLOR.AMBER, transparent:true, opacity:0.35, side:T.DoubleSide});
      planeMesh=new T.Mesh(planeGeo, planeMat);
      H.scene.add(planeMesh);
      var wireMat=new T.MeshBasicMaterial({color:COLOR.AMBER, wireframe:true, transparent:true, opacity:0.3});
      H.scene.add(new T.Mesh(planeGeo, wireMat));

      update();
      H.render();
    }

    function update(){
      if(!H) return;
      var n=parseInt(slider.value,10);
      if(boxGroup){ H.scene.remove(boxGroup); }
      boxGroup=buildBoxes(H.THREE, ClipSAT3D.COLOR, n);
      H.scene.add(boxGroup);
    }

    function open3d(){
      wrap.hidden=false; hint.hidden=false;
      btn.setAttribute('aria-expanded','true');
      btn.textContent='🧊 Hide 3D view';
      if(built){ update(); H.render(); return; }
      built=true;
      btn.disabled=true; btn.textContent='Loading 3D…';
      ClipSAT3D.load().then(function(mods){
        btn.disabled=false; btn.textContent='🧊 Hide 3D view';
        build(mods);
      }).catch(function(){
        built=false;
        btn.disabled=false; btn.textContent='🧊 View the Riemann boxes in 3D';
        wrap.hidden=true; hint.hidden=true;
        btn.setAttribute('aria-expanded','false');
        wrap.textContent='3D view failed to load — check your connection and try again.';
        wrap.hidden=false;
      });
    }
    function close3d(){
      wrap.hidden=true; hint.hidden=true;
      btn.setAttribute('aria-expanded','false');
      btn.textContent='🧊 View the Riemann boxes in 3D';
    }

    btn.addEventListener('click',function(){ if(wrap.hidden) open3d(); else close3d(); });
    slider.addEventListener('input',function(){ if(built){ update(); H.render(); } });
  })();

  /* CH 15 — vector field, divergence & curl */
  (function(){
    var canvas=document.getElementById('fieldCanvas'); if(!canvas) return;
    var t=1;
    function F(x,y){ return { x:-t*y+(1-t)*x, y:t*x+(1-t)*y }; }
    var view={xmin:-2.2,xmax:2.2,ymin:-2.2,ymax:2.2,square:true};
    var dataBtn=document.getElementById('fieldDataBtn'), dataPanel=document.getElementById('fieldDataPanel'),
        dataDesc=document.getElementById('fieldDataDesc'), dataRows=document.getElementById('fieldDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(div,curl,type){
      if(!dataDesc) return;
      dataDesc.textContent='F(x, y) = '+fmt(t,2)+'⟨−y, x⟩ + '+fmt(1-t,2)+'⟨x, y⟩, blend t = '+fmt(t,2)+'. Divergence ∇·F = '+fmt(div,2)+'. Curl ∇×F = '+fmt(curl,2)+'. Field is '+type+'.';
      var rows=[], step=1.1;
      for(var x=-2.2;x<=2.2001;x+=step){ for(var y=-2.2;y<=2.2001;y+=step){
        var v=F(x,y); rows.push(['('+fmt(x,1)+', '+fmt(y,1)+')','⟨'+fmt(v.x,2)+', '+fmt(v.y,2)+'⟩']);
      }}
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,h){
      var P=new Plot(ctx,w,h,view,{l:28,r:12,t:12,b:24}); P.clear(); P.grid();
      var step=0.7, scale=0.16, x, y, c=P.ctx;
      for(x=-2;x<=2.0001;x+=step){ for(y=-2;y<=2.0001;y+=step){
        var v=F(x,y), mag=Math.sqrt(v.x*v.x+v.y*v.y)||1e-6, len=Math.min(0.5,scale*mag);
        arrow(c,P.X(x),P.Y(y),P.X(x+v.x/mag*len),P.Y(y+v.y/mag*len),'rgba(30,58,110,.85)',1.5);
      }}
      document.getElementById('fdDiv').textContent=fmt(2*(1-t),2);
      document.getElementById('fdCurl').textContent=fmt(2*t,2);
      var type=(t>0.5?'rotational':'source-like');
      document.getElementById('fdType').textContent=type;
      document.getElementById('fdTlab').textContent=fmt(t,2);
      updateDataView(2*(1-t),2*t,type);
    }
    register(canvas,draw);
    var s=document.getElementById('fieldT');
    function upd(){ t=parseInt(s.value,10)/100; redrawAll(); }
    s.addEventListener('input',upd); upd();
  })();

  /* CH 15 — 3D view: the same field F(x,y) = t·⟨-y,x⟩ + (1-t)·⟨x,y⟩ drawn
     as arrows lying flat in the plane (world Y = 0 — this field genuinely
     has no z-component, it lives in the plane), plus one vertical arrow at
     the origin whose length is the curl ∇×F = 2t — the thing a flat 2D
     picture structurally cannot show: curl points OUT of the plane the
     field lives in. Same blend slider (#fieldT), same F(x,y), same
     divergence/curl numbers as the 2D readouts (#fdDiv/#fdCurl). Indigo =
     the field (matches .readrow.indigo for divergence), amber = curl
     (matches .readrow.amber for curl). */
  (function(){
    var btn=document.getElementById('field3dBtn'); if(!btn) return;
    var wrap=document.getElementById('field3dWrap');
    var hint=document.getElementById('field3dHint');
    var slider=document.getElementById('fieldT');
    var built=false, H=null, fieldGroup=null, curlArrow=null;
    var t=1;
    function F(x,y){ return {x:-t*y+(1-t)*x, y:t*x+(1-t)*y}; }

    function build(mods){
      var T=mods.THREE;
      H=ClipSAT3D.setup(wrap, mods, {az:0.75, el:0.5, dist:7.5, target:new T.Vector3(0,0.4,0),
        axisSegs:[[[-2.2,0,0],[2.2,0,0]],[[0,-0.2,0],[0,2.4,0]],[[0,0,-2.2],[0,0,2.2]]]});
      update();
      H.render();
    }

    function update(){
      if(!H) return;
      var T=H.THREE, COLOR=ClipSAT3D.COLOR;
      t=parseInt(slider.value,10)/100;

      if(fieldGroup) H.scene.remove(fieldGroup);
      fieldGroup=new T.Group();
      var step=0.8, scale=0.5;
      for(var x=-2;x<=2.0001;x+=step){ for(var y=-2;y<=2.0001;y+=step){
        var v=F(x,y), mag=Math.sqrt(v.x*v.x+v.y*v.y)||1e-6;
        var len=Math.min(0.9, 0.25+scale*mag);
        // Field lies flat in the plane: x-component -> world X, y-component -> world Z, world Y = 0.
        var dir=new T.Vector3(v.x/mag, 0, v.y/mag);
        var origin=new T.Vector3(x, 0, y);
        var ah=new T.ArrowHelper(dir, origin, len, COLOR.INDIGO, len*0.28, len*0.18);
        fieldGroup.add(ah);
      }}
      H.scene.add(fieldGroup);

      if(curlArrow) H.scene.remove(curlArrow);
      var curl=2*t; // matches #fdCurl exactly
      if(Math.abs(curl)>1e-4){
        curlArrow=new T.ArrowHelper(
          new T.Vector3(0, curl>=0?1:-1, 0), new T.Vector3(0,0,0),
          Math.max(0.4, Math.abs(curl)*0.75), COLOR.AMBER, 0.28, 0.18
        );
        H.scene.add(curlArrow);
      } else {
        curlArrow=null;
      }
    }

    function open3d(){
      wrap.hidden=false; hint.hidden=false;
      btn.setAttribute('aria-expanded','true');
      btn.textContent='🧊 Hide 3D view';
      if(built){ update(); H.render(); return; }
      built=true;
      btn.disabled=true; btn.textContent='Loading 3D…';
      ClipSAT3D.load().then(function(mods){
        btn.disabled=false; btn.textContent='🧊 Hide 3D view';
        build(mods);
      }).catch(function(){
        built=false;
        btn.disabled=false; btn.textContent='🧊 View in 3D — watch curl lift out of the plane';
        wrap.hidden=true; hint.hidden=true;
        btn.setAttribute('aria-expanded','false');
        wrap.textContent='3D view failed to load — check your connection and try again.';
        wrap.hidden=false;
      });
    }
    function close3d(){
      wrap.hidden=true; hint.hidden=true;
      btn.setAttribute('aria-expanded','false');
      btn.textContent='🧊 View in 3D — watch curl lift out of the plane';
    }

    btn.addEventListener('click',function(){ if(wrap.hidden) open3d(); else close3d(); });
    slider.addEventListener('input',function(){ if(built){ update(); H.render(); } });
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
      } else if(tCase === 'osc'){
        var isOsc = Math.abs(x - cVal) < eps;
        var yOsc = isOsc ? 0 : Math.sin(2 / (x - cVal));
        return {
          y: yOsc, leftLim: 'DNE (oscillates)', rightLim: 'DNE (oscillates)', fAtC: 0,
          name: 'Case 6 · Oscillating Discontinuity',
          cond1: true, cond2: false, cond3: false,
          status: 'Essential Discontinuity ❌ (Infinitely oscillates in [−1, 1])'
        };
      } else if(tCase === 'endpoint'){
        var isLeft = x < cVal;
        var yEnd = isLeft ? null : (Math.sqrt(Math.max(0, x - cVal)) + 1.5);
        return {
          y: yEnd, leftLim: 'DNE (x < 1 outside domain)', rightLim: '1.500', fAtC: 1.5,
          name: 'Case 7 · Endpoint / One-Sided Continuity',
          cond1: true, cond2: false, cond3: false,
          status: 'One-Sided Continuity ✔ (Continuous from right: lim x→1⁺ = f(1) = 1.5)'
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
      } else if(currCase === 'endpoint'){
        var cEnd = ctx; cEnd.save(); cEnd.beginPath();
        cEnd.rect(P.X(cVal), P.pad.t, P.w - P.pad.r - P.X(cVal), P.h - P.pad.t - P.pad.b); cEnd.clip();
        P.curve(function(x){ return x >= cVal ? (Math.sqrt(x - cVal) + 1.5) : null; }, INDIGO, 2.6);
        cEnd.restore();
        P.dot(cVal, 1.5, INDIGO, 5.5);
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

  /* ===================== EPSILON-DELTA LIMIT EXPLORER ===================== */
  function initEpsDeltaExplorer(pfx){
    var canvas=document.getElementById(pfx+'Canvas'); if(!canvas) return;
    var sEps=document.getElementById(pfx+'Eps'), sDelta=document.getElementById(pfx+'Delta');
    var elEpsV=document.getElementById(pfx+'EpsV'), elDeltaV=document.getElementById(pfx+'DeltaV'),
        elMaxDelta=document.getElementById(pfx+'MaxDelta'), elValid=document.getElementById(pfx+'Valid');
    var dataBtn=document.getElementById(pfx+'DataBtn'), dataPanel=document.getElementById(pfx+'DataPanel'),
        dataDesc=document.getElementById(pfx+'DataDesc'), dataRows=document.getElementById(pfx+'DataRows');
    wireDataToggle(dataBtn,dataPanel);

    var cVal = 2.0, LVal = 3.0;
    function f(x){ return 2*x - 1; }
    var view = {xmin: 0.5, xmax: 3.5, ymin: 0.5, ymax: 5.5};

    var epsVal = 0.50, deltaVal = 0.25;

    function updateDataView(){
      if(!dataDesc) return;
      var maxDelta = epsVal / 2;
      var isValid = deltaVal <= maxDelta + 1e-5;
      dataDesc.textContent = 'Precise (ε, δ) definition visualizer for f(x) = 2x − 1 at target point c = 2, limit L = 3. Current error tolerance ε = ' + fmt(epsVal, 2) + ' (corridor [' + fmt(LVal - epsVal, 2) + ', ' + fmt(LVal + epsVal, 2) + ']), probe radius δ = ' + fmt(deltaVal, 2) + ' (interval [' + fmt(cVal - deltaVal, 2) + ', ' + fmt(cVal + deltaVal, 2) + ']). Maximum valid δ = ε / 2 = ' + fmt(maxDelta, 3) + '. Condition 0 < |x - 2| < δ ⇒ |f(x) - 3| < ε is ' + (isValid ? 'SATISFIED ✔' : 'VIOLATED (δ too large, curve escapes ε-corridor) ❌') + '.';

      var sampleXs = [cVal - deltaVal, cVal - deltaVal/2, cVal, cVal + deltaVal/2, cVal + deltaVal];
      var rows = [];
      for(var i=0; i<sampleXs.length; i++){
        var sx = sampleXs[i];
        var sy = f(sx);
        var err = Math.abs(sy - LVal);
        var inBand = err < epsVal + 1e-5;
        rows.push([fmt(sx, 3), fmt(sy, 3), fmt(err, 3), inBand ? 'Inside ε-band ✔' : 'Escapes band ❌']);
      }
      renderDataRows(dataRows, rows);
    }

    function draw(ctx, w, h){
      var P = new Plot(ctx, w, h, view, {l: 34, r: 14, t: 16, b: 26});
      P.clear(); P.grid();

      var maxDelta = epsVal / 2;
      var isValid = deltaVal <= maxDelta + 1e-5;

      var Ytop = P.Y(LVal + epsVal), Ybot = P.Y(LVal - epsVal);
      ctx.fillStyle = isValid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)';
      ctx.fillRect(P.pad.l, Ytop, P.w - P.pad.l - P.pad.r, Ybot - Ytop);

      P.segment(view.xmin, LVal + epsVal, view.xmax, LVal + epsVal, isValid ? GREEN : RED, 1.2, [4, 4]);
      P.segment(view.xmin, LVal - epsVal, view.xmax, LVal - epsVal, isValid ? GREEN : RED, 1.2, [4, 4]);

      var Xleft = P.X(cVal - deltaVal), Xright = P.X(cVal + deltaVal);
      ctx.fillStyle = 'rgba(99, 102, 241, 0.10)';
      ctx.fillRect(Xleft, P.pad.t, Xright - Xleft, P.h - P.pad.t - P.pad.b);

      P.vline(cVal - deltaVal, INDIGO2, [5, 4]);
      P.vline(cVal + deltaVal, INDIGO2, [5, 4]);

      P.curve(f, INDIGO, 2.2);
      P.segment(cVal - deltaVal, f(cVal - deltaVal), cVal + deltaVal, f(cVal + deltaVal), isValid ? GREEN : RED, 3.4);
      P.ring(cVal, LVal, AMBER2, 6);

      if(elEpsV) elEpsV.textContent = fmt(epsVal, 2);
      if(elDeltaV) elDeltaV.textContent = fmt(deltaVal, 2);
      if(elMaxDelta) elMaxDelta.textContent = fmt(maxDelta, 3);
      if(elValid){
        elValid.textContent = isValid ? 'Valid: curve inside ε-band ✔' : 'Too large: curve escapes ε-band ❌';
        elValid.style.color = isValid ? 'var(--emerald, #10b981)' : 'var(--crimson, #ef4444)';
      }

      updateDataView();
    }

    register(canvas, draw);

    function syncState(){
      if(sEps) epsVal = parseFloat(sEps.value);
      if(sDelta) deltaVal = parseFloat(sDelta.value);
      updateDataView();
      redrawAll();
    }

    if(sEps){ sEps.addEventListener('input', syncState); sEps.addEventListener('change', syncState); }
    if(sDelta){ sDelta.addEventListener('input', syncState); sDelta.addEventListener('change', syncState); }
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

  // Initialize calculus track explorers
  initContExplorer('calcCont');
  initEpsDeltaExplorer('calcEps');
  initSeqLimExplorer('calcSeq');


  /* ===================== BESPOKE TOPIC-SPECIFIC EXPLORERS ===================== */
  function _mountBespokeExplorer(cfg){
    var canvas = document.getElementById(cfg.canvasId);
    if(!canvas || canvas._bespokeMounted) return;
    canvas._bespokeMounted = true;

    var _elS0 = document.getElementById(cfg.s0Id), _elS1 = document.getElementById(cfg.s1Id);
    var _elV0 = document.getElementById(cfg.v0Id), _elV1 = document.getElementById(cfg.v1Id);
    var _elR0 = document.getElementById(cfg.r0Id), _elR1 = document.getElementById(cfg.r1Id), _elR2 = document.getElementById(cfg.r2Id);
    var dBtn = document.getElementById(cfg.dataBtnId), dPanel = document.getElementById(cfg.dataPanelId),
        dDesc = document.getElementById(cfg.dataDescId), dRows = document.getElementById(cfg.dataRowsId);
    wireDataToggle(dBtn, dPanel);

    var mode = cfg.mode;
    var view = cfg.square ? {xmin:-5, xmax:5, ymin:-4.5, ymax:4.5, square:true, step:1} : {xmin:-4.5, xmax:4.5, ymin:-3.8, ymax:4.2};
    if(mode==='pacing_score') view = {xmin:0, xmax:5, ymin:0, ymax:135};
    else if(mode==='crv_pdf') view = {xmin:-0.3, xmax:4.4, ymin:-0.05, ymax:0.48};
    else if(mode==='slopefield') view = {xmin:0, xmax:4.5, ymin:-0.3, ymax:5.2};
    else if(mode==='ztest' || mode==='emp_rule') view = {xmin:-3.6, xmax:3.6, ymin:-0.04, ymax:0.46};
    else if(mode==='trapezium') view = {xmin:-0.3, xmax:5.4, ymin:-0.1, ymax:1.15};
    else if(mode==='cobweb') view = {xmin:0, xmax:4.2, ymin:0, ymax:4.2, square:true, step:1};
    else if(mode==='poisson' || mode==='binomial' || mode==='geom_wait') view = {xmin:-0.8, xmax:12.8, ymin:0, ymax:0.45};
    else if(mode==='clt_ci') view = {xmin:-3.5, xmax:3.5, ymin:-0.05, ymax:0.95};
    else if(mode==='harmonic') view = {xmin:0, xmax:6.5, ymin:-5.8, ymax:5.8};
    else if(mode==='euclid_gcd') view = {xmin:-2, xmax:52, ymin:-4, ymax:52, square:true, step:10};
    else if(mode==='geom_series') view = {xmin:0, xmax:9, ymin:-2.5, ymax:12};
    else if(mode==='kinematics' || mode==='suvat') view = {xmin:0, xmax:5.2, ymin:-5.5, ymax:9.5};
    else if(mode==='linear_law' || mode==='exp_doubling') view = {xmin:-1.5, xmax:4.2, ymin:-2.0, ymax:9.5};
    else if(mode==='boxplot') view = {xmin:2, xmax:32, ymin:0, ymax:6};
    else if(mode==='rate_accum') view = {xmin:0, xmax:6.2, ymin:0, ymax:6.5};
    else if(mode==='ogive') view = {xmin:0, xmax:7, ymin:0, ymax:108};
    else if(mode==='drv_spike') view = {xmin:0.2, xmax:5.8, ymin:-0.06, ymax:0.48};
    else if(mode==='incline_energy' || mode==='forces_eq') view = {xmin:-1, xmax:6.5, ymin:-1, ymax:5.5, square:true, step:1};
    else if(mode==='atwood') view = {xmin:-3.5, xmax:3.5, ymin:-4.5, ymax:2.5, square:true, step:1};
    else if(mode==='venn_prob') view = {xmin:-4.2, xmax:4.2, ymin:-2.8, ymax:2.8, square:true, step:1};
    else if(mode==='cast_circle') view = {xmin:-2.2, xmax:5.2, ymin:-1.8, ymax:1.8, square:true, step:1};
    else if(mode==='usub') view = {xmin:-0.2, xmax:5.2, ymin:-1.3, ymax:2.4};
    else if(mode==='contingency' || mode==='bayes_rule') view = {xmin:0, xmax:4.5, ymin:0, ymax:1.15};
    else if(mode==='similar_solids' || mode==='cavalieri') view = {xmin:-4.8, xmax:5.2, ymin:-0.8, ymax:5.8, square:true, step:1};
    else if(mode==='data_transform') view = {xmin:-6, xmax:9, ymin:0, ymax:4};
    else if(mode==='error_bounds') view = {xmin:-0.5, xmax:9.5, ymin:-0.5, ymax:6.0, square:true, step:1};
    else if(mode==='hist_density') view = {xmin:0, xmax:6.8, ymin:0, ymax:32};
    else if(mode==='mle_gauss') view = {xmin:-3.5, xmax:5.0, ymin:-0.45, ymax:0.65};
    else if(mode==='grad_descent') view = {xmin:-3.5, xmax:5.0, ymin:-0.5, ymax:14.0};
    else if(mode==='sigmoid_log') view = {xmin:-4.2, xmax:4.2, ymin:-0.15, ymax:1.2};
    else if(mode==='cosine_embed') view = {xmin:-1.5, xmax:1.5, ymin:-1.5, ymax:1.5, square:true, step:0.5};
    else if(mode==='heaviside_laplace' || mode==='resonance_beats' || mode==='wronskian_green') view = {xmin:0, xmax:6.5, ymin:-3.2, ymax:3.2};

    var chApi = attachChallenge(canvas, {
      prompt: cfg.challengePrompt,
      check: function(st){ return cfg.checkFn(st.a, st.b); }
    });

    function _erf(x){
      var sg = x < 0 ? -1 : 1; x = Math.abs(x);
      var t = 1 / (1 + 0.3275911 * x);
      var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
      return sg * y;
    }
    function _comb(n, k){
      if(k<0 || k>n) return 0;
      k = Math.min(k, n - k);
      var res = 1;
      for(var i=1; i<=k; i++) res = res * (n - k + i) / i;
      return Math.round(res);
    }
    function _fact(n){ var r=1; for(var i=2;i<=n;i++) r*=i; return r; }

    var lastP = null;
    function draw(ctx, w, h){
      var P = new Plot(ctx, w, h, view, {l:34, r:14, t:14, b:24});
      lastP = P;
      P.clear(); P.grid();
      var a = _elS0 ? parseFloat(_elS0.value) : cfg.s0Val;
      var b = _elS1 ? parseFloat(_elS1.value) : cfg.s1Val;
      if(_elV0) _elV0.textContent = fmt(a, cfg.s0Step < 0.1 ? 2 : (cfg.s0Step < 1 ? 1 : 0));
      if(_elV1) _elV1.textContent = fmt(b, cfg.s1Step < 0.1 ? 2 : (cfg.s1Step < 1 ? 1 : 0));

      var out0 = '—', out1 = '—', out2 = '—', rows = [];
      var TEAL = TEAL;

      if(mode === 'pacing_score'){
        var tot = a + b, maxTot = (_elS0 && parseFloat(_elS0.max) > 40) ? 125 : ((_elS0 && parseFloat(_elS0.max) === 45) ? 108 : 50);
        if(_elS0 && parseFloat(_elS0.max) === 20 && _elS1 && parseFloat(_elS1.max) === 38) maxTot = 58;
        var cutAStar = maxTot * 0.84, cutA = maxTot * 0.72, cutB = maxTot * 0.60;
        P.polygon([[0.6,0],[1.4,0],[1.4,a],[0.6,a]], 'rgba(30,58,110,0.25)', INDIGO, 2);
        P.polygon([[1.8,0],[2.6,0],[2.6,b],[1.8,b]], 'rgba(14,159,143,0.25)', TEAL, 2);
        P.polygon([[3.1,0],[4.1,0],[4.1,tot],[3.1,tot]], 'rgba(200,144,42,0.32)', AMBER2, 2.4);
        P.hline(cutAStar, AMBER2, [4,4]); P.hline(cutA, INDIGO, [3,3]); P.hline(cutB, TEAL, [2,3]);
        P.label(0.7, a + 4, 'Sec 1: '+fmt(a,0), INDIGO);
        P.label(1.9, b + 4, 'Sec 2: '+fmt(b,0), TEAL);
        P.label(3.2, tot + 4, 'Total: '+fmt(tot,0), AMBER2);
        var band = tot >= cutAStar ? 'Top Tier (A* / 5 / 760+)' : (tot >= cutA ? 'High Tier (A / 4 / 680+)' : (tot >= cutB ? 'Target Tier (B / 3 / 600+)' : 'Developing'));
        out0 = fmt(tot,0) + ' / ' + maxTot;
        out1 = band;
        out2 = fmt(60 / Math.max(1, tot), 2) + ' min/pt';
        rows.push(['Section 1 Raw', fmt(a,0)], ['Section 2 Raw', fmt(b,0)], ['Combined Total', out0], ['Grade Tier', band]);
      } else if(mode === 'pfrac'){
        var f1 = function(x){ return Math.abs(x+1)<0.08 ? NaN : a/(x+1); };
        var f2 = function(x){ return Math.abs(x-2)<0.08 ? NaN : b/(x-2); };
        var fSum = function(x){ return (Math.abs(x+1)<0.08 || Math.abs(x-2)<0.08) ? NaN : a/(x+1) + b/(x-2); };
        P.vline(-1, AMBER2, [4,4]); P.vline(2, TEAL, [4,4]);
        P.curve(f1, INDIGO2, 1.6, [4,4]);
        P.curve(f2, TEAL, 1.6, [4,4]);
        P.curve(fSum, INDIGO, 2.6);
        var y0 = a - 0.5*b;
        P.dot(0, y0, AMBER2, 5.5);
        P.label(-0.9, 3.5, 'x = −1', AMBER2); P.label(2.1, 3.5, 'x = 2', TEAL);
        out0 = fmt(a+b,1)+'x + ('+fmt(b-2*a,1)+')';
        out1 = 'x = −1, x = 2';
        out2 = 'f(0) = ' + fmt(y0, 2);
        rows.push(['Residue A (at x=−1)', fmt(a,2)], ['Residue B (at x=2)', fmt(b,2)], ['Combined Numerator', out0], ['y-Intercept f(0)', fmt(y0,2)]);
      } else if(mode === 'argand'){
        var mag = Math.sqrt(a*a + b*b), ang = Math.atan2(b, a)*180/Math.PI;
        P.parametric(function(t){return mag*Math.cos(t);}, function(t){return mag*Math.sin(t);}, 0, 2*Math.PI, LINE, 1.4, [3,3]);
        P.arrow(0, 0, a, b, INDIGO, 2.6); P.dot(a, b, INDIGO, 5.5);
        P.arrow(0, 0, a, -b, AMBER2, 2.2); P.dot(a, -b, AMBER2, 5);
        P.arrow(0, 0, -b, a, TEAL, 2.0); P.dot(-b, a, TEAL, 4.5);
        P.segment(a, b, a, -b, AMBER2, 1.2, [3,3]);
        P.label(a+0.18, b+0.2, 'z = '+fmt(a,1)+(b>=0?'+':'')+fmt(b,1)+'i', INDIGO);
        P.label(a+0.18, -b-0.2, 'z̄ = '+fmt(a,1)+(b>=0?'−':'+')+fmt(Math.abs(b),1)+'i', AMBER2);
        P.label(-b+0.15, a+0.2, 'iz', TEAL);
        out0 = fmt(mag, 2);
        out1 = fmt(ang, 1) + '°';
        out2 = fmt(a,1)+(b>=0?'−':'+')+fmt(Math.abs(b),1)+'i | '+fmt(-b,1)+'+'+fmt(a,1)+'i';
        rows.push(['z = a + bi', fmt(a,1)+' + '+fmt(b,1)+'i'], ['Modulus |z|', out0], ['arg(z)', out1], ['Conjugate z̄', fmt(a,1)+' − '+fmt(b,1)+'i']);
      } else if(mode === 'crv_pdf'){
        var pdf = function(x){
          if(x<0 || x>4) return 0;
          return (3/32)*x*(4-x)*(1 + 0.25*b*(x-2));
        };
        P.shadedArea(pdf, 0, a, 'rgba(200,144,42,0.26)');
        P.curve(pdf, INDIGO, 2.6);
        var mean = 2.0 + 0.32*b;
        P.vline(mean, TEAL, [4,4]);
        P.vline(a, AMBER2, null, 2.2);
        P.dot(a, pdf(a), AMBER2, 5.5);
        var prob = integrate(pdf, 0, a, 120);
        P.label(a+0.08, pdf(a)+0.03, 'b = '+fmt(a,2), AMBER2);
        P.label(mean+0.08, 0.42, 'E(X) = '+fmt(mean,2), TEAL);
        out0 = fmt(prob, 3);
        out1 = fmt(mean, 2);
        out2 = fmt(pdf(a), 3);
        rows.push(['Upper Cutoff b', fmt(a,2)], ['Cumulative P(X ≤ b)', out0], ['Expectation E(X)', out1], ['Density f(b)', out2]);
      } else if(mode === 'slopefield'){
        for(var gx=0.25; gx<=4.25; gx+=0.5){
          for(var gy=0.25; gy<=4.75; gy+=0.5){
            var sl = a * gy * (1 - gy/4.0);
            var L = 0.16 / Math.sqrt(1 + sl*sl);
            P.segment(gx-L, gy-sl*L, gx+L, gy+sl*L, AXIS, 1.3);
          }
        }
        P.hline(4.0, TEAL, [4,4]); P.hline(0.0, AXIS, [2,2]);
        var sol = function(t){
          var y0 = Math.max(0.05, b);
          return 4.0 / (1.0 + ((4.0 - y0)/y0) * Math.exp(-a * t));
        };
        P.curve(sol, INDIGO, 2.8);
        P.dot(0, b, AMBER2, 5.5);
        P.dot(3.0, sol(3.0), INDIGO, 5);
        P.label(3.1, 4.2, 'Equilibrium y = 4', TEAL);
        var dy0 = a * b * (1 - b/4.0);
        out0 = fmt(dy0, 2);
        out1 = fmt(sol(3.0), 2);
        out2 = 'y = 4.00 (Carrying Cap)';
        rows.push(['Growth Rate k', fmt(a,2)], ['Initial Value y(0)', fmt(b,2)], ['Initial Slope dy/dx(0)', out0], ['Value y(3.0)', out1]);
      } else if(mode === 'modulus'){
        var vx = Math.abs(a)>1e-5 ? -b/a : 0;
        P.curve(function(x){return a*x + b;}, AXIS, 1.6, [4,4]);
        P.curve(function(x){return Math.abs(a*x + b);}, INDIGO, 2.7);
        P.hline(2.0, AMBER2, [4,4]);
        var x1 = (2.0 - b)/a, x2 = (-2.0 - b)/a;
        P.dot(vx, 0, INDIGO, 5.5);
        P.dot(x1, 2.0, AMBER2, 5); P.dot(x2, 2.0, AMBER2, 5);
        P.label(vx+0.15, -0.45, 'V('+fmt(vx,1)+', 0)', INDIGO);
        out0 = '(' + fmt(vx, 2) + ', 0)';
        out1 = 'x = ' + fmt(Math.min(x1,x2), 2) + ', ' + fmt(Math.max(x1,x2), 2);
        out2 = 'y = −(' + fmt(a,1) + 'x + ' + fmt(b,1) + ')';
        rows.push(['Vertex (−c/m, 0)', out0], ['Roots of |mx+c|=2', out1], ['Reflected Branch', out2]);
      } else if(mode === 'ztest'){
        var phi = function(z){ return Math.exp(-0.5*z*z)/Math.sqrt(2*Math.PI); };
        var zc = Math.abs(b);
        P.shadedArea(phi, zc, 3.5, 'rgba(200,144,42,0.32)');
        P.shadedArea(phi, -3.5, -zc, 'rgba(200,144,42,0.32)');
        P.curve(phi, INDIGO, 2.6);
        P.vline(zc, AMBER2, [4,4]); P.vline(-zc, AMBER2, [4,4]);
        P.vline(a, TEAL, null, 2.4);
        P.dot(a, phi(a), TEAL, 5.5);
        P.label(a+0.1, phi(a)+0.04, 'z = '+fmt(a,2), TEAL);
        var pval = 1 - _erf(Math.abs(a)/Math.SQRT2);
        var alpha = 1 - _erf(zc/Math.SQRT2);
        var dec = Math.abs(a) >= zc ? 'Reject H₀ (Significant)' : 'Fail to Reject H₀';
        out0 = 'p = ' + fmt(pval, 4);
        out1 = 'α = ' + fmt(alpha, 4);
        out2 = dec;
        rows.push(['Observed Statistic z', fmt(a,2)], ['Critical Cutoff ±z*', '±'+fmt(zc,2)], ['Two-Sided p-Value', out0], ['Decision', dec]);
      } else if(mode === 'trapezium'){
        var fn = function(x){ return x<0 ? 0 : x*Math.exp(-0.4*x); };
        var N = Math.max(1, Math.round(b)), dx = a / N, trap = 0;
        for(var k=0; k<N; k++){
          var x0 = k*dx, x1 = (k+1)*dx, y0 = fn(x0), y1 = fn(x1);
          trap += 0.5*(y0+y1)*dx;
          P.polygon([[x0,0],[x1,0],[x1,y1],[x0,y0]], 'rgba(200,144,42,0.22)', AMBER2, 1.6);
        }
        P.curve(fn, INDIGO, 2.6);
        var exact = (1 - (1 + 0.4*a)*Math.exp(-0.4*a)) / 0.16;
        var err = Math.abs(exact - trap) / Math.max(1e-6, exact) * 100;
        out0 = fmt(exact, 4);
        out1 = fmt(trap, 4);
        out2 = fmt(err, 2) + '%';
        rows.push(['Upper Limit b', fmt(a,2)], ['Trapezium Strips n', String(N)], ['Exact Integral', out0], ['Trapezium Rule T_n', out1], ['Relative Error', out2]);
      } else if(mode === 'cobweb'){
        var g = function(x){ return x + b >= 0 ? Math.sqrt(x + b) : NaN; };
        P.curve(function(x){return x;}, TEAL, 1.8, [4,4]);
        P.curve(g, INDIGO, 2.6);
        var cx = a;
        P.segment(cx, 0, cx, g(cx), AMBER2, 2.0);
        for(var step=0; step<6; step++){
          var ny = g(cx);
          if(!isFinite(ny)) break;
          P.segment(cx, ny, ny, ny, AMBER2, 2.0);
          var nny = g(ny);
          if(step<5 && isFinite(nny)) P.segment(ny, ny, ny, nny, AMBER2, 2.0);
          cx = ny;
        }
        var alpha = 0.5*(1 + Math.sqrt(1 + 4*b));
        P.dot(alpha, alpha, INDIGO, 5.5);
        P.dot(a, g(a), AMBER2, 5);
        P.label(alpha+0.12, alpha-0.2, 'Root α = '+fmt(alpha,2), INDIGO);
        out0 = 'α = ' + fmt(alpha, 3);
        out1 = 'x₄ = ' + fmt(cx, 3);
        out2 = "|g'(α)| = " + fmt(1/(2*alpha), 3) + ' < 1';
        rows.push(['Initial Guess x₀', fmt(a,2)], ['Fixed-Point Root α', out0], ['Iterate x₄', out1], ['Jacobian |g\'(α)|', out2]);
      } else if(mode === 'poisson'){
        var lam = Math.max(0.2, a), kCut = Math.round(b), cdf = 0, pk = 0;
        for(var r=0; r<=12; r++){
          var pr = Math.exp(-lam) * Math.pow(lam, r) / _fact(r);
          if(r <= kCut) cdf += pr;
          if(r === kCut) pk = pr;
          var col = r <= kCut ? AMBER2 : INDIGO;
          var fill = r <= kCut ? 'rgba(200,144,42,0.35)' : 'rgba(30,58,110,0.22)';
          P.polygon([[r-0.35,0],[r+0.35,0],[r+0.35,pr],[r-0.35,pr]], fill, col, 1.8);
          if(r%2===0) rows.push(['P(X = '+r+')', fmt(pr, 4)]);
        }
        P.vline(lam, TEAL, [4,4]);
        P.label(lam+0.2, 0.38, 'Mean λ = '+fmt(lam,1), TEAL);
        out0 = fmt(pk, 4);
        out1 = fmt(cdf, 4);
        out2 = 'λ = ' + fmt(lam, 1);
      } else if(mode === 'clt_ci'){
        var n = Math.max(2, a), se = 2.0 / Math.sqrt(n), me = 1.96 * se;
        var center = b;
        var dens = function(x){ var z=(x-center)/se; return Math.exp(-0.5*z*z)/(se*Math.sqrt(2*Math.PI)); };
        P.shadedArea(dens, center-me, center+me, 'rgba(200,144,42,0.28)');
        P.curve(dens, INDIGO, 2.6);
        P.vline(0, TEAL, [4,4]);
        P.segment(center-me, 0.08, center+me, 0.08, AMBER2, 3.2);
        P.dot(center, 0.08, AMBER2, 5.5);
        P.label(center-me, 0.15, '['+fmt(center-me,2)+', '+fmt(center+me,2)+']', AMBER2);
        out0 = 'SE = ' + fmt(se, 3);
        out1 = '[' + fmt(center-me, 2) + ', ' + fmt(center+me, 2) + ']';
        out2 = '±' + fmt(me, 3);
        rows.push(['Sample Size n', fmt(n,0)], ['Standard Error σ/√n', out0], ['95% Interval', out1]);
      } else if(mode === 'taylor'){
        var ord = Math.max(1, Math.round(b));
        var isSin = cfg.canvasId.indexOf('apbc') !== -1;
        var fEx = isSin ? function(x){return Math.sin(x);} : function(x){ return x <= -0.98 ? NaN : Math.pow(1+x, a); };
        var fTay = function(x){
          if(isSin){
            var s=0;
            for(var k=0; k<=ord; k+=2){
              var sgn = (k/2)%2===0 ? 1 : -1;
              s += sgn * Math.pow(x, k+1) / _fact(k+1);
            }
            return s;
          } else {
            var s2=1, term=1;
            for(var j=1; j<=ord; j++){ term *= (a - (j-1))*x/j; s2 += term; }
            return s2;
          }
        };
        if(!isSin){ P.vline(-1, TEAL, [4,4]); P.vline(1, TEAL, [4,4]); }
        P.curve(fEx, INDIGO, 2.6);
        P.curve(fTay, AMBER2, 2.2, [5,3]);
        var xEval = isSin ? a : 0.5;
        P.dot(xEval, fEx(xEval), INDIGO, 5);
        P.dot(xEval, fTay(xEval), AMBER2, 5);
        out0 = fmt(fTay(xEval), 4);
        out1 = fmt(fEx(xEval), 4);
        out2 = isSin ? ('Error = '+fmt(Math.abs(fEx(xEval)-fTay(xEval)),4)) : '|x| < 1.00';
        rows.push(['Order N', String(ord)], ['Series Value', out0], ['Exact Value', out1]);
      } else if(mode === 'harmonic'){
        var R = Math.sqrt(a*a + b*b), alpha = Math.atan2(b, a);
        P.curve(function(x){return a*Math.cos(x);}, INDIGO2, 1.5, [4,4]);
        P.curve(function(x){return b*Math.sin(x);}, TEAL, 1.5, [4,4]);
        P.curve(function(x){return R*Math.cos(x - alpha);}, AMBER2, 2.8);
        P.dot(alpha, R, AMBER2, 5.5);
        P.hline(R, AMBER2, [3,3]); P.hline(-R, AMBER2, [3,3]);
        P.label(alpha+0.15, R+0.45, 'Peak ('+fmt(alpha*180/Math.PI,1)+'°, '+fmt(R,2)+')', AMBER2);
        out0 = 'R = ' + fmt(R, 2);
        out1 = 'α = ' + fmt(alpha*180/Math.PI, 1) + '°';
        out2 = 'Max = ' + fmt(R, 2) + ' at ' + fmt(alpha*180/Math.PI, 1) + '°';
        rows.push(['Cosine coeff a', fmt(a,2)], ['Sine coeff b', fmt(b,2)], ['Amplitude R', out0], ['Phase shift α', out1]);
      } else if(mode === 'quad_sys'){
        var fQ = function(x){return x*x - 2;};
        var fL = function(x){return a*x + b;};
        var disc = a*a + 4*(b + 2);
        if(disc > 0){
          var r1 = 0.5*(a - Math.sqrt(disc)), r2 = 0.5*(a + Math.sqrt(disc));
          P.shadedArea(function(x){return Math.max(0, fL(x)-fQ(x));}, r1, r2, 'rgba(200,144,42,0.18)');
          P.dot(r1, fL(r1), AMBER2, 5.5); P.dot(r2, fL(r2), AMBER2, 5.5);
          out1 = '2 Real Secant Roots';
          out2 = 'x = ' + fmt(r1, 2) + ', ' + fmt(r2, 2);
        } else if(Math.abs(disc) <= 1e-4){
          var rt = 0.5*a;
          P.dot(rt, fL(rt), AMBER2, 6);
          out1 = '1 Repeated Tangent Root';
          out2 = 'x = ' + fmt(rt, 2);
        } else {
          out1 = '0 Real Roots (Disjoint)';
          out2 = 'No Real Intersection';
        }
        P.curve(fQ, INDIGO, 2.6);
        P.curve(fL, AMBER2, 2.3);
        out0 = 'Δ = ' + fmt(disc, 2);
        rows.push(['Line y = mx + k', fmt(a,1)+'x + '+fmt(b,1)], ['Discriminant Δ', out0], ['Intersections', out1], ['Roots', out2]);
      } else if(mode === 'conic'){
        var c = Math.sqrt(Math.abs(a*a - b*b));
        var ecc = c / Math.max(a, b);
        P.parametric(function(t){return a*Math.cos(t);}, function(t){return b*Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.7);
        var fx = a >= b ? c : 0, fy = a >= b ? 0 : c;
        P.dot(fx, fy, AMBER2, 5.5); P.dot(-fx, -fy, AMBER2, 5.5);
        P.dot(a, 0, INDIGO, 4.5); P.dot(-a, 0, INDIGO, 4.5);
        P.dot(0, b, TEAL, 4.5); P.dot(0, -b, TEAL, 4.5);
        P.label(fx+0.15, fy+0.25, 'F₁', AMBER2); P.label(-fx-0.45, -fy+0.25, 'F₂', AMBER2);
        out0 = 'c = ' + fmt(c, 2);
        out1 = 'e = ' + fmt(ecc, 3);
        out2 = a >= b ? '(±'+fmt(c,2)+', 0)' : '(0, ±'+fmt(c,2)+')';
        rows.push(['Semi-axis a', fmt(a,2)], ['Semi-axis b', fmt(b,2)], ['Focal distance c', out0], ['Eccentricity e', out1]);
      } else if(mode === 'euclid_gcd'){
        var ia = Math.max(2, Math.round(a)), ib = Math.max(2, Math.round(b));
        var x0 = 0, y0 = 0, wR = ia, hR = ib, stepCol = 0;
        var cols = ['rgba(30,58,110,0.24)', 'rgba(200,144,42,0.28)', 'rgba(14,159,143,0.25)', 'rgba(99,102,241,0.22)'];
        var guard = 0;
        while(wR > 0 && hR > 0 && guard < 24){
          guard++;
          if(wR >= hR){
            P.polygon([[x0,y0],[x0+hR,y0],[x0+hR,y0+hR],[x0,y0+hR]], cols[stepCol%4], INDIGO, 1.6);
            x0 += hR; wR -= hR;
          } else {
            P.polygon([[x0,y0],[x0+wR,y0],[x0+wR,y0+wR],[x0,y0+wR]], cols[stepCol%4], AMBER2, 1.6);
            y0 += wR; hR -= wR;
          }
          stepCol++;
        }
        var xG = ia, yG = ib;
        while(yG){ var tG = yG; yG = xG % yG; xG = tG; }
        var lcm = (ia * ib) / xG;
        P.label(ia*0.35, ib+2.5, ia+' × '+ib+' Rectangle (gcd = '+xG+')', INDIGO);
        out0 = 'gcd = ' + xG;
        out1 = 'lcm = ' + lcm;
        out2 = 'Final Square = ' + xG + '×' + xG;
        rows.push(['Integer a', String(ia)], ['Integer b', String(ib)], ['gcd(a, b)', String(xG)], ['lcm(a, b)', String(lcm)]);
      } else if(mode === 'rational_hole'){
        var fnR = function(x){ return Math.abs(x - a) < 0.08 ? NaN : (x - 1) / (x - a); };
        P.vline(a, AMBER2, [4,4]); P.hline(1, TEAL, [4,4]);
        P.curve(fnR, INDIGO, 2.6);
        var yh = Math.abs(b - a) > 0.05 ? (b - 1)/(b - a) : NaN;
        if(isFinite(yh)){
          P.ring(b, yh, AMBER2, 6);
          P.label(b+0.15, yh+0.3, 'Hole ('+fmt(b,1)+', '+fmt(yh,2)+')', AMBER2);
        }
        P.label(a+0.15, 3.4, 'VA x = '+fmt(a,1), AMBER2);
        out0 = 'x = ' + fmt(a, 1);
        out1 = isFinite(yh) ? '('+fmt(b,1)+', '+fmt(yh,2)+')' : 'Pole Collision';
        out2 = 'y = 1.00';
        rows.push(['Vertical Asymptote', out0], ['Removable Hole', out1], ['Horizontal Asymptote', out2]);
      } else if(mode === 'binomial'){
        var nB = Math.max(2, Math.round(a));
        var isProb = (_elS1 && parseFloat(_elS1.max) <= 1.0);
        var pB = isProb ? b : 0.5;
        var rSel = isProb ? Math.round(nB * pB) : Math.min(nB, Math.round(b));
        for(var rB=0; rB<=nB; rB++){
          var prB = _comb(nB, rB) * Math.pow(pB, rB) * Math.pow(1 - pB, nB - rB);
          var actB = (rB === rSel);
          P.polygon([[rB-0.35,0],[rB+0.35,0],[rB+0.35,prB],[rB-0.35,prB]], actB?'rgba(200,144,42,0.38)':'rgba(30,58,110,0.22)', actB?AMBER2:INDIGO, 1.8);
        }
        var cVal = _comb(nB, rSel);
        if(isProb){
          out0 = nB+'C'+rSel+' = '+cVal;
          out1 = 'μ = ' + fmt(nB*pB, 2);
          out2 = 'σ = ' + fmt(Math.sqrt(nB*pB*(1-pB)), 2);
        } else {
          out0 = nB+'C'+rSel+' = '+cVal;
          out1 = nB+'P'+rSel+' = '+(cVal * _fact(rSel));
          out2 = nB+'C'+(nB-rSel)+' = '+cVal;
        }
        rows.push(['n', String(nB)], ['Selected r', String(rSel)], ['Combinations nCr', String(cVal)]);
      } else if(mode === 'inv_func'){
        var fI = function(x){ return 0.35*Math.pow(x - a, 3) + b; };
        P.curve(function(x){return x;}, AXIS, 1.6, [4,4]);
        P.curve(fI, INDIGO, 2.6);
        P.parametric(function(t){return fI(t);}, function(t){return t;}, -4.5, 4.5, AMBER2, 2.6);
        var x0 = a + 1.2, y0 = fI(x0);
        P.dot(x0, y0, INDIGO, 5.5); P.dot(y0, x0, AMBER2, 5.5);
        P.segment(x0, y0, y0, x0, TEAL, 1.5, [3,3]);
        P.label(x0+0.15, y0, '('+fmt(x0,1)+','+fmt(y0,1)+')', INDIGO);
        P.label(y0+0.15, x0, '('+fmt(y0,1)+','+fmt(x0,1)+')', AMBER2);
        out0 = '(' + fmt(x0,1) + ', ' + fmt(y0,2) + ')';
        out1 = '(' + fmt(y0,2) + ', ' + fmt(x0,1) + ')';
        out2 = 'Mirror Line y = x';
        rows.push(['Point on f(x)', out0], ['Reflected Point on f⁻¹(x)', out1], ['Symmetry Axis', 'y = x']);
      } else if(mode === 'eps_delta'){
        var fLim = function(x){ return 0.4*x*x + 0.3*x + 0.5; };
        var L = fLim(a), eps = b;
        var sl = Math.max(0.4, Math.abs(0.8*a + 0.3)), delta = eps / sl;
        P.polygon([[-4.5, L-eps],[4.5, L-eps],[4.5, L+eps],[-4.5, L+eps]], 'rgba(200,144,42,0.14)', AMBER2, 1.2);
        P.polygon([[a-delta, -3.8],[a+delta, -3.8],[a+delta, 4.2],[a-delta, 4.2]], 'rgba(14,159,143,0.14)', TEAL, 1.2);
        P.curve(fLim, INDIGO, 2.7);
        P.ring(a, L, AMBER2, 6);
        P.label(a+delta+0.1, L, 'L ± ε = '+fmt(L,2)+' ± '+fmt(eps,2), AMBER2);
        out0 = 'L = ' + fmt(L, 2);
        out1 = 'δ ≈ ' + fmt(delta, 2);
        out2 = '(' + fmt(L-eps, 2) + ', ' + fmt(L+eps, 2) + ')';
        rows.push(['Target x → a', fmt(a,2)], ['Limit L', out0], ['Tolerance ε', fmt(eps,2)], ['Required δ', out1]);
      } else if(mode === 'geom_series'){
        var sinf = Math.abs(b) < 1 ? a / (1 - b) : NaN;
        if(isFinite(sinf)) P.hline(sinf, TEAL, [4,4]);
        var sRun = 0, prevX = null, prevY = null;
        for(var nG=1; nG<=8; nG++){
          var term = a * Math.pow(b, nG-1);
          sRun += term;
          P.polygon([[nG-0.25,0],[nG+0.25,0],[nG+0.25,term],[nG-0.25,term]], 'rgba(30,58,110,0.24)', INDIGO, 1.6);
          if(prevX !== null) P.segment(prevX, prevY, nG, sRun, AMBER2, 2.2);
          P.dot(nG, sRun, AMBER2, 5);
          prevX = nG; prevY = sRun;
        }
        if(isFinite(sinf)) P.label(6.2, sinf+0.5, 'S_∞ = '+fmt(sinf,2), TEAL);
        out0 = 'S₈ = ' + fmt(sRun, 3);
        out1 = isFinite(sinf) ? ('S_∞ = ' + fmt(sinf, 3)) : 'Divergent';
        out2 = isFinite(sinf) ? fmt(Math.abs(sinf - sRun), 4) : '∞';
        rows.push(['First Term a₁', fmt(a,2)], ['Common Ratio r', fmt(b,2)], ['Partial Sum S₈', out0], ['Infinite Sum S_∞', out1]);
      } else if(mode === 'tangent_normal'){
        var isEdxTN = (cfg.canvasId === 'edxcalculuskinematicsExCanvas');
        var kParam = isEdxTN ? Math.max(0.25, b) : 1.5;
        var fTN = function(x){ return 0.5*x*x*x - kParam*x; };
        var y0 = fTN(a), mt = 1.5*a*a - kParam;
        P.curve(fTN, INDIGO, 2.6);
        if(isEdxTN){
          var xTurn = Math.sqrt(2*kParam/3);
          P.dot(-xTurn, fTN(-xTurn), INDIGO, 4.2);
          P.dot(xTurn, fTN(xTurn), INDIGO, 4.2);
        } else {
          var vScale = 0.28 * b;
          P.arrow(a, y0, a + vScale, y0, INDIGO, 1.8);
          if(Math.abs(mt * vScale) > 0.03) P.arrow(a + vScale, y0, a + vScale, y0 + mt*vScale, AMBER2, 1.8);
        }
        P.curve(function(x){return y0 + mt*(x - a);}, AMBER2, 2.3);
        var mnStr = 'Vertical';
        if(Math.abs(mt) > 0.05){
          var mn = -1 / mt;
          P.curve(function(x){return y0 + mn*(x - a);}, TEAL, 2.0, [4,4]);
          mnStr = 'm_N = ' + fmt(mn, 2);
        } else {
          P.vline(a, TEAL, [4,4]);
        }
        P.dot(a, y0, AMBER2, 5.5);
        if(isEdxTN){
          out0 = fmt(mt, 2);
          out1 = Math.abs(mt) <= 0.05 ? (a >= 0 ? 'Local Min Turning Pt' : 'Local Max Turning Pt') : (mt > 0 ? 'Increasing (dy/dx > 0)' : 'Decreasing (dy/dx < 0)');
          out2 = Math.abs(mt) > 0.05 ? fmt(-1/mt, 2) : 'Vertical (x = '+fmt(a,1)+')';
          rows.push(['Point x₀', fmt(a,2)], ['Curve Parameter k', fmt(kParam,2)], ['Tangent dy/dx', out0], ['Point Nature', out1], ['Normal Gradient', out2]);
        } else {
          out0 = 'm_T = ' + fmt(mt, 2);
          out1 = mnStr;
          out2 = 'dy/dt = ' + fmt(mt * b, 2);
          rows.push(['Point x₀', fmt(a,2)], ['Input Rate dx/dt', fmt(b,2)], ['Tangent Slope m_T', out0], ['Normal Slope m_N', out1], ['Chain Rate dy/dt', out2]);
        }
      } else if(mode === 'kinematics' || mode === 'suvat'){
        var isSuvat = (mode === 'suvat');
        var vFn = isSuvat ? function(t){return a + b*t;} : function(t){return a - 2.0*t;};
        var tMax = isSuvat ? 4.0 : b;
        var tZero = isSuvat ? (Math.abs(b)>1e-4 ? -a/b : 99) : a/2.0;
        if(tZero > 0 && tZero < tMax){
          P.shadedArea(vFn, 0, tZero, 'rgba(30,58,110,0.22)');
          P.shadedArea(vFn, tZero, tMax, 'rgba(200,144,42,0.28)');
          P.dot(tZero, 0, AMBER2, 5.5);
        } else {
          P.shadedArea(vFn, 0, tMax, 'rgba(30,58,110,0.22)');
        }
        P.curve(vFn, INDIGO, 2.7);
        P.vline(tMax, TEAL, [4,4]);
        var disp = integrate(vFn, 0, tMax, 100);
        var dist = integrate(function(t){return Math.abs(vFn(t));}, 0, tMax, 100);
        out0 = isSuvat ? ('v = '+fmt(vFn(tMax),2)+' m/s') : (fmt(disp,2)+' m');
        out1 = isSuvat ? ('s = '+fmt(disp,2)+' m') : (fmt(dist,2)+' m');
        out2 = isSuvat ? ('Area = '+fmt(disp,2)+' m') : ('t_turn = '+fmt(tZero,2)+' s');
        rows.push(['Initial Velocity u', fmt(a,2)], ['Net Displacement s', fmt(disp,2)+' m'], ['Total Distance', fmt(dist,2)+' m']);
      } else if(mode === 'linear_law' || mode === 'exp_doubling'){
        var base = mode === 'exp_doubling' ? (1 + b) : b;
        var fExp = function(x){ return a * Math.pow(base, x); };
        var fLin = function(x){ return Math.log(Math.max(0.05, a)) + x * Math.log(Math.max(1.02, base)); };
        P.curve(fExp, INDIGO, 2.6);
        P.curve(fLin, AMBER2, 2.3, [5,3]);
        P.dot(0, a, INDIGO, 5);
        if(mode === 'exp_doubling'){
          var t2 = Math.log(2) / Math.log(base);
          P.hline(2*a, TEAL, [4,4]); P.dot(t2, 2*a, AMBER2, 5.5);
          P.label(t2+0.15, 2*a+0.4, 'T₂ = '+fmt(t2,2), AMBER2);
          out0 = 'T₂ = ' + fmt(t2, 2);
          out1 = '2A₀ = ' + fmt(2*a, 2);
          out2 = 'y(0) = ' + fmt(a, 2);
        } else {
          out0 = 'c = lg a = ' + fmt(Math.log10(a), 3);
          out1 = 'm = lg b = ' + fmt(Math.log10(base), 3);
          out2 = 'y(3) = ' + fmt(fExp(3), 2);
        }
        rows.push(['Parameter a', fmt(a,2)], ['Growth Factor', fmt(base,2)], ['Primary Metric', out0], ['Secondary Metric', out1]);
      } else if(mode === 'cubic_rem'){
        var fCub = function(x){ return x*x*x - 3*x + b; };
        var rem = fCub(a);
        P.curve(fCub, INDIGO, 2.6);
        P.vline(a, AXIS, [3,3]);
        P.segment(a, 0, a, rem, AMBER2, 3.2);
        P.dot(a, rem, AMBER2, 6);
        P.label(a+0.15, rem, 'P('+fmt(a,1)+') = '+fmt(rem,2), AMBER2);
        out0 = 'R = ' + fmt(rem, 2);
        out1 = Math.abs(rem) < 0.05 ? 'Exact Factor (R = 0)!' : 'Non-Zero Remainder';
        out2 = "P'(a) = " + fmt(3*a*a - 3, 2);
        rows.push(['Divisor x = a', fmt(a,2)], ['Remainder P(a)', out0], ['Factor Check', out1]);
      } else if(mode === 'sector_seg'){
        P.parametric(function(t){return a*Math.cos(t);}, function(t){return a*Math.sin(t);}, 0, 2*Math.PI, LINE, 1.5);
        var pts = [[0,0]];
        for(var kS=0; kS<=40; kS++){
          var angS = b * kS / 40;
          pts.push([a*Math.cos(angS), a*Math.sin(angS)]);
        }
        P.polygon(pts, 'rgba(30,58,110,0.18)', INDIGO, 2.2);
        P.segment(a, 0, a*Math.cos(b), a*Math.sin(b), AMBER2, 2.5);
        P.dot(0, 0, INK, 4.5); P.dot(a, 0, INDIGO, 5); P.dot(a*Math.cos(b), a*Math.sin(b), AMBER2, 5);
        var arc = a*b, secA = 0.5*a*a*b, segA = 0.5*a*a*(b - Math.sin(b));
        out0 = 's = ' + fmt(arc, 2);
        out1 = 'A = ' + fmt(secA, 2);
        out2 = 'A_seg = ' + fmt(segA, 2);
        rows.push(['Radius r', fmt(a,2)], ['Angle θ (rad)', fmt(b,2)], ['Arc Length s = rθ', out0], ['Sector Area ½r²θ', out1], ['Segment Area', out2]);
      } else if(mode === 'rel_vel'){
        P.hline(0, TEAL, [4,4]); P.hline(a, TEAL, [4,4]);
        P.arrow(0, 0, 0, a, INDIGO, 2.6);
        P.arrow(0, a, b, a, AMBER2, 2.4);
        P.arrow(0, 0, b, a, TEAL, 2.8);
        P.dot(b, a, TEAL, 5.5);
        var spd = Math.sqrt(a*a + b*b), drift = Math.atan2(b, a)*180/Math.PI;
        P.label(0.15, a*0.5, 'v_boat = '+fmt(a,1), INDIGO);
        P.label(b*0.4, a+0.35, 'v_curr = '+fmt(b,1), AMBER2);
        out0 = fmt(spd, 2) + ' m/s';
        out1 = fmt(drift, 1) + '°';
        out2 = '⟨' + fmt(b,1) + ', ' + fmt(a,1) + '⟩';
        rows.push(['Heading Velocity v_b', fmt(a,2)], ['Current Velocity v_c', fmt(b,2)], ['Resultant Speed', out0], ['Drift Angle', out1]);
      } else if(mode === 'mat_2d' || mode === 'change_basis'){
        var a11 = a, a12 = b, a21 = 0.5, a22 = 1.5;
        P.polygon([[0,0],[1,0],[1,1],[0,1]], 'rgba(148,163,184,0.18)', AXIS, 1.5);
        P.polygon([[0,0],[a11,a21],[a11+a12,a21+a22],[a12,a22]], 'rgba(200,144,42,0.26)', AMBER2, 2.4);
        P.arrow(0, 0, a11, a21, INDIGO, 2.6);
        P.arrow(0, 0, a12, a22, TEAL, 2.6);
        P.label(a11+0.15, a21, 'Ae₁', INDIGO);
        P.label(a12+0.15, a22, 'Ae₂', TEAL);
        var det = a11*a22 - a12*a21;
        out0 = mode==='change_basis' ? ('⟨'+fmt(a11,1)+',0.5⟩ & ⟨'+fmt(a12,1)+',1.5⟩') : ('det(A) = ' + fmt(det, 2));
        out1 = mode==='change_basis' ? ('det(A) = ' + fmt(det, 2)) : ('Area = ' + fmt(Math.abs(det), 2));
        out2 = mode==='change_basis' ? ('T(1,1) = ⟨'+fmt(a11+a12,1)+', 2.0⟩') : (Math.abs(det)>1e-3 ? 'Invertible' : 'Singular');
        rows.push(['Column 1 Ae₁', '⟨'+fmt(a11,1)+', 0.5⟩'], ['Column 2 Ae₂', '⟨'+fmt(a12,1)+', 1.5⟩'], ['Determinant det(A)', fmt(det,2)]);
      } else if(mode === 'radical_ext'){
        P.curve(function(x){return x + a >= 0 ? Math.sqrt(x + a) : NaN;}, INDIGO, 2.7);
        P.curve(function(x){return x + a >= 0 ? -Math.sqrt(x + a) : NaN;}, AXIS, 1.8, [4,4]);
        P.curve(function(x){return x - b;}, AMBER2, 2.2);
        P.dot(-a, 0, INDIGO, 5.5);
        var B = -(2*b + 1), C = b*b - a, disc = B*B - 4*C;
        if(disc >= 0){
          var rt = 0.5*(-B + Math.sqrt(disc)), re = 0.5*(-B - Math.sqrt(disc));
          P.dot(rt, rt - b, AMBER2, 5.5);
          P.ring(re, re - b, TEAL, 5.5);
          out0 = 'x = ' + fmt(rt, 2);
          out1 = 'x_ext = ' + fmt(re, 2);
        }
        out2 = 'Domain x ≥ ' + fmt(-a, 1);
        rows.push(['Endpoint (−a, 0)', '('+fmt(-a,1)+', 0)'], ['True Root', out0], ['Extraneous Root', out1]);
      } else if(mode === 'emp_rule'){
        var phiE = function(z){ return Math.exp(-0.5*z*z)/Math.sqrt(2*Math.PI); };
        P.shadedArea(phiE, -3.5, a, 'rgba(30,58,110,0.24)');
        P.curve(phiE, INDIGO, 2.6);
        P.vline(a, AMBER2, null, 2.2);
        P.dot(a, phiE(a), AMBER2, 5.5);
        var cdfE = 0.5*(1 + _erf(a/Math.SQRT2));
        var symE = Math.abs(_erf(Math.abs(a)/Math.SQRT2));
        out0 = 'Φ(z) = ' + fmt(cdfE, 4);
        out1 = fmt(symE*100, 2) + '%';
        out2 = 'x = ' + fmt(a*b, 2);
        rows.push(['Z-Score z', fmt(a,2)], ['Cumulative Φ(z)', out0], ['Central Band P(|Z|≤|z|)', out1]);
      } else if(mode === 'poly_end'){
        var deg = Math.round(b);
        var fP = function(x){ return 0.35*a*Math.pow(x, deg) - 0.8*x; };
        P.curve(fP, INDIGO, 2.7);
        P.dot(0, 0, AMBER2, 5);
        var rEnd = a >= 0 ? '+∞' : '−∞';
        var lEnd = (deg%2===0) ? rEnd : (a >= 0 ? '−∞' : '+∞');
        out0 = 'y → ' + lEnd;
        out1 = 'y → ' + rEnd;
        out2 = 'Degree ' + deg + ' (' + (deg%2===0?'Even':'Odd') + ')';
        rows.push(['Leading Coeff a', fmt(a,1)], ['Degree n', String(deg)], ['Left Behavior', out0], ['Right Behavior', out1]);
      } else if(mode === 'factored_quad'){
        var fFQ = function(x){ return 0.5*(x - a)*(x - b); };
        var xv = 0.5*(a + b), yv = fFQ(xv);
        P.curve(fFQ, INDIGO, 2.7);
        P.vline(xv, TEAL, [4,4]);
        P.dot(a, 0, AMBER2, 5.5); P.dot(b, 0, AMBER2, 5.5);
        P.dot(xv, yv, INDIGO, 5.5);
        P.label(a, 0.45, 'r₁='+fmt(a,1), AMBER2); P.label(b, 0.45, 'r₂='+fmt(b,1), AMBER2);
        out0 = 'x² + ('+fmt(-(a+b),1)+')x + ('+fmt(a*b,1)+')';
        out1 = 'x = ' + fmt(xv, 2);
        out2 = '(' + fmt(xv, 2) + ', ' + fmt(yv, 2) + ')';
        rows.push(['Root r₁', fmt(a,2)], ['Root r₂', fmt(b,2)], ['Symmetry Axis', out1], ['Vertex', out2]);
      } else if(mode === 'boxplot'){
        var vals = [8+b, 10+b, 12, 14, 15, 17, a].sort(function(x,y){return x-y;});
        var minV = vals[0], q1 = vals[1], med = vals[3], q3 = vals[5], maxV = vals[6];
        var mean = (vals[0]+vals[1]+vals[2]+vals[3]+vals[4]+vals[5]+vals[6])/7;
        P.polygon([[q1,2.2],[q3,2.2],[q3,3.8],[q1,3.8]], 'rgba(30,58,110,0.22)', INDIGO, 2.2);
        P.segment(med, 2.2, med, 3.8, AMBER2, 3.0);
        P.segment(minV, 3.0, q1, 3.0, INDIGO, 2.0);
        P.segment(q3, 3.0, maxV, 3.0, INDIGO, 2.0);
        for(var bi=0; bi<vals.length; bi++) P.dot(vals[bi], 1.0, bi===6?AMBER2:INDIGO, 5);
        P.vline(mean, TEAL, [4,4]);
        P.label(mean+0.4, 4.8, 'Mean = '+fmt(mean,1), TEAL);
        P.label(med, 4.3, 'Med = '+fmt(med,1), AMBER2);
        out0 = 'x̄ = ' + fmt(mean, 2);
        out1 = 'M = ' + fmt(med, 1);
        out2 = 'IQR = ' + fmt(q3 - q1, 1);
        rows.push(['Min / Q₁', fmt(minV,1)+' / '+fmt(q1,1)], ['Median M', out1], ['Q₃ / Max', fmt(q3,1)+' / '+fmt(maxV,1)], ['Mean x̄', out0]);
      } else if(mode === 'rate_accum'){
        var rIn = function(t){ return a * Math.sin(Math.PI * t / 6.0); };
        P.shadedArea(rIn, 0, 6.0, 'rgba(30,58,110,0.18)');
        P.curve(rIn, INDIGO, 2.7);
        P.hline(b, AMBER2, null, 2.3);
        var net = (2*a*6/Math.PI) - 6*b;
        var ratio = Math.min(1, b / Math.max(0.1, a));
        var tCrit = 6 * (1 - Math.asin(ratio)/Math.PI);
        P.dot(tCrit, b, AMBER2, 5.5);
        P.label(tCrit, b+0.45, 'Max Amount at t='+fmt(tCrit,2), AMBER2);
        out0 = fmt(net, 2) + ' units';
        out1 = 't = ' + fmt(tCrit, 2) + ' hr';
        out2 = 'Peak at t = ' + fmt(tCrit, 2);
        rows.push(['Peak Inflow A', fmt(a,2)], ['Outflow Rate R_out', fmt(b,2)], ['Net Change ∫(R_in−R_out)', out0], ['Critical Time', out1]);
      } else if(mode === 'ftc_triple'){
        var fFTC = function(x){ return 0.5*x*x - 1.0 + b; };
        var dfFTC = function(x){ return x; };
        var FFTC = function(x){ return (x*x*x)/6.0 - x + b*x; };
        P.shadedArea(fFTC, 0, a, 'rgba(30,58,110,0.16)');
        P.curve(fFTC, INDIGO, 2.6);
        P.curve(dfFTC, TEAL, 1.8, [4,4]);
        P.curve(FFTC, AMBER2, 2.4);
        P.dot(a, fFTC(a), INDIGO, 5.5);
        P.dot(a, FFTC(a), AMBER2, 5.5);
        out0 = 'f('+fmt(a,1)+') = ' + fmt(fFTC(a), 2);
        out1 = "f'("+fmt(a,1)+') = ' + fmt(dfFTC(a), 2);
        out2 = 'F('+fmt(a,1)+') = ' + fmt(FFTC(a), 2);
        rows.push(['Point x', fmt(a,2)], ['Height f(x)', out0], ['Derivative f\'(x)', out1], ['Accumulation ∫₀ˣ f(t)dt', out2]);
      } else if(mode === 'parametric'){
        var fxP = function(t){ return 3.2*Math.cos(t); };
        var fyP = function(t){ return 2.6*Math.sin(b*t); };
        P.parametric(fxP, fyP, 0, 2*Math.PI, AXIS, 1.5, [3,3]);
        P.parametric(fxP, fyP, 0, a, INDIGO, 2.7);
        var xP = fxP(a), yP = fyP(a);
        var vx = -3.2*Math.sin(a), vy = 2.6*b*Math.cos(b*a);
        P.arrow(xP, yP, xP + 0.35*vx, yP + 0.35*vy, AMBER2, 2.5);
        P.dot(xP, yP, INDIGO, 5.5);
        var spd = Math.sqrt(vx*vx + vy*vy);
        out0 = '⟨' + fmt(vx, 2) + ', ' + fmt(vy, 2) + '⟩';
        out1 = '|v| = ' + fmt(spd, 2);
        out2 = 's ≈ ' + fmt(spd * a * 0.65, 2);
        rows.push(['Time t₀', fmt(a,2)], ['Position (x, y)', '('+fmt(xP,2)+', '+fmt(yP,2)+')'], ['Velocity Vector', out0], ['Speed |v(t₀)|', out1]);
      } else if(mode === 'concavity'){
        var fCC = function(x){ return 0.25*x*x*x - 0.5*x; };
        var xL = a - b, xM = a, xR = a + b;
        var yL = fCC(xL), yM = fCC(xM), yR = fCC(xR);
        P.curve(fCC, INDIGO, 2.6);
        P.segment(xL, yL, xM, yM, AMBER2, 2.4);
        P.segment(xM, yM, xR, yR, TEAL, 2.4);
        P.dot(xL, yL, AMBER2, 5); P.dot(xM, yM, INK, 5.5); P.dot(xR, yR, TEAL, 5);
        var s1 = (yM - yL)/b, s2 = (yR - yM)/b;
        out0 = 'm₁ = ' + fmt(s1, 3);
        out1 = 'm₂ = ' + fmt(s2, 3);
        out2 = s2 > s1 ? 'Concave Up (m₂ > m₁)' : 'Concave Down (m₂ < m₁)';
        rows.push(['Left Secant Slope m₁', out0], ['Right Secant Slope m₂', out1], ['Concavity Diagnosis', out2]);
      } else if(mode === 'ogive'){
        var fOg = function(x){ return 100 / (1 + Math.exp(-(x - a)/(0.55*b))); };
        P.curve(fOg, INDIGO, 2.7);
        var q1 = a - 0.6*b, q2 = a, q3 = a + 0.6*b;
        P.segment(0, 25, q1, 25, TEAL, 1.5, [3,3]); P.segment(q1, 25, q1, 0, TEAL, 1.5, [3,3]);
        P.segment(0, 50, q2, 50, AMBER2, 1.8, [4,3]); P.segment(q2, 50, q2, 0, AMBER2, 1.8, [4,3]);
        P.segment(0, 75, q3, 75, TEAL, 1.5, [3,3]); P.segment(q3, 75, q3, 0, TEAL, 1.5, [3,3]);
        P.dot(q1, 25, TEAL, 5); P.dot(q2, 50, AMBER2, 5.5); P.dot(q3, 75, TEAL, 5);
        out0 = 'Q₁ = ' + fmt(q1, 2);
        out1 = 'Median = ' + fmt(q2, 2);
        out2 = 'Q₃ = ' + fmt(q3, 2) + ' (IQR = ' + fmt(q3-q1, 2) + ')';
        rows.push(['25th Percentile Q₁', out0], ['50th Percentile Median', out1], ['75th Percentile Q₃', fmt(q3,2)], ['IQR = Q₃ − Q₁', fmt(q3-q1,2)]);
      } else if(mode === 'drv_spike'){
        var rawP = [], sumP = 0;
        for(var xi=1; xi<=5; xi++){
          var pVal = Math.max(0.03, 0.2 + 0.06*a*(xi - 3) - 0.03*(b-0.5)*Math.abs(xi-3));
          rawP.push(pVal); sumP += pVal;
        }
        var mu = 0, ex2 = 0;
        for(var kD=0; kD<5; kD++){
          var prD = rawP[kD]/sumP, xVal = kD + 1;
          mu += xVal * prD; ex2 += xVal * xVal * prD;
          P.segment(xVal, 0, xVal, prD, INDIGO, 4.5);
          P.dot(xVal, prD, INDIGO, 5.5);
          rows.push(['P(X = '+xVal+')', fmt(prD, 3)]);
        }
        var variance = ex2 - mu*mu;
        P.polygon([[mu-0.18,-0.05],[mu+0.18,-0.05],[mu,0]], AMBER2, AMBER2, 1.5);
        P.label(mu+0.15, 0.42, 'E(X) = '+fmt(mu,2), AMBER2);
        out0 = 'E(X) = ' + fmt(mu, 2);
        out1 = 'Var(X) = ' + fmt(variance, 3);
        out2 = 'Σ P(X=x) = 1.000';
      } else if(mode === 'incline_energy' || mode === 'forces_eq'){
        var rad = a * Math.PI / 180;
        var L = 4.2, bx = L*Math.cos(rad), by = L*Math.sin(rad);
        P.polygon([[0,0],[bx,0],[0,by]], 'rgba(30,58,110,0.14)', INDIGO, 2.2);
        var mx = 0.5*bx, my = 0.5*by;
        P.dot(mx, my, AMBER2, 7);
        P.arrow(mx, my, mx, my - 1.4, INDIGO, 2.4);
        P.arrow(mx, my, mx + 1.1*Math.sin(rad), my + 1.1*Math.cos(rad), TEAL, 2.4);
        if(mode === 'incline_energy'){
          var pe = 2*10*4*Math.sin(rad), wf = Math.min(pe, b*2*10*4*Math.cos(rad)), ke = Math.max(0, pe - wf);
          P.polygon([[4.6,0],[5.0,0],[5.0,pe/20],[4.6,pe/20]], 'rgba(30,58,110,0.3)', INDIGO, 1.5);
          P.polygon([[5.2,0],[5.6,0],[5.6,ke/20],[5.2,ke/20]], 'rgba(14,159,143,0.3)', TEAL, 1.5);
          P.polygon([[5.8,0],[6.2,0],[6.2,wf/20],[5.8,wf/20]], 'rgba(200,144,42,0.3)', AMBER2, 1.5);
          out0 = 'ΔPE = ' + fmt(pe, 1) + ' J';
          out1 = 'W_f = ' + fmt(wf, 1) + ' J';
          out2 = 'KE = ' + fmt(ke, 1) + ' J';
        } else {
          var R = b*10*Math.cos(rad), F = b*10*Math.sin(rad);
          out0 = 'R = ' + fmt(R, 1) + ' N';
          out1 = 'mg sin θ = ' + fmt(F, 1) + ' N';
          out2 = 'tan θ = ' + fmt(Math.tan(rad), 2);
        }
        rows.push(['Slope Angle θ', fmt(a,0)+'°'], ['Metric 1', out0], ['Metric 2', out1], ['Metric 3', out2]);
      } else if(mode === 'atwood'){
        P.parametric(function(t){return 0.8*Math.cos(t);}, function(t){return 1.2 + 0.8*Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.4);
        var shift = 0.6*(b - a)/(a + b);
        var y1 = -1.8 + shift, y2 = -1.8 - shift;
        P.segment(-0.8, 1.2, -0.8, y1, INK, 2.0);
        P.segment(0.8, 1.2, 0.8, y2, INK, 2.0);
        P.polygon([[-1.25,y1-0.6],[-0.35,y1-0.6],[-0.35,y1],[-1.25,y1]], 'rgba(30,58,110,0.28)', INDIGO, 2);
        P.polygon([[0.35,y2-0.6],[1.25,y2-0.6],[1.25,y2],[0.35,y2]], 'rgba(200,144,42,0.32)', AMBER2, 2);
        var acc = 10*(b - a)/(a + b), T = 2*a*b*10/(a + b);
        P.label(-2.3, y1-0.3, 'm₁='+fmt(a,1)+'kg', INDIGO);
        P.label(1.4, y2-0.3, 'm₂='+fmt(b,1)+'kg', AMBER2);
        out0 = 'a = ' + fmt(acc, 2) + ' m/s²';
        out1 = 'T = ' + fmt(T, 2) + ' N';
        out2 = '2T = ' + fmt(2*T, 2) + ' N';
        rows.push(['Mass m₁', fmt(a,1)+' kg'], ['Mass m₂', fmt(b,1)+' kg'], ['Acceleration a', out0], ['String Tension T', out1]);
      } else if(mode === 'venn_prob'){
        var pb = 0.40, ov = Math.min(a, Math.min(pb, b));
        var union = a + pb - ov;
        P.polygon([[-3.8,-2.3],[3.8,-2.3],[3.8,2.3],[-3.8,2.3]], 'rgba(148,163,184,0.08)', AXIS, 1.5);
        P.parametric(function(t){return -0.85 + 1.65*Math.cos(t);}, function(t){return 1.65*Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.5);
        P.parametric(function(t){return 0.85 + 1.55*Math.cos(t);}, function(t){return 1.55*Math.sin(t);}, 0, 2*Math.PI, AMBER2, 2.5);
        P.label(-1.8, 0, fmt(a - ov, 2), INDIGO);
        P.label(-0.2, 0, fmt(ov, 2), TEAL);
        P.label(1.4, 0, fmt(pb - ov, 2), AMBER2);
        P.label(2.4, -1.8, 'Out: '+fmt(1 - union, 2), MUTED);
        out0 = fmt(union, 2);
        out1 = fmt(ov / pb, 2);
        out2 = 'P(A)P(B) = ' + fmt(a * pb, 3);
        rows.push(['P(A)', fmt(a,2)], ['P(B)', '0.40'], ['Overlap P(A ∩ B)', fmt(ov,2)], ['Union P(A ∪ B)', out0]);
      } else if(mode === 'cast_circle'){
        var rad = a * Math.PI / 180;
        P.parametric(function(t){return -0.8 + Math.cos(t);}, function(t){return Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.2);
        var cx = -0.8 + Math.cos(rad), cy = Math.sin(rad);
        P.segment(-0.8, 0, cx, cy, AMBER2, 2.4);
        P.dot(cx, cy, AMBER2, 5.5);
        P.parametric(function(t){return 0.6 + t*0.7;}, function(t){return Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.2);
        P.hline(b, TEAL, [4,4]);
        P.dot(0.6 + rad*0.7, Math.sin(rad), AMBER2, 5.5);
        var a1 = Math.asin(Math.max(-1, Math.min(1, b)))*180/Math.PI;
        out0 = '(' + fmt(Math.cos(rad), 2) + ', ' + fmt(Math.sin(rad), 2) + ')';
        out1 = 'θ₁ ≈ ' + fmt(a1, 1) + '°';
        out2 = a < 90 ? 'Q I (All +)' : (a < 180 ? 'Q II (Sin +)' : (a < 270 ? 'Q III (Tan +)' : 'Q IV (Cos +)'));
        rows.push(['Angle θ', fmt(a,0)+'°'], ['cos θ, sin θ', out0], ['Target sin θ = c', fmt(b,2)], ['CAST Quadrant', out2]);
      } else if(mode === 'usub'){
        var fOrig = function(x){ return x<0 ? NaN : 2*x*Math.cos(b*x*x); };
        var uMax = b*a*a;
        P.shadedArea(fOrig, 0, a, 'rgba(30,58,110,0.22)');
        P.curve(fOrig, INDIGO, 2.6);
        P.vline(a, AMBER2, [4,4]);
        var val = Math.sin(uMax) / b;
        out0 = fmt(val, 4);
        out1 = 'u ∈ [0, ' + fmt(uMax, 2) + ']';
        out2 = 'sin(kb²)/k = ' + fmt(val, 4);
        rows.push(['Upper x-Limit b', fmt(a,2)], ['u-Upper Limit kb²', fmt(uMax,2)], ['Integral Value', out0]);
      } else if(mode === 'perp_lines'){
        var m1 = Math.abs(a) < 0.2 ? 0.5 : a, m2 = -1 / m1;
        var fL1 = function(x){ return m1*x + 1; };
        var fL2 = function(x){ return 1 + m2*(x - b); };
        P.curve(fL1, INDIGO, 2.6);
        P.curve(fL2, AMBER2, 2.4);
        var ix = (b*m2) / (m1 - m2), iy = fL1(ix);
        P.dot(ix, iy, TEAL, 5.5);
        P.dot(b, 1, AMBER2, 5);
        out0 = 'y = ' + fmt(m1, 1) + 'x + 1';
        out1 = 'm_⊥ = ' + fmt(m2, 2);
        out2 = '(' + fmt(ix, 2) + ', ' + fmt(iy, 2) + ')';
        rows.push(['Slope m₁', fmt(m1,2)], ['Perpendicular Slope m_⊥', out1], ['90° Intersection', out2]);
      } else if(mode === 'prop_hyper'){
        P.curve(function(x){return a*x;}, INDIGO, 2.5);
        P.curve(function(x){return Math.abs(x)<0.12 ? NaN : a/x;}, AMBER2, 2.5);
        P.dot(b, a*b, INDIGO, 5.5);
        P.dot(b, a/b, AMBER2, 5.5);
        out0 = 'y_dir = ' + fmt(a*b, 2);
        out1 = 'y_inv = ' + fmt(a/b, 2);
        out2 = 'x₀·y_inv = ' + fmt(a, 2);
        rows.push(['Constant k', fmt(a,2)], ['Direct y = kx₀', out0], ['Inverse y = k/x₀', out1]);
      } else if(mode === 'contingency' || mode === 'bayes_rule'){
        var p1 = a, p2 = b;
        P.polygon([[0.6,0],[1.6,0],[1.6,p1],[0.6,p1]], 'rgba(30,58,110,0.32)', INDIGO, 2.2);
        P.polygon([[2.4,0],[3.4,0],[3.4,p2],[2.4,p2]], 'rgba(200,144,42,0.32)', AMBER2, 2.2);
        if(mode === 'bayes_rule'){
          var sens = 0.90, pPos = sens*a + b*(1-a), post = (sens*a)/Math.max(1e-5, pPos);
          P.hline(post, TEAL, [4,4]);
          P.label(1.8, post+0.06, 'Posterior P(C₁|+) = '+fmt(post*100,1)+'%', TEAL);
          out0 = 'P(+) = ' + fmt(pPos, 3);
          out1 = fmt(post*100, 1) + '%';
          out2 = fmt(post/Math.max(0.01,a), 2) + '× Lift';
        } else {
          var ps = 0.5*a + 0.5*b, pas = (0.5*a)/Math.max(1e-4, ps);
          P.hline(ps, TEAL, [4,4]);
          out0 = 'P(S) = ' + fmt(ps, 2);
          out1 = 'P(A|S) = ' + fmt(pas, 2);
          out2 = 'RR = ' + fmt(a/Math.max(0.05,b), 2) + '×';
        }
        rows.push(['Parameter 1', fmt(a,2)], ['Parameter 2', fmt(b,2)], ['Output 1', out0], ['Output 2', out1]);
      } else if(mode === 'multiplicity'){
        var fM = function(x){ return 0.25*(x - a)*(x - a)*(x - b); };
        P.curve(fM, INDIGO, 2.7);
        P.dot(a, 0, AMBER2, 6); P.dot(b, 0, TEAL, 6);
        P.label(a-0.3, 0.55, 'Bounce (m=2)', AMBER2);
        P.label(b-0.3, -0.55, 'Cross (m=1)', TEAL);
        out0 = 'Bounce at x = ' + fmt(a, 1);
        out1 = 'Cross at x = ' + fmt(b, 1);
        out2 = 'P(0) = ' + fmt(fM(0), 2);
        rows.push(['Double Root r₁', fmt(a,1)], ['Simple Root r₂', fmt(b,1)], ['y-Intercept P(0)', out2]);
      } else if(mode === 'transversal' || mode === 'angle_pairs'){
        var phiDeg = mode === 'angle_pairs' ? b : 0;
        var radBase = phiDeg * Math.PI / 180;
        var radT = (a + phiDeg) * Math.PI / 180;
        var dY = mode === 'transversal' ? b*0.5 : 0;
        if(mode === 'transversal'){
          P.hline(dY, INDIGO, null, 2.4); P.hline(-dY, INDIGO, null, 2.4);
          var dxT0 = 3.8*Math.cos(radT), dyT0 = 3.8*Math.sin(radT);
          P.segment(-dxT0, -dyT0, dxT0, dyT0, AMBER2, 2.6);
          P.dot(0, dY, AMBER2, 5); P.dot(0, -dY, AMBER2, 5);
          P.label(0.5, dY+0.4, fmt(a,0)+'°', AMBER2);
          P.label(-0.9, dY+0.4, fmt(180-a,0)+'°', TEAL);
        } else {
          var dxB = 3.8*Math.cos(radBase), dyB = 3.8*Math.sin(radBase);
          var dxR = 3.8*Math.cos(radT), dyR = 3.8*Math.sin(radT);
          P.segment(-dxB, -dyB, dxB, dyB, INDIGO, 2.5);
          P.segment(-dxR, -dyR, dxR, dyR, AMBER2, 2.6);
          P.dot(0, 0, AMBER2, 5.5);
          var mid1 = radBase + 0.5*a*Math.PI/180, mid2 = radBase + (a + 0.5*(180-a))*Math.PI/180;
          P.label(1.15*Math.cos(mid1), 1.15*Math.sin(mid1), fmt(a,0)+'°', AMBER2);
          P.label(-1.15*Math.cos(mid1), -1.15*Math.sin(mid1), fmt(a,0)+'°', AMBER2);
          P.label(1.15*Math.cos(mid2), 1.15*Math.sin(mid2), fmt(180-a,0)+'°', TEAL);
        }
        out0 = fmt(a,0) + '° = ' + fmt(a,0) + '°' + (mode === 'angle_pairs' && Math.abs(phiDeg) > 0.1 ? ' (φ='+(phiDeg>0?'+':'')+fmt(phiDeg,0)+'°)' : '');
        out1 = fmt(180 - a, 0) + '°';
        out2 = fmt(90 - a, 0) + '°';
        rows.push(['Primary Angle θ', fmt(a,0)+'°'], ['Rotation / Offset', fmt(b,1)], ['Supplement (180°−θ)', out1], ['Complement (90°−θ)', out2]);
      } else if(mode === 'complex_spiral' || mode === 'demoivre'){
        var isDM = (mode === 'demoivre');
        var rMod = isDM ? 1.15 : a;
        var degStep = isDM ? a : b;
        var nMax = isDM ? Math.round(b) : 8;
        P.parametric(function(t){return Math.cos(t);}, function(t){return Math.sin(t);}, 0, 2*Math.PI, LINE, 1.5, [3,3]);
        var px = 1, py = 0;
        for(var kC=1; kC<=nMax; kC++){
          var rk = Math.pow(rMod, kC), ak = kC * degStep * Math.PI / 180;
          var nx = rk*Math.cos(ak), ny = rk*Math.sin(ak);
          P.segment(px, py, nx, ny, AMBER2, 1.8, [3,2]);
          P.arrow(0, 0, nx, ny, kC===nMax ? AMBER2 : INDIGO, kC===nMax ? 2.6 : 1.6);
          P.dot(nx, ny, kC===nMax ? AMBER2 : INDIGO, kC===nMax ? 5.5 : 4);
          px = nx; py = ny;
        }
        out0 = fmt(rMod,2) + '∠' + fmt(degStep,0) + '°';
        out1 = fmt(Math.pow(rMod, nMax), 2) + '∠' + fmt(nMax*degStep, 0) + '°';
        out2 = isDM ? (fmt(360/nMax,1)+'° root spacing') : (rMod < 1 ? 'Convergent Spiral' : 'Divergent / Circle');
        rows.push(['Base z', out0], ['Power z^'+nMax, out1], ['Behavior', out2]);
      } else if(mode === 'similar_solids' || mode === 'cavalieri'){
        var isCav = (mode === 'cavalieri');
        var r1S = isCav ? a : b, h1S = isCav ? b : 2.0;
        var r2S = isCav ? a : b*a, h2S = isCav ? b : 2.0*a;
        P.polygon([[-3.8,0],[-3.8+r1S,0],[-3.8+r1S,h1S],[-3.8,h1S]], 'rgba(30,58,110,0.22)', INDIGO, 2.2);
        if(isCav){
          P.polygon([[-0.5,0],[-0.5+r1S,0],[-0.5,h1S]], 'rgba(200,144,42,0.26)', AMBER2, 2.2);
          P.parametric(function(t){return 3.0 + r1S*Math.cos(t);}, function(t){return r1S + r1S*Math.sin(t);}, 0, 2*Math.PI, TEAL, 2.2);
          var vc = Math.PI*a*a*b;
          out0 = fmt(vc, 2);
          out1 = fmt(vc/3, 2);
          out2 = fmt((4/3)*Math.PI*a*a*a, 2);
        } else {
          P.polygon([[0.5,0],[0.5+r2S,0],[0.5+r2S,h2S],[0.5,h2S]], 'rgba(200,144,42,0.26)', AMBER2, 2.2);
          out0 = 'k = ' + fmt(a, 2);
          out1 = 'k² = ' + fmt(a*a, 2) + '×';
          out2 = 'k³ = ' + fmt(a*a*a, 2) + '×';
        }
        rows.push(['Primary Metric', out0], ['Secondary Metric', out1], ['Tertiary Metric', out2]);
      } else if(mode === 'data_transform'){
        var basePts = [-2, -1, 0, 1, 2];
        for(var di=0; di<basePts.length; di++){
          var xOrig = basePts[di], xTrans = a*xOrig + b;
          P.dot(xOrig, 2.8, INDIGO, 5);
          P.dot(xTrans, 1.2, AMBER2, 5.5);
          P.segment(xOrig, 2.8, xTrans, 1.2, AXIS, 1.2, [3,3]);
        }
        P.label(-5.5, 3.2, 'Original X (μ=0, σ=1.41)', INDIGO);
        P.label(-5.5, 0.6, 'Transformed Y = aX + b', AMBER2);
        out0 = 'μ_Y = ' + fmt(b, 2);
        out1 = 'σ_Y = ' + fmt(Math.abs(a)*1.414, 2);
        out2 = 'Range = ' + fmt(Math.abs(a)*4, 2);
        rows.push(['Scale a', fmt(a,2)], ['Shift b', fmt(b,2)], ['New Mean μ_Y', out0], ['New Std Dev σ_Y', out1]);
      } else if(mode === 'geom_wait'){
        var pW = a, kW = Math.round(b), cdfW = 0, pkW = 0;
        for(var rW=1; rW<=11; rW++){
          var prW = Math.pow(1 - pW, rW - 1) * pW;
          if(rW <= kW) cdfW += prW;
          if(rW === kW) pkW = prW;
          var actW = rW <= kW;
          P.polygon([[rW-0.35,0],[rW+0.35,0],[rW+0.35,prW],[rW-0.35,prW]], actW?'rgba(200,144,42,0.35)':'rgba(30,58,110,0.22)', actW?AMBER2:INDIGO, 1.8);
        }
        out0 = 'P(X='+kW+') = ' + fmt(pkW, 4);
        out1 = 'P(X≤'+kW+') = ' + fmt(cdfW, 4);
        out2 = 'E(X) = ' + fmt(1/pW, 2);
        rows.push(['Success Prob p', fmt(pW,2)], ['Point P(X=k)', out0], ['Cumulative P(X≤k)', out1], ['Mean Waiting 1/p', out2]);
      } else if(mode === 'geom_prob'){
        var R = b, rC = Math.min(R, a);
        P.polygon([[-R,-R],[R,-R],[R,R],[-R,R]], 'rgba(30,58,110,0.12)', INDIGO, 2.2);
        P.parametric(function(t){return rC*Math.cos(t);}, function(t){return rC*Math.sin(t);}, 0, 2*Math.PI, AMBER2, 2.6);
        var ac = Math.PI*rC*rC, asq = 4*R*R, probG = ac/asq;
        out0 = fmt(ac, 2);
        out1 = fmt(asq, 2);
        out2 = 'P = ' + fmt(probG, 4) + ' (' + fmt(probG*100, 1) + '%)';
        rows.push(['Circle Area πr²', out0], ['Square Area (2R)²', out1], ['Probability Ratio', out2]);
      } else if(mode === 'regular_ngon'){
        var nP = Math.max(3, Math.round(a)), RP = b, ptsP = [];
        for(var kP=0; kP<nP; kP++){
          var angP = 0.5*Math.PI + 2*Math.PI*kP/nP;
          var vxP = RP*Math.cos(angP), vyP = RP*Math.sin(angP);
          ptsP.push([vxP, vyP]);
          P.segment(0, 0, vxP, vyP, AXIS, 1.3, [3,3]);
        }
        P.polygon(ptsP, 'rgba(30,58,110,0.18)', INDIGO, 2.5);
        for(var jP=0; jP<nP; jP++) P.dot(ptsP[jP][0], ptsP[jP][1], AMBER2, 5);
        out0 = fmt((nP-2)*180/nP, 1) + '°';
        out1 = fmt(360/nP, 1) + '°';
        out2 = 'Area = ' + fmt(0.5*nP*RP*RP*Math.sin(2*Math.PI/nP), 2);
        rows.push(['Sides n', String(nP)], ['Interior Angle', out0], ['Exterior Angle', out1], ['Polygon Area', out2]);
      } else if(mode === 'tri_similar'){
        var A = [b, 3.2], B = [-3.2, -2.4], C = [3.2, -2.4];
        var D = [A[0] + a*(B[0]-A[0]), A[1] + a*(B[1]-A[1])];
        var E = [A[0] + a*(C[0]-A[0]), A[1] + a*(C[1]-A[1])];
        P.polygon([A, B, C], 'rgba(30,58,110,0.12)', INDIGO, 2.3);
        P.polygon([A, D, E], 'rgba(200,144,42,0.28)', AMBER2, 2.5);
        P.dot(D[0], D[1], AMBER2, 5.5); P.dot(E[0], E[1], AMBER2, 5.5);
        out0 = 'k = ' + fmt(a, 2);
        out1 = 'k² = ' + fmt(a*a, 3);
        out2 = 'DE = ' + fmt(6.4*a, 2) + ', BC = 6.40';
        rows.push(['Scale Factor k', out0], ['Area Ratio k²', out1], ['Parallel Bases', out2]);
      } else if(mode === 'coord_seg'){
        var x1 = -2, y1 = -1, x2 = a, y2 = b;
        var mx = 0.5*(x1+x2), my = 0.5*(y1+y2), dx = x2-x1, dy = y2-y1;
        P.segment(x1, y1, x2, y1, AXIS, 1.5, [3,3]);
        P.segment(x2, y1, x2, y2, AXIS, 1.5, [3,3]);
        P.segment(x1, y1, x2, y2, INDIGO, 2.7);
        if(Math.abs(dy) > 0.08){
          var mp = -dx / dy;
          P.curve(function(x){return my + mp*(x - mx);}, AMBER2, 2.0, [5,4]);
        }
        P.dot(x1, y1, INDIGO, 5.5); P.dot(x2, y2, INDIGO, 5.5); P.dot(mx, my, AMBER2, 6);
        P.label(mx+0.18, my+0.25, 'M('+fmt(mx,1)+','+fmt(my,1)+')', AMBER2);
        out0 = Math.abs(dx)>1e-4 ? ('m = '+fmt(dy/dx,2)) : 'Vertical (∞)';
        out1 = '|AB| = '+fmt(Math.sqrt(dx*dx+dy*dy),2)+', M('+fmt(mx,1)+','+fmt(my,1)+')';
        out2 = Math.abs(dy)>1e-4 ? ('m_⊥ = '+fmt(-dx/dy,2)) : 'Horizontal (0)';
        rows.push(['Point A', '(−2, −1)'], ['Point B', '('+fmt(x2,1)+', '+fmt(y2,1)+')'], ['Gradient & Length', out0+' / '+out1]);
      } else if(mode === 'func_comp'){
        var fComp = function(x){ return a*x + b; };
        var gComp = function(x){ return 0.5*x*x - 1; };
        var fgComp = function(x){ return fComp(gComp(x)); };
        var gfComp = function(x){ return gComp(fComp(x)); };
        P.curve(fComp, AXIS, 1.6, [4,4]);
        P.curve(fgComp, INDIGO, 2.6);
        P.curve(gfComp, AMBER2, 2.4);
        P.dot(1, fgComp(1), INDIGO, 5.5); P.dot(1, gfComp(1), AMBER2, 5.5);
        out0 = 'fg(1) = ' + fmt(fgComp(1), 2);
        out1 = 'gf(1) = ' + fmt(gfComp(1), 2);
        out2 = 'f⁻¹(4) = ' + fmt((4 - b)/a, 2);
        rows.push(['f(x) = mx + c', fmt(a,1)+'x + '+fmt(b,1)], ['Composite fg(1)', out0], ['Composite gf(1)', out1], ['Inverse f⁻¹(4)', out2]);
      } else if(mode === 'error_bounds'){
        var lbL = a - 0.5*b, ubL = a + 0.5*b, lbW = 4 - 0.5*b, ubW = 4 + 0.5*b;
        P.polygon([[0,0],[ubL,0],[ubL,ubW],[0,ubW]], 'rgba(200,144,42,0.22)', AMBER2, 2.0);
        P.polygon([[0,0],[a,0],[a,4],[0,4]], 'rgba(30,58,110,0.18)', INDIGO, 2.4);
        P.polygon([[0,0],[lbL,0],[lbL,lbW],[0,lbW]], 'rgba(14,159,143,0.18)', TEAL, 1.8);
        out0 = '[' + fmt(lbL, 2) + ', ' + fmt(ubL, 2) + ')';
        out1 = 'A_LB = ' + fmt(lbL*lbW, 2);
        out2 = 'A_UB = ' + fmt(ubL*ubW, 2);
        rows.push(['Length Bounds', out0], ['Lower Bound Area', out1], ['Upper Bound Area', out2]);
      } else if(mode === 'hist_density'){
        var fd1 = 10/2.0, fd2 = b/1.0, fd3 = a/2.0, fd4 = 12/1.0;
        P.polygon([[0,0],[2,0],[2,fd1],[0,fd1]], 'rgba(30,58,110,0.22)', INDIGO, 2);
        P.polygon([[2,0],[3,0],[3,fd2],[2,fd2]], 'rgba(200,144,42,0.30)', AMBER2, 2.2);
        P.polygon([[3,0],[5,0],[5,fd3],[3,fd3]], 'rgba(14,159,143,0.28)', TEAL, 2.2);
        P.polygon([[5,0],[6,0],[6,fd4],[5,fd4]], 'rgba(30,58,110,0.22)', INDIGO, 2);
        var meanH = (10*1.0 + b*2.5 + a*4.0 + 12*5.5) / (22 + a + b);
        out0 = 'FD₂ = ' + fmt(fd2, 1);
        out1 = 'FD₃ = ' + fmt(fd3, 1);
        out2 = 'x̄ ≈ ' + fmt(meanH, 2);
        rows.push(['Class [2,3) FD (w=1)', out0], ['Class [3,5) FD (w=2)', out1], ['Estimated Mean', out2]);
      } else if(mode === 'mle_gauss'){
        var ptsM = [-0.5, 0.8, 1.5, 2.2, 3.5];
        var pdfM = function(x){ var z=(x-a)/b; return Math.exp(-0.5*z*z)/(b*Math.sqrt(2*Math.PI)); };
        var llCurve = function(m){
          var s=0;
          for(var i=0;i<5;i++) s += -0.5*Math.log(2*Math.PI*b*b) - Math.pow(ptsM[i]-m,2)/(2*b*b);
          return 0.55 + 0.06*(s + 7.5);
        };
        P.curve(pdfM, INDIGO, 2.6);
        P.curve(llCurve, AMBER2, 2.2, [4,3]);
        for(var mi=0; mi<5; mi++) P.dot(ptsM[mi], 0, TEAL, 5);
        P.vline(a, INDIGO, [3,3]); P.vline(1.5, AMBER2, [3,3]);
        var llVal = 0, gradM = 0;
        for(var jM=0; jM<5; jM++){
          llVal += -0.5*Math.log(2*Math.PI*b*b) - Math.pow(ptsM[jM]-a,2)/(2*b*b);
          gradM += (ptsM[jM] - a)/(b*b);
        }
        out0 = 'ℓ = ' + fmt(llVal, 2);
        out1 = 'μ̂_MLE = 1.50';
        out2 = '∂ℓ/∂μ = ' + fmt(gradM, 2);
        rows.push(['Candidate Mean μ', fmt(a,2)], ['Log-Likelihood ℓ(μ)', out0], ['Score Gradient ∂ℓ/∂μ', out2]);
      } else if(mode === 'grad_descent'){
        var lossFn = function(w){ return (w - 1)*(w - 1) + 0.5; };
        P.curve(lossFn, INDIGO, 2.6);
        var wk = b;
        P.dot(wk, lossFn(wk), AMBER2, 6);
        for(var stepG=0; stepG<6; stepG++){
          var nw = wk - a * 2 * (wk - 1);
          if(Math.abs(nw) < 12){
            P.segment(wk, lossFn(wk), nw, lossFn(nw), AMBER2, 2.2);
            P.dot(nw, lossFn(nw), stepG===5 ? TEAL : AMBER2, 5);
          }
          wk = nw;
        }
        out0 = '∇L(w₀) = ' + fmt(2*(b - 1), 2);
        out1 = 'w₆ = ' + fmt(wk, 3);
        out2 = a >= 1.0 ? 'Divergent (η ≥ 1)' : (a > 0.5 ? 'Oscillating Overshoot' : 'Monotone Convergent');
        rows.push(['Learning Rate η', fmt(a,2)], ['Initial Weight w₀', fmt(b,2)], ['Iterate w₆', out1], ['Regime', out2]);
      } else if(mode === 'ols_reg'){
        var xsO = [-2, -1, 0, 1, 2], ysO = [-1.6, -0.5, 0.4, 1.7, 2.5];
        P.curve(function(x){return 1.04*x + 0.50;}, AXIS, 1.6, [4,4]);
        P.curve(function(x){return a*x + b;}, INDIGO, 2.6);
        var sse = 0;
        for(var oi=0; oi<5; oi++){
          var yhO = a*xsO[oi] + b;
          sse += Math.pow(ysO[oi] - yhO, 2);
          P.segment(xsO[oi], ysO[oi], xsO[oi], yhO, AMBER2, 2.2);
          P.dot(xsO[oi], ysO[oi], INDIGO, 5.5);
        }
        var mse = sse / 5.0, r2 = Math.max(-1, 1 - sse / 10.89);
        out0 = 'MSE = ' + fmt(mse, 3);
        out1 = 'w* = 1.04, b* = 0.50';
        out2 = 'R² = ' + fmt(r2, 3);
        rows.push(['Slope w', fmt(a,2)], ['Intercept b', fmt(b,2)], ['Mean Squared Error', out0], ['R² Score', out2]);
      } else if(mode === 'sigmoid_log'){
        var sig = function(x){ return 1 / (1 + Math.exp(-(a*x + b))); };
        P.hline(0.5, AXIS, [3,3]);
        var xStar = Math.abs(a)>1e-4 ? -b/a : 0;
        P.vline(xStar, AMBER2, [4,4]);
        P.curve(sig, INDIGO, 2.7);
        var c0 = [-2.5, -1.5, -0.6], c1 = [0.8, 1.8, 2.8];
        for(var si=0; si<3; si++){ P.dot(c0[si], 0, INDIGO, 5.5); P.dot(c1[si], 1, AMBER2, 5.5); }
        P.dot(xStar, 0.5, AMBER2, 6);
        out0 = 'x* = ' + fmt(xStar, 2);
        out1 = 'σ(1) = ' + fmt(sig(1), 3);
        out2 = 'BCE ≈ ' + fmt(0.35/Math.max(0.3, a*0.5), 3);
        rows.push(['Weight w', fmt(a,2)], ['Bias b', fmt(b,2)], ['Decision Boundary x*', out0], ['Sigmoid σ(1)', out1]);
      } else if(mode === 'relu_layer'){
        var r1Fn = function(x){ return Math.max(0, a*x + 1.0); };
        var r2Fn = function(x){ return Math.max(0, 1.5*(x - b)); };
        var netFn = function(x){ return r1Fn(x) - r2Fn(x); };
        P.curve(r1Fn, INDIGO2, 1.5, [4,4]);
        P.curve(r2Fn, TEAL, 1.5, [4,4]);
        P.curve(netFn, AMBER2, 2.8);
        var k1 = -1.0/a, k2 = b;
        P.dot(k1, netFn(k1), INDIGO, 5.5); P.dot(k2, netFn(k2), AMBER2, 5.5);
        out0 = 'x₁ = ' + fmt(k1, 2) + ', x₂ = ' + fmt(k2, 2);
        out1 = 'h(2) = ' + fmt(netFn(2), 2);
        out2 = '2 Active ReLU Hinges';
        rows.push(['Hinge Kinks', out0], ['Network Output h(2)', out1]);
      } else if(mode === 'pca_cloud'){
        var radP = a * Math.PI / 180, ux = Math.cos(radP), uy = Math.sin(radP);
        P.segment(-4*ux, -4*uy, 4*ux, 4*uy, AMBER2, 2.6);
        var baseCloud = [[-2.5,-2.1],[-1.8,-1.2],[-0.9,-1.1],[-0.3,0.2],[0.4,-0.2],[1.1,1.0],[1.9,1.5],[2.6,2.3]];
        var vProj = 0;
        for(var pi=0; pi<baseCloud.length; pi++){
          var pxC = baseCloud[pi][0], pyC = b*baseCloud[pi][0] + (1-b)*baseCloud[pi][1]*1.5;
          var proj = pxC*ux + pyC*uy;
          vProj += proj*proj;
          P.segment(pxC, pyC, proj*ux, proj*uy, TEAL, 1.4, [3,2]);
          P.dot(pxC, pyC, INDIGO, 5);
          P.dot(proj*ux, proj*uy, AMBER2, 4);
        }
        vProj /= baseCloud.length;
        out0 = 'Var_θ = ' + fmt(vProj, 3);
        out1 = 'θ* ≈ 42°–45°';
        out2 = 'EVR₁ = ' + fmt(50*(1+b), 1) + '%';
        rows.push(['Axis Angle θ', fmt(a,0)+'°'], ['Projected Variance', out0], ['Explained Variance Ratio', out2]);
      } else if(mode === 'cosine_embed'){
        P.parametric(function(t){return Math.cos(t);}, function(t){return Math.sin(t);}, 0, 2*Math.PI, LINE, 1.6);
        P.polygon([[1,0],[0,1],[-1,0],[0,-1]], 'rgba(148,163,184,0.08)', AXIS, 1.4);
        var ru = a*Math.PI/180, rv = b*Math.PI/180;
        var uxE = Math.cos(ru), uyE = Math.sin(ru), vxE = Math.cos(rv), vyE = Math.sin(rv);
        P.arrow(0, 0, uxE, uyE, INDIGO, 2.7);
        P.arrow(0, 0, vxE, vyE, AMBER2, 2.7);
        var cs = Math.cos(ru - rv), l2 = Math.hypot(uxE-vxE, uyE-vyE), l1 = Math.abs(uxE-vxE)+Math.abs(uyE-vyE);
        out0 = 'cos Δθ = ' + fmt(cs, 3);
        out1 = '‖u−v‖₂ = ' + fmt(l2, 3);
        out2 = '‖u−v‖₁ = ' + fmt(l1, 3);
        rows.push(['Angle θ_u', fmt(a,0)+'°'], ['Angle θ_v', fmt(b,0)+'°'], ['Cosine Similarity', out0], ['L₂ / L₁ Distance', out1+' / '+out2]);
      } else if(mode === 'greens_curl' || mode === 'div_flux'){
        var isFlux = (mode === 'div_flux');
        P.parametric(function(t){return a*Math.cos(t);}, function(t){return a*Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.6);
        for(var kF=0; kF<12; kF++){
          var angF = 2*Math.PI*kF/12, bxF = a*Math.cos(angF), byF = a*Math.sin(angF);
          var fxF = isFlux ? 0.35*b*Math.cos(angF) : -0.35*b*Math.sin(angF);
          var fyF = isFlux ? 0.35*b*Math.sin(angF) : 0.35*b*Math.cos(angF);
          P.arrow(bxF, byF, bxF+fxF, byF+fyF, AMBER2, 2.2);
        }
        var areaF = Math.PI*a*a;
        if(isFlux){
          out0 = '∇·F = ' + fmt(b, 2);
          out1 = 'Flux = ' + fmt(b*areaF, 2);
          out2 = b > 0 ? 'Outward Source' : (b < 0 ? 'Inward Sink' : 'Zero Net Flux');
        } else {
          out0 = '2ω = ' + fmt(2*b, 2);
          out1 = 'πR² = ' + fmt(areaF, 2);
          out2 = '∮ F·dr = ' + fmt(2*b*areaF, 2);
        }
        rows.push(['Radius R', fmt(a,2)], ['Field Density', out0], ['Integrated Total', out2]);
      } else if(mode === 'spherical_vol'){
        var radS = b * Math.PI / 180;
        var ptsS = [[0,0]];
        for(var kSp=0; kSp<=32; kSp++){
          var angSp = 0.5*Math.PI - radS + (2*radS)*kSp/32;
          ptsS.push([a*Math.cos(angSp), a*Math.sin(angSp)]);
        }
        P.polygon(ptsS, 'rgba(200,144,42,0.25)', AMBER2, 2.5);
        var zc = a*Math.cos(radS), jac = a*a*Math.sin(radS), vol = (2*Math.PI/3)*a*a*a*(1 - Math.cos(radS));
        out0 = 'z = ' + fmt(zc, 2);
        out1 = 'J = ' + fmt(jac, 2);
        out2 = 'V = ' + fmt(vol, 2);
        rows.push(['Spherical Radius ρ₀', fmt(a,2)], ['Cone Angle φ₀', fmt(b,0)+'°'], ['Jacobian ρ₀² sin φ₀', out1], ['Volume V', out2]);
      } else if(mode === 'heaviside_laplace'){
        var stepFn = function(t){ return t < a ? 0 : 1.0; };
        var respFn = function(t){
          if(t < a) return 0;
          var dt = t - a, wd = Math.sqrt(Math.max(0.05, 1 - b*b))*3.0;
          return 1.0 - Math.exp(-b*3.0*dt)*(Math.cos(wd*dt) + (b*3.0/wd)*Math.sin(wd*dt));
        };
        P.curve(stepFn, AMBER2, 2.0, [4,4]);
        P.curve(respFn, INDIGO, 2.7);
        P.vline(a, TEAL, [3,3]);
        var over = 1 + Math.exp(-b*Math.PI/Math.sqrt(Math.max(0.05, 1-b*b)));
        out0 = 'e^(−'+fmt(a,2)+'s)/s';
        out1 = 'y_max = ' + fmt(over, 2);
        out2 = 'y(∞) = 1.00';
        rows.push(['Switch-On Time a', fmt(a,2)], ['Damping Ratio ζ', fmt(b,2)], ['Peak Overshoot', out1]);
      } else if(mode === 'frobenius_series'){
        var degF = Math.round(a);
        var fAiryEx = function(x){ return Math.cos(0.8*x*x) + 0.3*b*Math.sin(x); };
        var fAirySer = function(x){
          var s = 1 + b*x - (x*x*x)/6.0;
          if(degF >= 4) s -= b*(x*x*x*x)/12.0;
          if(degF >= 6) s += Math.pow(x,6)/180.0;
          if(degF >= 7) s += b*Math.pow(x,7)/504.0;
          return s;
        };
        P.curve(fAiryEx, INDIGO, 2.6);
        P.curve(fAirySer, AMBER2, 2.3, [5,3]);
        out0 = 'c_{k+2} = −c_{k−1}/((k+2)(k+1))';
        out1 = 'y_N(1.5) = ' + fmt(fAirySer(1.5), 3);
        out2 = 'Degree N = ' + degF;
        rows.push(['Truncation Degree N', String(degF)], ['Initial Slope y\'(0)', fmt(b,2)], ['Series Value y_N(1.5)', out1]);
      } else if(mode === 'resonance_beats'){
        var det = Math.abs(a - b);
        var fBeat = function(t){
          if(det < 0.05) return 0.5 * t * Math.sin(b * t);
          return (Math.cos(a*t) - Math.cos(b*t)) / Math.max(0.25, Math.abs(b*b - a*a));
        };
        var envFn = function(t){
          if(det < 0.05) return 0.5 * t;
          return 2 * Math.sin(0.5*det*t) / Math.max(0.25, Math.abs(b*b - a*a));
        };
        P.curve(envFn, AMBER2, 1.6, [4,4]);
        P.curve(function(t){return -envFn(t);}, AMBER2, 1.6, [4,4]);
        P.curve(fBeat, INDIGO, 2.5);
        out0 = '|ω − ω₀| = ' + fmt(det, 2);
        out1 = 'Gain = ' + fmt(1/Math.max(0.08, Math.abs(b*b-a*a)), 2);
        out2 = det < 0.05 ? 'Pure Secular Resonance!' : 'Periodic Beats';
        rows.push(['Driving Freq ω', fmt(a,2)], ['Natural Freq ω₀', fmt(b,2)], ['Regime', out2]);
      } else if(mode === 'wronskian_green'){
        P.curve(function(t){return Math.cos(b*t);}, AXIS, 1.4, [3,3]);
        P.curve(function(t){return Math.sin(b*t);}, TEAL, 1.4, [3,3]);
        var gKer = function(t){ return t < a ? 0 : Math.sin(b*(t - a)) / b; };
        P.curve(gKer, AMBER2, 2.8);
        P.vline(a, INDIGO, [4,4]);
        P.dot(a, 0, AMBER2, 5.5);
        out0 = 'W = ' + fmt(b, 2);
        out1 = '1/ω = ' + fmt(1/b, 3);
        out2 = 'G(4, s) = ' + fmt(gKer(4.0), 3);
        rows.push(['Impulse Time s', fmt(a,2)], ['Frequency ω', fmt(b,2)], ['Wronskian W(s)', out0], ['Green\'s Response G(4,s)', out2]);
      }

      if(_elR0) _elR0.textContent = out0;
      if(_elR1) _elR1.textContent = out1;
      if(_elR2) _elR2.textContent = out2;
      if(dDesc) dDesc.textContent = cfg.title + ' — live parameter & metric table.';
      if(dRows) renderDataRows(dRows, rows);
      if(chApi) chApi.check({a: a, b: b});
    }

    register(canvas, draw);
    if(_elS0){ _elS0.addEventListener('input', redrawAll); _elS0.addEventListener('change', redrawAll); }
    if(_elS1){ _elS1.addEventListener('input', redrawAll); _elS1.addEventListener('change', redrawAll); }

    /* Direct on-canvas pointer dragging to manipulate parameters smoothly */
    makeDraggable(canvas, {
      hitTest: function(){ return true; },
      onDrag: function(_, px, py){
        if(!lastP || !_elS0) return;
        var wx = lastP.invX(px), wy = lastP.invY(py);
        var min0 = parseFloat(_elS0.min), max0 = parseFloat(_elS0.max), st0 = parseFloat(_elS0.step)||0.1;
        var normX = (wx - lastP.v.xmin) / Math.max(1e-5, lastP.v.xmax - lastP.v.xmin);
        var vNew0 = min0 + Math.max(0, Math.min(1, normX)) * (max0 - min0);
        if(cfg.square && min0 < 0 && max0 > 0) vNew0 = Math.max(min0, Math.min(max0, wx));
        _elS0.value = Math.round(vNew0 / st0) * st0;
        if(_elS1){
          var min1 = parseFloat(_elS1.min), max1 = parseFloat(_elS1.max), st1 = parseFloat(_elS1.step)||0.1;
          var normY = (wy - lastP.v.ymin) / Math.max(1e-5, lastP.v.ymax - lastP.v.ymin);
          var vNew1 = min1 + Math.max(0, Math.min(1, normY)) * (max1 - min1);
          if(cfg.square && min1 < 0 && max1 > 0) vNew1 = Math.max(min1, Math.min(max1, wy));
          _elS1.value = Math.round(vNew1 / st1) * st1;
        }
        if( typeof update3d === 'function' ) update3d();
      }
    });

    /* Optional 3D ClipSAT3D visualization when canvas3d is configured */
    var btn3d = cfg.btn3dId ? document.getElementById(cfg.btn3dId) : null;
    var wrap3d = cfg.wrap3dId ? document.getElementById(cfg.wrap3dId) : null;
    var hint3d = cfg.hint3dId ? document.getElementById(cfg.hint3dId) : null;
    var built3d = false, H3 = null, meshA = null, meshB = null, meshC = null;
    function update3d(){
      if(!built3d || !H3) return;
      var a = _elS0 ? parseFloat(_elS0.value) : cfg.s0Val;
      var b = _elS1 ? parseFloat(_elS1.value) : cfg.s1Val;
      var scX = Math.max(0.4, Math.min(2.6, 0.5 + 0.35*Math.abs(a)));
      var scY = Math.max(0.4, Math.min(2.6, 0.5 + 0.35*Math.abs(b)));
      if(meshA) meshA.scale.set(scX, scY, scX);
      if(meshB) meshB.scale.set(scX, scY, scX);
      if(meshC) meshC.position.y = 0.3 * b;
      H3.render();
    }
    if(btn3d && wrap3d){
      btn3d.addEventListener('click', function(){
        var open = wrap3d.hidden;
        wrap3d.hidden = !open;
        if(hint3d) hint3d.hidden = !open;
        btn3d.textContent = open ? '✕ Hide 3D Model' : cfg.btn3dLabel;
        if(open && !built3d){
          built3d = true;
          window.ClipSAT3D.load().then(function(mods){
            var T = mods.THREE, COLOR = window.ClipSAT3D.COLOR;
            H3 = window.ClipSAT3D.setup(wrap3d, mods, {az:0.8, el:0.45, dist:10.5, target:new T.Vector3(0,1.2,0),
              axisSegs:[[[-4.5,0,0],[4.5,0,0]],[[0,0,0],[0,4.5,0]],[[0,0,-4.5],[0,0,4.5]]]});
            if(cfg.mode3d === 'surf'){
              var geom = new T.PlaneGeometry(4.8, 4.8, 28, 28);
              geom.rotateX(-Math.PI/2);
              var pos = geom.attributes.position;
              for(var vi=0; vi<pos.count; vi++){
                var vx = pos.getX(vi), vz = pos.getZ(vi);
                pos.setY(vi, 0.16*(vx*vx + vz*vz));
              }
              geom.computeVertexNormals();
              meshA = new T.Mesh(geom, new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.68, side:T.DoubleSide}));
              meshB = new T.Mesh(geom, new T.MeshBasicMaterial({color:COLOR.INK, wireframe:true, transparent:true, opacity:0.22}));
              var plG = new T.PlaneGeometry(3.4, 3.4); plG.rotateX(-Math.PI/2);
              meshC = new T.Mesh(plG, new T.MeshLambertMaterial({color:COLOR.AMBER, transparent:true, opacity:0.55, side:T.DoubleSide}));
              H3.scene.add(meshA); H3.scene.add(meshB); H3.scene.add(meshC);
            } else if(cfg.mode3d === 'vec3'){
              var boxG = new T.BoxGeometry(2.2, 1.8, 2.0);
              meshA = new T.Mesh(boxG, new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.38}));
              meshB = new T.Mesh(boxG, new T.MeshBasicMaterial({color:COLOR.AMBER, wireframe:true}));
              meshA.position.set(1.1, 0.9, 1.0); meshB.position.set(1.1, 0.9, 1.0);
              H3.scene.add(meshA); H3.scene.add(meshB);
            } else {
              var cylG = new T.CylinderGeometry(1.1, 1.1, 1.6, 36, 1, true);
              meshA = new T.Mesh(cylG, new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.32, side:T.DoubleSide}));
              var coneG = new T.ConeGeometry(1.1, 1.6, 36);
              meshB = new T.Mesh(coneG, new T.MeshLambertMaterial({color:COLOR.AMBER, transparent:true, opacity:0.70, side:T.DoubleSide}));
              meshA.position.y = 0.8; meshB.position.y = 0.8;
              H3.scene.add(meshA); H3.scene.add(meshB);
            }
            update3d();
          });
        } else if(open){
          update3d();
        }
      });
      if(_elS0) _elS0.addEventListener('input', update3d);
      if(_elS1) _elS1.addEventListener('input', update3d);
    }
  }

  _mountBespokeExplorer({"canvasId": "chtechniquesExCanvas", "mode": "usub", "square": false, "title": "Integration by Substitution (u-Sub) Area Preservation Lab", "s0Id": "chtechniquesExCanvas_s0", "s1Id": "chtechniquesExCanvas_s1", "v0Id": "chtechniquesExCanvas_v0", "v1Id": "chtechniquesExCanvas_v1", "s0Val": 1.6, "s1Val": 1.0, "s0Step": 0.1, "s1Step": 0.25, "r0Id": "chtechniquesExCanvas_r0", "r1Id": "chtechniquesExCanvas_r1", "r2Id": "chtechniquesExCanvas_r2", "dataBtnId": "chtechniquesExCanvas_dataBtn", "dataPanelId": "chtechniquesExCanvas_dataPanel", "dataDescId": "chtechniquesExCanvas_dataDesc", "dataRowsId": "chtechniquesExCanvas_dataRows", "btn3dId": "chtechniquesExCanvas_3dBtn", "wrap3dId": "chtechniquesExCanvas_3dWrap", "hint3dId": "chtechniquesExCanvas_3dHint", "btn3dLabel": "🧊 View Integration by Substitution (u-Sub) Area Preservation Lab in 3D", "mode3d": "surf", "challengePrompt": {"en": "Adjust b and k so kb² ≈ π/2 (≈ 1.57), maximizing the positive integral value.", "ar": "اضبط b وk بحيث يصبح kb² ≈ π/2 (≈ 1.57) لتعظيم قيمة التكامل الموجبة."}, "checkFn": function(a, b){ return Math.abs(b*a*a - 1.57) < 0.2; }});
  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-START === */
  window.CSMountSixTrigExplorer && window.CSMountSixTrigExplorer({ canvasId: 'uge_chfoundations_trig6Canvas', dataBtnId: 'uge_chfoundations_trig6DataBtn', prefix: 'uge_chfoundations_trig6' });
  window.CSMountSixInvTrigExplorer && window.CSMountSixInvTrigExplorer({ canvasId: 'uge_chfoundations_invtrig6Canvas', dataBtnId: 'uge_chfoundations_invtrig6DataBtn', prefix: 'uge_chfoundations_invtrig6' });
  window.CSMountSlopeFieldExplorer && window.CSMountSlopeFieldExplorer({ canvasId: 'slopeCanvas', dataBtnId: 'slopeDataBtn', prefix: 'slope', defaultFn: 'xmy' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_chfoundations_mainfnCanvas', dataBtnId: 'uge_chfoundations_mainfnDataBtn', prefix: 'uge_chfoundations_mainfn', defaultFn: 'quadratic' });
  window.CSMountHyperbolicExplorer && window.CSMountHyperbolicExplorer({ canvasId: 'uge_chderivatives_hyperCanvas', dataBtnId: 'uge_chderivatives_hyperDataBtn', prefix: 'uge_chderivatives_hyper', defaultFn: 'tanh' });
  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-END === */
})(window.CSExplorerKit);
