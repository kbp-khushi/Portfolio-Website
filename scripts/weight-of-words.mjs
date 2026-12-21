// Add The Weight of Words (her Folklore CD Packaging, IDA 2026 Student Winner, Graphic Design) under Additional work.
// Her ask 2026-12-21: "add the weight of words to the site". Her originals were not on this computer or in Drive, so
// the images are the 10 she submitted to IDA (downloaded with her yes), reordered so each song's cover strip sits
// over its own booklet. Usage: node scripts/weight-of-words.mjs <folder with 01.jpg .. 10.jpg in IDA order>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(new URL('./package.json', import.meta.url));
const sharp = require('sharp');

const src = process.argv[2];
if (!src) throw new Error('pass the folder of IDA images');
const IMG = new URL('../site/images/', import.meta.url);
// [IDA file, site name, alt]
const plan = [
  ['01', '260-weight-of-words-cover.jpg', 'The Weight of Words, title page, CD case and opening line'],
  ['02', '261-weight-of-words-intro.jpg', 'The Weight of Words, introduction spread'],
  ['03', '262-weight-of-words-august-cover.jpg', 'august, cover strip with CD case'],
  ['04', '263-weight-of-words-august-booklet.jpg', 'august, accordion booklet'],
  ['06', '264-weight-of-words-tolerate-it-cover.jpg', 'Tolerate It, cover strip with CD case'],
  ['05', '265-weight-of-words-tolerate-it-booklet.jpg', 'Tolerate It, accordion booklet'],
  ['07', '266-weight-of-words-smallest-man-cover.jpg', 'The Smallest Man Who Ever Lived, cover strip with CD case'],
  ['09', '267-weight-of-words-smallest-man-booklet.jpg', 'The Smallest Man Who Ever Lived, accordion booklet'],
  ['10', '268-weight-of-words-seven-cover.jpg', 'Seven, cover strip with CD case'],
  ['08', '269-weight-of-words-seven-booklet.jpg', 'Seven, accordion booklet'],
];
const dims = {};
for (const [from, name] of plan) {
  const out = new URL(name, IMG);
  if (fs.existsSync(out)) throw new Error('exists, never replace in place: ' + name);
  const info = await sharp(`${src}/${from}.jpg`).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(out.pathname.slice(1));
  dims[name] = [info.width, info.height];
}
const img = (i) => { const [, n, alt] = plan[i]; const [w, h] = dims[n]; return `<img width="${w}" height="${h}" loading="lazy" src="images/${n}" alt="${alt}" style="width:100%;display:block">`; };
const song = (a, b, label) => `    <div style="margin:0 auto 64px;max-width:1400px">\r\n      ${img(a)}\r\n      ${img(b)}\r\n      <div class="dg-label-b">${label}</div>\r\n    </div>\r\n`;

const F = new URL('../site/index.html', import.meta.url);
let html = fs.readFileSync(F, 'utf8');
const once = (needle, label) => { const n = html.split(needle).length - 1; if (n !== 1) throw new Error(label + ' found ' + n + 'x'); };

// 1. Additional work list, after Camber
const camberItem = /(<div class="additional-item" onclick="openProject\('camber'\)">\r?\n[^\n]*\r?\n[^\n]*\r?\n    <\/div>)/;
if (!camberItem.test(html)) throw new Error('camber item');
html = html.replace(camberItem, `$1\r\n    <div class="additional-item" onclick="openProject('weight-of-words')">\r\n      <div class="additional-title">The Weight of Words</div>\r\n      <div class="additional-sub">4 Taylor Swift songs as accordion booklets in CD cases</div>\r\n    </div>`);

// 2. The page, before Professional Work
const anchor = '<div class="project-page" id="page-professional-work">';
once(anchor, 'professional page');
const page = `<div class="project-page" id="page-weight-of-words">\r
  <button class="pp-back" onclick="exitProject()">&#10229;Back</button>\r
  <button class="pp-close" onclick="exitProject()" style="position:fixed;top:24px;right:24px;z-index:210;width:36px;height:36px;border:1px solid var(--line);background:rgba(255,255,255,0.92);backdrop-filter:blur(12px);color:var(--text-light);font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .3s">&times;</button>\r
  <div class="pp-header">\r
    <div class="pp-label">Graphic Design</div>\r
    <h2 class="pp-title">The Weight of Words</h2>\r
    <div class="pp-subtitle">A Typographic Collection</div>\r
    <div class="pp-course">International Design Awards 2026 Winner, Graphic Design</div>\r
  </div>\r
  <div class="pp-description" style="max-width:720px;padding:0 60px 40px">\r
    <p>Four Taylor Swift songs taken off the record and onto the page, treated as literature that asks to be read and not only heard. <em>august</em>, <em>Tolerate It</em>, <em>The Smallest Man Who Ever Lived</em> and <em>Seven</em> hold four kinds of loss, drawn from <em>folklore</em>, <em>evermore</em> and <em>The Tortured Poets Department</em>. Each unfolds as an accordion booklet inside a CD case, so reading one asks the same handling a record once did.</p>\r
    <p>Type carries the feeling. Lines stack and repeat until they wear thin, letterforms erode through photocopy and ink, and scale swings between a whisper and a shout, all in black and white.</p>\r
  </div>\r
  <div style="padding:0 60px">\r
${song(0, 1, 'The Collection')}${song(2, 3, 'august &middot; folklore, 2020')}${song(4, 5, 'Tolerate It &middot; evermore, 2020')}${song(6, 7, 'The Smallest Man Who Ever Lived &middot; The Tortured Poets Department, 2024')}${song(8, 9, 'Seven &middot; folklore, 2020')}  </div>\r
  <div class="project-nav" style="display:flex;justify-content:space-between;padding:40px 60px 0">\r
    <a onclick="closeProject();setTimeout(function(){openProject('camber');},100)" class="pnav-link pnav-prev"><span class="pnav-eyebrow">Previous Project</span><span class="pnav-name">Camber</span></a>\r
    <a onclick="closeProject();setTimeout(function(){openProject('virtuous-book');},100)" class="pnav-link"><span class="pnav-eyebrow">Next Project</span><span class="pnav-name">Virtuous Book</span></a>\r
  </div>\r
</div>\r
\r
`;
html = html.replace(anchor, page + anchor);

fs.writeFileSync(F, html);
const n = (x) => html.split(x).length - 1;
console.log('ends html:', html.trimEnd().endsWith('</html>'), 'boards-popup', n('boards-popup'), 'flipbook-popup', n('flipbook-popup'), 'pages', n('class="project-page"'), dims);
