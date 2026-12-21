#!/usr/bin/env node
'use strict';

/**
 * End-to-end verification suite for English-track Listening (pre-generated neural MP3
 * across Android TV / Phone / Tablet / Web) & Web-only AI Tutor Speaking pipeline.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const REQUIRE_ANDROID = process.argv.includes('--require-android');

function isValidMp3(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size < 3000) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(4);
  fs.readSync(fd, buf, 0, 4, 0);
  fs.closeSync(fd);
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true; // ID3
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true; // MPEG frame sync
  return false;
}

function isValidM4a(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size <= 512) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  return buf.slice(4, 8).toString('ascii') === 'ftyp';
}

function assertMp3Ref(audioRel, label) {
  assert(typeof audioRel === 'string' && audioRel.startsWith('/audio/step/') && audioRel.endsWith('.mp3'),
    `${label}: invalid audio path ${JSON.stringify(audioRel)}`);
  const fullPath = path.join(ROOT, 'public', audioRel.replace(/^\/+/, ''));
  assert(isValidMp3(fullPath), `${label}: missing or invalid MP3 file at ${fullPath}`);
}

console.log('── Verifying English-Track Listening Audio & Web-Only AI Tutor Speaking ──');

// 1. Bank listening audio coverage (all 320 items in bank-data/step.json)
const stepBank = JSON.parse(fs.readFileSync(path.join(ROOT, 'bank-data', 'step.json'), 'utf8'));
const bankListen = stepBank.pool.filter(
  (q) => q.topic_id === 'step-listening-dialog' || q.topic_id === 'step-listening-talks'
);
assert.strictEqual(bankListen.length, 320, `Expected 320 STEP listening bank items, got ${bankListen.length}`);
for (const q of bankListen) {
  assertMp3Ref(q.audio, `bank:${q.id}`);
}
console.log(`  ✓ All ${bankListen.length} STEP Listening bank items link to valid pre-generated MP3 files`);

// 2. Chapter blocks, practice set, IX drills, and CBT shards
let chapterAudioCount = 0;
let speakingTaskCount = 0;
for (const slug of ['step-listening-dialog', 'step-listening-talks', 'step-comp-analysis']) {
  const ch = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'step', `${slug}.json`), 'utf8'));
  const blocks = (ch.content && ch.content.blocks) || [];
  for (const bl of blocks) {
    if (bl.kind === 'speakingTask') speakingTaskCount++;
    if (slug.startsWith('step-listening') && (bl.kind === 'workedExampleCard' || bl.kind === 'practiceProblem')) {
      assertMp3Ref(bl.audio, `chapter:${slug}:${bl.kind}`);
      chapterAudioCount++;
    }
  }
}
assert(chapterAudioCount >= 18, `Expected >= 18 chapter listening audio blocks, got ${chapterAudioCount}`);
assert(speakingTaskCount >= 3, `Expected >= 3 Web-only speakingTask blocks, got ${speakingTaskCount}`);

const ps = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'step', '_practice-set.json'), 'utf8'));
const psListen = (ps.items || []).filter((it) => it.audio || /🎙️/.test((it.question && it.question.en) || ''));
assert(psListen.length >= 10, `Expected >= 10 practice-set listening items, got ${psListen.length}`);
for (const it of psListen) {
  assertMp3Ref(it.audio, `practice-set:#${it.number}`);
}

const ixWin = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'ix-data', 'step.js'), 'utf8'), { window: ixWin });
const ixD = {};
(ixWin.__ixData || []).forEach((fn) => fn(ixD));
let ixAudioCount = 0;
for (const chId of ['step-listening-dialog', 'step-listening-talks']) {
  for (const entry of ixD[chId] || []) {
    if (entry.t === 'qc') {
      assertMp3Ref(entry.audio, `ix:${chId}:${entry.ti}`);
      ixAudioCount++;
    }
  }
}
assert.strictEqual(ixAudioCount, 16, `Expected 16 listening IX drills with audio, got ${ixAudioCount}`);

const cbtDir = path.join(ROOT, 'public', 'downloads', 'step', 'bank-packs', 'cbt');
let cbtAudioCount = 0;
for (const fn of fs.readdirSync(cbtDir).filter((f) => f.endsWith('.json'))) {
  const shard = JSON.parse(fs.readFileSync(path.join(cbtDir, fn), 'utf8'));
  const vals = Array.isArray(shard.items) ? shard.items : Object.values(shard.items || {});
  const flatItems = vals.flatMap((v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? [v] : [])));
  for (const q of flatItems) {
    if (q && (String(q.domain || '').toLowerCase().includes('listening') || String(q.id || '').startsWith('step-listening'))) {
      assertMp3Ref(q.audio, `cbt:${fn}:${q.id}`);
      cbtAudioCount++;
    }
  }
}
assert(cbtAudioCount >= 160, `Expected >= 160 CBT pack listening items synced with audio, got ${cbtAudioCount}`);
console.log(`  ✓ Verified ${chapterAudioCount} chapter blocks, ${psListen.length} practice-set items, ${ixAudioCount} IX drills, and ${cbtAudioCount} CBT shard items`);

// 3. Runtime simulation of CSListeningAudio (no speechSynthesis needed!)
const playedUrls = [];
let speechCalled = false;
function FakeAudio() {
  this.src = '';
  this.paused = true;
  this.currentTime = 0;
  this.duration = 12;
  this.playbackRate = 1;
  this._listeners = {};
}
FakeAudio.prototype.addEventListener = function (ev, fn) { this._listeners[ev] = fn; };
FakeAudio.prototype.play = function () {
  this.paused = false;
  playedUrls.push(this.src);
  return Promise.resolve();
};
FakeAudio.prototype.pause = function () { this.paused = true; };

const listenSandbox = {
  window: {},
  document: { documentElement: { lang: 'en', dir: 'ltr' }, addEventListener() {} },
  Audio: FakeAudio,
  URL: { createObjectURL: () => 'blob:mock' },
  Blob: function () {},
  isFinite,
  parseFloat,
  Math,
  String,
  RegExp,
  Promise,
};
listenSandbox.window = listenSandbox;
listenSandbox.window.speechSynthesis = { speak() { speechCalled = true; }, cancel() {} };
vm.runInNewContext(
  fs.readFileSync(path.join(ROOT, 'src', 'scripts', 'modules', '02f-listening-audio.js'), 'utf8'),
  listenSandbox
);
const LA = listenSandbox.CSListeningAudio;
assert(LA && typeof LA.renderPlayer === 'function', 'CSListeningAudio must be exposed on window');
assert.strictEqual(LA.resolveUrl(bankListen[0]), `/audio/step/${bankListen[0].id}.mp3`, 'resolveUrl must return item MP3');
listenSandbox.STANDALONE_ANDROID = true;
assert.strictEqual(LA.resolveUrl(bankListen[0]), `/audio/step/${bankListen[0].id}.m4a`, 'resolveUrl must rewrite /audio/*.mp3 to .m4a under STANDALONE_ANDROID');
listenSandbox.STANDALONE_ANDROID = false;
const playerHtml = LA.renderPlayer(bankListen[0].audio, { qIdx: 0, lang: 'en' });
assert(playerHtml.includes('class="cs-listen-player') && playerHtml.includes('cs-listen-play') && playerHtml.includes('cs-listen-rw') && playerHtml.includes('cs-listen-rate'),
  'renderPlayer must emit Play, Rewind, and Speed buttons');
const wrappedStem = LA.formatStemWithTranscript(bankListen[0].text.replace(/\n/g, '<br>'), true, false);
assert(wrappedStem.includes('<details class="cs-listen-transcript">') && wrappedStem.includes('cs-listen-question'),
  'formatStemWithTranscript must collapse spoken script into details while keeping question visible');
LA.playUrl(bankListen[0].audio, null, null);
assert.strictEqual(playedUrls[0], `/audio/step/${bankListen[0].id}.mp3`, 'CSListeningAudio must play the pre-created MP3 file');
assert.strictEqual(speechCalled, false, 'CSListeningAudio must NOT invoke window.speechSynthesis for pre-created MP3 files');
console.log('  ✓ CSListeningAudio player, collapsible transcript, and direct MP3 playback verified (zero speechSynthesis dependency)');

// 4. Android native WebView Range/206 audio & Gradle noCompress checks
const webViewClientKt = fs.readFileSync(
  path.join(ROOT, 'android', 'app', 'src', 'main', 'java', 'org', 'clipsat', 'app', 'LocalAssetWebViewClient.kt'),
  'utf8'
);
assert(webViewClientKt.includes('"audio/mpeg"'), 'LocalAssetWebViewClient.kt must map .mp3 to audio/mpeg');
assert(webViewClientKt.includes('"audio/mp4"') && webViewClientKt.includes('.dropLast(4)}.m4a'),
  'LocalAssetWebViewClient.kt must map .m4a to audio/mp4 and support .mp3 -> .m4a fallback');
assert(webViewClientKt.includes('"Partial Content"') && webViewClientKt.includes('"Content-Range"') && webViewClientKt.includes('"Accept-Ranges"'),
  'LocalAssetWebViewClient.kt must implement HTTP 206 Partial Content byte-range serving');

const gradleKts = fs.readFileSync(path.join(ROOT, 'android', 'app', 'build.gradle.kts'), 'utf8');
assert(/noCompress\s*\+=\s*listOf\([^)]*"mp3"/.test(gradleKts), 'android/app/build.gradle.kts must include "mp3" in noCompress');

const headNjk = fs.readFileSync(path.join(ROOT, 'src', '_includes', 'shell', 'head.njk'), 'utf8');
assert(headNjk.includes("media-src 'self' blob: data: https://appassets.androidplatform.net;"),
  'head.njk standalone Android CSP must allow https://appassets.androidplatform.net in media-src');
console.log('  ✓ Android native WebView Range/206 serving, Gradle noCompress, and CSP media-src verified');

// 5. AI Proxy multimodal audio speaking support
const aiProxySrc = fs.readFileSync(path.join(ROOT, 'supabase', 'functions', 'ai-proxy', 'index.ts'), 'utf8');
assert(aiProxySrc.includes('ALLOWED_AUDIO_MIMES') && aiProxySrc.includes('att.type === "audio"') && aiProxySrc.includes('c.type === "audio"'),
  'supabase/functions/ai-proxy/index.ts must validate and forward multimodal audio attachments');
console.log('  ✓ supabase/functions/ai-proxy/index.ts multimodal audio speaking support verified');

// 6. Web build (_site/) check: BOTH Listening MP3 player AND Web-only Speaking Tutor present
const webDialogHtmlPath = path.join(ROOT, '_site', 'step', 'step-listening-dialog', 'index.html');
if (fs.existsSync(webDialogHtmlPath)) {
  const webHtml = fs.readFileSync(webDialogHtmlPath, 'utf8');
  assert(webHtml.includes('cs-listen-player') && webHtml.includes('/audio/step/step-listening-dialog-'),
    'Web _site STEP chapter must render pre-generated MP3 listening players');
  assert(webHtml.includes('cs-speaking-task') && webHtml.includes('CSSpeakingTutor'),
    'Web _site STEP chapter must render Web-only AI Tutor Speaking lab');
  const webExtras = fs.readFileSync(path.join(ROOT, '_site', 'js', 'study-hub-extras.js'), 'utf8');
  assert(webExtras.includes('CSListeningAudio'), 'Web study-hub-extras.js must include CSListeningAudio');
  assert(webExtras.includes('CSSpeakingTutor'), 'Web study-hub-extras.js must include CSSpeakingTutor');
  assert(isValidMp3(path.join(ROOT, '_site', 'audio', 'step', 'step-listening-dialog-001.mp3')),
    '_site/audio/step/step-listening-dialog-001.mp3 must be copied and valid');
  console.log('  ✓ Web build (_site/): Listening MP3 player + Web-only AI Tutor Speaking lab verified');
}

// 7. Standalone Android build (_site_android/ & assets/www/) check: Listening MP3 YES, Speaking ZERO
const androidDir = path.join(ROOT, '_site_android');
if (REQUIRE_ANDROID || fs.existsSync(androidDir)) {
  const andHtmlPath = path.join(androidDir, 'step', 'step-listening-dialog', 'index.html');
  assert(fs.existsSync(andHtmlPath), 'Missing _site_android/step/step-listening-dialog/index.html');
  const andHtml = fs.readFileSync(andHtmlPath, 'utf8');
  assert(andHtml.includes('cs-listen-player') && andHtml.includes('/audio/step/step-listening-dialog-'),
    'Android _site_android STEP chapter must render pre-generated MP3 listening players');
  assert(!andHtml.includes('cs-speaking-task') && !andHtml.includes('CSSpeakingTutor'),
    'Android _site_android STEP chapter must contain ZERO Speaking AI Tutor UI');
  const andExtras = fs.readFileSync(path.join(androidDir, 'js', 'study-hub-extras.js'), 'utf8');
  assert(andExtras.includes('CSListeningAudio'), 'Android study-hub-extras.js must include CSListeningAudio');
  assert(!andExtras.includes('CSSpeakingTutor'), 'Android study-hub-extras.js must exclude CSSpeakingTutor');
  assert(isValidMp3(path.join(androidDir, 'audio', 'step', 'step-listening-dialog-001.mp3')),
    '_site_android/audio/step/step-listening-dialog-001.mp3 must exist');
  const assetsAudioDir = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'www', 'audio', 'step');
  const assetsM4a = path.join(assetsAudioDir, 'step-listening-dialog-001.m4a');
  const assetsMp3 = path.join(assetsAudioDir, 'step-listening-dialog-001.mp3');
  if (fs.existsSync(assetsM4a)) {
    assert(isValidM4a(assetsM4a), 'android/app/src/main/assets/www/audio/step/step-listening-dialog-001.m4a must be valid M4A');
    const leftoverMp3 = fs.readdirSync(assetsAudioDir).filter((f) => f.toLowerCase().endsWith('.mp3'));
    assert.strictEqual(leftoverMp3.length, 0, `Expected 0 leftover .mp3 files in assets/www/audio/step when .m4a is built, found ${leftoverMp3.length}`);
    console.log('  ✓ Standalone Android build (_site_android + assets/www): App-only AAC .m4a audio verified (0 leftover MP3s), Speaking UI 100% absent');
  } else {
    assert(isValidMp3(assetsMp3), 'android/app/src/main/assets/www/audio/step/step-listening-dialog-001.mp3 must exist');
    console.log('  ✓ Standalone Android build (_site_android + assets/www): Offline MP3s present, Speaking UI 100% absent');
  }
}

console.log('✅ All English-track Listening Audio & Web-only AI Speaking Tutor assertions passed!');
