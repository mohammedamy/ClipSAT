#!/usr/bin/env node
/**
 * scripts/sync-track-meta.js — Synchronize content/{track}/_meta.json with
 * canonical chapter counts, explorer block counts, verified bank counts, and
 * public/downloads/{track}/manifest.json item counts.
 *
 * Usage:
 *   node scripts/sync-track-meta.js          # Update drifted _meta.json files
 *   node scripts/sync-track-meta.js --check  # Exit 1 if any _meta.json drifted
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { computeTracksManifest } = require('../src/_data/tracksManifest');

const ROOT = path.resolve(__dirname, '..');

const CLEAN_AR_STATS = {
  act: {
    Provider: 'مؤسسة ACT',
    Format: '45 سؤالًا · 50 دقيقة',
    Chapters: '9',
  },
  est: {
    Provider: 'Academic Assessment Ltd.',
    Format: 'EST I · 90 دقيقة',
    Chapters: '9',
    Sections: 'قسم بالحاسبة + قسم بدون حاسبة',
  },
  apab: {
    Units: 'الوحدات 1–8',
    Exam: 'اختيار من متعدد + مقالي FRQ (الدرجات 1–5)',
  },
  apbc: {
    Units: 'الوحدات 1–10 (AB + 9–10)',
    Exam: 'اختيار من متعدد + مقالي FRQ (الدرجات 1–5)',
  },
  appc: {
    Exam: '3 ساعات و15 دقيقة · اختيار من متعدد + مقالي FRQ',
    'Feeds into': 'AP Calculus AB · AP Calculus BC',
  },
  apstats: {
    Exam: '3 ساعات · اختيار من متعدد + مقالي FRQ',
  },
  gaten: {
    'Target Exams': 'القدرات العامة (كمي) والتحصيلي (رياضيات) بالإنجليزية',
    'Calculator Policy': 'دون آلة حاسبة تمامًا (مهارات الحل السريع)',
    Chapters: '4 وحدات قدرات + 4 وحدات تحصيلي (8 فصول)',
  },
  geo: {
    'Feeds into': 'SAT · ACT · IGCSE',
  },
  precalc: {
    'Feeds into': 'AP Calculus AB/BC · SAT · ACT',
  },
  alg2: {
    'Feeds into': 'ما قبل التفاضل والتكامل · SAT · ACT',
  },
  calculus: {
    Prerequisite: 'الجبر والدوال',
  },
};

function syncTrackMeta({ rootDir = ROOT, checkOnly = false } = {}) {
  const manifest = computeTracksManifest(rootDir);
  const drifted = [];
  const updated = [];

  for (const slug of Object.keys(manifest.tracksById).sort()) {
    const info = manifest.tracksById[slug];
    const metaPath = path.join(rootDir, 'content', slug, '_meta.json');
    const rawStr = fs.readFileSync(metaPath, 'utf8');
    const data = JSON.parse(rawStr);
    const meta = data.meta || {};
    data.meta = meta;

    // 1. Sync pageHeader.stats
    const stats = (meta.pageHeader && Array.isArray(meta.pageHeader.stats)) ? meta.pageHeader.stats : [];
    for (const s of stats) {
      const lEn = (s.label && s.label.en) || '';
      if (/^(?:core\s+)?chapters?$/i.test(lEn)) {
        const curV = (s.value && s.value.en) || '';
        if (/^\d+$/.test(curV.trim())) {
          s.value.en = String(info.chapters);
        } else if (/^\d+\s+Core Domains$/i.test(curV.trim())) {
          s.value.en = `${info.chapters} Core Domains`;
        } else if (/^\d+\s+Foundational Units$/i.test(curV.trim())) {
          s.value.en = `${info.chapters} Foundational Units`;
        } else if (/^\d+\s+Rigorous Olympiad Modules$/i.test(curV.trim())) {
          s.value.en = `${info.chapters} Rigorous Olympiad Modules`;
          s.value.ar = `${info.chapters} وحدة أولمبية متكاملة`;
        } else if (/^\d+\s*\(/.test(curV.trim())) {
          s.value.en = curV.replace(/^\d+/, String(info.chapters));
        }
        if (s.value && (s.value.ar === null || s.value.ar === '')) {
          s.value.ar = String(info.chapters);
        }
      } else if (/^(?:interactive\s+)?(?:explorers|labs)$/i.test(lEn)) {
        const curV = (s.value && s.value.en) || '';
        if (/interactive/i.test(curV)) {
          s.value.en = `${info.explorers} interactive`;
          if (slug === 'tahsili') {
            s.value.ar = `${info.explorers} مختبرًا تفاعليًا (القطوع، المصفوفات، الاشتقاق، التوزيع الطبيعي...)`;
          } else if (slug === 'qudrat') {
            s.value.ar = `${info.explorers} مختبرًا هندسيًا وحسابيًا تفاعليًا`;
          } else {
            s.value.ar = `${info.explorers} مستكشفًا تفاعليًا`;
          }
        } else if (/Dynamic Explorers/i.test(curV)) {
          s.value.en = `${info.explorers} Dynamic Explorers`;
          s.value.ar = `${info.explorers} مستكشفًا تفاعليًا`;
        } else if (/Canvas & 3D Explorers/i.test(curV)) {
          s.value.en = `${info.explorers} Canvas & 3D Explorers`;
          s.value.ar = `${info.explorers} مختبرًا تفاعليًا ثلاثي وثنائي الأبعاد`;
        } else if (/Visual Speed-Math Explorers/i.test(curV)) {
          s.value.en = `${info.explorers} Visual Speed-Math Explorers`;
          s.value.ar = `${info.explorers} مختبرًا بصريًا للحساب السريع`;
        } else if (/Visual ML Explorers/i.test(curV)) {
          s.value.en = `${info.explorers} Visual ML Explorers`;
          s.value.ar = `${info.explorers} مختبرات بصرية لتعلّم الآلة`;
        } else if (/Theorem, Lattice/i.test(curV)) {
          s.value.en = `${info.explorers} Theorem, Lattice & Geometry Explorers`;
          s.value.ar = `${info.explorers} مختبرًا تفاعليًا للنظريات والهندسة`;
        }
      }
      if (CLEAN_AR_STATS[slug] && CLEAN_AR_STATS[slug][lEn]) {
        s.value.ar = CLEAN_AR_STATS[slug][lEn];
      }
    }

    // 2. Sync subtitle & pdfCardDescription where hardcoded chapter/explorer/bank counts drifted
    if (slug === 'alg2' && meta.subtitle) {
      meta.subtitle.en = `Functions, quadratics &amp; complex numbers, polynomials, rationals, exp/log, radicals, series and conics — ${info.chapters} chapters, ${info.explorers} explorers, and ${info.bankQuestions.toLocaleString()} verified questions.`;
    } else if (slug === 'geo' && meta.subtitle) {
      meta.subtitle.en = `Proof and reasoning, parallel lines, triangles and congruence, similarity, right-triangle trigonometry, circles, and area &amp; volume — ${info.chapters} chapters, ${info.explorers} explorers, and ${info.bankQuestions.toLocaleString()} verified questions.`;
    } else if (slug === 'igcse' && meta.subtitle) {
      meta.subtitle.en = `Cambridge IGCSE Mathematics — Core and Extended. ${info.chapters} chapters, ${info.explorers} interactive explorers, and ${info.bankQuestions.toLocaleString()} verified questions.`;
    } else if (slug === 'sat' && meta.subtitle) {
      meta.subtitle.en = `Master the four official Khan Academy domains — Algebra, Advanced Math, Problem-Solving &amp; Data Analysis, and Geometry &amp; Trigonometry — with Foundations, Medium, and Advanced levels in every chapter, plus Desmos tactics. ${info.chapters} chapters, ${info.explorers} interactive explorers, and tiered practice.`;
    }

    const dl = meta.downloadsInfo || {};
    if (dl.pdfCardDescription && typeof dl.pdfCardDescription.en === 'string') {
      const chWordMap = { 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 16: 'sixteen', 17: 'seventeen', 21: 'twenty-one' };
      const chWord = chWordMap[info.chapters] || String(info.chapters);
      if (slug === 'apbc') {
        dl.pdfCardDescription.en = `All ${info.chapters} BC topic chapters, the worked free-response questions, and the full practice exam with solutions.`;
      } else if (['a2level', 'act', 'act2', 'est', 'est2', 'geo', 'igcse', 'sat'].includes(slug)) {
        dl.pdfCardDescription.en = dl.pdfCardDescription.en
          .replace(/\bAll (?:eight|nine|ten|eleven|\d+) (advanced )?chapters\b/i, (_, adv) => `All ${chWord} ${adv || ''}chapters`)
          .replace(/\s+/g, ' ');
      }
    }

    // 3. Sync worksheetLibraryText with exact manifest.json breakdown
    if (dl.worksheetLibraryText) {
      if (info.worksheetsAr > 0 && info.examsAr > 0) {
        if (slug === 'qudrat' || slug === 'tahsili') {
          dl.worksheetLibraryText.en = `${info.worksheetsEn} original ClipSAT topic worksheets + ${info.examsEn} printable full-length exams in both English and Arabic (${info.manifestTotalCount} PDFs &amp; papers total) with answer keys — free to download and print.`;
          dl.worksheetLibraryText.ar = `${info.worksheetsAr} أوراق عمل تدريبية + ${info.examsAr} اختبارات كاملة قابلة للطباعة بالعربية والإنجليزية (بإجمالي ${info.manifestTotalCount} ملفًا ونموذجًا) مع مفاتيح الإجابة الكاملة — مجانية للتنزيل والطباعة.`;
        } else if (info.examsEn === 10 && info.worksheetsEn === 8) {
          // Bilingual 8-unit + 10-form tracks where EN and AR each contain 18 items (36 total)
          if (!/\b36\b|\b18\b/.test(dl.worksheetLibraryText.en || '')) {
            // Preserve domain-specific description already mentioning 8 worksheets + 10 exams, just keep accurate
          }
        }
      } else if (['a2level', 'aslevel', 'edexcel', 'igcse', 'ibsl', 'ibhl', 'addmath', 'olympiad'].includes(slug)) {
        dl.worksheetLibraryText.en = `${info.worksheetsEn} original ClipSAT topical worksheets + ${info.examsEn} printable full-length exam papers (${info.manifestTotalCount} items total) with full answer keys — free to download and print.`;
        dl.worksheetLibraryText.ar = `${info.worksheetsEn} ورقة عمل منهجية + ${info.examsEn} نموذج اختبار كامل قابل للطباعة (بإجمالي ${info.manifestTotalCount} عنصرًا) مع مفاتيح الإجابة الكاملة — مجانية للتنزيل والطباعة.`;
      } else if (info.worksheetsEn > 0 && info.examsEn > 0) {
        dl.worksheetLibraryText.en = `${info.worksheetsEn} original ClipSAT unit worksheets + ${info.examsEn} printable full-length exam papers (${info.manifestTotalCount} items total) with full answer keys — free to download and print.`;
        dl.worksheetLibraryText.ar = `${info.worksheetsEn} ورقة عمل منهجية + ${info.examsEn} نموذج اختبار كامل قابل للطباعة (بإجمالي ${info.manifestTotalCount} عنصرًا) مع مفاتيح الإجابة الكاملة — مجانية للتنزيل والطباعة.`;
      }
    }

    const nextStr = JSON.stringify(data, null, 2) + '\n';
    if (nextStr !== rawStr) {
      drifted.push(slug);
      if (!checkOnly) {
        fs.writeFileSync(metaPath, nextStr, 'utf8');
        updated.push(slug);
      }
    }
  }

  return { drifted, updated, manifest };
}

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  const { drifted, updated } = syncTrackMeta({ rootDir: ROOT, checkOnly });
  if (checkOnly && drifted.length > 0) {
    console.error(`❌ _meta.json drift detected in ${drifted.length} track(s): ${drifted.join(', ')}`);
    process.exit(1);
  }
  console.log(`✓ sync-track-meta: ${checkOnly ? '0 drifted tracks' : `updated ${updated.length} _meta.json files`}`);
}

module.exports = { syncTrackMeta };
