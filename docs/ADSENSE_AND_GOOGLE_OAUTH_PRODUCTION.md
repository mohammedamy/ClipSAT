# Moving ClipSAT Out of Google OAuth "Testing" Status & Preparing for Google AdSense Approval

This guide summarizes the external console actions required in **Google Cloud Console** and **Google AdSense Console** to pair with the technical, policy, and security changes deployed in ClipSAT.

---

## 1. Google Cloud Console — Google OAuth Verification ("Testing" -> "In Production")

### Verified Architecture on ClipSAT
- **Client ID (`public/js/google-config.js`):** `671186559851-fj25ijo5lo3vcfdnvmkh7oa04lhkfboo.apps.googleusercontent.com`
- **Pure Client-Side GIS Flow (`public/js/google-integration.js`):** Short-lived (~1h) Bearer tokens live strictly in browser memory and are never written to `localStorage`, cookies, or ClipSAT servers.
- **No Unnecessary Sensitive Scopes (`public/js/forms-api.js`, `public/js/quiz-capture-ui.js`):**
  - `https://www.googleapis.com/auth/forms.responses.readonly` has been **removed** from ClipSAT. Teachers view/manage student responses directly in Google Forms (`https://docs.google.com/forms/d/<formId>/edit#responses`).
  - `https://www.googleapis.com/auth/forms.body` is always requested on-demand when clicking **Create Google Form**.
  - `https://www.googleapis.com/auth/drive.file` is requested **only** when the quiz contains geometric diagrams or complex LaTeX AND the teacher explicitly checks the optional diagram consent box (`#cs-gform-consent-check`). Unchecking it skips Google Drive completely and requests only `forms.body`.

### Google Auth Platform Checklist (Google Cloud Console)
1. **Branding:**
   - **App name:** `ClipSAT`
   - **User support email:** `support@clipsat.org`
   - **Application home page:** `https://clipsat.org`
   - **Application privacy policy link:** `https://clipsat.org/privacy/#google-api-disclosure`
   - **Application terms of service link:** `https://clipsat.org/terms/`
   - **Authorized domain:** `clipsat.org`
   - **Developer contact email:** `support@clipsat.org` (or `admin@clipsat.org`)
2. **Data Access (Scopes) — remove `forms.responses.readonly`!**
   Keep only:
   - `openid`, `email`, `profile` (for optional Google Sign-In via Supabase Auth)
   - `https://www.googleapis.com/auth/forms.body` (Sensitive — Google Forms Quiz Export)
   - `https://www.googleapis.com/auth/drive.file` (Sensitive — App-created PNG math diagram uploads only)
3. **Copy-Paste Scope Justifications for Verification Form:**
   - **`.../auth/forms.body`:**
     > ClipSAT is an educational mathematics platform. Educators generate math quizzes and worksheets on ClipSAT and optionally click "Create Google Form" to export those questions and grading keys into a new Google Form inside their own Google account. Requests run directly in the educator's browser via Google Identity Services; ClipSAT never accesses existing Forms or student responses.
   - **`.../auth/drive.file`:**
     > Google Forms does not natively support LaTeX mathematics or vector geometric diagrams. When exporting a quiz containing complex fractions, integrals, or SVG diagrams—and only when the educator opts in—ClipSAT rasterizes those specific items to PNG images, uploads them strictly via `drive.file` (touching zero pre-existing Drive files), and sets only those generated PNGs to link-viewable so Google Forms can render them inside the quiz. If the educator leaves the checkbox unchecked or exports text-only math, `drive.file` is not requested at all.
4. **4-Step Demo Video Script (Unlisted YouTube Link for Google Reviewers):**
   1. Open `https://clipsat.org/sat/` (or `https://clipsat.org/pgat/`), generate a practice quiz or worksheet.
   2. Click **Create Google Form** -> show the ClipSAT branded pre-consent modal (`#google-auth-modal`) with links to Privacy Policy & Terms, then click **Continue with Google** (show the Google OAuth consent screen displaying the Client ID URL parameter and minimal requested scopes).
   3. Show the Form being created and click **Edit in Google Forms** + **Copy shareable link** -> confirm rendered math/diagrams appear cleanly in the new Google Form.
   4. Click **Disconnect Google** in the modal (or open `https://clipsat.org/account/`) to show instant in-tab token revocation and the link to `https://myaccount.google.com/permissions`.
5. **Publishing Status:** Click **Audience -> Publish App** to move from **Testing** to **In Production**, then complete **Verification Center -> Prepare for verification**.

---

## 2. Google AdSense Site Review & Activation

### Ready-Out-of-the-Box Technical & Policy Safeguards
- **`/ads.txt` (`src/ads.txt.njk`):** Automatically serves `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` once your publisher ID is configured (and valid comments until then, with zero fake placeholder IDs).
- **`robots.txt`:** Explicitly allows `Mediapartners-Google`, `Google-Display-Ads-Bot`, `Googlebot`, and `*` (`Allow: /`).
- **CSP (`_headers` + `src/_includes/shell/head.njk`):** Permits Google AdSense (`*.googlesyndication.com`, `*.doubleclick.net`, `*.adtrafficquality.google`, `adservice.google.com`, `fundingchoicesmessages.google.com`) without relaxing `unsafe-eval`.
- **Google Consent Mode v2 + K-12 Student Protection (`src/scripts/modules/12-legal-modal.js`):**
  - Initializes all consent signals (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`) to `'denied'` on boot with `ads_data_redaction=true`.
  - Grants `ad_storage` & `analytics_storage` only after **Accept All** while keeping `ad_user_data='denied'` and `ad_personalization='denied'`.
  - Enforces `TFCD=1` (`data-tag-for-child-directed-treatment="1"`) and `NPA=1` (`requestNonPersonalizedAds = 1`, `data-npa="1"`).
  - Restricts script injection (`window.isAdSenseEligiblePage()`) to substantive content pages only — never on `/account/`, `/privacy/`, `/terms/`, `/cookies/`, `/contact/`, `/pricing/`, `/calculator/`, `/404.html`, or active CBT mock exams.
- **Disclosures & Multilingual Crawlable Trust Pages:**
  - Bilingual EN (`/about/`, `/trust/`, `/contact/`, `/privacy/`, `/terms/`, `/cookies/`) and AR (`/ar/about/`, `/ar/trust/`, `/ar/contact/`, `/ar/privacy/`, `/ar/terms/`, `/ar/cookies/`) static routes linked in `sitemap.xml` and footer.
  - Mandatory Google partner-site cookie disclosure (`policies.google.com/technologies/partner-sites`, `adssettings.google.com`, `aboutads.info/choices`) and global trademark non-affiliation notice.

### How to Activate Your Live AdSense Publisher ID
1. In Google AdSense, add `clipsat.org` under **Sites**.
2. Set `CLIPSAT_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX"` in your GitHub Actions repository variables (or update `adsenseClientId` directly in `src/_data/siteConfig.js`).
3. Rebuild & deploy (`npm run build`). `<meta name="google-adsense-account">`, `window._adSenseClientId`, and `/ads.txt` will activate site-wide automatically.
