/* Journey to Jannah – UIManager: screens (<section class="scr">), overlays (<div class="ov">),
   toast, confetti and the parent gate. The browser's Back button (and Android's) walks back
   through the screens instead of leaving the game. Same behaviour as the other Mo games. */
(function () {
  const MJ = window.MJ, $ = MJ.$, $$ = MJ.$$;
  const t = (k, v) => MJ.i18n.t(k, v);
  MJ.scene = 'splash';
  const queue = []; let busy = false;
  function next() { if (busy) return; const job = queue.shift(); if (!job) return; busy = true; job.run().then((v) => { busy = false; job.done(v); next(); }); }
  const enqueue = (run) => new Promise((done) => { queue.push({ run, done }); next(); });

  const UI = {
    show(s, push) {
      $$('.scr').forEach((n) => n.classList.toggle('on', n.id === s));
      const from = MJ.scene; MJ.scene = s; document.body.dataset.scene = s;
      if (push !== false) { const i = ((history.state && history.state.i) || 0) + 1; try { history.pushState({ s, i }, ''); } catch (e) {} }
      MJ.emit('scene', { s, from }); MJ.Audio.musicLevel();
    },
    back() { if (history.state && history.state.s && history.state.s !== 'home') history.back(); else UI.show('home', false); },
    ov(id, on) { const n = $('#' + id); if (n) n.classList.toggle('on', !!on); MJ.emit('ov'); },
    anyOv() { return !!document.querySelector('.ov.on'); },
    toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(UI._t); UI._t = setTimeout(() => e.classList.remove('on'), 2400); },
    confetti(into) {
      if (MJ.Save.data.settings.calm) return;
      const fx = into || $('#fx'), cols = ['#ff5fa8', '#ffc928', '#22c08d', '#3fa8ff', '#ff8a1f', '#9b59d0'];
      for (let i = 0; i < 40; i++) {
        const p = MJ.el('i', 'conf');
        p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--r:${(Math.random() * 720 - 360) | 0}deg;--x:${(Math.random() * 120 - 60) | 0}px;animation-delay:${(Math.random() * 500) | 0}ms;animation-duration:${1600 + ((Math.random() * 1200) | 0)}ms`;
        fx.appendChild(p); setTimeout(() => p.remove(), 3600);
      }
    },
    /* A simple pop-up. o: { arb, art (html), title, sub, buttons [{label, value, cls}], confetti, sfx } */
    notice(o) {
      return enqueue(() => new Promise((res) => {
        const arb = $('#nArb'); arb.style.display = o.arb ? '' : 'none'; arb.textContent = o.arb || '';
        const art = $('#nArt'); art.style.display = o.art ? '' : 'none'; art.innerHTML = o.art || '';
        $('#nTitle').textContent = o.title || ''; $('#nSub').textContent = o.sub || '';
        const btns = o.buttons || [{ label: t('ok'), value: 'ok' }];
        $('#nBtns').innerHTML = btns.map((b, i) => `<button class="${b.cls || 'bigbtn'}" data-i="${i}"><span>${b.label}</span></button>`).join('');
        const at = performance.now();
        $('#nBtns').onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b || performance.now() - at < 400) return; MJ.Audio.sfx.tap(); UI.ov('notice', false); MJ.Audio.hush(); res(btns[+b.dataset.i].value); };
        UI.ov('notice', true);
        if (o.confetti) UI.confetti($('#noticeFx'));
        if (o.sfx && MJ.Audio.sfx[o.sfx]) MJ.Audio.sfx[o.sfx]();
        MJ.Audio.say([o.title, o.sub].filter(Boolean).join('. '));
      }));
    },
    /* Parent gate: hold the button for 3 seconds (the same gate as the other Mo games). It keeps
       small children out of the parent area; nothing sensitive sits behind it. */
    gate(fn) { UI._gate = fn; UI.ov('gate', true); },

    renderTop() {
      const s = MJ.Save.data, st = s.settings;
      $$('.tokN').forEach((n) => (n.textContent = s.tokens));
      $('#bdCount').textContent = `${MJ.Save.count('badges')}/${MJ.BADGES.length}`;
      $('#sndIco').src = st.sound ? 'ui/sound-on.webp' : 'ui/sound-off.webp';
      $('#langIco').src = `ui/lang-${MJ.i18n.lang}.webp`;
      document.body.classList.toggle('calm', !!st.calm);
    },

    init() {
      $$('[data-token]').forEach((n) => (n.src = MJ.Art.tokenURL));
      $$('[data-ais]').forEach((n) => (n.src = MJ.Art.AIS_OFFICIAL ? 'art/ais/ais-jump.webp' : MJ.Art.ais.jump.toDataURL()));
      $$('[data-aischeer]').forEach((n) => (n.src = MJ.Art.AIS_OFFICIAL ? 'art/ais/ais-cheer.webp' : MJ.Art.ais.cheer.toDataURL()));
      try { history.replaceState({ s: 'home', i: 0 }, ''); } catch (e) {}
      window.addEventListener('popstate', (e) => {
        let s = (e.state && e.state.s) || 'home';
        const inPlay = MJ.scene === 'play';
        ['notice', 'gate', 'parents', 'settings', 'pause', 'done'].forEach((id) => UI.ov(id, false));
        if (s === 'play' || s === 'splash') s = 'home';          // a level is never re-entered by the Back button
        if (s === 'intro' && !MJ.Screens.level) s = 'map';
        if (inPlay) MJ.Game.saveTime();
        UI.show(s, false);
      });
      $$('.rb.back').forEach((b) => (b.onclick = () => { MJ.Audio.sfx.tap(); UI.back(); }));
      MJ.holdable($('#gHold'), 3000, () => { UI.ov('gate', false); const f = UI._gate; UI._gate = null; f && f(); });
      $('#gClose').onclick = () => { UI.ov('gate', false); UI._gate = null; };
      $('#sndBtn').onclick = () => { const s = MJ.Save.data.settings; s.sound = !s.sound; MJ.Save.save(); UI.renderTop(); MJ.Audio.sfx.tap(); };
      $('#langBtn').onclick = () => { MJ.i18n.set(MJ.i18n.lang === 'en' ? 'id' : 'en'); MJ.Audio.sfx.tap(); };
      MJ.on('progress', UI.renderTop); MJ.on('lang', UI.renderTop); MJ.on('save:reset', UI.renderTop);
      UI.renderTop();
    },
  };
  MJ.UI = UI;
})();
