# Google Play Console Publishing Guide — ClipSAT (`org.clipsat.app`)

Complete step-by-step release checklist for publishing **ClipSAT** across **Android Phones**, **Tablets / Foldables**, and **Android TV / Google TV** from a single 100% offline, zero-permission Android App Bundle (`.aab`).

---

## 1. Verified Build Summary

| Property | Value |
| :--- | :--- |
| **Application ID** | `org.clipsat.app` |
| **Version Name / Code** | `4.5.0` / `1` |
| **Min / Compile / Target SDK** | `24` / `36` / `36` (Android 16) |
| **Release Bundle (`.aab`) Size** | `31 MB` (`android/app/build/outputs/bundle/release/app-release.aab`, well below Play's 200 MB base-module limit) |
| **16 KB Page Alignment** | Verified via `zipalign -c -v -P 16 4` + `jniLibs.useLegacyPackaging = false` |
| **Bundled Web Assets** | `2,204` files (`167.07 MiB` uncompressed), `engine.js = 322,234 B`, `0` policy violations |
| **Declared Android Permissions** | **Zero** runtime or network permissions (`INTERNET` & `ACCESS_NETWORK_STATE` removed via `tools:node="remove"`) |

---

## 2. Create Your Upload Keystore & Sign Release `.aab`

Never upload a debug-signed `.aab` to Google Play. Create a private upload keystore outside version control and store its password safely:

```bash
keytool -genkeypair -v \
  -keystore ~/clipsat-upload-key.jks \
  -alias clipsat-upload \
  -keyalg RSA -keysize 4096 -validity 10000
```

Rebuild and sign using `apksigner` / `jarsigner` (or configure `signingConfigs` via environment variables / `keystore.properties` excluded from Git), then enable **Play App Signing** when creating the app in Play Console:

```bash
npm run build:android-web
export JAVA_HOME="/Users/mohammedamy/Library/Java/JavaVirtualMachines/jbr-21.0.11/Contents/Home"
export ANDROID_HOME="/Users/mohammedamy/Library/Android/sdk"
./android/gradlew -p android clean bundleRelease lintRelease

jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore ~/clipsat-upload-key.jks \
  android/app/build/outputs/bundle/release/app-release.aab \
  clipsat-upload
```

*(Recommended: verify locally before uploading using `bundletool build-apks --bundle=... --output=out.apks` on a physical phone, tablet, or Android TV emulator.)*

---

## 3. Store Listing Assets Mapping (`store-assets/`)

All assets below were generated and validated as exact Play Console PNG specifications (`24-bit RGB` with zero alpha channel where required; `32-bit RGBA` for the 512 px app icon):

| Play Console Slot | File Path | Verified Dimensions & Format |
| :--- | :--- | :--- |
| **App Icon** | `store-assets/icon-512x512.png` | `512 × 512 px` (32-bit RGBA) |
| **Feature Graphic** | `store-assets/feature-graphic-1024x500.png` | `1024 × 500 px` (24-bit RGB) |
| **Android TV Banner (Store)** | `store-assets/tv-banner-1280x720.png` | `1280 × 720 px` (24-bit RGB) |
| **Android TV Banner (In-APK)** | `android/app/src/main/res/drawable-xhdpi/tv_banner.png` | `320 × 180 px` (24-bit RGB) |
| **Phone Screenshots (`en-US`, `ar`)** | `store-assets/screenshots/<locale>/phone/01..06-*.png` | `1080 × 1920 px` (9:16, 24-bit RGB) |
| **7-inch Tablet Screenshots (`en-US`, `ar`)** | `store-assets/screenshots/<locale>/tablet-7in/01..06-*.png` | `1920 × 1080 px` (16:9, 24-bit RGB) |
| **10-inch Tablet Screenshots (`en-US`, `ar`)** | `store-assets/screenshots/<locale>/tablet-10in/01..06-*.png` | `2560 × 1440 px` (16:9, 24-bit RGB) |
| **Android TV Screenshots (`en-US`, `ar`)** | `store-assets/screenshots/<locale>/android-tv/01..06-*.png` | `1920 × 1080 px` (16:9, 24-bit RGB) |
| **Accessibility Alt Texts (`<= 140` chars)** | `store-assets/SCREENSHOT_ALT_TEXT.md` | All 48 screenshot alt-text captions |

---

## 4. App Content & Policy Declarations (Play Console)

| Play Console Questionnaire | Required Selection |
| :--- | :--- |
| **Data Safety** | **No** data collected and **No** data shared with third parties. App runs 100% offline with zero network permissions; progress is stored strictly on-device (`localStorage` + `PrintManager` user-triggered print only). |
| **Privacy Policy** | In-app self-contained **About & Privacy** dialog is accessible from Navigation Drawer / Rail / Tools Sheet (`window.openAboutPrivacyModal()`), and explicitly states zero collection, transmission, or sharing of user data. |
| **Ads Declaration** | **No, my app does not contain ads.** (Google AdSense is stripped from standalone builds.) |
| **App Access** | **All functionality is available without special access** (zero accounts, login walls, paywalls, or tokens). |
| **In-App Purchases / Subscriptions** | Free app with **zero** billing, donations, PayPal, or external payment links. |
| **Target Audience & Content** | Education category · Suitable for **All Ages** (or 13+ depending on your chosen Play store preference; zero UGC, zero social chat, zero external links, zero camera/mic permissions). Set **Teacher Approved** eligibility review if targeting younger K–12 students. |
| **Government Apps** | **No** (independent educational platform). |
| **Financial Features / News / COVID** | **None**. |

---

## 5. Multi-Device Distribution (Phones, Large Screens & Google TV)

1. Under **Setup -> Advanced Settings -> Form Factors** in Play Console:
   - Enable **Android TV / Google TV** alongside **Phone & Tablet**.
   - Upload `store-assets/tv-banner-1280x720.png` and `store-assets/screenshots/<locale>/android-tv/01..06-*.png` inside the **Android TV** storefront tab.
   - Upload `store-assets/screenshots/<locale>/tablet-7in/*` and `tablet-10in/*` inside the **Tablet** slots.
2. Add Store Listing localizations for **English (`en-US`)** and **Arabic (`ar`)** using matching screenshots and concise accessibility descriptions from `store-assets/SCREENSHOT_ALT_TEXT.md`.
3. Roll out first to **Internal Testing**, test in **Airplane Mode** across a phone, foldable/tablet, and Google TV / Emulator, then promote the same `.aab` to **Production**.
