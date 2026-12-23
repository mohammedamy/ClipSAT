#!/usr/bin/env node
/**
 * scripts/ci/audit-placement-and-routing.mjs
 * Permanent CI Gate: Enforces 100% alignment between content chapters, question banks,
 * examSpecs, ClipSATBlueprints, CBT PAPERS, and static build / worksheet routing.
 *
 * Flags:
 *   --corpus-report   Compute full 60-track corpus quality & placement metrics
 *   --json            Output corpus report as JSON (implies --corpus-report)
 *   --strict-corpus   Fail non-zero if any corpus-level hygiene/leak/syllabus defect remains
 */
'use strict';

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const BANK_DIR = path.join(ROOT, 'bank-data');
const WS_DIR = path.join(ROOT, 'tools', 'worksheet_gen', 'topics');
const DL_DIR = path.join(ROOT, 'public', 'downloads');
const IX_DIR = path.join(ROOT, 'src', 'scripts', 'ix-data');

const args = process.argv.slice(2);
const wantJson = args.includes('--json');
const wantReport = args.includes('--corpus-report') || wantJson;
const strictCorpus = args.includes('--strict-corpus');

const LEAD29_RE = /^(?:During engineering benchmarking|Upon inspecting calibration logs|In a structured curriculum checkpoint|From laboratory test records|Under nominal operating assumptions|For a quantitative modeling verification|Per design documentation|In diagnostic telemetry records|Examining system configuration parameters|Reviewing curated problem specifications|From controlled empirical trials|Evaluating technical survey metrics|Across a comparative modeling review|Using independent field measurements|Within an accredited assessment benchmark|Tracking steady analytical conditions|According to certified specification sheets|Considering idealized model parameters|Through experimental audit records|Under calibrated laboratory conditions|During a standardized mastery check|In a controlled quantitative scenario|While verifying operational tolerances|Inspecting recorded boundary metrics|Given project modeling parameters|Tracing the underlying mathematical model|Following formal analytical modeling|In a benchmarked theoretical exercise|Working under verified baseline data),/i;
const SCENARIOS37_RE = /architectural arch rib|hydroelectric gate|autonomous drone relay|solar concentrator mirror|metro signal beacon|botanical dome truss|offshore buoy rig|cryogenic storage valve|alpine cableway span|tidal turbine blade|rail switchgear relay|geothermal heat exchange|semiconductor wafer bath|port gantry winch|irrigation sluice weir|telemetry ground dish|ceramic kiln conveyor|maritime ballast pump|wind-tunnel pitot mast|municipal water tower|battery pack BMS cell|elevator counterweight|greenhouse mist manifold|quarry crusher flywheel|satellite gimbal strut|medical centrifuge rotor|subway venturi duct|harbour radar mast|auditorium beam array|freight container crane|alloy tensile specimen/i;
const SYNTH_FIG_RE = /\([A-Z0-9]+-G\d+\)|\[[A-Z0-9]+-[A-Z0-9-]+\]/;
const EN_ON_AR_RE = /^(?:During engineering benchmarking|Upon inspecting calibration logs|In a structured curriculum checkpoint|From laboratory test records|Under nominal operating assumptions|For a quantitative modeling verification|Per design documentation|In diagnostic telemetry records|Examining system configuration parameters|Reviewing curated problem specifications|From controlled empirical trials|Evaluating technical survey metrics|Across a comparative modeling review|Using independent field measurements|Within an accredited assessment benchmark|Tracking steady analytical conditions|According to certified specification sheets|Considering idealized model parameters|Through experimental audit records|Under calibrated laboratory conditions|During a standardized mastery check|In a controlled quantitative scenario|While verifying operational tolerances|Inspecting recorded boundary metrics|Given project modeling parameters|Tracing the underlying mathematical model|Following formal analytical modeling|In a benchmarked theoretical exercise|Working under verified baseline data|[A-Za-z][^\\]{15,120}:)[\s\S]{0,180}[\u0600-\u06FF]/;
const FOUR_SUBINT_RE = /four-subinterval|From the graphical features displayed in the/i;

