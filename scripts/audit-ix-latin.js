const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..','public/js/ix');let n=0,tot=0;const ex=[];const byFile={};
const strip=s=>s.replace(/\\\(.*?\\\)|\\\[.*?\\\]|\$[^$]*\$|<[^>]+>|\\[a-zA-Z]+|\{[^}]*\}/g,' ');
function walk(o,f,id,k){ if(typeof o==='string'){ if(/_ar$/.test(k||'')){tot++; const w=strip(o).match(/[A-Za-z]{4,}/g); if(w&&w.length){n++;byFile[f]=(byFile[f]||0)+1;if(ex.length<12)ex.push(id+'.'+k+': '+w.slice(0,5).join(' '));}} }
 else if(Array.isArray(o)) o.forEach(x=>walk(x,f,id,k)); else if(o&&typeof o==='object') for(const kk in o) walk(o[kk],f,id,/_ar$/.test(k||'')?k:kk);}
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){const D={},win={};try{vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),{window:win,D});}catch(e){continue;}(win.__ixData||[]).forEach(fn=>{try{fn(D)}catch(e){}});for(const id in D)walk(D[id],f,id,'');}
console.log(tot,'ar strings;',n,'with Latin words');console.log(ex.join('\n'));
