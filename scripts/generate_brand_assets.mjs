import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const RES_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
const STORE_DIR = path.join(ROOT, 'store-assets');

// Precomputed CRC32 table for pure Node PNG chunk writing
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(typeStr, dataBuf) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, dataBuf])), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function encodePng(width, height, rgbaArray, colorType = 2) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = colorType; // 2 = Truecolor 24-bit RGB, 6 = RGBA 32-bit
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const bpp = colorType === 6 ? 4 : 3;
  const stride = 1 + width * bpp;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowOut = y * stride;
    raw[rowOut] = 0; // filter None
    const rowIn = y * width * 4;
    for (let x = 0; x < width; x++) {
      const si = rowIn + x * 4;
      const di = rowOut + 1 + x * bpp;
      raw[di] = rgbaArray[si];
      raw[di + 1] = rgbaArray[si + 1];
      raw[di + 2] = rgbaArray[si + 2];
      if (colorType === 6) {
        raw[di + 3] = rgbaArray[si + 3];
      }
    }
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
}

function writeAdaptiveIconXmls() {
  const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
  <path android:pathData="M0,0h108v108h-108z">
    <aapt:attr name="android:fillColor">
      <gradient
          android:startX="0"
          android:startY="0"
          android:endX="108"
          android:endY="108"
          android:type="linear">
        <item android:offset="0" android:color="#1E3A6E" />
        <item android:offset="1" android:color="#0B1933" />
      </gradient>
    </aapt:attr>
  </path>
  <!-- Subtle square-lattice coordinate lines -->
  <path
      android:pathData="M18,0v108M36,0v108M54,0v108M72,0v108M90,0v108M0,18h108M0,36h108M0,54h108M0,72h108M0,90h108"
      android:strokeWidth="0.6"
      android:strokeColor="#2293C5FD" />
</vector>
`;

  const fgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
  <!-- Shaded integral area under parabola -->
  <path
      android:pathData="M34,70 L34,55 Q54,32 74,40 L74,70 Z"
      android:fillColor="#44F59E0B" />
  <!-- Axes -->
  <path
      android:pathData="M28,70 H80 M34,30 V76"
      android:strokeWidth="2.2"
      android:strokeColor="#93C5FD"
      android:strokeLineCap="round" />
  <!-- Riemann columns -->
  <path
      android:pathData="M40,70 V51 H48 V70 M50,70 V44 H58 V70 M60,70 V40 H68 V70"
      android:strokeWidth="1.6"
      android:strokeColor="#FBBF24"
      android:fillColor="#33F59E0B" />
  <!-- Crisp parabolic curve -->
  <path
      android:pathData="M30,66 Q52,30 78,42"
      android:strokeWidth="4.2"
      android:strokeColor="#FFFFFF"
      android:strokeLineCap="round"
      android:fillColor="#00000000" />
  <!-- Accent vertex dot -->
  <path
      android:pathData="M53.5,38.5 m-4.5,0 a4.5,4.5 0 1,0 9,0 a4.5,4.5 0 1,0 -9,0"
      android:fillColor="#F59E0B"
      android:strokeWidth="1.5"
      android:strokeColor="#FFFFFF" />
</vector>
`;

  const monoXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
  <path
      android:pathData="M28,70 H80 M34,30 V76 M30,66 Q52,30 78,42"
      android:strokeWidth="4"
      android:strokeColor="#000000"
      android:strokeLineCap="round"
      android:fillColor="#00000000" />
  <path
      android:pathData="M53.5,38.5 m-4.5,0 a4.5,4.5 0 1,0 9,0 a4.5,4.5 0 1,0 -9,0"
      android:fillColor="#000000" />
</vector>
`;

  const anydpi = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@drawable/ic_launcher_background" />
  <foreground android:drawable="@drawable/ic_launcher_foreground" />
  <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`;

  writeFileEnsure(path.join(RES_DIR, 'drawable', 'ic_launcher_background.xml'), bgXml);
  writeFileEnsure(path.join(RES_DIR, 'drawable', 'ic_launcher_foreground.xml'), fgXml);
  writeFileEnsure(path.join(RES_DIR, 'drawable', 'ic_launcher_monochrome.xml'), monoXml);
  writeFileEnsure(path.join(RES_DIR, 'mipmap-anydpi-v26', 'ic_launcher.xml'), anydpi);
  writeFileEnsure(path.join(RES_DIR, 'mipmap-anydpi-v26', 'ic_launcher_round.xml'), anydpi);
}

