/* Mo Games: two small buttons on every game and sub game page.
   - Home: back to the Mo Games home page.
   - Main menu: back to this game's own first screen (for a sub game, back to the game it belongs to).
   Both ask "are you sure?" first, because leaving in the middle of a level loses it.
   Every game lays out its screen differently, so the pair is not pinned to one corner: it stands in
   the first free spot down the left edge (then the right edge) that does not cover one of the game's
   own buttons, and moves if a game button later appears underneath it. A game whose buttons are
   painted on a canvas (which this file cannot see) gets a fixed spot in SPOT below. */
(function(){
'use strict';
if(window.MoNav)return;window.MoNav=true;
var SRC=(document.currentScript&&document.currentScript.getAttribute('src'))||'../mo-nav.js';
var UP=(SRC.match(/^((?:\.\.\/)+)/)||['','../'])[1],SUB=UP.length>3;      /* '../' in a game, '../../' in a sub game */
var HUB=UP,MENU=SUB?'../':null;
var GAME=(function(){var p=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean);return SUB?p.slice(-2).join('/'):p[p.length-1]||''})();
/* p: upright screen, l: sideways screen (leave one out to let the pair find its own spot there).
   {side:'L'|'R', top: share of the screen height where the pair starts}  stacked on an edge, or
   {row:1, x: pixels from the left (negative: from the right), y: pixels from the top}  side by side. */
var SPOT={
 'MoBilliards':{p:{row:1,x:152,y:6}},                 /* upright: beside its own three buttons, clear of the corner pocket */
 'MoStack':{p:{side:'L',top:.17},l:{side:'L',top:.3}}, /* below the hearts and the gift counter */
 'MoFishing':{p:{side:'R',top:.008},l:{side:'R',top:.02}}
};
var Z=2147483000,SZ=40,GAP=6,PAD=6;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function isId(){if((document.documentElement.lang||'').toLowerCase().indexOf('id')===0)return true;var m=g('moLang');if(m)return m==='id';return /^id/i.test(navigator.language||'')}
var TX={home:['Mo Games home','Beranda Mo Games'],menu:['Main menu','Menu utama'],
 qHome:['Go back to Mo Games?','Kembali ke Mo Games?'],qMenu:['Go back to the main menu?','Kembali ke menu utama?'],
 note:['This game will stop here.','Permainan ini akan berhenti di sini.'],yes:['Yes, go','Ya, kembali'],no:['Keep playing','Lanjut main']};
function t(k){return TX[k][isId()?1:0]}

var CSS='._mgNav,._mgNav *{box-sizing:border-box}'+
'._mgNav{position:fixed;z-index:'+Z+';left:0;top:0;display:flex;flex-direction:column;gap:'+GAP+'px;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:manipulation;transition:transform .25s ease,opacity .2s}'+
'._mgNav button{appearance:none;-webkit-appearance:none;width:'+SZ+'px;height:'+SZ+'px;margin:0;padding:0;border-radius:50%;border:2.5px solid #fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 3px 0 rgba(0,0,0,.28),0 5px 10px rgba(0,0,0,.2);font:inherit}'+
'._mgNav button:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.28)}'+
'._mgNav .h{background:radial-gradient(circle at 34% 26%,#ffd0a0,#ff6a00 60%,#d95400)}'+
'._mgNav .m{background:radial-gradient(circle at 34% 26%,#a8f0a0,#00aa0c 60%,#00820a)}'+
'._mgNav svg{width:22px;height:22px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}'+
'._mgAsk{position:fixed;inset:0;z-index:'+(Z+1)+';display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(20,14,6,.55);font-family:"Baloo 2","Fredoka","Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent}'+
'._mgCard{width:min(100%,340px);padding:20px 18px 16px;border-radius:28px;background:#fff8ee;color:#2e1c0a;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.4)}'+
'._mgCard .ic{width:64px;height:64px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;border:3px solid #fff;box-shadow:0 4px 0 rgba(0,0,0,.18)}'+
'._mgCard .ic svg{width:36px;height:36px}'+
'._mgCard h2{margin:0 0 4px;font-size:23px;font-weight:800;line-height:1.15}'+
'._mgCard p{margin:0 0 14px;font-size:16px;font-weight:700;color:#6b4a28}'+
'._mgCard .row{display:flex;gap:10px}'+
'._mgCard button{flex:1;appearance:none;-webkit-appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:17px;min-height:50px;padding:10px 8px;border-radius:999px}'+
'._mgCard .no{background:#00aa0c;color:#fff;box-shadow:0 4px 0 #00700a}'+
'._mgCard .yes{background:#fff;color:#3d2a12;box-shadow:0 0 0 2px rgba(90,55,15,.25)}'+
'._mgCard button:active{transform:translateY(2px)}';
var HOUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 2.6 11.4a1 1 0 0 0 .66 1.76H4.6V19a1.6 1.6 0 0 0 1.6 1.6h3.5v-5.2h4.6v5.2h3.5a1.6 1.6 0 0 0 1.6-1.6v-5.84h1.34a1 1 0 0 0 .66-1.76Z" fill="#fff"/></svg>';
var GRID='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="3.4" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="13.2" y="3.4" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="3.4" y="13.2" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="13.2" y="13.2" width="7.4" height="7.4" rx="2.2" fill="#fff"/></svg>';

var box=null,slot=null;
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function stop(e){e.stopPropagation()}
function ask(kind){if(document.querySelector('._mgAsk'))return;var home=kind==='home';
  var w=el('div','_mgAsk'),c=el('div','_mgCard','<div class="ic" style="background:'+(home?'#ff6a00':'#00aa0c')+'">'+(home?HOUSE:GRID)+'</div><h2>'+t(home?'qHome':'qMenu')+'</h2><p>'+t('note')+'</p>');
  var row=el('div','row'),no=el('button','no',t('no')),yes=el('button','yes',t('yes'));no.type=yes.type='button';row.appendChild(yes);row.appendChild(no);c.appendChild(row);w.appendChild(c);
  ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup','wheel'].forEach(function(n){w.addEventListener(n,stop)});
  no.onclick=function(){w.remove()};w.addEventListener('click',function(e){if(e.target===w)w.remove()});
  yes.onclick=function(){var to=home?HUB:(MENU||location.pathname);try{location.href=to}catch(e){location.reload()}};
  (document.body||document.documentElement).appendChild(w)}

/* ---------- finding a free spot ---------- */
function vw(){return document.documentElement.clientWidth||innerWidth}
function vh(){return innerHeight}
function shown(e){try{if(e.checkVisibility)return e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})}catch(x){}var cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.05}
function blockers(){var out=[],W=vw(),H=vh(),all=document.querySelectorAll('a[href],button,input,select,textarea,label,[role=button],[onclick],[tabindex]');
  for(var i=0;i<all.length;i++){var e=all[i];if(box&&box.contains(e))continue;if(e.closest('._mgAsk,.mot'))continue;var r=e.getBoundingClientRect();
    if(r.width<6||r.height<6||r.right<=0||r.bottom<=0||r.left>=W||r.top>=H)continue;if(r.width*r.height>W*H*.4)continue;if(!shown(e))continue;out.push(r)}
  return out}
