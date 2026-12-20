# ClipSAT Cloud Sync — Setup

This is Roadmap Pillar 5's foundation piece: optional, free-tier-friendly
accounts that let a student's mistake log, flashcard schedule, XP/streak,
and exam date follow them across devices. It's built as a thin layer on
top of the localStorage system ClipSAT already has — nothing existing
changes or breaks if you never finish this setup.

**What's already done (code, in this repo):**
- [`supabase/schema.sql`](supabase/schema.sql) — the database schema + row-level-security policies
- [`public/js/cloud-sync.js`](public/js/cloud-sync.js) — the sync engine (mirrors localStorage ↔ Supabase)
- [`public/js/cloud-config.js`](public/js/cloud-config.js) — where your project's keys go
- A "☁️ Sign in" button + one-time-code modal, wired into every track page via `build.js`

**What only you can do** (account creation isn't something I can do on your
behalf): create the Supabase project itself and paste in its keys. That's
steps 1–4 below — about 10 minutes.

---

### 1. Create a Supabase account + project
1. Go to **[supabase.com](https://supabase.com)** → "Start your project" → sign up (GitHub login is fastest).
2. Click **New project**. Name it `clipsat` (or anything), pick a region close to your main audience (e.g. an EU/Middle East region given Qudrat/Tahsili's Gulf audience), set a database password (save it somewhere — you likely won't need it again since we only use the anon key), and create it. Takes ~2 minutes to provision.

### 2. Run the schema
1. In your new project, open **SQL Editor** (left sidebar) → **New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. You should see `Success. No rows returned.` — this created 4 tables (`profiles`, `mistakes`, `srs_state`, `chapter_visits`), turned on Row Level Security on all of them, and set up the trigger that auto-creates a profile row on signup.

### 3. Turn on email one-time-code sign-in
1. **Authentication → Providers** — Email should already be enabled by default. No password field is used; ClipSAT only ever calls `signInWithOtp` / `verifyOtp`, so students get a 6-digit code emailed to them, never a password to remember or for you to store.
2. **Authentication → Email Templates → Magic Link** — Supabase's default template only shows a clickable confirmation button, not the code itself. Edit the template body to include the code, e.g. add somewhere in it:
   ```
   Your ClipSAT sign-in code is: {{ .Token }}
   ```
   This is what makes the code actually show up in the email — ClipSAT's sign-in modal asks the student to type this in rather than click a link.
   *(Why a code instead of a link: magic links are single-use, and some email providers/corporate scanners silently "pre-visit" links to check them for safety, which consumes the one-time token before the student ever clicks it — that's the `otp_expired` error you may have hit testing this. A typed code can't be consumed that way.)*
3. **Authentication → URL Configuration** — add your live site URL (`https://mohammedamy.github.io/ClipSAT` and `https://mohammedamy.github.io/ClipSAT/*`) to the Redirect URLs allow-list, plus `http://localhost:8080/*` (or whatever port `npx @11ty/eleventy --serve` uses). Not required for the code flow itself, but harmless to leave set, and some Supabase projects require at least one entry here.

### 4. Copy your keys into the site
1. **Project Settings → API**. Copy the **Project URL** and the **`anon` `public`** key (⚠️ not the `service_role` key — that one is genuinely secret and this static site should never hold it).
2. Open [`public/js/cloud-config.js`](public/js/cloud-config.js) and replace the two placeholder values:
   ```js
   window.CLIPSAT_CLOUD_CONFIG = {
     url: 'https://xxxxxxxxxxxx.supabase.co',
     anonKey: 'eyJhbGciOi...'
   };
   ```
   This file is safe to commit — see the comment at the top of it for why the anon key isn't a secret here (Row Level Security in `schema.sql` is what actually protects the data).

### 5. Build and test locally
```bash
npm run build
npx @11ty/eleventy --serve
```
Open any track page, click **☁️ Sign in** in the header, enter your own email, click **Send code**, then type the 6-digit code from the email into the modal and click **Verify code** (the button should switch to showing your email once signed in). Answer a couple of practice questions wrong to populate the mistake log, then check **Table Editor → mistakes** in the Supabase dashboard a few seconds later — you should see rows appear (cloud-sync.js pushes ~4 seconds after a watched localStorage key changes).

### That's it
From here, nothing else in the codebase needs to change for basic sync to work — `cloud-sync.js` already listens for the same localStorage keys every existing ClipSAT feature (mistake log, flashcards, streaks, daily goal, exam countdown) already reads and writes.

### Already-set-up projects: switch to one-time-code sign-in
No schema change needed here — this is purely a sign-in flow update. If you
set up your project before this change, do the one-time dashboard edit in
step 3 above (**Authentication → Email Templates → Magic Link**, add
`{{ .Token }}` to the body) so the code actually shows up in the email —
otherwise students will only see the old clickable link, which is the exact
`otp_expired` failure this change fixes.

### Already-set-up projects: pick up the new `accuracy` table
If your Supabase project was created before this update, it doesn't have the
new `public.accuracy` table yet (Pillar 3 MVP: mastery-by-chapter heatmap +
accuracy trend, in the **📊 Progress** modal). Re-run `schema.sql` — every
statement in it is `create ... if not exists` / `create or replace`, so
running the whole file again is safe and only adds what's missing; it won't
touch or duplicate your existing `profiles`/`mistakes`/`srs_state`/
`chapter_visits` rows.

**Next roadmap steps once this is live** (see Pillar 3 in the roadmap):
- ~~A per-student mastery dashboard reading from these same tables~~ — done: the Progress modal now shows a 14-day accuracy trend and a per-track "weakest chapters" heatmap, both cloud-synced via the new `accuracy` table.
- ~~Teacher/parent view (a `role` column + a "linked students" table — not yet in `schema.sql`)~~ — done, but not with a `role` column: a simpler class-code model instead (`classes`/`class_members` in `schema.sql`, `public/js/teacher-view.js`, the "🏫 Class" nav button). A signed-in user creates a class to get a shareable code, or joins one with a code they were given — no separate teacher/student flag needed. Each roster row also shows a "Last active" signal (from `chapter_visits`) and an expandable "Weakest ▾" list of that student's lowest-accuracy track/domain buckets, not just one summed percentage. ~~Assigning a chapter/mock exam to the roster~~ — also done: `assignments`/`assignment_completions` in `schema.sql` let a teacher assign a track + free-text label to a class, and each student self-reports done/not-done (self-reported, not auto-detected from quiz activity — see the top of `teacher-view.js` for why).
- ~~Free-response auto-grading~~ — done for AI-generated questions (both the numeric and CAS-backed symbolic-equivalence graders: `window.aiqCheckFRQ`/`aiqCheckFRQSymbolic` + `window.ClipSATSymbolicCheck` in `src/scripts/engine.js`, already shipped in `b916a3f`). One real gap closed here: the shorter "genTest" AI path wired `numericAnswer`/`answerExpr` into this grading UI, but "genFullExam" (the full AI-generated exam paper) silently dropped both fields and rendered FRQs with no check UI at all — genFullExam now sets the same `data-numeric-answer`/`data-answer-expr` attributes and renders the same `.aiq-frq-check` markup, so both AI paths grade free-response the same way. Static (non-AI) bank-data quizzes still have no free-response auto-grading — they're MCQ-only; the bank has no free-response question type to grade.
- Predictive exam scores — still open.

### Already-set-up projects: pick up the new `assignments`/`assignment_completions` tables
If your Supabase project was created before this update, re-run `schema.sql` (safe to run again in full — every statement is `create ... if not exists` / `create or replace`) to add the new `public.assignments` and `public.assignment_completions` tables and their RLS policies. This is what backs the "🏫 Class" modal's new per-class "Assignments" section.

### Already-set-up projects: pick up the new `site_visits` table
The home page's "Growing every day" visitor counter used to be a third-party
`hits.sh` badge image; it's now a first-party count backed by this same
Supabase project (see `public/js/visit-counter.js`). If your project was
created before this update, re-run `schema.sql` (safe to run again in
full — see above) to add the new `public.site_visits` table and its
`increment_site_visits()` function. No account or sign-in is required for
this one: it's a single anonymous running total, readable by anyone and
only ever incremented through that function — never touched directly by
any client.

### Phase 3 Additions: Teacher Roster Analytics & Exports
- The Teacher View (`public/js/teacher-view.js`) now reads from `mistakes` and `chapter_visits` in addition to `accuracy`, utilizing the existing `"teacher reads roster mistakes"` and `"teacher reads roster chapter visits"` RLS policies.
- Teachers can inspect per-student details including recent question mistakes, completed topics, and weakest domains, and export complete rosters directly to CSV or Excel (`.xls`).
- Cookieless telemetry (`public/js/analytics.js`) enables zero-cookie, zero-PII interaction analytics in compliance with the Saudi Personal Data Protection Law (PDPL) and GDPR.

---

### 6. Deploying Edge Functions (`ai-proxy` & `google-token`)

ClipSAT provides two secure Supabase Edge Functions in `supabase/functions/`:
1. **`ai-proxy`**: Houses AI model keys server-side (Gemini/GROQ/OpenAI), enforces user session authentication, checks the 10 questions/day quota (with no other rate, weekly, monthly, or length limits), and filters prompt injection attacks.
2. **`google-token`**: Handles OAuth token exchange for Google Classroom and Google Forms exports.

#### Deployment Steps:
```bash
# 1. Install or update the Supabase CLI:
npm install -g supabase

# 2. Link your local repo to your remote project:
supabase link --project-ref <your-project-id>

# 3. Set the AI model secrets (server-side only, never committed to git):
supabase secrets set GEMINI_API_KEY="AIza..."
# Optional overrides (ai-proxy defaults to gemini-helium and thinking_level="low"):
supabase secrets set GEMINI_MODEL="gemini-helium"
supabase secrets set GEMINI_THINKING_LEVEL="low"   # minimal | low | medium | high | xhigh
# Optional fallback providers:
# supabase secrets set GROQ_API_KEY="gsk_..."
# supabase secrets set OPENAI_API_KEY="sk-..."

# 4. Deploy the edge functions:
supabase functions deploy ai-proxy
supabase functions deploy google-token
```

#### Environment Variables & Secrets Reference:

| Name | Type | Where It Goes | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Secret | Supabase Edge Function Secret | Primary AI provider key for "Ask Mr. Mohamed" (`gemini-helium`) |
| `GEMINI_MODEL` | Secret (Optional) | Supabase Edge Function Secret | Overrides default Gemini model (defaults to `gemini-helium`) |
| `GEMINI_THINKING_LEVEL` | Secret (Optional) | Supabase Edge Function Secret | Gemini Helium thinking depth: `minimal`, `low` (default), `medium`, `high`, or `xhigh` |
| `GROQ_API_KEY` | Secret (Optional) | Supabase Edge Function Secret | Fallback AI provider if `GEMINI_API_KEY` is unset |
| `OPENAI_API_KEY` | Secret (Optional) | Supabase Edge Function Secret | Secondary fallback AI provider |
| `SUPABASE_URL` | Public Config | `public/js/cloud-config.js` | Endpoint for browser client to query Postgres |
| `SUPABASE_ANON_KEY` | Public Config | `public/js/cloud-config.js` | Public API key (access controlled by RLS policies) |
| `ANTHROPIC_API_KEY` | Environment Secret | Python Flask server (`app.py`) | Only required if running the standalone Python proxy |

---

**Rollback:** if anything looks wrong, set `public/js/cloud-config.js` back to the placeholder `YOUR-PROJECT` URL — `cloud-sync.js` no-ops immediately and every existing localStorage-only feature keeps working exactly as it did before this change.
