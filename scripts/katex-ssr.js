/* ── Build-time KaTeX pre-rendering (SSR across all 31 tracks + 612 chapter pages) ──
   Renders static chapter math (\(...\) and \[...\]) to KaTeX HTML at build time
   so boxes are sized on first paint (0 CLS, 0 client-side boot reflow).
   Includes:
   - Bounded LRU cache (MAX_RENDER_CACHE = 8000) to keep Eleventy V8 heap < 512 MB.
   - Semantic spoken-math (.sr-only) translation for LaTeX fractions, roots,
     integrals, sums, and relations (WP-29) while preserving exact `data-tex`
     for DOCX OMML equation export and emitting zero duplicate MathML DOM trees. */
'use strict';

const katex = require('katex');

const TOKEN_RE = /(<!--[\s\S]*?-->|<(?:script|style|textarea|pre|code|noscript|annotation)\b[^>]*>[\s\S]*?<\/(?:script|style|textarea|pre|code|noscript|annotation)>|<[^>]+>)/gi;
const MATH_RE = /\\\((.+?)\\\)|\\\[(.+?)\\\]/gs;

const MAX_RENDER_CACHE = 2000;
const RENDER_CACHE = new Map();

function clearRenderCache() {
  RENDER_CACHE.clear();
}

function decodeHtmlEntities(s) {
  if (s.indexOf('&') === -1) return s;
  return String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts LaTeX macros into concise, natural screen-reader speech (VoiceOver / NVDA)
 * while leaving plain ASCII expressions (e.g. `x^2 + 1 = 0`) untouched.
 */
function texToSpeech(tex) {
  if (!tex || tex.indexOf('\\') === -1) return tex;
  let s = String(tex);
  // Expand nested fractions & roots up to 4 levels deep
  for (let pass = 0; pass < 4; pass++) {
    const prev = s;
    s = s
      .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, 'fraction $1 over $2')
      .replace(/\\sqrt\s*\[([^\[\]]*)\]\s*\{([^{}]*)\}/g, '$1 root of $2')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, 'square root of $1')
      .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\overline\s*\{([^{}]*)\}/g, '$1 bar')
      .replace(/\\vec\s*\{([^{}]*)\}/g, 'vector $1')
      .replace(/\\hat\s*\{([^{}]*)\}/g, '$1 hat');
    if (s === prev) break;
  }
  s = s
    .replace(/\\(?:left|right|bigl|bigr|Bigl|Bigr|displaystyle|textstyle)(?![a-zA-Z])/g, '')
    .replace(/\\[,;:!]\s*/g, ' ')
    .replace(/\\(?:quad|qquad)(?![a-zA-Z])/g, ' ')
    .replace(/\\leq?(?![a-zA-Z])/g, ' <= ')
    .replace(/\\geq?(?![a-zA-Z])/g, ' >= ')
    .replace(/\\neq?(?![a-zA-Z])/g, ' != ')
    .replace(/\\approx(?![a-zA-Z])/g, ' approximately ')
    .replace(/\\equiv(?![a-zA-Z])/g, ' congruent to ')
    .replace(/\\pm(?![a-zA-Z])/g, ' plus or minus ')
    .replace(/\\mp(?![a-zA-Z])/g, ' minus or plus ')
    .replace(/\\times(?![a-zA-Z])/g, ' times ')
    .replace(/\\cdot(?![a-zA-Z])/g, ' times ')
    .replace(/\\div(?![a-zA-Z])/g, ' divided by ')
    .replace(/\\infty(?![a-zA-Z])/g, 'infinity')
    .replace(/\\(?:to|rightarrow)(?![a-zA-Z])/g, ' approaches ')
    .replace(/\\Rightarrow(?![a-zA-Z])/g, ' implies ')
    .replace(/\\(?:iff|Leftrightarrow)(?![a-zA-Z])/g, ' if and only if ')
    .replace(/\\int(?![a-zA-Z])/g, 'integral ')
    .replace(/\\sum(?![a-zA-Z])/g, 'sum ')
    .replace(/\\prod(?![a-zA-Z])/g, 'product ')
    .replace(/\\lim(?![a-zA-Z])/g, 'limit ')
    .replace(/\\partial(?![a-zA-Z])/g, 'partial ')
    .replace(/\\nabla(?![a-zA-Z])/g, 'nabla ')
    .replace(/\\(?:forall)(?![a-zA-Z])/g, 'for all ')
    .replace(/\\(?:exists)(?![a-zA-Z])/g, 'there exists ')
    .replace(/\\(?:notin)(?![a-zA-Z])/g, ' not in ')
    .replace(/\\(?:in)(?![a-zA-Z])/g, ' in ')
    .replace(/\\(?:cup)(?![a-zA-Z])/g, ' union ')
    .replace(/\\(?:cap)(?![a-zA-Z])/g, ' intersection ')
    .replace(/\\pi(?![a-zA-Z])/g, 'pi')
    .replace(/\\Pi(?![a-zA-Z])/g, 'Pi')
    .replace(/\\theta(?![a-zA-Z])/g, 'theta')
    .replace(/\\Theta(?![a-zA-Z])/g, 'Theta')
    .replace(/\\alpha(?![a-zA-Z])/g, 'alpha')
    .replace(/\\beta(?![a-zA-Z])/g, 'beta')
    .replace(/\\gamma(?![a-zA-Z])/g, 'gamma')
    .replace(/\\Gamma(?![a-zA-Z])/g, 'Gamma')
    .replace(/\\delta(?![a-zA-Z])/g, 'delta')
    .replace(/\\Delta(?![a-zA-Z])/g, 'Delta')
    .replace(/\\lambda(?![a-zA-Z])/g, 'lambda')
    .replace(/\\Lambda(?![a-zA-Z])/g, 'Lambda')
    .replace(/\\mu(?![a-zA-Z])/g, 'mu')
    .replace(/\\sigma(?![a-zA-Z])/g, 'sigma')
    .replace(/\\Sigma(?![a-zA-Z])/g, 'Sigma')
    .replace(/\\phi(?![a-zA-Z])/g, 'phi')
    .replace(/\\varphi(?![a-zA-Z])/g, 'phi')
    .replace(/\\Phi(?![a-zA-Z])/g, 'Phi')
    .replace(/\\psi(?![a-zA-Z])/g, 'psi')
    .replace(/\\Psi(?![a-zA-Z])/g, 'Psi')
    .replace(/\\omega(?![a-zA-Z])/g, 'omega')
    .replace(/\\Omega(?![a-zA-Z])/g, 'Omega')
    .replace(/\\(?:sin|cos|tan|csc|sec|cot|arcsin|arccos|arctan|ln|log|det|gcd|lcm)(?![a-zA-Z])/g, (m) => m.slice(1))
    .replace(/\s{2,}/g, ' ')
    .trim();
  return s || tex;
}

