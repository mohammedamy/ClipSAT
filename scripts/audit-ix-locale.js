#!/usr/bin/env node
/* Audit public/js/ix/*.js activities: every English text field needs an *_ar twin (and vice versa). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..','public/js/ix');
const TEXT=['ti','q','ex','h','hint','prompt','p','title','sol','explanation','note','tip','desc','stem','label'];
const AR=/[\u0600-\u06FF]/;
const stats={files:0,entries:0,cfgs:0,missing:0,arWithoutLatin:0,byField:{}};const perFile={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){
  const D={};const win={};
  try{vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),{window:win,D});}catch(e){continue;}
  (win.__ixData||[]).forEach(fn=>{try{fn(D);}catch(e){}});
  stats.files++;
  for(const [id,v] of Object.entries(D)){stats.entries++;
    for(const c of (Array.isArray(v)?v:[v])){if(!c||typeof c!=='object')continue;stats.cfgs++;
      for(const k of TEXT){ if(typeof c[k]==='string'&&/[A-Za-z]{3,}/.test(c[k])&&c[k+'_ar']==null){
        stats.missing++;stats.byField[k]=(stats.byField[k]||0)+1;(perFile[f]=perFile[f]||[]).push(id+'.'+k);} }
      if(Array.isArray(c.o)&&c.o_ar==null&&c.o.some(x=>typeof x==='string'&&/[A-Za-z]{3,}/.test(x))){stats.missing++;stats.byField.o=(stats.byField.o||0)+1;(perFile[f]=perFile[f]||[]).push(id+'.o');}
    }}
}
console.log(JSON.stringify(stats));
console.log(Object.entries(perFile).sort((a,b)=>b[1].length-a[1].length).slice(0,15).map(([f,a])=>f+': '+a.length+' e.g. '+a.slice(0,3)).join('\n'));
