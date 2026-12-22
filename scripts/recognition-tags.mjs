// Recognition tags on the cards (her ask 12/22: "do honored and award winner").
// Award Winner = The Weight of Words (IDA 2026 Student Winner). Honored = Caesura (IDA 2026 Honorable Mention)
// and The Woven Edge (accepted for display, ACSA 2026). The italic credit line under each card keeps the specifics.
// Tag sits top left on the card image (home Selected Work + Work page), and outlined beside the title in the
// Additional work list. Project pages keep their own award line; no Recognition row in the facts (her earlier rule).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');
if (html.includes('class="rec-badge"')) throw new Error('tags already in');

const TAGS = { 'the-pause': 'Honored', 'woven-edge': 'Honored', 'weight-of-words': 'Award Winner' };
const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"/></svg>';
const badge = (t) => `<span class="rec-badge">${star}${t}</span>`;

const css = '.rec-wrap{position:relative;display:block}\n' +
  '.rec-badge{position:absolute;top:14px;left:14px;z-index:2;background:rgba(255,255,255,.92);color:#000;font-family:var(--title);font-size:10px;font-weight:600;letter-spacing:2px;text-transform:uppercase;padding:6px 11px;border:1px solid #000;pointer-events:none;display:inline-flex;align-items:center;gap:7px;line-height:1}\n' +
  '.rec-badge svg{width:11px;height:11px;fill:#000;flex-shrink:0}\n' +
  '.rec-inline{font-family:var(--title);font-size:9.5px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;border:1px solid #000;padding:3px 7px;margin-left:10px;vertical-align:2px;white-space:nowrap}\n';
const anchor = '.wip-badge{';
if (html.split(anchor).length !== 2) throw new Error('css anchor');
html = html.replace(anchor, css + anchor);

const once = (re, fn, label) => {
  const m = html.match(re);
  if (!m) throw new Error('not found: ' + label);
  if (html.match(new RegExp(re.source, 'g')).length !== 1) throw new Error('not unique: ' + label);
  html = html.replace(re, fn);
  console.log('ok', label);
};

for (const [slug, t] of Object.entries(TAGS)) {
  // home Selected Work: wrap the card image so the tag sits on it
  once(new RegExp(`(<div class="stack-item" onclick="openProject\\('${slug}'\\)">\\s*)(<img[^>]*class="stack-img"[^>]*>)`),
    (_, a, img) => `${a}<div class="rec-wrap">${badge(t)}${img}</div>`, 'home ' + slug);
  // Work page card (project-card is already position:relative)
  if (html.includes(`<div class="project-card" onclick="openProject('${slug}')">`)) {
    once(new RegExp(`(<div class="project-card" onclick="openProject\\('${slug}'\\)">)`), (_, a) => a + badge(t), 'work ' + slug);
  }
}
// Additional work list: The Weight of Words has no card image there
once(/(class="additional-item"[^>]*openProject\('weight-of-words'\)[\s\S]*?The Weight of Words)/, (_, a) => `${a}<span class="rec-inline">Award Winner</span>`, 'additional weight-of-words');

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('badges', c('class="rec-badge"'), 'inline', c('class="rec-inline"'));
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
