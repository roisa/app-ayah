/* Mo Games: a Home button and a Main menu button for every game and sub game page.
   - Home (the orange game controller): back to the Mo Games home page.
   - Main menu (the green squares): back to this game's own first screen (for a sub game, back to the game it belongs to).
   Both ask "are you sure?" first, because leaving in the middle of a level loses it.
   NO DOUBLES: a button is only shown when the screen does not already offer the same thing.
   Many games have their own home, back or menu button, and their first screen usually has a link to
   Mo Games, so on most screens only one of the two is shown, and often neither. See need() below.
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
/* What a game's own buttons do, where it cannot be told from the page.
   {see: selector, is:'hub'}   that button of the game goes to Mo Games, so Home is not needed while it shows
   {see: selector, hide:'m'}   while this is on screen the player is at the game's first screen: no Main menu
   {see: selector, hide:'hm'}  both are already there */
var MINI=[{see:'#back',is:'hub'},{see:'.ov.on',hide:'m'}];
var RULE={
 'MoBeeGarden':MINI,'MoBumperCars':MINI,'MoHungryFish':MINI,'MoKiteFight':MINI,'MoMarble':MINI,'MoPaintRace':MINI,'MoTag':MINI,
 'MoSnake':[{see:'#homeB',is:'hub'},{see:'#start.on',hide:'m'}],
 'MoBilliards':[{see:'#menu.on',hide:'hm'}],            /* on its menu the house goes to Mo Games; in play it goes to the menu */
 'MoPuzzle':[{see:'#sHome.on',hide:'m'}]
};
var Z=2147483000,SZ=40,GAP=6,PAD=6,N=2;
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
/* Mo Games is shown as a game controller, never as a house: many games use a house for their own menu */
var HOUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 6.6h9.6a5.2 5.2 0 0 1 5.1 4.2l.9 4.7a2.7 2.7 0 0 1-4.6 2.4l-1.9-1.9H7.7l-1.9 1.9a2.7 2.7 0 0 1-4.6-2.4l.9-4.7a5.2 5.2 0 0 1 5.1-4.2Z" fill="#fff"/><path d="M7.9 9.3v4.4M5.7 11.5h4.4" stroke="#ff6a00" stroke-width="1.9" stroke-linecap="round"/><circle cx="15.4" cy="12.7" r="1.25" fill="#ff6a00"/><circle cx="18.1" cy="10.4" r="1.25" fill="#ff6a00"/></svg>';
var GRID='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="3.4" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="13.2" y="3.4" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="3.4" y="13.2" width="7.4" height="7.4" rx="2.2" fill="#fff"/><rect x="13.2" y="13.2" width="7.4" height="7.4" rx="2.2" fill="#fff"/></svg>';

var box=null,slot=null,bH=null,bM=null;
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function stop(e){e.stopPropagation()}
function ask(kind){if(document.querySelector('._mgAsk'))return;var home=kind==='home';
  var w=el('div','_mgAsk'),c=el('div','_mgCard','<div class="ic" style="background:'+(home?'#ff6a00':'#00aa0c')+'">'+(home?HOUSE:GRID)+'</div><h2>'+t(home?'qHome':'qMenu')+'</h2><p>'+t('note')+'</p>');
  var row=el('div','row'),no=el('button','no',t('no')),yes=el('button','yes',t('yes'));no.type=yes.type='button';row.appendChild(yes);row.appendChild(no);c.appendChild(row);w.appendChild(c);
  ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup','wheel'].forEach(function(n){w.addEventListener(n,stop)});
  no.onclick=function(){w.remove()};w.addEventListener('click',function(e){if(e.target===w)w.remove()});
  yes.onclick=function(){var to=home?HUB:(MENU||location.pathname);try{location.href=to}catch(e){location.reload()}};
  (document.body||document.documentElement).appendChild(w)}

/* ---------- which of the two are needed on this screen ---------- */
var HUBP=new URL(HUB,location.href).pathname,MENUP=MENU?new URL(MENU,location.href).pathname:null;
function onScreen(e){if(box&&box.contains(e))return false;if(e.closest('._mgAsk,.mot'))return false;var r=e.getBoundingClientRect();return r.width>=6&&r.height>=6&&r.right>0&&r.bottom>0&&r.left<vw()&&r.top<vh()&&shown(e)}
function anyOn(sel){try{var l=document.querySelectorAll(sel);for(var i=0;i<l.length;i++)if(onScreen(l[i]))return true}catch(e){}return false}
function goesTo(a,path){try{return new URL(a.getAttribute('href'),location.href).pathname.replace(/index\.html$/,'')===path}catch(e){return false}}
var LAB=/^(home|menu|main menu|back|beranda|kembali|change game|ganti game|finish|close|tutup|quit|exit|keluar)\b/i;
/* a button of the game's own that takes the player back: by its label, else by its text, class or id */
function ownNav(e){var lab=(e.getAttribute('aria-label')||e.title||'').trim();if(lab)return LAB.test(lab);
  var txt=(e.textContent||'').trim();if(txt&&txt.length<=18&&(/^(\uD83C\uDFE0|\u2630|\u2039|\u2190|\u276E|\u2715|\u2716|\u00D7)/.test(txt)||LAB.test(txt)))return true;
  var c=typeof e.className==='string'?' '+e.className+' ':'';if(/ (back|home|menu) /.test(c))return true;
  return /(?:Home|Back|[mM]enuBtn)$/.test(e.id||'')}