const INTEGRAL_RE = /\\int\b|antiderivative|riemann sum|indefinite integral|definite integral|integration by parts/i;
const DERIV_RE = /\\frac\{d[a-z]?\}\{dx\}|d\/dx|derivative of|differentiate|l'h[oô]pital|maclaurin|taylor series/i;
const LOG_RE = /\\log_|\\ln\(|logarithm/i;
const STAT_HYP_RE = /hypothesis test|p-value|significance level|null hypothesis|chi-square|poisson distribution|normal distribution|z-score|confidence interval/i;
const COMPLEX_RE = /argand|de moivre|complex conjugate|imaginary part|modulus of z|\\arg\(z\)/i;

const NON_CALC_TRACKS = new Set(['sat', 'algebra', 'alg2', 'geo', 'precalc', 'qudrat', 'act', 'est', 'igcse', 'edexcel', 'gmat', 'pgat', 'appc']);
const NO_DERIV_TRACKS = new Set(['sat', 'algebra', 'alg2', 'geo', 'precalc', 'qudrat', 'act', 'est', 'gmat', 'pgat']);
const NO_LOG_TRACKS = new Set(['sat', 'geo', 'algebra']);

function normStem(s) {
  return String(s || '').replace(/\\[()[\]]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}
function normDom(s) {
  return String(s || '').toLowerCase().replace(/[-_]+/g, ' ');
}

function walkFiles(dir, pred, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(p, pred, out);
    else if (pred(p, ent.name)) out.push(p);
  }
  return out;
}

const routingErrors = [];

// Load all banks
const banks = {};
const bankDomains = {};
const bankTopics = {};
for (const fn of fs.readdirSync(BANK_DIR).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  const tr = fn.slice(0, -5);
  const data = JSON.parse(fs.readFileSync(path.join(BANK_DIR, fn), 'utf8'));
  const pool = Array.isArray(data.pool) ? data.pool : [];
  banks[tr] = pool;
  bankDomains[tr] = new Set(pool.map((q) => q.domain).filter(Boolean));
  bankTopics[tr] = new Set(pool.map((q) => q.topic_id).filter(Boolean));
}

// 1 & 2: Chapter quizWidget.domains, missing exact topic_id for non-overview chapters, orphan topic_ids in bank
const trackSet = fs.readdirSync(CONTENT_DIR)
  .filter((d) => fs.statSync(path.join(CONTENT_DIR, d)).isDirectory() && banks[d])
  .sort();

for (const tr of trackSet) {
  const metaPath = path.join(CONTENT_DIR, tr, '_meta.json');
  if (!fs.existsSync(metaPath)) continue;
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const chOrder = Array.isArray(meta.chapterOrder) ? meta.chapterOrder : [];
  const chOrderSet = new Set(chOrder);

  // Check orphan topic_ids in bank
  const orphans = new Map();
  for (const q of banks[tr]) {
    const tid = q.topic_id;
    if (!tid || !chOrderSet.has(tid)) {
      orphans.set(tid || '(missing)', (orphans.get(tid || '(missing)') || 0) + 1);
    }
  }
  for (const [tid, cnt] of orphans) {
    routingErrors.push(`ORPHAN_TOPIC_ID [${tr}]: ${cnt} bank items have topic_id="${tid}" not in _meta.json chapterOrder`);
  }

  for (const slug of chOrder) {
    const cp = path.join(CONTENT_DIR, tr, `${slug}.json`);
    if (!fs.existsSync(cp)) continue;
    const ch = JSON.parse(fs.readFileSync(cp, 'utf8'));
    const cid = ch.id || slug;
    const qw = ch.quizWidget || {};
    if (qw.enabled === false) continue;

    const qdoms = Array.isArray(qw.domains) ? qw.domains.filter(Boolean) : [];
    for (const d of qdoms) {
      if (!bankDomains[tr].has(d)) {
        routingErrors.push(`CHAPTER_MISSING_DOMAIN [${tr}/${cid}]: quizWidget.domains includes nonexistent "${d}"`);
      }
    }
    const isOverview = /(?:-about|-overview)$/.test(cid) || qw.allowAlias === true;
    if (!bankTopics[tr].has(cid)) {
      if (!isOverview || qdoms.length === 0) {
        routingErrors.push(`CHAPTER_MISSING_TOPIC_ID [${tr}/${cid}]: no bank items with topic_id="${cid}"`);
      }
    }
  }
}

// 3 & 4: examSpecs (02b-bank-exam.js) and ClipSATBlueprints (05c-exam-blueprints.js)
const win = {
  location: { pathname: '/' },
  document: { body: { classList: { remove() {}, add() {} } }, querySelectorAll() { return []; } },
};
const src02b = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02b-bank-exam.js'), 'utf8');
const src05c = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05c-exam-blueprints.js'), 'utf8');
vm.runInNewContext(src02b, { window: win, document: win.document, console, Math, Date, Set, Map, Array, Object, String, Number, RegExp, JSON, Promise });
vm.runInNewContext(src05c, { window: win, document: win.document, console, Math, Date, Set, Map, Array, Object, String, Number, RegExp, JSON, Promise });

for (const [specId, spec] of Object.entries(win.examSpecs || {})) {
  const tr = spec.bankId || specId;
  const bd = bankDomains[tr];
  if (!bd) {
    routingErrors.push(`EXAMSPEC_MISSING_BANK [${specId}]: bankId="${tr}" not found`);
    continue;
  }
  for (const sec of spec.sections || []) {
    for (const d of sec.domains || []) {
      if (!bd.has(d)) routingErrors.push(`EXAMSPEC_SEC_MISSING_DOMAIN [${specId}/${tr}]: "${d}"`);
    }
    for (const p of sec.parts || []) {
      for (const d of p.domains || []) {
        if (!bd.has(d)) routingErrors.push(`EXAMSPEC_PART_MISSING_DOMAIN [${specId}/${tr}]: "${d}"`);
      }
    }
  }
}

for (const [bpId, bp] of Object.entries(win.ClipSATBlueprints || {})) {
  if (!bp || !Array.isArray(bp.topics)) continue;
  for (const t of bp.topics) {
    for (const ref of t.bank || []) {
      const m = /^([a-z0-9]+):(.*)$/.exec(ref);
      const tr = m ? m[1] : bpId;
      const dom = m ? m[2] : ref;
      if (!bankDomains[tr] || !bankDomains[tr].has(dom)) {
        routingErrors.push(`BLUEPRINT_MISSING_REF [${bpId}/${t.name}]: "${ref}"`);
      }
    }
  }
}

// 5: 17-mock-exam-mode.js PAPERS domain + topic_id match (strict, no stem prose)
const src17 = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '17-mock-exam-mode.js'), 'utf8');
const papersMatch = src17.match(/var PAPERS = (\{[\s\S]*?\n  \});/);
if (!papersMatch) {
  routingErrors.push('CBT_PAPERS_PARSE_ERROR: Could not parse var PAPERS from 17-mock-exam-mode.js');
} else {
  const papersMap = vm.runInNewContext(`(${papersMatch[1]})`);
  const checkPaper = (tr, paper, label) => {
    if (Array.isArray(paper.subSections)) {
      paper.subSections.forEach((sub, i) => checkPaper(tr, sub, `${label} > ${sub.sectionTitle || i}`));
      return;
    }
    const bId = paper.bankId || tr;
    let base = banks[bId] || [];
    if (!base.length) {
      routingErrors.push(`CBT_MISSING_BANK [${tr}/${label}]: "${bId}"`);
      return;
    }
    if (paper.calc === false) base = base.filter((q) => q.calc === false);
    if (paper.subtrackFilter) {
      const sf = base.filter((q) => q.subtrack === paper.subtrackFilter);
      if (sf.length) base = sf;
    }
    if (Array.isArray(paper.domains) && paper.domains.length) {
      const normFilters = paper.domains.map(normDom);
      const matched = base.filter((q) => {
        const hay = normDom(`${q.domain || ''} ${q.topic_id || ''}`);
        return normFilters.some((f) => hay.includes(f));
      });
      if (matched.length < (paper.qCount || 10)) {
        routingErrors.push(`CBT_DOMAIN_LOW_MATCH [${tr}/${label}]: matched=${matched.length} < need=${paper.qCount}`);
      }
    }
  };
  for (const [tr, list] of Object.entries(papersMap)) {
    for (const p of list || []) checkPaper(tr, p, p.name || tr);
  }
}

