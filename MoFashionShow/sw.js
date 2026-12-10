// Mo Fashion Show: offline support. Bump VERSION when files change.
const VERSION='mofs-v4';
const ASSETS=['./','index.html','art.js','manifest.webmanifest','icons/icon-192.png','icons/favicon-32.png','icons/cursor-hand.png','icons/cursor-hand@2x.png',
  'ui/arrow-l.webp','ui/arrow-r.webp','ui/back.webp','ui/c-bag.webp','ui/c-bottom.webp','ui/c-dress.webp','ui/c-hair.webp','ui/c-hairc.webp','ui/c-hat.webp','ui/c-held.webp','ui/c-hijab.webp','ui/c-jacket.webp','ui/c-rec.webp','ui/c-shoes.webp','ui/c-skin.webp','ui/c-top.webp','ui/camera.webp','ui/card-on.webp','ui/card.webp','ui/close.webp','ui/games.webp','ui/gear.webp','ui/gift.webp','ui/hand.webp','ui/help.webp','ui/home.webp','ui/lang-en.webp','ui/lang-id.webp','ui/lock.webp','ui/logo.webp','ui/masjid.webp','ui/medal.webp','ui/mo-cheer.webp','ui/mo-host.webp','ui/mo-judge.webp','ui/mo-jump.webp','ui/mo-think.webp','ui/music-off.webp','ui/music-on.webp','ui/ok.webp','ui/play.webp','ui/reset.webp','ui/save.webp','ui/shuffle.webp','ui/sound-off.webp','ui/sound-on.webp','ui/star-empty.webp','ui/star.webp','ui/t-batik.webp','ui/t-bright.webp','ui/t-comfy.webp','ui/t-cosy.webp','ui/t-festive.webp','ui/t-gift.webp','ui/t-head.webp','ui/t-light.webp','ui/t-match.webp','ui/t-neat.webp','ui/t-night.webp','ui/t-picnic.webp','ui/t-rain.webp','ui/t-school.webp','ui/t-simple.webp','ui/t-sparkly.webp','ui/t-sporty.webp','ui/t-sunny.webp','ui/t-traditional.webp','ui/t-white.webp','ui/th-batik.webp','ui/th-eid.webp','ui/th-grandma.webp','ui/th-hajj.webp','ui/th-masjid.webp','ui/th-picnic.webp','ui/th-rain.webp','ui/th-school.webp','ui/th-sports.webp','ui/th-stars.webp','ui/zoomin.webp','ui/zoomout.webp',
  'bg/bg-masjid.webp','bg/bg-night.webp','bg/bg-park.webp','bg/room-landscape.webp','bg/room-portrait.webp','bg/runway.webp',
  '../NurConnect/fonts/fonts.css',
  '../NurConnect/fonts/lilita-one-latin-400-normal.woff2','../NurConnect/fonts/baloo-2-latin-600-normal.woff2',
  '../NurConnect/fonts/baloo-2-latin-700-normal.woff2','../NurConnect/fonts/baloo-2-latin-800-normal.woff2',
  '../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mofs-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