function need(){var hideH=false,hideM=anyOn('#splash.on'),rules=RULE[GAME]||[],hubSel=[],i;   /* a "tap to start" splash is the first screen */
  for(i=0;i<rules.length;i++){var r=rules[i],on=anyOn(r.see);if(r.is==='hub'){hubSel.push(r.see);if(on)hideH=true}else if(on){if(r.hide.indexOf('h')>=0)hideH=true;if(r.hide.indexOf('m')>=0)hideM=true}}
  var as=document.querySelectorAll('a[href]');
  for(i=0;i<as.length;i++){if(!onScreen(as[i]))continue;if(goesTo(as[i],HUBP)){hideH=true;hideM=true}else if(MENUP&&goesTo(as[i],MENUP))hideM=true}
  if(!hideM){var bs=document.querySelectorAll('button,a,[role=button]');
    for(i=0;i<bs.length&&!hideM;i++){var e=bs[i],skip=false;for(var k=0;k<hubSel.length;k++){try{if(e.matches(hubSel[k]))skip=true}catch(x){}}if(!skip&&onScreen(e)&&ownNav(e))hideM=true}}
  return {h:!hideH,m:!hideM}}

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
function make(side,y){var W=vw();return {side:side,x:side==='L'?PAD+safe('L'):W-PAD-SZ-safe('R'),y:Math.round(y),w:SZ,h:N*SZ+(N-1)*GAP}}
function fixed(f){var W=vw(),H=vh(),h=N*SZ+(N-1)*GAP;if(f.row){var x=f.x<0?W+f.x-h:f.x;return {row:1,x:Math.max(PAD,Math.min(W-h-PAD,x)),y:f.y,w:h,h:SZ}}return make(f.side,Math.min(H-h-PAD,Math.max(PAD,H*f.top)))}
function pick(){var H=vh(),W=vw(),fix=SPOT[GAME],bs=blockers(),h=N*SZ+(N-1)*GAP;
  var f=fix&&(W>H?fix.l:fix.p);if(f){var s=fixed(f);if(!hits(s,bs))return s}
  if(slot&&!slot.row&&!hits(slot,bs)&&slot.y+h<=H-PAD&&slot.x+SZ<=W)return make(slot.side,slot.y);          /* stay put while the spot is still free */
  var sides=['L','R'];for(var k=0;k<2;k++)for(var y=PAD+2;y+h<=H*.8;y+=23){var c=make(sides[k],y);if(!hits(c,bs))return c}
  return make('L',H*.4)}
function place(){if(!box)return;var n=need();bH.style.display=n.h?'':'none';bM.style.display=n.m?'':'none';N=(n.h?1:0)+(n.m?1:0);if(!N){box.style.display='none';return}box.style.display='';var s=pick();slot=s;box.style.flexDirection=s.row?'row':'column';box.style.transform='translate('+s.x+'px,'+s.y+'px)'}

function build(){if(box)return;var st=el('style');st.textContent=CSS+':root{--mon-sl:env(safe-area-inset-left,0px);--mon-sr:env(safe-area-inset-right,0px)}';(document.head||document.documentElement).appendChild(st);
  box=el('div','_mgNav');box.setAttribute('role','navigation');
  var h=el('button','h',HOUSE),m=el('button','m',GRID);h.type=m.type='button';h.setAttribute('aria-label',t('home'));m.setAttribute('aria-label',t('menu'));h.title=t('home');m.title=t('menu');
  h.onclick=function(){ask('home')};m.onclick=function(){ask('menu')};
  ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup','click'].forEach(function(n){box.addEventListener(n,stop)});
  bH=h;bM=m;box.appendChild(h);box.appendChild(m);box.style.display='none';document.body.appendChild(box);place();
  setInterval(place,900);var soon=function(){setTimeout(place,180);setTimeout(place,600)};addEventListener('click',soon,true);addEventListener('pointerup',soon,true);addEventListener('resize',function(){setTimeout(place,80)});addEventListener('orientationchange',function(){setTimeout(place,300)})}
if(document.body)setTimeout(build,350);else document.addEventListener('DOMContentLoaded',function(){setTimeout(build,350)});
})();
