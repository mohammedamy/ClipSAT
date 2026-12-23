const { renderChapterMath, clearRenderCache } = require("./scripts/katex-ssr.js");
const { stampSwVersion } = require("./scripts/stamp-sw-version.js");
const { WEB_ONLY_TRACKS, shouldIncludeTrackInCurrentBuild } = require("./src/_data/webOnlyTracks.js");
const UglifyJS = require("uglify-js");

module.exports = function (eleventyConfig) {
  const IS_STANDALONE_ANDROID = process.env.CLIPSAT_STANDALONE_ANDROID === "1";
  const ASSET_ROOT = IS_STANDALONE_ANDROID ? "_android_public" : "public";
  // Exclude internal developer preview page from production builds unless explicitly opted in
  if (process.env.CLIPSAT_INCLUDE_DEV_PREVIEW !== "1") {
    eleventyConfig.ignores.add("src/dev-content-preview/**");
  }
  if (IS_STANDALONE_ANDROID) {
    [
      "src/about/**",
      "src/account/**",
      "src/contact/**",
      "src/cookies/**",
      "src/pricing/**",
      "src/privacy/**",
      "src/terms/**",
      "src/trust/**",
      "src/ar/about/**",
      "src/ar/account/**",
      "src/ar/contact/**",
      "src/ar/cookies/**",
      "src/ar/pricing/**",
      "src/ar/privacy/**",
      "src/ar/terms/**",
      "src/ar/trust/**",
      "src/ads.txt.njk",
      "src/free-tier-promise.njk",
      "src/sitemap.xml.njk",
      "src/legacy-redirects.njk",
      "src/changelog.njk",
      ...Array.from(WEB_ONLY_TRACKS, (slug) => `src/${slug}/**`),
    ].forEach((pat) => eleventyConfig.ignores.add(pat));
  }

  // ── Static assets: copy public/css → _site/css, public/js → _site/js ──────
  eleventyConfig.addPassthroughCopy({ [`${ASSET_ROOT}/css`]: "css" });
  eleventyConfig.addPassthroughCopy({ [`${ASSET_ROOT}/js`]: "js" });
  eleventyConfig.addPassthroughCopy({ "public/images": "images" });
  eleventyConfig.addPassthroughCopy({ "public/audio": "audio" });
  if (IS_STANDALONE_ANDROID) {
    eleventyConfig.addPassthroughCopy({ [`${ASSET_ROOT}/vendor/katex`]: "vendor/katex" });
    eleventyConfig.addPassthroughCopy({ "public/vendor/dompurify": "vendor/dompurify" });
    eleventyConfig.addPassthroughCopy({ "public/vendor/fonts": "vendor/fonts" });
    eleventyConfig.addPassthroughCopy({ "public/vendor/three": "vendor/three" });
    eleventyConfig.addPassthroughCopy({ [`${ASSET_ROOT}/data`]: "data" });
  } else {
    eleventyConfig.addPassthroughCopy({ "public/vendor": "vendor" });
    eleventyConfig.addPassthroughCopy({ "public/data": "data" });
  }

  // ── Build-time KaTeX pre-rendering (all 31 tracks + 612 chapter pages) ────
  // Executed sequentially per HTML file in eleventy.after (before stampSwVersion)
  // rather than concurrently across 860+ Promise.all buffers in addTransform,
  // keeping peak V8 heap strictly under 512 MB.
  function compactHtmlSafely(html) {
    const ldJsonMin = html.replace(
      /(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
      (m, open, body, close) => {
        try { return open + JSON.stringify(JSON.parse(body)).replace(/"@type":"([^"]+)"/, '"@type": "$1"') + close; } catch (_e) { return m; }
      }
    );
    const preserved = [];
    const masked = ldJsonMin.replace(
      /<(script|style|pre|textarea|code)\b[^>]*>[\s\S]*?<\/\1>/gi,
      (m, tag) => {
        const idx = preserved.length;
        let out = m;
        if (String(tag).toLowerCase() === "style") {
          out = m.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/i, (_full, o, css, c) => {
            const minCss = css
              .replace(/\/\*[\s\S]*?\*\//g, "")
              .replace(/\s*\n\s*/g, "")
              .replace(/\s*([{}:;,])\s*/g, "$1")
              .replace(/;}/g, "}");
            return o + minCss + c;
          });
        } else if (String(tag).toLowerCase() === "script" && m.length > 4000 && !/\bsrc=/i.test(m.slice(0, 120)) && !/application\/ld\+json/i.test(m.slice(0, 120))) {
          out = m.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/i, (_full, o, body, c) => {
            try {
              const res = UglifyJS.minify(body, { compress: false, mangle: { reserved: ["mountInteractiveStudio"] } });
              if (!res.error && res.code && res.code.length < body.length) return o + res.code + c;
            } catch (_e) {}
            return _full;
          });
        }
        preserved.push(out);
        return `\u0000CSPRESERVE_${idx}\u0000`;
      }
    );
    const BLOCK_TAGS = "html|head|body|header|footer|nav|main|section|article|aside|div|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|td|th|form|fieldset|legend|select|option|optgroup|h[1-6]|p|blockquote|figure|figcaption|hr|details|summary|dialog|script|link|meta|style";
    const blockCloseRe = new RegExp(`(<\\/(?:${BLOCK_TAGS})>)\\s+(?=<)`, "gi");
    const blockOpenRe = new RegExp(`>\\s+(?=<(?:${BLOCK_TAGS})(?:\\s|>|\\/))`, "gi");
    const compacted = masked
      .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{2,}/g, "\n")
      .replace(blockCloseRe, "$1")
      .replace(blockOpenRe, ">");
    const dedupButtons = compacted.replace(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi, (fullBtn, attrs, inner) => {
      const hasAria = /\baria-label\s*=/.test(attrs) || /\baria-labelledby\s*=/.test(attrs);
      const textOnly = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, "").trim();
      let nextAttrs = attrs;
      if (hasAria || textOnly.length > 0) {
        nextAttrs = nextAttrs.replace(/\s+title="[^"]*"/g, "");
      }
      if (/Report Error|إبلاغ عن خطأ|Listen|استمع/.test(textOnly)) {
        nextAttrs = nextAttrs.replace(/\s+aria-label="(?:Report Error|إبلاغ عن خطأ|Listen to worked solution|الاستماع إلى الحل المشروح)"/g, "");
      }
      return `<button${nextAttrs}>${inner}</button>`;
    });
    return dedupButtons.replace(/\u0000CSPRESERVE_(\d+)\u0000/g, (_, i) => preserved[Number(i)]);
  }

  function renderSiteMathSequential(rootDir) {
    const fsMod = require("fs");
    const pathMod = require("path");
    const stack = [rootDir];
    while (stack.length) {
      const cur = stack.pop();
      if (!fsMod.existsSync(cur)) continue;
      for (const ent of fsMod.readdirSync(cur, { withFileTypes: true })) {
        const full = pathMod.join(cur, ent.name);
        if (ent.isDirectory()) {
          if (ent.name === "bank-shards" || ent.name === "worksheet-data" || ent.name === "vendor" || ent.name === "js" || ent.name === "css" || ent.name === "audio") continue;
          stack.push(full);
        } else if (ent.isFile() && ent.name.endsWith(".html")) {
          const rel = pathMod.relative(rootDir, full);
          const raw = fsMod.readFileSync(full, "utf8");
          const isDeepRoute = rel.split(pathMod.sep).length >= 3;
          let next = raw;
          if (next.indexOf("\\(") !== -1 || next.indexOf("\\[") !== -1) {
            next = renderChapterMath(next, rel, {
              maxExpressions: isDeepRoute ? 1 : 6,
              maxTexLength: 65,
              skipHiddenContainers: true,
            });
          }
          next = compactHtmlSafely(next);
          if (next !== raw) {
            fsMod.writeFileSync(full, next, "utf8");
          }
        }
      }
    }
    clearRenderCache();
  }

  // ── Root-level assets needed at the site root ─────────────────────────────
  // CNAME tells GitHub Pages the custom domain (clipsat.org). Setting the
  // domain via repo Settings alone isn't durable for an Actions-based Pages
  // deploy (this repo's build_type) — each deploy uploads a fresh artifact,
  // and without this file in it GitHub can silently drop the custom domain
  // back to null on a future deploy. Keeping it in the repo/build output is
  // the same belt-and-suspenders approach classic branch-based Pages deploys
  // get for free via their auto-managed CNAME file.
  if (!IS_STANDALONE_ANDROID) {
    eleventyConfig.addPassthroughCopy("CNAME");
    eleventyConfig.addPassthroughCopy("_headers");
    eleventyConfig.addPassthroughCopy("_redirects");
    eleventyConfig.addPassthroughCopy("sw.js");
    eleventyConfig.addPassthroughCopy("sh.js");
    eleventyConfig.addPassthroughCopy("manifest.json");
    eleventyConfig.addPassthroughCopy("teacher-avatar.jpg");
    eleventyConfig.addPassthroughCopy("teacher-avatar.webp");
    eleventyConfig.addPassthroughCopy("og-image.png");
    eleventyConfig.addPassthroughCopy("robots.txt");
  }
  eleventyConfig.addPassthroughCopy("clipsat-logo.jpg");
  eleventyConfig.addPassthroughCopy("clipsat-mark.png");
  eleventyConfig.addPassthroughCopy("clipsat-mark-header.png");
  eleventyConfig.addPassthroughCopy("favicon.png");
  eleventyConfig.addPassthroughCopy("icon-192.png");
  eleventyConfig.addPassthroughCopy("icon-512.png");
  // WP-23: Offload heavy static data directories (downloads, bank-shards, worksheet-data)
  // to Cloudflare R2 CDN (cdn.clipsat.org) when CLIPSAT_CDN_BASE is set.
  // When no external CDN is configured, bundle bank-shards + worksheet-data + downloads/*/manifest.json
  // directly into _site/ so same-origin fetches succeed on GitHub Pages & local builds.
  const includeLocalShards =
    process.env.CLIPSAT_INCLUDE_LOCAL_SHARDS === "1" ||
    (!process.env.CLIPSAT_CDN_BASE && process.env.CLIPSAT_SKIP_LOCAL_SHARDS !== "1");
  if (includeLocalShards) {
    eleventyConfig.addPassthroughCopy({ "public/bank-shards": "bank-shards" });
    eleventyConfig.addPassthroughCopy({ "public/worksheet-data": "worksheet-data" });
  }
  if (process.env.CLIPSAT_INCLUDE_LOCAL_DOWNLOADS === "1") {
    eleventyConfig.addPassthroughCopy({ "public/downloads": "downloads" });
  }

  // ── Question bank supplement files (may 404 gracefully if absent) ─────────
  // These are referenced by the engine but are optional supplements.
  // Eleventy won't error if the source doesn't exist in passthrough.

  // ── Stamp _site/sw.js's SW_VERSION with a hash of the files it caches ─────
  // Runs after every build, once passthrough copies are written, so a deploy that changes any
  // cached JS/CSS also changes sw.js and reaches returning visitors (Plan 5 Phase 5.017,
  // ADR 0046; scripts/stamp-sw-version.js).
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    renderSiteMathSequential(dir.output);
    const fsMod = require("fs");
    const pathMod = require("path");
    const dlSrc = pathMod.join(__dirname, "public", "downloads");
    if (process.env.CLIPSAT_INCLUDE_LOCAL_DOWNLOADS !== "1" && fsMod.existsSync(dlSrc)) {
      for (const ent of fsMod.readdirSync(dlSrc, { withFileTypes: true })) {
        if (!ent.isDirectory() || !shouldIncludeTrackInCurrentBuild(ent.name)) continue;
        const mf = pathMod.join(dlSrc, ent.name, "manifest.json");
        if (fsMod.existsSync(mf)) {
          const destDir = pathMod.join(dir.output, "downloads", ent.name);
          fsMod.mkdirSync(destDir, { recursive: true });
          try {
            const rawMf = JSON.parse(fsMod.readFileSync(mf, "utf8"));
            fsMod.writeFileSync(pathMod.join(destDir, "manifest.json"), JSON.stringify(rawMf), "utf8");
          } catch (_e) {
            fsMod.copyFileSync(mf, pathMod.join(destDir, "manifest.json"));
          }
        }
        if (!process.env.CLIPSAT_CDN_BASE && !IS_STANDALONE_ANDROID) {
          const legacyDir = pathMod.join(dlSrc, ent.name, "legacy");
          if (fsMod.existsSync(legacyDir) && fsMod.statSync(legacyDir).isDirectory()) {
            const destDir = pathMod.join(dir.output, "downloads", ent.name);
            fsMod.mkdirSync(destDir, { recursive: true });
            for (const lf of fsMod.readdirSync(legacyDir)) {
              if (lf.endsWith(".pdf")) {
                fsMod.copyFileSync(pathMod.join(legacyDir, lf), pathMod.join(destDir, lf));
              }
            }
          }
        }
      }
      if (!process.env.CLIPSAT_CDN_BASE && !IS_STANDALONE_ANDROID) {
        const apbcPdf = pathMod.join(dlSrc, "apbc", "2.01-euler-s-method-and-logistic-growth-answerkey.pdf");
        if (fsMod.existsSync(apbcPdf)) {
          const apbcDestDir = pathMod.join(dir.output, "downloads", "apbc");
          fsMod.mkdirSync(apbcDestDir, { recursive: true });
          fsMod.copyFileSync(apbcPdf, pathMod.join(apbcDestDir, "2.01-euler-s-method-and-logistic-growth-answerkey.pdf"));
        }
      }
      if (IS_STANDALONE_ANDROID) {
        const satrwLiteSrc = pathMod.join(dlSrc, "satrw", "bank-packs", "cbt-lite");
        if (fsMod.existsSync(satrwLiteSrc)) {
          const satrwDest = pathMod.join(dir.output, "downloads", "satrw", "bank-packs", "cbt");
          fsMod.mkdirSync(satrwDest, { recursive: true });
          for (const lf of fsMod.readdirSync(satrwLiteSrc)) {
            if (lf.endsWith(".json")) {
              fsMod.copyFileSync(pathMod.join(satrwLiteSrc, lf), pathMod.join(satrwDest, lf));
            }
          }
        }
      }
    }
    // Compact copied JSON under _site/data & unminified standalone scripts under _site/js/ (leaving public/ untouched)
    const walkCompact = (root, fn) => {
      if (!fsMod.existsSync(root)) return;
      for (const ent of fsMod.readdirSync(root, { withFileTypes: true })) {
        const fp = pathMod.join(root, ent.name);
        if (ent.isDirectory()) walkCompact(fp, fn);
        else if (ent.isFile()) fn(fp);
      }
    };
    walkCompact(pathMod.join(dir.output, "data"), (fp) => {
      if (!fp.endsWith(".json")) return;
      try {
        const s = fsMod.readFileSync(fp, "utf8");
        const m = JSON.stringify(JSON.parse(s));
        if (m.length < s.length) fsMod.writeFileSync(fp, m, "utf8");
      } catch (_e) {}
    });
    walkCompact(pathMod.join(dir.output, "js"), (fp) => {
      if (!fp.endsWith(".js") || fp.endsWith(".min.js")) return;
      try {
        const s = fsMod.readFileSync(fp, "utf8");
        if (s.split("\n").length < 5) return; // already single-line minified (engine, mock-exam, etc.)
        const res = UglifyJS.minify(s, { compress: false, mangle: false });
        if (!res.error && res.code && res.code.length < s.length) {
          fsMod.writeFileSync(fp, res.code, "utf8");
        }
      } catch (_e) {}
    });
    if (IS_STANDALONE_ANDROID) {
      for (const slug of WEB_ONLY_TRACKS) {
        for (const rel of [
          slug,
          pathMod.join("ar", slug),
          pathMod.join("bank-shards", slug),
          pathMod.join("worksheet-data", slug),
          pathMod.join("downloads", slug),
          pathMod.join("data", "flashcards", `${slug}.json`),
          pathMod.join("js", "ix", `${slug}.js`),
          pathMod.join("js", "ex", `${slug}.js`),
        ]) {
          fsMod.rmSync(pathMod.join(dir.output, rel), { recursive: true, force: true });
        }
      }
    }
    if (!IS_STANDALONE_ANDROID) {
      stampSwVersion(dir.output);
    }
  });

  // ── Watch for changes to JS/CSS in development ───────────────────────────
  eleventyConfig.addWatchTarget("public/");

  // Serve /downloads/* from public/downloads/* during `eleventy --serve` without bloating _site/
  eleventyConfig.setServerOptions({
    middleware: [
      function (req, res, next) {
        var reqUrl = (req.url || "").split("?")[0];
        if (!reqUrl.startsWith("/downloads/")) return next();
        var fsMod = require("fs");
        var pathMod = require("path");
        var dlRoot = pathMod.join(__dirname, "public", "downloads");
        var rel = decodeURIComponent(reqUrl.slice("/downloads/".length)).replace(/^\/+/, "");
        var target = pathMod.resolve(dlRoot, rel);
        if (!target.startsWith(dlRoot + pathMod.sep)) return next();
        if (!fsMod.existsSync(target) && rel.indexOf("/") !== -1) {
          var slashIdx = rel.indexOf("/");
          var legacyTarget = pathMod.resolve(dlRoot, rel.slice(0, slashIdx), "legacy", rel.slice(slashIdx + 1));
          if (legacyTarget.startsWith(dlRoot + pathMod.sep) && fsMod.existsSync(legacyTarget)) {
            target = legacyTarget;
          }
        }
        fsMod.readFile(target, function (err, buf) {
          if (err) return next();
          var ext = pathMod.extname(target).toLowerCase();
          var mime = ext === ".pdf" ? "application/pdf"
            : ext === ".json" ? "application/json; charset=utf-8"
            : ext === ".html" ? "text/html; charset=utf-8"
            : ext === ".png" ? "image/png"
            : ext === ".svg" ? "image/svg+xml"
            : ext === ".docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : "application/octet-stream";
          res.setHeader("Content-Type", mime);
          res.end(buf);
        });
      }
    ]
  });

  // ── Allow raw HTML in includes to render unescaped ────────────────────────
  eleventyConfig.addFilter("safe", (str) => str);
  function _getStrategyMeta(trackId, locale) {
    const ar = locale === "ar";
    const t = String(trackId || "").toLowerCase();
    if (t === "sat" || t === "satrw") {
      return {
        badge: ar ? "تكتيك Desmos والاختبار الرقمي" : "Desmos Graph / Regression Move",
        tip: ar ? "تحقق سريعًا بالرسم أو الانحدار على حاسبة Desmos أو بالتعويض المباشر قبل الجبر المطوّل." : "Verify via Desmos graph/regression or back-substitution before long symbolic algebra."
      };
    }
    if (t === "qudrat" || t === "pgat" || t === "gaten") {
      return {
        badge: ar ? "تكتيك قياس (٤٠ ثانية · أ/ب/ج/د)" : "40s Qiyas Shortcut · أ/ب/ج/د Elimination",
        tip: ar ? "جرّب التعويض بأرقام بسيطة (0، 1، -1، ½) أو استبعاد الخيارات المتطرفة لتحقيق سرعة ٤٠ ثانية/سؤال." : "Plug smart test values (0, 1, −1, ½) or eliminate extreme options to stay under 40s/Q."
      };
    }
    if (t === "tahsili" || t === "tahphys" || t === "tahchem" || t === "tahbio") {
      return {
        badge: ar ? "تكتيك القسم المغلق (٢٥ دقيقة · قياس)" : "25-Min Qiyas Section Recall",
        tip: ar ? "استرجع القانون المباشر واستبعد البدائل غير المتسقة مع الإشارة أو الوحدة خلال ٤٥ ثانية." : "Recall the direct rule and eliminate sign/unit-mismatched distractors within 45s."
      };
    }
    if (/^(igcse|edexcel|addmath|aslevel|a2level|ibsl|ibhl|igcsebio|asbio|a2bio|alevel-|ib-)/.test(t)) {
      return {
        badge: ar ? "توزيع درجات التصحيح [M1] [A1] [B1]" : "Markscheme Allocation [M1] [A1] [B1]",
        tip: ar ? "اكتب خطوة الطريقة [M1] بوضوح قبل التبسيط لضمان درجات الطريقة حتى مع خطأ حسابي." : "Write explicit method steps [M1] before simplifying to lock in method marks alongside final accuracy [A1]/[B1]."
      };
    }
    if (t === "apush") {
      return {
        badge: ar ? "مهارة التحليل التاريخي College Board CED · HIPP" : "APUSH CED Historical Thinking · HIPP Sourcing",
        tip: ar ? "اربط المصدر بسياقه التاريخي أو جمهوره أو غرضه أو وجهة نظره (HIPP)، وادعم حجتك بدليل تاريخي محدد خارج الوثائق." : "Anchor the stimulus in Historical Context, Intended Audience, Purpose, or Point of View (HIPP) and cite specific outside factual evidence."
      };
    }
    if (/^ap/.test(t)) {
      return {
        badge: ar ? "مهارة منهج College Board CED" : "AP College Board CED Skill",
        tip: ar ? "اذكر شروط المبرهنة والوحدات بوضوح، واحتفظ بالدقة الكاملة حتى التقريب النهائي إلى ٣ منازل عشرية." : "State theorem hypotheses & units explicitly; retain full calculator precision until rounding to 3 decimals."
      };
    }
    if (/^act/.test(t)) {
      return {
        badge: ar ? "إيقاع ACT المطوّر (٤ خيارات · ٥٠ د)" : "Enhanced ACT 4-Choice Pacing",
        tip: ar ? "ابدأ بالتقدير السريع أو تجربة الخيار الأوسط في الاختيار من ٤ بدائل للحفاظ على وتيرة ٦٧ ثانية/سؤال." : "Estimate or back-solve from a middle choice across the 4 options to hold 67s/Q pace."
      };
    }
    return {
      badge: ar ? "استراتيجية يوم الامتحان" : "Exam-Day Strategy",
      tip: ar ? "حدّد البنية الرياضية أولاً وتحقق من معقولية الناتج بالتعويض العكسي." : "Identify the core structure first, then verify your answer by quick substitution or dimensional check."
    };
  }

  function _decorateMarkschemeTags(html) {
    return html.replace(/\[((?:M|A|B|G|R|E|FT)\d+(?:\s*or\s*(?:M|A|B|G|R)\d+)?)\]/g, '<span class="cs-ms-tag">[$1]</span>');
  }

  function formatSolutionMarkdown(raw, trackId, locale) {
    if (raw == null) return "";
    let s = String(raw).trim();
    if (!s) return "";
    if (s.indexOf("cs-dual-sol") !== -1) return s;
    const saved = [];
    s = s.replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|<\/?[a-zA-Z][^>]*>/g, (tok) => {
      const i = saved.length;
      saved.push(tok);
      return `\uE010${i}\uE011`;
    });
    s = s.replace(/\r\n?/g, "\n");
    s = s.replace(/\s+-\s+(?=\*\*)/g, "\n- ");
    s = s.replace(/\*\*(?=\S)([^*\n]+?)\*\*/g, (full, inner) => (/\S$/.test(inner) ? `<strong>${inner}</strong>` : full));
    const lines = s.split("\n"), out = [], items = [];
    let inList = false;
    function flush() {
      if (!inList) return;
      out.push('<ul class="cs-sol-steps">' + items.map((it) => "<li>" + it + "</li>").join("") + "</ul>");
      items.length = 0;
      inList = false;
    }
    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li], bm = /^[ \t]*-\s+(.*)$/.exec(ln);
      if (bm) {
        inList = true;
        items.push(bm[1].trim());
      } else if (inList) {
        if (!ln.trim()) flush();
        else if (items.length) items[items.length - 1] += "<br>" + ln.trim();
      } else {
        out.push(ln);
      }
    }
    flush();
    let body = out.join("\n").replace(/\uE010(\d+)\uE011/g, (_, idx) => saved[Number(idx)] || "");
    body = _decorateMarkschemeTags(body);
    if (!trackId) return body;
    const safeTrack = String(trackId).replace(/[^a-zA-Z0-9_-]/g, "");
    return `<div class="cs-dual-sol" data-cs-dual="${safeTrack}">${body}</div>`;
  }
  eleventyConfig.addNunjucksFilter("solMd", formatSolutionMarkdown);
  const { getTrackWorksheets } = require("./src/_data/platformManifest.js");
  eleventyConfig.addNunjucksFilter("trackWorksheets", (slug) => getTrackWorksheets(slug));
  eleventyConfig.addNunjucksFilter("jsonAttr", function (spec) {
    if (!spec || typeof spec !== "object") return "";
    return JSON.stringify(spec)
      .replace(/&amp;/g, "&")
      .replace(/&/g, "&amp;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  });

  // ── Build-time Figure pre-rendering (Plan 10.3c) ───────────────────────────
  // Evaluates public/js/figures.js in a mock window environment and adds a
  // renderFig filter to render theme-aware SVG diagrams at build time.
  const fs = require("fs");
  const path = require("path");
  const figuresPrimary = path.join(__dirname, ASSET_ROOT, "js", "figures.js");
  const figuresPath = fs.existsSync(figuresPrimary)
    ? figuresPrimary
    : path.join(__dirname, "public", "js", "figures.js");
  let _renderFigFn = null;
  if (fs.existsSync(figuresPath)) {
    try {
      const vm = require("vm");
      const code = fs.readFileSync(figuresPath, "utf8");
      const figWindow = {};
      vm.runInNewContext(code, {
        window: figWindow,
        Math, Object, Array, Number, String, Boolean, RegExp, Date, JSON,
        parseFloat, parseInt, isNaN, isFinite, console
      });
      _renderFigFn = figWindow._renderFig || null;
    } catch (e) {
      console.warn("Could not load figures.js for SSR:", e.message);
    }
  }
  eleventyConfig.addNunjucksFilter("renderFig", function (spec, lang) {
    if (!spec || typeof spec !== "object") return "";
    if (_renderFigFn) {
      try {
        var figInput = lang === "ar" ? Object.assign({}, spec, { _lang: "ar" }) : spec;
        return _renderFigFn(figInput);
      } catch (err) {
        console.warn("renderFig error:", err.message);
      }
    }
    return "";
  });

  // ── Nunjucks: don't throw on undefined variables, don't escape HTML ───────
  eleventyConfig.setNunjucksEnvironmentOptions({
    throwOnUndefined: false,
    autoescape: false,
  });

  return {
    // Served at the custom domain root (clipsat.org) — no subpath prefix.
    // Was "/ClipSAT/" back when this was hosted at mohammedamy.github.io/ClipSAT/.
    pathPrefix: "/",
    dir: {
      input: "src",
      output: process.env.CLIPSAT_OUT_DIR || (IS_STANDALONE_ANDROID ? "_site_android" : "_site"),
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "html", "md"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
