/* mo-store.js: the "Unlock all games" purchase. App only.
   On the website this file does nothing: every game stays open, as before.
   Inside the iOS app (the native side adds the message handler "moStore", see ios/MoStore.swift) it:
   - keeps the games in FREE open and puts a lock on the others,
   - asks a parent the typed multiplication question, then shows the purchase card,
   - talks to the App Store through the handler: {cmd:'state'|'buy'|'restore'}.
   The native side answers with  MoStore.set({owned:true|false, price:'$4.99'})  and  MoStore.fail('cancel'|'pending'|text).
   To try it in a browser: add ?store=demo to the home page address (no real purchase; "buy" just opens the games). */
(function(){
'use strict';
var FREE=['BabyMoMusic','MoColorAndDraw','MoStack','SnakesAndLadders','MoSnake'];
var PRIVACY='privacy/',TERMS='https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
var bridge=null;try{bridge=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.moStore||null}catch(e){}
var q=new URLSearchParams(location.search),demo=q.get('store')==='demo';
if(!bridge&&!demo)return;

var owned=false,price=demo?(q.get('price')||'$4.99'):'',busy=false,sheet=null,msg='';
try{owned=localStorage.getItem('moUnlocked')==='1'}catch(e){}
if(demo&&q.get('owned')==='0')owned=false;
function id(){return (document.documentElement.lang||'en').slice(0,2)==='id'}
var TX={
 title:['Unlock all games','Buka semua game'],
 lead:['5 games are free. One purchase opens the other {n} games.','5 game gratis. Satu kali beli membuka {n} game lainnya.'],
 p1:['Pay once, yours forever','Bayar sekali, milikmu selamanya'],
 p2:['No ads, no subscription','Tanpa iklan, tanpa langganan'],
 p3:['Works with Family Sharing','Bisa dengan Keluarga Berbagi'],
 buy:['Unlock for {p}','Buka seharga {p}'],buy0:['Unlock all games','Buka semua game'],
 wait:['Loading the price…','Memuat harga…'],
 restore:['Restore purchase','Pulihkan pembelian'],later:['Not now','Nanti saja'],
 privacy:['Privacy Policy','Kebijakan Privasi'],terms:['Terms of Use','Ketentuan Penggunaan'],
 gT:['For parents','Untuk orang tua'],gP:['Answer the question to see the purchase.','Jawab soal ini untuk melihat pembelian.'],
 done:['Alhamdulillah! All games are open.','Alhamdulillah! Semua game sudah terbuka.'],
 none:['No earlier purchase was found for this Apple Account.','Tidak ada pembelian sebelumnya untuk Akun Apple ini.'],
 pending:['The purchase is waiting for approval.','Pembelian menunggu persetujuan.'],
 err:['The purchase did not go through. Please try again.','Pembelian belum berhasil. Silakan coba lagi.'],
 lock:['Locked. For parents: unlock all games','Terkunci. Untuk orang tua: buka semua game'],
 set:['Unlock all games','Buka semua game'],setOk:['All games are unlocked','Semua game sudah terbuka'],
 free:['Free','Gratis']};
function t(k){return TX[k][id()?1:0]}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function send(cmd){
  if(bridge){try{bridge.postMessage({cmd:cmd})}catch(e){}return}
  /* browser demo: pretend the App Store answered */
  if(cmd==='buy')setTimeout(function(){api.set({owned:true})},700);
  if(cmd==='restore')setTimeout(function(){busy=false;msg=t('none');draw()},700)}

var css=document.createElement('style');css.textContent=
'._msLk{position:absolute;left:8%;top:8%;width:22%;max-width:64px;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:rgba(255,248,238,.92);box-shadow:0 3px 0 rgba(120,60,0,.28),0 6px 14px rgba(60,30,0,.3);z-index:3;pointer-events:none}'+
'._msLk svg{width:56%;height:56%;fill:#ff6a00}'+
'.gl ._msLk{width:34%;left:6%;top:6%}'+
'._msFr{position:absolute;left:7%;top:7%;padding:.2em .7em;border-radius:99px;background:#00aa0c;color:#fff8ee;font:700 13px/1.4 Fredoka,system-ui,sans-serif;box-shadow:0 3px 0 rgba(0,70,5,.35);z-index:3;pointer-events:none}'+
'._msS{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:rgba(30,16,4,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto;font-family:Fredoka,system-ui,sans-serif}'+
'._msC{position:relative;width:min(400px,100%);margin:auto;border-radius:30px;background:#fff8ee;color:#2e1c0a;text-align:center;padding:0 20px 16px;box-shadow:0 8px 0 rgba(150,80,0,.35),0 24px 50px rgba(0,0,0,.4);border:4px solid #fff}'+
'._msH{margin:0 -20px;border-radius:26px 26px 0 0;height:150px;background:linear-gradient(160deg,#ffb23a,#ff6a00);position:relative;overflow:hidden}'+
'._msH:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,1,.55),transparent 45%),radial-gradient(circle at 85% 80%,rgba(0,170,12,.5),transparent 50%)}'+
'._msH img{position:absolute;left:50%;bottom:-8px;height:150px;transform:translateX(-50%);filter:drop-shadow(0 6px 8px rgba(80,30,0,.35))}'+
'._msC h2{margin:14px 0 4px;font-size:27px;line-height:1.1;font-weight:700;color:#c14a00}'+
'._msC p{margin:0 auto;font-size:16px;line-height:1.35;max-width:32ch}'+
'._msC ul{list-style:none;margin:12px auto 0;padding:0;display:grid;gap:6px;text-align:left;width:max-content;max-width:100%;font-size:16px;font-weight:500}'+
'._msC li{display:flex;gap:8px;align-items:center}._msC li:before{content:"";flex:none;width:22px;height:22px;border-radius:50%;background:#00aa0c url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M6 12.5l4 4 8-9\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'3.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") center/70% no-repeat}'+
'._msB{display:block;width:100%;margin-top:14px;min-height:58px;border:0;border-radius:20px;background:#00aa0c;color:#fff;font:700 21px/1.1 Fredoka,system-ui,sans-serif;box-shadow:0 5px 0 #007a09;cursor:pointer;padding:8px 12px}'+
'._msB:active{transform:translateY(3px);box-shadow:0 2px 0 #007a09}._msB:disabled{opacity:.6;cursor:default}'+
'._msR{display:flex;gap:8px;margin-top:10px}._msR button{flex:1;min-height:46px;border-radius:16px;border:2px solid #f0d9b4;background:#fff;color:#6b3d00;font:600 15px/1.1 Fredoka,system-ui,sans-serif;cursor:pointer;padding:4px 8px}'+
'._msM{min-height:1.3em;margin-top:8px;font-size:14.5px;font-weight:600;color:#b5370b}'+
'._msF{margin-top:4px;font-size:13px}._msF a{color:#6b4a22;text-decoration:underline;margin:0 6px}'+
'._msT{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482001;background:#00aa0c;color:#fff;font:700 17px/1.2 Fredoka,system-ui,sans-serif;padding:12px 20px;border-radius:99px;box-shadow:0 5px 0 #007a09;text-align:center;max-width:90vw}'+
'@media (max-height:620px){._msH{height:96px}._msH img{height:100px}._msC h2{font-size:23px;margin-top:10px}._msC ul{display:none}}';
document.head.appendChild(css);

var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 5a3 3 0 0 1 6 0v3H9V7Zm3 6.5a1.6 1.6 0 0 1 .9 2.9V18h-1.8v-1.6a1.6 1.6 0 0 1 .9-2.9Z"/></svg>';
function folder(a){var h=a.getAttribute('href')||'';var m=/^([A-Za-z]+)\/$/.exec(h);return m?m[1]:''}
function games(){return [].filter.call(document.querySelectorAll('a[href]'),function(a){return folder(a)&&/^(Mo|Baby|Nur|Snakes)/.test(folder(a))})}
function isLocked(a){return !owned&&FREE.indexOf(folder(a))<0}
function count(){var s={};games().forEach(function(a){s[folder(a)]=1});return Object.keys(s).length}
function paint(){
  games().forEach(function(a){var box=a.querySelector('.cim,.gi'),lk=a.querySelector('._msLk'),fr=a.querySelector('._msFr'),L=isLocked(a);
    a.classList.toggle('_msOn',L);
    if(box){if(L&&!lk){lk=document.createElement('span');lk.className='_msLk';lk.innerHTML=LOCK;box.appendChild(lk)}if(!L&&lk)lk.remove();
      var F=!owned&&!L&&a.classList.contains('ci');
      if(F&&!fr){fr=document.createElement('span');fr.className='_msFr';box.appendChild(fr)}if(fr){if(F)fr.textContent=t('free');else fr.remove()}}
    if(L)a.setAttribute('data-ms-label',t('lock'));else a.removeAttribute('data-ms-label')});
  var b=document.getElementById('_msSet');if(b){b.textContent=owned?t('setOk'):t('set');b.disabled=owned}}

function draw(){if(!sheet)return;var n=Math.max(0,count()-FREE.length);
  sheet.querySelector('._msC').innerHTML='<div class="_msH"><img src="home/mo-present.webp" alt=""></div>'+
   '<h2>'+t('title')+'</h2><p>'+t('lead').replace('{n}',n)+'</p>'+
   '<ul><li>'+t('p1')+'</li><li>'+t('p2')+'</li><li>'+t('p3')+'</li></ul>'+
   '<button class="_msB" type="button" data-a="buy"'+(busy||!price?' disabled':'')+'>'+(price?esc(t('buy').replace('{p}',price)):t('wait'))+'</button>'+
   '<div class="_msR"><button type="button" data-a="restore"'+(busy?' disabled':'')+'>'+t('restore')+'</button><button type="button" data-a="x">'+t('later')+'</button></div>'+
   '<div class="_msM" role="status">'+esc(msg)+'</div>'+
   '<div class="_msF"><a href="'+PRIVACY+'" target="_blank" rel="noopener">'+t('privacy')+'</a><a href="'+TERMS+'" target="_blank" rel="noopener">'+t('terms')+'</a></div>'}
function open(){if(sheet||owned)return;msg='';busy=false;sheet=document.createElement('div');sheet.className='_msS';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label',t('title'));
  sheet.innerHTML='<div class="_msC"></div>';document.body.appendChild(sheet);draw();if(!price)send('state');
  sheet.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(e.target===sheet||(b&&b.dataset.a==='x'))return close();if(!b||busy)return;
    busy=true;msg='';draw();send(b.dataset.a)})}
