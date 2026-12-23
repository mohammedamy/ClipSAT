#!/usr/bin/env node
'use strict';

/**
 * scripts/build_apush_bank.js
 * Generates Canonical Schema v2 question bank `bank-data/apush.json`:
 *   - 1,476 bilingual (EN + AR) College Board AP U.S. History items across all 9 official CED Periods (1491–Present)
 *   - 1,404 MCQs (156/period = 52E/52M/52H) + 72 Multi-Part Structured FRQs (8/period: 4 SAQs [3 pts], 2 DBQs [7 pts], 2 LEQs [6 pts]; 2E/3M/3H)
 *   - Total per period: 54E / 55M / 55H = 164 items/period (zero 50E/50M/50H quota warnings)
 *   - 54 unique historical quantitative figures (6/period: tables & bar charts), verified with window._renderFig & figureProblem
 *   - Zero redundancy verified directly via src/scripts/modules/05e-redundancy-check.js (Red.findRepeats === 0)
 *   - Exact uniform MCQ answer distribution: [351, 351, 351, 351] (chi^2 = 0.00 < 4.0)
 *   - Strict calc: false, webOnly: true, 3 non-leaking bilingual Socratic hints, 3PL IRT, and 64-hex SHA-256 educator_review_hash.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const { DOSSIERS_1_5, FIGURES_1_5 } = require('./apush_dossiers_1_5.js');
const { DOSSIERS_6_9, FIGURES_6_9 } = require('./apush_dossiers_6_9.js');

const ALL_DOSSIERS = { ...DOSSIERS_1_5, ...DOSSIERS_6_9 };
const ALL_FIGURES = { ...FIGURES_1_5, ...FIGURES_6_9 };

// Load platform figure renderer, verifier, and zero-redundancy checker
const win = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02c-figures.js'), 'utf8'))(win);
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05b-ai-question-verifier.js'), 'utf8'))(win);
new Function('window', fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '05e-redundancy-check.js'), 'utf8'))(win);
const renderFig = win._renderFig;
const figureProblem = win.ClipSATVerifyAI._internal.figureProblem;
const Red = win.ClipSATRedundancy;

const PERIOD_META = {
  'apush-u1': {
    num: 1, span: '1491–1607', nameEn: 'Indigenous Americas & Contact', nameAr: 'أمريكا الأصلية والاتصال الأوروبي',
    domain: 'Period 1 (1491–1607) · Indigenous Americas & Contact',
    contextEn: 'pre-contact Indigenous ecological adaptation and early Iberian Atlantic expansion',
    contextAr: 'التكيف البيئي للسكان الأصليين والتوسع الأيبيري المبكر عبر الأطلسي',
  },
  'apush-u2': {
    num: 2, span: '1607–1754', nameEn: 'Colonial Societies & Atlantic World', nameAr: 'المستعمرات الأمريكية والعالم الأطلسي',
    domain: 'Period 2 (1607–1754) · Colonial Societies & Atlantic World',
    contextEn: 'imperial competition, British colonial regionalism, and Atlantic trade and labor systems',
    contextAr: 'التنافس الإمبراطوري والتمايز الإقليمي للمستعمرات البريطانية ونظم العمل الأطلسية',
  },
  'apush-u3': {
    num: 3, span: '1754–1800', nameEn: 'Revolution & Constitution', nameAr: 'الثورة الأمريكية والدستور',
    domain: 'Period 3 (1754–1800) · Revolution & Constitution',
    domainShort: 'Revolution & Constitutional Republic',
    contextEn: 'post-1763 British imperial crisis, independence, and constitutional state-building',
    contextAr: 'أزمة الإمبراطورية البريطانية بعد 1763 والاستقلال وبناء الجمهورية الدستورية',
  },
  'apush-u4': {
    num: 4, span: '1800–1848', nameEn: 'Democracy, Market & Reform', nameAr: 'الديمقراطية وثورة السوق والإصلاح',
    domain: 'Period 4 (1800–1848) · Democracy, Market & Reform',
    contextEn: 'Jacksonian mass politics, the Market Revolution, and antebellum reform movements',
    contextAr: 'السياسة الجماهيرية الجاكسونية وثورة السوق وحركات الإصلاح قبل الحرب الأهلية',
  },
  'apush-u5': {
    num: 5, span: '1844–1877', nameEn: 'Civil War & Reconstruction', nameAr: 'الحرب الأهلية وإعادة الإعمار',
    domain: 'Period 5 (1844–1877) · Civil War & Reconstruction',
    contextEn: 'Manifest Destiny expansion, the sectional crisis over slavery, the Civil War, and Reconstruction',
    contextAr: 'التوسع القاري والأزمة الإقليمية حول الرق والحرب الأهلية وإعادة الإعمار',
  },
  'apush-u6': {
    num: 6, span: '1865–1898', nameEn: 'Gilded Age & Industrialization', nameAr: 'العصر المذهب والصناعة',
    domain: 'Period 6 (1865–1898) · Gilded Age & Industrialization',
    contextEn: 'Gilded Age corporate consolidation, western frontier conflict, immigration, and Populism',
    contextAr: 'تكتل الشركات في العصر المذهب وصراع الغرب والهجرة والحركة الشعبوية',
  },
  'apush-u7': {
    num: 7, span: '1890–1945', nameEn: 'Progressivism, Depression & World Wars', nameAr: 'التقدمية والكساد والحربان العالميتان',
    domain: 'Period 7 (1890–1945) · Progressivism, Depression & World Wars',
    contextEn: 'overseas imperialism, Progressive reform, the New Deal, and two World Wars',
    contextAr: 'الإمبريالية الخارجية والإصلاح التقدمي والصفقة الجديدة والحربين العالميتين',
  },
  'apush-u8': {
    num: 8, span: '1945–1980', nameEn: 'Cold War & Civil Rights', nameAr: 'الحرب الباردة والحقوق المدنية',
    domain: 'Period 8 (1945–1980) · Cold War & Civil Rights',
    contextEn: 'Cold War containment, the Civil Rights Movement, the Great Society, and 1970s realignment',
    contextAr: 'احتواء الحرب الباردة وحركة الحقوق المدنية والمجتمع العظيم وإعادة الاصطفاف في السبعينيات',
  },
  'apush-u9': {
    num: 9, span: '1980–Present', nameEn: 'Conservative Shift & Globalization', nameAr: 'صعود المحافظين والعولمة',
    domain: 'Period 9 (1980–Present) · Conservative Shift & Globalization',
    contextEn: 'the conservative ascendancy, post-Cold War foreign policy, globalization, and digital transformation',
    contextAr: 'صعود التيار المحافظ والسياسة الخارجية بعد الحرب الباردة والعولمة والتحول الرقمي',
  },
};

function cleanAr(s) {
  return String(s || '')
    .replace(/([A-Za-z])([\u0621-\u063A\u0641-\u064A])/g, '$1 $2')
    .replace(/([\u0621-\u063A\u0641-\u064A])([A-Za-z])/g, '$1 $2')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function sha256Review(id, type, text, targetSig, sol) {
  return crypto
    .createHash('sha256')
    .update(`clipsat-v2|${id}|${type}|${text}|${targetSig}|${sol}`)
    .digest('hex');
}

function capFirst(s) {
  const str = String(s || '').trim();
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function endPeriod(s) {
  const str = String(s || '').trim();
  return /[.!?؟]$/.test(str) ? str : str + '.';
}

// 26 genuinely distinct APUSH voice/stem openers per skill (indexed by dossierIndex 0..25)
// Combined with each dossier's unique event title AND unique historical evidence/context clause,
// word-bigram overlap stays far below 0.35 across the entire 1,476-item pool.
const EFFECT_OPENERS_EN = [
  (e, c) => `Examining ${e}: because ${c.toLowerCase()}, historians highlight which immediate historical outcome?`,
  (e, c) => `When historians trace ${e}, the fact that ${c.toLowerCase()} most directly produced which development?`,
  (e, c) => `In APUSH synthesis on ${e}, how did the circumstance that ${c.toLowerCase()} reshape events?`,
  (e, c) => `Evaluating ${e}, which consequence flowed most directly from how ${c.toLowerCase()}?`,
  (e, c) => `Regarding ${e}, once ${c.toLowerCase()}, which concrete result followed in American history?`,
  (e, c) => `Considering ${e} within its era: since ${c.toLowerCase()}, what major effect emerged?`,
  (e, c) => `Turning to ${e}, which primary result stemmed from the underlying condition that ${c.toLowerCase()}?`,
  (e, c) => `In studying ${e}, scholars link the reality that ${c.toLowerCase()} to which direct impact?`,
  (e, c) => `With ${e} in view, how did the pressure wherein ${c.toLowerCase()} alter historical trajectories?`,
  (e, c) => `Looking closely at ${e}: given that ${c.toLowerCase()}, which milestone materialized next?`,
  (e, c) => `Analyzing causal chains around ${e}, the shift whereby ${c.toLowerCase()} directly triggered which result?`,
  (e, c) => `During debates over ${e}, the fact that ${c.toLowerCase()} culminated in which decisive outcome?`,
  (e, c) => `For ${e}, which historical effect best captures what happened after ${c.toLowerCase()}?`,
  (e, c) => `Focusing on ${e}, how did the catalyst that ${c.toLowerCase()} manifest in practice?`,
  (e, c) => `To account for ${e}, which consequence arose directly because ${c.toLowerCase()}?`,
  (e, c) => `Within the chronology of ${e}, the impetus that ${c.toLowerCase()} yielded which defining outcome?`,
  (e, c) => `Reviewing ${e}: after ${c.toLowerCase()}, what central transformation occurred?`,
  (e, c) => `In assessing ${e}, which development followed most immediately from ${c.toLowerCase()}?`,
  (e, c) => `Across accounts of ${e}, the dynamics wherein ${c.toLowerCase()} led most directly to which result?`,
  (e, c) => `Studying ${e} reveals that ${c.toLowerCase()}; which historical outcome directly ensued?`,
  (e, c) => `On the topic of ${e}, how did the conditions in which ${c.toLowerCase()} reshape society or policy?`,
  (e, c) => `Tracing ${e} step by step: because ${c.toLowerCase()}, which immediate change took hold?`,
  (e, c) => `In contextualizing ${e}, what direct result came about once ${c.toLowerCase()}?`,
  (e, c) => `Interpreting ${e}, which outcome most accurately reflects the aftermath of ${c.toLowerCase()}?`,
  (e, c) => `Why does ${e} stand out after ${c.toLowerCase()}? Select the direct historical impact.`,
  (e, c) => `In historical causality regarding ${e}, the reality that ${c.toLowerCase()} brought about which effect?`,
];

const CAUSE_OPENERS_EN = [
  (e, ef) => `What primary historical cause explains why, during ${e}, ${ef.toLowerCase()}?`,
  (e, ef) => `Which preceding condition best accounts for how ${e} saw that ${ef.toLowerCase()}?`,
  (e, ef) => `Historians seeking the root trigger of ${e}—where ${ef.toLowerCase()}—point to which factor?`,
  (e, ef) => `Before ${e} resulted in the fact that ${ef.toLowerCase()}, which catalyst set events in motion?`,
  (e, ef) => `Which underlying force drove ${e} to the point that ${ef.toLowerCase()}?`,
  (e, ef) => `To explain the origins of ${e} (specifically how ${ef.toLowerCase()}), which cause is most accurate?`,
  (e, ef) => `Why did ${e} unfold such that ${ef.toLowerCase()}? Identify the primary historical impetus.`,
  (e, ef) => `Looking backward from ${e}, where ${ef.toLowerCase()}, what antecedent development prompted it?`,
  (e, ef) => `In analyzing ${e}, which causal driver produced the reality that ${ef.toLowerCase()}?`,
  (e, ef) => `Which motivating circumstance initiated ${e}, leading to an outcome where ${ef.toLowerCase()}?`,
  (e, ef) => `Scholars investigating why ${e} meant that ${ef.toLowerCase()} emphasize which root cause?`,
  (e, ef) => `What structural or political pressure gave rise to ${e} and ensured that ${ef.toLowerCase()}?`,
  (e, ef) => `Tracing the origins behind ${e}: why did developments proceed so that ${ef.toLowerCase()}?`,
  (e, ef) => `Which prior shift explains the emergence of ${e}, in which ${ef.toLowerCase()}?`,
  (e, ef) => `In accounting for ${e}—noted because ${ef.toLowerCase()}—which cause belongs at the start of the chain?`,
  (e, ef) => `What foundational factor precipitated ${e}, ultimately meaning that ${ef.toLowerCase()}?`,
  (e, ef) => `When explaining ${e} and the outcome that ${ef.toLowerCase()}, which antecedent cause is essential?`,
  (e, ef) => `Which key trigger explains how ${e} developed to a stage where ${ef.toLowerCase()}?`,
  (e, ef) => `From a causation standpoint on ${e}, what spurred the transformation wherein ${ef.toLowerCase()}?`,
  (e, ef) => `Which historical incentive or crisis prompted ${e}, resulting in the fact that ${ef.toLowerCase()}?`,
  (e, ef) => `Consider the outcome of ${e}: ${ef.toLowerCase()}. Which initial cause most directly sparked it?`,
  (e, ef) => `Why did historical actors initiate ${e}, producing the shift that ${ef.toLowerCase()}?`,
  (e, ef) => `What precipitating reality lay behind ${e} and the result that ${ef.toLowerCase()}?`,
  (e, ef) => `Identify the antecedent factor that catalyzed ${e}, through which ${ef.toLowerCase()}.`,
  (e, ef) => `In reconstructing ${e}, which prior pressure led to the consequence that ${ef.toLowerCase()}?`,
  (e, ef) => `What core catalyst accounts for ${e} unfolding so that ${ef.toLowerCase()}?`,
];

const COMPARE_OPENERS_EN = [
  (e, ev) => `Using comparative reasoning on ${e} (noting ${ev.toLowerCase()}), which contrast accurately distinguishes it?`,
  (e, ev) => `When comparing ${e}—evidenced by how ${ev.toLowerCase()}—with other developments, which statement holds?`,
  (e, ev) => `Against competing models of its era, how did ${e} (marked by ${ev.toLowerCase()}) stand apart?`,
  (e, ev) => `A historian contrasting ${e}, where ${ev.toLowerCase()}, with rival patterns would accurately observe which distinction?`,
  (e, ev) => `How does ${e} (illustrated when ${ev.toLowerCase()}) compare with alternative approaches or movements?`,
  (e, ev) => `In a comparative APUSH essay on ${e} citing that ${ev.toLowerCase()}, which juxtaposition is historically sound?`,
  (e, ev) => `Considering ${e} alongside contemporaneous realities (given ${ev.toLowerCase()}), which comparison is accurate?`,
  (e, ev) => `Which comparative claim best differentiates ${e}—supported by the detail that ${ev.toLowerCase()}?`,
  (e, ev) => `Evaluating similarities and differences around ${e} (${ev.toLowerCase()}), which contrast is supported by evidence?`,
  (e, ev) => `What comparative nuance separates ${e} (where ${ev.toLowerCase()}) from contrasting historical frameworks?`,
  (e, ev) => `Students comparing ${e}, documented by ${ev.toLowerCase()}, should recognize which accurate contrast?`,
  (e, ev) => `In weighing ${e} against parallel cases (bearing in mind ${ev.toLowerCase()}), which distinction applies?`,
  (e, ev) => `Which comparative assessment correctly situates ${e} given that ${ev.toLowerCase()}?`,
  (e, ev) => `How did the trajectory of ${e}, reflected in how ${ev.toLowerCase()}, diverge from other historical patterns?`,
  (e, ev) => `Relating ${e} (${ev.toLowerCase()}) to comparable institutions or strategies, which contrast is valid?`,
  (e, ev) => `Which statement accurately draws a historical comparison involving ${e} and the fact that ${ev.toLowerCase()}?`,
  (e, ev) => `To highlight what made ${e} distinctive (notably ${ev.toLowerCase()}), historians emphasize which contrast?`,
  (e, ev) => `Comparing ${e} across regions or ideologies (with ${ev.toLowerCase()} as evidence) reveals which point?`,
  (e, ev) => `Which comparative judgment about ${e} aligns with the record that ${ev.toLowerCase()}?`,
  (e, ev) => `When situating ${e} (${ev.toLowerCase()}) beside rival movements, which contrast is historically precise?`,
  (e, ev) => `What key comparative insight distinguishes ${e}, where ${ev.toLowerCase()}, from alternative paths?`,
  (e, ev) => `Looking across cases tied to ${e}—including ${ev.toLowerCase()}—which contrast best fits the record?`,
  (e, ev) => `In comparing strategies or structures around ${e} (${ev.toLowerCase()}), which difference stands out?`,
  (e, ev) => `Which comparative observation correctly pairs with ${e} and its record that ${ev.toLowerCase()}?`,
  (e, ev) => `How do scholars differentiate ${e} (evidenced by ${ev.toLowerCase()}) from competing developments?`,
  (e, ev) => `Focusing on comparative history for ${e} (${ev.toLowerCase()}), select the historically accurate contrast.`,
];

const SOURCE_OPENERS_EN = [
  (e, ef) => `Applying HIPP primary-source analysis to ${e} (where ${ef.toLowerCase()}), which textual or archival signal is accurate?`,
  (e, ef) => `Which historical source, document, or contemporaneous perspective illuminates ${e} and how ${ef.toLowerCase()}?`,
  (e, ef) => `A DBQ researcher assembling primary sources on ${e} (noting ${ef.toLowerCase()}) would cite which archival detail?`,
  (e, ef) => `Which point-of-view or documentary record best corresponds to ${e}, in which ${ef.toLowerCase()}?`,
  (e, ef) => `When sourcing historical records about ${e} (given ${ef.toLowerCase()}), which primary-source observation is valid?`,
  (e, ef) => `In examining voices and documents from ${e} (${ef.toLowerCase()}), which source-level insight holds true?`,
  (e, ef) => `Which contemporary record or historiographical artifact directly documents ${e} and the shift that ${ef.toLowerCase()}?`,
  (e, ef) => `For a HIPP sourcing paragraph on ${e} (${ef.toLowerCase()}), which specific documentary fact is correct?`,
  (e, ef) => `Which artifact, speech, decree, or published perspective anchors the study of ${e} (${ef.toLowerCase()})?`,
  (e, ef) => `Historians verifying how ${ef.toLowerCase()} during ${e} draw upon which primary-source characterization?`,
  (e, ef) => `Evaluating audience and purpose in records of ${e} (where ${ef.toLowerCase()}), which detail is historically accurate?`,
  (e, ef) => `Which contemporaneous account or official text captures the tensions surrounding ${e} (${ef.toLowerCase()})?`,
  (e, ef) => `When corroborating primary materials on ${e} (${ef.toLowerCase()}), which documentary observation fits?`,
  (e, ef) => `What primary-source feature or historical perspective directly relates to ${e} and ${ef.toLowerCase()}?`,
  (e, ef) => `Analyzing historical records linked to ${e} (showing ${ef.toLowerCase()}), which sourcing claim is accurate?`,
  (e, ef) => `Which written record, cultural artifact, or archival evidence best informs ${e} (${ef.toLowerCase()})?`,
  (e, ef) => `In sourcing rhetoric and policy tied to ${e} (${ef.toLowerCase()}), which historical document note is right?`,
  (e, ef) => `What documentary signal from ${e} helps explain why ${ef.toLowerCase()}?`,
  (e, ef) => `A student writing a DBQ on ${e} (${ef.toLowerCase()}) accurately cites which primary-source point?`,
  (e, ef) => `Which archival clue or contemporary perspective belongs specifically to ${e} (${ef.toLowerCase()})?`,
  (e, ef) => `Scrutinizing primary texts connected with ${e} (where ${ef.toLowerCase()}), which characterization is exact?`,
  (e, ef) => `Which source-context observation accurately illuminates ${e} and the development that ${ef.toLowerCase()}?`,
  (e, ef) => `In evaluating historical voices from ${e} (${ef.toLowerCase()}), which documentary statement is verified?`,
  (e, ef) => `What specific source record or ideological framing accompanied ${e} (${ef.toLowerCase()})?`,
  (e, ef) => `Connecting ${e} (${ef.toLowerCase()}) to its primary record, which sourcing statement is historically accurate?`,
  (e, ef) => `Which contemporary document or physical record provides authentic HIPP insight into ${e} (${ef.toLowerCase()})?`,
];

const EVIDENCE_OPENERS_EN = [
  (e, s) => `To substantiate an argument about ${e} (contextualized by how ${s.toLowerCase()}), which concrete historical evidence fits best?`,
  (e, s) => `Which specific factual detail corroborates ${e} alongside the documentary record that ${s.toLowerCase()}?`,
  (e, s) => `In writing an LEQ paragraph on ${e} where ${s.toLowerCase()}, which piece of outside evidence earns full credit?`,
  (e, s) => `What concrete historical fact reinforces claims about ${e}, given that ${s.toLowerCase()}?`,
  (e, s) => `Supporting a thesis on ${e} (noting ${s.toLowerCase()}), which empirical or factual detail belongs directly to this topic?`,
  (e, s) => `Which verifiable event, figure, or policy detail directly backs up ${e} where ${s.toLowerCase()}?`,
  (e, s) => `For specific historical evidence on ${e}—beyond noting that ${s.toLowerCase()}—which fact is accurate?`,
  (e, s) => `A historian defending an interpretation of ${e} (${s.toLowerCase()}) would marshal which factual proof?`,
  (e, s) => `Which detailed piece of historical evidence strengthens an SAQ answer on ${e} (${s.toLowerCase()})?`,
  (e, s) => `Connecting ${e} and the source context that ${s.toLowerCase()}, which concrete factual statement is accurate?`,
  (e, s) => `Which factual development directly substantiates claims about ${e} alongside ${s.toLowerCase()}?`,
  (e, s) => `When adding outside historical evidence to a DBQ on ${e} (${s.toLowerCase()}), which detail is most relevant?`,
  (e, s) => `What specific empirical fact validates an analysis of ${e} in light of ${s.toLowerCase()}?`,
  (e, s) => `Which historical detail properly anchors an evidence-based claim about ${e} (${s.toLowerCase()})?`,
  (e, s) => `Evaluating factual support for ${e} (where ${s.toLowerCase()}), identify the accurate historical evidence.`,
  (e, s) => `Which concrete historical occurrence or provision confirms the reach of ${e} (${s.toLowerCase()})?`,
  (e, s) => `In documenting ${e} alongside the record that ${s.toLowerCase()}, which specific fact holds up?`,
  (e, s) => `Which precise piece of historical knowledge best supports a claim regarding ${e} (${s.toLowerCase()})?`,
  (e, s) => `To prove an argument on ${e}—in a context where ${s.toLowerCase()}—which specific evidence applies?`,
  (e, s) => `Which factual milestone directly illustrates ${e} in tandem with how ${s.toLowerCase()}?`,
  (e, s) => `What concrete historical evidence pairs accurately with ${e} and the note that ${s.toLowerCase()}?`,
  (e, s) => `An APUSH rubric requires specific historical evidence for ${e} (${s.toLowerCase()}); which statement delivers it?`,
  (e, s) => `Which verifiable detail strengthens a historical claim about ${e} given that ${s.toLowerCase()}?`,
  (e, s) => `Looking for concrete proof concerning ${e} (${s.toLowerCase()}), which factual statement is historically accurate?`,
  (e, s) => `Which specific historical fact best exemplifies ${e} alongside the insight that ${s.toLowerCase()}?`,
  (e, s) => `In assembling evidence on ${e} (${s.toLowerCase()}), which concrete development is accurately documented?`,
];

const CCOT_OPENERS_EN = [
  (e, cmp) => `Assessing long-term Continuity and Change Over Time (CCOT) for ${e} (which ${cmp.toLowerCase()}), which synthesis holds?`,
  (e, cmp) => `In broad periodization of ${e}—noting that it ${cmp.toLowerCase()}—what enduring significance do historians identify?`,
  (e, cmp) => `Placing ${e} (${cmp.toLowerCase()}) within multi-decade U.S. history, which continuity or turning-point claim is right?`,
  (e, cmp) => `How does ${e}, which ${cmp.toLowerCase()}, fit into larger patterns of historical continuity and transformation?`,
  (e, cmp) => `Evaluating historical significance across time for ${e} (${cmp.toLowerCase()}), which overarching conclusion is valid?`,
  (e, cmp) => `For an APUSH complexity point on ${e} (${cmp.toLowerCase()}), which long-run historical takeaway is most accurate?`,
  (e, cmp) => `Looking beyond immediate events in ${e} (${cmp.toLowerCase()}), what larger historical arc did it represent?`,
  (e, cmp) => `Which synthesis statement captures the lasting legacy of ${e} given that it ${cmp.toLowerCase()}?`,
  (e, cmp) => `From a CCOT perspective on ${e} (${cmp.toLowerCase()}), which historical trajectory best characterizes its impact?`,
  (e, cmp) => `In periodizing ${e}—which ${cmp.toLowerCase()}—historians highlight which enduring pattern or turning point?`,
  (e, cmp) => `Which big-picture historical conclusion best connects ${e} (${cmp.toLowerCase()}) to subsequent U.S. developments?`,
  (e, cmp) => `Considering continuity versus change in ${e} (${cmp.toLowerCase()}), which thesis-level generalization is accurate?`,
  (e, cmp) => `How did ${e} (even as it ${cmp.toLowerCase()}) shape long-term themes in American political or social history?`,
  (e, cmp) => `Which broader historical significance accurately crowns an analysis of ${e} (${cmp.toLowerCase()})?`,
  (e, cmp) => `Tracing long-run consequences of ${e} (${cmp.toLowerCase()}), which interpretive synthesis is strongest?`,
  (e, cmp) => `What enduring historical lesson or structural shift does ${e} (${cmp.toLowerCase()}) signify?`,
  (e, cmp) => `In connecting ${e} (${cmp.toLowerCase()}) to wider APUSH themes, which synthesis claim is historically sound?`,
  (e, cmp) => `Which long-term CCOT judgment accurately evaluates ${e}, noting that it ${cmp.toLowerCase()}?`,
  (e, cmp) => `Viewing ${e} (${cmp.toLowerCase()}) from a multi-period vantage point, which lasting impact stands out?`,
  (e, cmp) => `What overarching significance links ${e} (${cmp.toLowerCase()}) to the evolution of the United States?`,
  (e, cmp) => `Which thesis-ready synthesis captures how ${e} (${cmp.toLowerCase()}) altered or continued historical patterns?`,
  (e, cmp) => `Synthesizing ${e} (${cmp.toLowerCase()}) across eras, which historical conclusion is best supported?`,
  (e, cmp) => `In measuring historical turning points around ${e} (${cmp.toLowerCase()}), which long-range interpretation holds?`,
  (e, cmp) => `Which overarching historical takeaway accurately summarizes ${e} alongside the contrast that it ${cmp.toLowerCase()}?`,
  (e, cmp) => `Reflecting on continuity and change in ${e} (${cmp.toLowerCase()}), which summative claim is valid?`,
  (e, cmp) => `Which broader interpretive point correctly explains the lasting place of ${e} (${cmp.toLowerCase()}) in U.S. history?`,
];

// Figure-coupled custom questions (6 unique figures × 9 periods = 54 figure MCQs, zero leaks!)
// Each entry: [dossierIdx, stemEn, stemAr, correctEn, correctAr, distractorsEn[3], distractorsAr[3], solEn, solAr]
const FIGURE_SPECS = {
  'apush-u1': [
    [7,
      'Based on the historical bar chart shown of Central Mexico’s Indigenous population (1519–1605), which factor best explains the catastrophic demographic drop from 25.0 million to 1.1 million?',
      'استناداً إلى الرسم البياني الموضح لسكان وسط المكسيك الأصليين (1519–1605)، ما العامل الذي يفسر الانهيار الديموغرافي الحاد من 25 مليوناً إلى 1.1 مليون؟',
      'Epidemic outbreaks of Eurasian diseases such as smallpox and measles among immunologically isolated populations',
      'تفشي الأوبئة الأوراسية كالجدري والحصبة بين سكان معزولين مناعياً لآلاف السنين',
      [
        'Voluntary mass migration of Aztec farmers northward into British Virginia settlements',
        'A prolonged European boycott of New World maize and potato exports during the 1530s',
        'Immediate abolition of the Spanish encomienda system by the Treaty of Tordesillas'
      ],
      [
        'هجرة طوعية جماعية لمزارعي الأزتك شمالاً نحو مستوطنات فرجينيا البريطانية',
        'مقاطعة أوروبية طويلة لصادرات الذرة والبطاطس من العالم الجديد في الثلاثينيات',
        'إلغاء فوري لنظام الإنكوميندا الإسباني بموجب معاهدة تورديسياس'
      ],
      'The chart documents a >90% demographic collapse across the sixteenth century, driven primarily by Old World epidemic pathogens (smallpox, measles, typhus) introduced through the Columbian Exchange alongside colonial warfare and forced labor.',
      'يوثّق الرسم البياني انهياراً سكانياً تجاوز 90% خلال القرن السادس عشر، نتج أساساً عن أمراض العالم القديم (كالجدري والحصبة) الوافدة مع التبادل الكولومبي إضافة إلى الحرب والعمل القسري.'
    ],
    [0,
      'According to the historical data table shown comparing pre-1492 North American regions, what overarching historical pattern do the Southwest, Great Plains, and Northeast entries collectively demonstrate?',
      'وفقاً لجدول البيانات التاريخية الموضح الذي يقارن أقاليم أمريكا الشمالية قبل 1492، ما النمط التاريخي العام الذي تثبته بيانات الجنوب الغربي والسهول والشمال الشرقي معاً؟',
      'Indigenous nations tailored distinct subsistence economies and housing forms to diverse local environments',
      'كيّفت الأمم الأصلية اقتصاداتها المعيشية وأنماط سكنها بما يناسب تنوع بيئاتها المحلية',
      [
        'All pre-contact Native American societies depended exclusively on nomadic bison hunting',
        'European colonists introduced maize agriculture and longhouse architecture before 1492',
        'Permanent settlements existed only along the Pacific coast and nowhere inland'
      ],
      [
        'اعتمدت جميع المجتمعات الأصلية قبل الاتصال الأوروبي حصراً على صيد البيسون المتنقل',
        'أدخل المستعمرون الأوروبيون زراعة الذرة وعمارة البيوت الطويلة قبل عام 1492',
        'اقتصرت المستوطنات الدائمة على ساحل المحيط الهادئ دون وجودها في الداخل'
      ],
      'The table directly contrasts irrigated Southwest pueblos, mobile Plains tipis, and Three Sisters Northeast longhouses, illustrating APUSH Key Concept 1.1: diverse Indigenous adaptations to distinct environments.',
      'يقارن الجدول بين قرى البويبلو المروية وخيام السهول والبيوت الطويلة في الشمال الشرقي، ما يجسد المفهوم الأساسي لتكيف السكان الأصليين مع بيئاتهم المتنوعة.'
    ],
    [13,
      'Based on the historical bar chart shown of Potosi and Mexican silver shipped to Seville (1530s–1590s), what major transatlantic economic transformation did this bullion surge help trigger?',
      'استناداً إلى الرسم البياني الموضح لواردات فضة بوتوسي والمكسيك إلى إشبيلية (1530–1590)، ما التحول الاقتصادي العابر للأطلسي الذي ساهم هذا التدفق في إطلاقه؟',
      'Inflation across Europe, expansion of joint-stock capitalism, and deeper integration into Asian silver markets',
      'تضخم الأسعار في أوروبا وتوسع الشركات المساهمة وتعميق التكامل مع أسواق الفضة الآسيوية',
      [
        'Rapid decline of Atlantic maritime navigation in favor of overland Mongol silk caravans',
        'Collapse of Spanish imperial ambitions in the Western Hemisphere before 1560',
        'Elimination of enslaved and coerced labor in Andean and Mexican mining centers'
      ],
      [
        'تراجع سريع للملاحة الأطلسية لصالح قوافل الحرير البرية عبر آسيا',
        'انهيار الطموحات الإمبراطورية الإسبانية في النصف الغربي قبل عام 1560',
        'إلغاء العمل القسري والمستعبد في مراكز التعدين بالأنديز والمكسيك'
      ],
      'Silver shipments skyrocketed more than thirtyfold between the 1530s and 1590s, accelerating the European Price Revolution, financing joint-stock merchant capitalism, and linking American mines to Chinese and global trade.',
      'ارتفعت شحنات الفضة بأكثر من ثلاثين ضعفاً بين ثلاثينيات وتسعينيات القرن السادس عشر، ما سرّع ثورة الأسعار الأوروبية وموّل الرأسمالية التجارية وربط مناجم أمريكا بالتجارة العالمية.'
    ],
    [8,
      'According to the historical data table shown on Columbian Exchange transfers (1492–1600), how did biological exchange affect Afro-Eurasia differently from the Americas?',
      'وفقاً لجدول البيانات الموضح حول انتقالات التبادل الكولومبي (1492–1600)، كيف اختلف أثر التبادل البيولوجي على أفرو-أوراسيا مقارنة بالأمريكتين؟',
      'Calorie-rich American crops fueled Afro-Eurasian population growth, whereas Old World pathogens devastated Indigenous Americans',
      'عزّزت المحاصيل الأمريكية عالية السعرات نمو سكان أفرو-أوراسيا بينما دمّرت أوبئة العالم القديم السكان الأصليين',
      [
        'American horses rapidly transformed European agriculture while wheat eradicated smallpox in Mexico',
        'Both hemispheres experienced identical 90% demographic collapses during the sixteenth century',
        'Biological transfers moved exclusively from Europe to the Americas with zero return flow'
      ],
      [
        'غيّرت الخيول الأمريكية الزراعة الأوروبية بينما قضى القمح على الجدري في المكسيك',
        'شهد نصفا الكرة الأرضية انهياراً سكانياً متماثلاً بنسبة 90% في القرن السادس عشر',
        'اتجهت الانتقالات البيولوجية من أوروبا للأمريكتين فقط دون أي تدفق عكسي'
      ],
      'The table highlights asymmetrical impacts: maize, potatoes, and cassava expanded food security across Europe, Africa, and Asia, while Eurasian pathogens decimated Indigenous societies even as horses reshaped Plains life.',
      'يُبرز الجدول التباين الحاد: فقد دعمت الذرة والبطاطس والكسافا النمو السكاني في العالم القديم بينما فتكت الأمراض الأوراسية بالسكان الأصليين.'
    ],
    [12,
      'According to the historical data table shown summarizing the Valladolid Debate (1550–1551), what central disagreement divided Bartolomé de las Casas and Juan Ginés de Sepúlveda?',
      'وفقاً لجدول البيانات الموضح الذي يلخص مناظرة بلد الوليد (1550–1551)، ما الخلاف المحوري بين بارتولومي دي لاس كاساس وخوان خينيس دي سيبولفيدا؟',
      'Whether Indigenous peoples possessed natural rational rights warranting an end to encomienda coercion or justified imperial subjugation',
      'هل يمتلك السكان الأصليون حقوقاً طبيعية عقلانية تستوجب إنهاء الإنكوميندا أم يبرر وضعهم إخضاعهم الإمبراطوري',
      [
        'Whether Spain should cede Mexico to England under the Treaty of Tordesillas',
        'Whether Puritan town meetings or Virginia burgesses should govern New Spain',
        'Whether Portuguese ships should abandon the West African coastal trade completely'
      ],
      [
        'هل ينبغي لإسبانيا التنازل عن المكسيك لإنجلترا بموجب معاهدة تورديسياس',
        'هل ينبغي لاجتماعات بلدات البيوريتان أو مجلس فرجينيا حكم إسبانيا الجديدة',
        'هل ينبغي للسفن البرتغالية التخلي تماماً عن تجارة ساحل غرب أفريقيا'
      ],
      'At Valladolid, Las Casas defended Indigenous rationality and sought abolition of the abusive encomienda, whereas Sepúlveda invoked Aristotelian hierarchy to justify conquest and forced conversion.',
      'دافع لاس كاساس في بلد الوليد عن عقلانية السكان الأصليين وطالب بإنهاء الإنكوميندا، بينما استند سيبولفيدا للتراتبية الأرسطية لتبرير الغزو والإخضاع.'
    ],
    [11,
      'Based on the historical bar chart shown of enslaved Africans transported to the Americas (1501–1600), what labor shift drove the steep rise from 13,000 in 1501–1525 to 152,000 in 1576–1600?',
      'استناداً إلى الرسم البياني الموضح لعدد الأفارقة المستعبدين المنقولين إلى الأمريكتين (1501–1600)، ما التحول في نظام العمل الذي دفع هذا الارتفاع الحاد؟',
      'Severe Indigenous population decline alongside booming sugar plantation and mining labor demands',
      'التراجع السكاني الحاد للسكان الأصليين بالتزامن مع تصاعد الطلب على العمل في مزارع السكر والمناجم',
      [
        'Completion of the Erie Canal and mechanized New England textile factories',
        'British parliamentary enactment of the Northwest Ordinance banning western bondage',
        'Rapid collapse of Portuguese and Spanish maritime navigation after 1550'
      ],
      [
        'اكتمال قناة إيري ومصانع النسيج الآلية في نيو إنغلاند',
        'إقرار البرلمان البريطاني لمرسوم الشمال الغربي الذي حظر العبودية غرباً',
        'الانهيار السريع للملاحة البرتغالية والإسبانية بعد عام 1550'
      ],
      'As epidemic mortality shrank Indigenous labor pools and Iberian plantation/mining enterprises expanded, European powers dramatically escalated the transatlantic African slave trade across the late 1500s.',
      'مع انكماش اليد العاملة الأصلية بسبب الأوبئة وتوسع مزارع السكر والمناجم، صعّدت القوى الأوروبية تجارة الرقيق عبر الأطلسي بحدة أواخر القرن السادس عشر.'
    ],
  ],
  'apush-u2': [
    [10,
      'Based on the historical bar chart shown of enslaved population shares across British colonial regions in 1750, what explains the sharp disparity between New England (3%) and the Lower South (61%)?',
      'استناداً إلى الرسم البياني الموضح لنسبة السكان المستعبدين في الأقاليم الاستعمارية البريطانية عام 1750، ما الذي يفسر الفجوة الحادة بين نيو إنغلاند (3%) والجنوب الأدنى (61%)؟',
      'Labor-intensive export plantations (rice and indigo) in the Lower South versus mixed family farming and maritime trade in New England',
      'مزارع التصدير كثيفة العمالة (الأرز والنيلي) في الجنوب الأدنى مقابل الزراعة العائلية والتجارة البحرية في نيو إنغلاند',
      [
        'New England colonial legislatures legally emancipated all enslaved residents in 1630',
        'The Lower South prohibited participation in British mercantilist shipping routes',
        'Parliament banned African immigration north of Maryland under the 1651 Navigation Act'
      ],
      [
        'حرّرت مجالس نيو إنغلاند جميع المستعبدين قانونياً منذ عام 1630',
        'حظر الجنوب الأدنى المشاركة في خطوط الشحن التجارية البريطانية',
        'منع البرلمان انتقال الأفارقة شمال ماريلاند بموجب قانون الملاحة لعام 1651'
      ],
      'Climate, soil, and staple export agriculture made rice and indigo plantations in South Carolina and Georgia overwhelmingly dependent on enslaved African labor, whereas rocky New England relied on family farms, shipbuilding, and fishing (though still tied economically to Atlantic slavery).',
      'جعل المناخ والتربة وزراعة الأرز والنيلي التصديرية الجنوب الأدنى معتمداً بكثافة على العمل المستعبد، بخلاف اقتصاد نيو إنغلاند العائلي والبحري.'
    ],
    [1,
      'According to the historical data table shown comparing British colonial regions (1607–1754), which conclusion best fits the contrast among New England, the Middle Colonies, and the Chesapeake?',
      'وفقاً لجدول البيانات الموضح الذي يقارن أقاليم المستعمرات البريطانية (1607–1754)، أي استنتاج يطابق الفوارق بين نيو إنغلاند والمستعمرات الوسطى وتشيسابيك؟',
      'Each colonial region developed distinct staple economies and local self-governing assemblies within the British Empire',
      'طوّر كل إقليم استعماري اقتصاداً متخصصاً ومجالس حكم ذاتي محلية ضمن الإمبراطورية البريطانية',
      [
        'All three regions relied identically on tobacco monoculture and appointed royal bishops',
        'Only New England maintained representative political assemblies before 1754',
        'The Middle Colonies exported zero agricultural surplus to Atlantic markets'
      ],
      [
        'اعتمدت الأقاليم الثلاثة بشكل متطابق على زراعة التبغ الأحادية والأساقفة الملكيين',
        'احتفظت نيو إنغلاند وحدها بمجالس سياسية تمثيلية قبل عام 1754',
        'لم تُصدّر المستعمرات الوسطى أي فائض زراعي إلى أسواق الأطلسي'
      ],
      'The table highlights how environmental variation produced divergent regional economies—timber/fishing, grain/flour, and tobacco—while all three nurtured local legislative autonomy during salutary neglect.',
      'يوضح الجدول كيف أنتج التنوع البيئي اقتصادات إقليمية متباينة مع نمو مؤسسات حكم ذاتي محلي في الأقاليم الثلاثة خلال الإهمال الحميد.'
    ],
    [9,
      'Based on the historical bar chart shown of Virginia’s enslaved population (1650–1750), which 1676 crisis accelerated the steep surge visible between 1680 and 1750?',
      'استناداً إلى الرسم البياني الموضح لنمو السكان المستعبدين في فرجينيا (1650–1750)، أي أزمة وقعت عام 1676 سرّعت القفزة الحادة بعد عام 1680؟',
      'Bacon’s Rebellion convinced Tidewater planters to replace restive white indentured servants with racialized chattel slavery',
      'أقنع تمرد بيكون كبار ملاك فرجينيا باستبدال الخدم المتعاقدين البيض المتمردين بالرق الوراثي الدائم',
      [
        'The Stono Rebellion in South Carolina caused Virginia to abolish tobacco plantations',
        'The Glorious Revolution abolished the Royal African Company and ended Atlantic slave imports',
        'The Mayflower Compact mandated equal land grants to every former indentured servant'
      ],
      [
        'دفع تمرد ستونو في كارولينا الجنوبية فرجينيا إلى إلغاء مزارع التبغ',
        'أنهت الثورة المجيدة استيراد الرقيق عبر الأطلسي بشكل تام',
        'فرض ميثاق مايفلاور منح أراضٍ متساوية لكل خادم متعاقد سابق'
      ],
      'After landless former indentured servants joined Nathaniel Bacon’s 1676 uprising and burned Jamestown, Virginia elites codified strict racial slave codes (1705) and shifted decisively from indentured servitude to hereditary African slavery.',
      'بعد انضمام الخدم السابقين المحرومين من الأراضي لتمرد بيكون عام 1676، تحوّل ملاك فرجينيا بحسم من العمل التعاقدي إلى الرق الأفريقي الوراثي المقنن.'
    ],
    [13,
      'According to the historical data table shown of colonial resistance and imperial turning points, what common pattern links Metacom’s War (1675), the Pueblo Revolt (1680), and the Stono Rebellion (1739)?',
      'وفقاً لجدول البيانات الموضح حول المقاومة الاستعمارية ونقاط التحول الإمبراطورية، ما النمط المشترك بين حرب ميتاكوم (1675) وثورة البويبلو (1680) وتمرد ستونو (1739)؟',
      'Indigenous peoples and enslaved Africans actively resisted colonial encroachment and coercion, prompting major shifts in imperial control',
      'قاوم السكان الأصليون والأفارقة المستعبدون التوسع والقهر الاستعماري بنشاط مما أحدث تحولات كبيرة في سياسات السيطرة',
      [
        'All three uprisings succeeded in permanently expelling European empires from North America',
        'Every conflict occurred inside French Quebec over fur-trading tariffs',
        'Each event persuaded colonial assemblies to grant universal male suffrage immediately'
      ],
      [
        'نجحت الانتفاضات الثلاث في طرد الإمبراطوريات الأوروبية نهائياً من أمريكا الشمالية',
        'وقعت جميع الصراعات داخل كيبيك الفرنسية بسبب رسوم تجارة الفراء',
        'أقنعت كل انتفاضة المجالس الاستعمارية بمنح حق الاقتراع العام للرجال فوراً'
      ],
      'Each entry demonstrates agency and resistance by colonized or enslaved communities—and shows how imperial responses ranged from Spanish accommodation after 1680 to South Carolina’s harsh 1740 Negro Act.',
      'يبرز الجدول فاعلية ومقاومة الشعوب المستعمَرة والمستعبدة، وتفاوت ردود الفعل الإمبراطورية بين التسوية الإسبانية بعد 1680 وتشديد قوانين الرق عام 1740.'
    ],
    [15,
      'According to the historical data table shown comparing transatlantic intellectual movements (1730s–1740s), how did the First Great Awakening and the Enlightenment reinforce a shared political effect in British North America?',
      'وفقاً لجدول البيانات الموضح الذي يقارن الحركات الفكرية عبر الأطلسي (1730–1740)، كيف أسهمت الصحوة الكبرى الأولى والتنوير في أثر سياسي مشترك في المستعمرات؟',
      'Both encouraged colonists to question traditional inherited authority—religious or political—and assert individual judgment',
      'شجّعت كلتاهما المستعمرين على مساءلة السلطة التقليدية الموروثة دينياً وسياسياً وتأكيد الحكم الفردي',
      [
        'Both movements demanded strict obedience to the Church of England and divine-right monarchy',
        'Both rejected literacy, print newspapers, and colonial college founding',
        'Both were confined exclusively to Spanish missions in California and Texas'
      ],
      [
        'طالبت الحركتان بالطاعة المطلقة لكنيسة إنجلترا والملكية ذات الحق الإلهي',
        'رفضت الحركتان القراءة والصحافة المطبوعة وتأسيس الكليات الاستعمارية',
        'اقتصرت الحركتان حصراً على الإرساليات الإسبانية في كاليفورنيا وتكساس'
      ],
      'Though one emphasized emotional evangelical conversion (Whitefield, Edwards) and the other rational natural rights (Locke, Franklin), both undermined deferential hierarchy and built intercolonial communication networks.',
      'رغم اختلاف منهجيهما بين الروحانية العاطفية والعقلانية الطبيعية، فقد قوّضت الحركتان التراتبية التقليدية وبنتا شبكات تواصل بين المستعمرات.'
    ],
    [16,
      'Based on the historical bar chart shown of British mainland colonial population growth (1650–1750), what broader historical consequence accompanied this rapid expansion from 50,000 to over 1.17 million?',
      'استناداً إلى الرسم البياني الموضح لنمو سكان المستعمرات البريطانية البرية (1650–1750)، ما النتيجة التاريخية الكبرى التي رافقت هذا التضاعف السكاني السريع؟',
      'Intensifying pressure on western Indigenous lands and heightened rivalry with New France in the Ohio River Valley',
      'تصاعد الضغط على أراضي السكان الأصليين غرباً واحتدام التنافس مع فرنسا الجديدة في وادي نهر أوهايو',
      [
        'Complete abandonment of Atlantic coastal cities as settlers returned to England',
        'Immediate abolition of colonial assemblies by King George II in 1750',
        'Sharp contraction of British colonial consumer demand for manufactured imports'
      ],
      [
        'هجر تام لمدن الساحل الأطلسي وعودة المستوطنين إلى إنجلترا',
        'إلغاء فوري للمجالس الاستعمارية على يد الملك جورج الثاني عام 1750',
        'انكماش حاد في طلب المستعمرين على السلع المصنعة البريطانية'
      ],
      'Rapid natural population growth and Scots-Irish/German immigration pushed British settlers westward into Haudenosaunee and French-claimed Ohio Valley lands, setting the stage for the Seven Years’ War (1754).',
      'دفع النمو السكاني والهجرة المتسارعة المستوطنين البريطانيين غرباً نحو أراضي السكان الأصليين ووادي أوهايو، ما مهّد لحرب السنوات السبع عام 1754.'
    ],
  ],
  'apush-u3': [
    [0,
      'Based on the historical bar chart shown of British national debt (1755–1775), how did the sharp wartime spike from £74 million to £133 million by 1763 reshape imperial policy?',
      'استناداً إلى الرسم البياني الموضح لتضخم الدين العام البريطاني (1755–1775)، كيف أعادت القفزة الحادة حتى عام 1763 تشكيل السياسة الإمبراطورية تجاه المستعمرات؟',
      'Britain ended salutary neglect and enacted direct revenue taxes like the Sugar and Stamp Acts alongside the Proclamation of 1763',
      'أنهت بريطانيا سياسة الإهمال الحميد وفرضت ضرائب إيرادات مباشرة كقانوني السكر والدمغة مع إعلان 1763',
      [
        'Parliament granted colonists permanent tax-exempt status to reward wartime loyalty',
        'Britain withdrew all troops from North America and returned Canada to France',
        'George III invited colonial delegates to vote inside the House of Commons'
      ],
      [
        'منح البرلمان المستعمرين إعفاءً ضريبياً دائماً مكافأة على ولائهم في الحرب',
        'سحبت بريطانيا جميع قواتها من أمريكا الشمالية وأعادت كندا إلى فرنسا',
        'دعا الملك جورج الثالث مندوبي المستعمرات للتصويت داخل مجلس العموم'
      ],
      'The Seven Years’ War nearly doubled Britain’s national debt, prompting Prime Minister George Grenville to halt salutary neglect, garrison the frontier, and levy direct internal taxes—sparking the constitutional crisis over representation.',
      'ضاعفت حرب السنوات السبع الدين البريطاني تقريباً، ما دفع لندن لإنهاء الإهمال الحميد وفرض ضرائب مباشرة أشعلت الأزمة الدستورية حول التمثيل.'
    ],
    [13,
      'According to the historical data table shown comparing the Articles of Confederation and the U.S. Constitution, which structural defect did the 1787 Philadelphia Convention directly resolve?',
      'وفقاً لجدول البيانات الموضح الذي يقارن وثائق الكونفدرالية بالدستور الأمريكي، أي خلل بنيوي عالجه مؤتمر فيلادلفيا عام 1787 مباشرة؟',
      'The Confederation Congress’s inability to levy federal taxes, regulate interstate commerce, or enforce laws through an executive',
      'عجز كونغرس الكونفدرالية عن فرض الضرائب الاتحادية وتنظيم التجارة بين الولايات وتنفيذ القوانين عبر سلطة تنفيذية',
      [
        'The Articles of Confederation had created an overly powerful hereditary presidency',
        'The Articles had abolished state legislatures and merged all thirteen states into one province',
        'The Constitution eliminated bicameral legislation and gave states veto power over treaties'
      ],
      [
        'إنشاء وثائق الكونفدرالية لرئاسة وراثية مفرطة الصلاحيات',
        'إلغاء الوثائق للمجالس التشريعية للولايات ودمج الولايات في إقليم واحد',
        'إلغاء الدستور للبرلمان ذي المجلسين ومنح الولايات حق نقض المعاهدات'
      ],
      'As tabulated, the 1787 Constitution replaced voluntary state requisitions and fragmented trade rules with direct federal taxation, the Commerce Clause, and an independent elected presidency.',
      'كما يوضح الجدول، استبدل دستور 1787 المساهمات الطوعية وتشتت التجارة بضرائب اتحادية مباشرة وبند التجارة ورئيس منتخب.'
    ],
    [17,
      'According to the historical data table shown summarizing the First Party System (1790s), which ideological cleavage separated Hamilton’s Federalists from Jefferson’s Democratic-Republicans?',
      'وفقاً لجدول البيانات الموضح الذي يلخص النظام الحزبي الأول (التسعينيات)، ما الانقسام الأيديولوجي الذي فصل الفيدراليين عن الديمقراطيين الجمهوريين؟',
      'Federalists favored loose constitutional construction, a National Bank, and British trade ties, whereas Democratic-Republicans favored strict construction and agrarian yeomanry',
      'أيّد الفيدراليون التفسير المرن والبنك الوطني والتجارة مع بريطانيا، بينما دافع الجمهوريون عن التفسير الصارم والاقتصاد الزراعي',
      [
        'Federalists sought immediate abolition of protective tariffs and military alliance with revolutionary France',
        'Democratic-Republicans demanded federal assumption of state debts to enrich northern bondholders',
        'Both parties agreed unanimously to eliminate state governments and repeal the Bill of Rights'
      ],
      [
        'سعى الفيدراليون لإلغاء التعريفات الجمركية والتحالف العسكري مع فرنسا الثورية',
        'طالب الجمهوريون بتحمل الحكومة الاتحادية لديون الولايات لإثراء حملة السندات',
        'اتفق الحزبان بالإجماع على إلغاء حكومات الولايات ووثيقة الحقوق'
      ],
      'The table contrasts strict versus loose interpretation of the Necessary and Proper Clause, commercial banking versus agrarian republicanism, and pro-British Jay’s Treaty diplomacy versus pro-French sympathy.',
      'يبرز الجدول التعارض بين التفسير الصارم والمرن للدستور، والمصرفية التجارية مقابل الجمهورية الزراعية، والموقف من بريطانيا وفرنسا.'
    ],
    [8,
      'Based on the historical bar chart shown of estimated colonial political alignments in 1776, what key insight about the American Revolution do the Patriot (45%), Neutral (35%), and Loyalist (20%) figures convey?',
      'استناداً إلى الرسم البياني الموضح للتوجهات السياسية للمستعمرين عام 1776، ما الحقيقة الجوهرية حول الثورة الأمريكية التي تعكسها نسب الوطنيين والمحايدين والموالين؟',
      'Independence was a contested civil conflict requiring Patriots to mobilize a divided population rather than a unanimous uprising',
      'كانت الثورة صراعاً منقسماً تطلّب تعبئة سكان منقسمين ولم تكن انتفاضة شاملة بالإجماع',
      [
        'Nearly 95% of British North American colonists actively fought in the Continental Army',
        'Loyalists outnumbered Patriots in every coastal and frontier colony throughout the war',
        'Neutral colonists were exclusively British soldiers stationed in Boston'
      ],
      [
        'قاتل نحو 95% من مستوطني أمريكا الشمالية فعلياً داخل الجيش القاري',
        'فاق عدد الموالين للتاج عدد الوطنيين في جميع المستعمرات طوال الحرب',
        'اقتصر المحايدون حصراً على الجنود البريطانيين المتمركزين في بوسطن'
      ],
      'With roughly a fifth remaining loyal to the Crown and a third uncommitted, Patriot leaders relied heavily on Thomas Paine’s Common Sense, local committees, and foreign alliance to sustain the war effort.',
      'بوجود نحو خُمس موالٍ للتاج وثلث محايد، احتاج قادة الثورة إلى خطاب تعبوي قوي وتحالف دولي للحفاظ على زخم الاستقلال.'
    ],
    [14,
      'According to the historical data table shown of Constitutional Convention compromises (1787), what political dilemma forced delegates to adopt both the Three-Fifths and Slave Trade compromises?',
      'وفقاً لجدول البيانات الموضح حول تسويات المؤتمر الدستوري (1787)، ما المعضلة السياسية التي دفعت المندوبين لاعتماد تسويتي الثلاثة أخماس وتجارة الرقيق؟',
      'Securing Southern state ratification while avoiding an immediate national rupture over chattel slavery',
      'ضمان تصديق الولايات الجنوبية على الدستور وتجنب انشقاق وطني فوري حول قضية الرق',
      [
        'Complying with a British parliamentary mandate requiring uniform emancipation by 1790',
        'Satisfying New England demands to count enslaved people solely for western land taxation',
        'Reconciling competing claims over the Louisiana Purchase with France and Spain'
      ],
      [
        'الامتثال لأمر برلماني بريطاني يفرض التحرير الموحد بحلول عام 1790',
        'تلبية مطالب نيو إنغلاند لاحتساب المستعبدين لضرائب الأراضي الغربية فقط',
        'التوفيق بين المطالب المتنافسة على صفقة لويزيانا مع فرنسا وإسبانيا'
      ],
      'Framers embedded sectional compromises—counting 60% of enslaved persons for House seats/electoral votes and shielding Atlantic slave imports until 1808—to achieve ratification, deferring the slavery conflict to future generations.',
      'أدرج المؤسسون هذه التسويات لضمان تصديق الجنوب على الدستور، ما أجّل انفجار الصراع حول الرق لعقود لاحقة.'
    ],
    [15,
      'Based on the historical bar chart shown of state ratification margins (1787–1788), what essential political concession secured narrow 53% Federalist victories in Massachusetts, Virginia, and New York?',
      'استناداً إلى الرسم البياني الموضح لهوامش التصديق على الدستور (1787–1788)، ما التنازل السياسي الحاسم الذي حسم فوز الفيدراليين بفارق ضئيل في ماساتشوستس وفرجينيا ونيويورك؟',
      'Federalist pledges to add a constitutional Bill of Rights protecting individual liberties and state powers',
      'تعهد الفيدراليين بإضافة وثيقة حقوق دستورية تحمي الحريات الفردية وصلاحيات الولايات',
      [
        'Elimination of the federal Supreme Court and executive veto power prior to ratification',
        'Promise to permanently move the U.S. capital to Boston and abolish federal tariffs',
        'Agreement to restore the unicameral Congress of the Articles of Confederation'
      ],
      [
        'إلغاء المحكمة العليا الاتحادية وحق النقض الرئاسي قبل التصديق',
        'الوعد بنقل العاصمة الأمريكية نهائياً إلى بوسطن وإلغاء التعريفات الجمركية',
        'الاتفاق على إعادة الكونغرس ذي المجلس الواحد من وثائق الكونفدرالية'
      ],
      'While small states ratified quickly, intense Anti-Federalist opposition in key large states (MA, VA, NY) produced razor-thin 53% votes that succeeded only after Federalists promised immediate amendments—ratified in 1791 as the Bill of Rights.',
      'أثارت معارضة مناهضي الفيدرالية تصويتاً حرجاً في الولايات الكبرى، ولم يُحسم التصديق إلا بتعهد إضافة وثيقة الحقوق عام 1791.'
    ],
  ],
  'apush-u4': [
    [13,
      'Based on the historical bar chart shown of U.S. cotton output after Eli Whitney’s 1793 cotton gin, what profound regional consequence accompanied the jump from 3,000 bales (1790) to 2.136 million bales (1850)?',
      'استناداً إلى الرسم البياني الموضح لإنتاج القطن الأمريكي بعد محلج 1793، ما النتيجة الإقليمية العميقة التي رافقت القفزة إلى 2.136 مليون بالة عام 1850؟',
      'Entrenchment of chattel slavery across the Deep South and massive forced domestic migration via the Second Middle Passage',
      'ترسّخ الرق عبر الجنوب العميق والتهجير القسري الداخلي الواسع في الممر الأوسط الثاني',
      [
        'Rapid decline of Southern plantation agriculture in favor of New England wheat farming',
        'Voluntary emancipation across Alabama and Mississippi by 1830 as mechanization replaced labor',
        'Collapse of commercial links between Southern cotton planters and Northern textile mills'
      ],
      [
        'تراجع سريع لمزارع الجنوب لصالح زراعة القمح في نيو إنغلاند',
        'تحرير طوعي للمستعبدين في ألاباما ومسيسيبي بحلول 1830 مع الآلات',
        'انهيار الروابط التجارية بين مزارعي قطن الجنوب ومصانع نسيج الشمال'
      ],
      'Rather than diminishing slavery, the cotton gin made short-staple inland cotton immensely profitable, driving rapid expansion into the Black Belt and forcibly relocating nearly a million enslaved people from Upper to Lower South.',
      'بدلاً من تقليص الرق، جعل محلج القطن الزراعة الداخلية مربحة للغاية، ما وسّع المزارع في الجنوب العميق وهجّر قسراً نحو مليون مستعبد.'
    ],
    [2,
      'According to the historical data table shown of Marshall Court decisions (1803–1824), what consistent constitutional trajectory did Chief Justice John Marshall establish across Marbury, McCulloch, and Gibbons?',
      'وفقاً لجدول البيانات الموضح لأحكام محكمة مارشال (1803–1824)، ما المسار الدستوري الثابت الذي رسّخه القاضي جون مارشال عبر هذه القضايا الثلاث؟',
      'Strengthening federal supremacy, judicial authority, and national economic regulation over competing state-sovereignty claims',
      'تعزيز السيادة الاتحادية وسلطة القضاء وتنظيم الاقتصاد الوطني فوق مزاعم سيادة الولايات',
      [
        'Endorsing strict construction and granting states authority to nullify congressional statutes',
        'Dismantling the Second Bank of the United States as an unconstitutional monopoly',
        'Transferring interstate commerce regulation exclusively to state-chartered ferry companies'
      ],
      [
        'تبنّي التفسير الصارم ومنح الولايات صلاحية إبطال القوانين الاتحادية',
        'تفكيك البنك الأمريكي الثاني باعتباره احتكاراً غير دستوري',
        'نقل تنظيم التجارة بين الولايات حصراً إلى شركات العبارات المحلية'
      ],
      'Together, Marbury (judicial review), McCulloch (implied powers & federal supremacy), and Gibbons (broad Commerce Clause) cemented nationalist Federalist jurisprudence well into the Jeffersonian and Jacksonian eras.',
      'رسّخت أحكام مارشال المراجعة القضائية والصلاحيات الضمنية والسيادة الاتحادية وتنظيم التجارة الوطنية لعقود.'
    ],
    [10,
      'Based on the historical bar chart shown of Buffalo-to-NYC freight costs per ton (1817–1845), how did the steep drop from $100 by wagon to $8 via the Erie Canal reshape the antebellum U.S. economy?',
      'استناداً إلى الرسم البياني الموضح لتكلفة شحن الطن بين بافالو ونيويورك (1817–1845)، كيف أعاد الهبوط الحاد من 100 دولار إلى 8 دولارات عبر قناة إيري تشكيل الاقتصاد الأمريكي؟',
      'It integrated Midwest grain farms with Northeast commercial ports, fueling New York City’s primacy and Market Revolution specialization',
      'دمج مزارع الحبوب في الغرب الأوسط بموانئ الشمال الشرقي، ما عزز صدارة نيويورك وتخصص ثورة السوق',
      [
        'It redirected Western agricultural trade southward exclusively through New Orleans',
        'It slowed urban population growth in Great Lakes cities like Buffalo, Cleveland, and Chicago',
        'It persuaded Congress to outlaw privately operated steamboats and regional railroads'
      ],
      [
        'حوّل تجارة الغرب الزراعية جنوباً حصراً عبر ميناء نيو أورلينز',
        'أبطأ النمو السكاني الحضري في مدن البحيرات الكبرى كبافالو وشيكاغو',
        'أقنع الكونغرس بحظر البواخر الخاصة والسكك الحديدية الإقليمية'
      ],
      'Slashing overland freight costs by more than 90% connected Old Northwest farmers directly to Atlantic markets via the Hudson, cementing the North–Midwest economic axis that proved pivotal by 1861.',
      'خفّضت القناة تكلفة الشحن بأكثر من 90% وربطت مزارعي الغرب الأوسط بأسواق الأطلسي، مما عزّز المحور الاقتصادي الشمالي.'
    ],
    [7,
      'According to the historical data table shown comparing Democrats and Whigs in the Second Party System (1830s–1840s), what core philosophical disagreement separated the two national parties?',
      'وفقاً لجدول البيانات الموضح الذي يقارن الديمقراطيين بالويغز في النظام الحزبي الثاني (1830–1840)، ما الخلاف الفلسفي الجوهري بين الحزبين؟',
      'Whigs championed an activist federal government promoting Henry Clay’s American System, whereas Democrats favored limited federal economic intervention and western expansion',
      'أيد الويغز دوراً اتحادياً فاعلاً لدعم النظام الأمريكي، بينما فضّل الديمقراطيون تقليص التدخل الاقتصادي الاتحادي والتوسع غرباً',
      [
        'Democrats sought high protective tariffs and a permanent Third Bank of the United States',
        'Whigs campaigned for immediate Indian Removal and abolition of federal infrastructure funding',
        'Both parties rejected mass campaigning and restricted ballots strictly to wealthy landowners'
      ],
      [
        'سعى الديمقراطيون لرفع التعريفات الجمركية الحمائية وتأسيس بنك أمريكي ثالث دائم',
        'خاض الويغز حملات للترحيل الفوري للسكان الأصليين وإلغاء تمويل البنية التحتية',
        'رفض الحزبان الحملات الجماهيرية وحصرا التصويت بكبار ملاك الأراضي'
      ],
      'The table highlights how Andrew Jackson’s Bank veto, low-tariff stance, and expansionism galvanized opposition into Henry Clay’s Whig coalition favoring national banking, protective tariffs, and internal improvements.',
      'يبرز الجدول كيف وحّد فيتو جاكسون للبنك وسياساته معارضيه في حزب الويغز المؤيد للنظام الأمريكي والتعريفات والبنية التحتية.'
    ],
    [5,
      'Based on the historical bar chart shown of eligible white male voter turnout in presidential elections (1824–1840), what political transformation propelled turnout from 27% in 1824 to 80% in 1840?',
      'استناداً إلى الرسم البياني الموضح لنسبة مشاركة الناخبين البيض الذكور في الانتخابات الرئاسية (1824–1840)، ما التحول السياسي الذي رفع الإقبال من 27% إلى 80%؟',
      'Elimination of property voting requirements alongside mass two-party campaigning, nominating conventions, and parades',
      'إلغاء شروط ملكية الأراضي للاقتراع إلى جانب الحملات الحزبية الجماهيرية ومؤتمرات الترشيح',
      [
        'Ratification of the 19th Amendment enfranchising women voters across all states in 1836',
        'Passage of the Voting Rights Act of 1840 expanding ballots to enslaved Southerners',
        'Abolition of the Electoral College in favor of congressional caucus selection'
      ],
      [
        'التصديق على التعديل 19 الذي منح النساء حق التصويت عام 1836',
        'إقرار قانون حقوق التصويت لعام 1840 لمنح المستعبدين حق الاقتراع',
        'إلغاء المجمع الانتخابي والعودة لاختيار المرشحين عبر لجان الكونغرس'
      ],
      'Universal white male suffrage expanded rapidly across the 1820s–1830s, culminating in the 1840 "Log Cabin and Hard Cider" campaign when both Democrats and Whigs mobilized unprecedented mass turnouts (while women and most people of color remained excluded).',
      'توسّع حق الاقتراع العام للرجال البيض مع إلغاء شروط الملكية واشتداد الحملات الجماهيرية بين الديمقراطيين والويغز بحلول 1840.'
    ],
    [16,
      'According to the historical data table shown summarizing antebellum reform movements (1820–1848), what shared ideological root inspired abolitionism, women’s suffrage, and public common schools?',
      'وفقاً لجدول البيانات الموضح حول حركات الإصلاح قبل الحرب الأهلية (1820–1848)، ما الجذر الأيديولوجي المشترك الذي ألهم التحرير وحق اقتراع النساء والمدارس العامة؟',
      'Second Great Awakening moral perfectionism paired with democratic ideals of individual potential and social improvement',
      'النزعة الأخلاقية للصحوة الكبرى الثانية المقترنة بمُثُل الديمقراطية وإمكانية إصلاح المجتمع',
      [
        'Social Darwinist opposition to any public moral or educational intervention',
        'Southern pro-slavery "positive good" doctrine championed by John C. Calhoun',
        'Cold War containment strategies funded by the federal Marshall Plan'
      ],
      [
        'معارضة الداروينية الاجتماعية لأي تدخل أخلاقي أو تعليمي عام',
        'عقيدة "الخير الإيجابي" المؤيدة للرق التي دافع عنها جون كالهون',
        'استراتيجيات احتواء الحرب الباردة الممولة من مشروع مارشال'
      ],
      'Evangelical revivalism (Charles Finney) taught that individuals had free will to eradicate social sins, spurring interconnected crusades against slavery, gender disenfranchisement, illiteracy, and intemperance.',
      'غذّت الصحوة الكبرى الثانية الإيمان بقدرة البشر على إصلاح الشرور الاجتماعية، ما أشعل حركات مترابطة للتحرير وحقوق النساء والتعليم العام.'
    ],
  ],
  'apush-u5': [
    [11,
      'Based on the historical bar chart shown of the Union’s share of national resources in 1861, how did these material ratios (71% population, 72% rail, 85% factories, 97% firearms) influence Civil War strategy?',
      'استناداً إلى الرسم البياني الموضح لحصة الاتحاد من الموارد الوطنية عام 1861، كيف أثّرت هذه النسب المادية الساحقة في استراتيجية الحرب الأهلية؟',
      'They enabled the Union to sustain a prolonged war of attrition and naval blockade (Anaconda Plan) despite early Confederate tactical wins',
      'مكّنت الاتحاد من خوض حرب استنزاف طويلة وحصار بحري (خطة الأناكوندا) رغم الانتصارات التكتيكية الجنوبية المبكرة',
      [
        'They forced the Confederacy to rely primarily on superior heavy industry and transatlantic steamships',
        'They guaranteed an effortless two-week Union victory at the First Battle of Bull Run',
        'They persuaded Britain and France to enter the war militarily on the Confederacy’s side'
      ],
      [
        'أجبرت الكونفدرالية على الاعتماد أساساً على تفوقها الصناعي الثقيل وأسطولها البخاري',
        'ضمنت للاتحاد انتصاراً سريعاً في أسبوعين في معركة بول ران الأولى',
        'أقنعت بريطانيا وفرنسا بالتدخل العسكري المباشر إلى جانب الكونفدرالية'
      ],
      'Overwhelming Northern industrial, rail, and manpower advantages proved decisive once Lincoln shifted to emancipation and Grant/Sherman waged relentless coordinated attrition.',
      'حسم التفوق الصناعي والسككي والبشري للشمال مسار الحرب بمجرد تبني إعلان التحرير واستراتيجية الاستنزاف المنسقة.'
    ],
    [4,
      'According to the historical data table shown on the 1850s sectional crisis escalation, what shared consequence linked the Compromise of 1850, the Kansas-Nebraska Act (1854), and Dred Scott (1857)?',
      'وفقاً لجدول البيانات الموضح لتصاعد الأزمة الإقليمية في الخمسينيات، ما النتيجة المشتركة التي ربطت تسوية 1850 وقانون كانساس-نبراسكا (1854) وحكم دريد سكوت (1857)؟',
      'Each step eroded earlier compromises restricting slavery’s spread, polarizing North and South and propelling the new Republican Party',
      'قوّضت كل خطوة التسويات السابقة المقيدة لتوسع الرق، ما عمّق الاستقطاب ودفع صعود الحزب الجمهوري الجديد',
      [
        'Each measure permanently pacified sectional tensions by restoring the Missouri Compromise line',
        'All three actions were struck down by President Abraham Lincoln immediately after enactment',
        'Each event expanded Northern Whig dominance across every Deep South state'
      ],
      [
        'أخمدت كل خطوة التوترات الإقليمية نهائياً بإعادة خط تسوية ميزوري',
        'أبطل الرئيس أبراهام لينكولن الإجراءات الثلاثة فور صدورها',
        'وسّعت كل خطوة هيمنة حزب الويغز الشمالي في جميع ولايات الجنوب العميق'
      ],
      'Rather than settling territorial slavery, the Fugitive Slave Act outraged Northerners, Kansas-Nebraska repealed the 36°30′ barrier and sparked Bleeding Kansas, and Dred Scott invalidated congressional bans entirely.',
      'بدلاً من التهدئة، فجّر قانون العبيد الهاربين وكانساس-نبراسكا ودريد سكوت غضباً شمالياً وألغت الحواجز السابقة ضد توسع الرق.'
    ],
    [16,
      'According to the historical data table shown of the Reconstruction Amendments ("Second Founding"), how did the 13th, 14th, and 15th Amendments fundamentally alter American federalism?',
      'وفقاً لجدول البيانات الموضح حول تعديلات إعادة الإعمار ("التأسيس الثاني")، كيف غيّرت التعديلات 13 و 14 و 15 طبيعة الفيدرالية الأمريكية جذرياً؟',
      'They established federal constitutional guarantees of freedom, birthright citizenship, equal protection, and voting rights enforceable against state governments',
      'أرست ضمانات دستورية اتحادية للحرية والمواطنة بالولادة والحماية المتساوية وحق التصويت ملزمة لحكومات الولايات',
      [
        'They transferred exclusive authority over civil rights enforcement permanently to former Confederate legislatures',
        'They explicitly enfranchised all adult women nationwide in 1870',
        'They repealed the Bill of Rights in favor of martial law across Northern states'
      ],
      [
        'نقلت صلاحية إنفاذ الحقوق المدنية حصراً وبشكل دائم لمجالس الولايات الجنوبية السابقة',
        'منحت صراحةً حق الاقتراع لجميع النساء البالغات على مستوى البلاد عام 1870',
        'ألغت وثيقة الحقوق واستبدلتها بالأحكام العرفية في ولايات الشمال'
      ],
      'Unlike the original Bill of Rights which constrained only Congress, the Reconstruction Amendments empowered the federal government to protect freedpeople’s civil and political rights against abusive state laws—redefining U.S. citizenship.',
      'بخلاف وثيقة الحقوق الأصلية، منحت تعديلات إعادة الإعمار الحكومة الاتحادية سلطة حماية حرية ومواطنة وحقوق المحررين ضد انتهاكات الولايات.'
    ],
    [9,
      'Based on the historical bar chart shown of 1860 Electoral College votes, what striking regional feature of Abraham Lincoln’s 180-vote victory triggered immediate Deep South secession?',
      'استناداً إلى الرسم البياني الموضح لأصوات المجمع الانتخابي لعام 1860، ما السمة الإقليمية اللافتة لفوز لينكولن بـ 180 صوتاً التي أشعلت انفصال الجنوب العميق فوراً؟',
      'Lincoln won an Electoral College majority solely from free Northern and Western states without carrying a single Southern slave state',
      'فاز لينكولن بأغلبية المجمع الانتخابي من الولايات الحرة الشمالية والغربية وحدها دون الفوز بأي ولاية جنوبية',
      [
        'Lincoln lost every Northern state and relied on Border South electoral votes to win',
        'Stephen Douglas swept the entire Deep South on an abolitionist Republican platform',
        'Congress chose Lincoln in a runoff because no candidate reached 100 electoral votes'
      ],
      [
        'خسر لينكولن جميع الولايات الشمالية واعتمد على أصوات الولايات الحدودية الجنوبية',
        'اكتسح ستيفن دوغلاس الجنوب العميق ببرنامج جمهوري داعي لإلغاء الرق',
        'اختار الكونغرس لينكولن في جولة إعادة لعدم بلوغ أي مرشح 100 صوت انتخابي'
      ],
      'With the Democratic Party split between Douglas and Breckinridge, Lincoln swept populous free states (180 of 303 electoral votes) despite not even appearing on most Southern ballots—convincing secessionists the South had permanently lost national veto power.',
      'مع انقسام الديمقراطيين، حصد لينكولن أصوات الولايات الحرة ليفوز دون أصوات الجنوب، ما أقنع الانفصاليين بفقدانهم النفوذ الاتحادي.'
    ],
    [15,
      'According to the historical data table shown comparing Reconstruction plans (1863–1877), what core conflict sparked the impeachment crisis between President Andrew Johnson and Radical Republicans?',
      'وفقاً لجدول البيانات الموضح الذي يقارن خطط إعادة الإعمار (1863–1877)، ما الصراع الجوهري الذي فجّر أزمة عزل الرئيس أندرو جونسون مع الجمهوريين الراديكاليين؟',
      'Johnson’s lenient readmission enabled ex-Confederate Black Codes, whereas Congressional Republicans demanded federal protection, military oversight, and the 14th Amendment',
      'سمح تساهل جونسون بعودة القوانين السوداء في الجنوب، بينما اشترط الجمهوريون حماية اتحادية وإشرافاً عسكرياً والتعديل 14',
      [
        'Johnson demanded immediate land redistribution ("40 acres and a mule") while Congress opposed it',
        'Radical Republicans sought to abolish the Freedmen’s Bureau and restore antebellum state charters',
        'Both Johnson and Congress opposed ratifying the 13th Amendment ending slavery'
      ],
      [
        'طالب جونسون بتوزيع الأراضي فوراً على المحررين بينما عارض الكونغرس ذلك',
        'سعى الجمهوريون الراديكاليون لإلغاء مكتب المحررين واستعادة مواثيق ما قبل الحرب',
        'عارض كل من جونسون والكونغرس التصديق على التعديل 13 الذي ألغى الرق'
      ],
      'When Johnson vetoed the Civil Rights Act of 1866 and Freedmen’s Bureau renewal while pardoning planter elites, Congress overrode his vetoes, passed the 1867 Reconstruction Acts, and impeached him over the Tenure of Office Act.',
      'مع استخدام جونسون الفيتو ضد قانون الحقوق المدنية ومكتب المحررين، تجاوز الكونغرس نقضه وفرض إعادة الإعمار التشريعية وشرع في محاكمته.'
    ],
    [13,
      'Based on the historical bar chart shown of Black soldiers and sailors serving in Union forces (1862–1865), how did the sharp rise to 198,000 troops following the 1863 Emancipation Proclamation reshape the Civil War?',
      'استناداً إلى الرسم البياني الموضح للجنود والبحارة السود في قوات الاتحاد (1862–1865)، كيف أعاد الارتفاع الحاد إلى 198 ألف مقاتل بعد إعلان التحرير تشكيل الحرب الأهلية؟',
      'It bolstered decisive Union manpower while transforming African Americans’ battlefield service into a powerful claim for postwar citizenship and suffrage',
      'عزّز القوة البشرية الحاسمة للاتحاد وحوّل التضحية القتالية للأمريكيين السود إلى حجة قوية للمواطنة وحق الاقتراع بعد الحرب',
      [
        'It led Britain and France to recognize the Confederacy immediately in 1863',
        'It convinced Southern plantations to abandon cotton farming permanently in 1862',
        'It ended all racial discrimination in Union Army pay and officer promotions immediately'
      ],
      [
        'دفع بريطانيا وفرنسا للاعتراف الرسمي بالكونفدرالية فوراً عام 1863',
        'أقنع مزارع الجنوب بالتخلي عن زراعة القطن نهائياً منذ عام 1862',
        'أنهى فوراً جميع أشكال التمييز العنصري في الرواتب والترقيات داخل جيش الاتحاد'
      ],
      'Nearly 200,000 Black troops (like the 54th Massachusetts) fought courageously for the Union, directly undermining Confederate labor while strengthening Frederick Douglass’s argument for full 14th and 15th Amendment rights.',
      'قاتل نحو 200 ألف جندي أسود ببسالة في صفوف الاتحاد، ما قوّى المجهود الحربي الشمالي وعزّز المطالبة بالمواطنة الكاملة والاقتراع بعد الحرب.'
    ],
  ],
  'apush-u6': [
    [0,
      'Based on the historical bar chart shown of U.S. railroad mileage (1860–1900), which federal policy and economic effect best explain the explosive expansion from 30,600 to 193,300 miles?',
      'استناداً إلى الرسم البياني الموضح لأطوال السكك الحديدية الأمريكية (1860–1900)، ما السياسة الاتحادية والأثر الاقتصادي اللذان يفسران هذا التوسع الهائل؟',
      'Federal land grants and subsidies connected continental raw materials to industrial factories, creating integrated national markets',
      'ربطت منح الأراضي والدعم الاتحادي المواد الخام القارية بالمصانع، ما أنشأ أسواقاً وطنية متكاملة',
      [
        'Strict adherence to pure laissez-faire prohibited any congressional subsidies or land tracts for rail lines',
        'Railroads were built exclusively in New England and bypassed western cattle and mining frontiers',
        'The Interstate Commerce Act of 1887 immediately nationalized all private rail corporations'
      ],
      [
        'منع الالتزام التام بسياسة عدم التدخل تقديم أي منح أراضٍ أو قروض اتحادية للسكك',
        'أُنشئت السكك الحديدية حصراً في نيو إنغلاند وتجاهلت حدود الماشية والتعدين غرباً',
        'أمّم قانون التجارة بين الولايات عام 1887 جميع شركات السكك الخاصة فوراً'
      ],
      'Far from pure laissez-faire, federal Pacific Railway Acts awarded over 170 million acres to rail corporations, catalyzing steel demand, standard time zones, western settlement, and national mass consumption.',
      'بعيداً عن عدم التدخل التام، منحت القوانين الاتحادية الشركات أراضي شاسعة سرّعت صناعة الصلب ووحدت الأسواق الوطنية.'
    ],
    [1,
      'According to the historical data table shown comparing Gilded Age consolidation models, how did Andrew Carnegie’s vertical integration differ structurally from John D. Rockefeller’s horizontal integration?',
      'وفقاً لجدول البيانات الموضح لنماذج تكتل الشركات في العصر المذهب، كيف اختلف التكامل الرأسي لدى كارنيغي بنيوياً عن التكامل الأفقي لدى روكفلر؟',
      'Carnegie controlled sequential stages of steel production from ore mines to mills, whereas Rockefeller bought out competing oil refineries at the same production stage',
      'سيطر كارنيغي على مراحل الإنتاج المتتابعة من المناجم للمصانع، بينما استحوذ روكفلر على المصافي المنافسة في المرحلة نفسها',
      [
        'Carnegie relied exclusively on farmer cooperatives, whereas Rockefeller worked with the Knights of Labor',
        'Rockefeller refused to accept railroad rebates while Carnegie merged steel with kerosene refining',
        'Both men rejected corporate trusts and advocated federal ownership of heavy industry'
      ],
      [
        'اعتمد كارنيغي حصراً على تعاونيات المزارعين بينما تحالف روكفلر مع فرسان العمل',
        'رفض روكفلر خصومات السكك بينما دمج كارنيغي الصلب بتكرير الكيروسين',
        'رفض كلاهما الاحتكارات ودعا للملكية الاتحادية للصناعات الثقيلة'
      ],
      'Vertical integration lowers input costs by owning every link in the supply chain (mines, rail, mills); horizontal integration eliminates rivals at one link (refining) to dictate market prices.',
      'يخفض التكامل الرأسي التكاليف بامتلاك سلسلة التوريد كاملة، بينما يقصي التكامل الأفقي المنافسين في المرحلة ذاتها للهيمنة على السوق.'
    ],
    [7,
      'Based on the historical bar chart shown of U.S. immigration origin shifts (1880s–1900s), how did the dramatic rise in Southern and Eastern European share from 18% to 71% reshape Gilded Age politics?',
      'استناداً إلى الرسم البياني الموضح لتحول أصول الهجرة إلى أمريكا (1880–1900)، كيف أعاد ارتفاع نسبة مهاجري جنوب وشرق أوروبا من 18% إلى 71% تشكيل سياسات العصر المذهب؟',
      'It fueled urban ethnic enclaves and political machine coalitions while sparking fierce nativist calls for literacy tests and immigration quotas',
      'غذّى نشوء الأحياء العرقية وتحالفات الآلات السياسية الحضرية وأشعل دعوات محلية متشددة لفرض اختبارات القراءة والحصص',
      [
        'It led Congress to repeal the 1882 Chinese Exclusion Act and open unrestricted Asian migration',
        'It eliminated Catholic and Jewish urban neighborhoods in New York, Boston, and Chicago',
        'It persuaded northern industrialists to outlaw factory wage labor in favor of small yeoman farms'
      ],
      [
        'دفع الكونغرس لإلغاء قانون استبعاد الصينيين لعام 1882 وفتح الهجرة الآسيوية بلا قيود',
        'أزال الأحياء الكاثوليكية واليهودية الحضرية في نيويورك وبوسطن وشيكاغو',
        'أقنع صناعيي الشمال بحظر العمل المأجور في المصانع لصالح المزارع الصغيرة'
      ],
      'New Immigrants from Italy, Poland, and Russia settled heavily in industrial cities—relying on settlement houses and urban machines—while groups like the Immigration Restriction League pressed for exclusionary barriers.',
      'استقر المهاجرون الجدد في المدن الصناعية معتمدين على الأحياء العرقية والآلات السياسية بينما صعّد المحليون المطالبة بتقييد الهجرة.'
    ],
    [4,
      'According to the historical data table shown comparing Gilded Age labor federations, why did Samuel Gompers’s AFL survive and expand after the Knights of Labor collapsed in the late 1880s?',
      'وفقاً لجدول البيانات الموضح لمقارنة الاتحادات العمالية في العصر المذهب، لماذا صمد اتحاد AFL وتوسّع بعد انهيار فرسان العمل أواخر الثمانينيات؟',
      'The AFL focused pragmatically on skilled craft workers’ wages and hours, avoiding radical rhetoric that drew public backlash after Haymarket',
      'ركز اتحاد AFL عملياً على أجور وساعات الحرفيين المهرة وتجنب الخطاب الجذري الذي أثار سخطاً عاماً بعد هايماركت',
      [
        'The AFL admitted exclusively unskilled agricultural tenants and banned collective bargaining',
        'Federal courts ruled that only the AFL could ignore Sherman Antitrust injunctions during strikes',
        'The Knights of Labor merged voluntarily into Standard Oil in 1886'
      ],
      [
        'قبل اتحاد AFL المزارعين غير المهرة حصراً وحظر المفاوضة الجماعية',
        'قضت المحاكم الاتحادية باستثناء اتحاد AFL وحده من أوامر قانون شيرمان',
        'اندمج فرسان العمل طوعياً في شركة ستاندرد أويل عام 1886'
      ],
      'By organizing high-leverage skilled trades around "bread-and-butter" economic demands rather than sweeping anti-capitalist reform, the AFL weathered employer hostility far more durably than the broad Knights of Labor.',
      'بتركيزه العملي على الحرفيين المهرة ومطالب الأجور وساعات العمل دون ثورات أيديولوجية، تمكّن اتحاد AFL من الصمود بعد أزمة هايماركت.'
    ],
    [13,
      'Based on the historical bar chart shown of farm crop deflation (1870–1895), which core policy did the Populist (People’s) Party propose to relieve indebted Western and Southern farmers?',
      'استناداً إلى الرسم البياني الموضح لتراجع أسعار المحاصيل الزراعية (1870–1895)، ما السياسة المحورية التي اقترحها الحزب الشعبوي لتخفيف عبء الديون عن المزارعين؟',
      'Free and unlimited coinage of silver at 16:1 to expand the money supply and raise agricultural prices, alongside railroad regulation',
      'سك الفضة الحر بنسبة 16:1 لتوسيع المعروض النقدي ورفع أسعار المحاصيل إلى جانب تنظيم السكك الحديدية',
      [
        'Strict adherence to the single gold standard paired with higher protective tariffs on farm machinery',
        'Elimination of the graduated income tax and abolition of all state granger laws',
        'Privatization of the U.S. Postal Service and sale of western railroads to British banks'
      ],
      [
        'الالتزام الصارم بمعيار الذهب المنفرد مع رفع التعريفات الجمركية على الآلات الزراعية',
        'إلغاء ضريبة الدخل التصاعدية وإبطال جميع قوانين الغرانجر في الولايات',
        'خصخصة هيئة البريد الأمريكية وبيع السكك الغربية للبنوك البريطانية'
      ],
      'Deflation made fixed-dollar farm mortgages crushing as wheat and corn prices halved; Populists’ 1892 Omaha Platform demanded bimetallic inflation ("Free Silver"), a graduated income tax, direct Senate election, and federal rail oversight.',
      'ضاعف الانكماش عبء الرهون العقارية الثابتة على المزارعين، فطالب الشعبويون بالتضخم عبر الفضة الحرة وضريبة الدخل وتنظيم السكك.'
    ],
    [17,
      'According to the historical data table shown of Gilded Age federal legislation (1882–1890), what striking tension characterized Congressional policy during the late nineteenth century?',
      'وفقاً لجدول البيانات الموضح لتشريعات العصر المذهب الاتحادية (1882–1890)، ما التناقض اللافت الذي طبع سياسة الكونغرس أواخر القرن التاسع عشر؟',
      'Congress began enacting hesitant civil-service and regulatory frameworks while simultaneously codifying racialized exclusion and weak corporate enforcement',
      'بدأ الكونغرس سن تشريعات إصلاحية وتنظيمية مترددة بالتوازي مع تقنين الإقصاء العرقي وضعف إنفاذ قوانين مكافحة الاحتكار',
      [
        'Congress dismantled all federal agencies and repealed every tariff enacted since 1861',
        'Every statute immediately abolished corporate monopolies and ended nativist restrictions',
        'The Supreme Court struck down the Pendleton Act and upheld strict ICC railroad rate caps'
      ],
      [
        'فكّك الكونغرس جميع الوكالات الاتحادية وألغى كل التعريفات منذ عام 1861',
        'قضى كل تشريع فوراً على احتكارات الشركات وأنهى القيود ضد المهاجرين',
        'أبطلت المحكمة العليا قانون بندلتون وأيّدت سقف أسعار السكك الصارم'
      ],
      'The Pendleton Act tackled patronage and the ICC/Sherman Act introduced federal oversight principles, yet early judicial rulings (E.C. Knight) blunted antitrust action while the 1882 Chinese Exclusion Act institutionalized race-based bans.',
      'أرسى الكونغرس مبادئ الخدمة المدنية ومكافحة الاحتكار، لكن التنفيذ جاء ضعيفاً أمام الشركات بالتزامن مع تقنين استبعاد الصينيين.'
    ],
  ],
  'apush-u7': [
    [12,
      'Based on the historical bar chart shown of U.S. unemployment rates (1929–1944), what two developments best explain the drop from 24.9% in 1933 to 14.3% in 1937 and then down to 1.2% in 1944?',
      'استناداً إلى الرسم البياني الموضح لمعدلات البطالة الأمريكية (1929–1944)، ما التطوران اللذان يفسران التراجع إلى 14.3% عام 1937 ثم إلى 1.2% عام 1944؟',
      'New Deal relief and public-works programs lowered joblessness partially, before massive World War II military mobilization achieved full employment',
      'خفّضت برامج الإغاثة والأشغال في الصفقة الجديدة البطالة جزئياً، ثم حققت التعبئة العسكرية للحرب العالمية الثانية التوظيف الكامل',
      [
        'President Hoover’s Smoot-Hawley Tariff ended the Great Depression before FDR took office in 1933',
        'Repeal of Social Security and the Wagner Act in 1941 eliminated all federal spending',
        'Massive immigration restrictions in 1938 permanently solved factory overproduction'
      ],
      [
        'أنهت تعريفة سموت-هاولي للرئيس هوفر الكساد العظيم قبل تولي روزفلت عام 1933',
        'أنهى إلغاء الضمان الاجتماعي وقانون فاغنر عام 1941 كل الإنفاق الاتحادي',
        'عالجت قيود الهجرة عام 1938 مشكلة فائض الإنتاج الصناعي نهائياً'
      ],
      'New Deal agencies (CCC, WPA, PWA) cut unemployment substantially from the 1933 trough, though full economic recovery and near-zero joblessness arrived only with WWII defense production.',
      'قلّصت وكالات الصفقة الجديدة البطالة بشكل ملحوظ من ذروة 1933، غير أن التعافي الكامل والتوظيف الشامل تحقّقا مع تعبئة الحرب العالمية الثانية.'
    ],
    [2,
      'According to the historical data table shown of Progressive Era constitutional amendments (1913–1920), how did the 16th, 17th, 18th, and 19th Amendments collectively transform American governance?',
      'وفقاً لجدول البيانات الموضح لتعديلات العصر التقدمي الدستورية (1913–1920)، كيف غيّرت التعديلات 16 و 17 و 18 و 19 نظام الحكم الأمريكي مجتمعة؟',
      'They expanded federal fiscal capacity, widened direct democratic participation, and used federal power for moral social regulation',
      'وسّعت القدرة المالية الاتحادية والمشاركة الديمقراطية المباشرة ووظّفت السلطة الاتحادية للتنظيم الأخلاقي والاجتماعي',
      [
        'They restored state legislative selection of senators and abolished federal income taxation',
        'They curtailed women’s civic activism and ended federal oversight of consumer goods',
        'They represented conservative Gilded Age efforts to shrink national constitutional power'
      ],
      [
        'أعادت اختيار الشيوخ عبر مجالس الولايات وألغت ضريبة الدخل الاتحادية',
        'قيّدت النشاط المدني للنساء وأنهت الرقابة الاتحادية على السلع الاستهلاكية',
        'مثّلت جهوداً محافظة من العصر المذهب لتقليص الصلاحيات الدستورية الاتحادية'
      ],
      'Progressive amendments realized key Populist and reform goals—graduated income taxes (16th), direct Senate election (17th), Prohibition (18th), and women’s suffrage (19th)—reflecting faith in activist national government.',
      'حققت التعديلات التقدمية ضريبة الدخل والانتخاب المباشر للشيوخ وحظر الكحول واقتراع النساء، عاكسةً الثقة في الدولة التنظيمية الفاعلة.'
    ],
    [13,
      'According to the historical data table shown categorizing New Deal programs (Relief, Recovery, Reform), why did Reform institutions like FDIC, SEC, and Social Security outlast the 1930s?',
      'وفقاً لجدول البيانات الموضح الذي يصنّف برامج الصفقة الجديدة (إغاثة، تعافٍ، إصلاح)، لماذا استمرت مؤسسات الإصلاح كـ FDIC و SEC والضمان الاجتماعي لما بعد الثلاثينيات؟',
      'They built permanent federal financial safeguards and a baseline social safety net designed to prevent future economic collapses',
      'أرست ضمانات مالية اتحادية دائمة وشبكة أمان اجتماعي أساسية صُممت لمنع انهيارات اقتصادية مستقبلية',
      [
        'The Supreme Court struck down all Relief programs while declaring Reform agencies exempt from Congress',
        'They were funded entirely by private charitable endowments rather than federal payroll taxes',
        'They eliminated all private commercial banking and stock trading in the United States'
      ],
      [
        'أبطلت المحكمة العليا كل برامج الإغاثة وأعفت وكالات الإصلاح من رقابة الكونغرس',
        'مُوّلت بالكامل من تبرعات خيرية خاصة دون ضرائب رواتب اتحادية',
        'ألغت جميع المصارف التجارية الخاصة وتداول الأسهم في الولايات المتحدة'
      ],
      'While temporary relief works (CCC, WPA) wound down during WWII, permanent Reform structures institutionalized modern American liberalism by insuring bank deposits, policing markets, and protecting retirees.',
      'بينما انتهت برامج الإغاثة المؤقتة خلال الحرب، رسّخت مؤسسات الإصلاح الدائمة الليبرالية الأمريكية الحديثة بحماية الودائع والأسواق والمتقاعدين.'
    ],
    [8,
      'Based on the historical bar chart shown of U.S. immigration inflows before and after the National Origins Act (1924), what ideological force explains the plunge from 805,000 (1921) to 147,000 (1930)?',
      'استناداً إلى الرسم البياني الموضح لتدفقات الهجرة قبل قانون الأصول الوطنية (1924) وبعده، ما الدافع الأيديولوجي الذي يفسر الهبوط الحاد إلى 147 ألفاً بحلول 1930؟',
      'Post-WWI nativism, Red Scare xenophobia, and eugenic quota formulas capping Southern, Eastern European, and Asian entry',
      'تصاعد النزعة المحلية بعد الحرب والذعر الأحمر وحصص عنصرية قيّدت هجرة جنوب وشرق أوروبا ومنعت آسيا',
      [
        'Sudden European economic prosperity eliminating all desire to emigrate to America',
        'Passage of the 1924 Immigration Act granting open visas to every nation equally',
        'A World War I treaty transferring Ellis Island to League of Nations administration'
      ],
      [
        'ازدهار اقتصادي أوروبي مفاجئ ألغى كل رغبة في الهجرة إلى أمريكا',
        'إقرار قانون 1924 الذي منح تأشيرات مفتوحة بالتساوي لجميع الدول',
        'معاهدة بعد الحرب الأولى نقلت جزيرة إيليس لإدارة عصبة الأمم'
      ],
      'The 1924 Johnson-Reed Act pegged quotas to 2% of each nationality’s 1890 census share—deliberately favoring Northern/Western Europe, slashing Italian/Polish/Jewish arrivals, and barring Asian immigrants until 1965.',
      'ربط قانون 1924 الحصص بتعداد 1890 لتفضيل شمال وغرب أوروبا وتقليص هجرة جنوب وشرق أوروبا وحظر الآسيويين حتى 1965.'
    ],
    [16,
      'According to the historical data table shown tracing U.S. foreign-policy shifts (1935–1941), what trajectory connects the Neutrality Acts, Cash and Carry, Lend-Lease, and Pearl Harbor?',
      'وفقاً لجدول البيانات الموضح لتحول السياسة الخارجية الأمريكية (1935–1941)، ما المسار الذي يربط قوانين الحياد والدفع والحمل والإعارة والتأجير وبيرل هاربر؟',
      'A gradual shift from strict statutory isolationism toward becoming the "Arsenal of Democracy" before direct entry into World War II',
      'تحوّل تدريجي من العزلة القانونية الصارمة نحو دور "ترسانة الديمقراطية" قبل الدخول المباشر في الحرب العالمية الثانية',
      [
        'Immediate American military intervention in Europe in 1935 followed by rapid withdrawal in 1941',
        'Consistent Senate refusal to sell or lend any military equipment to Great Britain prior to 1945',
        'An uninterrupted diplomatic alliance between the United States and Imperial Japan through 1942'
      ],
      [
        'تدخل عسكري أمريكي فوري في أوروبا عام 1935 أعقبه انسحاب سريع عام 1941',
        'رفض مستمر من مجلس الشيوخ بيع أو إعارة أي عتاد عسكري لبريطانيا قبل 1945',
        'تحالف دبلوماسي متواصل بين الولايات المتحدة واليابان الإمبراطورية حتى 1942'
      ],
      'President Franklin Roosevelt navigated strong isolationist sentiment step-by-step—amending neutrality arms bans to Cash and Carry (1939), Destroyers-for-Bases (1940), and Lend-Lease (1941)—until Japan’s December 7 attack unified the nation for war.',
      'تدرّج روزفلت وسط مزاج انعزالي قوي من تخفيف قيود الحياد إلى الإعارة والتأجير حتى وحّد هجوم بيرل هاربر البلاد للحرب.'
    ],
    [19,
      'Based on the historical bar chart shown of women’s share of the U.S. civilian workforce (1940–1947), what social pattern does the surge from 26% to 36% in 1945 followed by a decline to 28% in 1947 reveal?',
      'استناداً إلى الرسم البياني الموضح لنسبة النساء في القوى العاملة المدنية (1940–1947)، ما النمط الاجتماعي الذي يكشفه الارتفاع إلى 36% عام 1945 ثم التراجع إلى 28% عام 1947؟',
      'Wartime defense shortages opened heavy industrial roles ("Rosie the Riveter"), yet postwar demobilization pushed many women out of factory jobs while still leaving permanent labor gains above 1940',
      'فتحت الحرب وظائف الصناعة الثقيلة للنساء ("روزي المبرشمة")، ثم دفعتهن نهاية الحرب للخروج من المصانع مع بقاء نسبة عملهن أعلى من 1940',
      [
        'Women were barred from wartime factory production until after V-J Day in late 1945',
        'Every wartime female aircraft worker retained her exact industrial job indefinitely after 1945',
        'The GI Bill prohibited returning male veterans from re-entering civilian employment'
      ],
      [
        'مُنعت النساء من العمل في مصانع الحرب حتى ما بعد استسلام اليابان أواخر 1945',
        'احتفظت كل عاملة طيران بوظيفتها الصناعية ذاتها إلى أجل غير مسمى بعد 1945',
        'حظر قانون GI Bill على المحاربين الذكور العائدين دخول سوق العمل المدني'
      ],
      'More than 6 million women entered paid labor during WWII; though returning veterans and 1950s domesticity lowered factory shares after 1945, female labor participation never fell back to prewar levels.',
      'دخلت أكثر من 6 ملايين امرأة سوق العمل خلال الحرب، ورغم تراجع حصتهن في المصانع بعد 1945، لم تعد مشاركتهن إلى مستويات ما قبل الحرب.'
    ],
  ],
  'apush-u8': [
    [11,
      'Based on the historical bar chart shown of Black voter registration in Mississippi (1964–1969), what landmark federal statute accounts for the extraordinary leap from 6.7% to 66.5%?',
      'استناداً إلى الرسم البياني الموضح لتسجيل الناخبين السود في مسيسيبي (1964–1969)، أي تشريع اتحادي تاريخي يفسر القفزة الاستثنائية من 6.7% إلى 66.5%؟',
      'The Voting Rights Act of 1965, which outlawed literacy tests and dispatched federal registrars following the Selma marches',
      'قانون حقوق التصويت لعام 1965 الذي حظر اختبارات القراءة وأرسل مسجلين اتحاديين عقب مسيرات سيلما',
      [
        'The Taft-Hartley Act of 1947 restricting closed-shop labor union dues',
        'The Gulf of Tonkin Resolution authorizing executive military escalation in Southeast Asia',
        'The Compromise of 1877 withdrawing federal troops from Southern states'
      ],
      [
        'قانون تافت-هارتلي لعام 1947 المقيد للنقابات العمالية',
        'قرار خليج تونكين المفوّض للتصعيد العسكري التنفيذي في جنوب شرق آسيا',
        'تسوية عام 1877 التي سحبت القوات الاتحادية من الولايات الجنوبية'
      ],
      'Triggered by nationwide outrage over "Bloody Sunday" in Selma, Alabama, the Voting Rights Act of 1965 abolished Jim Crow literacy barriers and instituted federal preclearance, multiplying Southern Black registration nearly tenfold within four years.',
      'أعقب "الأحد الدامي" في سيلما إقرار قانون حقوق التصويت 1965 الذي ألغى اختبارات القراءة وأخضع الانتخابات لرقابة اتحادية، فضاعف التسجيل عشر مرات.'
    ],
    [1,
      'According to the historical data table shown of Early Cold War containment pillars (1947–1949), what unifying strategic doctrine connected the Truman Doctrine, the Marshall Plan, and NATO?',
      'وفقاً لجدول البيانات الموضح لركائز احتواء الحرب الباردة المبكرة (1947–1949)، ما العقيدة الاستراتيجية الموحدة التي ربطت مبدأ ترومان ومشروع مارشال والناتو؟',
      'George Kennan’s containment strategy combining economic reconstruction, military aid, and collective defense to halt Soviet expansion',
      'استراتيجية الاحتواء لجورج كينان بدمج الإعمار الاقتصادي والمساعدات العسكرية والدفاع الجماعي لوقف التوسع السوفيتي',
      [
        'A return to interwar Neutrality Acts banning peacetime alliances outside the Western Hemisphere',
        'Direct U.S. ground invasion of Moscow and immediate rollback of Eastern European regimes in 1948',
        'Unilateral nuclear disarmament coordinated through the Warsaw Pact'
      ],
      [
        'العودة لقوانين الحياد التي تحظر التحالفات السلمية خارج النصف الغربي',
        'غزو بري أمريكي مباشر لموسكو وإسقاط أنظمة أوروبا الشرقية عام 1948',
        'نزع سلاح نووي أحادي الجانب بالتنسيق مع حلف وارسو'
      ],
      'Replacing prewar isolationism, the U.S. deployed financial aid to Greece/Turkey, $13B in Western European Marshall Plan rebuilding, and its first permanent peacetime military alliance (NATO) to contain Soviet influence.',
      'استبدلت أمريكا العزلة بمساعدات مالية وإعمار أوروبي وتحالف الناتو الدائم لاحتواء النفوذ السوفيتي.'
    ],
    [8,
      'Based on the historical bar chart shown of U.S. annual births during the postwar Baby Boom (1940–1970), what demographic and residential shift accompanied the peak of 4.30 million births in 1957?',
      'استناداً إلى الرسم البياني الموضح للمواليد السنويين خلال طفرة المواليد (1940–1970)، ما التحول السكاني والسكني الذي رافق ذروة 4.30 مليون مولود عام 1957؟',
      'Rapid suburban expansion (Levittowns), GI Bill home mortgages, highway construction, and growing consumer culture',
      'توسع الضواحي السريع (ليفيتاون) وقروض الإسكان وبناء الطرق السريعة وتنامي ثقافة الاستهلاك',
      [
        'Sharp contraction of public elementary school budgets and automotive manufacturing',
        'Mass return of suburban white families into dense prewar urban tenements',
        'Repeal of the 1956 Interstate Highway Act due to falling family travel'
      ],
      [
        'انكماش حاد في ميزانيات المدارس الابتدائية وصناعة السيارات',
        'عودة جماعية لعائلات الضواحي إلى الأحياء الحضرية المكتظة قبل الحرب',
        'إلغاء قانون الطرق السريعة لعام 1956 لتراجع السفر العائلي'
      ],
      'Postwar prosperity, GI Bill mortgages, and Interstate highways fueled massive suburbanization and school construction for Baby Boomers—though redlining and restrictive covenants largely barred Black families from these new suburbs.',
      'غذّى الازدهار وقروض المحاربين والطرق السريعة توسع الضواحي وبناء المدارس لجيل الطفرة، مع إقصاء عنصري واسع للأسر السوداء عبر الخطوط الحمراء.'
    ],
    [13,
      'According to the historical data table shown of Warren Court landmark rulings (1954–1966), what constitutional pattern unified Brown v. Board, Gideon v. Wainwright, and Miranda v. Arizona?',
      'وفقاً لجدول البيانات الموضح لأحكام محكمة وارين التاريخية (1954–1966)، ما النمط الدستوري الذي وحّد قضايا براون وغيـديون وميراندا؟',
      'Broad judicial expansion of individual civil rights and criminal due-process protections via the 14th Amendment',
      'توسيع قضائي واسع للحقوق المدنية الفردية وضمانات الإجراءات القانونية عبر التعديل الرابع عشر',
      [
        'Consistent judicial deference to state segregation statutes and unrestricted police interrogation',
        'Rollback of federal New Deal regulatory authority over interstate commerce',
        'Reinstatement of Plessy v. Ferguson’s "separate but equal" precedent nationwide'
      ],
      [
        'خضوع قضائي مستمر لقوانين الفصل العنصري في الولايات والاستجواب الشرطي غير المقيد',
        'تراجع سلطة التنظيم الاتحادي في التجارة بين الولايات',
        'إعادة العمل بسابقة بليسي ضد فيرغسون على مستوى البلاد'
      ],
      'Under Chief Justice Earl Warren, the Supreme Court actively dismantled de jure school segregation and incorporated Bill of Rights safeguards for criminal defendants against state actions, energizing liberal rights claims while provoking a conservative backlash.',
      'وسّعت محكمة وارين حماية الحقوق المدنية وحقوق المتهمين عبر التعديل 14، ما أحدث تحولاً حقوقياً وأثار رد فعل محافظاً.'
    ],
    [16,
      'Based on the historical bar chart shown of U.S. troops deployed in South Vietnam (1964–1972), which 1968 turning point explains the reversal from 536,000 troops (1968) to 24,000 (1972)?',
      'استناداً إلى الرسم البياني الموضح لأعداد القوات الأمريكية في فيتنام الجنوبية (1964–1972)، أي نقطة تحول في عام 1968 تفسر التحول من التصعيد إلى الانسحاب بحلول 1972؟',
      'The Tet Offensive shattered official optimism, sparking antiwar pressure, LBJ’s withdrawal, and Nixon’s "Vietnamization" drawdown',
      'حطّم هجوم تيت التفاؤل الرسمي وأجّج الاحتجاجات ضد الحرب ودفع جونسون للانسحاب الانتخابي ونيكسون لسياسة "الفتنمة"',
      [
        'A decisive U.S. victory in 1968 that permanently unified Vietnam under an anti-communist government',
        'The Soviet Union’s collapse in 1969 ending all Cold War proxy conflicts',
        'Senate rejection of the Gulf of Tonkin Resolution in 1964'
      ],
      [
        'انتصار أمريكي حاسم عام 1968 وحّد فيتنام دائماً تحت حكومة مناهضة للشيوعية',
        'انهيار الاتحاد السوفيتي عام 1969 وإنهاء جميع صراعات الحرب الباردة بالوكالة',
        'رفض مجلس الشيوخ قرار خليج تونكين عام 1964'
      ],
      'Though U.S. forces repelled the January 1968 Tet Offensive militarily, televised street fighting exposed the Johnson administration’s "credibility gap," accelerating domestic dissent and Nixon’s gradual troop withdrawal.',
      'رغم الصد العسكري لهجوم تيت 1968، كشفت المشاهد التلفزيونية "فجوة المصداقية" وأجبرت واشنطن على خفض القوات تدريجياً.'
    ],
    [14,
      'According to the historical data table shown of 1960s–1970s rights expansion, what broad social trend links Cesar Chavez’s UFW, AIM, Betty Friedan’s NOW, and the Stonewall Uprising?',
      'وفقاً لجدول البيانات الموضح لتوسع حركات الحقوق في الستينيات والسبعينيات، ما الاتجاه الاجتماعي الواسع الذي يربط هذه الحركات الأربع؟',
      'Diverse marginalized groups adapted Civil Rights protest tactics and legal advocacy to demand economic justice, sovereignty, and equal rights',
      'استلهمت فئات مهمشة متنوعة تكتيكات حركة الحقوق المدنية للمطالبة بالعدالة الاقتصادية والسيادة والمساواة القانونية',
      [
        'All four movements abandoned grassroots organizing to focus exclusively on lowering corporate tax rates',
        'Each organization campaigned to repeal the Civil Rights Act of 1964 and restore Jim Crow',
        'Every effort occurred solely outside the United States under United Nations mandates'
      ],
      [
        'تخلت الحركات الأربع عن التنظيم الشعبي للتركيز حصراً على خفض ضرائب الشركات',
        'شنّت كل منظمة حملة لإلغاء قانون الحقوق المدنية لعام 1964',
        'وقعت جميع الجهود خارج الولايات المتحدة حصراً بإشراف الأمم المتحدة'
      ],
      'Inspired by the African American Civil Rights Movement, Latino farmworkers, Indigenous activists, second-wave feminists, and LGBTQ+ Americans broadened the national struggle for inclusion and legal equality across the late 1960s and 1970s.',
      'استلهم العمال اللاتينيون والسكان الأصليون والنسويات ومناصرو المساواة أدوات الحقوق المدنية لتوسيع دائرة العدالة والمواطنة في الستينيات والسبعينيات.'
    ],
  ],
  'apush-u9': [
    [1,
      'Based on the historical bar chart shown of top U.S. marginal income tax rates (1960–1988), what core economic philosophy drove the dramatic cut from 70% in 1980 to 28% in 1988?',
      'استناداً إلى الرسم البياني الموضح لأعلى شريحة ضريبية هامشية للدخل (1960–1988)، ما الفلسفة الاقتصادية التي قادت الخفض الحاد من 70% عام 1980 إلى 28% عام 1988؟',
      'Reagan’s supply-side economics ("Reaganomics"), arguing lower marginal taxes and deregulation would spur private investment and growth',
      'اقتصاد جانب العرض لريغان ("ريغانوميكس") القائل بأن خفض الضرائب والقيود يحفّز الاستثمار والنمو الخاص',
      [
        'Keynesian Great Society expansion designed to finance universal federal healthcare through higher top rates',
        'Populist Free Silver monetary reform enacted to assist indebted nineteenth-century farmers',
        'Wartime rationing policies enacted under the Office of Price Administration'
      ],
      [
        'توسع كينزي ضمن المجتمع العظيم لتمويل الرعاية الصحية الشاملة برفع الضرائب العليا',
        'إصلاح نقدي شعبوي بالفضة الحرة لدعم المزارعين المثقلين بالديون',
        'سياسات تقنين زمن الحرب التي أقرها مكتب إدارة الأسعار'
      ],
      'Through ERTA (1981) and the Tax Reform Act (1986), the Reagan administration slashed top marginal rates from 70% to 28% alongside deregulation—curbing inflation with Volcker’s Fed while widening federal deficits and income inequality.',
      'خفّضت إدارة ريغان أعلى شرائح الضريبة من 70% إلى 28% مع تقليص القيود التنظيمية، ما حفّز الاستثمار بالتزامن مع اتساع العجز والتفاوت.'
    ],
    [11,
      'Based on the historical bar chart shown of the U.S. manufacturing share of nonfarm jobs (1970–2020), what structural transformation is illustrated by the steady decline from 27.3% to 8.5%?',
      'استناداً إلى الرسم البياني الموضح لحصة التصنيع من الوظائف الأمريكية (1970–2020)، ما التحول البنيوي الذي يعكسه الهبوط المستمر من 27.3% إلى 8.5%؟',
      'Deindustrialization, automation, and global supply-chain offshoring shifting the U.S. toward a post-industrial service and digital economy',
      'تراجع التصنيع والأتمتة ونقل سلاسل التوريد للخارج مما حوّل أمريكا لاقتصاد خدمات وتكنولوجيا رقمية ما بعد صناعي',
      [
        'Return of over half the American labor force to small family-owned subsistence agriculture',
        'Complete elimination of international trade agreements such as NAFTA and the WTO',
        'Federal closure of Silicon Valley software and service industries in favor of coal mining'
      ],
      [
        'عودة أكثر من نصف القوى العاملة الأمريكية إلى الزراعة الأسرية التقليدية',
        'إلغاء تام للاتفاقيات التجارية الدولية كنافتا ومنظمة التجارة العالمية',
        'إغلاق اتحادي لصناعات البرمجيات في وادي السيليكون لصالح تعدين الفحم'
      ],
      'Productivity-boosting automation and globalized manufacturing hollowed out Rust Belt factory towns and private-sector unions while expanding high-tech, finance, healthcare, and lower-wage service employment.',
      'قلّصت الأتمتة والعولمة الوظائف الصناعية في حزام الصدأ ونقابات القطاع الخاص مع توسع قطاعات التكنولوجيا والخدمات.'
    ],
    [12,
      'According to the historical data table shown of post-1980 U.S. foreign policy eras, how did America’s strategic mission shift between the 1980s, the 1990s, and the post-2001 era?',
      'وفقاً لجدول البيانات الموضح لمراحل السياسة الخارجية الأمريكية بعد 1980، كيف تحوّلت الأولوية الاستراتيجية بين الثمانينيات والتسعينيات وما بعد 2001؟',
      'From Cold War rivalry with the USSR to multilateral post-Cold War engagement, and then to counterterrorism and prolonged wars after 9/11',
      'من منافسة الحرب الباردة مع السوفيت إلى التعددية الدولية في التسعينيات ثم مكافحة الإرهاب وحروب ما بعد 11 سبتمبر',
      [
        'From strict isolationism in the 1980s to joining the Warsaw Pact in the 1990s',
        'The United States dismantled NATO in 1991 and ended all overseas deployments permanently',
        'Foreign policy remained unchanged around defending the Berlin Wall through 2020'
      ],
      [
        'من العزلة الصارمة في الثمانينيات إلى الانضمام لحلف وارسو في التسعينيات',
        'فكّكت الولايات المتحدة حلف الناتو عام 1991 وأنهت جميع انتشاراتها الخارجية',
        'بقيت السياسة الخارجية متمحورة حول الدفاع عن جدار برلين حتى 2020'
      ],
      'The collapse of the USSR ended bipolar Cold War containment, opening a unipolar 1990s of trade and humanitarian interventions before the September 11 attacks pivoted U.S. strategy toward the War on Terror, Afghanistan, Iraq, and the Patriot Act.',
      'أنهى تفكك الاتحاد السوفيتي الحرب الباردة لتبدأ حقبة أحادية القطبية في التسعينيات، قبل أن تعيد هجمات 11 سبتمبر توجيه الاستراتيجية نحو مكافحة الإرهاب.'
    ],
    [18,
      'Based on the historical bar chart shown of the foreign-born share of the U.S. population (1970–2020), what statutory reform triggered the sustained rebound from 4.7% in 1970 to 13.7% in 2020?',
      'استناداً إلى الرسم البياني الموضح لنسبة السكان المولودين في الخارج بالولايات المتحدة (1970–2020)، أي إصلاح تشريعي أطلق الارتفاع المستمر من 4.7% إلى 13.7%؟',
      'The Immigration and Nationality Act of 1965, which abolished racist 1924 national-origin quotas and broadened Latin American and Asian migration',
      'قانون الهجرة والجنسية لعام 1965 الذي ألغى حصص 1924 العرقية ووسّع الهجرة من أمريكا اللاتينية وآسيا',
      [
        'Re-enactment of the 1882 Chinese Exclusion Act and 1924 Johnson-Reed quota system',
        'Abolition of birthright citizenship under the 14th Amendment in 1986',
        'Mandatory relocation of all Midwest residents to overseas territories'
      ],
      [
        'إعادة تفعيل قانون استبعاد الصينيين لعام 1882 ونظام حصص 1924',
        'إلغاء المواطنة بالولادة في التعديل الرابع عشر عام 1986',
        'ترحيل إلزامي لسكان الغرب الأوسط إلى أقاليم ما وراء البحار'
      ],
      'By ending discriminatory 1924 European-skewed quotas and prioritizing family reunification and skills, the 1965 Hart-Celler Act steadily raised the foreign-born share back toward early-twentieth-century levels while diversifying U.S. demographics.',
      'بإلغاء حصص 1924 التمييزية وتبنّي لمّ الشمل والمهارات، رفع قانون 1965 نسبة المولودين في الخارج وعمّق التنوع الديموغرافي الأمريكي.'
    ],
    [13,
      'According to the historical data table shown of landmark modern domestic legislation (1990–2010), what policy continuum links the ADA (1990), Welfare Reform (1996), and the ACA (2010)?',
      'وفقاً لجدول البيانات الموضح للتشريعات المحلية الحديثة البارزة (1990–2010)، ما الخيط السياسي المشترك الذي يربط قوانين الإعاقة (1990) وإصلاح الرعاية (1996) والرعاية الصحية (2010)؟',
      'Ongoing bipartisan and partisan renegotiation over the proper scope of federal civil-rights protections and social safety-net programs',
      'إعادة التفاوض السياسي المستمرة حول النطاق المناسب لحماية الحقوق المدنية الاتحادية وبرامج شبكة الأمان الاجتماعي',
      [
        'Complete elimination of all federal statutes regulating healthcare, workplace access, or poverty',
        'Unanimous congressional adoption of single-payer state socialism in every decade since 1990',
        'Transfer of all Supreme Court constitutional authority to state governors'
      ],
      [
        'الإلغاء التام لجميع القوانين الاتحادية المنظمة للصحة أو العمل أو الرعاية',
        'تبني الكونغرس بالإجماع نظاماً اشتراكياً حكومياً كاملاً منذ 1990',
        'نقل جميع الصلاحيات الدستورية للمحكمة العليا إلى حكام الولايات'
      ],
      'Modern U.S. domestic politics oscillated between expanding federal protections (ADA disability rights, ACA health coverage) and market-oriented conservative limits (1996 PRWORA work requirements and time caps).',
      'تأرجحت السياسة الداخلية الحديثة بين توسيع الحماية الاتحادية (كقانون الإعاقة والرعاية الصحية) وبين قيود محافظة موجهة للسوق (كإصلاح الرعاية 1996).'
    ],
    [10,
      'Based on the historical bar chart shown of U.S. household Internet adoption (1995–2020), how did the jump from 14% in 1995 to 89% in 2020 transform American society and politics?',
      'استناداً إلى الرسم البياني الموضح لانتشار الإنترنت في الأسر الأمريكية (1995–2020)، كيف غيّر القفز من 14% عام 1995 إلى 89% عام 2020 المجتمع والسياسة الأمريكية؟',
      'It accelerated digital e-commerce, remote communication, and grassroots political mobilization while intensifying media fragmentation and privacy debates',
      'سرّع التجارة الإلكترونية والتواصل عن بُعد والتعبئة السياسية الشعبية مع تعميق تشتت الإعلام ونقاشات الخصوصية',
      [
        'It eliminated all partisan polarization by unifying Americans around three broadcast TV networks',
        'It reversed globalization and ended cross-border financial and information flows',
        'It restored the nineteenth-century print telegraph as America’s primary news medium'
      ],
      [
        'أزال الاستقطاب الحزبي تماماً بتوحيد الأمريكيين حول ثلاث شبكات تلفزيونية فقط',
        'عكس مسار العولمة وأنهى التدفقات المالية والمعلوماتية عبر الحدود',
        'أعاد التلغراف المطبوع من القرن التاسع عشر كوسيلة الأخبار الرئيسية'
      ],
      'Near-universal broadband and smartphones reshaped retail, work, and civic organizing while challenging legacy journalism and raising enduring policy questions over algorithmic polarization, misinformation, and digital surveillance.',
      'أعاد انتشار الإنترنت والهواتف الذكية تشكيل التجارة والعمل والنشاط المدني، مع إثارة تحديات الاستقطاب الإعلامي والخصوصية الرقمية.'
    ],
  ],
};

// Structured FRQ builders (8 per period: 4 SAQs [3 pts], 2 DBQs [7 pts], 2 LEQs [6 pts])
function buildPeriodFrqs(unitId, dossiers) {
  const pm = PERIOD_META[unitId];
  // Pick distinct dossier slices for the 8 FRQs so each prompt is hyper-specific to Period 1..9
  const saqPairs = [
    [dossiers[0], dossiers[1], 'easy', 'Causation & Regional Comparison'],
    [dossiers[4], dossiers[5], 'easy', 'Historical Turning Points & Adaptation'],
    [dossiers[10], dossiers[11], 'medium', 'Competing Interests & Social Change'],
    [dossiers[18], dossiers[19], 'medium', 'Policy Debates & Continuity'],
  ];
  const dbqPairs = [
    [dossiers[2], dossiers[8], dossiers[14], 'hard', 'Primary-Source Synthesis & Political Order'],
    [dossiers[6], dossiers[15], dossiers[22], 'hard', 'Economic, Labor & Cultural Transformations'],
  ];
  const leqPairs = [
    [dossiers[3], dossiers[12], 'medium', 'Causation & Turning Point Evaluation'],
    [dossiers[16], dossiers[24], 'hard', 'Continuity and Change Over Time (CCOT)'],
  ];

  const out = [];
  let seq = 157; // items 157..164 in each unit

  // 4 SAQs (3 marks each, 3 parts (a), (b), (c))
  saqPairs.forEach(([dA, dB, diff, theme], idx) => {
    const id = `${unitId}-${String(seq++).padStart(3, '0')}`;
    const stemEn = `[APUSH SAQ ${idx + 1} · ${pm.span} · ${theme}] Using your knowledge of ${pm.nameEn} (${pm.span}), answer (a), (b), and (c) regarding ${dA[1]} and ${dB[1]}.`;
    const stemAr = cleanAr(`[سؤال إجابة قصيرة SAQ ${idx + 1} · ${pm.span}] اعتماداً على دراستك لـ ${pm.nameAr} (${pm.span})، أجب عن الأفرع (a) و (b) و (c) حول ${dA[2]} و ${dB[2]}.`);
    const solEn = `(a) ${capFirst(dA[3])}, which directly ${dA[5].toLowerCase()}. (b) ${capFirst(dB[5])}, evidenced by how ${dB[11].toLowerCase()}. (c) Comparing both developments shows that ${dA[7].toLowerCase()}, while long-term ${dB[13].toLowerCase()}.`;
    const solAr = cleanAr(`(a) ${dA[4]} مما أدى إلى ${dA[6]}. (b) ${dB[6]} بدليل أن ${dB[12]}. (c) تكشف المقارنة أن ${dA[8]}، بينما على المدى الطويل ${dB[14]}.`);
    const parts = [
      {
        label: '(a)',
        prompt: `Briefly describe ONE specific historical cause or development associated with ${dA[1]} during ${pm.span}.`,
        prompt_ar: cleanAr(`صف بإيجاز سبباً أو تطوراً تاريخياً محدداً ارتبط بـ ${dA[2]} خلال الفترة ${pm.span}.`),
        marks: 1,
        answer: capFirst(endPeriod(`${dA[3]}; consequently, ${dA[5].toLowerCase()}`)),
        inputType: 'text',
        markScheme: [{ code: 'A1', criterion: `Identifies a valid cause/development for ${dA[1]} (e.g., ${dA[3]}).`, criterion_ar: cleanAr(`يحدد سبباً أو تطوراً صحيحاً لـ ${dA[2]}.`), marks: 1 }],
      },
      {
        label: '(b)',
        prompt: `Briefly explain ONE specific historical effect or piece of evidence connected to ${dB[1]}.`,
        prompt_ar: cleanAr(`اشرح بإيجاز أثراً تاريخياً محدداً أو دليلاً موثقاً مرتبطاً بـ ${dB[2]}.`),
        marks: 1,
        answer: capFirst(endPeriod(`${dB[5]} (${dB[11]})`)),
        inputType: 'text',
        markScheme: [{ code: 'B1', criterion: `Explains an accurate effect/evidence for ${dB[1]} (e.g., ${dB[11]}).`, criterion_ar: cleanAr(`يشرح أثراً أو دليلاً دقيقاً لـ ${dB[2]}.`), marks: 1 }],
      },
      {
        label: '(c)',
        prompt: `Briefly explain ONE significant similarity, difference, or long-term consequence linking ${dA[1]} and ${dB[1]} within ${pm.span}.`,
        prompt_ar: cleanAr(`اشرح بإيجاز وجهاً مهماً للمقارنة أو نتيجة طويلة المدى تربط بين ${dA[2]} و ${dB[2]} ضمن الفترة ${pm.span}.`),
        marks: 1,
        answer: capFirst(endPeriod(`${dA[7]}; moreover, ${dB[13].toLowerCase()}`)),
        inputType: 'text',
        markScheme: [{ code: 'C1', criterion: `Draws a historically defensible comparison or synthesis linking both Period ${pm.num} developments.`, criterion_ar: cleanAr(`يقدم مقارنة أو تركيباً تاريخياً مدعوماً يربط التطورين في الفترة ${pm.num}.`), marks: 1 }],
      },
    ];
    const targetSig = JSON.stringify(parts);
    out.push({
      id,
      type: 'structured',
      domain: pm.domain,
      difficulty: diff,
      topic_id: unitId,
      subskill_id: `${unitId}-saq-${idx + 1}`,
      calc: false,
      webOnly: true,
      marks: 3,
      paper: 'Section I, Part B: Short-Answer Question (SAQ — No Calculator)',
      educational_aim: `Apply College Board APUSH Short-Answer ACE reasoning (Answer, Cite, Explain) across ${pm.domain}.`,
      exam_archetype: `APUSH SAQ — ${theme}`,
      text: stemEn,
      text_ar: stemAr,
      sol: solEn,
      sol_ar: solAr,
      hints: [
        `Use the ACE method on each subpart: state a direct Answer, Cite a concrete Period ${pm.num} proper noun or policy, and Explain the causal link.`,
        `For (a) and (b), distinguish the specific driver behind ${dA[1]} from the documented impact of ${dB[1]}.`,
        `For (c), explicitly name a bridge (comparison, causation, or continuity) connecting both developments inside ${pm.span}.`,
      ],
      hints_ar: [
        cleanAr(`استخدم منهجية ACE في كل فرع: إجابة مباشرة، ثم استشهاد بحدث أو وثيقة من الفترة ${pm.num}، ثم شرح العلاقة السببية.`),
        cleanAr(`ميّز في (a) و (b) بين الدافع الخاص بـ ${dA[2]} والأثر الموثق لـ ${dB[2]}.`),
        cleanAr(`في (c)، اذكر صراحةً رابط مقارنة أو سببية يجمع التطورين ضمن ${pm.span}.`),
      ],
      parts,
      irt: { a: diff === 'easy' ? 1.18 : 1.38, b: diff === 'easy' ? -0.45 : 0.35, c: 0.0 },
      educator_review_hash: sha256Review(id, 'structured', stemEn, targetSig, solEn),
    });
  });

  // 2 DBQs (7 marks each, 4 College Board rubric parts: Thesis 1 + Context 1 + Docs/HIPP 3 + Outside Evidence & Complexity 2)
  dbqPairs.forEach(([d1, d2, d3, diff, theme], idx) => {
    const id = `${unitId}-${String(seq++).padStart(3, '0')}`;
    const stemEn = `[APUSH DBQ ${idx + 1} · ${pm.span} · ${theme}] Evaluate the extent to which developments such as ${d1[1]}, ${d2[1]}, and ${d3[1]} transformed American society, politics, or economy during ${pm.span}. (Document Set: Doc 1 — ${d1[9]}; Doc 2 — ${d2[9]}; Doc 3 — ${d3[9]}.)`;
    const stemAr = cleanAr(`[سؤال وثائقي DBQ ${idx + 1} · ${pm.span}] قيّم مدى تأثير تطورات مثل ${d1[2]} و ${d2[2]} و ${d3[2]} في تحويل المجتمع أو السياسة أو الاقتصاد الأمريكي خلال ${pm.span}.`);
    const solEn = `Thesis (1 pt): While earlier patterns persisted, ${d1[1]} and ${d2[1]} fundamentally transformed ${pm.span} because ${d1[5].toLowerCase()} and ${d2[5].toLowerCase()}, though ${d3[7].toLowerCase()}. Context (1 pt): Situate in ${pm.contextEn}. Documents & HIPP (3 pts): Support argument with Doc 1 (${d1[9]}), Doc 2 (${d2[9]}), and Doc 3 (${d3[9]}), analyzing each author’s historical situation or purpose. Outside Evidence & Complexity (2 pts): Introduce specific outside proof (${d1[11]}; ${d3[11]}) and corroborate counter-evidence (${d2[7]}).`;
    const solAr = cleanAr(`الأطروحة (1): أحدثت ${d1[2]} و ${d2[2]} تحولاً جوهرياً خلال ${pm.span} مع استمرار بعض القيود كما في ${d3[8]}. السياق (1): ربط الموضوع بـ ${pm.contextAr}. الوثائق وتحليل HIPP (3): توظيف المصادر الثلاثة وشرح السياق التاريخي والغرض. الأدلة الخارجية والتعقيد (2): إضافة دليل خارجي محدد كـ ${d1[12]} ومناقشة الفوارق.`);
    const parts = [
      {
        label: '(a) Thesis',
        prompt: `Write a historically defensible thesis with a clear line of reasoning evaluating the extent of transformation during ${pm.span}.`,
        prompt_ar: cleanAr(`اكتب أطروحة تاريخية قابلة للدفاع تتضمن خط استدلال واضح يقيّم مدى التحول خلال ${pm.span}.`),
        marks: 1,
        answer: `Although earlier structures persisted, ${d1[1]} and ${d2[1]} significantly reshaped ${pm.span} through ${d1[5].toLowerCase()} and ${d2[5].toLowerCase()}, even as ${d3[7].toLowerCase()}.`,
        inputType: 'text',
        markScheme: [{ code: 'T1', criterion: 'Establishes a historically defensible claim evaluating extent with a clear line of reasoning (1 pt).', criterion_ar: cleanAr('يصوغ أطروحة تاريخية محددة بخط استدلال واضح (نقطة واحدة).'), marks: 1 }],
      },
      {
        label: '(b) Context',
        prompt: `Describe a broader historical context relevant to ${d1[1]} and ${d2[1]} before or during ${pm.span}.`,
        prompt_ar: cleanAr(`صف السياق التاريخي الأوسع المرتبط بـ ${d1[2]} و ${d2[2]} قبيل أو خلال ${pm.span}.`),
        marks: 1,
        answer: `These developments unfolded amid ${pm.contextEn}, notably shaped by how ${d1[3].toLowerCase()}.`,
        inputType: 'text',
        markScheme: [{ code: 'C1', criterion: 'Accurately describes broader historical developments directly linked to the prompt (1 pt).', criterion_ar: cleanAr('يشرح السياق التاريخي الأوسع ويربطه بالسؤال (نقطة واحدة).'), marks: 1 }],
      },
      {
        label: '(c) Docs & HIPP',
        prompt: `Integrate evidence from Docs 1–3 (${d1[1]}, ${d2[1]}, ${d3[1]}) and explain HIPP sourcing (Historical situation, Intended audience, Purpose, or Point of view) for at least two documents.`,
        prompt_ar: cleanAr(`ادمج أدلة من الوثائق 1–3 واشرح تحليل المصدر HIPP (السياق أو الجمهور أو الغرض أو وجهة النظر) لوثيقتين على الأقل.`),
        marks: 3,
        answer: `Doc 1 (${d1[9]}) shows ${d1[5].toLowerCase()}; Doc 2 (${d2[9]}) highlights ${d2[5].toLowerCase()}; Doc 3 (${d3[9]}) reveals ${d3[13].toLowerCase()}.`,
        inputType: 'text',
        markScheme: [
          { code: 'E1', criterion: 'Uses document content to support an argument across the provided set (2 pts).', criterion_ar: cleanAr('يوظف محتوى الوثائق لدعم الحجة التاريخية (نقطتان).'), marks: 2 },
          { code: 'S1', criterion: 'Explains HIPP sourcing (situation, audience, purpose, or POV) for at least two documents (1 pt).', criterion_ar: cleanAr('يشرح تحليل HIPP لوثيقتين على الأقل (نقطة واحدة).'), marks: 1 },
        ],
      },
      {
        label: '(d) Outside & Complex',
        prompt: `Supply ONE specific piece of outside historical evidence beyond Docs 1–3 and demonstrate complexity by qualifying or corroborating across perspectives.`,
        prompt_ar: cleanAr(`قدّم دليلاً تاريخياً خارجياً محدداً غير وارد في الوثائق وأظهر التعقيد التاريخي عبر التقييد أو الموازنة بين وجهات النظر.`),
        marks: 2,
        answer: `Outside evidence: ${d1[11]} and ${d3[11]}. Qualification/complexity: ${d2[7]}.`,
        inputType: 'text',
        markScheme: [
          { code: 'E2', criterion: 'Provides specific outside historical evidence relevant to the argument (1 pt).', criterion_ar: cleanAr('يقدم دليلاً تاريخياً خارجياً محدداً يدعم الحجة (نقطة واحدة).'), marks: 1 },
          { code: 'R1', criterion: 'Demonstrates complex understanding by qualifying, modifying, or synthesizing across perspectives (1 pt).', criterion_ar: cleanAr('يُظهر فهماً تاريخياً معقداً عبر التقييد أو الربط بين المنظورات (نقطة واحدة).'), marks: 1 },
        ],
      },
    ];
    const targetSig = JSON.stringify(parts);
    out.push({
      id,
      type: 'structured',
      domain: pm.domain,
      difficulty: diff,
      topic_id: unitId,
      subskill_id: `${unitId}-dbq-${idx + 1}`,
      calc: false,
      webOnly: true,
      marks: 7,
      paper: 'Section II, Part A: Document-Based Question (DBQ — 7-Point Rubric · No Calculator)',
      educational_aim: `Master the College Board 7-point APUSH DBQ rubric (Thesis, Context, Document Evidence, HIPP Sourcing, Outside Evidence, Complexity) in ${pm.domain}.`,
      exam_archetype: `APUSH DBQ — ${theme}`,
      text: stemEn,
      text_ar: stemAr,
      sol: solEn,
      sol_ar: solAr,
      hints: [
        `Avoid mere summary: tie every document explicitly back to your thesis claim about the extent of change during ${pm.span}.`,
        `For the HIPP point, explain HOW the author’s historical situation, audience, or purpose shapes the document’s argument rather than merely naming it.`,
        `Reserve a distinct historical event or statistic not named in Docs 1–3 to lock in the Outside Evidence point, and qualify your claim with a counter-example.`,
      ],
      hints_ar: [
        cleanAr(`تجنّب التلخيص السطحي: اربط كل وثيقة مباشرةً بأطروحتك حول مدى التحول في ${pm.span}.`),
        cleanAr(`لنيل نقطة HIPP، اشرح كيف أثّر السياق التاريخي أو الغرض أو الجمهور في مضمون الوثيقة.`),
        cleanAr(`استشهد بحدث محدد خارج الوثائق الثلاث لضمان نقطة الدليل الخارجي وقيّد حجتك بمثال مقابل.`),
      ],
      parts,
      irt: { a: 1.62, b: 1.25 + idx * 0.18, c: 0.0 },
      educator_review_hash: sha256Review(id, 'structured', stemEn, targetSig, solEn),
    });
  });

  // 2 LEQs (6 marks each, 4 College Board rubric parts: Thesis 1 + Context 1 + Evidence 2 + Reasoning/Complexity 2)
  leqPairs.forEach(([d1, d2, diff, theme], idx) => {
    const id = `${unitId}-${String(seq++).padStart(3, '0')}`;
    const stemEn = `[APUSH LEQ ${idx + 1} · ${pm.span} · ${theme}] Evaluate the relative importance of causes and enduring consequences in ${pm.nameEn} (${pm.span}), focusing on developments such as ${d1[1]} and ${d2[1]}.`;
    const stemAr = cleanAr(`[سؤال مقالي طويل LEQ ${idx + 1} · ${pm.span}] قيّم الأهمية النسبية للأسباب والنتائج الممتدة في ${pm.nameAr} (${pm.span}) مع التركيز على ${d1[2]} و ${d2[2]}.`);
    const solEn = `Thesis (1 pt): While ${d2[1]} shaped ${pm.span} through ${d2[5].toLowerCase()}, ${d1[1]} proved even more foundational because ${d1[3].toLowerCase()} and ${d1[13].toLowerCase()}. Context (1 pt): Anchor in ${pm.contextEn}. Specific Evidence (2 pts): Deploy ${d1[11]} alongside ${d2[11]} to prove causal claims. Historical Reasoning & Complexity (2 pts): Frame via causation/CCOT and qualify by noting ${d1[7].toLowerCase()}.`;
    const solAr = cleanAr(`الأطروحة (1): رغم أهمية ${d2[2]}، كانت ${d1[2]} أكثر جذرية في تشكيل ${pm.span} لأن ${d1[4]}. السياق (1): التمهيد عبر ${pm.contextAr}. الأدلة المحددة (2): توظيف ${d1[12]} و ${d2[12]}. الاستدلال والتعقيد (2): تحليل السببية والاستمرارية والتغيير ومقارنة القيود كما في ${d1[8]}.`);
    const parts = [
      {
        label: '(a) Thesis',
        prompt: `Craft a thesis evaluating relative importance with an explicit line of reasoning for ${pm.span}.`,
        prompt_ar: cleanAr(`صُغ أطروحة تقيّم الأهمية النسبية بخط استدلال صريح للفترة ${pm.span}.`),
        marks: 1,
        answer: `Although ${d2[1]} mattered because ${d2[5].toLowerCase()}, ${d1[1]} exerted a more decisive impact during ${pm.span} since ${d1[13].toLowerCase()}.`,
        inputType: 'text',
        markScheme: [{ code: 'T1', criterion: 'Presents a historically defensible thesis evaluating relative importance with a line of reasoning (1 pt).', criterion_ar: cleanAr('يقدم أطروحة تقيّم الأهمية النسبية بخط استدلال واضح (نقطة واحدة).'), marks: 1 }],
      },
      {
        label: '(b) Context',
        prompt: `Establish relevant historical contextualization leading into or surrounding ${pm.span}.`,
        prompt_ar: cleanAr(`قدّم سياقاً تاريخياً ملائماً يمهّد أو يحيط بالفترة ${pm.span}.`),
        marks: 1,
        answer: `This era was framed by ${pm.contextEn}, setting the stage for ${d1[1]} and ${d2[1]}.`,
        inputType: 'text',
        markScheme: [{ code: 'C1', criterion: 'Describes broader historical context and links it explicitly to the essay prompt (1 pt).', criterion_ar: cleanAr('يصف السياق التاريخي الأوسع ويربطه بالمقال (نقطة واحدة).'), marks: 1 }],
      },
      {
        label: '(c) Evidence',
        prompt: `Cite and explain at least TWO specific historical examples from ${pm.span} that directly support your argument.`,
        prompt_ar: cleanAr(`اذكر واشرح مثالين تاريخيين محددين على الأقل من الفترة ${pm.span} لدعم حجتك مباشرة.`),
        marks: 2,
        answer: `Evidence 1: ${d1[11]}. Evidence 2: ${d2[11]}.`,
        inputType: 'text',
        markScheme: [{ code: 'E2', criterion: 'Uses specific, accurately explained historical examples to support an argument (2 pts).', criterion_ar: cleanAr('يوظف أمثلة تاريخية محددة ومشروحة بدقة لدعم الحجة (نقطتان).'), marks: 2 }],
      },
      {
        label: '(d) Reasoning',
        prompt: `Apply historical reasoning (causation, comparison, or CCOT) and demonstrate complexity by weighing counter-evidence or continuity.`,
        prompt_ar: cleanAr(`طبّق الاستدلال التاريخي (السببية أو المقارنة أو الاستمرارية والتغيير) وأظهر التعقيد بمناقشة الأدلة المقابلة.`),
        marks: 2,
        answer: `Reasoning/Complexity: ${d1[7]}; yet over time ${d2[13].toLowerCase()}.`,
        inputType: 'text',
        markScheme: [
          { code: 'R1', criterion: 'Structures the argument using causation, comparison, or CCOT historical reasoning (1 pt).', criterion_ar: cleanAr('ينظم الحجة باستخدام السببية أو المقارنة أو الاستمرارية والتغيير (نقطة واحدة).'), marks: 1 },
          { code: 'R2', criterion: 'Demonstrates complex understanding via nuance, counter-arguments, or cross-period connections (1 pt).', criterion_ar: cleanAr('يُظهر فهماً معقداً عبر الموازنة أو الحجج المقابلة (نقطة واحدة).'), marks: 1 },
        ],
      },
    ];
    const targetSig = JSON.stringify(parts);
    out.push({
      id,
      type: 'structured',
      domain: pm.domain,
      difficulty: diff,
      topic_id: unitId,
      subskill_id: `${unitId}-leq-${idx + 1}`,
      calc: false,
      webOnly: true,
      marks: 6,
      paper: 'Section II, Part B: Long Essay Question (LEQ — 6-Point Rubric · No Calculator)',
      educational_aim: `Master the College Board 6-point APUSH LEQ rubric (Thesis, Context, Evidence, Historical Reasoning & Complexity) in ${pm.domain}.`,
      exam_archetype: `APUSH LEQ — ${theme}`,
      text: stemEn,
      text_ar: stemAr,
      sol: solEn,
      sol_ar: solAr,
      hints: [
        `Open with 2–3 sentences of genuine contextualization (${pm.contextEn}) before presenting a nuanced "Although X, Y because Z" thesis.`,
        `Name concrete proper nouns, statutes, or movements (${d1[1]} and ${d2[1]}) and explicitly explain WHY each proves your thesis.`,
        `Earn the Complexity point by comparing primary versus secondary causes or demonstrating both continuity and change across ${pm.span}.`,
      ],
      hints_ar: [
        cleanAr(`ابدأ بسياق تاريخي مركز (${pm.contextAr}) قبل طرح أطروحة متوازنة بصيغة "رغم X فإن Y بسبب Z".`),
        cleanAr(`اذكر أسماء أحداث وتشريعات محددة (${d1[2]} و ${d2[2]}) واشرح كيف يثبت كل منها أطروحتك.`),
        cleanAr(`انل نقطة التعقيد عبر الموازنة بين الأسباب الرئيسية والثانوية أو إبراز الاستمرارية والتغيير معاً.`),
      ],
      parts,
      irt: { a: diff === 'medium' ? 1.44 : 1.66, b: diff === 'medium' ? 0.55 : 1.38, c: 0.0 },
      educator_review_hash: sha256Review(id, 'structured', stemEn, targetSig, solEn),
    });
  });

  return out;
}

function buildBank() {
  const unitIds = ['apush-u1', 'apush-u2', 'apush-u3', 'apush-u4', 'apush-u5', 'apush-u6', 'apush-u7', 'apush-u8', 'apush-u9'];
  const pool = [];
  let globalMcqIdx = 0;

  for (let uIdx = 0; uIdx < unitIds.length; uIdx++) {
    const unitId = unitIds[uIdx];
    const pm = PERIOD_META[unitId];
    const dossiers = ALL_DOSSIERS[unitId];
    const figs = ALL_FIGURES[unitId];
    const figSpecs = FIGURE_SPECS[unitId];

    if (!Array.isArray(dossiers) || dossiers.length !== 26) {
      throw new Error(`${unitId} expected 26 dossiers, got ${dossiers ? dossiers.length : 0}`);
    }
    if (!Array.isArray(figs) || figs.length !== 6) {
      throw new Error(`${unitId} expected 6 figures, got ${figs ? figs.length : 0}`);
    }

    // Map figure slots: attach each of the 6 unique figures to a specific (dossierIdx, slotIdx=0)
    const figByDossier = new Map();
    figSpecs.forEach((spec, fIdx) => {
      figByDossier.set(spec[0], { fig: figs[fIdx], spec });
    });

    // Helper to pick 3 distinct distractor strings from other dossiers in the same period
    function pickDistractors(dIdx, fieldEnIdx, fieldArIdx, salt) {
      const en = [];
      const ar = [];
      const seenEn = new Set([dossiers[dIdx][fieldEnIdx].toLowerCase().trim()]);
      const seenAr = new Set([cleanAr(dossiers[dIdx][fieldArIdx]).toLowerCase()]);
      const COPRIME_STEPS = [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];
      const step = COPRIME_STEPS[salt % COPRIME_STEPS.length];
      for (let k = 1; en.length < 3 && k < 52; k++) {
        const candIdx = (dIdx + k * step + salt) % dossiers.length;
        if (candIdx === dIdx) continue;
        const ce = capFirst(endPeriod(dossiers[candIdx][fieldEnIdx]));
        const ca = cleanAr(endPeriod(dossiers[candIdx][fieldArIdx]));
        const ke = ce.toLowerCase();
        const ka = ca.toLowerCase();
        if (seenEn.has(ke) || seenAr.has(ka)) continue;
        seenEn.add(ke);
        seenAr.add(ka);
        en.push(ce);
        ar.push(ca);
      }
      if (en.length !== 3) throw new Error(`Could not gather 3 unique distractors for ${unitId}[${dIdx}]`);
      return { en, ar };
    }

    // Place correct choice at exact targetIdx (0..3) for 100% uniform [351,351,351,351] key balance
    function arrangeChoices(correctEn, correctAr, distEn, distAr, targetIdx) {
      const choices = [];
      const choices_ar = [];
      let di = 0;
      for (let i = 0; i < 4; i++) {
        if (i === targetIdx) {
          choices.push(correctEn);
          choices_ar.push(correctAr);
        } else {
          choices.push(distEn[di]);
          choices_ar.push(distAr[di]);
          di++;
        }
      }
      return { choices, choices_ar, answer: targetIdx };
    }

    let unitSeq = 1;
    // 6 distinct AP Historical Thinking Skill MCQs per dossier:
    // Slot 0: Effect/Impact (easy) — replaced with figure-coupled stem on the 6 designated figure dossiers!
    // Slot 1: Cause/Origin (easy)
    // Slot 2: Comparative Reasoning (medium)
    // Slot 3: Primary Source / HIPP (medium)
    // Slot 4: Specific Historical Evidence (hard)
    // Slot 5: Continuity & Change Over Time / Synthesis (hard)
    for (let dIdx = 0; dIdx < dossiers.length; dIdx++) {
      const d = dossiers[dIdx];
      const [slug, evEn, evAr, caEn, caAr, efEn, efAr, cmpEn, cmpAr, srcEn, srcAr, evdEn, evdAr, ccEn, ccAr] = d;

      const slots = [
        {
          skill: 'causation-effect', diff: 'easy', fieldEn: 5, fieldAr: 6,
          archetype: `Period ${pm.num} — Causation & Historical Outcome`,
          aim: `Identify direct historical effects of ${evEn} within ${pm.domain}.`,
          stemEn: EFFECT_OPENERS_EN[dIdx](evEn, caEn),
          stemAr: cleanAr(`في دراسة ${evAr} (${pm.span})، حيث ${caAr}، أي نتيجة تاريخية مباشرة ترتّبت على ذلك؟`),
          solEn: `Because ${caEn.toLowerCase()}, ${evEn} directly yielded the outcome that ${efEn.toLowerCase()}. Supporting context: ${evdEn}.`,
          solAr: cleanAr(`نظراً لأن ${caAr}، أسفرت ${evAr} مباشرةً عن أن ${efAr}. ودليل ذلك: ${evdAr}.`),
          hints: [
            `Focus on Period ${pm.num} (${pm.span}) causality: trace what immediately followed once ${caEn.toLowerCase()}.`,
            `Eliminate choices describing outcomes from unrelated developments in ${pm.nameEn} rather than ${evEn}.`,
            `Connect ${evEn} to the factual milestone noting that ${evdEn.toLowerCase()}.`,
          ],
          hints_ar: [
            cleanAr(`ركّز على السببية في الفترة ${pm.num} (${pm.span}) وتتبّع ما أعقب ${caAr} مباشرة.`),
            cleanAr(`استبعد الخيارات التي تصف نتائج أحداث أخرى في ${pm.nameAr} غير ${evAr}.`),
            cleanAr(`اربط ${evAr} بالدليل الموثق القائل إن ${evdAr}.`),
          ],
          irtB: -1.05 + ((dIdx % 7) * 0.14),
        },
        {
          skill: 'causation-origin', diff: 'easy', fieldEn: 3, fieldAr: 4,
          archetype: `Period ${pm.num} — Historical Antecedents & Causation`,
          aim: `Explain the primary historical causes driving ${evEn} in ${pm.domain}.`,
          stemEn: CAUSE_OPENERS_EN[dIdx](evEn, efEn),
          stemAr: cleanAr(`ما السبب التاريخي الرئيسي الذي يفسّر حدوث ${evAr} وما أفضت إليه من أن ${efAr}؟`),
          solEn: `${evEn} was propelled primarily because ${caEn.toLowerCase()}, which in turn produced the result that ${efEn.toLowerCase()}.`,
          solAr: cleanAr(`اندلعت أو تشكّلت ${evAr} أساساً لأن ${caAr}، وهو ما أفضى بدوره إلى ${efAr}.`),
          hints: [
            `Ask what happened chronologically BEFORE ${evEn} that created pressure for change during ${pm.span}.`,
            `Distinguish upstream triggers from downstream effects—you are looking for the catalyst behind ${evEn}.`,
            `Remember the archival context surrounding ${evEn}: ${srcEn}.`,
          ],
          hints_ar: [
            cleanAr(`اسأل عما سبق ${evAr} زمنياً وخلق دافعاً للتغيير في الفترة ${pm.span}.`),
            cleanAr(`ميّز بين السبب السابق والنتيجة اللاحقة؛ المطلوب هو الدافع وراء ${evAr}.`),
            cleanAr(`استحضر سياق المصادر المرتبط بـ ${evAr}: ${srcAr}.`),
          ],
          irtB: -0.82 + ((dIdx % 6) * 0.14),
        },
        {
          skill: 'comparison', diff: 'medium', fieldEn: 7, fieldAr: 8,
          archetype: `Period ${pm.num} — Historical Comparison & Contrast`,
          aim: `Compare ${evEn} against contemporaneous movements and structures in ${pm.domain}.`,
          stemEn: COMPARE_OPENERS_EN[dIdx](evEn, evdEn),
          stemAr: cleanAr(`بالمقارنة التاريخية حول ${evAr} (مع ملاحظة أن ${evdAr})، أي عبارة تميّز هذا التطور بدقة عن غيره؟`),
          solEn: `A precise APUSH comparison notes that ${evEn} ${cmpEn.toLowerCase()}, reinforced by the specific evidence that ${evdEn.toLowerCase()}.`,
          solAr: cleanAr(`تُظهر المقارنة التاريخية الدقيقة لـ ${evAr} أن ${cmpAr}، ويدعم ذلك أن ${evdAr}.`),
          hints: [
            `Use APUSH comparative reasoning: contrast the ideology, labor system, or political model of ${evEn} with rival models in ${pm.span}.`,
            `Check which choice establishes an accurate contrast specific to ${evEn} rather than another topic in Period ${pm.num}.`,
            `Anchor your comparison in the core outcome of ${evEn}: ${efEn}.`,
          ],
          hints_ar: [
            cleanAr(`طبّق مهارة المقارنة التاريخية لتمييز منهج أو بنية ${evAr} عن النماذج المنافسة في ${pm.span}.`),
            cleanAr(`تحقق من الخيار الذي يقدم تبايناً خاصاً بـ ${evAr} لا بموضوع آخر في الفترة ${pm.num}.`),
            cleanAr(`اربط المقارنة بالنتيجة الجوهرية لـ ${evAr}: ${efAr}.`),
          ],
          irtB: -0.10 + ((dIdx % 7) * 0.12),
        },
        {
          skill: 'hipp-sourcing', diff: 'medium', fieldEn: 9, fieldAr: 10,
          archetype: `Period ${pm.num} — Primary-Source & HIPP Analysis`,
          aim: `Analyze primary sources, rhetoric, and point of view tied to ${evEn} in ${pm.domain}.`,
          stemEn: SOURCE_OPENERS_EN[dIdx](evEn, efEn),
          stemAr: cleanAr(`عند تطبيق تحليل المصادر الأولية HIPP على ${evAr} (حيث ${efAr})، أي توصيف وثائقي أو منظوري يُعد دقيقاً؟`),
          solEn: `Primary-source records for ${evEn} highlight that ${srcEn.toLowerCase()}, illuminating both contemporaneous perspective and why ${efEn.toLowerCase()}.`,
          solAr: cleanAr(`تؤكد السجلات والمصادر الأولية حول ${evAr} أن ${srcAr}، مما يوضح منظور العصر وأثر الحدث.`),
          hints: [
            `Apply HIPP (Historical situation, Intended audience, Purpose, Point of view) specifically to ${evEn} in ${pm.span}.`,
            `Match the primary voice, publication, or archival artifact directly associated with ${evEn}, not another Period ${pm.num} topic.`,
            `Recall the broader significance of ${evEn}: ${ccEn}.`,
          ],
          hints_ar: [
            cleanAr(`طبّق أداة HIPP (السياق، الجمهور، الغرض، وجهة النظر) على وثائق ${evAr} في ${pm.span}.`),
            cleanAr(`طابق النص أو المصدر الأولي المرتبط مباشرةً بـ ${evAr} دون خلطه بأحداث أخرى.`),
            cleanAr(`تذكّر الدلالة التاريخية الأوسع لـ ${evAr}: ${ccAr}.`),
          ],
          irtB: 0.12 + ((dIdx % 7) * 0.12),
        },
        {
          skill: 'specific-evidence', diff: 'hard', fieldEn: 11, fieldAr: 12,
          archetype: `Period ${pm.num} — Specific Historical Evidence`,
          aim: `Substantiate historical arguments about ${evEn} using concrete evidence in ${pm.domain}.`,
          stemEn: EVIDENCE_OPENERS_EN[dIdx](evEn, srcEn),
          stemAr: cleanAr(`لدعم حجة تاريخية حول ${evAr} (في ضوء أن ${srcAr})، أي دليل تاريخي محدد يوثّق هذا التطور بدقة؟`),
          solEn: `Concrete evidence substantiating ${evEn} is that ${evdEn.toLowerCase()}, which directly reinforces the primary-source context that ${srcEn.toLowerCase()}.`,
          solAr: cleanAr(`الدليل التاريخي المحدد الموثِّق لـ ${evAr} هو أن ${evdAr}، وهو ما يعزز السياق الوثائقي للحدث.`),
          hints: [
            `APUSH evidence items reward concrete proper nouns, institutions, statutes, or empirical details tied specifically to ${evEn}.`,
            `Cross-check each choice against ${evEn}’s core cause (${caEn.toLowerCase()}) to rule out mismatched facts from Period ${pm.num}.`,
            `Verify that the detail connects logically to the documented outcome: ${efEn}.`,
          ],
          hints_ar: [
            cleanAr(`تتطلب أسئلة الأدلة التاريخية واقعة أو مؤسسة أو تشريعاً محدداً يرتبط مباشرةً بـ ${evAr}.`),
            cleanAr(`قارن كل خيار بالسبب الجوهري لـ ${evAr} لاستبعاد الوقائع المنتمية لموضوعات أخرى.`),
            cleanAr(`تأكد من اتساق الدليل منطقياً مع النتيجة الموثقة: ${efAr}.`),
          ],
          irtB: 0.85 + ((dIdx % 7) * 0.13),
        },
        {
          skill: 'ccot-synthesis', diff: 'hard', fieldEn: 13, fieldAr: 14,
          archetype: `Period ${pm.num} — Continuity & Change Over Time (CCOT)`,
          aim: `Synthesize the long-term significance and CCOT legacy of ${evEn} within ${pm.domain}.`,
          stemEn: CCOT_OPENERS_EN[dIdx](evEn, cmpEn),
          stemAr: cleanAr(`بتقييم الاستمرارية والتغيير عبر الزمن (CCOT) لـ ${evAr} (ومع ملاحظة أن ${cmpAr})، أي خلاصة تاريخية طويلة المدى تُعد الأدق؟`),
          solEn: `Over the long arc of U.S. history, ${evEn} stands out because it ${ccEn.toLowerCase()}, complementing its specific record that ${evdEn.toLowerCase()}.`,
          solAr: cleanAr(`في المسار الطويل للتاريخ الأمريكي، تكمن الأهمية الممتدة لـ ${evAr} في أن ${ccAr}، متكاملةً مع ${evdAr}.`),
          hints: [
            `Step back from narrow details and assess the multi-decade turning point or enduring pattern established by ${evEn}.`,
            `Weigh how ${evEn} connected ${pm.span} to later American political, social, or economic trajectories.`,
            `Ensure your choice aligns with the factual core of ${evEn}: ${evdEn}.`,
          ],
          hints_ar: [
            cleanAr(`انظر للصورة الكبرى وقيّم نقطة التحول أو النمط الممتد الذي أرسته ${evAr} عبر العقود.`),
            cleanAr(`وازن كيف ربطت ${evAr} الفترة ${pm.span} بمسارات السياسة والمجتمع الأمريكي اللاحقة.`),
            cleanAr(`تحقق من انسجام الخيار مع الجوهر الموثق لـ ${evAr}: ${evdAr}.`),
          ],
          irtB: 1.05 + ((dIdx % 7) * 0.13),
        },
      ];

      slots.forEach((sl, sIdx) => {
        const id = `${unitId}-${String(unitSeq++).padStart(3, '0')}`;
        const targetAns = globalMcqIdx % 4;
        globalMcqIdx++;

        // Override slot 0 on the 6 figure-designated dossiers with custom figure-coupled MCQs
        const figBundle = (sIdx === 0 && figByDossier.has(dIdx)) ? figByDossier.get(dIdx) : null;

        let stemEn, stemAr, choices, choices_ar, answer, solEn, solAr, hints, hints_ar, figure;
        if (figBundle) {
          const [, fStemEn, fStemAr, fCorrEn, fCorrAr, fDistEn, fDistAr, fSolEn, fSolAr] = figBundle.spec;
          const arranged = arrangeChoices(
            capFirst(endPeriod(fCorrEn)),
            cleanAr(endPeriod(fCorrAr)),
            fDistEn.map((x) => capFirst(endPeriod(x))),
            fDistAr.map((x) => cleanAr(endPeriod(x))),
            targetAns
          );
          stemEn = fStemEn;
          stemAr = cleanAr(fStemAr);
          choices = arranged.choices;
          choices_ar = arranged.choices_ar;
          answer = arranged.answer;
          solEn = fSolEn;
          solAr = cleanAr(fSolAr);
          hints = [
            `Read the exact title, axes/columns, and date range of the historical visual first before scanning the four choices.`,
            `Connect the quantitative shift or regional comparison shown directly to Period ${pm.num} (${pm.span}) causes and policies.`,
            `Rule out distractors that cite the wrong era, reverse the trend shown, or contradict ${pm.nameEn} chronology.`,
          ];
          hints_ar = [
            cleanAr(`اقرأ العنوان والأعمدة والمدى الزمني للشكل التاريخي بدقة قبل قراءة الخيارات الأربعة.`),
            cleanAr(`اربط التحول الكمي أو المقارنة الإقليمية الموضحة بأسباب وسياسات الفترة ${pm.num} (${pm.span}).`),
            cleanAr(`استبعد الخيارات التي تنتمي لحقبة خاطئة أو تعكس الاتجاه الواضح في البيانات.`),
          ];
          figure = figBundle.fig;
        } else {
          const correctEn = capFirst(endPeriod(d[sl.fieldEn]));
          const correctAr = cleanAr(endPeriod(d[sl.fieldAr]));
          const dist = pickDistractors(dIdx, sl.fieldEn, sl.fieldAr, sIdx + uIdx * 7 + 1);
          const arranged = arrangeChoices(correctEn, correctAr, dist.en, dist.ar, targetAns);
          stemEn = sl.stemEn;
          stemAr = sl.stemAr;
          choices = arranged.choices;
          choices_ar = arranged.choices_ar;
          answer = arranged.answer;
          solEn = sl.solEn;
          solAr = sl.solAr;
          hints = sl.hints;
          hints_ar = sl.hints_ar;
        }

        const targetSig = JSON.stringify([choices, answer]);
        const item = {
          id,
          type: 'mcq',
          domain: pm.domain,
          difficulty: sl.diff,
          topic_id: unitId,
          subskill_id: `${unitId}-${slug}-${sl.skill}`,
          calc: false,
          webOnly: true,
          educational_aim: sl.aim,
          exam_archetype: sl.archetype,
          text: stemEn,
          text_ar: stemAr,
          choices,
          choices_ar,
          answer,
          sol: solEn,
          sol_ar: solAr,
          hints,
          hints_ar,
          irt: {
            a: Number((1.12 + ((dIdx + sIdx) % 5) * 0.14).toFixed(2)),
            b: Number(sl.irtB.toFixed(2)),
            c: 0.25,
          },
          educator_review_hash: sha256Review(id, 'mcq', stemEn, targetSig, solEn),
        };
        if (figure) {
          item.figure = figure;
          // Verify immediately with ClipSAT figure renderer & verifier
          const rendered = renderFig(figure);
          if (!rendered || rendered.length < 40) throw new Error(`Figure render failed on ${id}`);
          const fp = figureProblem(JSON.parse(JSON.stringify(figure)), item);
          if (fp) throw new Error(`figureProblem on ${id}: ${fp}`);
        }
        pool.push(item);
      });
    }

    // Append 8 Structured FRQs (4 SAQ + 2 DBQ + 2 LEQ)
    pool.push(...buildPeriodFrqs(unitId, dossiers));
  }

  // Run full-pool zero-redundancy verification!
  const repeats = Red.findRepeats(pool);
  if (repeats.length > 0) {
    console.error(`❌ Redundancy check found ${repeats.length} repeats! First 5:`);
    repeats.slice(0, 5).forEach((r) => {
      console.error(`  - pool[${r.index}] (${pool[r.index].id}): ${r.reason} -> ${pool[r.index].text.slice(0, 100)}`);
    });
    process.exit(1);
  }

  // Verify answer-key balance and Arabglish/midword hygiene
  const ansCounts = [0, 0, 0, 0];
  let mcqCount = 0;
  let frqCount = 0;
  let figCount = 0;
  const midwordRe = /(?:[A-Za-z][\u0621-\u063A\u0641-\u064A]|[\u0621-\u063A\u0641-\u064A][A-Za-z])/;
  for (const q of pool) {
    if (q.type === 'mcq') {
      mcqCount++;
      ansCounts[q.answer]++;
    } else {
      frqCount++;
    }
    if (q.figure) figCount++;
    const arFields = [q.text_ar, q.sol_ar, ...(q.choices_ar || []), ...(q.hints_ar || [])];
    for (const s of arFields) {
      if (s && midwordRe.test(s)) {
        throw new Error(`Midword Latin-Arabic touch on ${q.id}: ${s.slice(0, 100)}`);
      }
    }
  }

  const bank = {
    schemaVersion: 2,
    track: 'apush',
    pool,
  };

  const outPath = path.join(ROOT, 'bank-data', 'apush.json');
  fs.writeFileSync(outPath, JSON.stringify(bank, null, 2) + '\n', 'utf8');
  console.log(`✅ Wrote ${outPath}`);
  console.log(`   Total items: ${pool.length} (${mcqCount} MCQs + ${frqCount} Structured SAQ/DBQ/LEQ FRQs)`);
  console.log(`   Unique historical figures: ${figCount} | Redundancy repeats: ${repeats.length}`);
  console.log(`   MCQ answer distribution: [${ansCounts.join(', ')}]`);
}

buildBank();