function hits(s,bs){for(var i=0;i<bs.length;i++){var r=bs[i];if(!(s.x+s.w+4<=r.left||s.x-4>=r.right||s.y+s.h+4<=r.top||s.y-4>=r.bottom))return true}return false}
function safe(side){try{var v=getComputedStyle(document.documentElement).getPropertyValue(side==='L'?'--mon-sl':'--mon-sr');return parseFloat(v)||0}catch(e){return 0}}
function make(side,y){var W=vw();return {side:side,x:side==='L'?PAD+safe('L'):W-PAD-SZ-safe('R'),y:Math.round(y),w:SZ,h:SZ*2+GAP}}
function fixed(f){var W=vw(),H=vh(),h=SZ*2+GAP;if(f.row){var x=f.x<0?W+f.x-h:f.x;return {row:1,x:Math.max(PAD,Math.min(W-h-PAD,x)),y:f.y,w:h,h:SZ}}return make(f.side,Math.min(H-h-PAD,Math.max(PAD,H*f.top)))}
function pick(){var H=vh(),W=vw(),fix=SPOT[GAME],bs=blockers(),h=SZ*2+GAP;
  var f=fix&&(W>H?fix.l:fix.p);if(f){var s=fixed(f);if(!hits(s,bs))return s}
  if(slot&&!slot.row&&!hits(slot,bs)&&slot.y+h<=H-PAD&&slot.x+SZ<=W)return make(slot.side,slot.y);          /* stay put while the spot is still free */
  var sides=['L','R'];for(var k=0;k<2;k++)for(var y=PAD+2;y+h<=H*.8;y+=23){var c=make(sides[k],y);if(!hits(c,bs))return c}
  return make('L',H*.4)}
function place(){if(!box)return;var s=pick();slot=s;box.style.flexDirection=s.row?'row':'column';box.style.transform='translate('+s.x+'px,'+s.y+'px)'}

function build(){if(box)return;var st=el('style');st.textContent=CSS+':root{--mon-sl:env(safe-area-inset-left,0px);--mon-sr:env(safe-area-inset-right,0px)}';(document.head||document.documentElement).appendChild(st);
  box=el('div','_mgNav');box.setAttribute('role','navigation');
  var h=el('button','h',HOUSE),m=el('button','m',GRID);h.type=m.type='button';h.setAttribute('aria-label',t('home'));m.setAttribute('aria-label',t('menu'));h.title=t('home');m.title=t('menu');
  h.onclick=function(){ask('home')};m.onclick=function(){ask('menu')};
  ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(function(n){box.addEventListener(n,stop)});
  box.appendChild(h);box.appendChild(m);document.body.appendChild(box);place();
  setInterval(place,1200);addEventListener('resize',function(){setTimeout(place,80)});addEventListener('orientationchange',function(){setTimeout(place,300)})}
if(document.body)setTimeout(build,350);else document.addEventListener('DOMContentLoaded',function(){setTimeout(build,350)});
})();