function close(){if(sheet){sheet.remove();sheet=null}}
function ask(){if(owned)return;var go=function(){open()};if(q.get('gate')==='0')return go();
  if(window.MoTime&&MoTime.gate)MoTime.gate(go,t('gT'),t('gP'));else go()}
function toast(s){var e=document.createElement('div');e.className='_msT';e.setAttribute('role','status');e.textContent=s;document.body.appendChild(e);setTimeout(function(){e.remove()},3200)}

/* runs after the page's own click handlers: a tap the carousel already used (to bring a card to the front) is left alone */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||!folder(a)||!isLocked(a))return;e.preventDefault();ask()});

var api=window.MoStore={
  set:function(o){o=o||{};if(typeof o.price==='string'&&o.price)price=o.price;
    if(typeof o.owned==='boolean'){var was=owned;owned=o.owned;try{localStorage.setItem('moUnlocked',owned?'1':'0')}catch(e){}
      if(owned&&!was){close();toast(t('done'))}
      else if(!owned&&busy&&o.restored){msg=t('none')}}
    busy=false;paint();draw()},
  fail:function(why){busy=false;msg=why==='cancel'?'':why==='pending'?t('pending'):why==='none'?t('none'):t('err');draw()},
  open:ask,free:FREE.slice(),owned:function(){return owned}};

function settings(){var p=document.querySelector('#st .stp');if(!p||document.getElementById('_msSet'))return;
  var b=document.createElement('button');b.id='_msSet';b.type='button';b.style.cssText='display:block;width:100%;margin:14px 0 2px;min-height:48px;border:0;border-radius:16px;background:#00aa0c;color:#fff;font:700 17px Fredoka,system-ui,sans-serif;box-shadow:0 4px 0 #007a09';
  b.onclick=ask;var h=p.querySelector('h2');h&&h.after?h.after(b):p.appendChild(b)}
function start(){settings();paint();send('state');
  new MutationObserver(function(){paint()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
