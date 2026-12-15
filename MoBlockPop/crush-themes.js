/* =================================================================
   Block Crush themes: every level has its own set of 6 tiles.
   Tile 0..5 = red, yellow, green, blue, purple, pink (so colours still help).
   A theme uses painted art from art/crush/<id>/0..5.webp when it exists,
   otherwise tiles drawn here in code.
   ================================================================= */
(()=>{
const O='#4a2c14',K=['#ff4f5e','#ffd23f','#3fcf5a','#4a7bff','#a35bff','#ff6fb5'];
const hex=h=>h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h.match(/\d+/g).slice(0,3).map(Number);
const shade=(h,k)=>{const c=hex(h).map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k)));return`rgb(${c})`};
const LW=.045;
function fillG(x,c,y0=.1,y1=.9){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,shade(c,.45));g.addColorStop(.55,c);g.addColorStop(1,shade(c,-.25));x.fillStyle=g;x.fill()}
function ink(x,w){x.lineWidth=w||LW;x.strokeStyle=O;x.lineJoin='round';x.lineCap='round';x.stroke()}
function shine(x,cx,cy,rx,ry,a){x.save();x.beginPath();x.ellipse(cx,cy,rx,ry,-.5,0,7);x.fillStyle=`rgba(255,255,255,${a||.6})`;x.fill();x.restore()}
function poly(x,pts){x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()}
function star(x,cx,cy,r1,r2,n){const p=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}poly(x,p)}
function heart(x,cx,cy,s){x.beginPath();x.moveTo(cx,cy+s*.42);x.bezierCurveTo(cx-s*.75,cy-s*.05,cx-s*.38,cy-s*.62,cx,cy-s*.25);x.bezierCurveTo(cx+s*.38,cy-s*.62,cx+s*.75,cy-s*.05,cx,cy+s*.42);x.closePath()}
function egg(x,cx,cy,w,h){x.beginPath();x.moveTo(cx,cy-h/2);x.bezierCurveTo(cx+w*.62,cy-h/2,cx+w*.55,cy+h/2,cx,cy+h/2);x.bezierCurveTo(cx-w*.55,cy+h/2,cx-w*.62,cy-h/2,cx,cy-h/2);x.closePath()}
const circ=(x,cx,cy,r)=>{x.beginPath();x.arc(cx,cy,r,0,7)};

/* ---------- Candy ---------- */
const candy=[
 x=>{// wrapped candy
  poly(x,[[.06,.3],[.3,.43],[.3,.57],[.06,.7]]);fillG(x,shade(K[0],.25));ink(x);poly(x,[[.94,.3],[.7,.43],[.7,.57],[.94,.7]]);fillG(x,shade(K[0],.25));ink(x);
  x.beginPath();x.ellipse(.5,.5,.25,.2,0,0,7);fillG(x,K[0],.3,.7);ink(x);
  x.save();x.beginPath();x.ellipse(.5,.5,.25,.2,0,0,7);x.clip();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=.05;[.38,.5,.62].forEach(a=>{x.beginPath();x.moveTo(a-.08,.3);x.lineTo(a+.08,.7);x.stroke()});x.restore();
  x.beginPath();x.ellipse(.5,.5,.25,.2,0,0,7);ink(x);shine(x,.44,.38,.08,.035)},
 x=>{// lollipop
  x.beginPath();x.moveTo(.5,.6);x.lineTo(.5,.95);x.lineWidth=.09;x.strokeStyle=O;x.stroke();x.lineWidth=.05;x.strokeStyle='#fff8ee';x.stroke();
  circ(x,.5,.4,.31);fillG(x,K[1],.1,.7);ink(x);
  x.beginPath();for(let a=0;a<14;a+=.2){const r=.025*a;x.lineTo(.5+Math.cos(a)*r*.85,.4+Math.sin(a)*r*.85)}x.strokeStyle='#ff8a3d';x.lineWidth=.045;x.stroke();shine(x,.38,.26,.08,.04)},
 x=>{// gumdrop
  x.beginPath();x.moveTo(.14,.82);x.bezierCurveTo(.1,.2,.9,.2,.86,.82);x.quadraticCurveTo(.5,.9,.14,.82);x.closePath();fillG(x,K[2],.2,.85);ink(x);
  x.fillStyle='rgba(255,255,255,.85)';[[.35,.5],[.55,.42],[.65,.62],[.42,.68],[.27,.66],[.72,.45]].forEach(([a,b])=>{circ(x,a,b,.022);x.fill()});shine(x,.38,.36,.1,.045)},
 x=>{// star candy
  star(x,.5,.53,.43,.21,5);fillG(x,K[3],.1,.95);ink(x);star(x,.5,.53,.22,.11,5);x.fillStyle=shade(K[3],.35);x.fill();shine(x,.4,.36,.07,.035)},
 x=>{// peppermint swirl
  circ(x,.5,.5,.38);x.fillStyle='#fff';x.fill();x.save();circ(x,.5,.5,.38);x.clip();x.fillStyle=K[4];
  for(let i=0;i<6;i++){const a=i*Math.PI/3;x.beginPath();x.moveTo(.5,.5);x.arc(.5,.5,.4,a,a+Math.PI/6);x.closePath();x.fill()}x.restore();
  circ(x,.5,.5,.38);ink(x);circ(x,.5,.5,.06);x.fillStyle='#fff';x.fill();shine(x,.38,.34,.09,.04)},
 x=>{// heart candy
  heart(x,.5,.53,.95);fillG(x,K[5],.1,.95);ink(x);heart(x,.5,.53,.58);x.fillStyle=shade(K[5],.4);x.fill();shine(x,.33,.36,.07,.035)}];

