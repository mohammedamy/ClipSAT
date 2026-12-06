'use strict';

const fs = require('fs');
const path = require('path');
const { createFigureValidator } = require('./tahsili_sci_bank_helpers');

const ROOT = path.resolve(__dirname, '..');

function b(en, ar) {
  return { en, ar };
}

function ctrlSlider(id, labelEn, labelAr, min, max, value, step, valueDisplayId, valueDisplay, ariaEn, ariaAr) {
  return {
    id,
    label: b(labelEn, labelAr),
    min,
    max,
    value,
    step,
    valueDisplayId,
    valueDisplay,
    ariaLabel: b(ariaEn, ariaAr),
  };
}

function ctrlSelect(id, labelEn, labelAr, options, value, ariaEn, ariaAr) {
  return {
    id,
    label: b(labelEn, labelAr),
    options,
    value,
    ariaLabel: (ariaEn && typeof ariaEn === 'object') ? ariaEn : b(ariaEn, ariaAr),
  };
}

function makeExp(canvasId, titleEn, titleAr, ariaEn, ariaAr, capEn, capAr, col1En, col1Ar, col2En, col2Ar, controls, readouts, noteEn, noteAr) {
  const pfx = canvasId.replace(/Canvas$/, '');
  return {
    kind: 'explorer',
    title: b(titleEn, titleAr),
    canvasId,
    ariaLabel: b(ariaEn, ariaAr),
    dataPanel: {
      btnId: `${pfx}DataBtn`,
      panelId: `${pfx}DataPanel`,
      descId: `${pfx}DataDesc`,
      rowsId: `${pfx}DataRows`,
      caption: b(capEn, capAr),
      columns: [b(col1En, col1Ar), b(col2En, col2Ar)],
    },
    controls,
    readouts,
    note: b(noteEn, noteAr),
  };
}

function makeWe(labelEn, labelAr, probEn, probAr, solEn, solAr) {
  return {
    kind: 'workedExampleCard',
    label: b(labelEn, labelAr),
    problem: b(probEn, probAr),
    solution: b(solEn, solAr),
  };
}

function makePp(qEn, qAr, solEn, solAr, hints) {
  return {
    kind: 'practiceProblem',
    question: b(qEn, qAr),
    solution: b(solEn, solAr),
    hints: hints.map(([en, ar]) => b(en, ar)),
  };
}

function makeCallout(style, labelEn, labelAr, bodyEn, bodyAr) {
  return {
    kind: 'callout',
    style,
    label: b(labelEn, labelAr),
    body: b(bodyEn, bodyAr),
  };
}

function makeTable(capEn, capAr, headers, rows) {
  return {
    kind: 'table',
    caption: b(capEn, capAr),
    columns: headers.map(([en, ar]) => b(en, ar)),
    rows: rows.map((r) => r.map(([en, ar]) => b(en, ar))),
  };
}

function makeChapterJson(trackId, trackLabel, chSpec) {
  const blocks = [
    { kind: 'text', body: b(chSpec.introEn, chSpec.introAr) },
    makeCallout('def', chSpec.defLabelEn, chSpec.defLabelAr, chSpec.defBodyEn, chSpec.defBodyAr),
    { kind: 'figure', figure: chSpec.fig1, caption: b(chSpec.fig1CapEn, chSpec.fig1CapAr) },
    { kind: 'text', body: b(chSpec.coreEn, chSpec.coreAr) },
    makeCallout('thm', chSpec.thmLabelEn, chSpec.thmLabelAr, chSpec.thmBodyEn, chSpec.thmBodyAr),
    chSpec.explorer,
    { kind: 'figure', figure: chSpec.fig2, caption: b(chSpec.fig2CapEn, chSpec.fig2CapAr) },
    { kind: 'text', body: b(chSpec.deepEn, chSpec.deepAr) },
    makeCallout('warn', chSpec.warnLabelEn, chSpec.warnLabelAr, chSpec.warnBodyEn, chSpec.warnBodyAr),
    makeCallout('pf', chSpec.pfLabelEn, chSpec.pfLabelAr, chSpec.pfBodyEn, chSpec.pfBodyAr),
    makeTable(chSpec.tableCapEn, chSpec.tableCapAr, chSpec.tableHeaders, chSpec.tableRows),
    ...chSpec.workedExamples,
    ...chSpec.practiceProblems,
  ];
  if (chSpec.syllabusMap) {
    blocks.push({ kind: 'syllabusMap', ...chSpec.syllabusMap });
  }
  blocks.push({ kind: 'seeAlso', links: chSpec.seeAlso });

  return {
    id: chSpec.id,
    chapterNumber: chSpec.num,
    title: b(chSpec.titleEn, chSpec.titleAr),
    railLabel: b(chSpec.railEn || chSpec.titleEn, chSpec.railAr || chSpec.titleAr),
    chapterTag: {
      variant: 'pill',
      className: 'tah-tag',
      badgeClassName: 'tah-wt',
      trackLabel,
      badges: chSpec.badges,
    },
    content: { blocks },
    quizWidget: {
      domains: chSpec.domains,
      enabled: true,
    },
  };
}

