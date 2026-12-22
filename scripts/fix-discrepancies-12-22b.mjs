// Round 2 of the 12/22 audit, her words: "they sure spanned both studios. Make the ACSA wording the same.
// The course line style, I like the vertical line. If you think rather than is in there way too many times,
// feel free to minimize it."
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');

const fix = (from, to, times = 1) => {
  const n = html.split(from).length - 1;
  if (n !== times) throw new Error(`expected ${times}, found ${n}: ${from}`);
  html = html.split(from).join(to);
  console.log('ok x' + times, '|', from.replace(/<[^>]+>/g, '').slice(0, 70));
};

// Caesura ran across both studios (Massing Model ARCH 727 Winter, Section Model ARCH 737 Spring, both Hill)
fix('<div class="pp-meta-value">ARCH 727 | Professor Hill | Winter 2026</div>', '<div class="pp-meta-value">ARCH 727 and 737 | Professor Hill | Winter and Spring 2026</div>');

// ACSA: About now uses the same words as the card and the page
fix('Poster accepted &mdash; ACSA 2026 Intersections Research Conference: Urban Design Matters, for <em>The Woven Edge</em>',
  'Accepted for display at the ACSA 2026 Intersections Research Conference: Urban Design Matters, for <em>The Woven Edge</em>');

// Course lines: vertical line, like the studio pages
fix('GRDS 353 &bull; Professor McKinney &bull; Spring 2025', 'GRDS 353 | Professor McKinney | Spring 2025');
fix('GDVX 501 &bull; Professor Whitney &bull; Spring 2026', 'GDVX 501 | Professor Whitney | Spring 2026', 2);

// "rather than", 7 in her write-ups: 2 kept as "instead of" where the contrast carries meaning, the rest simply end on the positive
fix('making awareness the primary experience rather than arrival or destination.', 'making awareness the primary experience, more than arrival or destination.');
fix('positioning people inside the landscape rather than simply looking at it.', 'positioning people inside the landscape instead of simply looking at it.');
fix('read as a single continuous landscape rather than separate layers.', 'read as a single continuous landscape.');
fix('Built around small and independent businesses rather than a single attraction,', 'Built around many small and independent businesses,');
fix('a place kept alive by the people who use it rather than one left vacant.', 'a place kept alive by the people who use it.');
fix('so you arrive through the landscape rather than across a parking lot.', 'so you arrive through the landscape instead of across a parking lot.');
fix('<em>The Fall of the House of Usher</em> rather than from a program.', '<em>The Fall of the House of Usher</em>.');

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
const visible = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
console.log('rather than left in visible text:', visible.split('rather than').length - 1);
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
