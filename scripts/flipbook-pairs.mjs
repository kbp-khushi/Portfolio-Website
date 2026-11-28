// Board viewer "pairs" mode (her ask 2026-11-28: "when viewing final boards for reverie, make both sav
// and both atl side by side"). A boards container marked data-pairs="1" opens two boards at a time,
// side by side: Reverie shows boards 1 + 2 (Savannah) then 3 + 4 (Atlanta). Every other project's
// viewer is unchanged (one board at a time). Thumbnails show each pair as one thumb.
import fs from 'node:fs';

const F = new URL('../site/index.html', import.meta.url);
let html = fs.readFileSync(F, 'utf8');
if (html.includes('id="flipbook-img-2"')) throw new Error('already in');
const swap = (a, b) => {
  if (!html.includes(a)) { a = a.replace(/\r\n/g, '\n'); b = b.replace(/\r\n/g, '\n'); }
  if (html.split(a).length !== 2) throw new Error('expected exactly 1: ' + a.slice(0, 80));
  html = html.replace(a, b);
};

// 1. Reverie's boards open as pairs
swap('<div id="boards-reverie" style="display:none">', '<div id="boards-reverie" data-pairs="1" style="display:none">');

// 2. viewer markup: a stage holding a second image slot
swap('<img id="flipbook-img" class="flipbook-img" src="" alt="">',
  '<div class="flipbook-stage"><img id="flipbook-img" class="flipbook-img" src="" alt=""><img id="flipbook-img-2" class="flipbook-img flipbook-img-2" alt=""></div>');

// 3. viewer code
swap(`  flipbookImages=Array.from(imgs).map(function(i){return i.src;});
  flipbookIndex=startIndex||0;
  flipbookProjectId=projectId;
  var popup=document.getElementById('flipbook-popup');
  document.getElementById('flipbook-img').src=flipbookImages[flipbookIndex];`.replace(/\n/g, '\r\n'),
`  var srcs=Array.from(imgs).map(function(i){return i.src;});
  var pairs=!!container.dataset.pairs;
  if(pairs){flipbookImages=[];for(var k=0;k<srcs.length;k+=2)flipbookImages.push(srcs.slice(k,k+2));}
  else flipbookImages=srcs;
  flipbookIndex=startIndex||0;
  flipbookProjectId=projectId;
  var popup=document.getElementById('flipbook-popup');
  document.querySelector('.flipbook-stage').classList.toggle('pairs',pairs);
  showFlipEntry(flipbookIndex);`.replace(/\n/g, '\r\n'));
swap(`function flipTo(newIndex){
  var img=document.getElementById('flipbook-img');
  img.style.opacity='0';
  setTimeout(function(){img.src=flipbookImages[newIndex];img.style.opacity='1';updateFlipCounter();updateThumbActive();},180);
}`.replace(/\n/g, '\r\n'),
`// one entry is a board src, or (pairs mode) an array of two board srcs shown side by side
function flipEntry(i){var e=flipbookImages[i];return Array.isArray(e)?e:[e];}
function showFlipEntry(i){
  var e=flipEntry(i),a=document.getElementById('flipbook-img'),b=document.getElementById('flipbook-img-2');
  a.src=e[0];
  if(e[1]){b.src=e[1];b.style.display='block';}else{b.removeAttribute('src');b.style.display='none';}
}
function flipTo(newIndex){
  var stage=document.querySelector('.flipbook-stage');
  stage.style.opacity='0';
  setTimeout(function(){showFlipEntry(newIndex);stage.style.opacity='1';updateFlipCounter();updateThumbActive();},180);
}`.replace(/\n/g, '\r\n'));
swap(`  flipbookImages.forEach(function(src,i){
    var thumb=document.createElement('div');
    thumb.className='flip-thumb'+(i===flipbookIndex?' active':'');
    thumb.onclick=function(){flipbookIndex=i;flipTo(i);};
    var img=document.createElement('img');
    img.src=src;
    img.alt='Page '+(i+1);
    thumb.appendChild(img);
    strip.appendChild(thumb);
  });`.replace(/\n/g, '\r\n'),
`  flipbookImages.forEach(function(entry,i){
    var thumb=document.createElement('div');
    var e=flipEntry(i);
    thumb.className='flip-thumb'+(e.length>1?' pair':'')+(i===flipbookIndex?' active':'');
    thumb.onclick=function(){flipbookIndex=i;flipTo(i);};
    e.forEach(function(src){
      var img=document.createElement('img');
      img.src=src;
      img.alt='Page '+(i+1);
      thumb.appendChild(img);
    });
    strip.appendChild(thumb);
  });`.replace(/\n/g, '\r\n'));

// 4. CSS
swap('.flipbook-img{max-width:100%;max-height:78vh;object-fit:contain;display:block;transition:opacity .2s ease}',
  '.flipbook-img{max-width:100%;max-height:78vh;object-fit:contain;display:block;transition:opacity .2s ease}\r\n' +
  '/* pairs mode: two boards side by side (Reverie: Savannah 1 + 2, Atlanta 3 + 4) */\r\n' +
  '.flipbook-stage{display:flex;justify-content:center;align-items:center;gap:20px;width:100%;transition:opacity .2s ease}\r\n' +
  '.flipbook-img-2{display:none}\r\n' +
  '.flipbook-stage.pairs .flipbook-img{max-width:calc(50% - 10px)}\r\n' +
  '.flip-thumb.pair{display:flex;gap:3px}\r\n' +
  '@media(max-width:768px){.flipbook-stage{gap:8px}.flipbook-stage.pairs .flipbook-img{max-width:calc(50% - 4px)}.flipbook-inner:has(.flipbook-stage.pairs){padding-top:56px}.flipbook-inner:has(.flipbook-stage.pairs) .flipbook-nav{top:auto;bottom:50px;transform:none}}');

fs.writeFileSync(F, html);
const n = (s) => html.split(s).length - 1;
console.log('ends html:', html.trimEnd().endsWith('</html>'), 'boards-popup', n('boards-popup'), 'flipbook-popup', n('flipbook-popup'), 'data-pairs', n('data-pairs="1"'));
