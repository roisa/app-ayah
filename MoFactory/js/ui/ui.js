/* Mo Factory – UIManager and SceneManager.
   Screens are <section class="scr">; overlays are <div class="ov">. The browser's Back button
   (and Android's) walks back through the screens instead of leaving the game. */
(function () {
  const MF = window.MF, $ = MF.$, $$ = MF.$$;
  MF.scene = 'home';
  let viaButton = false;

  const UI = {
    show(s, push) {
      $$('.scr').forEach((n) => n.classList.toggle('on', n.id === s));
      const from = MF.scene; MF.scene = s;
      if (push !== false) { const i = ((history.state && history.state.i) || 0) + 1; try { history.pushState({ s, i }, ''); } catch (e) {} }
      MF.emit('scene', { s, from }); MF.Audio.musicLevel();
    },
    back() {
      if (history.state && history.state.s && history.state.s !== 'home') { viaButton = true; history.back(); }
      else UI.show('home', false);
    },
    ov(id, on) { const n = $('#' + id); if (n) n.classList.toggle('on', !!on); },
    anyOv() { return $$('.ov.on').length > 0; },
    toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(UI._t); UI._t = setTimeout(() => e.classList.remove('on'), 2600); },
    /* a few sparkles flying out of a machine */
    burst(node, color) {
      if (!node || MF.Save.data.settings.calm) return;
      const r = node.getBoundingClientRect(), fx = $('#fx'), cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
      for (let i = 0; i < 7; i++) {
        const p = MF.el('i', 'spark'), a = (i / 7) * 6.283 + Math.random() * 0.5, d = 26 + Math.random() * 26;
        p.style.cssText = `left:${cx}px;top:${cy}px;--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d - 14).toFixed(1)}px;background:${i % 2 ? color : '#fff'}`;
        fx.appendChild(p); setTimeout(() => p.remove(), 700);
      }
    },
    confetti(into) {
      if (MF.Save.data.settings.calm) return;
      const fx = into || $('#fx'), cols = ['#ff5fa8', '#ffc928', '#22c08d', '#3fa8ff', '#ff8a1f', '#9b59d0'];
      for (let i = 0; i < 46; i++) {
        const p = MF.el('i', 'conf');
        p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--r:${(Math.random() * 720 - 360) | 0}deg;--x:${(Math.random() * 120 - 60) | 0}px;animation-delay:${(Math.random() * 500) | 0}ms;animation-duration:${1600 + ((Math.random() * 1200) | 0)}ms`;
        fx.appendChild(p); setTimeout(() => p.remove(), 3600);
      }
    },
    /* Parent gate: hold the button for 3 seconds (the same gate as the other Mo games).
       It keeps small children out of settings; it is not strong security, and nothing
       sensitive (payments, links, personal data) sits behind it. */
    gate(fn) { UI._gate = fn; UI.ov('gate', true); },
    coins() { const c = MF.Save.data.coins; $$('.coinN').forEach((n) => (n.textContent = c)); const p = $('#pCoins'); if (p) p.textContent = c; },
    renderSound() {
      const s = MF.Save.data.settings;
      ['sndIco', 'paSndIco'].forEach((id) => { const n = $('#' + id); if (n) n.src = s.sound ? 'ui/sound-on.webp' : 'ui/sound-off.webp'; });
      $$('.rb.mus').forEach((b) => { b.classList.toggle('off', !s.music); b.setAttribute('aria-pressed', s.music); });
      $('#langIco').src = `ui/lang-${MF.i18n.lang}.webp`;
      document.body.classList.toggle('calm', !!s.calm);
    },
    init() {
      try { history.replaceState({ s: 'home', i: 0 }, ''); } catch (e) {}
      window.addEventListener('popstate', (e) => {
        const s = (e.state && e.state.s) || 'home'; viaButton = false;
        ['bism', 'win', 'pause', 'gate', 'parents'].forEach((id) => UI.ov(id, false));
        if (MF.scene === 'play' && s !== 'play') { MF.Play.cleanup(); MF.Audio.hush(); }
        UI.show(s === 'play' ? 'map' : s, false);
      });
      $$('.rb.back').forEach((b) => (b.onclick = () => { MF.Audio.sfx.tap(); UI.back(); }));
      MF.holdable($('#gHold'), 3000, () => { UI.ov('gate', false); const f = UI._gate; UI._gate = null; f && f(); });
      $('#gClose').onclick = () => { UI.ov('gate', false); UI._gate = null; };
      $$('.cico').forEach((n) => (n.innerHTML = MF.Art.coin()));
      $$('.rb.mus').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation(); const s = MF.Save.data.settings; s.music = !s.music; MF.Save.save(); UI.renderSound();
        if (s.music) MF.Audio.musicOn(); else MF.Audio.musicOff();
      }));
      const snd = () => { const s = MF.Save.data.settings; s.sound = !s.sound; MF.Save.save(); UI.renderSound(); MF.Audio.sfx.tap(); };
      $('#sndBtn').onclick = snd; $('#paSnd').onclick = snd;
      $('#langBtn').onclick = () => { MF.i18n.set(MF.i18n.lang === 'en' ? 'id' : 'en'); MF.Audio.sfx.tap(); };
      MF.on('coins', UI.coins); MF.on('lang', UI.renderSound);
      UI.coins(); UI.renderSound();
    },
  };
  MF.UI = UI;
})();
