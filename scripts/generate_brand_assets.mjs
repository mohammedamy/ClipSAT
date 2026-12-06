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
        const g = ctx.createLinearGradient(0, 0, width, height);
        g.addColorStop(0, '#0B1220');
        g.addColorStop(0.5, '#132445');
        g.addColorStop(1, '#1E3A6E');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        drawLattice(0, 0, width, height, Math.max(24, Math.round(height / 8)), 'rgba(96, 165, 250, 0.14)');

        // Glowing ambient radial accent on the right side
        const rg = ctx.createRadialGradient(width * 0.80, height * 0.50, height * 0.05, width * 0.80, height * 0.50, height * 0.65);
        rg.addColorStop(0, 'rgba(245, 158, 11, 0.26)');
        rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, width, height);

        const isCompact = width <= 360;
        const emblemSize = isCompact ? height * 0.62 : height * 0.56;
        const emblemCx = isCompact ? width * 0.22 : width * 0.78;
        const emblemCy = height * 0.50;

        // Emblem card container
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.38)';
        ctx.lineWidth = Math.max(1.5, height * 0.005);
        ctx.beginPath();
        ctx.roundRect(
          emblemCx - emblemSize * 0.56,
          emblemCy - emblemSize * 0.56,
          emblemSize * 1.12,
          emblemSize * 1.12,
          emblemSize * 0.22
        );
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawMathEmblem(emblemCx, emblemCy, emblemSize);

        // Typography
        ctx.save();
        const textX = isCompact ? width * 0.43 : width * 0.075;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        const titlePx = Math.round(height * (isCompact ? 0.22 : 0.165));
        ctx.font = `800 ${titlePx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('ClipSAT', textX, height * (isCompact ? 0.42 : 0.36));

        const subPx = Math.round(height * (isCompact ? 0.088 : 0.062));
        ctx.font = `600 ${subPx}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(
          isCompact ? 'Offline Math & CBT' : 'Bilingual Interactive Mathematics & CBT Simulator',
          textX,
          height * (isCompact ? 0.63 : 0.54)
        );

        if (!isCompact) {
          const pillY = height * 0.70;
          const pillH = height * 0.115;
          const badgeText = '100% OFFLINE  •  ENGLISH & عربي  •  FREE FOREVER';
          ctx.font = `700 ${Math.round(height * 0.04)}px system-ui, -apple-system, sans-serif`;
          const tw = ctx.measureText(badgeText).width + height * 0.10;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = Math.max(1.5, height * 0.004);
          ctx.beginPath();
          ctx.roundRect(textX, pillY - pillH / 2, tw, pillH, pillH / 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FCD34D';
          ctx.fillText(badgeText, textX + height * 0.05, pillY + 1);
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