function makePracticeSetJson(heading, icon, introText, rawItems) {
  const verifyFig = createFigureValidator();
  const items = rawItems.map((it, idx) => {
    const out = {
      number: idx + 1,
      difficulty: it.diff || (idx < 17 ? 'easy' : idx < 35 ? 'medium' : 'hard'),
      question: b(it.qEn, it.qAr),
      solution: b(it.solEn, it.solAr),
    };
    const solClean = String(it.solEn || '').replace(/<[^>]+>/g, '').trim();
    if (solClean.length < 150) {
      throw new Error(`Practice item #${idx + 1} EN solution too short (${solClean.length} < 150): ${it.qEn.slice(0, 60)}`);
    }
    if (it.fig) {
      verifyFig(it.fig, {
        id: `ps-${idx + 1}`,
        text: it.qEn,
        text_ar: it.qAr,
        choices: ['A', 'B', 'C', 'D'],
        sol: it.solEn,
      });
      out.fig = it.fig;
    }
    return out;
  });
  return { heading, icon, introText, items };
}

function assertCleanTrackCurricula(trackId, chJsons, practiceSetJson) {
  const verifyFig = createFigureValidator();
  function walk(node, loc) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, `${loc}[${i}]`));
      return;
    }
    if (Object.prototype.hasOwnProperty.call(node, 'en') && Object.prototype.hasOwnProperty.call(node, 'ar')) {
      if (!node.en || !String(node.en).trim()) throw new Error(`${trackId} ${loc}: empty .en`);
      if (!node.ar || !String(node.ar).trim()) throw new Error(`${trackId} ${loc}: empty .ar`);
      const arNoMath = String(node.ar).replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$[^$]*\$|<[^>]+>/g, ' ');
      if (/[a-z][\u0621-\u063A\u0641-\u064A]|[\u0621-\u063A\u0641-\u064A][a-z]{2,}/.test(arNoMath)) {
        throw new Error(`${trackId} ${loc}: un-delimited Latin near Arabic: ${arNoMath.slice(0, 120)}`);
      }
      if (/\\text\{[^}]*[\u0600-\u06FF][^}]*\}/.test(String(node.ar)) || /\\text\{[^}]*[\u0600-\u06FF][^}]*\}/.test(String(node.en))) {
        throw new Error(`${trackId} ${loc}: Arabic inside \\text{...}`);
      }
      return;
    }
    for (const [k, v] of Object.entries(node)) walk(v, `${loc}.${k}`);
  }
  chJsons.forEach((ch) => {
    walk(ch, ch.id);
    (ch.content.blocks || []).forEach((blk, bIdx) => {
      if (blk.kind === 'figure') {
        verifyFig(blk.figure, { id: `${ch.id}-fig-${bIdx}`, text: ch.title.en + ' graph curve table', text_ar: ch.title.ar, choices: ['A', 'B', 'C', 'D'], sol: 'Figure specification' });
      }
    });
  });
  walk(practiceSetJson, '_practice-set');
}

function makeTrackIndexNjk(spec) {
  return `---
layout: base.njk
trackId: ${spec.id}
pageLocale: "en"
isRtl: false
isSyllabusHub: true
canonicalPath: "/${spec.id}/"
enAltPath: "/${spec.id}/"
arAltPath: "/ar/${spec.id}/"
title: "${spec.enTitle} · ClipSAT"
description: "${spec.enDesc}"
keywords: "${spec.keywords}"
---
{% set trackData = migratedContent.${spec.id} %}
{% set pageHeader = trackData.meta.meta.pageHeader %}
{% set chapters = trackData.chapters %}
{% set practiceSetId = '${spec.pfx}-practice' %}
{% set practiceSetIcon = (trackData.practiceSet and trackData.practiceSet.icon) or '${spec.icon}' %}
{% set testGeneratorId = '${spec.pfx}-testgen' %}
{% set downloadsId = '${spec.pfx}-downloads' %}
<main id="view-${spec.id}" class="view active" data-syllabus-hub="1">
  {% include "partials/subject-head.njk" %}

  <div class="wrap calc-body">
    {% include "partials/rail.njk" %}

    <div class="content">
      {% include "partials/syllabus-hub.njk" %}

      {% set sectionId = '${spec.pfx}-testgen' %}
      {% set testGenerator = trackData.meta.meta.testGenerator %}
      {% include "partials/test-generator.njk" %}

      {% set sectionId = '${spec.pfx}-downloads' %}
      {% set courseMeta = trackData.meta.meta %}
      {% include "partials/downloads-block.njk" %}
    </div>
  </div>
</main>
`;
}

module.exports = {
  ROOT,
  b,
  ctrlSlider,
  ctrlSelect,
  makeExp,
  makeWe,
  makePp,
  makeCallout,
  makeTable,
  makeChapterJson,
  makePracticeSetJson,
  assertCleanTrackCurricula,
  makeTrackIndexNjk,
};
