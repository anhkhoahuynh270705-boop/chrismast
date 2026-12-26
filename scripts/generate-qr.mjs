import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import QRCode from "qrcode";

const WIDTH = 1200;
const HEIGHT = 630;

function getNetworkUrl(port = 5173) {
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const net of list || []) {
      if (net.family === "IPv4" && !net.internal) {
        return `http://${net.address}:${port}`;
      }
    }
  }
  return `http://localhost:${port}`;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function blendPixel(buf, idx, r, g, b, alpha = 1) {
  if (alpha >= 1) {
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = 255;
    return;
  }
  const inv = 1 - alpha;
  buf[idx] = Math.round(buf[idx] * inv + r * alpha);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + g * alpha);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + b * alpha);
  buf[idx + 3] = 255;
}

function heartValue(px, py, cx, cy, scale) {
  const x = (px - cx) / scale;
  const y = -(py - cy) / scale;
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y;
}

function isFinderModule(row, col, size) {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function renderHeartQrPng(targetUrl) {
  const qr = QRCode.create(targetUrl, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const buf = Buffer.alloc(WIDTH * HEIGHT * 4);

  const cx = WIDTH / 2;
  const cy = HEIGHT / 2 + 24;
  const heartScale = 235;

  // 1. Background gradient + heart silhouette
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const idx = (y * WIDTH + x) * 4;
      const dist = Math.hypot((x - cx) / 620, (y - HEIGHT / 2) / 360);
      const t = Math.min(1, dist);
      // #102e38 -> #071b22
      buf[idx] = Math.round(16 * (1 - t) + 7 * t);
      buf[idx + 1] = Math.round(46 * (1 - t) + 27 * t);
      buf[idx + 2] = Math.round(56 * (1 - t) + 34 * t);
      buf[idx + 3] = 255;

      const outer = heartValue(x, y, cx, cy, heartScale);
      if (outer <= 0) {
        const inner = heartValue(x, y, cx, cy, heartScale - 8);
        if (inner > 0) {
          // Uniform gold border (#dec59b)
          blendPixel(buf, idx, 222, 197, 155, 1);
        } else {
          // Warm cream card (#f5eee0)
          blendPixel(buf, idx, 245, 238, 224, 1);
        }
      }
    }
  }

  // 2. Subtle festive stars outside the heart
  for (let i = 0; i < 65; i++) {
    const sx = Math.round(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * WIDTH);
    const sy = Math.round(((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * HEIGHT);
    if (heartValue(sx, sy, cx, cy, heartScale) <= 0.15) continue;
    const r = i % 5 === 0 ? 3 : 2;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const px = sx + dx;
        const py = sy + dy;
        if (px < 0 || px >= WIDTH || py < 0 || py >= HEIGHT) continue;
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const alpha = (1 - d / (r + 0.5)) * (i % 3 === 0 ? 0.75 : 0.4);
          blendPixel(buf, (py * WIDTH + px) * 4, 222, 197, 155, alpha);
        }
      }
    }
  }

  // 3. QR matrix centered inside the heart
  const qrBox = 248;
  const cell = Math.floor(qrBox / size);
  const actualQrSize = cell * size;
  const startX = Math.round(cx - actualQrSize / 2);
  const startY = Math.round(cy - 18 - actualQrSize / 2);
  const qrCenterX = startX + actualQrSize / 2;
  const qrCenterY = startY + actualQrSize / 2;
  const centerClearRadius = actualQrSize * 0.11;

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!data[row * size + col]) continue;
      const mx = startX + col * cell;
      const my = startY + row * cell;
      const distCenter = Math.hypot(mx + cell / 2 - qrCenterX, my + cell / 2 - qrCenterY);
      if (distCenter < centerClearRadius) continue;

      const finder = isFinderModule(row, col, size);
      const pad = finder ? 0 : Math.max(0, Math.floor(cell * 0.08));
      const r = finder ? 7 : 15;
      const g = finder ? 27 : 41;
      const b = finder ? 34 : 48;

      for (let y = my + pad; y < my + cell - pad; y++) {
        for (let x = mx + pad; x < mx + cell - pad; x++) {
          if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) continue;
          blendPixel(buf, (y * WIDTH + x) * 4, r, g, b, 1);
        }
      }
    }
  }

  // 4. Center crimson heart emblem inside QR (safe under Error Correction H)
  for (let y = Math.floor(qrCenterY - 24); y <= Math.ceil(qrCenterY + 24); y++) {
    for (let x = Math.floor(qrCenterX - 24); x <= Math.ceil(qrCenterX + 24); x++) {
      if (heartValue(x, y, qrCenterX, qrCenterY + 2, 13) <= 0) {
        blendPixel(buf, (y * WIDTH + x) * 4, 178, 72, 62, 1);
      }
    }
  }

  return encodePng(WIDTH, HEIGHT, buf);
}

const rawArg = process.argv[2];
const targetUrl = (rawArg && rawArg.trim()) || getNetworkUrl(5173);
const cleanUrl = targetUrl.replace(/\/+$/, "");

const outPath = path.resolve("public", "qr-heart.png");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, renderHeartQrPng(cleanUrl));
console.log(`Generated heart QR code -> ${outPath}`);
console.log(`Encoded URL: ${cleanUrl}`);

if (rawArg && /^https?:\/\//i.test(cleanUrl)) {
  const indexPath = path.resolve("index.html");
  let html = fs.readFileSync(indexPath, "utf8");
  const ogImageUrl = `${cleanUrl}/qr-heart.png`;
  html = html.replace(
    /(<meta\s+property="og:url"\s+content=")[^"]*("\s*\/?>)/i,
    `$1${cleanUrl}/$2`,
  );
  html = html.replace(
    /(<meta\s+property="og:image"\s+content=")[^"]*("\s*\/?>)/i,
    `$1${ogImageUrl}$2`,
  );
  html = html.replace(
    /(<meta\s+name="twitter:image"\s+content=")[^"]*("\s*\/?>)/i,
    `$1${ogImageUrl}$2`,
  );
  fs.writeFileSync(indexPath, html);
  console.log(`Updated index.html og:url and og:image -> ${ogImageUrl}`);
}
