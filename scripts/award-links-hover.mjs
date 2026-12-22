// Her ask 12/22: "Remove the ACSA hyperlink because that doesn't really make sense, and don't show the underline
// in the hyperlink until someone hovers over the text." Unwraps the 3 ACSA links (home card, About, project page)
// and makes .award-link plain text until hover.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = path.join(root, 'site', 'index.html');
let html = fs.readFileSync(p, 'utf8');

const acsa = /<a class="award-link" href="https:\/\/www\.acsa-arch\.org\/[^"]*"[^>]*>(ACSA 2026 Intersections Research Conference: Urban Design Matters)<\/a>/g;
const n = (html.match(acsa) || []).length;
if (n !== 3) throw new Error('expected 3 ACSA links, found ' + n);
html = html.replace(acsa, '$1');

const oldCss = '.award-link{color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;transition:opacity .2s}\n.award-link:hover{opacity:.55}';
if (html.split(oldCss).length !== 2) throw new Error('award-link css not found');
html = html.replace(oldCss, '.award-link{color:inherit;text-decoration:none;text-decoration-thickness:1px;text-underline-offset:3px}\n.award-link:hover,.award-link:focus-visible{text-decoration:underline}');

fs.writeFileSync(p, html);
const c = (s) => html.split(s).length - 1;
console.log('links left', c('class="award-link"'), 'acsa links', c('acsa-arch.org'));
console.log('ends </html>', html.trimEnd().endsWith('</html>'), 'boards-popup', c('boards-popup'), 'flipbook-popup', c('flipbook-popup'));