// 6: Forbidden cross-track & arbitrary slice fallbacks
const src05d = fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05d-blueprint-assembler.js'), 'utf8');
if (/\botherTracks\b/.test(src05d)) {
  routingErrors.push('FORBIDDEN_FALLBACK [05d-blueprint-assembler.js]: contains cross-track otherTracks fallback');
}
const srcBuild = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
if (/canonicalTopics\.slice\(\s*0\s*,\s*2\s*\)/.test(srcBuild)) {
  routingErrors.push('FORBIDDEN_FALLBACK [build.js]: contains canonicalTopics.slice(0, 2) arbitrary alias fallback');
}
if (/q\.text\s*\|\|\s*q\.q\s*\|\|\s*['"]['"]\)\)\.toLowerCase\(\)/.test(src17.match(/function _drawPaperPool[\s\S]*?\n  \}/)?.[0] || '')) {
  routingErrors.push('FORBIDDEN_FALLBACK [17-mock-exam-mode.js]: _drawPaperPool filters domains against stem prose');
}

// 7: Zero stray .ipynb files under public/downloads/
const strayNotebooks = walkFiles(DL_DIR, (p) => p.endsWith('.ipynb'));
for (const nb of strayNotebooks) {
  routingErrors.push(`STRAY_NOTEBOOK: ${path.relative(ROOT, nb)} must not reside inside public/downloads/`);
}

// Optional full 60-track corpus report
let corpusReport = null;
if (wantReport || strictCorpus) {
  const wsStemMap = new Map();
  const wsByTrack = {};
  for (const tr of trackSet) wsByTrack[tr] = { files: 0, items: 0, crossTrackLeaks: 0, crossUnitLeaks: 0 };

  if (fs.existsSync(WS_DIR)) {
    for (const tr of fs.readdirSync(WS_DIR).sort()) {
      const tdir = path.join(WS_DIR, tr);
      if (!fs.statSync(tdir).isDirectory()) continue;
      if (!wsByTrack[tr]) wsByTrack[tr] = { files: 0, items: 0, crossTrackLeaks: 0, crossUnitLeaks: 0 };
      for (const fn of fs.readdirSync(tdir).filter((f) => f.endsWith('.json')).sort()) {
        wsByTrack[tr].files++;
        const ws = JSON.parse(fs.readFileSync(path.join(tdir, fn), 'utf8'));
        for (const s of ws.sections || []) {
          for (const q of s.questions || []) {
            wsByTrack[tr].items++;
            const ns = normStem(q.q || q.text || '');
            if (ns.length > 25) {
              if (!wsStemMap.has(ns)) wsStemMap.set(ns, []);
              wsStemMap.get(ns).push({ tr, fn });
            }
          }
        }
      }
    }
  }
  for (const occs of wsStemMap.values()) {
    if (occs.length <= 1) continue;
    const distinctTracks = new Set(occs.map((o) => o.tr));
    if (distinctTracks.size > 1) {
      for (const o of occs) wsByTrack[o.tr].crossTrackLeaks++;
    } else {
      const distinctFiles = new Set(occs.map((o) => o.fn));
      if (distinctFiles.size > 1) {
        for (const o of occs) wsByTrack[o.tr].crossUnitLeaks++;
      }
    }
  }

  const tracks = [];
  const totals = {
    bankItems: 0,
    worksheetFiles: 0,
    worksheetItems: 0,
    practiceSetItems: 0,
    lessonBlocks: 0,
    ixItems: 0,
    lead29Spam: 0,
    scenarios37Spam: 0,
    syntheticFigCodes: 0,
    enPrefixOnAr: 0,
    fourSubintervalSpam: 0,
    crossTrackWsLeaks: 0,
    crossUnitWsLeaks: 0,
    syllabusContradictions: 0,
  };

  for (const tr of trackSet) {
    const pool = banks[tr] || [];
    let lead29 = 0, scen37 = 0, synthFig = 0, enOnAr = 0, fourSub = 0, sylBad = 0;
    for (const q of pool) {
      const txt = q.text || '';
      const tid = (q.topic_id || '').toLowerCase();
      const dom = (q.domain || '').toLowerCase();
      const ctx = `${tr} ${tid} ${dom}`;
      if (LEAD29_RE.test(txt)) lead29++;
      if (SCENARIOS37_RE.test(txt)) scen37++;
      if (SYNTH_FIG_RE.test(txt)) synthFig++;
      if ((tr === 'qudrat' || tr === 'tahsili') && EN_ON_AR_RE.test(txt)) enOnAr++;
      if (FOUR_SUBINT_RE.test(txt)) fourSub++;

      let isBad = false;
      if (INTEGRAL_RE.test(txt) && NON_CALC_TRACKS.has(tr)) isBad = true;
      else if (DERIV_RE.test(txt) && NO_DERIV_TRACKS.has(tr)) isBad = true;
      else if (LOG_RE.test(txt) && NO_LOG_TRACKS.has(tr)) isBad = true;
      else if (STAT_HYP_RE.test(txt) && !/stat|prob|dist|hyp|sampl|infer|data|norm|pois|binom|chi|reg|about|overview|review|exam|test|model|bio|apbio|a2bio|gmatdi|mathai|psda|mixed|general/.test(ctx)) isBad = true;
      else if (COMPLEX_RE.test(txt) && /stat|prob|hyp|pois|norm|sampl|geom|trig|vec|diff|integ|num|seq|ser|fun|mod|calc|kinem|force/.test(tid) && !/complex|polar|argand|about|overview/.test(tid)) isBad = true;
      if (isBad) sylBad++;
    }

    // Practice set items
    let practiceSetItems = 0;
    const psPath = path.join(CONTENT_DIR, tr, '_practice-set.json');
    if (fs.existsSync(psPath)) {
      const ps = JSON.parse(fs.readFileSync(psPath, 'utf8'));
      const items = Array.isArray(ps) ? ps : (ps.items || ps.questions || []);
      practiceSetItems = items.length;
    }

    // Lesson workedExampleCard / practiceProblem blocks
    let lessonBlocks = 0;
    const meta = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, tr, '_meta.json'), 'utf8'));
    for (const slug of meta.chapterOrder || []) {
      const cp = path.join(CONTENT_DIR, tr, `${slug}.json`);
      if (!fs.existsSync(cp)) continue;
      const ch = JSON.parse(fs.readFileSync(cp, 'utf8'));
      for (const b of (ch.content && ch.content.blocks) || []) {
        if (b && (b.kind === 'workedExampleCard' || b.kind === 'practiceProblem')) lessonBlocks++;
      }
    }

    // Interactive activity items (count exact entry objects in src/scripts/ix-data/{tr}.js)
    let ixItems = 0;
    const ixPath = path.join(IX_DIR, `${tr}.js`);
    if (fs.existsSync(ixPath)) {
      const ixSrc = fs.readFileSync(ixPath, 'utf8');
      ixItems = (ixSrc.match(/"t"\s*:/g) || []).length;
    }

    const ws = wsByTrack[tr] || { files: 0, items: 0, crossTrackLeaks: 0, crossUnitLeaks: 0 };
    const wsLeaks = ws.crossTrackLeaks + ws.crossUnitLeaks;
    const issueScore = lead29 + scen37 + synthFig + enOnAr + fourSub + wsLeaks + sylBad;

    const row = {
      track: tr,
      bankItems: pool.length,
      worksheetFiles: ws.files,
      worksheetItems: ws.items,
      practiceSetItems,
      lessonBlocks,
      ixItems,
      totalItems: pool.length + ws.items + practiceSetItems + lessonBlocks + ixItems,
      lead29Spam: lead29,
      scenarios37Spam: scen37,
      syntheticFigCodes: synthFig,
      enPrefixOnAr: enOnAr,
      fourSubintervalSpam: fourSub,
      crossTrackWsLeaks: ws.crossTrackLeaks,
      crossUnitWsLeaks: ws.crossUnitLeaks,
      wsLeaks,
      syllabusContradictions: sylBad,
      issueScore,
    };
    tracks.push(row);

    totals.bankItems += row.bankItems;
    totals.worksheetFiles += row.worksheetFiles;
    totals.worksheetItems += row.worksheetItems;
    totals.practiceSetItems += row.practiceSetItems;
    totals.lessonBlocks += row.lessonBlocks;
    totals.ixItems += row.ixItems;
    totals.lead29Spam += lead29;
    totals.scenarios37Spam += scen37;
    totals.syntheticFigCodes += synthFig;
    totals.enPrefixOnAr += enOnAr;
    totals.fourSubintervalSpam += fourSub;
    totals.crossTrackWsLeaks += ws.crossTrackLeaks;
    totals.crossUnitWsLeaks += ws.crossUnitLeaks;
    totals.syllabusContradictions += sylBad;
  }

  tracks.sort((a, b) => b.issueScore - a.issueScore || a.track.localeCompare(b.track));
  corpusReport = {
    generatedAt: new Date().toISOString(),
    routingErrors,
    totals,
    tracks,
  };
}

