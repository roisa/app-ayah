// Mo Factory: offline support. Bump VERSION when files change.
const VERSION = 'mofa-v1';
// Needed to open the game at all.
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/play.css',
  'js/core/audio.js', 'js/core/i18n.js', 'js/core/prayer.js', 'js/core/save.js', 'js/core/util.js',
  'js/data/facts.js', 'js/data/levels.w1.js', 'js/data/products.js', 'js/data/text.js', 'js/data/worlds.js',
  'js/game/art.js', 'js/game/play.js', 'js/game/rules.js', 'js/main.js', 'js/ui/factory.js',
  'js/ui/flow.js', 'js/ui/parents.js', 'js/ui/screens.js', 'js/ui/ui.js', 'icons/icon-192.png',
  'icons/favicon-32.png', 'ui/back.webp', 'ui/close.webp', 'ui/games.webp', 'ui/gear.webp',
  'ui/hand.webp', 'ui/help.webp', 'ui/home.webp', 'ui/lang-en.webp', 'ui/lang-id.webp',
  'ui/lock.webp', 'ui/masjid.webp', 'ui/music-off.webp', 'ui/music-on.webp', 'ui/ok.webp',
  'ui/play.webp', 'ui/sound-off.webp', 'ui/sound-on.webp', 'ui/star.webp', 'art/ui/node-boss.webp',
  'art/ui/node-gold.webp', 'art/ui/node-green.webp', 'art/ui/node-silver.webp', 'art/ui/padlock.webp', 'art/ui/trophy.webp',
  'art/mo/mo-cheer.webp', 'art/mo/mo-dua.webp', 'art/mo/mo-jump.webp', 'art/mo/mo.webp', '../NurConnect/fonts/fonts.css',
  '../NurConnect/fonts/lilita-one-latin-400-normal.woff2', '../NurConnect/fonts/baloo-2-latin-600-normal.woff2', '../NurConnect/fonts/baloo-2-latin-700-normal.woff2', '../NurConnect/fonts/baloo-2-latin-800-normal.woff2', '../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
// World 1 artwork: fetched in the background after install, so the first load stays fast.
const WORLD1 = [
  'art/products/apple.webp', 'art/products/avocado.webp', 'art/products/banana.webp', 'art/products/bell-pepper.webp', 'art/products/broccoli.webp',
  'art/products/carrot.webp', 'art/products/cherry.webp', 'art/products/chili.webp', 'art/products/coconut.webp', 'art/products/corn.webp',
  'art/products/eggplant.webp', 'art/products/fig.webp', 'art/products/grapes.webp', 'art/products/kiwi.webp', 'art/products/lemon.webp',
  'art/products/lettuce.webp', 'art/products/mango.webp', 'art/products/mangosteen.webp', 'art/products/orange.webp',
  'art/products/papaya.webp', 'art/products/peach.webp', 'art/products/pear.webp', 'art/products/peas.webp', 'art/products/pineapple.webp',
  'art/products/pomegranate.webp', 'art/products/potato.webp', 'art/products/pumpkin.webp', 'art/products/strawberry.webp', 'art/products/watermelon.webp',
  'art/products/zucchini.webp'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).then(() => { c.addAll(WORLD1).catch(() => {}); })).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mofa-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((ca) => ca.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