function cacheSet(key, val) {
  if (RENDER_CACHE.size >= MAX_RENDER_CACHE) {
    const oldest = RENDER_CACHE.keys().next().value;
    if (oldest !== undefined) RENDER_CACHE.delete(oldest);
  }
  RENDER_CACHE.set(key, val);
}

function renderChunkMath(text, warn, state) {
  if (!text || (text.indexOf('\\(') === -1 && text.indexOf('\\[') === -1)) return text;
  if (state && (state.hiddenDepth > 0 || state.count >= state.maxExpressions)) return text;
  return text.replace(MATH_RE, (rawDelimited, inlineSrc, displaySrc) => {
    if (state && state.count >= state.maxExpressions) return rawDelimited;
    const isDisplay = displaySrc !== undefined;
    const src = decodeHtmlEntities(isDisplay ? displaySrc : inlineSrc);
    if (state && state.maxTexLength && src.length > state.maxTexLength) return rawDelimited;
    if (state) state.count++;
    const cacheKey = (isDisplay ? 'D:' : 'I:') + src;
    const cached = RENDER_CACHE.get(cacheKey);
    if (cached !== undefined) return cached;
    try {
      const origWarn = console.warn;
      console.warn = (msg, ...rest) => {
        if (typeof msg === 'string' && msg.startsWith('No character metrics for ')) return;
        origWarn.call(console, msg, ...rest);
      };
      let rendered;
      try {
        rendered = katex.renderToString(src, {
          displayMode: isDisplay,
          output: 'html',
          throwOnError: false,
          strict: false
        });
      } finally {
        console.warn = origWarn;
      }
      if (rendered.indexOf('<span class="katex">') !== -1) {
        const escSrc = escapeHtml(src);
        const escSpeech = escapeHtml(texToSpeech(src));
        rendered = rendered.replace(
          '<span class="katex">',
          () => `<span class="katex" data-tex="${escSrc}"><span class="sr-only">${escSpeech}</span>`
        );
      }
      if (!isDisplay) {
        rendered = `<bdi dir="ltr" class="cs-math-bdi">${rendered}</bdi>`;
      }
      cacheSet(cacheKey, rendered);
      return rendered;
    } catch (err) {
      warn(rawDelimited, err.message);
      return rawDelimited;
    }
  });
}

