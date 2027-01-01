// Link preview image (2027-01-01): the landing hero with her eyebrow and name,
// rendered from the live site CSS at 1200x630. Writes site/og-image-monet-name.jpg.
// Type is scaled up from the hero so it still reads when a phone shrinks the card.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const puppeteer = createRequire(path.join(ROOT, 'package.json'))('puppeteer-core');
const sharp = createRequire(path.join(ROOT, 'scripts/package.json'))('sharp');
const out = process.argv[2] || path.join(ROOT, 'site/og-image-monet-name.jpg');

const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
await p.goto('file:///' + path.join(ROOT, 'site/index.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
await p.addStyleTag({ content: `
  *{transition:none!important;animation:none!important}
  body>*:not(main):not(#app){}
  .hero-canvas{position:fixed!important;inset:0!important;width:1200px!important;height:630px!important;z-index:99999!important;background:#000}
  .hero-lede,.hero-actions{display:none!important}
  .hero-inner{padding:0 64px 84px!important}
  .hero-eyebrow{font-size:22px!important;margin-bottom:18px!important}
  .hero-title{font-size:128px!important}
  .hero-credit{right:64px!important;bottom:30px!important;font-size:14px!important;color:rgba(255,255,255,.75)!important}
` });
await p.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, 600));
const el = await p.$('.hero-canvas');
const png = await el.screenshot({ type: 'png' });
await b.close();
await sharp(png).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
console.log('wrote', out);
