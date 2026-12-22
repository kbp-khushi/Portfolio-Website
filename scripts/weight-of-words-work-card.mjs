// The Weight of Words gets an image card on the Work page, in Graduate work after The Woven Edge, with its
// Award Winner tag (her ask 12/22: "add it in the works page as well"). It moves out of the Additional work
// text list so it is not listed twice.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');
if (html.includes(`<div class="project-card" onclick="openProject('weight-of-words')">`)) throw new Error('card already there');

const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/></svg>';
const card = [
  `    <div class="project-card" onclick="openProject('weight-of-words')"><span class="rec-badge">${star}Award Winner</span>`,
  `      <img width="1240" height="812" src="images/271-weight-of-words-card-white.jpg" class="card-img" loading="lazy" data-slug="weight-of-words" alt="The Weight of Words">`,
  `      <div class="card-body">`,
  `        <div class="card-title-row"><div class="card-title">The Weight of Words</div><div class="card-year">2026</div></div>`,
  `        <div class="card-sub">4 Taylor Swift songs as accordion booklets in CD cases</div>`,
  `      </div>`,
  `    </div>`,
].join('\n') + '\n';

const end = /(  <\/div>\r?\n  <div class="group-label" style="margin-top:48px">undergraduate work<\/div>)/;
if ((html.match(new RegExp(end.source, 'g')) || []).length !== 1) throw new Error('graduate grid end not unique');
html = html.replace(end, card + '$1');

const item = /    <div class="additional-item" onclick="openProject\('weight-of-words'\)">\r?\n[\s\S]*?\r?\n    <\/div>\r?\n/;
const m = html.match(item);
if (!m || m[0].split('additional-item').length !== 2) throw new Error('list item not found cleanly');
html = html.replace(item, '');

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('cards', c(`openProject('weight-of-words')`), 'rec-inline left', c('class="rec-inline"'));
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