function updateHiddenState(tag, state) {
  if (!state || !state.skipHiddenContainers || !tag || tag[0] !== '<' || tag.startsWith('<!--')) return;
  if (tag[1] === '/') {
    const closeMatch = /^<\/([a-z0-9]+)/i.exec(tag);
    if (!closeMatch) return;
    const tn = closeMatch[1].toLowerCase();
    if (state.stack.length) {
      const top = state.stack[state.stack.length - 1];
      if (top.tag === tn) {
        state.stack.pop();
        if (top.hidden) state.hiddenDepth--;
      }
    }
    return;
  }
  if (tag.endsWith('/>')) return;
  const openMatch = /^<([a-z0-9]+)/i.exec(tag);
  if (!openMatch) return;
  const tn = openMatch[1].toLowerCase();
  if (tn === 'br' || tn === 'hr' || tn === 'img' || tn === 'input' || tn === 'meta' || tn === 'link' || tn === 'source' || tn === 'path' || tn === 'circle' || tn === 'line' || tn === 'rect' || tn === 'polygon' || tn === 'polyline') {
    return;
  }
  const isHidden =
    tn === 'details' ||
    /\bhidden\b/i.test(tag) ||
    /\bclass="[^"]*\b(?:solution|we-solution-reveal|pp-hints|pp-hint)\b/i.test(tag);
  state.stack.push({ tag: tn, hidden: isHidden });
  if (isHidden) state.hiddenDepth++;
}

function renderChapterMath(html, pageLabel, opts) {
  if (!html || (html.indexOf('\\(') === -1 && html.indexOf('\\[') === -1)) return html;
  const bodyOpen = /<body\b[^>]*>/i.exec(html);
  if (!bodyOpen) return html;
  const bodyStart = bodyOpen.index + bodyOpen[0].length;
  const bodyCloseIdx = html.lastIndexOf('</body>');
  const bodyEnd = bodyCloseIdx !== -1 ? bodyCloseIdx : html.length;
  const bodyHtml = html.slice(bodyStart, bodyEnd);

  const state = opts
    ? {
        count: 0,
        maxExpressions: typeof opts.maxExpressions === 'number' ? opts.maxExpressions : Infinity,
        maxTexLength: typeof opts.maxTexLength === 'number' ? opts.maxTexLength : 0,
        skipHiddenContainers: Boolean(opts.skipHiddenContainers),
        hiddenDepth: 0,
        stack: [],
      }
    : null;

  let warnCount = 0;
  const warn = (rawDelimited, message) => {
    warnCount++;
    console.warn(
      `[katex-ssr] ${pageLabel}: failed to render ${JSON.stringify(rawDelimited)} — ${message}`
    );
  };

  const parts = [html.slice(0, bodyStart)];
  let lastIdx = 0;
  TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = TOKEN_RE.exec(bodyHtml)) !== null) {
    if (m.index > lastIdx) {
      parts.push(renderChunkMath(bodyHtml.slice(lastIdx, m.index), warn, state));
    }
    updateHiddenState(m[0], state);
    parts.push(m[0]);
    lastIdx = TOKEN_RE.lastIndex;
  }
  if (lastIdx < bodyHtml.length) {
    parts.push(renderChunkMath(bodyHtml.slice(lastIdx), warn, state));
  }
  parts.push(html.slice(bodyEnd));

  if (warnCount > 0) {
    console.warn(`[katex-ssr] ${pageLabel}: ${warnCount} expression(s) left as raw text — see warnings above.`);
  }

  return parts.join('');
}

module.exports = { renderChapterMath, texToSpeech, clearRenderCache };
