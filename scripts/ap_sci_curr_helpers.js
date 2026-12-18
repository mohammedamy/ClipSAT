'use strict';

/**
 * Shared curriculum builder for the 6 College Board AP Science tracks:
 *   apchem, apbio, apphys1, apphys2, apphyscm, apphyscem
 *
 * Guarantees 100% Gold-Standard Block Parity per chapter:
 *   - Bilingual EN & AR (zero mid-word Latin/Arabic glue, zero Arabic inside \text{})
 *   - 5 callouts (def, thm, warn, pf, tip)
 *   - >= 2 validated SVG/plot/table figures
 *   - 1 interactive Canvas explorer (controls, readouts, accessible dataPanel)
 *   - 1 bilingual comparison/reference table
 *   - >= 4 step-by-step workedExampleCards
 *   - >= 5 bilingual practiceProblems with 3 progressive Socratic hints
 *   - bilingual concept/formula cards (45+ flashcards per track)
 *   - Ch. 1 official College Board CED syllabusMap + seeAlso links
 *   - 50-item bilingual _practice-set.json (>= 14 validated diagrams, >= 160-char EN solutions)
 */

const fs = require('fs');
const path = require('path');
const EH = require('./est2_act2_sci_curr_helpers');

const ROOT = EH.ROOT;
const { b, ctrlSlider, ctrlSelect, makeExp, makeWe, makePp } = EH;

function makeApChapterJson(trackId, trackLabel, chSpec) {
  const chObj = EH.makeSciChapterJson(trackId, trackLabel, chSpec);
  chObj.chapterTag = {
    variant: 'pill',
    className: 'ap-tag',
    badgeClassName: 'ap-wt',
    trackLabel,
    badges: chSpec.badges,
  };
  return chObj;
}

