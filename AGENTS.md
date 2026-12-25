# ClipSAT — Agent & Contributor Orientation

Read this first, every session. All curriculum counts and track tables below are generated from `content/*/_meta.json` via `npm run docs:sync` (`scripts/sync-docs.js`).

## What ClipSAT Is

ClipSAT (`https://clipsat.org`) is a free, bilingual (English LTR + Arabic RTL) mathematics platform maintained by Mr. Mohamed Abdallah.

<!-- @AUTOGEN:STATS_START -->
- **Curriculum Tracks:** **63** tracks (`content/{track}/_meta.json`)
- **Chapters & Locale-Split SSG Routes:** **571** chapters → **1,142** indexable EN (`/{track}/{chapter}/`) & AR (`/ar/{track}/{chapter}/`) pages
- **Verified Question Bank (Schema v2):** **95,935** items (**61,645** executable SymPy certificates + **34,290** SHA-256 educator review hashes; 100% 3PL IRT calibrated)
- **Interactive Learning & Exports:** **5,714** bilingual interactive activities, **3,150** chapter practice-set items, **899** topic worksheets, and **1798** printable PDFs
<!-- @AUTOGEN:STATS_END -->

<!-- @AUTOGEN:TRACKS_START -->
### Supported Curriculum Tracks (63 Tracks · 571 Chapters · 95,935 Bank Questions)

| Category | Tracks (Slug, Chapters, Verified Bank Items) |
| :--- | :--- |
| **US & Regional Standardized Testing** | Digital SAT Math (`sat`, 11 ch, 1,605 Qs) · Digital SAT Reading & Writing (`satrw`, 8 ch, 1,280 Qs) · ACT Math (`act`, 9 ch, 1,397 Qs) · ACT English & Reading (`acter`, 8 ch, 1,280 Qs) · ACT 2 Math Level 1 (`act2`, 9 ch, 1,572 Qs) · ACT 2 Math Level 2 (`act2l2`, 8 ch, 1,368 Qs) · ACT Subject Test — Physics (`act2phys`, 8 ch, 1,280 Qs) · ACT Subject Test — Chemistry (`act2chem`, 8 ch, 1,280 Qs) · ACT Subject Test — Biology (`act2bio`, 8 ch, 1,280 Qs) · EST Math (`est`, 9 ch, 1,398 Qs) · EST I Literacy (Reading & Writing) (`estlw`, 8 ch, 1,280 Qs) · EST 2 Math Level 1 (`est2`, 9 ch, 1,446 Qs) · EST 2 Math Level 2 (`est2l2`, 8 ch, 1,368 Qs) · EST II Subject Test — Physics (`est2phys`, 8 ch, 1,280 Qs) · EST II Subject Test — Chemistry (`est2chem`, 8 ch, 1,280 Qs) · EST II — Biology (`est2bio`, 8 ch, 1,280 Qs) · GMAT™ Focus — Quantitative Reasoning (`gmat`, 9 ch, 1,440 Qs) · GMAT™ Focus — Data Insights (`gmatdi`, 8 ch, 1,280 Qs) · GMAT™ Focus — Verbal Reasoning (`gmatvr`, 8 ch, 1,280 Qs) |
| **Saudi National Exams (ETEC / Qiyas)** | GAT Qudrat (`qudrat`, 9 ch, 2,040 Qs) · GAT Qudrat — Verbal (`qudratv`, 8 ch, 1,280 Qs) · SAAT Tahsili (`tahsili`, 10 ch, 2,087 Qs) · SAAT Tahsili — Physics (`tahphys`, 8 ch, 1,280 Qs) · SAAT Tahsili — Chemistry (`tahchem`, 8 ch, 1,280 Qs) · SAAT Tahsili — Biology (`tahbio`, 8 ch, 1,280 Qs) · Post-Graduate Qudrat (PGAT · Qiyas) (`pgat`, 8 ch, 1,280 Qs) · Post-Graduate Qudrat Verbal (`pgatv`, 8 ch, 1,280 Qs) · English GAT & SAAT (Qiyas) (`gaten`, 8 ch, 1,360 Qs) · STEP — English Proficiency (Qiyas) (`step`, 8 ch, 1,280 Qs) |
| **Advanced Placement (College Board AP)** | AP Calculus AB (`apab`, 11 ch, 1,693 Qs) · AP Calculus BC (`apbc`, 9 ch, 1,500 Qs) · AP Precalculus (`appc`, 8 ch, 1,391 Qs) · AP Statistics (`apstats`, 8 ch, 1,372 Qs) · AP Chemistry (`apchem`, 9 ch, 1,368 Qs) · AP Biology (`apbio`, 8 ch, 1,344 Qs) · AP Physics 1 (Algebra-Based) (`apphys1`, 8 ch, 1,344 Qs) · AP Physics 2 (Algebra-Based) (`apphys2`, 8 ch, 1,344 Qs) · AP Physics C: Mechanics (Calculus-Based) (`apphyscm`, 8 ch, 1,344 Qs) · AP Physics C: Electricity and Magnetism (Calculus-Based) (`apphyscem`, 8 ch, 1,344 Qs) · AP U.S. History (`apush`, 9 ch, 1,476 Qs) |
| **UK & International Boards — Cambridge, Edexcel & AQA (GCSE / IGCSE / A-Level)** | IGCSE 0580 (`igcse`, 10 ch, 1,511 Qs) · Cambridge IGCSE Biology (0610) (`igcsebio`, 8 ch, 1,280 Qs) · Pearson Edexcel IGCSE Math (4MA1 · 4XMA1 · 4MB1 · 4PM1) (`edexcel`, 10 ch, 1,535 Qs) · Additional Mathematics (0606 / 4PM1) (`addmath`, 8 ch, 1,210 Qs) · AS Level Mathematics (A.S. · P1, P2, M & S1) (`aslevel`, 21 ch, 3,205 Qs) · A2 Level Mathematics (AL2 · P3, M & S2) (`a2level`, 17 ch, 2,949 Qs) · Cambridge AS Level Biology (9700) (`asbio`, 8 ch, 1,280 Qs) · Cambridge A2 Level Biology (9700) (`a2bio`, 8 ch, 1,280 Qs) · GCE AQA O-Level / GCSE Math (8300 · 9260 · 9233) (`aqao`, 8 ch, 1,440 Qs) · GCE AQA AS-Level Math (7356 · 9660 · 9760) (`aqaas`, 8 ch, 1,440 Qs) · GCE AQA A2 / A-Level Math (7357 · 9660 · 9760) (`aqaa2`, 8 ch, 1,440 Qs) |
| **International Baccalaureate (IBO)** | IB Math SL (AA/AI) (`ibsl`, 9 ch, 1,536 Qs) · IB Math HL (AA/AI) (`ibhl`, 9 ch, 1,525 Qs) |
| **Mathematical Olympiad & Competitions** | Mathematical Olympiad · NSMO of KSA & KAUST (`olympiad`, 12 ch, 1,910 Qs) |
| **Secondary Mathematics Foundations** | Algebra (`algebra`, 11 ch, 1,686 Qs) · Algebra 2 (`alg2`, 11 ch, 1,732 Qs) · Geometry (`geo`, 11 ch, 1,831 Qs) · Pre-Calculus (`precalc`, 8 ch, 3,021 Qs) |
| **University & Applied STEM Mathematics** | Calculus (`calculus`, 16 ch, 3,294 Qs) · Multivariable Calculus (`mvc`, 8 ch, 1,310 Qs) · Linear Algebra (`linalg`, 8 ch, 1,276 Qs) · Differential Equations (`odes`, 9 ch, 1,403 Qs) · Math for AI & Data Science (`mathai`, 8 ch, 1,200 Qs) |
<!-- @AUTOGEN:TRACKS_END -->

