// Mo Ocean Explorer: offline support. Bump VERSION when files change.
const VERSION = 'moox-v2';
// Needed to open the game at all.
const CORE = [
  './', 'css/scene.css', 'css/style.css', 'icons/favicon-32.png', 'icons/icon-192.png',
  'index.html', 'js/core/audio.js', 'js/core/i18n.js', 'js/core/prayer.js', 'js/core/save.js',
  'js/core/util.js', 'js/data/creatures.js', 'js/data/text.js', 'js/data/worlds.js', 'js/game/art.js',
  'js/game/explore.js', 'js/game/life.js', 'js/game/progress.js', 'js/game/puzzles.js', 'js/main.js',
  'js/ui/aquarium.js', 'js/ui/book.js', 'js/ui/parents.js', 'js/ui/screens.js', 'js/ui/ui.js',
  'manifest.webmanifest', 'ui/back.webp', 'ui/close.webp', 'ui/games.webp', 'ui/gear.webp',
  'ui/hand.webp', 'ui/help.webp', 'ui/home.webp', 'ui/lang-en.webp', 'ui/lang-id.webp',
  'ui/lock.webp', 'ui/masjid.webp', 'ui/ok.webp',
  'ui/play.webp', 'ui/sound-off.webp', 'ui/sound-on.webp', 'ui/star.webp', 'art/mo/mo-cheer.webp',
  'art/mo/mo-dua.webp', 'art/mo/mo-jump.webp', 'art/mo/mo.webp', '../NurConnect/fonts/fonts.css', '../NurConnect/fonts/lilita-one-latin-400-normal.woff2',
  '../NurConnect/fonts/baloo-2-latin-600-normal.woff2', '../NurConnect/fonts/baloo-2-latin-700-normal.woff2', '../NurConnect/fonts/baloo-2-latin-800-normal.woff2', '../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
// Animal and reef artwork: fetched in the background after install, so the first load stays fast.
const ART = [
  'art/creatures/clownfish.webp', 'art/creatures/green-sea-turtle.webp', 'art/creatures/jellyfish.webp', 'art/creatures/octopus.webp', 'art/creatures/seahorse.webp',
  'art/creatures/starfish.webp', 'art/decor/coral-tube.webp', 'art/decor/sea-snail.webp',
  'art/decor/shell-big.webp', 'art/decor/shells.webp', 'art/fish/crab.webp', 'art/fish/dolphin.webp', 'art/fish/manta-ray.webp',
  'art/fish/pufferfish.webp', 'art/fish/reef-fish-blue.webp', 'art/fish/reef-fish-orange.webp', 'art/fish/reef-fish-purple.webp', 'art/fish/reef-fish-striped.webp',
  'art/fish/sea-lion.webp', 'art/fish/whale.webp', 'art/treasures/chest.webp', 'art/treasures/compass.webp',
  'art/ui/award.webp', 'art/ui/binoculars.webp', 'art/ui/padlock.webp'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).then(() => { c.addAll(ART).catch(() => {}); })).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('moox-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((ca) => ca.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
