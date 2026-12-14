'use strict';

const fs = require('fs');
const path = require('path');
const CH = require('./tahsili_sci_curr_helpers');

const ROOT = CH.ROOT;

function makeSciChapterJson(trackId, trackLabel, chSpec) {
  const chObj = CH.makeChapterJson(trackId, trackLabel, chSpec);
  const blocks = chObj.content.blocks;
  // Insert tip callout before table block so callouts count === 5 (def, thm, warn, pf, tip)
  const tblIdx = blocks.findIndex((bl) => bl.kind === 'table');
  const tipBlock = CH.makeCallout(
    'tip',
    chSpec.tipLabelEn,
    chSpec.tipLabelAr,
    chSpec.tipBodyEn,
    chSpec.tipBodyAr
  );
  if (tblIdx >= 0) blocks.splice(tblIdx, 0, tipBlock);
  else blocks.push(tipBlock);

  // Add bilingual flashcards block right before seeAlso so build.js emits 45 flashcards
  if (Array.isArray(chSpec.cards) && chSpec.cards.length) {
    const seeIdx = blocks.findIndex((bl) => bl.kind === 'seeAlso');
    const cardsBlock = {
      kind: 'cards',
      heading: 'Key Formulas, Laws & Concept Cards',
      items: chSpec.cards.map(([lblEn, lblAr, valEn, valAr]) => ({
        label: CH.b(lblEn, lblAr),
        value: CH.b(valEn, valAr),
      })),
    };
    if (seeIdx >= 0) blocks.splice(seeIdx, 0, cardsBlock);
    else blocks.push(cardsBlock);
  }
  return chObj;
}

function writeSciTrackContent(spec, officialLinks) {
  const outDir = path.join(ROOT, 'content', spec.id);
  fs.mkdirSync(outDir, { recursive: true });

  const chJsons = spec.chapters.map((ch) => makeSciChapterJson(spec.id, spec.trackLabel, ch));
  const practiceSetJson = CH.makePracticeSetJson(spec.psHeading, spec.icon, spec.psIntro, spec.practiceRaw);
  CH.assertCleanTrackCurricula(spec.id, chJsons, practiceSetJson);

  const metaJson = {
    id: spec.id,
    chapterOrder: spec.chapters.map((c) => c.id),
    meta: {
      title: CH.b(spec.titleEn, spec.titleAr),
      subtitle: CH.b(spec.subEn, spec.subAr),
      level: spec.level,
      color: spec.color,
      icon: spec.icon,
      examBoard: spec.examBoard,
      tags: spec.tags,
      scopeNotice: spec.scopeNotice,
      officialLinks,
      downloadsInfo: {
        introText: CH.b(spec.introDlEn, spec.introDlAr),
        pdfCardTitle: spec.pdfTitle,
        pdfCardDescription: spec.pdfDesc,
        docxCardLabel: CH.b('DOCX · editable', 'وورد DOCX · قابل للتحرير'),
        docxCardTitle: spec.docxTitle || spec.pdfTitle,
        docxCardDescription: spec.docxDesc,
        worksheetLibraryText: spec.wsLibraryText || CH.b(spec.introDlEn, spec.introDlAr),
      },
      pageHeader: {
        eyebrow: spec.eyebrow,
        h1: CH.b(spec.titleEn, spec.titleAr),
        stats: spec.stats,
      },
      testGenerator: {
        hasFullExam: true,
        examTitle: spec.tgTitle,
        examTitleEn: spec.tgTitleEn,
        sprintTitle: spec.tgSprintTitle,
        sections: spec.tgSections,
        introText: spec.tgIntro,
        examDescription: spec.tgDesc,
        examButtonLabel: spec.tgButtonLabel || CH.b(`Generate Full ${spec.examQCount}-Q Exam ↻`, `توليد الاختبار الكامل (${spec.examQCount} سؤالاً) ↻`),
        examMinutesArg: spec.examMinutes || 60,
      },
    },
  };

  fs.writeFileSync(path.join(outDir, '_meta.json'), `${JSON.stringify(metaJson, null, 2)}\n`, 'utf8');
  chJsons.forEach((ch) => {
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), `${JSON.stringify(ch, null, 2)}\n`, 'utf8');
  });
  fs.writeFileSync(path.join(outDir, '_practice-set.json'), `${JSON.stringify(practiceSetJson, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'src', spec.id, 'index.njk'), CH.makeTrackIndexNjk(spec), 'utf8');
  console.log(`✅ Wrote content/${spec.id}/ (8 chapters + _meta + 50-item _practice-set) and src/${spec.id}/index.njk`);
}

module.exports = {
  ...CH,
  makeSciChapterJson,
  writeSciTrackContent,
};