## Current Architecture (ClipSAT 2.0)

All **59 curriculum tracks** are 100% unified on the canonical JSON + Per-Chapter Locale-Split SSG architecture (zero legacy inline track HTML):

1. **Curriculum Store (`content/{track}/`):**
   - `content/{track}/_meta.json` defines `chapterOrder`, bilingual titles/subtitles, `examBoard`, `officialLinks`, `scopeNotice`, and `testGenerator` settings.
   - `content/{track}/{chapter-slug}.json` stores structured `blocks[]` (`callout`, `workedExampleCard`, `practiceProblem`, `table`, `cards`, `text`, `figure`, `explorer`, `syllabusMap`, `seeAlso`) validated against `course_schema.json`.
   - `src/_data/chapterPages.js` + `src/chapter-pages.njk` generate **1,076 single-chapter routes** (`/{track}/{chapter}/` in English LTR and `/ar/{track}/{chapter}/` in Arabic RTL, each `< 95 KB` HTML and `< 3,500` DOM nodes), plus lightweight track syllabus hubs (`/{track}/` and `/ar/{track}/`).
2. **Question Banks & Topic Shards (`bank-data/{track}.json` → `public/bank-shards/{track}/`):**
   - Every bank uses **Canonical Schema v2** (`{ schemaVersion: 2, track, pool }`), validated by `scripts/validate-banks.js` and `scripts/quality_engine/verify_bank_sympy.py`.
   - Every item carries an executable SymPy proof certificate (`sympy_cert`) or signed SHA-256 `educator_review_hash`, calibrated 3PL IRT parameters (`irt: { a, b, c }`), and `calc: boolean`.
   - `build.js` emits per-topic shards into `public/bank-shards/{track}/{topic}.json` for lazy on-demand quiz loading (monolithic `bank-data/` is never copied into `_site/`).
3. **Frontend Shell & Lazy Feature Bundles:**
   - Real Nunjucks templates live in `src/_includes/base.njk`, `src/_includes/shell/*.html`, `src/index.njk`, and `src/404.njk`.
   - Core boot scripts concatenate into `public/js/engine.js` (`< 350 KB`), while heavy features load on demand (`mock-exam.js`, `diagnostic-test.js`, `assignment-view.js`, `teacher-view.js`, `shell-modals.js`, `explorers-bundle.js`). Private `.js.map` source maps and module line tables are emitted to `artifacts/sourcemaps/` (never shipped inside `_site/`).
