// Turns the table behind the CD cases in the Weight of Words card pure white (her ask 12/21:
// "make the background of the thumbnails fully white, rn it fades").
// Flood fills from the image border over light, low saturation pixels (the table and its soft shadows),
// so the white plastic lines printed inside the black sheets are never reached. Mask is feathered
// slightly so the sheet edges stay clean. Writes a new file, never in place.
// Usage: node scripts/weight-of-words-card-white.mjs [threshold=150]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcName = '270-weight-of-words-card.jpg';
const outName = '271-weight-of-words-card-white.jpg';
const src = path.join(root, 'site', 'images', srcName);
const out = path.join(root, 'site', 'images', outName);
// Table samples read 238 to 249; the case prints where they meet the image edge read mostly under 200.
const T = +(process.argv[2] || 215);
if (fs.existsSync(out)) throw new Error(outName + ' already exists; use a new name');

const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const lum = (i) => 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2];
const sat = (i) => { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2]; return Math.max(r, g, b) - Math.min(r, g, b); };
const isBg = (i) => lum(i) > T && sat(i) < 40;

const mask = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) { stack.push(x, (H - 1) * W + x); }
for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
while (stack.length) {
  const i = stack.pop();
  if (mask[i] || !isBg(i)) continue;
  mask[i] = 255;
  const x = i % W, y = (i / W) | 0;
  if (x > 0) stack.push(i - 1);
  if (x < W - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - W);
  if (y < H - 1) stack.push(i + W);
}
let n = 0; for (const v of mask) if (v) n++;
console.log('background', (100 * n / (W * H)).toFixed(1) + '% at threshold', T);

const soft = await sharp(Buffer.from(mask), { raw: { width: W, height: H, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer();
if (soft.length !== W * H) throw new Error('mask channel count is off: ' + soft.length / (W * H));
const res = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const a = soft[i] / 255;
  for (let c = 0; c < 3; c++) res[i * 3 + c] = Math.round(data[i * 3 + c] * (1 - a) + 255 * a);
}
await sharp(res, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
console.log('wrote', outName, W + 'x' + H);