if (wantJson) {
  console.log(JSON.stringify(corpusReport, null, 2));
} else {
  if (routingErrors.length) {
    console.error(`❌ Routing & Placement Gate FAILED (${routingErrors.length} error(s)):`);
    for (const e of routingErrors.slice(0, 50)) console.error(`  - ${e}`);
  } else {
    console.log(`✅ Routing & Placement Gate PASSED across ${trackSet.length} tracks (0 chapter/domain/examSpec/blueprint/CBT/fallback/notebook errors).`);
  }
  if (corpusReport) {
    const t = corpusReport.totals;
    console.log('\n── Corpus Quality Snapshot (60 Tracks) ──');
    console.log(`  Bank items: ${t.bankItems} | Worksheet items: ${t.worksheetItems} (${t.worksheetFiles} files) | Practice-set: ${t.practiceSetItems} | Lesson blocks: ${t.lessonBlocks} | IX items: ${t.ixItems}`);
    console.log(`  LEAD_29 spam: ${t.lead29Spam} | SCENARIOS_37: ${t.scenarios37Spam} | Synth fig codes: ${t.syntheticFigCodes} | EN-on-AR: ${t.enPrefixOnAr} | 4-subint: ${t.fourSubintervalSpam}`);
    console.log(`  Worksheet leaks: cross-track=${t.crossTrackWsLeaks}, cross-unit=${t.crossUnitWsLeaks} | Syllabus contradictions: ${t.syllabusContradictions}`);
    console.log('\n  Top 10 priority tracks:');
    for (const r of corpusReport.tracks.slice(0, 10)) {
      console.log(`    ${r.track.padEnd(10)} score=${String(r.issueScore).padStart(4)} (lead29=${r.lead29Spam}, scen37=${r.scenarios37Spam}, fig=${r.syntheticFigCodes}, enAR=${r.enPrefixOnAr}, ws=${r.wsLeaks}, syl=${r.syllabusContradictions})`);
    }
  }
}

if (routingErrors.length) process.exit(1);
if (strictCorpus && corpusReport) {
  const t = corpusReport.totals;
  const remaining = t.lead29Spam + t.scenarios37Spam + t.syntheticFigCodes + t.enPrefixOnAr + t.fourSubintervalSpam + t.crossTrackWsLeaks + t.crossUnitWsLeaks + t.syllabusContradictions;
  if (remaining > 0) {
    console.error(`❌ --strict-corpus FAILED: ${remaining} corpus-level issue(s) remain.`);
    process.exit(1);
  }
}
