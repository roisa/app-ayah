/* Mo Factory – start-up. */
(function () {
  const MF = window.MF, $ = MF.$;
  MF.i18n.apply();
  MF.UI.init();
  MF.Play.init();
  MF.Screens.init();
  MF.Factory.init();
  MF.Parents.init();
  MF.Game.init();
  MF.Prayer.init();
  $('#truckArt').innerHTML = MF.Art.truck();
  $('#hop').innerHTML = MF.Art.hopper();
  $('#pSetIco').innerHTML = MF.Art.gear('#fff'); $('#pGear').innerHTML = MF.Art.gear('#ffa51f');

  /* Quietly fetch the first world's levels once the menu is showing, so Play opens at once. */
  setTimeout(() => MF.Game.ensureWorld('w1').catch(() => {}), 600);

  /* Offline support (only over https, i.e. on the real site). */
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

  /* for automated tests only */
  window.__mf = MF;
})();
