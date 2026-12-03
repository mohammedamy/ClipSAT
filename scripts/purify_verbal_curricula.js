#!/usr/bin/env node
'use strict';
/* Rewrites every English node of content/{qudratv,pgatv}/*.json that still carries Arabic script
   into pure English, using scripts/verbal_en_purified.json (original EN string -> clean EN string).
   Keeps qudratv/pgatv strictly monolingual per language. Idempotent. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const AR = /[\u0600-\u06FF]/;
const map = JSON.parse(fs.readFileSync(path.join(__dirname, 'verbal_en_purified.json'), 'utf8'));
let fixed = 0; const missing = [];
function walk(n) {
  if (Array.isArray(n)) return n.forEach(walk);
  if (!n || typeof n !== 'object') return;
  if (typeof n.en === 'string' && typeof n.ar === 'string') {
    if (AR.test(n.en)) {
      if (map[n.en] && !AR.test(map[n.en])) { n.en = map[n.en]; fixed++; } else missing.push(n.en.slice(0, 60));
    }
    return;
  }
  Object.values(n).forEach(walk);
}
for (const tr of ['qudratv', 'pgatv']) {
  const dir = path.join(ROOT, 'content', tr);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const fp = path.join(dir, f);
    const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
    walk(j);
    fs.writeFileSync(fp, JSON.stringify(j, null, 2) + '\n', 'utf8');
  }
}
console.log(`✅ purify_verbal_curricula: ${fixed} EN nodes cleaned, ${missing.length} unresolved`);
if (missing.length) { console.log(missing.slice(0, 10)); process.exitCode = 1; }