/* ---------- Jewels ---------- */
function gem(x,outer,inner,c){poly(x,outer);fillG(x,c);ink(x);poly(x,inner);x.fillStyle=shade(c,.35);x.fill();
  x.beginPath();outer.forEach((p,i)=>{x.moveTo(p[0],p[1]);x.lineTo(inner[i][0],inner[i][1])});x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=.02;x.stroke();
  poly(x,inner);ink(x,.025);poly(x,outer);ink(x);shine(x,inner[0][0]+.03,inner[0][1]+.04,.06,.025,.8)}
const ring=(n,cx,cy,r,rot,sy)=>Array.from({length:n},(_,i)=>{const a=rot+i*2*Math.PI/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r*(sy||1)]});
const jewels=[
 x=>gem(x,ring(8,.5,.5,.4,Math.PI/8),ring(8,.5,.47,.2,Math.PI/8),K[0]),
 x=>gem(x,[[.5,.08],[.9,.5],[.5,.92],[.1,.5]],[[.5,.3],[.68,.5],[.5,.7],[.32,.5]],K[1]),
 x=>gem(x,[[.28,.12],[.72,.12],[.88,.28],[.88,.72],[.72,.88],[.28,.88],[.12,.72],[.12,.28]],[[.36,.3],[.64,.3],[.7,.36],[.7,.64],[.64,.7],[.36,.7],[.3,.64],[.3,.36]],K[2]),
 x=>gem(x,[[.5,.06],[.78,.42],[.72,.75],[.5,.92],[.28,.75],[.22,.42]],[[.5,.3],[.62,.46],[.6,.64],[.5,.72],[.4,.64],[.38,.46]],K[3]),
 x=>gem(x,ring(6,.5,.5,.42,-Math.PI/2),ring(6,.5,.5,.22,-Math.PI/2),K[4]),
 x=>{gem(x,[[.5,.88],[.12,.45],[.18,.2],[.35,.12],[.5,.26],[.65,.12],[.82,.2],[.88,.45]],[[.5,.66],[.32,.45],[.33,.33],[.4,.3],[.5,.4],[.6,.3],[.67,.33],[.68,.45]],K[5])}];

/* ---------- Balls ---------- */
function ball(x,c){circ(x,.5,.5,.4);fillG(x,c,.1,.9)}
const balls=[
 x=>{circ(x,.5,.5,.4);x.fillStyle='#fff';x.fill();x.save();circ(x,.5,.5,.4);x.clip();x.fillStyle=K[0];
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*2*Math.PI/3;x.beginPath();x.moveTo(.5,.5);x.arc(.5,.5,.42,a,a+Math.PI/3);x.closePath();x.fill()}x.restore();circ(x,.5,.5,.09);x.fillStyle='#fff';x.fill();ink(x,.025);circ(x,.5,.5,.4);ink(x);shine(x,.36,.32,.1,.045)},
 x=>{ball(x,K[1]);x.beginPath();x.arc(.12,.5,.28,-1,1);x.moveTo(.88+.28*Math.cos(Math.PI-1),.5+.28*Math.sin(Math.PI-1));x.arc(.88,.5,.28,Math.PI-1,Math.PI+1,false);x.strokeStyle='#fff';x.lineWidth=.05;x.stroke();circ(x,.5,.5,.4);ink(x);shine(x,.36,.3,.09,.04)},
 x=>{ball(x,K[2]);star(x,.5,.5,.14,.14,5);x.fillStyle='#fff';x.fill();ink(x,.025);[0,1,2,3,4].forEach(i=>{const a=-Math.PI/2+i*2*Math.PI/5;x.beginPath();x.moveTo(.5+Math.cos(a)*.14,.5+Math.sin(a)*.14);x.lineTo(.5+Math.cos(a)*.4,.5+Math.sin(a)*.4);ink(x,.025)});circ(x,.5,.5,.4);ink(x);shine(x,.35,.3,.08,.035)},
 x=>{ball(x,K[3]);x.fillStyle=O;[[.42,.36],[.58,.36],[.5,.5]].forEach(([a,b],i)=>{circ(x,a,b,i<2?.05:.06);x.fill()});circ(x,.5,.5,.4);ink(x);shine(x,.34,.3,.09,.04,.5)},
 x=>{ball(x,K[4]);x.strokeStyle='#fff';x.lineWidth=.04;x.save();circ(x,.5,.5,.4);x.clip();x.beginPath();x.arc(.5,.95,.5,Math.PI*1.1,Math.PI*1.9);x.moveTo(.06,.5);x.bezierCurveTo(.3,.3,.4,.2,.42,.1);x.moveTo(.94,.5);x.bezierCurveTo(.7,.3,.6,.2,.58,.1);x.stroke();x.restore();circ(x,.5,.5,.4);ink(x);shine(x,.36,.32,.08,.035)},
 x=>{ball(x,K[5]);x.strokeStyle=O;x.lineWidth=.03;x.beginPath();x.moveTo(.1,.5);x.lineTo(.9,.5);x.moveTo(.5,.1);x.lineTo(.5,.9);x.moveTo(.22,.22);x.bezierCurveTo(.38,.38,.38,.62,.22,.78);x.moveTo(.78,.22);x.bezierCurveTo(.62,.38,.62,.62,.78,.78);x.stroke();circ(x,.5,.5,.4);ink(x);shine(x,.36,.3,.08,.035)}];

