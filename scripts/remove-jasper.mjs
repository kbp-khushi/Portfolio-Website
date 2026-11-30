// Remove the Jasper Boardroom project from the site (her ask 2026-11-30: "remove the jasper drawings from
// site"). Its page was only the labeled plan and 4 elevations, so the professional work entry, the page and
// its 2 page-only style lines go too. Shared .rv-figure / .rv-key styles stay (Custom Revit Families uses them).
import fs from 'node:fs';

const F = new URL('../site/index.html', import.meta.url);
let html = fs.readFileSync(F, 'utf8');
const cut = (re, label) => { const m = html.match(re); if (!m) throw new Error('not found: ' + label); if (html.match(new RegExp(re.source, 'g')).length !== 1) throw new Error('more than one: ' + label); html = html.replace(re, ''); };

cut(/\r?\n    <div class="additional-item" onclick="openProject\('jasper-boardroom'\)">\r?\n[\s\S]*?\r?\n    <\/div>/, 'list entry');
const s = html.indexOf('<div class="project-page" id="page-jasper-boardroom">');
if (s < 0) throw new Error('page');
const next = html.indexOf('<div class="project-page"', s + 1);
const end = html.lastIndexOf('</div>', next > 0 ? next : html.indexOf('<div id="flipbook-popup"')) + '</div>'.length;
html = html.slice(0, s).replace(/\r?\n\r?\n$/, '\r\n') + html.slice(end).replace(/^\r?\n/, '');
cut(/#page-jasper-boardroom \.rv-room,#page-jasper-boardroom \.rv-figure\{max-width:860px\}\r?\n/, 'style 1');
cut(/#page-jasper-boardroom \.edit-full\{padding-top:32px!important;padding-bottom:32px!important\}\r?\n/, 'style 2');

fs.writeFileSync(F, html);
const n = (x) => html.split(x).length - 1;
console.log('ends html:', html.trimEnd().endsWith('</html>'), 'boards-popup', n('boards-popup'), 'flipbook-popup', n('flipbook-popup'), 'jasper left', n('jasper') + n('Jasper'), 'pages', n('class="project-page"'));
