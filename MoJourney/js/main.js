/* Journey to Jannah – start-up. */
(function () {
  const MJ = window.MJ;
  MJ.touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  document.body.classList.toggle('touch', MJ.touch);
  MJ.i18n.apply();
  MJ.Art.load().then(() => {
    MJ.UI.init();
    MJ.Input.init();
    MJ.Game.init();
    MJ.Screens.init();
    MJ.Parents.init();
    MJ.Prayer.init();
    document.body.classList.add('ready');
  });

  /* Offline support (only over https, i.e. on the real site). */
  try { if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$|babymo\.id$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}

  /* for automated tests only */
  window.__mj = MJ;
})();