/* ---------- Dino eggs ---------- */
const dinoPat=[
 x=>{x.fillStyle=shade(K[0],.55);[[.4,.38,.06],[.6,.55,.08],[.42,.68,.05],[.62,.3,.04]].forEach(([a,b,r])=>{circ(x,a,b,r);x.fill()})},
 x=>{x.strokeStyle=shade(K[1],-.35);x.lineWidth=.04;x.beginPath();x.moveTo(.18,.52);[.28,.38,.48,.58,.68,.78].forEach((a,i)=>x.lineTo(a+.05,i%2?.52:.44));x.stroke()},
 x=>{x.fillStyle=shade(K[2],.55);[.3,.5,.7].forEach(b=>{x.fillRect(.15,b-.035,.7,.06)})},
 x=>{x.fillStyle='#fff';[[.38,.4],[.6,.48],[.46,.66],[.62,.3],[.34,.58]].forEach(([a,b])=>{star(x,a,b,.05,.022,5);x.fill()})},
 x=>{x.fillStyle=shade(K[4],.55);for(let i=0;i<14;i++){circ(x,.25+((i*37)%50)/100,.25+((i*53)%55)/100,.025);x.fill()}},
 x=>{x.fillStyle='#fff';[[.42,.42],[.58,.6]].forEach(([a,b])=>{heart(x,a,b,.16);x.fill()})}];
const dino=dinoPat.map((pat,i)=>x=>{egg(x,.5,.52,.92,.82);fillG(x,K[i]);ink(x);x.save();egg(x,.5,.52,.92,.82);x.clip();pat(x);x.restore();egg(x,.5,.52,.92,.82);ink(x);shine(x,.38,.3,.07,.04)});

