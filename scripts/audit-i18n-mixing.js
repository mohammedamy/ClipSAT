#!/usr/bin/env node
/* Audit UI string dictionaries for EN/AR parity and script mixing. Usage: node scripts/audit-i18n-mixing.js [--json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, 'src/scripts/modules', f), 'utf8');
const AR = /[\u0600-\u06FF]/, LAT = /[A-Za-z]{3,}/;
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\\\(.*?\\\)|\\\[.*?\\\]|\$[^$]*\$/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\{[a-zA-Z]+\}/g, ' ');
// English dict: grab _strings via instrumented evaluation
let src = read('20c-i18n.js');
const m = src.indexOf('var _strings = {'); const end = src.indexOf('var _pending');
const win = { __CS_AR_STRINGS: null }; const ctx = { window: win, document: {}, localStorage: {} };
let strings = {};
try { vm.runInNewContext(src.slice(m, end) + ';__out=_strings;', ctx); strings = ctx.__out; } catch (e) { console.error('en eval failed', e.message); process.exit(2); }
const arCtx = { window: {}, document: {} };
vm.runInNewContext(read('20e-i18n-ar.js').replace(/window\.i18n\._addStrings/g, 'window.__add'), Object.assign(arCtx, { }));
const ar = (strings.ar) || arCtx.window.__CS_AR_STRINGS || {};
const en = strings.en || {};
const rep = { missingAr: [], extraAr: [], arInEn: [], latinInAr: [], identical: [] };
for (const k of Object.keys(en)) {
  if (!(k in ar)) rep.missingAr.push(k);
  if (AR.test(strip(en[k]))) rep.arInEn.push([k, en[k]]);
}
for (const k of Object.keys(ar)) {
  if (!(k in en)) rep.extraAr.push(k);
  if (typeof ar[k] === 'string') {
    const s = strip(ar[k]);
    if (LAT.test(s) && AR.test(s)) rep.latinInAr.push([k, ar[k]]);
    else if (LAT.test(s) && k in en && ar[k] === en[k]) rep.identical.push([k, ar[k]]);
  }
}
console.log(`en keys ${Object.keys(en).length}, ar keys ${Object.keys(ar).length}`);
for (const [n, v] of Object.entries(rep)) console.log(`${n}: ${v.length}`);
if (process.argv.includes('--json')) fs.writeFileSync(path.join(root, 'artifacts/i18n-mixing.json'), JSON.stringify(rep, null, 1));
else for (const n of ['missingAr', 'arInEn', 'latinInAr']) console.log('\n##', n, '\n' + rep[n].slice(0, 25).map(x => '  ' + (Array.isArray(x) ? x[0] + ' => ' + String(x[1]).slice(0, 80) : x)).join('\n'));
