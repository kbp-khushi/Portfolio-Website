// Her ask 12/22: "Move the weight of words back under additional work and maybe just put a star next to it."
// Removes its Work page card from Graduate work and puts it back in the Additional work list between Camber and
// Virtuous Book, with a small black star after the title (the same star as the card tags). The home Selected Work
// card and its Award Winner tag stay.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');

// 1. take the Work page card out
const card = /    <div class="project-card" onclick="openProject\('weight-of-words'\)">[\s\S]*?\r?\n    <\/div>\r?\n/;
const m = html.match(card);
if (!m || m[0].split('project-card').length !== 2) throw new Error('work card not found cleanly');
html = html.replace(card, '');

// 2. back into the list, after Camber
if (html.includes(`additional-item" onclick="openProject('weight-of-words')`)) throw new Error('already in the list');
const camber = /(    <div class="additional-item" onclick="openProject\('camber'\)">[\s\S]*?\r?\n    <\/div>\r?\n)/;
if (!camber.test(html)) throw new Error('camber item not found');
const star = '<svg class="rec-star" viewBox="0 0 24 24" role="img" aria-label="Award winner"><title>International Design Awards 2026 Winner</title><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/></svg>';
const item = [
  `    <div class="additional-item" onclick="openProject('weight-of-words')">`,
  `      <div class="additional-title">The Weight of Words${star}</div>`,
  `      <div class="additional-sub">4 Taylor Swift songs as accordion booklets in CD cases</div>`,
  `    </div>`,
].join('\n') + '\n';
html = html.replace(camber, '$1' + item);

// 3. star style, next to the other tag rules
const anchor = '.rec-inline{';
if (html.split(anchor).length !== 2) throw new Error('css anchor');
html = html.replace(anchor, '.rec-star{width:13px;height:13px;fill:#000;margin-left:9px;vertical-align:1px;flex-shrink:0}\n' + anchor);

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('work cards', c(`project-card" onclick="openProject('weight-of-words')`), 'list items', c(`additional-item" onclick="openProject('weight-of-words')`), 'home card', c(`stack-item" onclick="openProject('weight-of-words')`));
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
