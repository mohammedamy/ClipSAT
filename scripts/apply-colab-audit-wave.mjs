#!/usr/bin/env node
/**
 * scripts/apply-colab-audit-wave.mjs
 * Safe atomic patch applicator for Colab 134K Deep Audit wave bundles.
 *
 * Usage:
 *   node scripts/apply-colab-audit-wave.mjs <wave-patch.json> [--dry-run] [--regen-pdfs]
 */
'use strict';

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BANK_DIR = path.join(ROOT, 'bank-data');
const CONTENT_DIR = path.join(ROOT, 'content');
const WS_DIR = path.join(ROOT, 'tools', 'worksheet_gen', 'topics');
const DL_DIR = path.join(ROOT, 'public', 'downloads');

const PINNED_BANK_TOTALS = {
  sat: 1605,
  gmat: 1440,
  gmatdi: 1280, gmatvr: 1280,
  satrw: 1280, acter: 1280, estlw: 1280,
  tahphys: 1280, tahchem: 1280, tahbio: 1280,
  est2phys: 1280, est2chem: 1280, est2bio: 1280,
  act2phys: 1280, act2chem: 1280, act2bio: 1280,
  qudratv: 1280, pgatv: 1280,
};

const BANNED_SPAM_RE = /^(?:During engineering benchmarking|Upon inspecting calibration logs|In a structured curriculum checkpoint|From laboratory test records|Under nominal operating assumptions|For a quantitative modeling verification|Per design documentation|In diagnostic telemetry records|Examining system configuration parameters|Reviewing curated problem specifications|From controlled empirical trials|Evaluating technical survey metrics|Across a comparative modeling review|Using independent field measurements|Within an accredited assessment benchmark|Tracking steady analytical conditions|According to certified specification sheets|Considering idealized model parameters|Through experimental audit records|Under calibrated laboratory conditions|During a standardized mastery check|In a controlled quantitative scenario|While verifying operational tolerances|Inspecting recorded boundary metrics|Given project modeling parameters|Tracing the underlying mathematical model|Following formal analytical modeling|In a benchmarked theoretical exercise|Working under verified baseline data),|architectural arch rib|hydroelectric gate|autonomous drone relay|solar concentrator mirror|metro signal beacon|botanical dome truss|offshore buoy rig|cryogenic storage valve|alpine cableway span|tidal turbine blade|\([A-Z0-9]+-G\d+\)/i;

const EN_PREFIX_ON_AR_RE = /^[A-Za-z][^\\]{15,120}:[\s\S]{0,120}[\u0600-\u06FF]/;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const regenPdfs = args.includes('--regen-pdfs');
const patchFile = args.find((a) => !a.startsWith('--'));

if (!patchFile || !fs.existsSync(patchFile)) {
  console.error('Usage: node scripts/apply-colab-audit-wave.mjs <wave-patch.json> [--dry-run] [--regen-pdfs]');
  process.exit(1);
}

const wave = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
const actions = Array.isArray(wave.actions) ? wave.actions : [];
if (!actions.length) {
  console.log('Wave contains 0 actions — nothing to apply.');
  process.exit(0);
}

function checkIncomingTextSafety(item, track, actionLabel) {
  if (!item || typeof item !== 'object') return null;
  const txt = String(item.text || item.q || '');
  if (BANNED_SPAM_RE.test(txt)) {
    return `${actionLabel} rejected: banned spam/synthetic marker in text`;
  }
  if ((track === 'qudrat' || track === 'tahsili') && EN_PREFIX_ON_AR_RE.test(txt)) {
    return `${actionLabel} rejected: English robotic prefix on Arabic stem`;
  }
  return null;
}

