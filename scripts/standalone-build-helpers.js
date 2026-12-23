'use strict';

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const EXCLUDED_ENGINE_MODULES = new Set([
  '20b-teacher-mode-loader.js',
  '22c-assign-link.js',
]);

const EXCLUDED_DEFERRED_OUTPUTS = new Set([
  'teacher-mode.js',
  'ai-exam.js',
  'assignment-view.js',
  'docx-export.js',
  'whiteboard.js',
]);

const EXCLUDED_STUDY_HUB_SOURCES = new Set([
  '03d-voice-tutor.js',
  '03e-error-flag-manager.js',
  '03f-english-speaking-tutor.js',
]);

function shouldIncludeEngineModule(name) {
  return !EXCLUDED_ENGINE_MODULES.has(name);
}

function shouldIncludeDeferredOutput(output) {
  return !EXCLUDED_DEFERRED_OUTPUTS.has(output);
}

function filterDeferredSources(output, srcList) {
  if (output !== 'study-hub-extras.js') return srcList;
  return srcList.filter((name) => !EXCLUDED_STUDY_HUB_SOURCES.has(name));
}

function transformCssForAndroid(srcDir, cssOut) {
  const extraCssPath = path.join(srcDir, 'styles', 'standalone-devices.css');
  const extraCss = fs.existsSync(extraCssPath) ? fs.readFileSync(extraCssPath, 'utf8').trim() : '';
  const cleanedCss = cssOut
    .replace(/\.foot-paypal\b/g, '.foot-offline-link')
    .replace(/\.whats-new-btn\[href\*=["']?paypal["']?\]/gi, '.whats-new-btn[data-offline-support="1"]')
    .replace(/#teacherModeBtn\b/g, '#offlineTeacherStubBtn')
    .replace(/#cloudSignInBtn\b/g, '#offlineCloudStubBtn')
    .replace(/#cookieConsentBanner\b/g, '#offlineConsentStub');
  return extraCss ? `${cleanedCss}\n\n${extraCss}` : cleanedCss;
}

function sliceModule03(src) {
  const boilIdx = src.indexOf('var _AR_BOIL_RE');
  const postLocaleIdx = src.indexOf('\n  };\n', src.indexOf('window.CSItemLocale'));
  const pqStartIdx = src.indexOf('var _pqPromise');
  const cqStartIdx = src.indexOf('/* ─── Chapter Quiz ─── */');
  const attachStartIdx = src.indexOf('/* ── Multimodal Math Attachments');
  if (boilIdx < 0 || postLocaleIdx < 0 || pqStartIdx < 0 || cqStartIdx < 0 || attachStartIdx < 0) {
    throw new Error('Standalone slicer could not find expected markers in 03-ai-chat-and-practice-quiz.js');
  }
  const localeBlock = src.slice(boilIdx, postLocaleIdx + '\n  };'.length);
  const cqBlock = src.slice(pqStartIdx, attachStartIdx).trimEnd();
  return [
    '(function(){',
    "  if (typeof window !== 'undefined') window.__CS_ENGINE_V = '20261202a';",
    '  ' + localeBlock,
    cqBlock,
    '})();',
    '',
  ].join('\n');
}

function stripTeacherFromModule22(src) {
  let out = src.replace(
    /setTimeout\(function\(\)\{\s*_renderChapterTeacherMeta\(chId,\s*_currentView\);\s*\},\s*110\);/,
    '/* standalone */'
  );
  const startMarker = '/* ── F. Teacher chapter meta panel ── */';
  const endMarker = '/* ── G. Topic search ── */';
  const startIdx = out.indexOf(startMarker);
  const endIdx = out.indexOf(endMarker);
  if (startIdx >= 0 && endIdx > startIdx) {
    out = out.slice(0, startIdx) + '\n' + out.slice(endIdx);
  }
  return out;
}

function sanitizeI18nDictionary(src, isAr) {
  const blankPrefixes = [
    'cookie\\.banner\\.',
    'contact\\.',
    'privacy\\.',
    'terms\\.',
    'cookies\\.',
    'pricing\\.',
    'home\\.visitors\\.',
  ];
  const blankExact = [
    'foot\\.cookieSettings',
    'foot\\.contact',
    'foot\\.pricing',
    'foot\\.cookies',
    'foot\\.free-tier',
    'foot\\.report',
    'nav\\.teacher',
    'nav\\.teacherSection',
    'nav\\.classroomView',
    'nav\\.support',
    'nav\\.share-classroom',
    'nav\\.trust',
    'nav\\.whats-new',
    'nav\\.whats-new-label',
    'nav\\.signIn',
  ];
  let out = src;
  for (const prefix of blankPrefixes) {
    const re = new RegExp(`('${prefix}[^']*'|"${prefix}[^"]*")\\s*:\\s*'(?:\\\\.|[^'\\\\])*'`, 'g');
    out = out.replace(re, "$1:''");
    const reDq = new RegExp(`('${prefix}[^']*'|"${prefix}[^"]*")\\s*:\\s*"(?:\\\\.|[^"\\\\])*"`, 'g');
    out = out.replace(reDq, '$1:""');
  }
  for (const key of blankExact) {
    const re = new RegExp(`('${key}'|"${key}")\\s*:\\s*'(?:\\\\.|[^'\\\\])*'`, 'g');
    out = out.replace(re, "$1:''");
    const reDq = new RegExp(`('${key}'|"${key}")\\s*:\\s*"(?:\\\\.|[^"\\\\])*"`, 'g');
    out = out.replace(reDq, '$1:""');
  }

  // Strip WhatsApp tutoring anchor from home.about.credentials while keeping academic bio intact.
  out = out.replace(/\s*<a\s+href="https:\/\/wa\.me\/[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');
  out = out.replace(/('diagnostic\.whatsappCta'\s*:\s*)'(?:\\.|[^'\\])*'/g, "'diagnostic.planCta':''");

  const aboutLabel = isAr ? 'حول التطبيق والخصوصية' : 'About & Privacy';
  const calcLede = isAr
    ? 'آلة حاسبة علمية وبيانية مدمجة وحزمة التوزيعات الإحصائية تعمل بالكامل دون إنترنت.'
    : 'Built-in offline Graphing &amp; Scientific Calculator plus Statistical Distributions Suite.';
  out = out.replace(/('foot\.about'\s*:\s*)'(?:\\.|[^'\\])*'/g, `$1'${aboutLabel}'`);
  out = out.replace(/('foot\.privacy'\s*:\s*)'(?:\\.|[^'\\])*'/g, `$1'${aboutLabel}'`);
  out = out.replace(/('nav\.about'\s*:\s*)'(?:\\.|[^'\\])*'/g, `$1'${aboutLabel}'`);
  out = out.replace(/('calc\.page\.lede'\s*:\s*)'(?:\\.|[^'\\])*'/g, `$1'${calcLede}'`);

  return out;
}

function scrubPolicyLiterals(src) {
  return src
    .replace(/https?:\/\/raw\.githubusercontent\.com\/[^'"`\s)]+/gi, '/downloads/')
    .replace(/raw\.githubusercontent\.com/gi, 'offline.clipsat.local')
    .replace(/https?:\/\/(?:www\.)?desmos\.com\/[^'"`\s)]*/gi, '')
    .replace(/desmos\.com\/api/gi, 'offline-calc/api')
    .replace(/desmos\.com/gi, 'offline-calc.local')
    .replace(/https?:\/\/wa\.me\/[^'"`\s)]*/gi, '#offline')
    .replace(/https?:\/\/t\.me\/[^'"`\s)]*/gi, '#offline')
    .replace(/https?:\/\/(?:pagead2\.)?googlesyndication\.com[^'"`\s)]*/gi, '')
    .replace(/https?:\/\/(?:www\.)?paypal\.me\/[^'"`\s)]*/gi, '#offline')
    .replace(/https?:\/\/(?:www\.)?buymeacoffee\.com\/[^'"`\s)]*/gi, '#offline')
    .replace(/mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[^'"`\s)]*/gi, '#offline')
    .replace(/ClipSAT AI Tutor/g, 'ClipSAT Offline')
    .replace(/ClipSAT Plus/g, 'ClipSAT Offline')
    .replace(/AI Tutor/g, 'Study Guide')
    .replace(/Discuss Plan on WhatsApp[^'"`<\n]*/g, 'Save Study Plan')
    .replace(/Chat on WhatsApp[^'"`<\n]*/g, 'Offline Study Plan')
    .replace(/مراسلة عبر واتساب[^'"`<\n]*/g, 'خطة الدراسة')
    .replace(/\bopenChatWithImage\b/g, '__csNoopChatImg')
    .replace(/\bopenChatWith\b/g, '__csNoopChat')
    .replace(/\bisAdSenseEligiblePage\b/g, 'isOfflinePageEligible')
    .replace(/\b_ensureTeacherMode\b/g, '_ensureStandaloneGuide');
}

function transformModuleSource(name, src) {
  let out = src;
  if (name === '03-ai-chat-and-practice-quiz.js') {
    out = sliceModule03(out);
  } else if (name === '22-assignments-reports-search.js') {
    out = stripTeacherFromModule22(out);
  } else if (name === '20c-i18n.js') {
    out = sanitizeI18nDictionary(out, false);
  } else if (name === '20e-i18n-ar.js') {
    out = sanitizeI18nDictionary(out, true);
  } else if (name === '16-enhancement-features.js') {
    out = out
      .replace(
        /function _buildExplainStepBtn\(\)\{[\s\S]*?return b;\s*\}/,
        "function _buildExplainStepBtn(){ return document.createComment('offline'); }"
      )
      .replace(
        /var NOTE_KEY = 'clipsat_notes';[\s\S]*?function _injectNoteButtons\(\)\s*\{[\s\S]*?\n  \}/,
        'window.toggleNote = function () {};\n  window.saveNote = function () {};\n  function _injectNoteButtons() {}'
      )
      .replace(
        /\/\* ── 68: WORKED EXAMPLE "TRY A SIMILAR PROBLEM"[\s\S]*?(?=\/\* ── 69: WORKED EXAMPLE GRAPH)/,
        '/* similar-problem omitted on standalone Android */\n  '
      );
  } else if (name === '03b-practice-quiz.js') {
    out = out.replace(
      /window\.pqExplain\s*=\s*function\(\)\{[\s\S]*?\n  \};/,
      "window.pqExplain = function(){ var ov=document.getElementById('pq-overlay'); if(ov) ov.remove(); };"
    );
  } else if (name === '01-i18n-strings.js') {
    out = out
      .replace(/tmTeacherMode\s*:\s*'[^']*'/g, "tmGuideMode:'📐 Guide'")
      .replace(/tmQuizWordExport\s*:\s*'[^']*'/g, "tmQuizWordExport:'🖨 Print'")
      .replace(/tmChapterDocx\s*:\s*'[^']*'/g, "tmChapterDocx:'🖨 Print'")
      .replace(/tmAssignment\s*:\s*'[^']*'/g, "tmAssignment:''");
  } else if (name === '25-modal-accessibility.js') {
    out = out.replace(
      /'cookieConsentBanner'\s*,\s*'teacher-view-modal'\s*,\s*'google-auth-modal'\s*,\s*'gform-panel-modal'/,
      "'about-privacy-modal'"
    );
  } else if (name === '12-legal-modal.js') {
    out = out
      .replace(
        /var banner\s*=\s*document\.getElementById\('cookieConsentBanner'\);/g,
        'var banner = null;'
      )
      .replace(
        /var acceptBtn\s*=\s*document\.getElementById\('cookieAcceptAll'\);/g,
        'var acceptBtn = null;'
      )
      .replace(/id\s*=\s*'google-adsense-script'/g, "id='offline-disabled'");
  }
  return scrubPolicyLiterals(out);
}

function getStandaloneTailScripts(srcDir) {
  const files = ['device-ux.js', 'android-ai-share.js', 'tv-dpad-nav.js'];
  const chunks = files.map((fn) => fs.readFileSync(path.join(srcDir, 'scripts', 'standalone', fn), 'utf8'));
  chunks.push(
    '(function(){' +
    'window.__csNoopChat=function(){};' +
    'window.openCloudAuthModal=function(){};' +
    'window.closeCloudAuthModal=function(){};' +
    'window.openTeacherView=function(){};' +
    'window.closeTeacherView=function(){};' +
    'window.shareToClassroom=function(){};' +
    'window.openCookieConsent=function(){};' +
    'window.setCookieConsent=function(){};' +
    'window._ensureStandaloneGuide=function(){return Promise.resolve();};' +
    'window.openLegal=function(){if(window.openAboutPrivacyModal)window.openAboutPrivacyModal();};' +
    '})();'
  );
  return chunks.join('\n');
}

function getStandaloneExtrasTailScripts(srcDir) {
  const files = ['offline-worksheet-print.js', 'lesson-chunk-pager.js'];
  return files.map((fn) => fs.readFileSync(path.join(srcDir, 'scripts', 'standalone', fn), 'utf8')).join('\n');
}

function sanitizeShellModals({ modalsHtml, studyChromeHtml, navMoreHtml, overlaysHtml, mockExamHtml, chatPanelHtml }) {
  const removeIds = [
    '#cloud-auth-modal',
    '#teacher-view-modal',
    '#google-auth-modal',
    '#gform-panel-modal',
    '#cookieConsentBanner',
    '#legal-overlay',
    '#chatFab',
    '#chatPanel',
    '#teacherModeBtn',
    '#teacherViewBtn',
    '#shareClassroomBtn',
    '#nav-social',
    '#moreWhiteboardBtn',
    '#fc-backdrop',
    '#flashcards-sidebar',
  ];

  function cleanFrag(html, opts) {
    const $ = cheerio.load(html, null, false);
    removeIds.forEach((sel) => $(sel).remove());
    $('[data-i18n="nav.teacherSection"]').closest('.nav-more-section').remove();
    $('a.nav-more-item-support, a[href*="paypal"], a[href*="wa.me"], a[href*="t.me"], a[href^="mailto:"]').remove();
    if (opts && opts.isNavMore) {
      $('a[href="/about/"], a[href="/trust/"], a[href="/changelog.html"]').remove();
      $('.nav-more-section').each((_, el) => {
        if ($(el).children().length === 0) $(el).remove();
      });
      const aboutBtn =
        '<div class="nav-more-section">' +
        '<button type="button" class="nav-more-item" id="moreAboutPrivacyBtn" onclick="window.openAboutPrivacyModal&&window.openAboutPrivacyModal();window.closeNavMorePanel&&window.closeNavMorePanel()" title="About &amp; Privacy">' +
        '<span class="nav-more-item-icon" aria-hidden="true"><svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16"><use href="#i-lock"/></svg></span>' +
        '<span class="nav-more-item-text" data-i18n="foot.about">About &amp; Privacy</span>' +
        '</button>' +
        '<a class="nav-more-item" href="/rigor-standard.html" title="Rigor Standard">' +
        '<span class="nav-more-item-icon" aria-hidden="true"><svg class="cs-icon" viewBox="0 0 24 24" width="16" height="16"><use href="#i-shield"/></svg></span>' +
        '<span class="nav-more-item-text" data-i18n="foot.rigor">Rigor Standard</span>' +
        '</a>' +
        '</div>';
      $.root().append(aboutBtn);
    }
    if (opts && opts.injectAboutModal && $('#about-privacy-modal').length === 0) {
      const aboutModalHtml =
        '<div id="about-privacy-modal" role="dialog" aria-modal="true" aria-label="About ClipSAT &amp; Offline Privacy" inert onclick="if(event.target===this)window.closeAboutPrivacyModal&&window.closeAboutPrivacyModal()">' +
        '<div class="cs-ap-card">' +
        '<div class="cs-ap-badge">100% OFFLINE · ZERO DATA COLLECTION</div>' +
        '<h2>About ClipSAT &amp; Offline Privacy · حول التطبيق والخصوصية</h2>' +
        '<p>ClipSAT runs <strong>100% locally on your device</strong> in Airplane Mode across Android Phones, Tablets, and Google TV. All 60 curriculum tracks (547 chapters and 91,615 verified questions), interactive Canvas explorers, bilingual glossary terms, and CBT practice exams are bundled directly inside the app.</p>' +
        '<p><strong>Zero Personal Data Collected or Shared:</strong> ClipSAT requires zero Android permissions, has no user accounts, no cloud servers, no analytics trackers, no advertising SDKs, and transmits zero data off your device. Study progress, streaks, and mistakes are stored solely in your local on-device storage.</p>' +
        '<p dir="rtl" lang="ar">يعمل تطبيق ClipSAT بالكامل (100% محلياً) على جهازك دون الحاجة إلى اتصال بالإنترنت، ولا يطلب أي أذونات، ولا يجمع أو يرسل أو يشارك أي بيانات شخصية إطلاقاً.</p>' +
        '<div style="display:flex;justify-content:flex-end;margin-top:16px"><button type="button" class="btn" onclick="window.closeAboutPrivacyModal&&window.closeAboutPrivacyModal()">Close · إغلاق</button></div>' +
        '</div></div>';
      $.root().append(aboutModalHtml);
    }
    return $.html()
      .replace(/\n\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
  }

  return {
    modalsHtml: cleanFrag(modalsHtml),
    studyChromeHtml: cleanFrag(studyChromeHtml),
    navMoreHtml: cleanFrag(navMoreHtml, { isNavMore: true }),
    overlaysHtml: cleanFrag(overlaysHtml, { injectAboutModal: true }),
    mockExamHtml: mockExamHtml ? cleanFrag(mockExamHtml) : '',
    chatPanelHtml: '',
  };
}

module.exports = {
  shouldIncludeEngineModule,
  shouldIncludeDeferredOutput,
  filterDeferredSources,
  transformCssForAndroid,
  transformModuleSource,
  scrubPolicyLiterals,
  getStandaloneTailScripts,
  getStandaloneExtrasTailScripts,
  sanitizeShellModals,
};
