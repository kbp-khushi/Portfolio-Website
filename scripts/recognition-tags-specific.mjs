// Recognition tags made specific (her ask 12/22: "make them specific, like honorable mention and ACSA jury selected").
// Caesura: Honored -> Honorable Mention. The Woven Edge: Honored -> ACSA Jury Selected. The Weight of Words keeps Award Winner.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');
const NEW = { 'the-pause': 'Honorable Mention', 'woven-edge': 'ACSA Jury Selected' };

for (const [slug, label] of Object.entries(NEW)) {
  for (const opener of [`<div class="stack-item" onclick="openProject('${slug}')">`, `<div class="project-card" onclick="openProject('${slug}')">`]) {
    const i = html.indexOf(opener);
    if (i < 0 || html.indexOf(opener, i + 1) >= 0) throw new Error('opener not unique: ' + opener);
    const j = html.indexOf('Honored</span>', i);
    if (j < 0 || j - i > 800) throw new Error('tag not found near ' + opener);
    html = html.slice(0, j) + label + '</span>' + html.slice(j + 'Honored</span>'.length);
    console.log('ok', slug, opener.includes('stack') ? 'home' : 'work', '->', label);
  }
}
if (html.includes('Honored</span>')) throw new Error('an Honored tag is left');
fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
