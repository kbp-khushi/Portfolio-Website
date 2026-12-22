// Adds The Weight of Words as the last Selected Work card on the home page (her ask 12/21).
// Usage: node scripts/weight-of-words-card.mjs <fanned-cases.png>
// Source: her own photo of the 4 CD cases fanned on a table, the embedded photo on page 2 of
// C:\KHUSHI\SCAD\M.Arch\GDVX 501\Project 3 Song Book\Book\OL_202630_GDVX501_KhushiPatel_Project3.pdf (1286 x 1714).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'site', 'index.html');
const imgName = '270-weight-of-words-card.jpg';
const imgPath = path.join(root, 'site', 'images', imgName);
const src = process.argv[2];
if (!src) throw new Error('give the fanned cases photo');
if (fs.existsSync(imgPath)) throw new Error(imgName + ' already exists; use a new name');

// Card frame is 580 x 380 (1.526). Trim the cutting mat on the right and the sleeve corner on top.
const W = 1240, H = Math.round(W / (580 / 380));
await sharp(src).extract({ left: 0, top: 500, width: W, height: H })
  .jpeg({ quality: 86, mozjpeg: true }).toFile(imgPath);
console.log('image', imgName, W + 'x' + H);

let html = fs.readFileSync(htmlPath, 'utf8');
if (html.includes("stack-item\" onclick=\"openProject('weight-of-words')")) throw new Error('card already there');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
const card = [
  `    <div class="stack-item" onclick="openProject('weight-of-words')">`,
  `      <img width="${W}" height="${H}" class="stack-img" data-slug="weight-of-words" src="images/${imgName}" alt="The Weight of Words, 4 CD cases with printed covers fanned across a table">`,
  `      <div class="stack-info">`,
  `        <div class="stack-title">The Weight of Words</div>`,
  `        <div class="stack-facts">`,
  `          <div class="stack-fact"><span class="fact-label">Project Type</span><span class="fact-value">CD Packaging</span></div>`,
  `          <div class="stack-fact"><span class="fact-label">Year</span><span class="fact-value">2026</span></div>`,
  `          <div class="stack-fact"><span class="fact-label">Discipline</span><span class="fact-value">Graphic Design</span></div>`,
  `          <div class="stack-credit">International Design Awards 2026 Winner, Graphic Design</div>`,
  `        </div>`,
  `      </div>`,
  `    </div>`,
].join(nl) + nl;

const anchor = /(  <\/div>\r?\n  <div class="teaser-viewall-wrap">)/;
if (!anchor.test(html)) throw new Error('anchor not found');
html = html.replace(anchor, card + '$1');
fs.writeFileSync(htmlPath, html);

const count = (s) => html.split(s).length - 1;
console.log('ends </html>', html.trimEnd().endsWith('</html>'));
console.log('boards-popup', count('boards-popup'), 'flipbook-popup', count('flipbook-popup'));
console.log('stack-items', count('class="stack-item"'));