async function renderCanvas(page, width, height, mode, shape = 'rounded') {
  const bytes = await page.evaluate(
    async ({ width, height, mode, shape }) => {
      await document.fonts.ready;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      function drawLattice(x0, y0, w, h, step, strokeStyle) {
        ctx.save();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = Math.max(1, step * 0.035);
        for (let x = x0 + (step % w); x < x0 + w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y0);
          ctx.lineTo(x, y0 + h);
          ctx.stroke();
        }
        for (let y = y0 + (step % h); y < y0 + h; y += step) {
          ctx.beginPath();
          ctx.moveTo(x0, y);
          ctx.lineTo(x0 + w, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      function drawMathEmblem(cx, cy, size) {
        const half = size / 2;
        const left = cx - half;
        const top = cy - half;
        // Axes
        ctx.save();
        ctx.strokeStyle = 'rgba(147,197,253,0.92)';
        ctx.lineWidth = size * 0.042;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(left + size * 0.14, top + size * 0.72);
        ctx.lineTo(left + size * 0.86, top + size * 0.72);
        ctx.moveTo(left + size * 0.24, top + size * 0.18);
        ctx.lineTo(left + size * 0.24, top + size * 0.82);
        ctx.stroke();

        // Riemann rectangles
        const bars = [
          [0.30, 0.44],
          [0.44, 0.34],
          [0.58, 0.28],
        ];
        bars.forEach(([bx, byTop]) => {
          const bw = size * 0.11;
          const bxPx = left + size * bx;
          const topPx = top + size * byTop;
          const botPx = top + size * 0.72;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
          ctx.fillRect(bxPx, topPx, bw, botPx - topPx);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = Math.max(1.5, size * 0.025);
          ctx.strokeRect(bxPx, topPx, bw, botPx - topPx);
        });

        // Smooth mathematical curve
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2.5, size * 0.075);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(left + size * 0.18, top + size * 0.66);
        ctx.quadraticCurveTo(left + size * 0.48, top + size * 0.14, left + size * 0.84, top + size * 0.33);
        ctx.stroke();

        // Tangent highlight dot
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(left + size * 0.50, top + size * 0.295, size * 0.072, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.5, size * 0.025);
        ctx.stroke();
        ctx.restore();
      }

      if (mode === 'icon') {
        ctx.clearRect(0, 0, width, height);
        ctx.save();
        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(width / 2, height / 2, width * 0.47, 0, Math.PI * 2);
          ctx.clip();
        } else if (shape === 'rounded') {
          const pad = width * 0.04;
          const r = width * 0.20;
          ctx.beginPath();
          ctx.roundRect(pad, pad, width - 2 * pad, height - 2 * pad, r);
          ctx.clip();
        }
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, '#1E3A6E');
        g.addColorStop(0.55, '#152C57');
        g.addColorStop(1, '#0B1933');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        drawLattice(0, 0, width, height, width / 6, 'rgba(147, 197, 253, 0.15)');
        drawMathEmblem(width / 2, height / 2, width * 0.72);
        ctx.restore();
      } else {
        // Feature Graphic (1024x500) or TV Banner (320x180 / 1280x720)
        // Rich deep-space navy gradient with subtle cyan/indigo depth
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, '#070E1C');
        g.addColorStop(0.52, '#0F1E3A');
        g.addColorStop(1, '#1A3668');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        drawLattice(0, 0, width, height, Math.max(24, Math.round(height / 8)), 'rgba(96, 165, 250, 0.11)');

        const isCompact = width <= 360;

        // Ambient radial glows (blue-cyan left accent + warm amber right emblem glow)
        const lg = ctx.createRadialGradient(width * 0.15, height * 0.25, height * 0.04, width * 0.15, height * 0.25, height * 0.75);
        lg.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
        lg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, width, height);

        const emblemCx = isCompact ? width * 0.22 : width * 0.815;
        const emblemCy = height * 0.50;
        const cardSize = isCompact
          ? Math.min(height * 0.66, width * 0.36)
          : Math.min(height * 0.62, width * 0.27);
        const emblemSize = cardSize * 0.86;
        const cardLeft = emblemCx - cardSize / 2;
        const cardTop = emblemCy - cardSize / 2;

        const rg = ctx.createRadialGradient(emblemCx, emblemCy, cardSize * 0.12, emblemCx, emblemCy, cardSize * 1.15);
        rg.addColorStop(0, 'rgba(245, 158, 11, 0.30)');
        rg.addColorStop(0.55, 'rgba(59, 130, 246, 0.14)');
        rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, width, height);

        // Decorative subtle coordinate wave in background (stays behind cards & text)
        ctx.save();
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.08)';
        ctx.lineWidth = Math.max(1.5, height * 0.004);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 8) {
          const y = height * 0.86 - Math.sin((x / width) * Math.PI * 2.2) * (height * 0.06);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Emblem card container with crisp glassmorphic elevation
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = Math.max(12, height * 0.045);
        ctx.shadowOffsetY = Math.max(4, height * 0.015);
        const cardGrad = ctx.createLinearGradient(cardLeft, cardTop, cardLeft + cardSize, cardTop + cardSize);
        cardGrad.addColorStop(0, 'rgba(22, 42, 82, 0.92)');
        cardGrad.addColorStop(1, 'rgba(11, 22, 46, 0.95)');
        ctx.fillStyle = cardGrad;
        ctx.beginPath();
        ctx.roundRect(cardLeft, cardTop, cardSize, cardSize, cardSize * 0.22);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.42)';
        ctx.lineWidth = Math.max(1.5, height * 0.004);
        ctx.beginPath();
        ctx.roundRect(cardLeft, cardTop, cardSize, cardSize, cardSize * 0.22);
        ctx.stroke();
        ctx.restore();
        drawMathEmblem(emblemCx, emblemCy, emblemSize);

        // Helper to fit text strictly inside maxWidth so it NEVER overlaps the emblem card
        function fitFontPx(weight, desiredPx, text, maxW, minPx) {
          let px = desiredPx;
          while (px > minPx) {
            ctx.font = `${weight} ${Math.round(px)}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
            if (ctx.measureText(text).width <= maxW) break;
            px -= 1;
          }
          return Math.round(px);
        }

        // Typography — strictly constrained inside TV safe area & left of emblem card
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        if (isCompact) {
          const textX = width * 0.45;
          const maxTextW = width * 0.50;
          const titlePx = fitFontPx(800, height * 0.23, 'ClipSAT', maxTextW, 18);
          ctx.font = `800 ${titlePx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('ClipSAT', textX, height * 0.36);

          const subText = '49 Tracks · Offline';
          const subPx = fitFontPx(600, height * 0.095, subText, maxTextW, 11);
          ctx.font = `600 ${subPx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#CBD5E1';
          ctx.fillText(subText, textX, height * 0.57);

          const tagText = 'ENGLISH & عربي';
          const tagPx = fitFontPx(700, height * 0.072, tagText, maxTextW, 9);
          ctx.font = `700 ${tagPx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#FCD34D';
          ctx.fillText(tagText, textX, height * 0.74);
        } else {
          const textX = width * 0.07;
          const safeGap = width * 0.045;
          const maxTextW = Math.max(200, cardLeft - textX - safeGap);

          // Eyebrow pill (49 tracks · 73,900+ verified questions)
          const eyebrowText = '49 TRACKS  •  73,900+ VERIFIED QUESTIONS';
          const eyebrowPx = fitFontPx(700, height * 0.032, eyebrowText, maxTextW - height * 0.06, 12);
          ctx.font = `700 ${eyebrowPx}px system-ui, -apple-system, sans-serif`;
          const ew = Math.min(maxTextW, ctx.measureText(eyebrowText).width + height * 0.065);
          const eh = height * 0.074;
          const ey = height * 0.21;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = Math.max(1.2, height * 0.0025);
          ctx.beginPath();
          ctx.roundRect(textX, ey - eh / 2, ew, eh, eh / 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#7DD3FC';
          ctx.fillText(eyebrowText, textX + height * 0.032, ey + 0.5);

          // Main brand title
          const titlePx = fitFontPx(800, height * 0.175, 'ClipSAT', maxTextW, 44);
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
          ctx.shadowBlur = Math.max(8, height * 0.02);
          ctx.font = `800 ${titlePx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('ClipSAT', textX, height * 0.385);
          ctx.restore();

          // Primary subtitle
          const subText = 'Math, Sciences & CBT Exam Simulator';
          const subPx = fitFontPx(600, height * 0.056, subText, maxTextW, 18);
          ctx.font = `600 ${subPx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#E2E8F0';
          ctx.fillText(subText, textX, height * 0.545);

          // Curriculum tracks line
          const tracksText = 'SAT · ACT · EST II · GMAT Focus · Qiyas · AP · IGCSE · IB';
          const tracksPx = fitFontPx(600, height * 0.036, tracksText, maxTextW, 13);
          ctx.font = `600 ${tracksPx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.fillStyle = '#93C5FD';
          ctx.fillText(tracksText, textX, height * 0.635);

          // Gold feature pill badge (strictly fits within maxTextW)
          const pillY = height * 0.775;
          const pillH = height * 0.105;
          const badgeText = '100% OFFLINE  •  ENGLISH & عربي  •  FREE FOREVER';
          const badgePad = height * 0.045;
          const badgePx = fitFontPx(700, height * 0.036, badgeText, maxTextW - badgePad * 2, 13);
          ctx.font = `700 ${badgePx}px system-ui, -apple-system, sans-serif`;
          const tw = Math.min(maxTextW, ctx.measureText(badgeText).width + badgePad * 2);
          ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = Math.max(1.5, height * 0.0035);
          ctx.beginPath();
          ctx.roundRect(textX, pillY - pillH / 2, tw, pillH, pillH / 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FCD34D';
          ctx.fillText(badgeText, textX + badgePad, pillY + 1);
        }
        ctx.restore();
      }

      return Array.from(ctx.getImageData(0, 0, width, height).data);
    },
    { width, height, mode, shape }
  );
  return Uint8Array.from(bytes);
}

async function main() {
  writeAdaptiveIconXmls();

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();

    // 1. Google Play Store 512x512 Icon (32-bit RGBA colorType=6)
    const icon512 = await renderCanvas(page, 512, 512, 'icon', 'square');
    writeFileEnsure(path.join(STORE_DIR, 'icon-512x512.png'), encodePng(512, 512, icon512, 6));

    // 2. Legacy Android mipmap icons (mdpi..xxxhdpi, ic_launcher & ic_launcher_round, RGBA)
    const densities = [
      ['mipmap-mdpi', 48],
      ['mipmap-hdpi', 72],
      ['mipmap-xhdpi', 96],
      ['mipmap-xxhdpi', 144],
      ['mipmap-xxxhdpi', 192],
    ];
    for (const [dir, size] of densities) {
      const sq = await renderCanvas(page, size, size, 'icon', 'rounded');
      const rd = await renderCanvas(page, size, size, 'icon', 'circle');
      writeFileEnsure(path.join(RES_DIR, dir, 'ic_launcher.png'), encodePng(size, size, sq, 6));
      writeFileEnsure(path.join(RES_DIR, dir, 'ic_launcher_round.png'), encodePng(size, size, rd, 6));
    }

    // 3. Google TV Android Leanback Banner (320x180, strict 24-bit RGB colorType=2)
    const tv320 = await renderCanvas(page, 320, 180, 'banner');
    writeFileEnsure(path.join(RES_DIR, 'drawable-xhdpi', 'tv_banner.png'), encodePng(320, 180, tv320, 2));

    // 4. Play Store Feature Graphic (1024x500, strict 24-bit RGB colorType=2)
    const fg1024 = await renderCanvas(page, 1024, 500, 'banner');
    writeFileEnsure(path.join(STORE_DIR, 'feature-graphic-1024x500.png'), encodePng(1024, 500, fg1024, 2));

    // 5. Play Store Android TV Banner (1280x720, strict 24-bit RGB colorType=2)
    const tv1280 = await renderCanvas(page, 1280, 720, 'banner');
    writeFileEnsure(path.join(STORE_DIR, 'tv-banner-1280x720.png'), encodePng(1280, 720, tv1280, 2));

    console.log('✓ Generated Android adaptive icons, mipmap densities, 320x180 TV banner, 512x512 icon, 1024x500 feature graphic, and 1280x720 TV banner.');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