function recomputeEducatorHashesPy(tracks) {
  const py = `
import json, os, sys
sys.path.insert(0, os.path.join(${JSON.stringify(ROOT)}, 'scripts', 'quality_engine'))
from verify_bank_sympy import compute_educator_hash
for tr in ${JSON.stringify(tracks)}:
    p = os.path.join(${JSON.stringify(BANK_DIR)}, tr + '.json')
    if not os.path.exists(p): continue
    b = json.load(open(p, encoding='utf-8'))
    changed = False
    for q in b.get('pool') or []:
        if not q.get('sympy_cert') and q.get('educator_review_hash'):
            h = compute_educator_hash(q)
            if q['educator_review_hash'] != h:
                q['educator_review_hash'] = h
                changed = True
    if changed:
        json.dump(b, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
`;
  const r = spawnSync('python3', ['-c', py], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('Failed recomputing educator_review_hash');
}

function nextUniqueId(pool, track) {
  let maxN = 0;
  const existing = new Set();
  for (const q of pool) {
    existing.add(q.id);
    const m = /-(\d+)$/.exec(String(q.id || ''));
    if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
  }
  let cand;
  do {
    maxN++;
    cand = `${track}-${String(maxN).padStart(4, '0')}`;
  } while (existing.has(cand));
  return cand;
}

const backups = new Map();
function backupFile(fp) {
  if (!backups.has(fp) && fs.existsSync(fp)) {
    backups.set(fp, fs.readFileSync(fp));
  }
}
function rollbackAll() {
  for (const [fp, buf] of backups.entries()) {
    fs.writeFileSync(fp, buf);
  }
  console.error('↩ Rolled back all modified files due to gate failure.');
}

const bankCache = new Map();
function getBank(tr) {
  if (!bankCache.has(tr)) {
    const fp = path.join(BANK_DIR, `${tr}.json`);
    if (!fs.existsSync(fp)) throw new Error(`Bank not found: ${tr}`);
    bankCache.set(tr, { fp, data: JSON.parse(fs.readFileSync(fp, 'utf8')), dirty: false });
  }
  return bankCache.get(tr);
}

const wsCache = new Map();
function getWs(tr, file) {
  const key = `${tr}/${file}`;
  if (!wsCache.has(key)) {
    const fp = path.join(WS_DIR, tr, file);
    if (!fs.existsSync(fp)) throw new Error(`Worksheet not found: ${key}`);
    wsCache.set(key, { tr, file, fp, data: JSON.parse(fs.readFileSync(fp, 'utf8')), dirty: false });
  }
  return wsCache.get(key);
}

const psCache = new Map();
function getPs(tr) {
  if (!psCache.has(tr)) {
    const fp = path.join(CONTENT_DIR, tr, '_practice-set.json');
    if (!fs.existsSync(fp)) throw new Error(`Practice set not found: ${tr}`);
    psCache.set(tr, { tr, fp, data: JSON.parse(fs.readFileSync(fp, 'utf8')), dirty: false });
  }
  return psCache.get(tr);
}

function normRawStem(s) {
  return String(s || '').trim().replace(/\s+/g, ' ');
}
function normIntraStem(s) {
  return String(s || '').replace(/\\[()[\]]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

const rawStemOwners = new Map(); // rawStem (len > 25) -> Set("track:id")
const intraStemOwners = new Map(); // `${track}\0${normIntra}` -> Set(id)

function addStemOwner(track, id, text) {
  const rs = normRawStem(text);
  if (rs.length > 25) {
    let s = rawStemOwners.get(rs);
    if (!s) { s = new Set(); rawStemOwners.set(rs, s); }
    s.add(`${track}:${id}`);
  }
  const ns = normIntraStem(text);
  if (ns) {
    const key = `${track}\0${ns}`;
    let s = intraStemOwners.get(key);
    if (!s) { s = new Set(); intraStemOwners.set(key, s); }
    s.add(id);
  }
}

function removeStemOwner(track, id, text) {
  const rs = normRawStem(text);
  if (rs.length > 25) {
    const s = rawStemOwners.get(rs);
    if (s) {
      s.delete(`${track}:${id}`);
      if (!s.size) rawStemOwners.delete(rs);
    }
  }
  const ns = normIntraStem(text);
  if (ns) {
    const key = `${track}\0${ns}`;
    const s = intraStemOwners.get(key);
    if (s) {
      s.delete(id);
      if (!s.size) intraStemOwners.delete(key);
    }
  }
}

function checkStemCollision(track, id, text) {
  const ns = normIntraStem(text);
  if (ns) {
    const owners = intraStemOwners.get(`${track}\0${ns}`);
    if (owners) {
      for (const o of owners) {
        if (o !== id) return `intra-bank stem collision with ${track}:${o}`;
      }
    }
  }
  const rs = normRawStem(text);
  if (rs.length > 25) {
    const owners = rawStemOwners.get(rs);
    if (owners) {
      const selfKey = `${track}:${id}`;
      for (const o of owners) {
        if (o !== selfKey) return `cross-bank stem collision with ${o}`;
      }
    }
  }
  return null;
}

if (fs.existsSync(BANK_DIR)) {
  for (const fn of fs.readdirSync(BANK_DIR).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    const tr = fn.slice(0, -5);
    const data = JSON.parse(fs.readFileSync(path.join(BANK_DIR, fn), 'utf8'));
    for (const q of data.pool || []) {
      addStemOwner(tr, q.id, q.text);
    }
  }
}

function syncDomainMetadata(item, prevDom, nextDom) {
  if (!nextDom || nextDom === prevDom) return;
  if (item.exam_archetype) {
    const ea = String(item.exam_archetype);
    if (prevDom && ea.includes(prevDom)) {
      item.exam_archetype = ea.split(prevDom).join(nextDom);
    } else {
      const dashIdx = ea.indexOf(' — ');
      item.exam_archetype = dashIdx !== -1 ? `${nextDom}${ea.slice(dashIdx)}` : `${nextDom} — Standard Exam Practice`;
    }
  }
  if (item.educational_aim && prevDom && String(item.educational_aim).includes(prevDom)) {
    item.educational_aim = String(item.educational_aim).split(prevDom).join(nextDom);
  }
}

const stats = { kept: 0, modified: 0, retagged: 0, relocated: 0, replaced: 0, deleted: 0, rejected: 0 };
const errors = [];
const affectedBankTracks = new Set();
const affectedWsFiles = [];
const pinnedDeltas = {};

for (let i = 0; i < actions.length; i++) {
  const a = actions[i];
  const scope = a.scope || 'bank';
  const act = String(a.action || 'KEEP').toUpperCase();
  const label = `actions[${i}] (${scope}:${act} ${a.track || ''}/${a.id || a.file || ''})`;

  if (act === 'KEEP') {
    stats.kept++;
    continue;
  }

  try {
    if (scope === 'bank') {
      const bank = getBank(a.track);
      const pool = bank.data.pool;
      const idx = pool.findIndex((q) => q.id === a.id);
      if (idx === -1) throw new Error(`${label}: item id not found`);

      if (act === 'MODIFY') {
        const oldText = pool[idx].text;
        const next = Object.assign({}, pool[idx], a.patch || {});
        const bad = checkIncomingTextSafety(next, a.track, label);
        if (bad) throw new Error(bad);
        if (next.text !== oldText) {
          const col = checkStemCollision(a.track, pool[idx].id, next.text);
          if (col) throw new Error(`${label} rejected: ${col}`);
        }
        if (next.exam_archetype && next.domain && next.domain !== pool[idx].domain && (!a.patch || !a.patch.exam_archetype)) {
          const tier = next.exam_archetype.includes(' — ')
            ? next.exam_archetype.split(' — ').slice(1).join(' — ')
            : (next.exam_archetype.includes(' - ') ? next.exam_archetype.split(' - ').slice(1).join(' - ') : 'Direct Concept & Representation');
          next.exam_archetype = `${next.domain} — ${tier}`;
        }
        if (next.educational_aim && pool[idx].domain && next.domain && next.domain !== pool[idx].domain && (!a.patch || !a.patch.educational_aim)) {
          next.educational_aim = next.educational_aim.replace(pool[idx].domain, next.domain);
        }
        if (next.topic_id && (!next.subskill_id || !String(next.subskill_id).startsWith(`${next.topic_id}-`))) {
          next.subskill_id = `${next.topic_id}-1`;
        }
        removeStemOwner(a.track, pool[idx].id, oldText);
        addStemOwner(a.track, next.id, next.text);
        pool[idx] = next;
        bank.dirty = true;
        affectedBankTracks.add(a.track);
        stats.modified++;
      } else if (act === 'RETAG') {
        const prevDom = pool[idx].domain;
        const nextTid = a.target_topic_id || pool[idx].topic_id;
        const nextDom = a.target_domain || pool[idx].domain;
        if (pool[idx].exam_archetype && nextDom && nextDom !== pool[idx].domain) {
          const tier = pool[idx].exam_archetype.includes(' — ')
            ? pool[idx].exam_archetype.split(' — ').slice(1).join(' — ')
            : (pool[idx].exam_archetype.includes(' - ') ? pool[idx].exam_archetype.split(' - ').slice(1).join(' - ') : 'Direct Concept & Representation');
          pool[idx].exam_archetype = `${nextDom} — ${tier}`;
        }
        if (pool[idx].educational_aim && pool[idx].domain && nextDom && nextDom !== pool[idx].domain) {
          pool[idx].educational_aim = pool[idx].educational_aim.replace(pool[idx].domain, nextDom);
        }
        pool[idx].topic_id = nextTid;
        pool[idx].domain = nextDom;
        syncDomainMetadata(pool[idx], prevDom, nextDom);
        if (!pool[idx].subskill_id || !String(pool[idx].subskill_id).startsWith(`${nextTid}-`)) {
          pool[idx].subskill_id = `${nextTid}-1`;
        }
        bank.dirty = true;
        affectedBankTracks.add(a.track);
        stats.retagged++;
      } else if (act === 'REPLACE') {
        const oldId = pool[idx].id;
        const oldText = pool[idx].text;
        const replacement = Object.assign({}, a.new_item || a.patch || {});
        if (!replacement.id) replacement.id = oldId;
        const bad = checkIncomingTextSafety(replacement, a.track, label);
        if (bad) throw new Error(bad);
        if (replacement.topic_id && (!replacement.subskill_id || !String(replacement.subskill_id).startsWith(`${replacement.topic_id}-`))) {
          replacement.subskill_id = `${replacement.topic_id}-1`;
        }
        removeStemOwner(a.track, oldId, oldText);
        addStemOwner(a.track, replacement.id, replacement.text);
        pool[idx] = replacement;
        bank.dirty = true;
        affectedBankTracks.add(a.track);
        stats.replaced++;
      } else if (act === 'RELOCATE') {
        const tgtTrack = a.target_track;
        if (!tgtTrack || tgtTrack === a.track) throw new Error(`${label}: invalid target_track`);
        const tgtBank = getBank(tgtTrack);
        const oldId = pool[idx].id;
        const oldText = pool[idx].text;
        const prevDom = pool[idx].domain;
        const item = Object.assign({}, pool[idx], a.patch || {});
        const bad = checkIncomingTextSafety(item, tgtTrack, label);
        if (bad) throw new Error(bad);
        item.id = nextUniqueId(tgtBank.data.pool, tgtTrack);
        item.topic_id = a.target_topic_id || item.topic_id;
        const nextRelocDom = a.target_domain || item.domain;
        if (item.exam_archetype && nextRelocDom && nextRelocDom !== item.domain) {
          const tier = item.exam_archetype.includes(' — ')
            ? item.exam_archetype.split(' — ').slice(1).join(' — ')
            : (item.exam_archetype.includes(' - ') ? item.exam_archetype.split(' - ').slice(1).join(' - ') : 'Direct Concept & Representation');
          item.exam_archetype = `${nextRelocDom} — ${tier}`;
        }
        if (item.educational_aim && item.domain && nextRelocDom && nextRelocDom !== item.domain) {
          item.educational_aim = item.educational_aim.replace(item.domain, nextRelocDom);
        }
        item.domain = nextRelocDom;
        syncDomainMetadata(item, prevDom, nextRelocDom);
        item.subskill_id = `${item.topic_id}-1`;
        removeStemOwner(a.track, oldId, oldText);
        addStemOwner(tgtTrack, item.id, item.text);
        pool.splice(idx, 1);
        tgtBank.data.pool.push(item);
        bank.dirty = true;
        tgtBank.dirty = true;
        affectedBankTracks.add(a.track);
        affectedBankTracks.add(tgtTrack);
        pinnedDeltas[a.track] = (pinnedDeltas[a.track] || 0) - 1;
        pinnedDeltas[tgtTrack] = (pinnedDeltas[tgtTrack] || 0) + 1;
        stats.relocated++;
      } else if (act === 'DELETE') {
        removeStemOwner(a.track, pool[idx].id, pool[idx].text);
        pool.splice(idx, 1);
        bank.dirty = true;
        affectedBankTracks.add(a.track);
        pinnedDeltas[a.track] = (pinnedDeltas[a.track] || 0) - 1;
        stats.deleted++;
      } else {
        throw new Error(`${label}: unsupported action`);
      }
    } else if (scope === 'worksheet') {
      const ws = getWs(a.track, a.file);
      const secIdx = Number.isInteger(a.section_index) ? a.section_index : 0;
      const qIdx = Number(a.question_index);
      const sec = ws.data.sections && ws.data.sections[secIdx];
      if (!sec || !Array.isArray(sec.questions) || qIdx < 0 || qIdx >= sec.questions.length) {
        throw new Error(`${label}: invalid section/question index`);
      }
      if (act === 'DELETE') {
        sec.questions.splice(qIdx, 1);
        ws.dirty = true;
        stats.deleted++;
      } else if (act === 'MODIFY' || act === 'REPLACE') {
        const next = act === 'REPLACE'
          ? Object.assign({}, a.new_item || a.patch || {})
          : Object.assign({}, sec.questions[qIdx], a.patch || {});
        const bad = checkIncomingTextSafety(next, a.track, label);
        if (bad) throw new Error(bad);
        sec.questions[qIdx] = next;
        ws.dirty = true;
        if (act === 'REPLACE') stats.replaced++;
        else stats.modified++;
      } else {
        throw new Error(`${label}: unsupported worksheet action`);
      }
    } else if (scope === 'practice_set') {
      const ps = getPs(a.track);
      const list = Array.isArray(ps.data) ? ps.data : (ps.data.items || ps.data.questions);
      const idx = Number.isInteger(a.question_index) ? a.question_index : list.findIndex((q) => q.id === a.id);
      if (idx < 0 || idx >= list.length) throw new Error(`${label}: practice-set item not found`);
      if (act === 'DELETE') {
        list.splice(idx, 1);
        ps.dirty = true;
        stats.deleted++;
      } else if (act === 'MODIFY' || act === 'REPLACE') {
        const next = act === 'REPLACE'
          ? Object.assign({}, a.new_item || a.patch || {})
          : Object.assign({}, list[idx], a.patch || {});
        const bad = checkIncomingTextSafety(next, a.track, label);
        if (bad) throw new Error(bad);
        list[idx] = next;
        ps.dirty = true;
        if (act === 'REPLACE') stats.replaced++;
        else stats.modified++;
      }
    } else if (scope === 'lesson') {
      const chPath = path.join(CONTENT_DIR, a.track, `${a.chapter || a.file}.json`);
      if (!fs.existsSync(chPath)) throw new Error(`${label}: chapter JSON not found`);
      backupFile(chPath);
      const ch = JSON.parse(fs.readFileSync(chPath, 'utf8'));
      const blocks = (ch.content && ch.content.blocks) || [];
      const bIdx = Number(a.block_index);
      if (!Number.isInteger(bIdx) || bIdx < 0 || bIdx >= blocks.length) throw new Error(`${label}: invalid block_index`);
      if (act === 'MODIFY' || act === 'REPLACE') {
        blocks[bIdx] = act === 'REPLACE'
          ? Object.assign({}, a.new_item || a.patch || {})
          : Object.assign({}, blocks[bIdx], a.patch || {});
        if (!dryRun) fs.writeFileSync(chPath, JSON.stringify(ch, null, 2) + '\n', 'utf8');
        if (act === 'REPLACE') stats.replaced++;
        else stats.modified++;
      }
    } else {
      throw new Error(`${label}: unsupported scope "${scope}"`);
    }
  } catch (err) {
    stats.rejected++;
    errors.push(err.message);
  }
}

// Enforce pinned bank pool size invariance
for (const [tr, expected] of Object.entries(PINNED_BANK_TOTALS)) {
  if (!bankCache.has(tr)) continue;
  const actual = bankCache.get(tr).data.pool.length;
  if (actual !== expected) {
    console.error(`❌ Pinned bank size violation for ${tr}: got ${actual}, expected ${expected} (delta=${pinnedDeltas[tr] || 0}).`);
    process.exit(1);
  }
}

if (dryRun) {
  console.log(`[DRY-RUN] Wave "${wave.wave_id || path.basename(patchFile)}" summary:`, stats);
  if (errors.length) {
    console.error(`Rejected (${errors.length}):`);
    for (const e of errors.slice(0, 20)) console.error(`  - ${e}`);
    process.exit(1);
  }
  process.exit(0);
}

// Write changes with backups
for (const bank of bankCache.values()) {
  if (!bank.dirty) continue;
  backupFile(bank.fp);
  fs.writeFileSync(bank.fp, JSON.stringify(bank.data, null, 2) + '\n', 'utf8');
}
for (const ws of wsCache.values()) {
  if (!ws.dirty) continue;
  backupFile(ws.fp);
  fs.writeFileSync(ws.fp, JSON.stringify(ws.data, null, 2) + '\n', 'utf8');
  affectedWsFiles.push(ws);
}
for (const ps of psCache.values()) {
  if (!ps.dirty) continue;
  backupFile(ps.fp);
  fs.writeFileSync(ps.fp, JSON.stringify(ps.data, null, 2) + '\n', 'utf8');
}

try {
  const trackList = [...affectedBankTracks].sort();
  if (trackList.length) {
    recomputeEducatorHashesPy(trackList);
    const gates = [
      ['node', ['scripts/validate-banks.js', ...trackList]],
      ['node', ['scripts/validate-katex-strict.js']],
      ['node', ['scripts/ci/audit-placement-and-routing.mjs']],
      ...trackList.map((tr) => ['python3', ['scripts/quality_engine/audit_bank_integrity.py', '--track', tr]]),
      ...trackList.map((tr) => ['python3', ['scripts/quality_engine/verify_bank_sympy.py', '--track', tr]]),
    ];
    for (const [cmd, cmdArgs] of gates) {
      const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: 'inherit' });
      if (r.status !== 0) throw new Error(`Gate failed: ${cmd} ${cmdArgs.join(' ')}`);
    }
  }
  if (regenPdfs && affectedWsFiles.length) {
    for (const ws of affectedWsFiles) {
      const outDir = path.join(DL_DIR, ws.tr);
      fs.mkdirSync(outDir, { recursive: true });
      const r = spawnSync('python3', ['tools/worksheet_gen/generate.py', ws.fp, '--out', outDir], { cwd: ROOT, stdio: 'inherit' });
      if (r.status !== 0) throw new Error(`PDF regeneration failed for ${ws.tr}/${ws.file}`);
    }
  }
} catch (err) {
  console.error(`❌ ${err.message}`);
  rollbackAll();
  process.exit(1);
}

console.log(`✅ Applied wave "${wave.wave_id || path.basename(patchFile)}":`, stats);
if (errors.length) {
  console.warn(`⚠ ${errors.length} action(s) rejected safely:`);
  for (const e of errors.slice(0, 20)) console.warn(`  - ${e}`);
}