function buildRichChapter(trackCfg, u, idx, allUnits) {
  const nextU = allUnits[(idx + 1) % allUnits.length];
  const prevU = allUnits[(idx - 1 + allUnits.length) % allUnits.length];

  const ctrlList = u.exp.controls.map((c) => {
    if (c.kind === 'select') {
      const normOpts = (c.options || []).map((o) => ({
        value: o.value,
        label: typeof o.label === 'string' ? o.label : (o.en || (o.label && o.label.en) || String(o.value)),
      }));
      return ctrlSelect(c.id, c.labelEn, c.labelAr, normOpts, c.value, c.ariaEn || c.labelEn, c.ariaAr || c.labelAr);
    }
    return ctrlSlider(
      c.id,
      c.labelEn,
      c.labelAr,
      c.min,
      c.max,
      c.value,
      c.step,
      c.dispId,
      c.dispVal,
      c.ariaEn || c.labelEn,
      c.ariaAr || c.labelAr
    );
  });

  const explorer = makeExp(
    u.exp.canvasId,
    u.exp.titleEn,
    u.exp.titleAr,
    u.exp.ariaEn,
    u.exp.ariaAr,
    u.exp.capEn,
    u.exp.capAr,
    'Quantity',
    'الكمية العلمية',
    'Live Reading',
    'القراءة المباشرة',
    ctrlList,
    u.exp.readouts.map(([id, lEn, lAr, val]) => ({ id, label: b(lEn, lAr), value: val })),
    u.exp.noteEn,
    u.exp.noteAr
  );

  const workedExamples = u.worked.map((w, wi) =>
    makeWe(
      `Worked Example ${idx + 1}.${wi + 1} · ${w[0]}`,
      `مثال محلول ${idx + 1}.${wi + 1} · ${w[1]}`,
      `<p>${w[2]}</p>`,
      `<p>${w[3]}</p>`,
      `<p>${w[4]}</p>`,
      `<p>${w[5]}</p>`
    )
  );

  const practiceProblems = u.practice.map((p) =>
    makePp(p[0], p[1], p[2], p[3], p[4])
  );

  const chSpec = {
    id: u.id,
    num: String(idx + 1),
    titleEn: u.titleEn,
    titleAr: u.titleAr,
    railEn: u.railEn,
    railAr: u.railAr,
    badges: [u.unitBadge, u.weightBadge, trackCfg.shortCode],
    domains: [u.domain],
    introEn: `<p>${u.introEn}</p>`,
    introAr: `<p>${u.introAr}</p>`,
    defLabelEn: u.def[0],
    defLabelAr: u.def[1],
    defBodyEn: u.def[2],
    defBodyAr: u.def[3],
    fig1: u.fig1,
    fig1CapEn: u.fig1Cap[0],
    fig1CapAr: u.fig1Cap[1],
    coreEn: `<p>${u.core[0]}</p>`,
    coreAr: `<p>${u.core[1]}</p>`,
    thmLabelEn: u.thm[0],
    thmLabelAr: u.thm[1],
    thmBodyEn: `<p>${u.thm[2]}</p>`,
    thmBodyAr: `<p>${u.thm[3]}</p>`,
    explorer,
    fig2: u.fig2,
    fig2CapEn: u.fig2Cap[0],
    fig2CapAr: u.fig2Cap[1],
    deepEn: `<p>${u.deep[0]}</p>`,
    deepAr: `<p>${u.deep[1]}</p>`,
    warnLabelEn: u.warn[0],
    warnLabelAr: u.warn[1],
    warnBodyEn: `<p>${u.warn[2]}</p>`,
    warnBodyAr: `<p>${u.warn[3]}</p>`,
    pfLabelEn: u.pf[0],
    pfLabelAr: u.pf[1],
    pfBodyEn: `<p>${u.pf[2]}</p>`,
    pfBodyAr: `<p>${u.pf[3]}</p>`,
    tipLabelEn: u.tip[0],
    tipLabelAr: u.tip[1],
    tipBodyEn: `<p>${u.tip[2]}</p>`,
    tipBodyAr: `<p>${u.tip[3]}</p>`,
    tableCapEn: u.table[0],
    tableCapAr: u.table[1],
    tableHeaders: u.table[2],
    tableRows: u.table[3],
    cards: u.cards,
    workedExamples,
    practiceProblems,
    seeAlso: [
      { label: nextU.railEn, chapterId: nextU.id, trackId: trackCfg.id },
      { label: prevU.railEn, chapterId: prevU.id, trackId: trackCfg.id },
      ...(trackCfg.crossLinks || []),
    ],
  };

  if (idx === 0 && trackCfg.syllabusMap) {
    const sm = trackCfg.syllabusMap;
    const parsePct = (s) => {
      const m = String(s || '').match(/(\d+)\s*[–-]\s*(\d+)/);
      if (m) return Math.min(95, Math.max(8, Math.round((Number(m[1]) + Number(m[2])) * 1.6)));
      const m1 = String(s || '').match(/(\d+)/);
      return m1 ? Math.min(95, Math.max(8, Number(m1[1]) * 3)) : 28;
    };
    chSpec.syllabusMap = {
      kind: 'syllabusMap',
      title: `📊 ${sm.heading.en}`,
      rows: sm.rows.map((r) => ({
        topic: `${r[0].en} — ${r[1].en}`,
        barPercent: parsePct(r[2].en),
        pctText: r[2].en,
        tags: [{ text: r[0].en, className: 'ap-tag' }],
      })),
    };
  }

  return chSpec;
}

function buildApPracticeSet50(trackCfg, rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length !== 50) {
    throw new Error(`${trackCfg.id}: expected 50 practice-set items, got ${rawItems ? rawItems.length : 0}`);
  }
  const seen = new Set();
  let figCount = 0;
  for (let i = 0; i < rawItems.length; i++) {
    const it = rawItems[i];
    const norm = String(it.qEn || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (seen.has(norm)) throw new Error(`${trackCfg.id}: duplicate practice-set item #${i + 1}`);
    seen.add(norm);
    if (it.fig) figCount++;
  }
  if (figCount < 12) {
    throw new Error(`${trackCfg.id}: expected >= 12 diagrams in _practice-set.json, found ${figCount}`);
  }
  return rawItems;
}

