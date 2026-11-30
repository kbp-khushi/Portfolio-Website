// Sketchbook: Additional work entry + project page (her ask 2026-11-30), built like Camber.
// Images 260 to 263 come from scripts/sketchbook-images.mjs. No write-up or captions yet (her words only).
import fs from 'node:fs';

const F = new URL('../site/index.html', import.meta.url);
let html = fs.readFileSync(F, 'utf8');
if (html.includes('id="page-sketchbook"')) throw new Error('already in');
const N = '\r\n';

// 1. Additional work list: right after the Camber entry
const camberItem = /    <div class="additional-item" onclick="openProject\('camber'\)">\r?\n[\s\S]*?\r?\n    <\/div>/;
const ci = html.match(camberItem);
if (!ci) throw new Error('camber item not found');
html = html.replace(ci[0], ci[0] + N +
  `    <div class="additional-item" onclick="openProject('sketchbook')">` + N +
  `      <div class="additional-title">Sketchbook</div>` + N +
  `      <div class="additional-sub">Hand sketches, from first ideas to details</div>` + N +
  `    </div>`);

// 2. project page, right after Camber's page (same close button)
const camberPage = '<div class="project-page" id="page-camber">';
const s = html.indexOf(camberPage);
if (s < 0 || html.indexOf(camberPage, s + 1) >= 0) throw new Error('camber page');
const nextPage = html.indexOf('<div class="project-page"', s + 1);
const pageEnd = html.lastIndexOf('</div>', nextPage > 0 ? nextPage : html.length) + '</div>'.length;
const closeBtn = html.slice(s).match(/  <button class="pp-close"[^\r\n]*/)[0];
const spreads = [
  ['260-sketchbook-1.jpg', 2003, 1368, 1100, 'Sketchbook spread, plan and section iterations in red beside an elevation and airflow studies'],
  ['261-sketchbook-2.jpg', 2164, 1460, 1100, 'Sketchbook spread, bridge with water and weave ground and form studies'],
  ['262-sketchbook-3.jpg', 2164, 1424, 1100, 'Sketchbook spread, plan and massing iterations'],
  ['263-sketchbook-4.jpg', 2137, 1135, 1100, 'Sketchbook pages, detail sketches from Lacoste: a stone wall section, an outdoor lamp and the Serpentine Pavilion'],
];
const page = [
  '',
  '<div class="project-page" id="page-sketchbook">',
  '  <button class="pp-back" onclick="exitProject()">&#10229;Back</button>',
  closeBtn,
  '  <div class="pp-header">',
  '    <div class="pp-label">Hand Sketches</div>',
  '    <h2 class="pp-title">Sketchbook</h2>',
  '  </div>',
  '  <div style="padding:0 60px">',
  ...spreads.map(([f, w, h, max, alt]) => `    <div class="pp-reveal" style="margin:0 auto 44px;max-width:${max}px"><img width="${w}" height="${h}" loading="lazy" src="images/${f}" alt="${alt}" style="width:100%;display:block"></div>`),
  '  </div>',
  '  <div class="project-nav" style="display:flex;justify-content:space-between;padding:40px 60px 0">',
  '    <span></span>',
  `    <a onclick="closeProject();setTimeout(function(){openProject('camber');},100)" class="pnav-link"><span class="pnav-eyebrow">Additional work</span><span class="pnav-name">Camber</span></a>`,
  '  </div>',
  '</div>',
].join(N);
html = html.slice(0, pageEnd) + N + page + html.slice(pageEnd);

fs.writeFileSync(F, html);
const n = (x) => html.split(x).length - 1;
console.log('ends html:', html.trimEnd().endsWith('</html>'), 'boards-popup', n('boards-popup'), 'flipbook-popup', n('flipbook-popup'), 'sketchbook imgs', n('-sketchbook-'), 'pages', n('class="project-page"'));