4. **Supabase Backend & Edge Functions (`supabase/`):**
   - Schema & migrations: `supabase/schema.sql` and `supabase/migrations/*.sql`, tested by `supabase/tests/rls_security.test.sql` (pgTAP).
   - Edge Functions: `ai-proxy` (server-locked Socratic math prompt + `use_ai_quota`), `tts-proxy` (1-credit metered TTS), `google-token` (Vault `pgsodium` encrypted refresh tokens), and `billing-webhook` (Stripe + Moyasar SAR checkout & `public.ai_plans` entitlement provisioning).

## Essential Commands

```bash
npm run build        # Full validation + shard/bundle build + Eleventy SSG (_site/ < 70 MiB)
npm run test:unit    # All 28 unit, psychometric, security & Wave 0–4 verification suites
npm run test:e2e     # Playwright Desktop / Mobile / RTL + axe-core WCAG 2.2 AA suite
npm run docs:sync    # Sync @AUTOGEN stats & 59-track table in README/AGENTS/ARCHITECTURE
npm run studio       # Educator Studio CLI (stats | scaffold-item | validate-item | add-item | scaffold-chapter)
npm run item:add     # Shortcut for `node scripts/studio-cli.js add-item`
```

## Non-Negotiable Engineering Guardrails

- **Quarantined Content Edits:** Never mutate `content/` or `bank-data/` inside `npm run build`. Use `npm run item:add` (supports `--dry-run` and `--staging`) when adding or modifying items so Schema v2, strict KaTeX, AST Arabic parity, and SymPy verification run automatically.
- **Zero Dynamic Code Execution:** Never introduce `eval()` or `new Function()` anywhere in `src/` or `public/js/`. Use the recursive-descent math AST parser (`19a-ix-answer-check.js`) and `escHtml()` / `DOMPurify.sanitize()`.
- **Bilingual AST Parity:** Protect all `\(...\)`, `\[...\]`, and HTML tags as immutable `__MATH_k__` tokens when authoring or translating `.ar` strings (`scripts/quality_engine/ast_arabic_translator.py`). Keep Arabic prose outside KaTeX `\text{...}`.
- **Build & Performance Budgets:** `_site/ < 70 MiB`, individual HTML `< 95 KB` & `< 3,500` DOM nodes, `public/js/engine.js < 350,000` bytes, and `src/scripts/modules/02-core-app.js < 350` lines.
- **Documentation Sync:** After adding a track, chapter, or bank item, run `npm run docs:sync`; CI Gate 1 (`scripts/ci/validate-schema-v2.mjs`) fails closed if `README.md`, `AGENTS.md`, or `docs/ARCHITECTURE.md` drift from `content/*/_meta.json`.
- **Android Release Versioning (Google Play Console):** Every Android deploy / Play Console `.aab` build MUST increment `versionCode` by `+1` (never reuse an uploaded `versionCode`) and bump `versionName` in lockstep across `android/app/build.gradle.kts`, `src/scripts/standalone/device-ux.js`, and `PLAY_CONSOLE_PUBLISH_GUIDE.md` before running `bundleRelease` (current release is `versionCode = 39` / `4.7.18`, so the next Android release must be set to `versionCode = 40` / `4.7.19`).
- **English-Track Listening & Speaking Architecture:** For all current and future English-related tracks (`step`, etc.): (1) **Listening** items MUST use pre-generated, multi-speaker neural AI `.mp3` files under `public/audio/<track>/` (`scripts/generate_english_listening_audio.py`) rendered through `window.CSListeningAudio` (`02f-listening-audio.js`) with Android `LocalAssetWebViewClient.kt` `206 Partial Content` Range streaming and `noCompress` APK storage so playback works identically across Android TV (D-pad), Phone, Tablet, and Web (never rely on browser `speechSynthesis` as the primary audio source); (2) **Speaking** tasks (`kind: "speakingTask"`, `type: "speaking"`) MUST run **exclusively on the Website** (`!window.STANDALONE_ANDROID`) through `window.CSSpeakingTutor` (`03f-english-speaking-tutor.js`) -> `supabase/functions/ai-proxy` multimodal audio API, and MUST be 100% excluded from Android standalone builds (`EXCLUDED_STUDY_HUB_SOURCES`, `siteConfig.standaloneAndroid` Nunjucks gate, and `BANNED_APP_UI_RE`).

## Where to Look Next

- `docs/ARCHITECTURE.md` — Detailed data flow, SSG pagination, adaptive 3PL engines, and security boundaries.
- `docs/CONTENT_MODEL.md` — Chapter `blocks[]` JSON schema and partial rendering rules.
- `docs/RECIPES.md` — Step-by-step recipes for common curriculum and UI tasks.
- `SUPABASE_SETUP.md` — Cloud database, Vault secrets, Moyasar/Stripe webhooks, and RLS setup.
