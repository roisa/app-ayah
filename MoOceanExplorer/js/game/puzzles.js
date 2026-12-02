/* Mo Ocean Explorer – puzzle framework and the first three puzzles.

   A puzzle is one object passed to OX.Puzzles.register(id, def):
     title   { en, id }
     fact    key in OX.FACTS shown on the "Alhamdulillah" card
     start(stage, api)   build the puzzle inside `stage` (an empty element)
   api gives the puzzle everything it needs, so puzzles never touch saves or screens:
     api.say(text)            Baby Mo says something (bubble + voice)
     api.good(n)  api.oops()  sounds for a right step / a gentle "not that one"
     api.dots(done, total)    progress dots in the corner
     api.later(fn, ms)        a timer that is cancelled if the child leaves
     api.finish()             the puzzle is solved
   To add a puzzle: register it here (or in a new file loaded after this one) and put a
   { type: 'puzzle', id } spot on a world map. Nothing else changes.
   There are no timers and no way to lose: a wrong try just bounces back kindly. */
(function () {
  const OX = window.OX, $ = OX.$, A = () => OX.Art;
  const t = (k, v) => OX.i18n.t(k, v);
  const defs = {}; let cur = null;

  const P = {
    defs, get active() { return cur; },
    register(id, def) { defs[id] = def; },
    open(id) {
      const def = defs[id]; if (!def) return;
      const stage = $('#pzStage'); stage.className = 'pz-stage'; stage.innerHTML = '';
      $('#pzTitle').textContent = OX.L(def.title); $('#pzDots').innerHTML = ''; $('#pzMo').src = 'art/mo/mo.webp';
      cur = { id, timers: [], done: false };
      const api = {
        say(text) { $('#pzSay').textContent = text; OX.Audio.say(text); },
        good(n) { OX.Audio.sfx.good(n || 0); }, oops() { OX.Audio.sfx.oops(); },
        dots(a, b) { $('#pzDots').innerHTML = Array.from({ length: b }, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join(''); },
        later(fn, ms) { const me = cur; me.timers.push(setTimeout(() => { if (cur === me) fn(); }, ms)); },
        finish() { if (cur && !cur.done) { cur.done = true; P.finish(id); } },
      };
      OX.UI.show('puzzle');
      def.start(stage, api);
    },
    close() { if (cur) cur.timers.forEach(clearTimeout); cur = null; OX.Audio.hush(); },
    async finish(id) {
      const def = defs[id], first = OX.Game.solved(id);
      OX.Explore.state.session.p++;
      $('#pzMo').src = 'art/mo/mo-cheer.webp';
      const gift = first && OX.TREASURES.find((x) => x.from === 'puzzle:' + id);
      if (gift) OX.Game.take(gift.id);
      await OX.UI.notice({ mo: 'cheer', arb: 'الْحَمْدُ لِلَّهِ', title: t('alh'), sub: OX.L(def.thanks), confetti: true, sfx: 'win', say: `${t('sayAlh')} ${OX.L(def.thanks)}`, fact: OX.L(OX.FACTS[def.fact]),
        extra: gift ? `<div class="ngift"><span>${A().treasure(gift)}</span><div>${t('giftNew', { n: OX.L(gift.name) })}</div></div>` : '' });
      P.close(); OX.UI.show('explore');
      OX.Explore.puzzleDone(id);
    },
    init() {
      $('#pzBack').onclick = () => { OX.Audio.sfx.tap(); P.close(); OX.UI.show('explore'); };
      OX.on('scene', ({ s }) => { if (s !== 'puzzle' && cur && !cur.done) P.close(); });
      ['touchmove', 'gesturestart', 'contextmenu', 'dragstart'].forEach((ev) => $('#pzStage').addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
    },
  };
  OX.Puzzles = P;

  const dec = (stage, html, x, y, w, cls) => { const e = OX.el('div', 'pz-dec ' + (cls || ''), html); e.style.cssText = `left:${x}%;top:${y}%;width:${w}`; stage.appendChild(e); return e; };
  const sand = (stage) => stage.insertAdjacentHTML('beforeend', `<div class="sandf" style="background-image:${A().sand()}"></div>`);

  /* ---------- A. Clean the ocean ---------- */
  P.register('clean', {
    title: { en: 'Clean the Ocean', id: 'Bersihkan Laut' }, fact: 'clean',
    thanks: { en: 'The reef is clean again. Let\'s keep our ocean clean!', id: 'Terumbu karang bersih lagi. Ayo jaga laut kita tetap bersih!' },
    start(stage, api) {
      sand(stage); stage.insertAdjacentHTML('beforeend', '<div class="murk"></div>');
      dec(stage, A().coralBranch('pink'), 14, 86, 'min(22vw,18vh)', 'coral'); dec(stage, A().coralFan('purple'), 86, 88, 'min(26vw,20vh)', 'coral'); dec(stage, A().coralBrain('orange'), 30, 92, 'min(20vw,15vh)', 'coral');
      const basket = OX.el('div', 'pz-basket', A().basket()); stage.appendChild(basket);
      const LITTER = [['bottle', 22, 22, 11], ['can', 70, 18, 12], ['bag', 46, 38, 17], ['cup', 82, 46, 13], ['bottle', 16, 54, 11], ['can', 60, 60, 12]];
      const NATURE = [['art/decor/shell-big.webp', 36, 66, 15], ['art/creatures/starfish.webp', 84, 70, 15], ['art/decor/sea-snail.webp', 58, 26, 14]];
      let left = LITTER.length, got = 0;
      api.dots(0, left); api.say(t('pzClean'));
      const items = [];
      const mk = (html, x, y, w, litter) => {
        const e = OX.el('div', 'pz-item' + (litter ? '' : ' nat'), html); e.style.cssText = `left:${x}%;top:${y}%;--w:min(${w * 1.5}vw,${w}vh,${w * 9}px)`;
        stage.appendChild(e); const it = { e, x, y, litter }; items.push(it); drag(it);
      };
      const inBasket = (cx, cy) => { const r = basket.getBoundingClientRect(); return cx > r.left - 20 && cx < r.right + 20 && cy > r.top - 30 && cy < r.bottom + 10; };
      const collect = (it) => {
        const r = basket.getBoundingClientRect(), s = stage.getBoundingClientRect();
        it.e.classList.add('home'); it.e.style.left = ((r.left + r.width / 2 - s.left) / s.width) * 100 + '%'; it.e.style.top = ((r.top + r.height * 0.3 - s.top) / s.height) * 100 + '%';
        it.e.style.pointerEvents = 'none';
        api.later(() => { it.e.classList.add('gone'); basket.classList.remove('yum'); void basket.offsetWidth; basket.classList.add('yum'); OX.Audio.sfx.drop(); api.good(got); got++; left--; api.dots(got, LITTER.length);
          if (!left) done(); else if (got === 1) api.say(t('pzCleanMore')); }, 300);
      };
      const home = (it) => { it.e.classList.add('home'); it.e.style.left = it.x + '%'; it.e.style.top = it.y + '%'; api.later(() => it.e.classList.remove('home'), 380); };
      function drag(it) {
        const e = it.e; let sx = 0, sy = 0, moved = false, on = false;
        e.addEventListener('pointerdown', (ev) => { if (window.praying) return; on = true; moved = false; sx = ev.clientX; sy = ev.clientY; try { e.setPointerCapture(ev.pointerId); } catch (x) {} e.classList.remove('home'); e.classList.add('drag'); OX.Audio.sfx.pick(); });
        e.addEventListener('pointermove', (ev) => {
          if (!on) return; if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true;
          const s = stage.getBoundingClientRect(); e.style.left = ((ev.clientX - s.left) / s.width) * 100 + '%'; e.style.top = ((ev.clientY - s.top) / s.height) * 100 + '%';
          basket.classList.toggle('hot', inBasket(ev.clientX, ev.clientY));
        });
        const up = (ev) => {
          if (!on) return; on = false; e.classList.remove('drag'); basket.classList.remove('hot');
          const hit = inBasket(ev.clientX, ev.clientY);
          if (it.litter && (hit || !moved)) return collect(it);          // a tap also sends litter to the basket
          if (!it.litter && (hit || !moved)) { api.oops(); api.say(t('pzCleanNo')); }
          if (it.litter && moved) { it.x = parseFloat(e.style.left); it.y = parseFloat(e.style.top); return; }
          home(it);
        };
        e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
      }
      NATURE.forEach(([src, x, y, w]) => mk(`<img src="${src}" alt="" draggable="false">`, x, y, w, false));
      LITTER.forEach(([k, x, y, w]) => mk(A()[k](), x, y, w, true));
      function done() {
        stage.classList.add('clean'); OX.Audio.sfx.sparkle(); api.say(t('pzCleanDone'));
        ['art/fish/reef-fish-orange.webp', 'art/fish/reef-fish-blue.webp', 'art/fish/reef-fish-purple.webp'].forEach((src, i) => stage.insertAdjacentHTML('beforeend', `<img class="pz-fish" src="${src}" alt="" style="--y:${18 + i * 16}%;--d:${5 + i}s;animation-delay:${i * 0.4}s;--f:-1">`));
        api.later(api.finish, 2400);
      }
    },
  });

  /* ---------- B. Help the sea turtle ---------- */
  P.register('turtle', {
    title: { en: 'Help the Sea Turtle', id: 'Tolong Penyu' }, fact: 'turtle',
    thanks: { en: 'The turtle is free. Barakallahu fik, kind helper!', id: 'Penyu sudah bebas. Barakallahu fik, penolong yang baik!' },
    start(stage, api) {
      sand(stage);
      dec(stage, A().seagrass(true), 10, 94, 'min(24vw,20vh)'); dec(stage, A().coralBranch('orange'), 90, 92, 'min(22vw,18vh)');
      const turtle = OX.el('div', 'pz-turtle', `<img src="art/creatures/green-sea-turtle.webp" alt="" draggable="false">`); stage.appendChild(turtle);
      const net = OX.el('div', 'pz-net', A().net()); stage.appendChild(net);
      const KNOTS = [[30, 30], [70, 28], [22, 62], [78, 64], [50, 76]]; let left = KNOTS.length;
      api.dots(0, left); api.say(t('pzTurtle'));
      KNOTS.forEach(([x, y]) => {
        const k = OX.el('button', 'pz-knot', A().knot()); k.style.cssText = `left:${x}%;top:${y}%`; k.setAttribute('aria-label', 'knot'); stage.appendChild(k);
        k.addEventListener('pointerdown', (e) => {
          e.preventDefault(); if (k.classList.contains('cut') || window.praying) return;
          k.classList.add('cut'); OX.Audio.sfx.snip(); left--; api.good(KNOTS.length - left); api.dots(KNOTS.length - left, KNOTS.length);
          net.firstChild.style.opacity = 0.35 + 0.65 * (left / KNOTS.length);
          OX.UI.burst(k, '#ffc928');
          if (!left) {
            net.classList.add('off'); turtle.classList.add('free'); api.say(t('pzTurtleDone')); OX.Audio.sfx.bubbles();
            api.later(() => turtle.classList.add('away'), 1100); api.later(api.finish, 2900);
          } else if (left === KNOTS.length - 1) api.say(t('pzTurtleMore'));
        });
      });
    },
  });

  /* ---------- D. Feed the right food ---------- */
  const FOOD = {
    seagrass: { art: 'foodSeagrass', name: { en: 'Seagrass', id: 'Lamun' } }, algae: { art: 'foodAlgae', name: { en: 'Algae', id: 'Alga' } },
    plankton: { art: 'foodPlankton', name: { en: 'Plankton', id: 'Plankton' } }, shrimp: { art: 'foodShrimp', name: { en: 'Tiny shrimp', id: 'Udang kecil' } },
    clam: { art: 'foodClam', name: { en: 'Clam', id: 'Kerang' } }, crab: { art: 'foodCrab', name: { en: 'Crab', id: 'Kepiting' } },
  };
  /* Diets follow the animal pages: each wrong choice is something that animal does not eat. */
  const ROUNDS = [
    { who: 'turtle', food: 'seagrass', others: ['crab', 'clam'] },
    { who: 'octopus', food: 'crab', others: ['seagrass', 'algae'] },
    { who: 'starfish', food: 'clam', others: ['seagrass', 'plankton'] },
    { who: 'seahorse', food: 'shrimp', others: ['clam', 'seagrass'] },
  ];
  P.register('feed', {
    title: { en: 'Snack Time', id: 'Waktunya Makan' }, fact: 'feed',
    thanks: { en: 'Everyone has the right food. MasyaAllah, well done!', id: 'Semua mendapat makanan yang tepat. MasyaAllah, hebat!' },
    start(stage, api) {
      sand(stage); dec(stage, A().coralFan('pink'), 12, 60, 'min(22vw,16vh)'); dec(stage, A().kelp(), 90, 62, 'min(14vw,10vh)');
      let i = 0;
      const round = () => {
        const R = ROUNDS[i], c = OX.creature(R.who); api.dots(i, ROUNDS.length);
        OX.$$('.pz-eater,.pz-foods', stage).forEach((n) => n.remove());
        const eater = OX.el('div', 'pz-eater', `<span>${A().creature(c)}</span><div class="pz-think fun">?</div><b>${OX.L(c.name)}</b>`); stage.appendChild(eater);
        const row = OX.el('div', 'pz-foods'); stage.appendChild(row);
        api.say(t('pzFeed', { n: OX.L(c.name) }));
        OX.shuffle([R.food, ...R.others]).forEach((f) => {
          const b = OX.el('button', 'pz-food', `<span>${A()[FOOD[f].art]()}</span><small>${OX.L(FOOD[f].name)}</small>`); row.appendChild(b);
          b.onclick = () => {
            if (row.dataset.done || window.praying) return;
            if (f !== R.food) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); api.oops(); api.say(t('pzFeedNo', { n: OX.L(c.name), f: OX.L(FOOD[f].name).toLowerCase() })); return; }
            row.dataset.done = 1; b.classList.add('yes'); eater.classList.add('yum'); eater.querySelector('.pz-think').innerHTML = `<span>${A()[FOOD[f].art]()}</span>`;
            api.good(i); OX.UI.burst(eater, '#22c08d'); api.say(t('pzFeedYes', { n: OX.L(c.name), f: OX.L(FOOD[f].name).toLowerCase() }));
            i++; api.dots(i, ROUNDS.length); api.later(i < ROUNDS.length ? round : api.finish, 2200);
          };
        });
      };
      round();
    },
  });
})();
