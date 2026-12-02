#!/usr/bin/env node
/**
 * scripts/test-adsense-and-oauth-compliance.js
 * Verifies Google OAuth production-verification readiness (minimal scopes, in-memory GIS tokens,
 * Limited Use & Workspace AI/ML non-training disclosures, disconnect/revoke controls) AND
 * Google AdSense technical/policy compliance (ads.txt, robots.txt, CSP, Consent Mode v2,
 * TFCD=1/NPA=1, page eligibility guardrails, EN+AR legal/trust pages, trademark disclaimers).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, '_site');

console.log('── Running Google AdSense & Google OAuth Production Compliance Tests ──');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function readSite(rel) {
  const full = path.join(SITE, rel);
  assert.ok(fs.existsSync(full), `Missing built file _site/${rel}`);
  return fs.readFileSync(full, 'utf8');
}

// 1. Minimal Google Forms OAuth Scopes & Zero Supabase Token Probe
const gIntSrc = read('public/js/google-integration.js');
const formsSrc = read('public/js/forms-api.js');
const quizUiSrc = read('public/js/quiz-capture-ui.js');
const mathImgSrc = read('public/js/math-image.js');

assert.ok(!gIntSrc.includes('forms.responses.readonly'), 'google-integration.js must not reference forms.responses.readonly');
assert.ok(!formsSrc.includes('forms.responses.readonly'), 'forms-api.js must not request forms.responses.readonly');
assert.ok(!quizUiSrc.includes('forms.responses.readonly'), 'quiz-capture-ui.js must not reference forms.responses.readonly');
assert.ok(!gIntSrc.includes('google-token'), 'google-integration.js must be purely client-side GIS without calling supabase google-token');
assert.ok(gIntSrc.includes('isConnected:') && gIntSrc.includes('isSignedIn:'), 'google-integration.js must expose both isSignedIn() and isConnected()');
assert.ok(gIntSrc.includes('clipsat:google-auth-changed'), 'google-integration.js must emit clipsat:google-auth-changed on auth state changes');
assert.ok(mathImgSrc.includes('window.ClipSATGoogleFormsConsent === true'), 'math-image.js must enforce explicit opt-in consent before makePublic');
assert.ok(quizUiSrc.includes('disconnectGoogle:'), 'quiz-capture-ui.js must provide disconnectGoogle() button handler');

// Run VM checks for ClipSATGoogle + ClipSATForms + Drive opt-out behavior
(async function testOAuthAndFormsRuntime() {
  const events = [];
  const sandbox = {
    window: null,
    document: {
      createElement: () => ({ style: { setProperty: () => {} } }),
      head: { appendChild: () => {} },
      body: { appendChild: () => {}, removeChild: () => {} },
      addEventListener: () => {}
    },
    CustomEvent: function (name, init) { return { type: name, detail: (init && init.detail) || {} }; },
    dispatchEvent: (ev) => { events.push(ev); },
    CLIPSAT_GOOGLE_CONFIG: { clientId: '671186559851-testclient.apps.googleusercontent.com' },
    sessionStorage: {
      _m: {},
      getItem(k) { return this._m[k] || null; },
      setItem(k, v) { this._m[k] = String(v); },
      removeItem(k) { delete this._m[k]; }
    },
    fetch: async (url, opts) => {
      if (url === 'https://forms.googleapis.com/v1/forms') {
        return { ok: true, status: 200, json: async () => ({ formId: 'form-optout-test' }) };
      }
      if (String(url).endsWith(':batchUpdate')) {
        return { ok: true, status: 200, json: async () => ({}) };
      }
      if (String(url).endsWith('/form-optout-test')) {
        return { ok: true, status: 200, json: async () => ({ formId: 'form-optout-test', responderUri: 'https://docs.google.com/forms/d/e/form-optout-test/viewform' }) };
      }
      throw new Error('Unexpected URL in VM test: ' + url);
    },
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(gIntSrc, sandbox);
  vm.runInContext(mathImgSrc, sandbox);
  vm.runInContext(formsSrc, sandbox);

  assert.strictEqual(sandbox.window.ClipSATGoogle.configured, true);
  assert.strictEqual(sandbox.window.ClipSATGoogle.isSignedIn(), false);
  assert.strictEqual(sandbox.window.ClipSATGoogle.isConnected(), false);
  assert.deepStrictEqual(
    Array.from(sandbox.window.ClipSATForms.FORM_ONLY_SCOPES),
    ['https://www.googleapis.com/auth/forms.body']
  );
  assert.deepStrictEqual(
    Array.from(sandbox.window.ClipSATForms.SCOPES),
    ['https://www.googleapis.com/auth/forms.body', 'https://www.googleapis.com/auth/drive.file']
  );

  // When user explicitly declines Drive images (ClipSATGoogleFormsConsent = false), 0 Drive uploads happen
  let renderedCalled = false;
  sandbox.window.ClipSATMathImage.renderQuestionImage = async () => {
    renderedCalled = true;
    return { sourceUri: 'https://lh3.googleusercontent.com/d/mock=s1200', width: 320 };
  };
  sandbox.window.ClipSATGoogle.getToken = () => 'mock-bearer-token';
  sandbox.window.ClipSATGoogleFormsConsent = false;
  const optOutRes = await sandbox.window.ClipSATForms.createFromQuiz({
    title: 'Plain Text Export Quiz',
    questions: [{
      text: 'Solve \\(\\frac{x+1}{x-1} = 2\\)',
      choices: ['2', '3', '4', '5'],
      correctIndex: 1,
      type: 'mcq'
    }]
  });
  assert.strictEqual(renderedCalled, false, 'Drive image rendering must be skipped when ClipSATGoogleFormsConsent === false');
  assert.strictEqual(optOutRes.totalImages, 0, 'totalImages must be 0 when user opted out of Drive images');
  console.log('  ✓ Incremental OAuth scopes & Drive opt-out runtime checks passed');

  // 2. Test Consent Mode v2 & AdSense Page Eligibility Guardrails in 12-legal-modal.js
  const legalJs = read('src/scripts/modules/12-legal-modal.js');
  let mainText = 'Substantive educational math lesson content covering derivatives, integrals, proofs, worked examples, and interactive practice problems. '.repeat(6);
  const appendedScripts = [];
  function createConsentSandbox(opts) {
    appendedScripts.length = 0;
    const store = opts.consent ? { clipsat_cookie_consent: opts.consent } : {};
    const sb = {
      window: null,
      setTimeout: () => 0,
      clearTimeout: () => {},
      location: { pathname: opts.pathname || '/calculus/' },
      CLIPSAT_TRACK: opts.trackId || 'calculus',
      _adSenseClientId: opts.clientId || 'ca-pub-1234567890123456',
      dataLayer: [],
      CustomEvent: function (n, i) { return { type: n, detail: (i && i.detail) || {} }; },
      dispatchEvent: () => {},
      localStorage: {
        getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
        setItem(k, v) { store[k] = String(v); }
      },
      document: {
        readyState: 'complete',
        documentElement: { lang: 'en' },
        body: { classList: { add: () => {}, remove: () => {} } },
        head: { appendChild: (s) => { appendedScripts.push(s); } },
        createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
        getElementById: (id) => {
          if (id === 'mock-exam-overlay') return { classList: { contains: () => Boolean(opts.mockActive) }, style: { display: '' } };
          if (id === 'google-adsense-script') return appendedScripts.find((s) => s.id === 'google-adsense-script') || null;
          return null;
        },
        querySelector: (sel) => (sel === 'main' ? { textContent: opts.mainText != null ? opts.mainText : mainText } : null),
        addEventListener: () => {}
      }
    };
    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(legalJs, sb);
    return sb;
  }

  // Default denied on boot without consent
  const sbNone = createConsentSandbox({ consent: null });
  const defaultCall = sbNone.dataLayer.find((args) => args[0] === 'consent' && args[1] === 'default');
  assert.ok(defaultCall, 'Consent Mode v2 default call must fire immediately');
  assert.strictEqual(defaultCall[2].ad_storage, 'denied');
  assert.strictEqual(defaultCall[2].ad_user_data, 'denied');
  assert.strictEqual(defaultCall[2].ad_personalization, 'denied');
  assert.strictEqual(defaultCall[2].analytics_storage, 'denied');
  assert.strictEqual(appendedScripts.length, 0, 'AdSense must not load before consent');

  // Accepted consent on eligible study page -> loads TFCD=1 & NPA=1 AdSense script + Consent Mode update
  const sbAccepted = createConsentSandbox({ consent: 'accepted', pathname: '/calculus/limits-and-continuity/', trackId: 'calculus' });
  const updateCall = sbAccepted.dataLayer.find((args) => args[0] === 'consent' && args[1] === 'update');
  assert.ok(updateCall, 'Consent Mode v2 update must fire on accepted consent');
  assert.strictEqual(updateCall[2].ad_storage, 'granted');
  assert.strictEqual(updateCall[2].ad_personalization, 'denied', 'K-12 protection must keep ad_personalization denied');
  assert.strictEqual(sbAccepted.adsbygoogle.requestNonPersonalizedAds, 1);
  assert.strictEqual(appendedScripts.length, 1, 'AdSense must load on eligible content page once accepted');

  // Non-eligible pages must block AdSense even after consent is accepted
  for (const blocked of [
    { trackId: 'privacy', pathname: '/privacy/' },
    { trackId: 'account', pathname: '/account/' },
    { trackId: 'pricing', pathname: '/pricing/' },
    { trackId: 'calculator', pathname: '/calculator/' },
    { trackId: 'calculus', pathname: '/calculus/', mockActive: true },
    { trackId: 'calculus', pathname: '/calculus/', mainText: 'Too short' }
  ]) {
    const sbBlocked = createConsentSandbox(Object.assign({ consent: 'accepted' }, blocked));
    assert.strictEqual(sbBlocked.window.isAdSenseEligiblePage(), false, `Must block AdSense on ${blocked.pathname} (mock=${Boolean(blocked.mockActive)})`);
    assert.strictEqual(appendedScripts.length, 0, `AdSense script must not inject on ${blocked.pathname}`);
  }
  console.log('  ✓ Google Consent Mode v2 & AdSense eligibility guardrails passed');
})().then(() => {
  // 3. Verify built _site/ files, legal routes, ads.txt, robots.txt, CSP, sitemap, and counts
  const adsTxt = readSite('ads.txt');
  assert.ok(!adsTxt.includes('pub-0000000000000000'), 'ads.txt must never contain a fake placeholder publisher ID');

  const robotsTxt = readSite('robots.txt');
  assert.ok(robotsTxt.includes('User-agent: Mediapartners-Google'), 'robots.txt must explicitly allow Mediapartners-Google');
  assert.ok(robotsTxt.includes('User-agent: Google-Display-Ads-Bot'), 'robots.txt must explicitly allow Google-Display-Ads-Bot');

  const headersTxt = read('_headers');
  assert.ok(!headersTxt.includes("'unsafe-eval'"), '_headers CSP must never allow unsafe-eval');
  assert.ok(headersTxt.includes('https://*.googlesyndication.com') && headersTxt.includes('https://fundingchoicesmessages.google.com'),
    '_headers CSP must permit Google AdSense & Consent domains');

  const headNjk = read('src/_includes/shell/head.njk');
  assert.ok(headNjk.includes('https://*.googlesyndication.com') && headNjk.includes('google-adsense-account'),
    'head.njk must support AdSense CSP & account meta tag');

  const requiredLegalPages = [
    'privacy/index.html', 'ar/privacy/index.html',
    'terms/index.html', 'ar/terms/index.html',
    'cookies/index.html', 'ar/cookies/index.html',
    'about/index.html', 'ar/about/index.html',
    'contact/index.html', 'ar/contact/index.html',
    'trust/index.html', 'ar/trust/index.html'
  ];
  for (const rel of requiredLegalPages) {
    const html = readSite(rel);
    assert.ok(html.length > 2500, `_site/${rel} must contain rich server-rendered content`);
    assert.ok(!html.includes('/js/forms-api.js'), `_site/${rel} info page should not unnecessarily load forms-api.js`);
  }

  for (const pRel of ['privacy/index.html', 'ar/privacy/index.html']) {
    const html = readSite(pRel);
    assert.ok(html.includes('developers.google.com/terms/api-services-user-data-policy'), `${pRel} must link Google API Services User Data Policy`);
    assert.ok(html.includes('policies.google.com/technologies/partner-sites'), `${pRel} must include Google partner-sites AdSense disclosure`);
    assert.ok(html.includes('aboutads.info/choices'), `${pRel} must include industry AdSense opt-out link`);
    assert.ok(html.includes('AI') || html.includes('الذكاء الاصطناعي'), `${pRel} must state Google Workspace non-AI/ML training commitment`);
    assert.ok(!html.includes('forms.responses.readonly'), `${pRel} must not claim forms.responses.readonly`);
  }

  const arAbout = readSite('ar/about/index.html');
  assert.ok(arAbout.includes('href="/ar/privacy/"') && arAbout.includes('href="/ar/terms/"') && arAbout.includes('href="/ar/cookies/"'),
    'Arabic pages must link to Arabic /ar/ legal footer routes');

  const sitemap = readSite('sitemap.xml');
  for (const slug of ['privacy', 'terms', 'cookies', 'about', 'contact', 'trust']) {
    assert.ok(sitemap.includes(`https://clipsat.org/ar/${slug}/`), `sitemap.xml must index https://clipsat.org/ar/${slug}/`);
  }

  for (const staleCheck of ['about/index.html', 'terms/index.html', 'rigor-standard.html', 'free-tier-promise.html']) {
    const txt = readSite(staleCheck);
    assert.ok(!/\b31 (?:curriculum )?(?:tracks|mathematics tracks)\b/i.test(txt), `_site/${staleCheck} must not have stale 31-track copy`);
  }

  const accountEn = readSite('account/index.html');
  const accountAr = readSite('ar/account/index.html');
  assert.ok(accountEn.includes('isSignedIn') && accountEn.includes('myaccount.google.com/permissions'),
    'account/index.html must check isSignedIn() and link Google Account Permissions');
  assert.ok(accountAr.includes('isSignedIn') && accountAr.includes('myaccount.google.com/permissions'),
    'ar/account/index.html must check isSignedIn() and link Google Account Permissions');

  const shellModals = read('public/js/shell-modals.js');
  assert.ok(shellModals.includes('/privacy/#google-api-disclosure'), '#google-auth-modal must link /privacy/#google-api-disclosure');

  console.log('✅ All Google AdSense & Google OAuth Production Compliance Tests Passed!');
}).catch((err) => {
  console.error('❌ AdSense / OAuth compliance test failed:', err);
  process.exit(1);
});