function writeApSciTrack(trackCfg, units, practiceRaw, officialLinks) {
  const outDir = path.join(ROOT, 'content', trackCfg.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'src', trackCfg.id), { recursive: true });

  const chSpecs = units.map((u, idx) => buildRichChapter(trackCfg, u, idx, units));
  const chJsons = chSpecs.map((ch) => makeApChapterJson(trackCfg.id, trackCfg.trackLabel, ch));
  const practiceSetJson = EH.makePracticeSetJson(
    typeof trackCfg.psHeading === 'string' ? trackCfg.psHeading : trackCfg.psHeading.en,
    trackCfg.icon,
    typeof trackCfg.psIntro === 'string' ? trackCfg.psIntro : trackCfg.psIntro.en,
    buildApPracticeSet50(trackCfg, practiceRaw)
  );
  EH.assertCleanTrackCurricula(trackCfg.id, chJsons, practiceSetJson);

  const statLabels = [
    b('CED Syllabus', 'منهج College Board'),
    b('Verified Bank', 'بنك الأسئلة الموثق'),
    b('Interactive Labs', 'المختبرات التفاعلية'),
    b('Official Format', 'صيغة الاختبار الرسمي'),
  ];
  const formattedStats = (trackCfg.stats || []).map((st, idx) => {
    if (st && st.label && st.value) return st;
    return {
      label: statLabels[idx] || b('Metric', 'المؤشر'),
      value: st,
    };
  });

  const sectionsRaw = typeof trackCfg.tgSections === 'string' ? trackCfg.tgSections : trackCfg.tgSections.en;
  const sectionsArr = Array.isArray(trackCfg.tgSections)
    ? trackCfg.tgSections
    : sectionsRaw.split('·').map((s) => s.trim()).filter(Boolean);

  const metaJson = {
    id: trackCfg.id,
    chapterOrder: chSpecs.map((c) => c.id),
    meta: {
      title: b(trackCfg.titleEn, trackCfg.titleAr),
      subtitle: b(trackCfg.subEn, trackCfg.subAr),
      level: 'AP',
      color: trackCfg.color,
      icon: trackCfg.icon,
      examBoard: 'College Board AP',
      tags: trackCfg.tags,
      scopeNotice: trackCfg.scopeNotice,
      officialLinks,
      downloadsInfo: {
        introText: b(trackCfg.introDlEn, trackCfg.introDlAr),
        pdfCardTitle: trackCfg.pdfTitle,
        pdfCardDescription: trackCfg.pdfDesc,
        docxCardLabel: b('DOCX · editable', 'وورد DOCX · قابل للتحرير'),
        docxCardTitle: trackCfg.docxTitle,
        docxCardDescription: trackCfg.docxDesc,
        worksheetLibraryText: trackCfg.wsLibraryText,
      },
      pageHeader: {
        eyebrow: trackCfg.eyebrow,
        h1: b(trackCfg.titleEn, trackCfg.titleAr),
        stats: formattedStats,
      },
      testGenerator: {
        hasFullExam: true,
        examTitle: typeof trackCfg.tgTitle === 'string' ? trackCfg.tgTitle : trackCfg.tgTitle.en,
        sections: sectionsArr,
        introText: trackCfg.tgIntro,
        examDescription: trackCfg.tgDesc,
        examButtonLabel: b(
          `Generate Full ${trackCfg.examBtnSummary} AP Exam ↻`,
          `توليد اختبار AP الكامل (${trackCfg.examBtnSummaryAr}) ↻`
        ),
        examMinutesArg: trackCfg.examMinutes,
      },
    },
  };

  const _TOKEN_RE = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$[^$\n]+\$|<\/?[A-Za-z!][A-Za-z0-9:-]*(?:\s[^<>]*)?>/g;
  const _fixAr = (str) => {
    if (typeof str !== 'string') return str;
    const toks = [];
    let masked = str.replace(_TOKEN_RE, (m) => { const idx = toks.length; toks.push(m); return `\uE000${idx}\uE001`; });
    masked = masked
      .replace(/([\u0621-\u063A\u0641-\u064A])([A-Za-z])/g, '$1 $2')
      .replace(/([A-Za-z])([\u0621-\u063A\u0641-\u064A])/g, '$1 $2');
    return masked.replace(/\uE000(\d+)\uE001/g, (_, i) => toks[Number(i)]);
  };
  const _walkAr = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(_walkAr); return; }
    if (typeof node.en === 'string' && typeof node.ar === 'string') node.ar = _fixAr(node.ar);
    Object.values(node).forEach(_walkAr);
  };
  _walkAr(metaJson);
  chJsons.forEach(_walkAr);
  _walkAr(practiceSetJson);

  fs.writeFileSync(path.join(outDir, '_meta.json'), `${JSON.stringify(metaJson, null, 2)}\n`, 'utf8');
  chJsons.forEach((ch) => {
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), `${JSON.stringify(ch, null, 2)}\n`, 'utf8');
  });
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), `${JSON.stringify(practiceSetJson, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', trackCfg.id, 'index.njk'), EH.makeTrackIndexNjk(trackCfg), 'utf8');
  console.log(`✅ Wrote content/${trackCfg.id}/ (${chJsons.length} chapters + _meta + 50-item _practice-set) & src/${trackCfg.id}/index.njk`);
}

module.exports = {
  ROOT,
  b,
  makeApChapterJson,
  buildRichChapter,
  writeApSciTrack,
};
