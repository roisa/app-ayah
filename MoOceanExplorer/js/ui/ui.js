/* Mo Ocean Explorer – UIManager and SceneManager.
   Screens are <section class="scr">; overlays are <div class="ov">. The browser's Back button
   (and Android's) walks back through the screens instead of leaving the game.
   Pop-ups (a discovery, a treasure, a badge, a new level) wait in one queue so they never pile up. */
(function () {
  const OX = window.OX, $ = OX.$, $$ = OX.$$;
  const t = (k, v) => OX.i18n.t(k, v);
  OX.scene = 'splash';
  const queue = []; let busy = false;
  function next() {
    if (busy) return; const job = queue.shift(); if (!job) { OX.emit('popups:done'); return; }
    busy = true; job.run().then((v) => { busy = false; job.done(v); next(); });
  }
  const enqueue = (run) => new Promise((done) => { queue.push({ run, done }); next(); });

  const UI = {
    show(s, push) {
      $$('.scr').forEach((n) => n.classList.toggle('on', n.id === s));
      const from = OX.scene; OX.scene = s;
      if (push !== false) { const i = ((history.state && history.state.i) || 0) + 1; try { history.pushState({ s, i }, ''); } catch (e) {} }
      OX.emit('scene', { s, from }); OX.Audio.musicLevel();
    },
    back() {
      if (history.state && history.state.s && history.state.s !== 'home') history.back();
      else UI.show('home', false);
    },
    ov(id, on) { const n = $('#' + id); if (n) n.classList.toggle('on', !!on); OX.emit('ov'); },
    anyOv() { return $$('.ov.on').length > 0; },
    toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(UI._t); UI._t = setTimeout(() => e.classList.remove('on'), 2600); },
    /* a few sparkles flying out of something */
    burst(node, color) {
      if (!node || OX.Save.data.settings.calm) return;
      const r = node.getBoundingClientRect(), fx = $('#fx'), cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
      for (let i = 0; i < 8; i++) {
        const p = OX.el('i', 'spark'), a = (i / 8) * 6.283 + Math.random() * 0.5, d = 30 + Math.random() * 34;
        p.style.cssText = `left:${cx}px;top:${cy}px;--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d - 14).toFixed(1)}px;background:${i % 2 ? color || '#ffc928' : '#fff'}`;
        fx.appendChild(p); setTimeout(() => p.remove(), 700);
      }
    },
    /* little bubbles popping up from a point on the screen */
    bubbles(x, y, n) {
      if (OX.Save.data.settings.calm) return; const fx = $('#fx');
      for (let i = 0; i < (n || 5); i++) {
        const p = OX.el('i', 'pop-b'); p.style.cssText = `left:${x + OX.rand(-26, 26)}px;top:${y + OX.rand(-16, 16)}px;--s:${OX.rand(10, 26) | 0}px;--dx:${OX.rand(-30, 30) | 0}px;animation-delay:${(i * 60) | 0}ms`;
        fx.appendChild(p); setTimeout(() => p.remove(), 1500);
      }
    },
    confetti(into) {
      if (OX.Save.data.settings.calm) return;
      const fx = into || $('#fx'), cols = ['#ff5fa8', '#ffc928', '#22c08d', '#3fa8ff', '#ff8a1f', '#9b59d0'];
      for (let i = 0; i < 46; i++) {
        const p = OX.el('i', 'conf');
        p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--r:${(Math.random() * 720 - 360) | 0}deg;--x:${(Math.random() * 120 - 60) | 0}px;animation-delay:${(Math.random() * 500) | 0}ms;animation-duration:${1600 + ((Math.random() * 1200) | 0)}ms`;
        fx.appendChild(p); setTimeout(() => p.remove(), 3600);
      }
    },

    /* The discovery pop-up. mode: 'new' (first meeting) or 'fact' (a new fact on meeting again).
       Resolves with 'book' when the child wants to read more, otherwise 'ok'. */
    found(c, mode) {
      return enqueue(() => new Promise((res) => {
        const open = OX.Game.factsOpen(c.id), facts = mode === 'fact' ? [c.facts[2]] : c.facts.slice(0, 2);
        $('#fArt').innerHTML = OX.Art.creature(c);
        $('#fRib').textContent = mode === 'fact' ? t('newFact') : t('subhan');
        $('#fName').textContent = OX.L(c.name);
        $('#fCat').textContent = t('cat.' + c.cat);
        $('#fSay').textContent = mode === 'fact' ? '' : OX.L(c.say);
        $('#fFacts').innerHTML = facts.map((f) => `<div>${OX.L(f)}</div>`).join('');
        $('#fAdded').style.display = mode === 'fact' ? 'none' : '';
        const fart = $('#fArt'); fart.style.animation = 'none'; void fart.offsetWidth; fart.style.animation = '';
        UI.ov('found', true);
        if (mode !== 'fact') { OX.Audio.sfx.discover(); UI.confetti($('#foundFx')); OX.Audio.say(`${t('subhan')} ${OX.L(c.name)}. ${OX.L(c.say)}`); }
        else { OX.Audio.sfx.star(1); OX.Audio.say(`${OX.L(c.name)}. ${OX.L(facts[0])}`); }
        /* a pop-up can open right under the finger that tapped the animal: ignore that same tap */
        const at = performance.now(), close = (v) => { if (performance.now() - at < 500) return; UI.ov('found', false); OX.Audio.hush(); res(v); };
        $('#fOk').onclick = () => { OX.Audio.sfx.tap(); close('ok'); };
        $('#fBook').onclick = () => { OX.Audio.sfx.tap(); close('book'); };
        void open;
      }));
    },

    /* A general celebration pop-up. o: { mo, arb, art, title, rib, rar, sub, extra, fact, buttons, confetti, sfx, say }
       buttons: [{ label, icon, cls, value }] – resolves with the chosen value. */
    notice(o) {
      return enqueue(() => new Promise((res) => {
        const mo = $('#nMo'); mo.style.display = o.mo ? '' : 'none'; if (o.mo) mo.src = `art/mo/mo${o.mo === 'wave' ? '' : '-' + o.mo}.webp`;
        const arb = $('#nArb'); arb.style.display = o.arb ? '' : 'none'; arb.textContent = o.arb || '';
        const art = $('#nArt'); art.style.display = o.art ? '' : 'none'; art.innerHTML = o.art || '';
        $('#nTitle').textContent = o.title || '';
        const rar = $('#nRar'); rar.style.display = o.rar || o.rib ? '' : 'none'; rar.textContent = o.rar ? o.rar.text : o.rib || ''; rar.style.background = o.rar ? o.rar.color : '#ffd9ec';
        $('#nSub').textContent = o.sub || '';
        $('#nExtra').innerHTML = o.extra || '';
        $('#nFact').style.display = o.fact ? '' : 'none'; $('#nFactP').textContent = o.fact || '';
        const btns = o.buttons || [{ label: t('ok'), icon: 'ui/ok.webp', value: 'ok' }];
        $('#nBtns').innerHTML = btns.map((b, i) => `<button class="${b.cls || 'bigbtn'}" data-i="${i}">${b.icon ? `<img src="${b.icon}" alt="">` : ''}<span>${b.label}</span></button>`).join('');
        const at = performance.now();
        $('#nBtns').onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b || performance.now() - at < 500) return; OX.Audio.sfx.tap(); UI.ov('notice', false); OX.Audio.hush(); res(btns[+b.dataset.i].value); };
        UI.ov('notice', true);
        if (o.confetti) UI.confetti($('#noticeFx'));
        if (o.sfx && OX.Audio.sfx[o.sfx]) OX.Audio.sfx[o.sfx](1);
        OX.Audio.say(o.say || [o.rib, o.title, o.sub].filter(Boolean).join('. '));
      }));
    },
    /* show everything newly earned, one after another */
    async news() { for (const n of OX.Game.news()) await UI.notice(n); },

    /* Parent gate: hold the button for 3 seconds (the same gate as the other Mo games).
       It keeps small children out of the parent area; it is not strong security, and nothing
       sensitive (payments, links, personal data) sits behind it. */
    gate(fn) { UI._gate = fn; UI.ov('gate', true); },

    /* numbers and icons that appear on several screens */
    renderTop() {
      const s = OX.Save.data, st = s.settings, lv = OX.level(s.xp);
      $$('.lvN').forEach((n) => (n.textContent = lv + 1)); $$('.lvT').forEach((n) => (n.textContent = OX.L(OX.LEVELS[lv].title)));
      $$('.foundN').forEach((n) => (n.textContent = OX.Save.count('found')));
      const bc = $('#bookCount'); if (bc) bc.textContent = `${OX.Save.count('found')}/${OX.CREATURES.length}`;
      const tc = $('#trCount'); if (tc) tc.textContent = `${OX.Save.count('treasures')}/${OX.TREASURES.length}`;
      const si = $('#sndIco'); if (si) si.src = st.sound ? 'ui/sound-on.webp' : 'ui/sound-off.webp';
      $('#langIco').src = `ui/lang-${OX.i18n.lang}.webp`;
      document.body.classList.toggle('calm', !!st.calm); document.body.classList.toggle('easy', !!s.easy);
      $$('[data-sub]').forEach((n) => { if (n.dataset.sub !== s.sub) { n.dataset.sub = s.sub; n.innerHTML = OX.Art.sub(s.sub); } });
    },

    init() {
      /* drawings and backdrops named in the markup */
      const named = { arrowL: () => OX.Art.arrow(-1), arrowR: () => OX.Art.arrow(1) };
      $$('[data-art]').forEach((n) => { const k = n.dataset.art; n.innerHTML = (named[k] || OX.Art[k])(); });
      $$('[data-sea]').forEach((n) => n.insertAdjacentHTML('afterbegin', OX.Art.backdrop(+n.dataset.sea)));
      try { history.replaceState({ s: 'home', i: 0 }, ''); } catch (e) {}
      window.addEventListener('popstate', (e) => {
        let s = (e.state && e.state.s) || 'home';
        ['found', 'notice', 'gate', 'parents', 'settings'].forEach((id) => UI.ov(id, false));
        if (s === 'puzzle') s = 'explore';
        if (s === 'explore' && !OX.Explore.ready) s = 'home';
        if (s === 'animal' && !OX.Book.cur) s = 'book';
        if (s === 'intro' && !OX.Screens.world) s = 'worlds';
        if (s === 'splash') s = 'home';
        UI.show(s, false);
      });
      $$('.rb.back').forEach((b) => (b.onclick = () => { OX.Audio.sfx.tap(); UI.back(); }));
      OX.holdable($('#gHold'), 3000, () => { UI.ov('gate', false); const f = UI._gate; UI._gate = null; f && f(); });
      $('#gClose').onclick = () => { UI.ov('gate', false); UI._gate = null; };
      $('#sndBtn').onclick = () => { const s = OX.Save.data.settings; s.sound = !s.sound; OX.Save.save(); UI.renderTop(); OX.Audio.sfx.tap(); };
      $('#langBtn').onclick = () => { OX.i18n.set(OX.i18n.lang === 'en' ? 'id' : 'en'); OX.Audio.sfx.tap(); };
      OX.on('progress', UI.renderTop); OX.on('lang', UI.renderTop); OX.on('save:reset', UI.renderTop);
      UI.renderTop();
    },
  };
  OX.UI = UI;
})();
