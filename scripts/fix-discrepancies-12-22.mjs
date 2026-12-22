// Site audit fixes, her go 12/22: "fix the small ones, use visitor's center and public landscape."
// Each replacement is checked to match exactly once inside the right page block.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');

const pageRange = (slug) => {
  const s = html.indexOf(`id="page-${slug}"`);
  if (s < 0) throw new Error('no page ' + slug);
  const n = html.indexOf('id="page-', s + 10);
  return [s, n < 0 ? html.length : n];
};
const fix = (slug, from, to) => {
  const [s, e] = pageRange(slug);
  const block = html.slice(s, e);
  const n = block.split(from).length - 1;
  if (n !== 1) throw new Error(`${slug}: expected 1 match, found ${n}: ${from}`);
  html = html.slice(0, s) + block.replace(from, to) + html.slice(e);
  console.log('ok', slug, '|', from.replace(/<[^>]+>/g, ' ').trim().slice(0, 60), '->', to.replace(/<[^>]+>/g, ' ').trim().slice(0, 60));
};
const navLink = (slug, name, prev) =>
  `<a onclick="closeProject();setTimeout(function(){openProject('${slug}');},100)" class="pnav-link${prev ? ' pnav-prev' : ''}"><span class="pnav-eyebrow">${prev ? 'Previous' : 'Next'} Project</span><span class="pnav-name">${name}</span></a>`;

// 1. Virtuous Book term (her files are coded SAV_202503 = Spring 2025)
fix('virtuous-book', '<div class="pp-course">GRDS 353 &bull; Professor McKinney</div>', '<div class="pp-course">GRDS 353 &bull; Professor McKinney &bull; Spring 2025</div>');
// 2. stray arrow on Dreamscape's next link
fix('dreamscape', '<span class="pnav-name">Lak&euml;r &#10230;</span>', '<span class="pnav-name">Lak&euml;r</span>');
// 3. chain: Section Model -> The Weight of Words -> Virtuous Book
fix('section-model', navLink('virtuous-book', 'Virtuous Book', false), navLink('weight-of-words', 'The Weight of Words', false));
fix('weight-of-words', navLink('camber', 'Camber', true), navLink('section-model', 'Section Model', true));
fix('virtuous-book', navLink('section-model', 'Section Model', true), navLink('weight-of-words', 'The Weight of Words', true));
// 4. Caesura badge matches the home card
fix('the-pause', 'AIA COTE Top Ten for Students Competition Submittal', 'AIA COTE Top Ten for Students competition submittal');
// 5. project types match the home cards
fix('the-pause', '<div class="pp-meta-value">Mass Timber</div>', '<div class="pp-meta-value">Visitor&rsquo;s Center</div>');
fix('woven-edge', '<div class="pp-meta-value">Urban Design</div>', '<div class="pp-meta-value">Public Landscape</div>');

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
