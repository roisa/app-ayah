/* Mo Games: screen time limiter, shared by the home page and every game.
   A parent picks a number of minutes a day in the home page Settings (the count starts fresh when
   the limit is set or changed). This file counts the time a
   Mo Games page is on screen (all games share one count), shows a banner when 10 and when 5 minutes
   are left, and when the time is used up sends the child back to the home page, which shows a
   "time's up" screen until the next day. A parent can add time after answering a sum.
   Saved on this device only (localStorage): moTimeLimit = minutes a day (0 or missing = off),
   moTimeDay = {d: day, used: seconds, extra: seconds added by a parent, free: 1 = no limit today,
   w10 / w5: warnings already shown}. */
(function(){
'use strict';
if(window.MoTime)return;
var SRC=(document.currentScript&&document.currentScript.getAttribute('src'))||'mo-time.js';
var IS_HOME=!/^\.\.\//.test(SRC);
var HOME=IS_HOME?'./':'../';
var KL='moTimeLimit',KD='moTimeDay',MAXMIN=600,Z=2147483600;

function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function limit(){var n=parseInt(g(KL),10);return n>0?Math.min(n,MAXMIN):0}
function day(){var o=null;try{o=JSON.parse(g(KD))}catch(e){}
  if(!o||o.d!==today()||typeof o.used!=='number')o={d:today(),used:0,extra:0,free:0,w10:0,w5:0};
  return o}
function save(o){s(KD,JSON.stringify(o))}
function allow(o){return limit()*60+(o.extra||0)}
function leftOf(o){return (!limit()||o.free)?Infinity:allow(o)-o.used}
function reflag(o){var r=leftOf(o);o.w10=r>600?0:1;o.w5=r>300?0:1}
function fire(n){try{window.dispatchEvent(new CustomEvent('motime:'+n))}catch(e){}}

/* Language: a page that has switched itself to Indonesian wins; otherwise the language picked on the
   home page (moLang), which most games share; otherwise the device language. Every page starts with
   lang="en" in its markup, so "en" there says nothing. */
function isId(){if((document.documentElement.lang||'').toLowerCase().indexOf('id')===0)return true;
  var m=g('moLang');if(m)return m==='id';return /^id/i.test(navigator.language||'')}
var TX={
 w10:['10 minutes left to play','Waktu bermain tinggal 10 menit'],
 w5:['5 minutes left to play','Waktu bermain tinggal 5 menit'],
 w5s:['Finish your game, then take a rest.','Selesaikan permainanmu, lalu istirahat ya.'],
 w10s:['Almost time for a rest.','Sebentar lagi waktunya istirahat.'],
 upT:["Time's up for today!",'Waktu bermain hari ini sudah habis!'],
 upP:['Alhamdulillah, that was fun. Time to rest your eyes. See you tomorrow, in syaa Allah!','Alhamdulillah, seru sekali. Saatnya mengistirahatkan mata. Sampai jumpa besok, in syaa Allah!'],
 upG:['Going back home…','Kembali ke beranda…'],
 par:['For parents','Untuk orang tua'],
 gT:['Parents only','Khusus orang tua'],
 gQ:['What is {a} × {b}?','Berapa {a} × {b}?'],
 ok:['OK','OK'],cancel:['Cancel','Batal'],
 addT:['Add play time','Tambah waktu bermain'],
 a15:['+15 minutes','+15 menit'],a30:['+30 minutes','+30 menit'],
 free:['No limit today','Tanpa batas hari ini'],
 ans:['Answer','Jawaban']};
function t(k){return TX[k][isId()?1:0]}

/* ---------- look ---------- */
var CSS='.mot,.mot *{box-sizing:border-box}'+
'.mot{font-family:"Baloo 2","Fredoka","Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;color:#2e1c0a;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'+
'.mot-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:'+Z+';transform:translate(-50%,-160%);width:max-content;max-width:min(92vw,440px);display:flex;align-items:center;gap:12px;padding:10px 18px 10px 12px;border-radius:999px;background:#fff8ee;border:3px solid #ff6a00;box-shadow:0 10px 28px rgba(0,0,0,.28);pointer-events:none;transition:transform .5s cubic-bezier(.2,1.3,.4,1)}'+
'.mot-toast.on{transform:translate(-50%,0)}'+
'.mot-toast svg{flex:none;width:44px;height:44px}'+
'.mot-toast b{display:block;font-size:18px;font-weight:800;line-height:1.15}'+
'.mot-toast small{display:block;font-size:14px;font-weight:700;line-height:1.2;color:#6b4a28;margin-top:2px}'+
'.mot-lock{position:fixed;inset:0;z-index:'+(Z+1)+';display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#00aa0c,#058f38 55%,#0b6f52);overflow:auto;touch-action:none}'+
'.mot-card{width:min(100%,430px);padding:26px 22px 20px;border-radius:32px;background:#fff8ee;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35)}'+
'.mot-card svg.big{width:112px;height:112px;margin:0 auto 6px;display:block}'+
'.mot-card h2{margin:0 0 8px;font-size:27px;font-weight:800;line-height:1.12;color:#00780a}'+
'.mot-card p{margin:0 0 18px;font-size:17.5px;font-weight:700;line-height:1.35;color:#3d2a12}'+
'.mot-btn{appearance:none;-webkit-appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:17px;padding:12px 18px;border-radius:999px;background:#ff6a00;color:#fff;box-shadow:0 4px 0 #b94a00;min-height:48px}'+
'.mot-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #b94a00}'+
'.mot-btn.q{background:#fff;color:#3d2a12;box-shadow:0 0 0 2px rgba(90,55,15,.25);font-size:15.5px;min-height:44px;padding:9px 16px}'+
'.mot-btn.g{background:#00aa0c;box-shadow:0 4px 0 #00700a}'+
'.mot-gate{position:fixed;inset:0;z-index:'+(Z+2)+';display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(20,12,4,.62)}'+
'.mot-gate .mot-card{width:min(100%,360px);padding:22px 20px 18px}'+
'.mot-gate h2{font-size:22px;color:#8a4a00}'+
'.mot-gate p{margin-bottom:12px;font-size:20px;font-weight:800}'+
'.mot-gate input{width:130px;margin:0 auto 14px;display:block;padding:10px;border-radius:16px;border:3px solid #c9b79e;background:#fff;font:inherit;font-size:24px;font-weight:800;text-align:center;color:#2e1c0a;-webkit-user-select:text;user-select:text}'+
'.mot-gate input:focus{outline:0;border-color:#00aa0c}'+
'.mot-gate .bad{animation:motShake .35s}'+
'.mot-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}'+
'.mot-col{display:flex;flex-direction:column;gap:10px}'+
'@keyframes motShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
'@media (max-height:460px){.mot-card svg.big{width:64px;height:64px}.mot-card h2{font-size:22px}.mot-card p{font-size:15.5px;margin-bottom:12px}.mot-card{padding:16px 18px 14px}}';
var cssDone=false;
function css(){if(cssDone)return;cssDone=true;var e=document.createElement('style');e.textContent=CSS;(document.head||document.documentElement).appendChild(e)}
var CLOCK='<circle cx="32" cy="34" r="24" fill="#fff" stroke="#ff6a00" stroke-width="6"/><path d="M32 20v15l9 6" fill="none" stroke="#00aa0c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 13l8-7M53 13l-8-7" stroke="#ff6a00" stroke-width="6" stroke-linecap="round"/>';
function svg(cls){return '<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 64 64" aria-hidden="true">'+CLOCK+'</svg>'}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function root(){return document.body||document.documentElement}

/* ---------- sound: a soft two-note chime ---------- */
var AC=null;
function chime(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=AC||new C();if(AC.state==='suspended')AC.resume();
  var n=AC.currentTime+.02;[[784,0],[1047,.18],[1319,.36]].forEach(function(p){var o=AC.createOscillator(),v=AC.createGain();o.type='sine';o.frequency.value=p[0];
    v.gain.setValueAtTime(.0001,n+p[1]);v.gain.exponentialRampToValueAtTime(.22,n+p[1]+.03);v.gain.exponentialRampToValueAtTime(.0001,n+p[1]+.7);
    o.connect(v);v.connect(AC.destination);o.start(n+p[1]);o.stop(n+p[1]+.75)})}catch(e){}}

/* ---------- warning banner ---------- */
var toastEl=null,toastT=0;
function toast(min){css();if(toastEl)toastEl.remove();
  toastEl=el('div','mot mot-toast',svg()+'<span><b>'+t(min===10?'w10':'w5')+'</b><small>'+t(min===10?'w10s':'w5s')+'</small></span>');
  toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');root().appendChild(toastEl);
  requestAnimationFrame(function(){requestAnimationFrame(function(){if(toastEl)toastEl.classList.add('on')})});
  chime();clearTimeout(toastT);toastT=setTimeout(function(){if(!toastEl)return;toastEl.classList.remove('on');var e=toastEl;setTimeout(function(){e.remove();if(toastEl===e)toastEl=null},600)},7000)}

/* ---------- parent check: a sum a small child cannot do ---------- */
function gate(done){css();var a,b,g2=el('div','mot mot-gate');
  function ask(){a=6+Math.floor(Math.random()*4);b=6+Math.floor(Math.random()*4);q.textContent=t('gQ').replace('{a}',a).replace('{b}',b);inp.value=''}
  var card=el('div','mot-card','<h2>'+t('gT')+'</h2>');var q=el('p');
  var inp=el('input');inp.type='text';inp.inputMode='numeric';inp.autocomplete='off';inp.maxLength=3;inp.setAttribute('aria-label',t('ans'));
  var row=el('div','mot-row'),ok=el('button','mot-btn g',t('ok')),no=el('button','mot-btn q',t('cancel'));ok.type=no.type='button';
  row.appendChild(no);row.appendChild(ok);card.appendChild(q);card.appendChild(inp);card.appendChild(row);g2.appendChild(card);
  function close(){g2.remove()}
  function check(){if(parseInt(inp.value,10)===a*b){close();done()}else{card.classList.remove('bad');void card.offsetWidth;card.classList.add('bad');ask();inp.focus()}}
  ok.onclick=check;no.onclick=close;inp.onkeydown=function(e){if(e.key==='Enter')check();e.stopPropagation()};
  g2.addEventListener('pointerdown',function(e){e.stopPropagation()});
  ask();root().appendChild(g2);setTimeout(function(){try{inp.focus()}catch(e){}},60)}

/* ---------- time's up ---------- */
var lockEl=null,locked=false;
function block(e){e.stopPropagation()}
function lock(quiet){if(locked)return;locked=true;css();
  if(toastEl){toastEl.remove();toastEl=null}
  lockEl=el('div','mot mot-lock');lockEl.setAttribute('role','alertdialog');lockEl.setAttribute('aria-modal','true');
  ['pointerdown','pointerup','click','touchstart','touchend','mousedown','keydown','keyup','wheel'].forEach(function(n){lockEl.addEventListener(n,block)});
  var card=el('div','mot-card',svg('big')+'<h2>'+t('upT')+'</h2><p>'+t('upP')+'</p>');lockEl.appendChild(card);
  if(IS_HOME){var b=el('button','mot-btn q',t('par'));b.type='button';b.onclick=function(){gate(parentPanel)};card.appendChild(b)}
  else{card.appendChild(el('p',null,t('upG')));setTimeout(function(){try{location.replace(HOME)}catch(e){location.href=HOME}},3200)}
  root().appendChild(lockEl);if(!quiet){chime();fire('lock')}}
/* the home page calls this after its language button is used */
function relang(){if(locked&&IS_HOME&&lockEl){lockEl.remove();lockEl=null;locked=false;lock(true)}}
function unlock(){if(!locked)return;locked=false;if(lockEl){lockEl.remove();lockEl=null}fire('unlock')}
function parentPanel(){css();var p=el('div','mot mot-gate'),card=el('div','mot-card','<h2>'+t('addT')+'</h2>'),col=el('div','mot-col');
  function btn(k,cls,fn){var b=el('button','mot-btn '+cls,t(k));b.type='button';b.onclick=function(){p.remove();fn()};col.appendChild(b)}
  btn('a15','g',function(){addTime(15)});btn('a30','g',function(){addTime(30)});btn('free','',function(){freeToday()});btn('cancel','q',function(){});
  card.appendChild(col);p.appendChild(card);root().appendChild(p)}

/* ---------- changes ---------- */
function refresh(){if(leftOf(day())>0)unlock();else if(limit())lock();fire('change')}
function setLimit(min){min=parseInt(min,10);min=min>0?Math.min(min,MAXMIN):0;s(KL,String(min));var o=day();o.used=0;o.free=0;o.extra=0;reflag(o);save(o);refresh()}
function addTime(min){var o=day();if(o.used>allow(o))o.used=allow(o);o.extra=(o.extra||0)+min*60;reflag(o);save(o);refresh()}
function freeToday(){var o=day();o.free=1;save(o);refresh()}
function state(){var o=day(),l=limit(),r=leftOf(o);return {limit:l,used:Math.round(o.used),left:r===Infinity?null:Math.max(0,Math.round(r)),free:!!o.free,locked:locked}}

/* ---------- the clock: counts only while the page is on screen ---------- */
var last=Date.now();
function tick(){var now=Date.now(),dt=Math.min((now-last)/1000,5);last=now;
  if(document.visibilityState==='hidden'||dt<=0)return;
  if(!limit()){if(locked)unlock();return}
  var o=day();if(o.free){if(locked)unlock();return}
  if(leftOf(o)<=0){lock();return}
  if(locked)unlock();
  o.used+=dt;var r=leftOf(o),A=allow(o);
  if(r<=300){if(!o.w5){o.w5=1;o.w10=1;if(A>300&&r>20)toast(5)}}
  else if(r<=600){if(!o.w10){o.w10=1;if(A>600)toast(10)}}
  save(o);if(r<=0)lock();fire('tick')}
document.addEventListener('visibilitychange',function(){last=Date.now()});
window.addEventListener('pageshow',function(){last=Date.now();start()});
function start(){if(limit()){var o=day();if(!o.free&&leftOf(o)<=0)lock()}}

window.MoTime={relang:relang,limit:limit,setLimit:setLimit,addTime:addTime,state:state,gate:gate,max:MAXMIN};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
setInterval(tick,1000);
})();
