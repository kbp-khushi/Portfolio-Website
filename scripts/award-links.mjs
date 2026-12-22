// Her ask 12/22: link every award line to its source (IDA entry pages, ACSA conference page) and make the
// award lines on the project pages one style ("IDA Awards 2026 honorable mention is like a solid font, whereas
// the Woven Edge is italicized. Go make it consistent and add the hyperlinks").
// Sources (checked 12/22, all load):
//   IDA, The Weight of Words: https://www.idesignawards.com/social/zoom.php?eid=9-69762-26 (page title "The Weight of Words by Khushi Patel")
//   IDA, Caesura:             https://www.idesignawards.com/social/zoom.php?eid=9-69761-26 (page title "Caesura by Khushi Patel")
//   ACSA 2026 Intersections Research Conference, Urban Design Matters (official page; it lists no individual posters):
//                             https://www.acsa-arch.org/conference/2026-intersections-research-conference-urban-design-matters/
// The AIA COTE submittal line stays unlinked (a submittal, not a recognition).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');
if (html.includes('class="award-link"')) throw new Error('links already in');

const IDA_WOW = 'https://www.idesignawards.com/social/zoom.php?eid=9-69762-26';
const IDA_CAESURA = 'https://www.idesignawards.com/social/zoom.php?eid=9-69761-26';
const ACSA = 'https://www.acsa-arch.org/conference/2026-intersections-research-conference-urban-design-matters/';
const a = (href, text) => `<a class="award-link" href="${href}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${text}</a>`;

const all = (from, to, times) => {
  const n = html.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times}, found ${n}: ${from}`);
  html = html.split(from).join(to);
  console.log(`ok x${times} | ${from.slice(0, 70)}`);
};

// 1. project pages first: one style for all three award lines (Caesura's solid label, .cote-badge)
all('<div class="pp-credit">Accepted for display at the ACSA 2026 Intersections Research Conference: Urban Design Matters</div>',
  '<div class="cote-badge" style="margin-top:24px;line-height:1.8">Accepted for display at the ACSA 2026 Intersections Research Conference: Urban Design Matters</div>', 1);
all('<p style="font-family:var(--title);font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--text-light);margin-top:12px">International Design Awards 2026 Winner, Graphic Design</p>',
  '<div class="cote-badge" style="margin-top:24px;line-height:1.8">International Design Awards 2026 Winner, Graphic Design</div>', 1);

// 2. links, everywhere each line appears: home card, About honors, project page
all('International Design Awards 2026 Winner, Graphic Design', a(IDA_WOW, 'International Design Awards 2026 Winner, Graphic Design'), 3);
all('International Design Awards 2026 Honorable Mention', a(IDA_CAESURA, 'International Design Awards 2026 Honorable Mention'), 3);
all('ACSA 2026 Intersections Research Conference: Urban Design Matters', a(ACSA, 'ACSA 2026 Intersections Research Conference: Urban Design Matters'), 3);

// 3. link style: same color as the line it sits in, thin underline
const anchor = '.cote-badge{';
if (html.split(anchor).length !== 2) throw new Error('css anchor');
html = html.replace(anchor, '.award-link{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;transition:opacity .2s}\n.award-link:hover{opacity:.55}\n' + anchor);

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('links', c('class="award-link"'), 'pp-credit left', c('class="pp-credit"'));
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