/* ---------- Fruits ---------- */
const fruit=[
 x=>{x.beginPath();x.moveTo(.5,.28);x.bezierCurveTo(.2,.12,.02,.45,.2,.72);x.bezierCurveTo(.32,.92,.45,.88,.5,.84);x.bezierCurveTo(.55,.88,.68,.92,.8,.72);x.bezierCurveTo(.98,.45,.8,.12,.5,.28);fillG(x,K[0],.2,.9);ink(x);
  x.beginPath();x.moveTo(.5,.3);x.quadraticCurveTo(.5,.18,.56,.1);ink(x,.04);x.beginPath();x.ellipse(.64,.17,.09,.045,-.5,0,7);x.fillStyle='#3fcf5a';x.fill();ink(x,.03);shine(x,.32,.4,.07,.04)},
 x=>{x.beginPath();x.moveTo(.2,.3);x.bezierCurveTo(.12,.75,.6,.95,.88,.62);x.bezierCurveTo(.62,.78,.32,.68,.3,.28);x.closePath();fillG(x,K[1],.3,.9);ink(x);x.beginPath();x.moveTo(.2,.3);x.lineTo(.22,.18);x.lineTo(.3,.2);x.lineTo(.3,.28);x.fillStyle='#7a5a2a';x.fill();ink(x,.03)},
 x=>{x.beginPath();x.moveTo(.5,.2);x.bezierCurveTo(.38,.2,.38,.4,.32,.48);x.bezierCurveTo(.12,.7,.25,.92,.5,.9);x.bezierCurveTo(.75,.92,.88,.7,.68,.48);x.bezierCurveTo(.62,.4,.62,.2,.5,.2);fillG(x,K[2],.2,.9);ink(x);
  x.beginPath();x.moveTo(.5,.21);x.lineTo(.52,.08);ink(x,.04);x.beginPath();x.ellipse(.6,.13,.07,.035,-.4,0,7);x.fillStyle='#2a9a40';x.fill();ink(x,.025);shine(x,.4,.55,.05,.035)},
 x=>{[[.36,.4],[.62,.38],[.5,.6],[.3,.66],[.7,.64]].forEach(([a,b])=>{circ(x,a,b,.16);fillG(x,K[3],b-.16,b+.16);ink(x);star(x,a,b-.07,.04,.02,5);x.fillStyle=O;x.fill();shine(x,a-.05,b-.02,.03,.02)})},
 x=>{const p=[[.5,.86],[.4,.72],[.6,.72],[.32,.58],[.5,.58],[.68,.58],[.4,.44],[.6,.44],[.32,.3],[.5,.3],[.68,.3]];p.reverse().forEach(([a,b])=>{circ(x,a,b,.1);fillG(x,K[4],b-.1,b+.1);ink(x,.035);shine(x,a-.03,b-.03,.025,.015)});
  x.beginPath();x.moveTo(.5,.2);x.lineTo(.5,.08);ink(x,.04);x.beginPath();x.ellipse(.62,.14,.1,.05,-.3,0,7);x.fillStyle='#3fcf5a';x.fill();ink(x,.03)},
 x=>{x.beginPath();x.moveTo(.08,.28);x.lineTo(.92,.28);x.arc(.5,.28,.42,0,Math.PI);x.closePath();x.fillStyle='#3fcf5a';x.fill();ink(x);
  x.beginPath();x.moveTo(.15,.3);x.lineTo(.85,.3);x.arc(.5,.3,.35,0,Math.PI);x.closePath();fillG(x,K[5],.3,.65);
  x.fillStyle=O;[[.35,.42],[.5,.5],[.65,.42],[.44,.56],[.58,.58]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,.018,.03,0,0,7);x.fill()});x.beginPath();x.moveTo(.08,.28);x.lineTo(.92,.28);x.arc(.5,.28,.42,0,Math.PI);x.closePath();ink(x)}];

/* ---------- Masjid night (the painted Block Pop treasure tiles) ---------- */
const imgs=src=>src.map(s=>{const i=new Image();i.src=s;return i});

/* level order: fun themes mixed with Islamic ones; then it starts again */
const ORDER=['candy','fruit','dino','masjids','ball','jewel','robot','kaaba','owl','gummy','lanterns','frogs','icecream','quran','racecar','butterfly',
  'ramadan','dessert','birds','wudu','balloon','space','kue','safari','shapes','aquarium','vehicle','sadaqah','weather','dinos','mideast','flower',
  'pets','indofood','bugs','juice','shapepals','farm','masjid','school','seashell','camping','arctic','breakfast','boats','kite','desert','veg','nature'];
const DRAWN={candy,dino,jewel:jewels,fruit,ball:balls};
/* board colours: deep and calm so the tiles pop */
const BOARDS=[['#6b2f8f','#3d1660'],['#2b3a8f','#141d55'],['#1f6b5a','#0e3d33'],['#7a3a5a','#46193a'],['#3b2d93','#1d1460'],['#7a4a1f','#4a2a10'],['#1f5f8a','#0d3352'],['#5a2d8f','#2d1260']];
const THEMES=ORDER.map((id,i)=>id==='masjid'
  ?{id,src:['art/t-lantern.webp','art/t-moon.webp','art/t-palm.webp','art/t-masjid.webp','art/t-camel.webp','art/t-star.webp'],b:['#24306e','#121a45']}
  :{id,src:[0,1,2,3,4,5].map(k=>`art/crush/${id}/${k}.webp`),draw:DRAWN[id],b:BOARDS[i%BOARDS.length]});
/* pictures load only when their level is played */
function prep(T){if(!T.img&&T.src)T.img=imgs(T.src);return T.img}

const cache=new Map();
function tile(T,i,px){const k=T.id+i+'|'+px;let c=cache.get(k);if(c)return c;prep(T);
  const im=T.img&&T.img[i],ready=im&&im.complete&&im.naturalWidth;if(!ready&&!T.draw)return null;
  c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');
  if(ready)x.drawImage(im,px*.01,px*.01,px*.98,px*.98);
  else{if(im&&!im.complete)return null;x.save();x.scale(px,px);x.translate(.04,.04);x.scale(.92,.92);T.draw[i](x);x.restore()}
  if(cache.size>500)cache.clear();cache.set(k,c);return c}
window.CRUSH_THEMES={list:THEMES,tile,K,prep};
})();
