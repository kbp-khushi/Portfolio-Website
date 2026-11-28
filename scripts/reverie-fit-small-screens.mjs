// Reverie: keep legends and scales off the numbered discs on smaller screens (site audit, 2026-11-28).
// Measured with headless Chrome: the 2 site legend panels covered disc 06 (SAV) and 01 (ATL) from
// 901 to about 1180 px wide, and on phones (320 to 412) the Back40 scale title sat on disc 05.
// 1. 901 to 1260 px: the site legends leave the drawing and sit just under it as a 3 column list.
// 2. 600 px and below: every scale block hangs just under its drawing, right aligned. The bar still
//    measures against the drawing (cqw of .rv-pins), so it stays true to scale.
import fs from 'node:fs';

const F = new URL('../site/index.html', import.meta.url);
let html = fs.readFileSync(F, 'utf8');
if (html.includes('/* smaller screens: legends and scales stay off the numbered discs */')) throw new Error('already in');
const anchor = '.rv-site-l>.rv-legend{grid-column:2;align-self:end}'; // after the base legend rules, so these win
if (!html.includes(anchor)) throw new Error('anchor missing');
const NL = '\r\n';
const CSS = [
  '/* smaller screens: legends and scales stay off the numbered discs */',
  '@media(min-width:901px) and (max-width:1260px){.rv-site{row-gap:0}.rv-site>.rv-legend{grid-row:2;align-self:start;justify-self:stretch;z-index:auto;margin:22px 0 0;padding:0;background:none}.rv-site>.rv-legend ol{columns:3 180px;column-gap:32px}}',
  '@media(max-width:600px){.rv-scale{top:calc(100% + 14px);bottom:auto;right:0}.rv-pins:has(.rv-scale){margin-bottom:58px}}',
].join(NL);
html = html.replace(anchor, anchor + NL + CSS);
fs.writeFileSync(F, html);
const n = (s) => html.split(s).length - 1;
console.log('ends html:', html.trimEnd().endsWith('</html>'), 'boards-popup', n('boards-popup'), 'flipbook-popup', n('flipbook-popup'));
