// Sketchbook page images (her asks 2026-11-30): sketch spreads from her Sketchbook Scans.pdf (the set she
// sent Smith Hanes on 11/8), cover left out.
// 260: her edit, "remove the first page of the first spread" (the green ink page) and "take the red one
//      that sits by itself and mirror it so it can sit with the first one as a spread". So: the red page
//      (PDF page 4) flipped left to right, its spiral now on the right, beside the blue page (right half
//      of PDF page 2), spirals meeting in the middle. Built from the embedded scans at native resolution;
//      the blue page is scaled down to the red page's height (no enlargement). Gutter as in her scan.
// 261 to 263: PDF pages 3, 5, 6 rendered at 2 px per point (matches the scans), white margins trimmed.
// usage: node sketchbook-images.mjs "<path to Sketchbook Scans.pdf>"
import * as mupdf from 'mupdf';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PDF = process.argv[2] || 'C:/Users/Khushi Patel/Downloads/Sketchbook Scans.pdf';
const OUT = new URL('../site/images/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const doc = mupdf.Document.openDocument(fs.readFileSync(PDF), 'application/pdf');
const save = async (buf, name) => {
  const info = await sharp(buf).resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, name));
  console.log(name, info.width + 'x' + info.height, Math.round(info.size / 1024) + 'KB');
};
// the embedded scans on a page, left to right
const scans = (pi) => {
  const out = [];
  doc.loadPage(pi).toStructuredText('preserve-images').walk({ onImageBlock(bbox, m, img) { out.push({ x: bbox[0], png: Buffer.from(img.toPixmap().asPNG()) }); } });
  return out.sort((a, b) => a.x - b.x).map((s) => s.png);
};

{ // 260: mirrored red page + blue page
  const red = await sharp(scans(3)[0]).flop().png().toBuffer();
  const [, blueRaw] = scans(1); // [green (left), blue (right)]
  const rm = await sharp(red).metadata();
  const blue = await sharp(blueRaw).resize({ height: rm.height }).png().toBuffer();
  const bm = await sharp(blue).metadata();
  const gap = Math.round(rm.width * 31 / 507); // her scan's gutter: 31 pt between pages about 507 pt wide
  const pad = Math.round(rm.height * 0.012);
  const W = rm.width + gap + bm.width + pad * 2, H = rm.height + pad * 2;
  const spread = await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } })
    .composite([{ input: red, left: pad, top: pad }, { input: blue, left: pad + rm.width + gap, top: pad }]).png().toBuffer();
  await save(spread, '260-sketchbook-1.jpg');
}
let n = 261;
for (const pi of [2, 4, 5]) {
  const pm = doc.loadPage(pi).toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
  const trimmed = await sharp(Buffer.from(pm.asPNG())).flatten({ background: '#fff' }).trim({ background: '#ffffff', threshold: 10 }).png().toBuffer();
  await save(trimmed, `${n}-sketchbook-${n - 259}.jpg`);
  n++;
}
