/* Canvas explorers for the act track (Plan 5 Phase 5.015, ADR 0039).
   Moved verbatim out of modules/02-core-app.js. build.js minifies this file to
   public/js/ex/act.js, which base.njk loads only on the act page, right after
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

  /* ===================== ACT · VERTEX-FORM PARABOLA ===================== */
  (function(){
    var canvas=document.getElementById('actFuncCanvas'); if(!canvas) return;
    var h=0,k=0, sh=document.getElementById('actFuncH'), sk=document.getElementById('actFuncK');
    var view={xmin:-6,xmax:6,ymin:-4,ymax:8,square:true,step:1};
    var dataBtn=document.getElementById('actFuncDataBtn'), dataPanel=document.getElementById('actFuncDataPanel'),
        dataDesc=document.getElementById('actFuncDataDesc'), dataRows=document.getElementById('actFuncDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(f){
      if(!dataDesc) return;
      dataDesc.textContent='y = (x − '+h+')² + '+k+'. Vertex ('+h+', '+k+'). Axis of symmetry x = '+h+'.';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(x),fmt(f(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,ht){ var P=new Plot(ctx,w,ht,view,{l:24,r:12,t:12,b:20}); P.clear(); P.grid();
      var f=function(x){return (x-h)*(x-h)+k;};
      P.curve(f, INDIGO, 2.6);
      P.vline(h,LINE,[4,4]); P.dot(h,k,AMBER2,5.5);
      document.getElementById('actFuncVertex').textContent='('+h+', '+k+')';
      document.getElementById('actFuncAxis').textContent='x = '+h;
      updateDataView(f);
    }
    function upd(){ h=parseFloat(sh.value); k=parseFloat(sk.value); document.getElementById('actFuncHV').textContent=h; document.getElementById('actFuncKV').textContent=k; redrawAll(); }
    register(canvas,draw); sh.addEventListener('input',upd); sk.addEventListener('input',upd);
  })();

  /* ===================== ACT · LINE SLOPE & INTERCEPTS ===================== */
  (function(){
    var canvas=document.getElementById('actLineCanvas'); if(!canvas) return;
    var m=1,b=0, sm=document.getElementById('actM'), sb=document.getElementById('actB');
    var view={xmin:-6,xmax:6,ymin:-7,ymax:7,square:true,step:1};
    var dataBtn=document.getElementById('actLineDataBtn'), dataPanel=document.getElementById('actLineDataPanel'),
        dataDesc=document.getElementById('actLineDataDesc'), dataRows=document.getElementById('actLineDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(f){
      if(!dataDesc) return;
      dataDesc.textContent='Line y = '+m+'x '+(b>=0?'+ '+b:'− '+(-b))+'. Slope = '+m+'. y-intercept (0, '+b+').';
      var N=9, rows=[];
      for(var i=0;i<N;i++){ var x=view.xmin+(view.xmax-view.xmin)*i/(N-1); rows.push([fmt(x),fmt(f(x))]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,ht){ var P=new Plot(ctx,w,ht,view,{l:24,r:12,t:12,b:20}); P.clear(); P.grid();
      var f=function(x){return m*x+b;};
      P.curve(f, INDIGO, 2.6);
      P.dot(0,b,AMBER2,5); if(Math.abs(m)>1e-9) P.dot(-b/m,0,AMBER2,5);
      document.getElementById('actLineSlope').textContent=m;
      document.getElementById('actLineYint').textContent='(0, '+b+')';
      document.getElementById('actLineXint').textContent=(Math.abs(m)<1e-9?'none':'('+(-b/m).toFixed(2)+', 0)');
      updateDataView(f);
    }
    function upd(){ m=parseFloat(sm.value); b=parseFloat(sb.value); document.getElementById('actMV').textContent=m; document.getElementById('actBV').textContent=b; redrawAll(); }
    register(canvas,draw); sm.addEventListener('input',upd); sb.addEventListener('input',upd);
  })();

  /* ===================== ACT · SINE & RIGHT-TRIANGLE RATIOS ===================== */
  (function(){
    var canvas=document.getElementById('actTrigCanvas'); if(!canvas) return;
    var deg=30, amp=1, freq=1, showCos=true;
    var s=document.getElementById('actAngle'), sA=document.getElementById('actTrigAmp'), sB=document.getElementById('actTrigFreq'), cCos=document.getElementById('actTrigCos');
    var dataBtn=document.getElementById('actTrigDataBtn'), dataPanel=document.getElementById('actTrigDataPanel'),
        dataDesc=document.getElementById('actTrigDataDesc'), dataRows=document.getElementById('actTrigDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function updateDataView(yv, cv){
      if(!dataDesc) return;
      dataDesc.textContent='y = '+fmt(amp,2)+'·sin('+fmt(freq,1)+'θ) at θ = '+deg+'°: '+yv.toFixed(3)+', cos component = '+cv.toFixed(3)+'.';
      var rows=[];
      for(var t=0;t<=360;t+=45){ rows.push([t+'°',fmt(amp*Math.sin(freq*t*Math.PI/180),3)]); }
      renderDataRows(dataRows,rows);
    }
    function draw(ctx,w,ht){
      var ym=Math.max(1.5, amp*1.25), view={xmin:0,xmax:360,ymin:-ym,ymax:ym};
      var P=new Plot(ctx,w,ht,view,{l:30,r:12,t:12,b:22}); P.clear(); P.grid();
      if(showCos) P.curve(function(x){return amp*Math.cos(freq*x*Math.PI/180);}, TEAL, 1.8, [5,4]);
      P.curve(function(x){return amp*Math.sin(freq*x*Math.PI/180);}, INDIGO, 2.5);
      var rad=freq*deg*Math.PI/180, y=amp*Math.sin(rad), cv=amp*Math.cos(rad);
      P.vline(deg,LINE,[4,4]); P.dot(deg,y,AMBER2,5.5);
      if(showCos) P.dot(deg,cv,TEAL,4.5);
      _set('actSin', y.toFixed(3));
      _set('actCos', cv.toFixed(3));
      updateDataView(y, cv);
    }
    register(canvas,draw);
    function upd(){
      if(s){ deg=parseFloat(s.value); _set('actAngleV', deg+'\u00B0'); }
      if(sA){ amp=parseFloat(sA.value); _set('actTrigAmpV', amp.toFixed(2)); }
      if(sB){ freq=parseFloat(sB.value); _set('actTrigFreqV', freq.toFixed(1)); }
      if(cCos) showCos=!!cCos.checked;
      redrawAll();
    }
    if(s) s.addEventListener('input',upd);
    if(sA) sA.addEventListener('input',upd);
    if(sB) sB.addEventListener('input',upd);
    if(cCos) cCos.addEventListener('change',upd);
    if(makeDraggable&&s){
      makeDraggable(canvas,function(px){
        var pl=canvas._csLastPlot; if(!pl) return;
        var wx=pl.v.xmin+((px-pl.pad.l)/Math.max(1,pl.w-pl.pad.l-pl.pad.r))*(pl.v.xmax-pl.v.xmin);
        var d=Math.max(0,Math.min(360,Math.round(wx/5)*5));
        s.value=String(d); upd();
      });
    }
  })();

  /* ===================== ACT · 20-20-20 PACING EXPLORER (act-about) ===================== */
  (function(){
    var canvas=document.getElementById('actAboutCanvas'); if(!canvas) return;
    var q=30, sq=document.getElementById('actAboutQ');
    var view={xmin:0,xmax:60,ymin:0,ymax:65};
    var dataBtn=document.getElementById('actAboutDataBtn'), dataPanel=document.getElementById('actAboutDataPanel'),
        dataDesc=document.getElementById('actAboutDataDesc'), dataRows=document.getElementById('actAboutDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function cumMin(x){
      if(x<=20) return 0.75*x;
      if(x<=40) return 15 + 1.0*(x-20);
      return 35 + 1.25*(x-40);
    }
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:14,t:12,b:22}); P.clear(); P.grid();
      P.curve(function(x){return x;}, AXIS, 1.8);
      P.curve(cumMin, INDIGO, 2.6);
      var t=cumMin(q);
      P.vline(q, AMBER2, [4,4]); P.dot(q, t, AMBER2, 5.5);
      var tier = q<=20 ? 'Tier 1 (Easy · 45s/Q)' : (q<=40 ? 'Tier 2 (Medium · 60s/Q)' : 'Tier 3 (Hard · 75s/Q)');
      _set('actAboutTier', tier);
      _set('actAboutTime', t.toFixed(1)+' min elapsed');
      _set('actAboutRem', (60-t).toFixed(1)+' min left');
      if(dataDesc) dataDesc.textContent='20-20-20 ACT pacing target at Q'+q+': '+t.toFixed(1)+' min elapsed, '+(60-t).toFixed(1)+' min remaining ('+tier+').';
      if(dataRows) renderDataRows(dataRows,[['Q'+q,tier],[t.toFixed(1)+' min',(60-t).toFixed(1)+' min']]);
    }
    register(canvas,draw);
    if(sq) sq.addEventListener('input',function(){ q=parseFloat(sq.value); _set('actAboutQV','Q'+q); redrawAll(); });
  })();

  /* ===================== ACT · SUCCESSIVE PERCENT & RATIO EXPLORER (act-numbers) ===================== */
  (function(){
    var canvas=document.getElementById('actNumbersCanvas'); if(!canvas) return;
    var p1=20, p2=-20, s1=document.getElementById('actNumP1'), s2=document.getElementById('actNumP2');
    var view={xmin:0,xmax:3,ymin:0,ymax:160};
    var dataBtn=document.getElementById('actNumDataBtn'), dataPanel=document.getElementById('actNumDataPanel'),
        dataDesc=document.getElementById('actNumDataDesc'), dataRows=document.getElementById('actNumDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:14,t:12,b:22}); P.clear(); P.grid();
      var v0=100, v1=100*(1+p1/100), v2=v1*(1+p2/100);
      P.segment(0.5,0,0.5,v0,INDIGO,18);
      P.segment(1.5,0,1.5,v1,INDIGO2,18);
      P.segment(2.5,0,2.5,v2,AMBER2,18);
      P.label(0.5,v0+6,'Start: 100',INK,'center');
      P.label(1.5,v1+6,'Step 1: '+v1.toFixed(1),INDIGO2,'center');
      P.label(2.5,v2+6,'Final: '+v2.toFixed(1),AMBER2,'center');
      var net=((v2-100)).toFixed(1);
      _set('actNumStep1', v1.toFixed(1));
      _set('actNumFinal', v2.toFixed(1));
      _set('actNumNet', (net>=0?'+':'')+net+'%');
      if(dataDesc) dataDesc.textContent='Successive multipliers: 100 × '+(1+p1/100).toFixed(2)+' × '+(1+p2/100).toFixed(2)+' = '+v2.toFixed(1)+' (net '+(net>=0?'+':'')+net+'%).';
      if(dataRows) renderDataRows(dataRows,[['Start','100.0'],['After Step 1',v1.toFixed(1)],['Final Value',v2.toFixed(1)],['Net Change',(net>=0?'+':'')+net+'%']]);
    }
    function upd(){ p1=parseFloat(s1.value); p2=parseFloat(s2.value); _set('actNumP1V',(p1>=0?'+':'')+p1+'%'); _set('actNumP2V',(p2>=0?'+':'')+p2+'%'); redrawAll(); }
    register(canvas,draw);
    if(s1) s1.addEventListener('input',upd);
    if(s2) s2.addEventListener('input',upd);
  })();

  /* ===================== ACT · LINEAR-QUADRATIC SYSTEM EXPLORER (act-algebra) ===================== */
  (function(){
    var canvas=document.getElementById('actAlgCanvas'); if(!canvas) return;
    var m=1, c=2, sm=document.getElementById('actAlgM'), sc=document.getElementById('actAlgC');
    var view={xmin:-5,xmax:5,ymin:-5,ymax:7,square:true,step:1};
    var dataBtn=document.getElementById('actAlgDataBtn'), dataPanel=document.getElementById('actAlgDataPanel'),
        dataDesc=document.getElementById('actAlgDataDesc'), dataRows=document.getElementById('actAlgDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:26,r:12,t:12,b:20}); P.clear(); P.grid();
      P.curve(function(x){return x*x-3;}, INDIGO, 2.5);
      P.curve(function(x){return m*x+c;}, AMBER2, 2.2);
      // x^2 - m*x - (3+c) = 0 -> disc = m^2 + 4(3+c)
      var disc = m*m + 4*(3+c);
      var count = disc>1e-6 ? 2 : (Math.abs(disc)<=1e-6 ? 1 : 0);
      if(disc>=0){
        var r1=(m-Math.sqrt(Math.max(0,disc)))/2, r2=(m+Math.sqrt(Math.max(0,disc)))/2;
        P.dot(r1,m*r1+c,AMBER2,5);
        if(count===2) P.dot(r2,m*r2+c,AMBER2,5);
      }
      _set('actAlgDisc', disc.toFixed(1));
      _set('actAlgSolCount', count+' real intersection'+(count===1?'':'s'));
      if(dataDesc) dataDesc.textContent='System y = x² − 3 and y = '+m+'x + '+c+': discriminant Δ = '+disc.toFixed(1)+' ('+count+' real solutions).';
      if(dataRows) renderDataRows(dataRows,[['Slope m',fmt(m,1)],['Intercept c',fmt(c,1)],['Discriminant Δ',disc.toFixed(1)],['Real Intersections',String(count)]]);
    }
    function upd(){ m=parseFloat(sm.value); c=parseFloat(sc.value); _set('actAlgMV',m); _set('actAlgCV',c); redrawAll(); }
    register(canvas,draw);
    if(sm) sm.addEventListener('input',upd);
    if(sc) sc.addEventListener('input',upd);
  })();

  /* ===================== ACT · CIRCLE SECTOR & CHORD EXPLORER + 3D SOLID (act-planegeo) ===================== */
  (function(){
    var canvas=document.getElementById('actGeoCanvas'); if(!canvas) return;
    var r=4, deg=90, h=5, sr=document.getElementById('actGeoR'), sd=document.getElementById('actGeoDeg'), sh=document.getElementById('actGeoH');
    var view={xmin:-6,xmax:6,ymin:-6,ymax:6,square:true,step:1};
    var dataBtn=document.getElementById('actGeoDataBtn'), dataPanel=document.getElementById('actGeoDataPanel'),
        dataDesc=document.getElementById('actGeoDataDesc'), dataRows=document.getElementById('actGeoDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:26,r:12,t:12,b:20}); P.clear(); P.grid();
      var rad=deg*Math.PI/180;
      P.parametric(function(t){return r*Math.cos(t);}, function(t){return r*Math.sin(t);}, 0, 2*Math.PI, INDIGO, 2.2);
      P.segment(0,0,r,0,AMBER2,2.2);
      P.segment(0,0,r*Math.cos(rad),r*Math.sin(rad),AMBER2,2.2);
      P.segment(r,0,r*Math.cos(rad),r*Math.sin(rad),TEAL,2.2);
      P.dot(0,0,INK,4); P.dot(r,0,AMBER2,4.5); P.dot(r*Math.cos(rad),r*Math.sin(rad),AMBER2,4.5);
      var arc=(deg/360)*2*Math.PI*r;
      var area=(deg/360)*Math.PI*r*r;
      var chord=2*r*Math.sin(rad/2);
      var vCyl=Math.PI*r*r*h, vCone=vCyl/3;
      _set('actGeoArc', arc.toFixed(2));
      _set('actGeoArea', area.toFixed(2));
      _set('actGeoChord', chord.toFixed(2)+' | V: '+vCyl.toFixed(0)+'/'+vCone.toFixed(0));
      if(dataDesc) dataDesc.textContent='Circle sector r = '+r+', θ = '+deg+'°, h = '+h+': arc = '+arc.toFixed(2)+', area = '+area.toFixed(2)+', chord = '+chord.toFixed(2)+'.';
      if(dataRows) renderDataRows(dataRows,[['Arc Length',arc.toFixed(2)],['Sector Area',area.toFixed(2)],['Chord Length',chord.toFixed(2)],['Cylinder / Cone Vol',vCyl.toFixed(1)+' / '+vCone.toFixed(1)]]);
    }
    function upd(){
      if(sr){ r=parseFloat(sr.value); _set('actGeoRV',r); }
      if(sd){ deg=parseFloat(sd.value); _set('actGeoDegV',deg+'°'); }
      if(sh){ h=parseFloat(sh.value); _set('actGeoHV',h); }
      redrawAll();
    }
    register(canvas,draw);
    if(sr) sr.addEventListener('input',upd);
    if(sd) sd.addEventListener('input',upd);
    if(sh) sh.addEventListener('input',upd);
  })();

  /* 3D Prism & Pyramid Volume Scaling Explorer for act-planegeo */
  (function(){
    var btn=document.getElementById('actGeo3dBtn'); if(!btn) return;
    var wrap=document.getElementById('actGeo3dWrap');
    var hint=document.getElementById('actGeo3dHint');
    var sR=document.getElementById('actGeoR'), sH=document.getElementById('actGeoH');
    var built=false, H=null, cylMesh, coneMesh, wireCone;
    function build(mods){
      var T=mods.THREE, COLOR=window.ClipSAT3D.COLOR;
      H=window.ClipSAT3D.setup(wrap, mods, {az:0.8, el:0.45, dist:11, target:new T.Vector3(0,2,0),
        axisSegs:[[[-5,0,0],[5,0,0]],[[0,0,0],[0,6,0]],[[0,0,-5],[0,0,5]]]});
      var cylGeo=new T.CylinderGeometry(1,1,1,36,1,true);
      var cylMat=new T.MeshLambertMaterial({color:COLOR.INDIGO, transparent:true, opacity:0.28, side:T.DoubleSide});
      cylMesh=new T.Mesh(cylGeo,cylMat);
      H.scene.add(cylMesh);
      var coneGeo=new T.ConeGeometry(1,1,36);
      var coneMat=new T.MeshLambertMaterial({color:COLOR.AMBER, transparent:true, opacity:0.65, side:T.DoubleSide});
      coneMesh=new T.Mesh(coneGeo,coneMat);
      H.scene.add(coneMesh);
      wireCone=new T.Mesh(coneGeo, new T.MeshBasicMaterial({color:COLOR.INK, wireframe:true, transparent:true, opacity:0.22}));
      H.scene.add(wireCone);
      update();
      H.render();
    }
    function update(){
      if(!H) return;
      var r=sR?parseFloat(sR.value):4, h=sH?parseFloat(sH.value):5;
      cylMesh.scale.set(r,h,r); cylMesh.position.set(0,h/2,0);
      coneMesh.scale.set(r,h,r); coneMesh.position.set(0,h/2,0);
      wireCone.scale.set(r,h,r); wireCone.position.set(0,h/2,0);
      H.render();
    }
    btn.addEventListener('click',function(){
      if(!wrap.hidden){
        wrap.hidden=true; if(hint) hint.hidden=true;
        btn.setAttribute('aria-expanded','false');
        btn.textContent='🧊 View Cylinder & Cone in 3D';
        return;
      }
      wrap.hidden=false; if(hint) hint.hidden=false;
      btn.setAttribute('aria-expanded','true');
      if(built){ update(); return; }
      built=true; btn.disabled=true; btn.textContent='Loading 3D…';
      window.ClipSAT3D.load().then(function(mods){
        btn.disabled=false; btn.textContent='🧊 Hide 3D Solid View';
        build(mods);
      });
    });
    if(sR) sR.addEventListener('input',update);
    if(sH) sH.addEventListener('input',update);
  })();

  /* ===================== ACT · OUTLIER & MEAN VS MEDIAN EXPLORER (act-stats) ===================== */
  (function(){
    var canvas=document.getElementById('actStatsCanvas'); if(!canvas) return;
    var out=18, shift=0, showIqr=true;
    var so=document.getElementById('actStatsOut'), ss=document.getElementById('actStatsShift'), ci=document.getElementById('actStatsIqr');
    var view={xmin:0,xmax:8,ymin:0,ymax:36};
    var dataBtn=document.getElementById('actStatsDataBtn'), dataPanel=document.getElementById('actStatsDataPanel'),
        dataDesc=document.getElementById('actStatsDataDesc'), dataRows=document.getElementById('actStatsDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:32,r:14,t:12,b:22}); P.clear(); P.grid();
      var base=[8, 10, 12, 12, 14, 16].map(function(v){return v+shift;});
      var vals=base.concat([out]).sort(function(a,b){return a-b;});
      var q1=vals[1], med=vals[3], q3=vals[5];
      if(showIqr){
        ctx.save(); ctx.fillStyle='rgba(14,159,143,0.12)';
        ctx.fillRect(P.pad.l, P.Y(q3), w-P.pad.l-P.pad.r, P.Y(q1)-P.Y(q3));
        ctx.restore();
      }
      var sum=0;
      for(var i=0;i<vals.length;i++){
        sum+=vals[i];
        var isOut=(vals[i]===out && (i===vals.lastIndexOf(out)));
        P.segment(i+1, 0, i+1, vals[i], isOut?AMBER2:INDIGO, 14);
      }
      var mean=sum/vals.length;
      P.hline(mean, AMBER2, [4,4]);
      P.hline(med, TEAL, [2,2]);
      P.label(0.4, mean+1.2, 'Mean '+mean.toFixed(1), AMBER2, 'left');
      P.label(7.6, med-1.2, 'Med '+med.toFixed(1), TEAL, 'right');
      _set('actStatsMean', mean.toFixed(2));
      _set('actStatsMed', med.toFixed(1));
      _set('actStatsRange', (vals[6]-vals[0]).toFixed(0));
      if(dataDesc) dataDesc.textContent='7-value dataset (shift Δ = '+shift+', outlier x₇ = '+out+'): Mean = '+mean.toFixed(2)+', Median = '+med.toFixed(1)+', IQR = '+(q3-q1)+', Range = '+(vals[6]-vals[0]).toFixed(0)+'.';
      if(dataRows) renderDataRows(dataRows,[['Mean',mean.toFixed(2)],['Median',med.toFixed(1)],['IQR (Q3−Q1)',String(q3-q1)],['Range',(vals[6]-vals[0]).toFixed(0)]]);
    }
    register(canvas,draw);
    function upd(){
      if(so){ out=parseFloat(so.value); _set('actStatsOutV', out); }
      if(ss){ shift=parseFloat(ss.value); _set('actStatsShiftV', shift); }
      if(ci) showIqr=!!ci.checked;
      redrawAll();
    }
    if(so) so.addEventListener('input',upd);
    if(ss) ss.addEventListener('input',upd);
    if(ci) ci.addEventListener('change',upd);
    if(makeDraggable&&so){
      makeDraggable(canvas,function(_, py){
        var pl=canvas._csLastPlot; if(!pl) return;
        var wy=pl.v.ymin+((pl.h-pl.pad.b-py)/Math.max(1,pl.h-pl.pad.t-pl.pad.b))*(pl.v.ymax-pl.v.ymin);
        so.value=String(Math.max(8,Math.min(34,Math.round(wy))));
        upd();
      });
    }
  })();

  /* ===================== ACT · COMPLEX PLANE & ROTATION EXPLORER (act-advanced) ===================== */
  (function(){
    var canvas=document.getElementById('actAdvCanvas'); if(!canvas) return;
    var a=3, b=2, sa=document.getElementById('actAdvA'), sb=document.getElementById('actAdvB');
    var view={xmin:-6,xmax:6,ymin:-6,ymax:6,square:true,step:1};
    var dataBtn=document.getElementById('actAdvDataBtn'), dataPanel=document.getElementById('actAdvDataPanel'),
        dataDesc=document.getElementById('actAdvDataDesc'), dataRows=document.getElementById('actAdvDataRows');
    wireDataToggle(dataBtn,dataPanel);
    function draw(ctx,w,ht){
      var P=new Plot(ctx,w,ht,view,{l:26,r:12,t:12,b:20}); P.clear(); P.grid();
      // z = a + bi and i*z = -b + ai
      P.segment(0,0,a,b,INDIGO,2.6);
      P.dot(a,b,INDIGO,5.5);
      P.label(a+0.25,b+0.25,'z = '+a+(b>=0?'+'+b:b)+'i',INDIGO,'left');
      P.segment(0,0,-b,a,AMBER2,2.4);
      P.dot(-b,a,AMBER2,5.5);
      P.label(-b-0.25,a+0.25,'i·z = '+(-b)+(a>=0?'+'+a:a)+'i',AMBER2,'right');
      var mod=Math.sqrt(a*a+b*b);
      _set('actAdvMod', mod.toFixed(2));
      _set('actAdvConj', a+(b>=0?' − '+b:' + '+(-b))+'i');
      _set('actAdvRot', (-b)+(a>=0?' + '+a:' − '+(-a))+'i');
      if(dataDesc) dataDesc.textContent='Complex vector z = '+a+' + '+b+'i: |z| = '+mod.toFixed(2)+', i·z = '+(-b)+' + '+a+'i.';
      if(dataRows) renderDataRows(dataRows,[['z = a + bi',a+' + '+b+'i'],['Modulus |z|',mod.toFixed(2)],['90° Rotated i·z',(-b)+' + '+a+'i']]);
    }
    function upd(){ a=parseFloat(sa.value); b=parseFloat(sb.value); _set('actAdvAV',a); _set('actAdvBV',b); redrawAll(); }
    register(canvas,draw);
    if(sa) sa.addEventListener('input',upd);
    if(sb) sb.addEventListener('input',upd);
  })();

  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-START === */
  window.CSMountSixTrigExplorer && window.CSMountSixTrigExplorer({ canvasId: 'uge_acttrig_trig6Canvas', dataBtnId: 'uge_acttrig_trig6DataBtn', prefix: 'uge_acttrig_trig6' });
  window.CSMountSixInvTrigExplorer && window.CSMountSixInvTrigExplorer({ canvasId: 'uge_acttrig_invtrig6Canvas', dataBtnId: 'uge_acttrig_invtrig6DataBtn', prefix: 'uge_acttrig_invtrig6' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_actalgebra_mainfnCanvas', dataBtnId: 'uge_actalgebra_mainfnDataBtn', prefix: 'uge_actalgebra_mainfn', defaultFn: 'cubic' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_actfunctions_mainfnCanvas', dataBtnId: 'uge_actfunctions_mainfnDataBtn', prefix: 'uge_actfunctions_mainfn', defaultFn: 'quadratic' });
  window.CSMountMainFunctionsExplorer && window.CSMountMainFunctionsExplorer({ canvasId: 'uge_actcoordgeo_mainfnCanvas', dataBtnId: 'uge_actcoordgeo_mainfnDataBtn', prefix: 'uge_actcoordgeo_mainfn', defaultFn: 'linear' });
  /* === AUTO-UNIVERSAL-GRAPH-EXPLORERS-END === */
})(window.CSExplorerKit);
