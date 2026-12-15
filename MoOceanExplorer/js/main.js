/* Mo Ocean Explorer – start-up. */
(function () {
  const OX = window.OX;
  OX.i18n.apply();
  OX.UI.init();
  OX.Explore.init();
  OX.Puzzles.init();
  OX.Screens.init();
  OX.Book.init();
  OX.Aqua.init();
  OX.Parents.init();
  OX.Prayer.init();

  /* Offline support (only over https, i.e. on the real site). */
  try { if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$|babymo\.id$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}

  /* for automated tests only */
  window.__ox = OX;
})();
