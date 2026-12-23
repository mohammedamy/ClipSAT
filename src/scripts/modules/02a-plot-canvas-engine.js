/* ═══════════════════════════════════════════════════════════════════════════
   02a-plot-canvas-engine.js — Core 2D Plot & 3D WebGL Canvas Engine
   Extracted from 02-core-app.js (Pillar 5 Modularization).
   Provides theme-aware Plot(), lazy IntersectionObserver widget registry,
   pointer direct-drag (makeDraggable), Discovery Challenges (attachChallenge),
   ClipSAT3D (Three.js + OrbitControls lazy loader), and window.CSExplorerKit.
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  "use strict";
  var INK='#0E1726', INDIGO='#1E3A6E', INDIGO2='#2B5BA8', AMBER='#B8801F', AMBER2='#C8902A',
      LINE='#D6DCE6', GRID='#E9EDF3', MUTED='#566173', PAPER='#FFFFFF', WHITE='#FFFFFF', AXIS='#AEB8C7',
      TEAL='#0D9488', ROSE='#E11D48', GREEN='#059669', RED='#DC2626', PURPLE='#7C3AED', SLATE='#64748B';
  var FONT='13px ui-sans-serif, system-ui, -apple-system, sans-serif';

  function refreshPlotColors(){
    var cs = getComputedStyle(document.body);
    var dark = document.body && document.body.classList && document.body.classList.contains('dark');
    function v(name, fallback){ var x = cs.getPropertyValue(name); return x && x.trim() ? x.trim() : fallback; }
    INK    = v('--ink', v('--fig-ink', dark ? '#F1F5F9' : '#0F172A'));
    INDIGO = v('--indigo', v('--fig-indigo', dark ? '#60A5FA' : '#1D4ED8'));
    INDIGO2= v('--indigo-2', v('--fig-indigo-2', dark ? '#38BDF8' : '#2563EB'));
    AMBER  = v('--amber-text', v('--fig-amber-text', dark ? '#FCD34D' : '#B45309'));
    AMBER2 = v('--amber-2', v('--fig-amber', dark ? '#FBBF24' : '#F59E0B'));
    LINE   = v('--line', v('--fig-border', dark ? '#334155' : '#CBD5E1'));
    GRID   = v('--grid', v('--fig-grid', dark ? '#1E293B' : '#E2E8F0'));
    MUTED  = v('--muted', v('--fig-muted', dark ? '#94A3B8' : '#475569'));
    PAPER  = v('--paper', v('--fig-bg', dark ? '#0F172A' : '#FFFFFF'));
    WHITE  = PAPER;
    AXIS   = v('--faint', dark ? '#64748B' : '#94A3B8');
    TEAL   = v('--fig-teal', dark ? '#2DD4BF' : '#0D9488');
    ROSE   = v('--fig-rose', dark ? '#FB7185' : '#E11D48');
    GREEN  = v('--fig-green', dark ? '#34D399' : '#059669');
    RED    = v('--fig-red', dark ? '#F87171' : '#DC2626');
    PURPLE = v('--fig-purple', dark ? '#C084FC' : '#7C3AED');
    SLATE  = v('--fig-muted', v('--muted', dark ? '#94A3B8' : '#64748B'));
  }
  function isArLocale(){
    return (window.i18n && typeof window.i18n.getLocale === 'function' && window.i18n.getLocale() === 'ar') ||
           (document.documentElement && (document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl')) ||
           (document.body && document.body.classList && document.body.classList.contains('rtl'));
  }
  function tr(en, ar){ return (isArLocale() && ar) ? ar : en; }
  refreshPlotColors();
  function _mkBtn(cls){ var b = document.createElement('button'); b.type = 'button'; b.className = cls + ' no-print'; return b; }
  function _setLbl(b, lbl){ b.setAttribute('aria-label', lbl); b.title = lbl; }
  function _renderSafeMath(s){
    return window.CSRenderMathString(String(s).split(/(\\\([\s\S]*?\\\))/g).map(function(p, i){
      return i % 2 ? p : window.esc(p);
    }).join(''));
  }
  function _unparen(t){ return t.charAt(0) === '(' && t.slice(-1) === ')' ? t.slice(1, -1) : t; }
  function _fireIC(el){ try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch(_){} }
  function _schedRedraw(){ if(typeof requestAnimationFrame === 'function') requestAnimationFrame(redrawAll); setTimeout(redrawAll, 60); }
  function _getExTitle(ex, fb){
    var et = ex.querySelector('.ex-top .et');
    var tn = et && (isArLocale() ? et.querySelector('.i18n-ar:not([hidden])') : et.querySelector('.i18n-en:not([hidden])')) || et;
    return tn ? tn.textContent.replace(/\s+/g, ' ').trim() : fb;
  }
  window.CSPlotRefresh = function(){ refreshPlotColors(); if(typeof redrawAll==='function') redrawAll(); };
  window.esc = function(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- numeric & geometry helpers ---------- */
  function dfdx(f,x){ var h=1e-4; return (f(x+h)-f(x-h))/(2*h); }
  function integrate(f,a,b,N){ N=N||2000; var dx=(b-a)/N, s=0; for(var i=0;i<N;i++){ s+=f(a+(i+0.5)*dx); } return s*dx; }
  function fmt(v,d){ d=(d==null)?2:d; if(!isFinite(v)) return '—'; return v.toFixed(d); }
  function niceStep(range,target){
    var r = Math.abs(range);
    if(!isFinite(r) || r <= 0) return 1;
    var raw=r/Math.max(1, target||6), mag=Math.pow(10,Math.floor(Math.log10(raw))), n=raw/mag;
    var s = n<1.35?1 : n<2.25?2 : n<3.6?2.5 : n<7.2?5 : 10;
    return Math.round(s*mag*1e9)/1e9;
  }

  function arrow(ctx,x1,y1,x2,y2,color,lw){
    if(typeof color==='number' && typeof lw==='string'){ color=lw; lw=2.2; }
    ctx.save(); ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=lw||2;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    var ang=Math.atan2(y2-y1,x2-x1), s=Math.max(5,(lw||2)*2.6);
    ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-s*Math.cos(ang-0.42), y2-s*Math.sin(ang-0.42));
    ctx.lineTo(x2-s*Math.cos(ang+0.42), y2-s*Math.sin(ang+0.42));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  /* expand a view so one x-unit and one y-unit cover the same pixels */
  function _fitView(xmin,xmax,ymin,ymax,w,h,pad){
    pad=pad||{l:38,r:14,t:14,b:30};
    var pw=w-pad.l-pad.r, ph=h-pad.t-pad.b;
    if(pw<=0||ph<=0) return {xmin:xmin,xmax:xmax,ymin:ymin,ymax:ymax,square:true};
    var sx=(xmax-xmin)/pw, sy=(ymax-ymin)/ph, s=Math.max(sx,sy);
    var cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
    return {xmin:cx-s*pw/2, xmax:cx+s*pw/2, ymin:cy-s*ph/2, ymax:cy+s*ph/2, square:true};
  }

  var SQUARE_CANVAS_IDS = {
    'geoParCanvas': true, 'geoTriCanvas': true, 'geoPythCanvas': true, 'geoSectorCanvas': true,
    'geoDistCanvas': true, 'geoDilateCanvas': true, 'estPythCanvas': true, 'estTrigCanvas': true,
    'est2UcCanvas': true, 'est2CircCanvas': true, 'est2l2TransCanvas': true, 'est2l2VecAngCanvas': true,
    'ucCanvas': true, 'pcConicCanvas': true, 'pcSsaCanvas': true, 'pcLimaconCanvas': true,
    'pcProjCanvas': true, 'circleCanvas': true, 'trigCanvas': true, 'igTransCanvas': true,
    'a2TrigCanvas': true, 'conicCanvas': true, 'laVecCanvas': true, 'laMatCanvas': true,
    'laDetCanvas': true, 'laSpanCanvas': true, 'laEigCanvas': true, 'ibslTriCanvas': true,
    'ibslVecAngCanvas': true, 'ibslVorCanvas': true, 'ibhlArgandCanvas': true, 'ibhlDeMoivreCanvas': true,
    'ibhlPhaseCanvas': true, 'act2LawCanvas': true, 'act2IncCanvas': true, 'act2l2DetCanvas': true,
    'act2l2TrigCanvas': true, 'act2l2ComplexCanvas': true, 'a2VecCanvas': true, 'amCircularCanvas': true,
    'aiCosineCanvas': true, 'mvcVFCanvas': true, 'mvcGradCanvas': true, 'mvcCritCanvas': true,
    'odeSysCanvas': true, 'vecCanvas': true, 'fieldCanvas': true, 'bcPolarCanvas': true,
    'lineCanvas': true, 'sysCanvas': true, 'satLineCanvas': true, 'actLineCanvas': true,
    'asLineCanvas': true, 'tahTransCanvas': true, 'qudShadedCanvas': true, 'qudClockCanvas': true,
    'qudIdentitiesCanvas': true, 'tahConicCanvas': true, 'tahMatDetCanvas': true, 'tahExpLogCanvas': true,
    'pgatAlgCanvas': true, 'pgatQcCanvas': true, 'pgatSpatialCanvas': true, 'pgatLogicCanvas': true,
    'uge_pgatalg_mainfnCanvas': true,
    'qudvAboutCanvas': true, 'qudvAnalogyCanvas': true, 'qudvCompCanvas': true, 'qudvCtxCanvas': true,
    'qudvOddCanvas': true, 'qudvReadCanvas': true, 'qudvCentCanvas': true, 'qudvRevCanvas': true,
    'pgatvAboutCanvas': true, 'pgatvAnalogyCanvas': true, 'pgatvCompCanvas': true, 'pgatvCtxCanvas': true,
    'pgatvOddCanvas': true, 'pgatvReadCanvas': true, 'pgatvCritCanvas': true, 'pgatvDedCanvas': true,
    'tphyKinCanvas': true, 'tphyForCanvas': true, 'tphyEngCanvas': true, 'tphyThmCanvas': true,
    'tphyWavCanvas': true, 'tphyEleCanvas': true, 'tphyCirCanvas': true, 'tphyModCanvas': true,
    'tcheAtomCanvas': true, 'tcheBondCanvas': true, 'tcheStoiCanvas': true, 'tcheGasCanvas': true,
    'tcheThmCanvas': true, 'tcheAcidCanvas': true, 'tcheRedxCanvas': true, 'tcheOrgCanvas': true,
    'tbioCellCanvas': true, 'tbioEngCanvas': true, 'tbioGenCanvas': true, 'tbioMicCanvas': true,
    'tbioPltCanvas': true, 'tbioAniCanvas': true, 'tbioHumCanvas': true, 'tbioEcoCanvas': true
  };

  function _fitAxisSpan(lo, hi, targetSpan, forceCenter){
    if(!forceCenter && Math.abs(lo) < 1e-9 && hi > 0){
      return [0, targetSpan];
    }
    var mid = (lo + hi) / 2;
    return [mid - targetSpan / 2, mid + targetSpan / 2];
  }

  /* ---------- Plot helper (works in CSS pixels) ---------- */
  function _placeCanvasLabel(plot, str, px, py, fs, align, baseline){
    var c=plot.ctx, s=String(str), obs=plot._obs||(plot._obs=[]);
    var p=plot.pad||{l:24,r:14,t:12,b:22};
    var minX=p.l+4, maxX=plot.w-p.r-4, minY=p.t+4, maxY=plot.h-p.b-4;
    var tw=(c.measureText&&c.measureText(s).width)||(s.length*fs*0.56);
    var w=Math.max(fs*0.7, tw)+6, h=fs*1.22+4;
    function mkB(x,y){
      var x0=align==='center'?x-w/2:(align==='right'||align==='end'?x-w:x);
      var y0=baseline==='top'?y:(baseline==='bottom'?y-h:y-h/2);
      return {x0:x0,y0:y0,x1:x0+w,y1:y0+h};
    }
    function cl(x,y){
      var b=mkB(x,y), nx=x, ny=y;
      if(w<maxX-minX){
        if(b.x0<minX) nx+=minX-b.x0;
        else if(b.x1>maxX) nx-=b.x1-maxX;
      }
      if(b.y0<minY) ny+=minY-b.y0;
      else if(b.y1>maxY) ny-=b.y1-maxY;
      return [nx,ny];
    }
    var nearTop = py < minY + 28;
    var offs = nearTop
      ? [[0,18],[0,28],[0,0],[0,-14],[22,16],[-22,16],[34,12],[-34,12],[0,38]]
      : [[0,0],[0,-15],[0,17],[0,-25],[0,27],[18,-15],[-18,-15],[18,17],[-18,17],[30,0],[-30,0],[0,-36],[0,36],[38,-16],[-38,-16]];
    var bx=px, by=py, bestS=1e9, bestB=null;
    for(var i=0;i<offs.length;i++){
      var pt=cl(px+offs[i][0], py+offs[i][1]), b=mkB(pt[0],pt[1]), sc=0;
      for(var j=0;j<obs.length;j++){
        var o=obs[j], ox=Math.min(b.x1+6,o.x1)-Math.max(b.x0-6,o.x0);
        if(ox>0){ var oy=Math.min(b.y1+4,o.y1)-Math.max(b.y0-4,o.y0); if(oy>0) sc+=ox*oy; }
      }
      if(sc<bestS){ bestS=sc; bx=pt[0]; by=pt[1]; bestB=b; if(sc===0) break; }
    }
    if(bestB) obs.push({x0:bestB.x0-4,y0:bestB.y0-3,x1:bestB.x1+4,y1:bestB.y1+3});
    return [bx,by];
  }
  function Plot(ctx,w,h,view,pad){
    this.ctx=ctx; this.w=w; this.h=h; this._obs=[];
    this.pad=pad||{l:38,r:14,t:14,b:30};
    var z=(ctx&&ctx.canvas&&ctx.canvas._csZoom)||1;
    if(view && z!==1 && isFinite(z) && z>0 && view.xmin!=null && view.xmax!=null && view.ymin!=null && view.ymax!=null){
      var zx0=view.baseXmin!=null?view.baseXmin:view.xmin, zx1=view.baseXmax!=null?view.baseXmax:view.xmax;
      var zy0=view.baseYmin!=null?view.baseYmin:view.ymin, zy1=view.baseYmax!=null?view.baseYmax:view.ymax;
      var zcx=(zx0+zx1)/2, zcy=(zy0+zy1)/2, zhx=(zx1-zx0)/(2*z), zhy=(zy1-zy0)/(2*z);
      view=Object.assign({},view,{xmin:zcx-zhx,xmax:zcx+zhx,ymin:zcy-zhy,ymax:zcy+zhy,baseXmin:zcx-zhx,baseXmax:zcx+zhx,baseYmin:zcy-zhy,baseYmax:zcy+zhy});
    }
    this.origView=view;
    var canvasId = (ctx && ctx.canvas && ctx.canvas.id) || '';
    var pw = this.w - this.pad.l - this.pad.r;
    var ph = this.h - this.pad.t - this.pad.b;
    if(view && view.square !== false && pw > 0 && ph > 0){
      var xmin = (view.baseXmin != null) ? view.baseXmin : view.xmin;
      var xmax = (view.baseXmax != null) ? view.baseXmax : view.xmax;
      var ymin = (view.baseYmin != null) ? view.baseYmin : view.ymin;
      var ymax = (view.baseYmax != null) ? view.baseYmax : view.ymax;
      var spanX = xmax - xmin, spanY = ymax - ymin;
      if(spanX > 0 && spanY > 0){
        var forceIso = Boolean((view && (view.square || view.isometric)) ||
                               (this.pad && (this.pad.square || this.pad.isometric)) ||
                               (canvasId && SQUARE_CANVAS_IDS[canvasId]));
        var ratio = spanY / spanX;
        if(forceIso || (ratio >= 0.35 && ratio <= 2.85)){
          this.square = true;
          this.squareLattice = true;
          var s = Math.max(spanX / pw, spanY / ph);
          var xr = _fitAxisSpan(xmin, xmax, s * pw, forceIso);
          var yr = _fitAxisSpan(ymin, ymax, s * ph, forceIso);
          var stepMaj = view.step || niceStep(Math.min(xr[1] - xr[0], yr[1] - yr[0]), this.w < 420 ? 4 : 6);
          this.v = {
            xmin: xr[0], xmax: xr[1], ymin: yr[0], ymax: yr[1],
            square: true, squareLattice: true,
            step: view.step, stepX: stepMaj, stepY: stepMaj,
            baseXmin: xmin, baseXmax: xmax, baseYmin: ymin, baseYmax: ymax,
            hideTickNumbers: Boolean(view.hideTickNumbers || view.schematic),
            showAxes: view.showAxes
          };
        } else {
          this.square = false;
          this.squareLattice = true;
          var tCols = Math.max(4, Math.round(pw / 52));
          var tRows = Math.max(3, Math.round(ph / 52));
          var stX = view.stepX || niceStep(spanX, tCols);
          var stY = view.stepY || niceStep(spanY, tRows);
          var cellPx = Math.min(pw / (spanX / stX), ph / (spanY / stY));
          var effX = (pw / cellPx) * stX, effY = (ph / cellPx) * stY;
          var xr2 = _fitAxisSpan(xmin, xmax, effX, false);
          var yr2 = _fitAxisSpan(ymin, ymax, effY, false);
          this.v = {
            xmin: xr2[0], xmax: xr2[1], ymin: yr2[0], ymax: yr2[1],
            square: false, squareLattice: true,
            stepX: stX, stepY: stY,
            baseXmin: xmin, baseXmax: xmax, baseYmin: ymin, baseYmax: ymax,
            hideTickNumbers: Boolean(view.hideTickNumbers || view.schematic),
            showAxes: view.showAxes
          };
        }
      } else {
        this.v = Object.assign({}, view);
      }
    } else if(view && (view.square || view.isometric || (canvasId && SQUARE_CANVAS_IDS[canvasId]))){
      this.square = true;
      this.squareLattice = true;
      this.v = Object.assign({}, view, {square: true, squareLattice: true});
    } else {
      this.v = view;
    }
    if(ctx && ctx.canvas){
      ctx.canvas._csLastPlot = { v: this.v, pad: this.pad, w: this.w, h: this.h };
    }
  }
  Plot.prototype.X=function(x){ var p=this.pad; return p.l+(x-this.v.xmin)/(this.v.xmax-this.v.xmin)*(this.w-p.l-p.r); };
  Plot.prototype.Y=function(y){ var p=this.pad; return this.h-p.b-(y-this.v.ymin)/(this.v.ymax-this.v.ymin)*(this.h-p.t-p.b); };
  Plot.prototype.invX=function(px){ var p=this.pad, span=this.w-p.l-p.r; return this.v.xmin + ((px - p.l)/span) * (this.v.xmax - this.v.xmin); };
  Plot.prototype.invY=function(py){ var p=this.pad, span=this.h-p.t-p.b; return this.v.ymin + ((this.h - p.b - py)/span) * (this.v.ymax - this.v.ymin); };
  Plot.prototype.x=Plot.prototype.X;
  Plot.prototype.y=Plot.prototype.Y;
  Plot.prototype.arrow=function(x1,y1,x2,y2,color,w){ arrow(this.ctx, this.X(x1), this.Y(y1), this.X(x2), this.Y(y2), color, w); };
  Plot.prototype.text=function(str,x,y,opts){
    opts = opts || {};
    var c = this.ctx, fs = Math.max(12, opts.size || 12); c.save();
    c.font = (opts.bold?'bold ':'') + fs + 'px ui-sans-serif, system-ui, sans-serif';
    c.fillStyle = opts.color || INK;
    c.textAlign = opts.align || 'left';
    c.textBaseline = opts.baseline || 'middle';
    var pos = _placeCanvasLabel(this, str, this.X(x), this.Y(y), fs, c.textAlign, c.textBaseline);
    c.lineJoin='round'; c.lineWidth=4; c.strokeStyle=PAPER||WHITE;
    if(c.strokeText) c.strokeText(String(str), pos[0], pos[1]);
    c.fillText(String(str), pos[0], pos[1]);
    c.restore();
  };
  Plot.prototype.clear=function(){ this._obs=[]; this.ctx.clearRect(0,0,this.w,this.h); };
  Plot.prototype.grid=function(){
    var c=this.ctx,v=this.v,p=this.pad,isCompact=this.w<420;
    var sx, sy;
    if(v && v.stepX && v.stepY){
      sx = v.stepX; sy = v.stepY;
    } else if(this.square || (v && v.square)){
      var spanMin = Math.min(v.xmax - v.xmin, v.ymax - v.ymin);
      var s = (v && v.step) ? v.step : niceStep(spanMin, isCompact ? 4 : 6);
      sx = s; sy = s;
    } else {
      sx = niceStep(v.xmax-v.xmin, isCompact ? 4 : 7);
      sy = niceStep(v.ymax-v.ymin, isCompact ? 3 : 5);
    }
    c.save();
    c.font=isCompact ? FONT.replace('13','12') : FONT; c.fillStyle=MUTED; c.textBaseline='middle';
    var cellPx = Math.abs(this.X(v.xmin + sx) - this.X(v.xmin));
    if(cellPx >= (isCompact ? 54 : 40)){
      var mxStep = sx / 2, myStep = sy / 2;
      c.save();
      c.lineWidth=0.75; c.strokeStyle=GRID; c.globalAlpha=0.45;
      for(var kmx=Math.ceil(v.xmin/mxStep - 1e-9); kmx<=Math.floor(v.xmax/mxStep + 1e-9); kmx++){
        var mpx = this.X(Math.round(kmx*mxStep*1e9)/1e9);
        if(mpx>=p.l-0.5 && mpx<=this.w-p.r+0.5){
          c.beginPath(); c.moveTo(mpx,p.t); c.lineTo(mpx,this.h-p.b); c.stroke();
        }
      }
      for(var kmy=Math.ceil(v.ymin/myStep - 1e-9); kmy<=Math.floor(v.ymax/myStep + 1e-9); kmy++){
        var mpy = this.Y(Math.round(kmy*myStep*1e9)/1e9);
        if(mpy>=p.t-0.5 && mpy<=this.h-p.b+0.5){
          c.beginPath(); c.moveTo(p.l,mpy); c.lineTo(this.w-p.r,mpy); c.stroke();
        }
      }
      c.restore();
    }
    c.lineWidth=1; c.strokeStyle=GRID;
    var hideNums = Boolean(v && (v.hideTickNumbers || v.schematic));
    var mults = [1, 2, 5, 10, 20, 50, 100];
    var unitPxX = Math.abs(this.X(v.xmin + sx) - this.X(v.xmin));
    var minPxX = isCompact ? 42 : (this.w < 380 ? 36 : 28);
    var multX = 1;
    for(var mix=0; mix<mults.length; mix++){ multX=mults[mix]; if(unitPxX*multX >= minPxX) break; }
    var lblStepX = Math.round(sx * multX * 1e9) / 1e9;
    var unitPxY = Math.abs(this.Y(v.ymin + sy) - this.Y(v.ymin));
    var minPyY = isCompact ? 26 : 20, multY = 1;
    for(var miy=0; miy<mults.length; miy++){ multY=mults[miy]; if(unitPxY*multY >= minPyY) break; }
    var lblStepY = Math.round(sy * multY * 1e9) / 1e9;

    for(var kx=Math.ceil(v.xmin/sx - 1e-9); kx<=Math.floor(v.xmax/sx + 1e-9); kx++){
      var x = Math.round(kx*sx*1e9)/1e9, px=this.X(x);
      if(px<p.l-0.5 || px>this.w-p.r+0.5) continue;
      c.beginPath(); c.moveTo(px,p.t); c.lineTo(px,this.h-p.b); c.stroke();
    }
    for(var ky=Math.ceil(v.ymin/sy - 1e-9); ky<=Math.floor(v.ymax/sy + 1e-9); ky++){
      var y = Math.round(ky*sy*1e9)/1e9, py=this.Y(y);
      if(py<p.t-0.5 || py>this.h-p.b+0.5) continue;
      c.beginPath(); c.moveTo(p.l,py); c.lineTo(this.w-p.r,py); c.stroke();
    }
    if(!hideNums){
      var hasOX0 = v.xmin<=1e-9 && v.xmax>=-1e-9, hasOY0 = v.ymin<=1e-9 && v.ymax>=-1e-9;
      c.textAlign='center'; c.textBaseline='top';
      for(var klx=Math.ceil(v.xmin/lblStepX - 1e-9); klx<=Math.floor(v.xmax/lblStepX + 1e-9); klx++){
        var lx = Math.round(klx*lblStepX*1e9)/1e9, lpx=this.X(lx);
        if(Math.abs(lx)<=1e-9 && hasOX0 && hasOY0) continue;
        if(lpx>=p.l+8 && lpx<=this.w-p.r-8){
          c.fillText(this._lbl(lx), lpx, this.h-p.b+5);
        }
      }
      c.textAlign='right'; c.textBaseline='middle';
      for(var kly=Math.ceil(v.ymin/lblStepY - 1e-9); kly<=Math.floor(v.ymax/lblStepY + 1e-9); kly++){
        var ly = Math.round(kly*lblStepY*1e9)/1e9, lpy=this.Y(ly);
        if(Math.abs(ly)<=1e-9 && hasOX0 && hasOY0) continue;
        if(lpy>=p.t+8 && lpy<=this.h-p.b-8){
          c.fillText(this._lbl(ly), p.l-6, lpy);
        }
      }
    }
    if(c.strokeRect){
      c.save(); c.strokeStyle=GRID; c.lineWidth=1;
      c.strokeRect(p.l, p.t, this.w-p.l-p.r, this.h-p.t-p.b);
      c.restore();
    }
    if(!hideNums || (v && v.showAxes)){
      c.strokeStyle=AXIS; c.fillStyle=AXIS; c.lineWidth=1.5;
      var hasOriginX = v.xmin<=1e-9 && v.xmax>=-1e-9, hasOriginY = v.ymin<=1e-9 && v.ymax>=-1e-9;
      var ax = hasOriginX ? this.X(0) : -1, ay = hasOriginY ? this.Y(0) : -1;
      if(hasOriginY && ay>=p.t-1 && ay<=this.h-p.b+1){
        c.beginPath(); c.moveTo(p.l,ay); c.lineTo(this.w-p.r,ay); c.stroke();
        var xTip=this.w-p.r;
        c.beginPath(); c.moveTo(xTip,ay); c.lineTo(xTip-6,ay-3.2); c.lineTo(xTip-6,ay+3.2); c.closePath(); c.fill();
      }
      if(hasOriginX && ax>=p.l-1 && ax<=this.w-p.r+1){
        c.beginPath(); c.moveTo(ax,p.t); c.lineTo(ax,this.h-p.b); c.stroke();
        var yTip=p.t;
        c.beginPath(); c.moveTo(ax,yTip); c.lineTo(ax-3.2,yTip+6); c.lineTo(ax+3.2,yTip+6); c.closePath(); c.fill();
      }
      if(!hideNums && hasOriginX && hasOriginY && ax>p.l+14 && ax<this.w-p.r-10 && ay>p.t+10 && ay<this.h-p.b-14){
        c.fillStyle=MUTED; c.textAlign='right'; c.textBaseline='top';
        c.fillText('0', ax-5, ay+4);
      }
    }
    c.restore();
  };
  Plot.prototype._lbl=function(n){
    var r=Math.round(n*100)/100;
    if(Math.abs(r)<1e-9) return '0';
    if(this.w<420 && Math.abs(r)>=1e4){
      var sgn=r<0?'\u2212':'', ar=Math.abs(r), k=ar>=1e6;
      return sgn+(+((ar/(k?1e6:1e3)).toFixed(1)))+(k?'M':'k');
    }
    return r<0 ? '\u2212'+Math.abs(r) : String(r);
  };
  Plot.prototype.curve=function(f,color,width,dash){
    var c=this.ctx,p=this.pad,ph=this.h-p.t-p.b,pw=this.w-p.l-p.r; c.save(); c.beginPath();
    c.rect(p.l,p.t,pw,ph); c.clip();
    c.beginPath(); var started=false, N=Math.max(320,Math.min(560,Math.round(pw*1.4))), prevPy=NaN, jumpLim=ph*1.15;
    for(var i=0;i<=N;i++){ var x=this.v.xmin+(this.v.xmax-this.v.xmin)*i/N, y=f(x);
      if(!isFinite(y)){ started=false; prevPy=NaN; continue; }
      var px=this.X(x), py=this.Y(y);
      if(started && Math.abs(py-prevPy)>jumpLim){ started=false; prevPy=NaN; continue; }
      if(!started){ c.moveTo(px,py); started=true; } else c.lineTo(px,py);
      prevPy=py;
    }
    c.lineWidth=width||2.4; c.strokeStyle=color; c.lineJoin='round'; c.lineCap='round';
    if(dash) c.setLineDash(dash); c.stroke(); c.restore();
  };
  Plot.prototype.areaUnder=function(f,a,b,fill){
    var c=this.ctx,p=this.pad; c.save();
    c.beginPath(); c.rect(p.l,p.t,this.w-p.l-p.r,this.h-p.t-p.b); c.clip();
    var x0=Math.min(a,b), x1=Math.max(a,b);
    c.beginPath(); var y0=this.Y(0), N=200; c.moveTo(this.X(x0),y0);
    for(var i=0;i<=N;i++){ var x=x0+(x1-x0)*i/N, y=f(x); if(isFinite(y)) c.lineTo(this.X(x),this.Y(y)); }
    c.lineTo(this.X(x1),y0); c.closePath(); c.fillStyle=fill||'rgba(30,58,110,0.16)'; c.fill(); c.restore();
  };
  Plot.prototype.shadedArea=Plot.prototype.areaUnder;
  Plot.prototype.segment=function(x1,y1,x2,y2,color,width,dash){
    var c=this.ctx; c.save(); c.beginPath(); c.moveTo(this.X(x1),this.Y(y1)); c.lineTo(this.X(x2),this.Y(y2));
    c.lineWidth=width||2; c.strokeStyle=color; c.lineCap='round'; if(dash) c.setLineDash(dash); c.stroke(); c.restore();
  };
  Plot.prototype.dot=function(x,y,color,r){
    var c=this.ctx, px=this.X(x), py=this.Y(y), rad=r||5;
    if(this._obs) this._obs.push({x0:px-rad-3,y0:py-rad-3,x1:px+rad+3,y1:py+rad+3});
    c.save(); c.globalAlpha=0.2; c.beginPath(); c.arc(px,py,rad+4,0,2*Math.PI); c.fillStyle=color; c.fill(); c.restore();
    c.beginPath(); c.arc(px,py,rad,0,2*Math.PI);
    c.fillStyle=color; c.fill(); c.lineWidth=2; c.strokeStyle=WHITE; c.stroke();
  };
  Plot.prototype.ring=function(x,y,color,r){
    var c=this.ctx, px=this.X(x), py=this.Y(y), rad=r||5;
    if(this._obs) this._obs.push({x0:px-rad-3,y0:py-rad-3,x1:px+rad+3,y1:py+rad+3});
    c.beginPath(); c.arc(px,py,rad,0,2*Math.PI);
    c.fillStyle=WHITE; c.fill(); c.lineWidth=2; c.strokeStyle=color; c.stroke();
  };
  Plot.prototype.circle=function(cx,cy,r,stroke,width,fill,dash){
    var c=this.ctx,p=this.pad,rx=Math.abs(this.X(cx+r)-this.X(cx)),ry=Math.abs(this.Y(cy+r)-this.Y(cy));
    if(!(rx>0&&ry>0)) return;
    c.save(); c.beginPath(); c.rect(p.l,p.t,this.w-p.l-p.r,this.h-p.t-p.b); c.clip();
    c.beginPath(); c.ellipse(this.X(cx),this.Y(cy),rx,ry,0,0,2*Math.PI);
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke!==null){ c.lineWidth=width||2; c.strokeStyle=stroke||INDIGO; if(dash) c.setLineDash(dash); c.stroke(); }
    c.restore();
  };
  Plot.prototype.vline=function(x,color,dash,width){
    var c=this.ctx,p=this.pad; c.save(); c.beginPath(); c.moveTo(this.X(x),p.t); c.lineTo(this.X(x),this.h-p.b);
    c.lineWidth=width||1.4; c.strokeStyle=color; if(dash) c.setLineDash(dash); c.stroke(); c.restore();
  };
  Plot.prototype.hline=function(y,color,dash,width){
    var c=this.ctx,p=this.pad; c.save(); var py=this.Y(y); c.beginPath(); c.moveTo(p.l,py); c.lineTo(this.w-p.r,py);
    c.lineWidth=width||1.4; c.strokeStyle=color; if(dash) c.setLineDash(dash); c.stroke(); c.restore();
  };
  Plot.prototype.parametric=function(fx,fy,tmin,tmax,color,width,dash){
    var c=this.ctx,p=this.pad,ph=this.h-p.t-p.b,pw=this.w-p.l-p.r; c.save(); c.beginPath();
    c.rect(p.l,p.t,pw,ph); c.clip();
    c.beginPath(); var started=false, N=360, prevPx=NaN, prevPy=NaN, jumpLim=Math.max(pw,ph)*1.15;
    for(var i=0;i<=N;i++){
      var t=tmin+(tmax-tmin)*i/N, x=fx(t), y=fy(t);
      if(!isFinite(x)||!isFinite(y)){ started=false; prevPx=NaN; prevPy=NaN; continue; }
      var px=this.X(x), py=this.Y(y);
      if(started && (Math.abs(px-prevPx)>jumpLim || Math.abs(py-prevPy)>jumpLim)){ started=false; prevPx=NaN; prevPy=NaN; continue; }
      if(!started){ c.moveTo(px,py); started=true; } else c.lineTo(px,py);
      prevPx=px; prevPy=py;
    }
    c.lineWidth=width||2.4; c.strokeStyle=color||INDIGO; c.lineJoin='round'; c.lineCap='round';
    if(dash) c.setLineDash(dash); c.stroke(); c.restore();
  };
  Plot.prototype.label=function(x,y,str,color,align){
    var c=this.ctx, fs=12, s=String(str); c.save();
    c.font='600 '+fs+'px ui-sans-serif, system-ui, sans-serif';
    c.textAlign=align||'left'; c.textBaseline='middle';
    var pos=_placeCanvasLabel(this, s, this.X(x), this.Y(y), fs, c.textAlign, c.textBaseline);
    if(s.trim() && c.roundRect){
      var tw=(c.measureText&&c.measureText(s).width)||(s.length*fs*0.56);
      var bx=c.textAlign==='center'?pos[0]-tw/2:(c.textAlign==='right'||c.textAlign==='end'?pos[0]-tw:pos[0]);
      var by=pos[1]-fs*0.6;
      c.save(); c.globalAlpha=0.88; c.fillStyle=PAPER||WHITE; c.strokeStyle=GRID; c.lineWidth=1;
      c.beginPath(); c.roundRect(bx-5, by-2, tw+10, fs*1.2+4, 5); c.fill(); c.stroke(); c.restore();
    }
    c.lineJoin='round'; c.lineWidth=3.5; c.strokeStyle=PAPER||WHITE;
    if(c.strokeText) c.strokeText(s,pos[0],pos[1]);
    c.fillStyle=color||INK; c.fillText(s,pos[0],pos[1]);
    c.restore();
  };
  Plot.prototype.polygon=function(pts,fill,stroke,width){
    if(!pts||!pts.length) return;
    var c=this.ctx,p=this.pad; c.save();
    c.beginPath(); c.rect(p.l,p.t,this.w-p.l-p.r,this.h-p.t-p.b); c.clip();
    c.beginPath();
    for(var i=0;i<pts.length;i++){
      var px=this.X(pts[i][0]), py=this.Y(pts[i][1]);
      if(i===0) c.moveTo(px,py); else c.lineTo(px,py);
    }
    c.closePath();
    if(fill){ c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width||2; c.lineJoin='round'; c.stroke(); }
    c.restore();
  };

  /* ---------- Explorer Runtime Math Formatter & KaTeX Renderer ---------- */
  var _SUP_MAP = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'-','⁼':'=','⁽':'(','⁾':')','ⁿ':'n','ˣ':'x','ʸ':'y','ᵗ':'t','ʳ':'r','ᵏ':'k','ᵐ':'m','ᵖ':'p','ᵃ':'a','ᵇ':'b','ᶜ':'c','ᵈ':'d'};
  var _SUB_MAP = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'-','₌':'=','₍':'(','₎':')','ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n','ₒ':'o','ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x'};
  var _GREEK_MAP = {
    'α':'\\alpha','β':'\\beta','γ':'\\gamma','δ':'\\delta','ε':'\\varepsilon','ζ':'\\zeta','η':'\\eta','θ':'\\theta','κ':'\\kappa','λ':'\\lambda','μ':'\\mu','ν':'\\nu','ξ':'\\xi','π':'\\pi','ρ':'\\rho','σ':'\\sigma','τ':'\\tau','φ':'\\varphi','χ':'\\chi','ψ':'\\psi','ω':'\\omega',
    'Γ':'\\Gamma','Δ':'\\Delta','Θ':'\\Theta','Λ':'\\Lambda','Π':'\\Pi','Σ':'\\Sigma','Φ':'\\Phi','Ψ':'\\Psi','Ω':'\\Omega'
  };
  var _VULGAR_FRACS = {
    '½':'\\tfrac{1}{2}','⅓':'\\tfrac{1}{3}','⅔':'\\tfrac{2}{3}','¼':'\\tfrac{1}{4}','¾':'\\tfrac{3}{4}',
    '⅕':'\\tfrac{1}{5}','⅖':'\\tfrac{2}{5}','⅗':'\\tfrac{3}{5}','⅘':'\\tfrac{4}{5}','⅙':'\\tfrac{1}{6}',
    '⅚':'\\tfrac{5}{6}','⅛':'\\tfrac{1}{8}','⅜':'\\tfrac{3}{8}','⅝':'\\tfrac{5}{8}','⅞':'\\tfrac{7}{8}'
  };
  var _MATH_FUNCS = {
    'sin':1,'cos':1,'tan':1,'csc':1,'sec':1,'cot':1,
    'arcsin':1,'arccos':1,'arctan':1,'arccsc':1,'arcsec':1,'arccot':1,
    'sinh':1,'cosh':1,'tanh':1,'csch':1,'sech':1,'coth':1,
    'arsinh':1,'arcosh':1,'artanh':1,'ln':1,'log':1,'exp':1,'lim':1,
    'det':1,'gcd':1,'lcm':1,'min':1,'max':1,'arg':1,'Re':1,'Im':1,'mod':1,'nCr':1,'nPr':1
  };
  var _MATH_NOUN_BEFORE_A = /\b(?:coefficient|parameter|constant|base|slope|radius|side|semi-ax[ie]s|bound|point|vertex|angle|vector|matrix|Residue|event|set|line|curve|function|variable|term|factor|root|value|origin)\s*$/i;

  function _stripUnitCoeffs(str){
    var out = String(str || '');
    out = out.replace(/-\s*-\s*(?=1(?:\.0+)?(?=[xXyYtTzZnNkK(]))/g, '+ ');
    out = out.replace(/\+\s*-\s*(?=1(?:\.0+)?(?=[xXyYtTzZnNkK(]))/g, '- ');
    out = out.replace(/(f\(x\)\s*=\s*[^=]+=\s*)f\(x\)\s*=\s*/g, '$1');
    out = out.replace(/(^|[^\^])([-−+]\s*)1(?:\.0+)?(?:\s*\\cdot\s*)?(?=[xXyYtTzZnNkK](?:\b|[\^_²³⁴0-9({])|(?:\\left)?\(\s*[-−+]?[xXyYtTzZnNkK]\b)/g, '$1$2');
    out = out.replace(/(^|[^0-9.\\^_a-zA-Z])1(?:\.0+)?(?:\s*\\cdot\s*)?(?=[xXyYtTzZnNkK](?:\b|[\^_²³⁴0-9({])|(?:\\left)?\(\s*[-−+]?[xXyYtTzZnNkK]\b)/g, '$1');
    return out;
  }

  function _exprToLatex(s){
    var out = _stripUnitCoeffs(s);
    out = out.replace(/([a-zA-Zα-ωΓ-Ω])\u0304/g, '\\bar{$1}');
    out = out.replace(/([a-zA-Zα-ωΓ-Ω])\u0302/g, '\\hat{$1}');
    out = out.replace(/([a-zA-Zα-ωΓ-Ω])\u20D7/g, '\\vec{$1}');
    out = out.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, function(c){ return _VULGAR_FRACS[c] || c; });
    out = out.replace(/\b([n0-9]+)C([r0-9]+)\b/g, '{}_{$1}C_{$2}');
    out = out.replace(/\b([n0-9]+)P([r0-9]+)\b/g, '{}_{$1}P_{$2}');
    out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿˣʸᵗʳᵏᵐᵖᵃᵇᶜᵈ]+/g, function(m){
      return '^{' + m.split('').map(function(c){ return _SUP_MAP[c] || c; }).join('') + '}';
    });
    out = out.replace(/[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ]+/g, function(m){
      return '_{' + m.split('').map(function(c){ return _SUB_MAP[c] || c; }).join('') + '}';
    });
    out = out.replace(/∫/g, '\\int ');
    for(var i=0;i<3;i++){
      out = out.replace(/\^\(([^()]+)\)/g, '^{$1}');
      out = out.replace(/_\(([^()]+)\)/g, '_{$1}');
    }
    out = out.replace(/√\(([^()]+)\)/g, '\\sqrt{$1}');
    out = out.replace(/∛\(([^()]+)\)/g, '\\sqrt[3]{$1}');
    out = out.replace(/√([a-zA-Z0-9^{}+-]+)/g, '\\sqrt{$1}');
    out = out.replace(/\bd(\^\{2\})?([yztfuvx])\/d([xztuv])(\^\{2\})?\b/g, '\\frac{d$1$2}{d$3$4}');
    out = out.replace(/(^|[^\\a-zA-Z_])\b(arcsin|arccos|arctan|sinh|cosh|tanh|coth|sin|cos|tan|csc|sec|cot|ln|log|exp|det|gcd|min|max|arg)\b/g, '$1\\$2 ');
    out = out.replace(/(^|[^\\a-zA-Z_])\b(arccsc|arcsec|arccot|csch|sech|arsinh|arcosh|artanh|Re|Im)\b/g, '$1\\operatorname{$2}');
    out = out.replace(/(^|[^\\a-zA-Z_])\blim\s+([a-zA-Z0-9]+)\s*(?:→|\\to)\s*([^\s,;:)]+)/g, '$1\\lim_{$2 \\to $3}');
    out = out.replace(/(^|[^\\a-zA-Z_])\blim_\{([^}]+)\}/g, '$1\\lim_{$2}');
    out = out.replace(/_([a-zA-Z]{2,})\b/g, '_{\\text{$1}}');
    out = out.replace(/(\d|\bpi\b|π|\})\s+rad\b/g, '$1\\text{ rad}');
    out = out.replace(/[α-ωΓΔΘΛΠΣΦΨΩ]/g, function(c){ return (_GREEK_MAP[c] || c) + ' '; });
    out = out.replace(/\\([a-zA-Z]+)\s+([\^_])/g, '\\$1$2');
    out = out.replace(/\\([a-zA-Z]+)\s+([),\]!])/g, '\\$1$2');
    out = out.replace(/\\(arcsin|arccos|arctan|sin|cos|tan|csc|sec|cot|ln|log|exp|gcd|min|max|arg)\s+\(/g, '\\$1(');
    out = out.replace(/≤/g, ' \\le ')
             .replace(/≥/g, ' \\ge ')
             .replace(/≠/g, ' \\ne ')
             .replace(/≈/g, ' \\approx ')
             .replace(/±/g, ' \\pm ')
             .replace(/∓/g, ' \\mp ')
             .replace(/×/g, ' \\times ')
             .replace(/÷/g, ' \\div ')
             .replace(/·/g, ' \\cdot ')
             .replace(/−/g, '-')
             .replace(/∞/g, '\\infty ')
             .replace(/→/g, ' \\to ')
             .replace(/↔/g, ' \\leftrightarrow ')
             .replace(/⇒/g, ' \\implies ')
             .replace(/∈/g, ' \\in ')
             .replace(/∉/g, ' \\notin ')
             .replace(/∪/g, ' \\cup ')
             .replace(/∩/g, ' \\cap ')
             .replace(/∅/g, '\\emptyset ')
             .replace(/⊥/g, ' \\perp ')
             .replace(/∥/g, ' \\parallel ')
             .replace(/‖/g, '\\|')
             .replace(/∠/g, '\\angle ')
             .replace(/△/g, '\\triangle ')
             .replace(/⟨/g, '\\langle ')
             .replace(/⟩/g, '\\rangle ')
             .replace(/′/g, "'")
             .replace(/″/g, "''")
             .replace(/°/g, '^\\circ ')
             .replace(/([^\\])%/g, '$1\\%')
             .replace(/^%/, '\\%')
             .replace(/([^\\])&/g, '$1\\&')
             .replace(/^&/, '\\&');
    return out.replace(/\s+/g, ' ').trim();
  }

  function _isPureMathContent(s, saved){
    var unwrapped = saved ? s.replace(/\uE000(\d+)\uE001/g, function(_, idx){ return saved[Number(idx)]; }) : s;
    if(/[\u0600-\u06FF]/.test(unwrapped)) return false;
    var words = unwrapped.match(/[a-zA-Z]{2,}/g) || [];
    for(var i=0;i<words.length;i++){
      var w = words[i];
      if(_MATH_FUNCS[w]) continue;
      if(/^(?:dx|dy|dt|du|dv|dr|ds|dz|pi|inf|infty|obs|crit|max|min|tot|net|avg|std|rad|MLE|MAP|OLS|SSR|SSE|SST|IQR|pdf|cdf|pmf)$/.test(w)) continue;
      if(unwrapped.indexOf('_' + w) !== -1) continue;
      return false;
    }
    return true;
  }

  function _wrapChunkMath(rawChunk, isValueMode){
    if(!rawChunk || typeof rawChunk !== 'string') return rawChunk;
    if(rawChunk.indexOf('\\(') !== -1 || rawChunk.indexOf('\\[') !== -1 || rawChunk.indexOf('$$') !== -1) return rawChunk;
    var trimmed = rawChunk.trim();
    if(!trimmed || trimmed === '—' || trimmed === '-') return rawChunk;

    if(isValueMode){
      var sepParts = trimmed.split(/\s+(\||&)\s+/);
      if(sepParts.length >= 1){
        var exprs = sepParts.filter(function(_, i){ return i % 2 === 0; });
        var allPure = exprs.every(function(p){
          return _isPureMathContent(p) && /[0-9=<>≤≥≠≈±∓×÷·−∞→∈∪∩⟨⟩‖√∫α-ωΓ-Ω⁰-⁹₀-₉^_()\[\]½⅓⅔¼¾]/.test(p);
        });
        if(allPure){
          var res = '';
          for(var k=0;k<sepParts.length;k++){
            if(k % 2 === 0){
              var lx = _exprToLatex(sepParts[k]);
              if(lx) res += '\\(' + lx + '\\)';
            }
            else res += (sepParts[k] === '|' ? ' | ' : ' & ');
          }
          return res || rawChunk;
        }
      }
    }

    var s = rawChunk;
    var saved = [];
    function unwrap(str){
      var out = str, prev;
      do {
        prev = out;
        out = out.replace(/\uE000(\d+)\uE001/g, function(_, idx){ return saved[Number(idx)]; });
      } while(out !== prev);
      return out;
    }
    function save(raw){
      var clean = unwrap(raw);
      var id = '\uE000' + saved.length + '\uE001';
      saved.push(clean);
      return id;
    }

    var protectedWords = [];
    s = s.replace(/\b([xyztrn])-([Ii]ntercepts?|[Aa]x[ie]s|[Cc]oordinates?|[Vv]alues?|[Cc]omponents?|[Ss]hifts?|[Ss]teps?|[Ss]trips?)\b/g,
      function(_, v, word){
        var pid = '\uE002' + protectedWords.length + '\uE003';
        protectedWords.push('\\(' + v + '\\)-' + word);
        return pid;
      });

    s = s.replace(/⟨[^⟩]+⟩/g, function(m){ return save(m); });
    s = s.replace(/‖([^‖\n]+)‖/g, function(m, inner){
      if(inner.trim() && _isPureMathContent(inner, saved)) return save(m);
      return m;
    });
    s = s.replace(/\|([^|\n]+)\|/g, function(m, inner){
      if(inner.trim() && _isPureMathContent(inner, saved)) return save(m);
      return m;
    });
    s = s.replace(/\bd(?:²|\^2)?[yztfuvx]\/d[xztuv](?:²|\^2)?(?:\|_\{[^}]+\}|\|_[0-9a-zA-Z+-]+)?/g, function(m){ return save(m); });
    s = s.replace(/∫[₀-₉⁰-⁹ᵃ-ᶻₐ-ₓ_{}^0-9a-zA-Z+\-−]*(?:\s*[a-zA-Z0-9α-ω()+\-−·^_⁰-⁹₀-₉/]+\s*)*d[xztuvθ]/g, function(m){ return save(m); });
    s = s.replace(/[√∛]\([^()]+\)|[√∛][a-zA-Z0-9α-ω⁰-⁹₀-₉^_+-]+/g, function(m){ return save(m); });
    s = s.replace(/(?:[a-zA-Z0-9α-ω\u0304\u0302\uE000-\uE001]+|\([^()\n]+\))(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿˣʸᵗʳᵏᵐᵖᵃᵇᶜᵈ]+|\^\([^()]+\)|\^[a-zA-Z0-9+-]+)/g, function(m){
      if(_isPureMathContent(m, saved)) return save(m);
      return m;
    });
    for(var pass=0;pass<3;pass++){
      s = s.replace(/([a-zA-Zα-ωΓ-Ω\uE000][a-zA-Z0-9₀-₉⁰-⁹⁺⁻ⁿˣʸᵗʳᵏᵐᵖᵃᵇᶜᵈ′″'_\u0304\u0302\uE000-\uE001]*)\(([^()]*)\)/g, function(m, fn, args){
        var unwrappedFn = unwrap(fn);
        var cleanFn = unwrappedFn.replace(/[₀-₉⁰-⁹⁺⁻ⁿˣʸᵗʳᵏᵐᵖᵃᵇᶜᵈ′″'_\u0304\u0302^].*$/, '');
        if((cleanFn.length === 1 || _MATH_FUNCS[cleanFn] || unwrappedFn !== cleanFn) && _isPureMathContent(args, saved)){
          return save(m);
        }
        return m;
      });
    }
    s = s.replace(/[(\[]\s*[-−+±]?[^()\[\],\n]+,\s*[-−+±]?[^()\[\]\n]+[)\]]/g, function(m){
      var inner = m.slice(1, -1);
      if(_isPureMathContent(inner, saved) && /[0-9a-zA-Zα-ω∞π\uE000]/.test(inner)) return save(m);
      return m;
    });
    s = s.replace(/\(([^()\n]+)\)/g, function(m, inner){
      if(_isPureMathContent(inner, saved) && /[=<>≤≥≠≈±∓×÷·−+*/^⁰-⁹₀-₉α-ωΓ-Ω\uE000]/.test(inner)) return save(m);
      return m;
    });
    s = s.replace(/\blim\s+[a-zA-Z0-9]+\s*(?:→|\\to)\s*[^\s,;:.)]+/g, function(m){ return save(m); });
    s = s.replace(/\b(?:arcsin|arccos|arctan|sin|cos|tan|csc|sec|cot|ln|log|det)(?:[⁰-⁹⁺⁻]+|\^[0-9+-]+|\uE000\d+\uE001)?\s+(?:[0-9]*[a-zA-Zα-ωΓ-Ω\uE000][0-9a-zA-Z₀-₉⁰-⁹′″\uE000-\uE001]*)/g, function(m){ return save(m); });
    s = s.replace(/[a-zA-Z0-9α-ωΓ-Ω]+(?:[\u0304\u0302′″]|[₀-₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿˣʸᵗʳᵏᵐᵖᵃᵇᶜᵈ]+|_[a-zA-Z0-9+-]+)+/g, function(m){ return save(m); });
    s = s.replace(/\b[a-zA-Z]'{1,3}(?![a-zA-Z])/g, function(m){ return save(m); });
    s = s.replace(/\b[a-zA-Z]!/g, function(m){ return save(m); });
    s = s.replace(/[-−+]?\d+(?:\.\d+)?\s*°/g, function(m){ return save(m); });
    s = s.replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞][a-zA-Zα-ω⁰-⁹₀-₉]*/g, function(m){ return save(m); });
    s = s.replace(/(?:^|[\s(,;:[−+-])([-−+]?\d+(?:\.\d+)?(?:[a-zA-Zα-ω]|ac|ab|bc|xy|dx|dy|dt))\b/g, function(m, mon){
      if(/^\d+(?:st|nd|rd|th|px|pt|em|ms|hr|yr|min|sec|d)$/i.test(mon.trim())) return m;
      var pre = m.slice(0, m.length - mon.length);
      return pre + save(mon);
    });
    s = s.replace(/\b(?:iz|ai|bi|ax|bx|cx|cy|dx|dy|dt|du|dv|dr|ds|dz|mx|nx|kx|ab|bc|ac|bd|cd|pq|mn|xy|xz|yz)\b/g, function(m){ return save(m); });
    s = s.replace(/[α-ωΓΔΘΛΠΣΦΨΩ][a-zA-Z0-9]*/g, function(m){ return save(m); });
    s = s.replace(/(^|[\s(,;:[<>=≤≥≠±·+\-−/])([b-hj-zB-HJ-Z])(?=$|[\s).,;:\]!?<>=≤≥≠±·+\-−/])/g, function(m, pre, ch){
      return pre + save(ch);
    });
    s = s.replace(/(^|[\s(,;:])([aA])(?=\s*(?:[=<>≤≥≠≈±∓×÷·/]|−\s*[0-9a-zA-Z\uE000]|\+\s*(?:[0-9b-zB-Z\uE000]))|\uE000)/g, function(m, pre, ch){ return pre + save(ch); });
    s = s.replace(/([=<>≤≥≠≈±∓×÷·−/]\s*)([aA])(?=$|[\s).,;:!?+\-−·/])/g, function(m, pre, ch){ return pre + save(ch); });
    s = s.replace(/([a-zA-Z]+\s+)([aA])(?=\s+(?:and|or|,)\s+\uE000|\s*[=<>≤≥≠±·+\-−/]|[\s.,;:!?)]|$)/g, function(m, pre, ch){
      if(_MATH_NOUN_BEFORE_A.test(pre)) return pre + save(ch);
      return m;
    });

    var prev;
    do {
      prev = s;
      s = s.replace(/(\uE000\d+\uE001|[-−+]?\d+(?:\.\d+)?%?)\s*([=<>≤≥≠≈±∓×÷·+−*\/→↔⇒⇔∈∉∪∩]|-(?=\s*(?:\uE000|\d)))\s*(\uE000\d+\uE001|[-−+]?\d+(?:\.\d+)?%?)/g, function(m, L, op, R){
        return save(unwrap(L) + ' ' + op + ' ' + unwrap(R));
      });
      s = s.replace(/(\uE000\d+\uE001|[-−+]?\d+(?:\.\d+)?)\s*(\uE000\d+\uE001)/g, function(m, L, R){
        return save(unwrap(L) + (m.indexOf(' ') !== -1 ? ' ' : '') + unwrap(R));
      });
      s = s.replace(/(\uE000\d+\uE001)\s*=\s*$/g, function(_, L){ return save(unwrap(L) + ' ='); });
      s = s.replace(/(^|[\s(,;:[=<>≤≥≠])([−±])\s*(\uE000\d+\uE001)/g, function(m, pre, sgn, R){
        return pre + save(sgn + unwrap(R));
      });
    } while(s !== prev);

    s = s.replace(/\uE000(\d+)\uE001/g, function(_, idx){
      var lx = _exprToLatex(saved[Number(idx)]);
      return lx ? ('\\(' + lx + '\\)') : saved[Number(idx)];
    });
    s = s.replace(/\uE002(\d+)\uE003/g, function(_, idx){ return protectedWords[Number(idx)]; });
    return s;
  }

  function CSFormatExplorerMath(str, isValueMode){
    if(!str || typeof str !== 'string') return str;
    if(str.indexOf('katex') !== -1) return str;
    var cleaned = _stripUnitCoeffs(str);
    if(cleaned.indexOf('\\(') !== -1 || cleaned.indexOf('\\[') !== -1 || cleaned.indexOf('$$') !== -1) return cleaned;
    var pre = cleaned.replace(/<b>\s*([a-zA-Z])\s*(=\s*)?<\/b>/g, function(_, v, eq){ return '<b>\\(' + v + (eq ? ' =' : '') + '\\)</b>'; });
    var parts = pre.split(/(<b>\\\(.*?\\\)<\/b>|<[^>]+>)/g);
    return parts.map(function(p){ return (p.charAt(0) === '<' && p.charAt(p.length - 1) === '>') ? p : _wrapChunkMath(p, isValueMode); }).join('');
  }
  window.CSFormatExplorerMath = CSFormatExplorerMath;

  function renderExplorerEl(el, isValueMode){
    if(!el || el.nodeType !== 1) return;
    if(el.querySelector && el.querySelector('.katex')) return;
    if(!window.katex || typeof window.CSRenderMathString !== 'function') return;
    if(el.children && el.children.length === 0){
      var raw = el.textContent;
      if(!raw || !raw.trim()) return;
      var formatted = CSFormatExplorerMath(raw, isValueMode);
      if(formatted.indexOf('\\(') === -1 && formatted.indexOf('\\[') === -1 && formatted.indexOf('$$') === -1) return;
      el.innerHTML = _renderSafeMath(formatted);
    } else {
      var html = el.innerHTML;
      var fmtHtml = CSFormatExplorerMath(html, isValueMode);
      if(fmtHtml.indexOf('\\(') !== -1 || fmtHtml.indexOf('\\[') !== -1 || fmtHtml.indexOf('$$') !== -1){
        el.innerHTML = window.CSRenderMathString(fmtHtml);
      }
    }
  }

  function renderExplorerContainer(ex){
    if(!ex || !ex.querySelectorAll || !window.katex || typeof window.CSRenderMathString !== 'function') return;
    var vals = ex.querySelectorAll('.readrow .v, .ex-controls > .mono, .ctrl label .mono, .ex-data-panel td, .explorer-a11y-data td');
    for(var i=0;i<vals.length;i++) renderExplorerEl(vals[i], true);
    var prose = ex.querySelectorAll('.readrow > span:first-child, .ex-data-panel p[id], .explorer-a11y-data p[id], .callout.note p, .ex-ch-prompt');
    for(var j=0;j<prose.length;j++) renderExplorerEl(prose[j], false);
  }

  window.CSRenderAllExplorers = function(){
    if(!document.querySelectorAll) return;
    var exList = document.querySelectorAll('.explorer');
    for(var i=0;i<exList.length;i++) renderExplorerContainer(exList[i]);
  };

  function _patchCanvasMathText(ctx){
    if(!ctx || ctx._csMathPatched) return;
    ctx._csMathPatched = true;
    var origFill = ctx.fillText;
    var origStroke = ctx.strokeText;
    function drawSegmented(origFn, str, x, y, maxW){
      var s = _stripUnitCoeffs(String(str == null ? '' : str)), al = ctx.textAlign || 'left';
      var wCss = ctx._csCssW, lSp = x - 4, rSp = wCss - x - 4;
      var availW = maxW > 0 ? maxW : (wCss > 40 ? Math.max(28, al === 'center' ? 2 * Math.min(lSp, rSp) : (al[0] === 'r' || al[0] === 'e' ? lSp : rSp)) : 0);
      var call = [s, x, y];
      if(availW && ctx.measureText(s).width > availW) call.push(availW);
      else if(maxW !== undefined) call.push(maxW);
      if(s.indexOf('^') === -1 && s.indexOf('_') === -1){ origFn.apply(ctx, call); return; }
      var tokens = [];
      var re = /\^(\([^()]+\)|[a-zA-Z0-9+\-−.\/]+)|_(\([^()]+\)|[a-zA-Z0-9∞+\-−]+)/g;
      var last = 0, m;
      while((m = re.exec(s)) !== null){
        if(m.index > last) tokens.push({type:'norm', text:s.slice(last, m.index)});
        tokens.push(m[1] != null ? {type:'sup', text:_unparen(m[1])} : {type:'sub', text:_unparen(m[2])});
        last = re.lastIndex;
      }
      if(last < s.length) tokens.push({type:'norm', text:s.slice(last)});
      if(tokens.length <= 1){ origFn.apply(ctx, call); return; }
      var baseFont = ctx.font || FONT;
      var baseAlign = al;
      var szMatch = baseFont.match(/(\d+(?:\.\d+)?)px/);
      var baseSize = szMatch ? parseFloat(szMatch[1]) : 12;
      var subFont = baseFont.replace(/(\d+(?:\.\d+)?)px/, (baseSize * 0.78).toFixed(1) + 'px');
      var totalW = 0;
      for(var i=0;i<tokens.length;i++){
        ctx.font = tokens[i].type === 'norm' ? baseFont : subFont;
        tokens[i].w = ctx.measureText(tokens[i].text).width;
        totalW += tokens[i].w;
      }
      var sc = (availW && totalW > availW) ? Math.max(0.60, availW / totalW) : 1;
      var curX = (baseAlign === 'center') ? -totalW / 2 : ((baseAlign === 'right' || baseAlign === 'end') ? -totalW : 0);
      ctx.save();
      ctx.translate(x, y);
      if(sc < 1) ctx.scale(sc, sc);
      ctx.textAlign = 'left';
      for(var j=0;j<tokens.length;j++){
        var tk = tokens[j];
        ctx.font = tk.type === 'norm' ? baseFont : subFont;
        origFn.call(ctx, tk.text, curX, tk.type === 'sup' ? -baseSize * 0.36 : (tk.type === 'sub' ? baseSize * 0.24 : 0));
        curX += tk.w;
      }
      ctx.restore();
      ctx.font = baseFont;
      ctx.textAlign = baseAlign;
    }
    ctx.fillText = function(str, x, y, maxW){ drawSegmented(origFill, str, x, y, maxW); };
    ctx.strokeText = function(str, x, y, maxW){ drawSegmented(origStroke, str, x, y, maxW); };
  }

  /* ---------- canvas registry & sizing ---------- */
  var widgets=[];
  function sizeOf(canvas){
    var dprCap=(typeof window!=='undefined' && window.__csLowRam)?2.0:(typeof window!=='undefined' && window.STANDALONE_ANDROID ? 2.25 : 4);
    var dpr=Math.min(dprCap, window.devicePixelRatio||1), rect=canvas.getBoundingClientRect();
    if(rect.width<2||rect.height<2) return null;
    canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
    var ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx._csCssW = rect.width; ctx._csCssH = rect.height;
    try { ctx.direction = 'ltr'; } catch(_){}
    _patchCanvasMathText(ctx);
    return {ctx:ctx, w:rect.width, h:rect.height};
  }
  function _syncLiveSummary(canvas){
    if(!canvas || !canvas.getAttribute) return;
    var descId = canvas.getAttribute('aria-describedby');
    if(!descId) return;
    var descEl = document.getElementById(descId);
    if(!descEl) return;
    if(!descEl.hasAttribute('aria-live')) descEl.setAttribute('aria-live', 'polite');
    if(descEl.textContent && descEl.textContent.trim()) return;
    var ex = canvas.closest && canvas.closest('.explorer');
    if(!ex) return;
    var parts = [];
    ex.querySelectorAll('.readout .readrow').forEach(function(row){
      if(parts.length >= 4) return;
      var spans = row.querySelectorAll('span');
      if(spans.length < 2) return;
      var lbl = (spans[0].textContent || '').replace(/\s+/g, ' ').trim();
      var val = (row.querySelector('.v') && row.querySelector('.v').textContent || '').replace(/\s+/g, ' ').trim();
      if(lbl && val && val !== '—') parts.push(lbl + ': ' + val);
    });
    if(parts.length){
      var ar = _isArDoc();
      descEl.textContent = (ar ? 'ملخص القيم الحالية — ' : 'Live values — ') + parts.join(' · ');
    }
  }
  function _showExplorerLiveHud(canvas, target){
    if(!canvas || !target) return;
    var wrap = canvas.closest && canvas.closest('.canvas-wrap');
    if(!wrap) return;
    var hud = wrap.querySelector('.ex-live-hud');
    if(!hud){
      hud = document.createElement('div');
      hud.className = 'ex-live-hud';
      hud.setAttribute('aria-live', 'polite');
      wrap.appendChild(hud);
    }
    var ctrl = target.closest && target.closest('.ctrl');
    var lblEl = ctrl && ctrl.querySelector('label, .ctrl-label');
    var lblTxt = lblEl ? (lblEl.textContent || '').replace(/\s+/g, ' ').trim() : (target.getAttribute('aria-label') || 'Parameter');
    hud.textContent = lblTxt.indexOf(target.value) !== -1 ? lblTxt : (lblTxt + ': ' + target.value);
    hud.classList.add('is-visible');
    clearTimeout(hud._csHudTimer);
    hud._csHudTimer = setTimeout(function(){ hud.classList.remove('is-visible'); }, 2200);
  }
  function _wireCanvasKeyboard(canvas){
    if(!canvas || canvas._csKeyWired) return;
    canvas._csKeyWired = true;
    if(!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '0');
    if(!canvas.hasAttribute('role')) canvas.setAttribute('role', 'img');
    var activeSliderIdx = 0;
    canvas.addEventListener('keydown', function(e){
      if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('device-tv') && !canvas.classList.contains('tv-adjust-mode') && /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key)) return;
      var ex = canvas.closest && canvas.closest('.explorer');
      if(!ex) return;
      var ranges = ex.querySelectorAll('.ex-controls input[type="range"]');
      if(!ranges.length) return;
      if(e.key === 'ArrowUp' || e.key === 'ArrowDown'){
        if(ranges.length > 1){
          e.preventDefault();
          e.stopPropagation();
          activeSliderIdx = (activeSliderIdx + (e.key === 'ArrowDown' ? 1 : ranges.length - 1)) % ranges.length;
          _showExplorerLiveHud(canvas, ranges[activeSliderIdx]);
          return;
        }
      }
      var km = { ArrowRight: 1, ArrowLeft: -1, Home: -9999, End: 9999 }[e.key];
      if(!km) return;
      var target = ranges[activeSliderIdx] || ranges[0];
      e.preventDefault();
      e.stopPropagation();
      var baseStep = parseFloat(target.step) || 1;
      var step = e.shiftKey ? baseStep * 5 : baseStep;
      var min = target.min !== '' ? parseFloat(target.min) : -Infinity;
      var max = target.max !== '' ? parseFloat(target.max) : Infinity;
      var cur = parseFloat(target.value) || 0;
      var next = km === -9999 ? (isFinite(min) ? min : cur) : (km === 9999 ? (isFinite(max) ? max : cur) : Math.min(max, Math.max(min, Math.round((cur + km * step) * 1e6) / 1e6)));
      target.value = String(next);
      _fireIC(target);
      _showExplorerLiveHud(canvas, target);
    });
  }
  function _isLowRamPool(){
    return typeof window !== 'undefined' && window.__csLowRam && widgets.length > 6;
  }
  function drawWidget(wd){
    if(!wd || !wd.canvas || wd.canvas.offsetParent===null) return false;
    wd._lastRoW = wd.canvas.clientWidth;
    wd._lastRoH = wd.canvas.clientHeight;
    var s=sizeOf(wd.canvas); if(!s) return false;
    var ok=true;
    try {
      wd.draw(s.ctx, s.w, s.h);
    } catch(err) {
      ok=false;
      if(window.console && console.warn) console.warn('Explorer draw error:', wd.canvas.id, err);
    }
    if(wd.canvas.closest){
      var exEl = wd.canvas.closest('.explorer');
      renderExplorerContainer(exEl);
      if(exEl) _syncAllRanges(exEl);
    }
    _syncLiveSummary(wd.canvas);
    if(ok){
      wd.seen=true;
      if(_io && !_isLowRamPool()){ try { _io.unobserve(wd.canvas); } catch(_){} }
    }
    return ok;
  }
  var _io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      var wd=entry.target._cswd;
      if(!wd) return;
      if(entry.isIntersecting){
        wd.inView = true;
        if(!wd.seen || entry.target.width <= 2){
          if(!drawWidget(wd) && typeof requestAnimationFrame === 'function'){
            requestAnimationFrame(function(){ drawWidget(wd); });
          }
        }
      } else {
        wd.inView = false;
        if(_isLowRamPool() && wd.seen){
          entry.target.width = 1;
          entry.target.height = 1;
          wd.seen = false;
        }
      }
    });
  }, {rootMargin:(typeof window!=='undefined' && window.STANDALONE_ANDROID)?'800px 0px':'200px 0px'}) : null;
  function _isArDoc(){ return isArLocale(); }
  function _syncRangeFill(el){
    if(!el || el.type !== 'range' || !el.style) return;
    var mn = parseFloat(el.min); if(!isFinite(mn)) mn = 0;
    var mx = parseFloat(el.max); if(!isFinite(mx)) mx = 100;
    var v = parseFloat(el.value); if(!isFinite(v)) v = mn;
    var pct = mx > mn ? Math.max(0, Math.min(100, ((v - mn) / (mx - mn)) * 100)) : 0;
    el.style.setProperty('--val-pct', pct.toFixed(2) + '%');
  }
  function _syncAllRanges(root){
    if(!root || !root.querySelectorAll) return;
    var rs = root.querySelectorAll('input[type="range"]');
    for(var i=0;i<rs.length;i++) _syncRangeFill(rs[i]);
  }
  function _exSvg(b, fill){
    return '<svg class="ex-ico" width="12" height="12" viewBox="0 0 24 24" ' + (fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ' aria-hidden="true">' + b + '</svg>';
  }
  var _EX_ICONS = {
    play: _exSvg('<polygon points="6 4 20 12 6 20 6 4"/>', 1),
    pause: _exSvg('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', 1),
    reset: _exSvg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>'),
    expand: _exSvg('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>'),
    close: _exSvg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
    png: _exSvg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'),
    orbit: _exSvg('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/>')
  };
  var _activeExpandedClose = null;
  function _getFocusBackdrop(){
    var bd = document.getElementById('cs-ex-focus-backdrop');
    if(!bd){
      bd = document.createElement('div');
      bd.id = 'cs-ex-focus-backdrop';
      bd.className = 'ex-focus-backdrop no-print';
      bd.hidden = true;
      bd.addEventListener('click', function(ev){ if(ev.target === bd && _activeExpandedClose) _activeExpandedClose(); });
      if(document.body) document.body.appendChild(bd);
    }
    return bd;
  }
  function _wireCanvasInspector(canvas){
    if(!canvas || !canvas.closest) return;
    var wrap = canvas.closest('.canvas-wrap');
    if(!wrap || wrap._csHudWired) return;
    wrap._csHudWired = true;
    var hud = document.createElement('div');
    hud.className = 'ex-coord-hud no-print';
    hud.setAttribute('aria-hidden', 'true');
    wrap.appendChild(hud);
    function fmtAxisVal(n, span){
      var d = span < 6 ? 2 : (span < 80 ? 1 : 0);
      var r = Number(n.toFixed(d));
      if(Math.abs(r) < 1e-9) return '0';
      return (r < 0 ? '\u2212' : '') + Math.abs(r);
    }
    var hudTimer = 0;
    function hideHud(){ hud.classList.remove('is-visible'); hudTimer = 0; }
    function updateHud(e){
      var pl = canvas._csLastPlot;
      if(!pl || !pl.v || !pl.pad) return;
      var rect = canvas.getBoundingClientRect();
      var px = e.clientX - rect.left, py = e.clientY - rect.top;
      var pw = pl.w - pl.pad.l - pl.pad.r, ph = pl.h - pl.pad.t - pl.pad.b;
      if(pw <= 0 || ph <= 0 || px < pl.pad.l || px > pl.w - pl.pad.r || py < pl.pad.t || py > pl.h - pl.pad.b) return hideHud();
      var wx = pl.v.xmin + ((px - pl.pad.l) / pw) * (pl.v.xmax - pl.v.xmin);
      var wy = pl.v.ymin + ((pl.h - pl.pad.b - py) / ph) * (pl.v.ymax - pl.v.ymin);
      hud.textContent = '(' + fmtAxisVal(wx, pl.v.xmax - pl.v.xmin) + ', ' + fmtAxisVal(wy, pl.v.ymax - pl.v.ymin) + ')';
      hud.classList.add('is-visible');
      if(hudTimer){ clearTimeout(hudTimer); hudTimer = 0; }
    }
    canvas.addEventListener('pointerdown', updateHud);
    canvas.addEventListener('pointermove', updateHud);
    canvas.addEventListener('pointerup', function(e){
      if(e.pointerType === 'touch'){
        clearTimeout(hudTimer);
        hudTimer = setTimeout(hideHud, 1400);
      }
    });
    canvas.addEventListener('pointerleave', hideHud);
    canvas.addEventListener('pointercancel', hideHud);
  }
  function _wireExplorerReset(canvas){
    if(!canvas || !canvas.closest) return;
    var ex = canvas.closest('.explorer');
    if(!ex || ex._csResetWired) return;
    var ctrlsWrap = ex.querySelector('.ex-controls');
    if(!ctrlsWrap) return;
    var inputs = Array.prototype.slice.call(ctrlsWrap.querySelectorAll('input, select'));
    var radioGroups = Array.prototype.slice.call(ctrlsWrap.querySelectorAll('.radios'));
    var ranges = Array.prototype.slice.call(ctrlsWrap.querySelectorAll('input[type="range"]'));
    var plot2dCanvas = ex.querySelector('.canvas-wrap:not(.ex-3d-wrap) canvas');
    if(!inputs.length && !radioGroups.length && !plot2dCanvas) return;
    ex._csResetWired = true;
    _syncAllRanges(ex);
    var snapInputs = inputs.map(function(el){
      return { el: el, val: el.value, chk: !!el.checked };
    });
    var snapRadios = radioGroups.map(function(rg){
      var btns = Array.prototype.slice.call(rg.querySelectorAll('button'));
      var activeIdx = 0;
      btns.forEach(function(b, idx){ if(b.classList.contains('on')) activeIdx = idx; });
      return { btns: btns, activeIdx: activeIdx };
    });
    var topBar = ex.querySelector('.ex-top');
    var actRow = topBar && topBar.querySelector('div');
    if(!actRow) return;

    var grp = document.createElement('div');
    grp.className = 'ex-tool-group no-print';

    // Animation state (Play / Pause primary or last-adjusted slider) + speed + steppers
    var animId = 0, animStart = 0, activeRange = ranges[0] || null, isStepping = false, playBtn = null, spdBtn = null, speedMul = 1;
    function stepRange(r, dir){
      var mn = parseFloat(r.min); if(!isFinite(mn)) mn = 0;
      var mx = parseFloat(r.max); if(!isFinite(mx)) mx = 100;
      var st = parseFloat(r.step) || (mx - mn) / 50 || 1;
      var cur = parseFloat(r.value); if(!isFinite(cur)) cur = mn;
      var nxt = Math.max(mn, Math.min(mx, Math.round((cur + dir * st) * 1e6) / 1e6));
      if(Math.abs(nxt - cur) > 1e-9){
        activeRange = r; if(animId) stopAnim();
        r.value = String(nxt); _syncRangeFill(r);
        _fireIC(r);
      }
    }
    function setAnimCtrlHighlight(on){
      ranges.forEach(function(r){
        var c = r.closest && r.closest('.ctrl');
        if(c) c.classList.toggle('is-animating', !!(on && r === activeRange));
      });
    }
    function stopAnim(){
      if(animId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(animId);
      animId = 0;
      setAnimCtrlHighlight(false);
      if(playBtn){
        playBtn.classList.remove('is-playing');
        playBtn.setAttribute('aria-pressed', 'false');
        if(playBtn._csSyncLbl) playBtn._csSyncLbl();
      }
      if(spdBtn) spdBtn.hidden = true;
    }
    ranges.forEach(function(r){
      r.addEventListener('pointerdown', function(){ activeRange = r; if(animId) stopAnim(); });
      r.addEventListener('keydown', function(){ activeRange = r; if(animId) stopAnim(); });
      r.addEventListener('input', function(e){
        _syncRangeFill(r);
        if(!isStepping && e && e.isTrusted !== false) activeRange = r;
      });
      if(!r._csStepWired && r.parentNode){
        r._csStepWired = true;
        var row = document.createElement('div'); row.className = 'ex-range-row';
        function mkS(d, t, l){ var b = _mkBtn('ex-step-btn'); b.textContent = t; b.setAttribute('aria-label', l); b.addEventListener('click', function(ev){ stepRange(r, (ev.shiftKey ? 5 : 1) * d); }); return b; }
        var arS = _isArDoc();
        r.parentNode.insertBefore(row, r);
        row.appendChild(mkS(-1, '\u2212', arS ? 'إنقاص القيمة' : 'Decrease value'));
        row.appendChild(r);
        row.appendChild(mkS(1, '+', arS ? 'زيادة القيمة' : 'Increase value'));
      }
    });
    if(plot2dCanvas){
      function setZoom(f){
        plot2dCanvas._csZoom = Math.max(0.5, Math.min(2.5, Math.round((plot2dCanvas._csZoom || 1) * f * 100) / 100));
        redrawAll();
      }
      plot2dCanvas.addEventListener('pointerdown', function(){ if(animId) stopAnim(); });
      plot2dCanvas.addEventListener('wheel', function(ev){
        if(!ev.ctrlKey && !ev.metaKey) return;
        ev.preventDefault();
        setZoom(ev.deltaY < 0 ? 1.15 : 0.87);
      }, { passive: false });
    }

    if(ranges.length){
      playBtn = _mkBtn('ex-tool-btn ex-play-btn');
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn._csSyncLbl = function(){
        var ar = _isArDoc(), playing = !!animId;
        playBtn.innerHTML = _EX_ICONS[playing ? 'pause' : 'play'] + '<span class="ex-btn-lbl">' + (playing ? (ar ? 'إيقاف' : 'Pause') : (ar ? 'تشغيل' : 'Play')) + '</span>';
        _setLbl(playBtn, playing ? (ar ? 'إيقاف التحريك التلقائي' : 'Pause parameter animation') : (ar ? 'تشغيل تحريك تلقائي للمتغير' : 'Animate active parameter'));
      };
      playBtn._csSyncLbl();
      playBtn.addEventListener('click', function(){
        if(animId){ stopAnim(); return; }
        var r = activeRange || ranges[0];
        if(!r || typeof requestAnimationFrame !== 'function') return;
        activeRange = r;
        var mn = parseFloat(r.min); if(!isFinite(mn)) mn = 0;
        var mx = parseFloat(r.max); if(!isFinite(mx)) mx = 100;
        if(mx <= mn) return;
        var step = parseFloat(r.step) || (mx - mn) / 100 || 0.01;
        var cur = parseFloat(r.value); if(!isFinite(cur)) cur = mn;
        var u0 = Math.max(0, Math.min(1, (cur - mn) / (mx - mn)));
        var dur = 6800 / speedMul;
        animStart = performance.now() - u0 * dur;
        playBtn.classList.add('is-playing');
        playBtn.setAttribute('aria-pressed', 'true');
        if(spdBtn) spdBtn.hidden = false;
        setAnimCtrlHighlight(true);
        playBtn._csSyncLbl();
        function frame(now){
          if(!animId) return;
          if(document.hidden || !document.contains(ex) || ex.offsetParent === null){ stopAnim(); return; }
          var dNow = 6800 / speedMul;
          var cycle = ((now - animStart) % (2 * dNow)) / dNow;
          var u = cycle <= 1 ? cycle : 2 - cycle;
          var raw = mn + u * (mx - mn);
          var q = mn + Math.round((raw - mn) / step) * step;
          q = Math.max(mn, Math.min(mx, Math.round(q * 1e6) / 1e6));
          if(Math.abs(q - parseFloat(r.value)) > 1e-9){
            isStepping = true;
            r.value = String(q);
            _syncRangeFill(r);
            try { r.dispatchEvent(new Event('input', { bubbles: true })); } catch(_){}
            isStepping = false;
          }
          animId = requestAnimationFrame(frame);
        }
        animId = requestAnimationFrame(frame);
      });
      if(typeof IntersectionObserver !== 'undefined'){
        var visObs = new IntersectionObserver(function(ents){
          if(animId && ents[0] && !ents[0].isIntersecting) stopAnim();
        }, { threshold: 0.02 });
        visObs.observe(ex);
      }
      grp.appendChild(playBtn);
      spdBtn = _mkBtn('ex-tool-btn ex-speed-btn');
      spdBtn.hidden = true;
      spdBtn._csSyncLbl = function(){
        spdBtn.textContent = speedMul + '×';
        spdBtn.title = _isArDoc() ? 'سرعة التحريك' : 'Animation speed';
        spdBtn.setAttribute('aria-label', spdBtn.title + ': ' + speedMul + 'x');
      };
      spdBtn._csSyncLbl();
      spdBtn.addEventListener('click', function(){
        speedMul = speedMul === 1 ? 2 : (speedMul === 2 ? 0.5 : 1);
        spdBtn._csSyncLbl();
      });
      grp.appendChild(spdBtn);
    }

    if(plot2dCanvas){
      function mkZoomBtn(delta, txt, enLbl, arLbl){
        var zb = _mkBtn('ex-tool-btn ex-zoom-btn'); zb.textContent = txt;
        zb._csSyncLbl = function(){ _setLbl(zb, _isArDoc() ? arLbl : enLbl); };
        zb._csSyncLbl();
        zb.addEventListener('click', function(){ setZoom(delta); });
        grp.appendChild(zb);
      }
      mkZoomBtn(1 / 1.25, '\u2212', 'Zoom out graph', 'تصغير الرسم');
      mkZoomBtn(1.25, '+', 'Zoom in graph', 'تكبير الرسم');
    }

    if(inputs.length || radioGroups.length){
      var resetBtn = _mkBtn('ex-reset-btn ex-tool-btn');
      resetBtn._csSyncLbl = function(){
        var ar = _isArDoc();
        resetBtn.innerHTML = _EX_ICONS.reset + '<span class="ex-btn-lbl">' + (ar ? 'إعادة' : 'Reset') + '</span>';
        resetBtn.setAttribute('aria-label', ar ? 'إعادة ضبط أدوات المستكشف' : 'Reset explorer controls');
        resetBtn.title = ar ? 'إعادة القيم الافتراضية' : 'Reset controls to default values';
      };
      resetBtn._csSyncLbl();
      resetBtn.addEventListener('click', function(){
        stopAnim();
        if(plot2dCanvas) plot2dCanvas._csZoom = 1;
        snapInputs.forEach(function(s){
          if(s.el.type === 'checkbox') s.el.checked = s.chk;
          else s.el.value = s.val;
          _syncRangeFill(s.el);
          _fireIC(s.el);
        });
        snapRadios.forEach(function(g){
          if(g.btns[g.activeIdx]) g.btns[g.activeIdx].click();
        });
        redrawAll();
      });
      grp.appendChild(resetBtn);
    }

    // Expand / Focus workspace mode (portal into body backdrop to bypass ancestor stacking contexts)
    var expandBtn = _mkBtn('ex-tool-btn ex-expand-btn');
    expandBtn.setAttribute('aria-expanded', 'false');
    var focusPlaceholder = document.createComment('cs-ex-placeholder');
    function closeExpanded(){
      if(!ex.classList.contains('ex-expanded')) return;
      ex.classList.remove('ex-expanded');
      if(focusPlaceholder.parentNode){
        focusPlaceholder.parentNode.insertBefore(ex, focusPlaceholder);
        focusPlaceholder.parentNode.removeChild(focusPlaceholder);
      }
      if(document.body) document.body.classList.remove('cs-ex-focus-open');
      var bd = _getFocusBackdrop();
      if(bd){
        bd.hidden = true;
        bd.removeAttribute('role');
        bd.removeAttribute('aria-modal');
        bd.removeAttribute('aria-label');
      }
      expandBtn.setAttribute('aria-expanded', 'false');
      expandBtn._csSyncLbl();
      document.removeEventListener('keydown', onExpandKey);
      if(_activeExpandedClose === closeExpanded) _activeExpandedClose = null;
      _schedRedraw();
      try { expandBtn.focus(); } catch(_){}
    }
    function onExpandKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); closeExpanded(); } }
    expandBtn._csSyncLbl = function(){
      var ar = _isArDoc(), open = ex.classList.contains('ex-expanded');
      expandBtn.innerHTML = _EX_ICONS[open ? 'close' : 'expand'] + '<span class="ex-btn-lbl">' + (open ? (ar ? 'إغلاق' : 'Close') : (ar ? 'تكبير' : 'Expand')) + '</span>';
      _setLbl(expandBtn, open ? (ar ? 'إغلاق وضع التركيز' : 'Exit expanded view') : (ar ? 'تكبير المستكشف لملء الشاشة' : 'Expand explorer to focus view'));
    };
    expandBtn._csSyncLbl();
    expandBtn.addEventListener('click', function(){
      if(ex.classList.contains('ex-expanded')){ closeExpanded(); return; }
      if(_activeExpandedClose) _activeExpandedClose();
      if(!ex.parentNode) return;
      _activeExpandedClose = closeExpanded;
      var bd = _getFocusBackdrop();
      var focusTitle = _getExTitle(ex, _isArDoc() ? 'المستكشف التفاعلي' : 'Interactive Explorer');
      ex.parentNode.insertBefore(focusPlaceholder, ex);
      ex.classList.add('ex-expanded');
      if(bd){
        bd.appendChild(ex);
        bd.setAttribute('role', 'dialog');
        bd.setAttribute('aria-modal', 'true');
        bd.setAttribute('aria-label', focusTitle);
        bd.hidden = false;
      }
      if(document.body) document.body.classList.add('cs-ex-focus-open');
      expandBtn.setAttribute('aria-expanded', 'true');
      expandBtn._csSyncLbl();
      document.addEventListener('keydown', onExpandKey);
      _schedRedraw();
    });
    grp.appendChild(expandBtn);

    // Save PNG snapshot button (web only — Android WebView has no data-URL download handler)
    if(plot2dCanvas && !window.STANDALONE_ANDROID){
      var snapBtn = _mkBtn('ex-tool-btn ex-snap-btn');
      snapBtn._csSyncLbl = function(){
        var ar = _isArDoc();
        snapBtn.innerHTML = _EX_ICONS.png + '<span class="ex-btn-lbl">PNG</span>';
        _setLbl(snapBtn, ar ? 'حفظ الرسم كصورة PNG' : 'Save graph as PNG image');
      };
      snapBtn._csSyncLbl();
      snapBtn.addEventListener('click', function(){
        var cw = plot2dCanvas.width, ch = plot2dCanvas.height;
        if(!cw || !ch) return;
        var dpr = window.devicePixelRatio || 1;
        var padTop = Math.round(34 * dpr), padBot = Math.round(24 * dpr);
        var out = document.createElement('canvas');
        out.width = cw; out.height = ch + padTop + padBot;
        var ox = out.getContext('2d'); if(!ox) return;
        ox.fillStyle = PAPER || '#FFFFFF';
        ox.fillRect(0, 0, out.width, out.height);
        var title = _getExTitle(ex, 'ClipSAT Interactive Graph');
        ox.fillStyle = INK || '#0E1726';
        ox.font = '600 ' + Math.round(13 * dpr) + 'px ui-sans-serif, system-ui, sans-serif';
        ox.textAlign = 'left'; ox.textBaseline = 'middle';
        ox.fillText(title, Math.round(14 * dpr), Math.round(padTop * 0.52));
        ox.drawImage(plot2dCanvas, 0, padTop);
        ox.fillStyle = MUTED || '#566173';
        ox.font = Math.round(11 * dpr) + 'px ui-monospace, Menlo, monospace';
        ox.textAlign = 'right';
        ox.fillText('clipsat.org', out.width - Math.round(14 * dpr), out.height - Math.round(padBot * 0.45));
        try {
          var a = document.createElement('a');
          a.href = out.toDataURL('image/png');
          a.download = (plot2dCanvas.id || 'clipsat-graph') + '.png';
          document.body.appendChild(a); a.click(); a.remove();
        } catch(_){}
      });
      grp.appendChild(snapBtn);
    }

    actRow.insertBefore(grp, actRow.firstChild);
  }
  var _canvasRo = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(function(entries){
    for(var i=0;i<entries.length;i++){
      var cv = entries[i].target;
      var wd = cv && cv._cswd;
      if(!wd || !wd.draw || cv.offsetParent===null) continue;
      var cw = cv.clientWidth, ch = cv.clientHeight;
      if(cw < 2 || ch < 2) continue;
      if(Math.abs(cw - (wd._lastRoW || 0)) > 1.5 || Math.abs(ch - (wd._lastRoH || 0)) > 1.5){
        wd._lastRoW = cw;
        wd._lastRoH = ch;
        (function(w){
          if(typeof requestAnimationFrame === 'function') requestAnimationFrame(function(){ drawWidget(w); });
          else drawWidget(w);
        })(wd);
      }
    }
  }) : null;
  function register(canvas, drawFn){
    var wd={canvas:canvas, draw:drawFn, seen:false, inView:false, _lastRoW:0, _lastRoH:0};
    canvas._cswd=wd;
    widgets.push(wd);
    _wireExplorerReset(canvas);
    _wireCanvasInspector(canvas);
    _wireCanvasKeyboard(canvas);
    if(_canvasRo){ try { _canvasRo.observe(canvas); } catch(_e){} }
    var redrawOne = function(){ drawWidget(wd); };
    if(!_io){ wd.inView=true; drawWidget(wd); return redrawOne; }
    var rect=canvas.getBoundingClientRect();
    if(rect.top<window.innerHeight && rect.bottom>0 && canvas.offsetParent!==null){
      wd.inView=true;
      drawWidget(wd);
      if(_isLowRamPool()) _io.observe(canvas);
    } else {
      _io.observe(canvas);
    }
    return redrawOne;
  }
  function redrawAll(){
    refreshPlotColors();
    widgets.forEach(function(wd){
      drawWidget(wd);
    });
  }
  var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(redrawAll,120); });
  if(typeof MutationObserver !== 'undefined' && typeof document !== 'undefined'){
    var _themeTimer;
    var _getThemeSig = function(){
      var bDark = Boolean(document.body && document.body.classList.contains('dark'));
      var hDark = Boolean(document.documentElement && (document.documentElement.classList.contains('dark') || document.documentElement.getAttribute('data-theme') === 'dark'));
      var lang = document.documentElement ? (document.documentElement.lang || '') : '';
      var dir = document.documentElement ? (document.documentElement.dir || '') : '';
      return (bDark || hDark ? '1' : '0') + '|' + lang + '|' + dir;
    };
    var _lastThemeSig = _getThemeSig();
    var _themeObs = new MutationObserver(function(){
      var sig = _getThemeSig();
      if(sig === _lastThemeSig) return;
      _lastThemeSig = sig;
      clearTimeout(_themeTimer);
      _themeTimer = setTimeout(function(){
        Array.prototype.forEach.call(document.querySelectorAll('.ex-reset-btn, .ex-tool-btn, .ex-challenge-card, .ex-3d-pill, .ex-drag-hint'), function(b){
          if(b._csSyncLbl) b._csSyncLbl();
        });
        redrawAll();
      }, 40);
    });
    if(document.documentElement) _themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang', 'dir'] });
    if(document.body) _themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    else document.addEventListener('DOMContentLoaded', function(){
      if(document.body) _themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    });
  }

  if(typeof document !== 'undefined' && document.addEventListener){
    var _exEvtHandler = function(e){
      var t = e && e.target;
      if(t && t.type === 'range') _syncRangeFill(t);
      var ex = t && t.closest && t.closest('.explorer');
      if(ex){
        setTimeout(function(){ renderExplorerContainer(ex); _syncAllRanges(ex); }, 0);
      }
    };
    document.addEventListener('input', _exEvtHandler, true);
    document.addEventListener('change', _exEvtHandler, true);
    document.addEventListener('click', function(e){
      var btn = e && e.target && e.target.closest && e.target.closest('#dmToggle, #hcToggle');
      if(btn){
        if(typeof requestAnimationFrame==='function') requestAnimationFrame(redrawAll);
        setTimeout(redrawAll, 0);
      }
      _exEvtHandler(e);
    }, true);
  }

  /* ---------- Shared "View as Data" helpers ---------- */
  function drawExplorerOf(btn){
    var ex=btn.closest&&btn.closest('.explorer');
    if(!ex) return;
    Array.prototype.forEach.call(ex.querySelectorAll('canvas'),function(cv){
      var wd=cv._cswd;
      if(wd&&!wd.seen&&drawWidget(wd)&&_io) _io.unobserve(cv);
    });
  }
  function wireDataToggle(btn,panel){
    if(!btn) return;
    var det = (btn.closest && btn.closest('details.explorer-a11y-data')) || (panel && panel.closest && panel.closest('details.explorer-a11y-data'));
    if(det){
      if(det._csDataWired) return;
      det._csDataWired = true;
      btn.addEventListener('click', function(){
        if(!det.open){
          drawExplorerOf(det);
          var ex = det.closest && det.closest('.explorer');
          if(ex) renderExplorerContainer(ex);
        }
      });
      det.addEventListener('toggle', function(){
        if(det.open){
          drawExplorerOf(det);
          var ex = det.closest && det.closest('.explorer');
          if(ex) renderExplorerContainer(ex);
        }
      });
      return;
    }
    if(!panel) return;
    btn.addEventListener('click',function(){
      var opening=panel.hasAttribute('hidden');
      if(opening){ drawExplorerOf(btn); panel.removeAttribute('hidden'); } else panel.setAttribute('hidden','');
      btn.setAttribute('aria-expanded', opening?'true':'false');
    });
  }
  function renderDataRows(rowsEl,rows){
    if(!rowsEl) return;
    var allRows = Array.isArray(rows) ? rows.slice() : [];
    if(allRows.length > 0 && Array.isArray(allRows[0]) && allRows[0].length === 2){
      var ex = rowsEl.closest && rowsEl.closest('.explorer');
      if(ex){
        Array.prototype.forEach.call(ex.querySelectorAll('input[type="range"]'), function(inp){
          var lbl = (inp.id && ex.querySelector('label[for="' + inp.id + '"]')) || null;
          var mono = lbl && lbl.querySelector('.mono');
          var cleanLbl = (lbl ? lbl.textContent.replace(mono ? mono.textContent : '', '') : (inp.getAttribute('aria-label') || inp.id || 'Parameter')).replace(/[:\s]+$/, '').trim() || 'Parameter';
          var valTxt = (mono && mono.textContent && mono.textContent.trim()) ? (mono.textContent.trim() + ' (' + inp.value + ')') : String(inp.value);
          var exists = allRows.some(function(r){ return String(r[0] || '').trim().toLowerCase() === cleanLbl.toLowerCase(); });
          if(!exists) allRows.push([cleanLbl, valTxt]);
        });
      }
    }
    var html='',i,j;
    for(i=0;i<allRows.length;i++){
      html+='<tr>';
      for(j=0;j<allRows[i].length;j++){
        var cell = String(allRows[i][j]==null ? '' : allRows[i][j]);
        var fmtCell = CSFormatExplorerMath(cell, true);
        var outCell = (window.katex && typeof window.CSRenderMathString === 'function' && fmtCell.indexOf('\\(') !== -1)
          ? _renderSafeMath(fmtCell)
          : window.esc(cell);
        html+='<td>'+outCell+'</td>';
      }
      html+='</tr>';
    }
    rowsEl.innerHTML=html;
  }

  /* ---------- Explorer Kit micro-helpers ---------- */
  function _slider(id,fn){
    var el=document.getElementById(id);
    if(el){
      var h=function(e){ fn(parseFloat(el.value), e); redrawAll(); };
      el.addEventListener('input',h);
      el.addEventListener('change',h);
    }
    return el;
  }
  function _set(id,txt){
    var el=document.getElementById(id);
    if(!el) return;
    el.textContent=txt;
    renderExplorerEl(el, true);
  }
  function _deg(r){ return r*180/Math.PI; }
  function _num(k){ return k%1===0 ? String(k) : fmt(k,1); }
  function _clip(P,fn){ var c=P.ctx,p=P.pad; c.save(); c.beginPath(); c.rect(p.l,p.t,P.w-p.l-p.r,P.h-p.t-p.b); c.clip(); fn(); c.restore(); }

  /* Pointer direct-drag interaction helper for interactive canvas explorers */
  function makeDraggable(canvas, opts){
    if(!canvas) return;
    if(typeof opts === 'function'){
      var dragCb = opts;
      opts = {
        hitTest: function(){ return 'canvas'; },
        onDrag: function(_, px, py){ dragCb(px, py); }
      };
    }
    opts = opts || {};
    var dragging = null;
    var wrap = canvas.closest && canvas.closest('.canvas-wrap');
    var dragHint = null;
    if(wrap && wrap.parentNode && !wrap.parentNode.querySelector('.ex-drag-hint')){
      dragHint = document.createElement('div');
      dragHint.className = 'ex-drag-hint no-print';
      dragHint.setAttribute('aria-hidden', 'true');
      dragHint._csSyncLbl = function(){
        dragHint.textContent = _isArDoc() ? '↔ اسحب على الرسم' : '↔ Drag points directly on the graph';
      };
      dragHint._csSyncLbl();
      wrap.parentNode.insertBefore(dragHint, wrap.nextSibling);
    }
    function getPos(e){
      var rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', function(e){
      if(dragHint && !dragHint.classList.contains('is-dismissed')) dragHint.classList.add('is-dismissed');
      var pos = getPos(e);
      if(typeof opts.hitTest === 'function'){
        dragging = opts.hitTest(pos.x, pos.y);
        if(!dragging && e.pointerType !== 'mouse'){
          var offs = [[18,0],[-18,0],[0,18],[0,-18],[12,12],[-12,-12]];
          for(var oi=0; oi<offs.length && !dragging; oi++){
            dragging = opts.hitTest(pos.x + offs[oi][0], pos.y + offs[oi][1]);
          }
        }
        if(dragging){
          try{ canvas.setPointerCapture(e.pointerId); }catch(_){}
          canvas.style.cursor = 'grabbing';
          if(opts.onStart) opts.onStart(dragging, pos.x, pos.y);
          if(opts.onDrag) opts.onDrag(dragging, pos.x, pos.y);
          redrawAll();
        }
      }
    });
    canvas.addEventListener('pointermove', function(e){
      var pos = getPos(e);
      if(dragging){
        if(opts.onDrag) opts.onDrag(dragging, pos.x, pos.y);
        redrawAll();
      } else if(typeof opts.hitTest === 'function'){
        var hit = opts.hitTest(pos.x, pos.y);
        canvas.style.cursor = hit ? 'grab' : 'default';
      }
    });
    function end(e){
      if(dragging){
        if(opts.onEnd) opts.onEnd(dragging);
        dragging = null;
        try{ canvas.releasePointerCapture(e.pointerId); }catch(_){}
        var pos = getPos(e);
        canvas.style.cursor = (typeof opts.hitTest === 'function' && opts.hitTest(pos.x, pos.y)) ? 'grab' : 'default';
        redrawAll();
      }
    }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  /* ---------- Discovery Challenge Controller ---------- */
  function attachChallenge(canvasId, spec){
    if(!spec || !canvasId) return null;
    var canvas = typeof canvasId === 'string' ? document.getElementById(canvasId) : canvasId;
    if(!canvas) return null;
    var container = canvas.closest('.explorer') || canvas.parentElement;
    if(!container) return null;
    var id = 'cs-ch-' + (canvas.id || canvasId);
    var existing = document.getElementById(id);
    if(existing && existing._challengeApi) return existing._challengeApi;

    var controls = container.querySelector('.ex-controls') || container;
    var card = document.createElement('div');
    card.id = id;
    card.className = 'ex-challenge-card';

    var storageKey = 'clipsat_ch_' + (canvas.id || canvasId);
    var wasSolved = false;
    try { wasSolved = localStorage.getItem(storageKey) === '1'; } catch(_) {}

    function renderCardText(solved){
      var isAr = _isArDoc();
      var promptText = (spec.prompt && typeof spec.prompt === 'object')
        ? (isAr && spec.prompt.ar ? spec.prompt.ar : spec.prompt.en)
        : String(spec.prompt || '');
      var titleText = isAr ? 'تحدي استكشافي' : 'Discovery Challenge';
      var statusWaiting = isAr ? 'جاري الاستكشاف…' : 'In Progress';
      var statusSuccess = isAr ? 'تم تحقيق الهدف ✓' : 'Goal Achieved ✓';
      var tEl = card.querySelector('.ex-ch-title');
      var sEl = card.querySelector('.ex-ch-status');
      var pEl = card.querySelector('.ex-ch-prompt');
      if(tEl) tEl.textContent = titleText;
      if(sEl){
        sEl.className = 'ex-ch-status' + (solved ? ' solved' : '');
        sEl.textContent = solved ? statusSuccess : statusWaiting;
      }
      if(pEl && !pEl.querySelector('.katex')) pEl.textContent = promptText;
    }

    card.innerHTML =
      '<div class="ex-ch-header">' +
        '<div class="ex-ch-tag">' + _exSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>') + ' <strong class="ex-ch-title"></strong></div>' +
        '<span class="ex-ch-status"></span>' +
      '</div>' +
      '<p class="ex-ch-prompt"></p>';

    if(wasSolved) card.classList.add('is-solved');
    renderCardText(wasSolved);
    card._csSyncLbl = function(){ renderCardText(card.classList.contains('is-solved')); renderExplorerEl(card.querySelector('.ex-ch-prompt'), false); };
    controls.appendChild(card);
    renderExplorerEl(card.querySelector('.ex-ch-prompt'), false);

    var api = {
      card: card,
      check: function(state){
        if(card.classList.contains('is-solved')) return true;
        try {
          if(spec.check && spec.check(state)){
            card.classList.add('is-solved');
            if(!reduceMotion){
              card.classList.add('just-solved');
              setTimeout(function(){ card.classList.remove('just-solved'); }, 900);
            }
            renderCardText(true);
            try { localStorage.setItem(storageKey, '1'); } catch(_) {}
            if(!wasSolved && window.CSGamify && typeof window.CSGamify.addXP === 'function'){
              wasSolved = true;
              window.CSGamify.addXP(15, 'Discovery Challenge');
            }
            return true;
          }
        } catch(_) {}
        return false;
      },
      reset: function(){
        card.classList.remove('is-solved', 'just-solved');
        renderCardText(false);
        try { localStorage.removeItem(storageKey); } catch(_) {}
      },
      notify: function(state){ return api.check(state); }
    };
    card._challengeApi = api;
    return api;
  }

  /* ---------- Shared 3D-explorer helper (Three.js + OrbitControls lazy loader) ---------- */
  window.ClipSAT3D=(function(){
    function _isDark(){
      return typeof document !== 'undefined' && document.body && document.body.classList.contains('dark');
    }
    var COLOR={
      get INDIGO(){ return _isDark() ? 0x7DA4E8 : 0x1E3A6E; },
      get AMBER(){ return _isDark() ? 0xFBBF24 : 0xC8902A; },
      get INK(){ return _isDark() ? 0xE2E8F0 : 0x0E1726; },
      get AXIS(){ return _isDark() ? 0x94A3B8 : 0x8C97A8; }
    };
    var cached=null;
    function load(){
      if(!cached){
        cached=Promise.all([
          import('three'),
          import('/vendor/three/OrbitControls.js')
        ]).then(function(mods){ return {THREE:mods[0], OrbitControls:mods[1].OrbitControls}; });
      }
      return cached;
    }
    function setup(wrapEl, mods, opts){
      opts=opts||{};
      var T=mods.THREE;
      var w=wrapEl.clientWidth||360, h=wrapEl.clientHeight||248;
      var scene=new T.Scene();
      var camera=new T.PerspectiveCamera(38, w/h, 0.1, 100);
      var renderer=new T.WebGLRenderer({antialias:true, alpha:true});
      renderer.setSize(w,h);
      var webglDprCap=(typeof window!=='undefined' && window.__csLowRam)?1.75:2;
      renderer.setPixelRatio(Math.min(webglDprCap, window.devicePixelRatio||1));
      renderer.domElement.style.touchAction='none';
      wrapEl.appendChild(renderer.domElement);

      scene.add(new T.AmbientLight(0xffffff,0.85));
      var dl=new T.DirectionalLight(0xffffff,0.55); dl.position.set(3,6,4); scene.add(dl);

      var az=opts.az!=null?opts.az:0.9, el=opts.el!=null?opts.el:0.55, dist=opts.dist!=null?opts.dist:11;
      var target=opts.target||new T.Vector3(0,0,0);
      camera.position.set(
        target.x+dist*Math.cos(el)*Math.sin(az),
        target.y+dist*Math.sin(el),
        target.z+dist*Math.cos(el)*Math.cos(az)
      );
      camera.lookAt(target);
      var initPos = camera.position.clone();
      var initTarget = target.clone();

      var controls=new mods.OrbitControls(camera, renderer.domElement);
      controls.target.copy(target);
      controls.enableDamping=!reduceMotion;
      controls.dampingFactor=0.08;
      controls.autoRotate=false;
      controls.autoRotateSpeed=1.6;
      controls.enablePan=false;
      controls.minDistance=opts.minDistance||dist*0.35;
      controls.maxDistance=opts.maxDistance||dist*2.2;
      controls.update();

      function render(){ renderer.render(scene,camera); }
      var raf3d=0, coastFrames=0;
      function kickLoop(frames){
        if(frames && frames > coastFrames) coastFrames = frames;
        if(raf3d || typeof requestAnimationFrame !== 'function') return;
        raf3d = requestAnimationFrame(function step3d(){
          raf3d = 0;
          if(wrapEl.hidden || document.hidden || !document.contains(wrapEl)){ coastFrames = 0; return; }
          controls.update();
          render();
          if(coastFrames > 0) coastFrames--;
          if(coastFrames > 0 || controls.autoRotate){
            raf3d = requestAnimationFrame(step3d);
          }
        });
      }
      controls.addEventListener('change', render);
      controls.addEventListener('start', function(){ kickLoop(10); });
      controls.addEventListener('end', function(){ if(controls.enableDamping) kickLoop(45); });

      if(opts.axisTicks!==false){
        var segs=opts.axisSegs||[[[-3.5,0,0],[3.5,0,0]],[[0,-1,0],[0,4,0]],[[0,0,-3.5],[0,0,3.5]]];
        var axMat=new T.LineBasicMaterial({color:COLOR.AXIS, transparent:true, opacity:0.5});
        segs.forEach(function(seg){
          var g2=new T.BufferGeometry().setFromPoints(seg.map(function(p){return new T.Vector3(p[0],p[1],p[2]);}));
          scene.add(new T.Line(g2,axMat));
        });
      }

      // Sibling 3D controls bar outside role="img" so buttons never nest inside an img landmark
      if(wrapEl.parentNode && !wrapEl.parentNode.querySelector('.ex-3d-toolbar[data-for="' + (wrapEl.id || '') + '"]')){
        var bar = document.createElement('div');
        bar.className = 'ex-3d-toolbar no-print';
        if(wrapEl.id) bar.setAttribute('data-for', wrapEl.id);
        bar.hidden = !!wrapEl.hidden;

        var orbBtn = _mkBtn('ex-3d-pill');
        orbBtn.setAttribute('aria-pressed', 'false');
        var rstBtn = _mkBtn('ex-3d-pill');

        function sync3dLbl(){
          var ar = _isArDoc();
          orbBtn.innerHTML = _EX_ICONS.orbit + '<span>' + (ar ? 'تدوير تلقائي' : 'Auto-Orbit') + '</span>';
          orbBtn.setAttribute('aria-label', ar ? 'تشغيل أو إيقاف التدوير التلقائي ثلاثي الأبعاد' : 'Toggle 3D auto-orbit');
          rstBtn.innerHTML = _EX_ICONS.reset + '<span>' + (ar ? 'إعادة الزاوية' : 'Reset View') + '</span>';
          rstBtn.setAttribute('aria-label', ar ? 'إعادة ضبط زاوية الكاميرا ثلاثية الأبعاد' : 'Reset 3D camera view');
        }
        sync3dLbl();
        orbBtn._csSyncLbl = sync3dLbl;
        rstBtn._csSyncLbl = sync3dLbl;

        orbBtn.addEventListener('click', function(){
          controls.autoRotate = !controls.autoRotate;
          orbBtn.classList.toggle('is-active', controls.autoRotate);
          orbBtn.setAttribute('aria-pressed', controls.autoRotate ? 'true' : 'false');
          if(controls.autoRotate) kickLoop(2);
        });
        rstBtn.addEventListener('click', function(){
          controls.autoRotate = false;
          orbBtn.classList.remove('is-active');
          orbBtn.setAttribute('aria-pressed', 'false');
          camera.position.copy(initPos);
          controls.target.copy(initTarget);
          controls.update();
          render();
        });
        bar.appendChild(orbBtn);
        bar.appendChild(rstBtn);
        wrapEl.parentNode.insertBefore(bar, wrapEl.nextSibling);

        if(typeof MutationObserver !== 'undefined'){
          var hObs = new MutationObserver(function(){
            bar.hidden = !!wrapEl.hidden;
            if(!wrapEl.hidden){
              syncSize();
              if(controls.autoRotate) kickLoop(2);
            }
          });
          hObs.observe(wrapEl, { attributes: true, attributeFilter: ['hidden'] });
        }
      }

      function syncSize(){
        if(wrapEl.hidden) return;
        var nw=wrapEl.clientWidth||w, nh=wrapEl.clientHeight||h;
        if(nw < 2 || nh < 2) return;
        camera.aspect=nw/nh; camera.updateProjectionMatrix();
        renderer.setSize(nw,nh);
        render();
      }
      if(typeof ResizeObserver !== 'undefined'){
        var ro3d = new ResizeObserver(function(){ syncSize(); });
        ro3d.observe(wrapEl);
      } else {
        var rt3d;
        window.addEventListener('resize',function(){
          clearTimeout(rt3d);
          rt3d=setTimeout(syncSize,150);
        });
      }

      return {THREE:T, scene:scene, camera:camera, renderer:renderer, controls:controls, render:render};
    }
    return {COLOR:COLOR, load:load, setup:setup};
  })();

  /* ---------- Export shared ExplorerKit for per-track explorer files & router ---------- */
  window.CSExplorerKit={
    register:register, reduceMotion:reduceMotion, drawExplorerOf:drawExplorerOf, fmt:fmt, Plot:Plot, redrawAll:redrawAll, wireDataToggle:wireDataToggle, renderDataRows:renderDataRows, dfdx:dfdx, integrate:integrate, arrow:arrow, _deg:_deg, _fitView:_fitView, _clip:_clip, _set:_set, _slider:_slider, _num:_num, makeDraggable:makeDraggable, attachChallenge:attachChallenge, isAr:isArLocale, t:tr,
    colors:function(){ return {INK:INK, INDIGO:INDIGO, INDIGO2:INDIGO2, AMBER:AMBER, AMBER2:AMBER2, LINE:LINE, GRID:GRID, MUTED:MUTED, PAPER:PAPER, WHITE:WHITE, AXIS:AXIS, FONT:FONT, TEAL:TEAL, ROSE:ROSE, GREEN:GREEN, RED:RED, PURPLE:PURPLE, SLATE:SLATE}; }
  };
})();
