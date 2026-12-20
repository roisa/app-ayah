/* Journey to Jannah – the screens around the game: splash, main menu, world map, level
   introduction (choose a hero, Bismillah), pause and level complete (Alhamdulillah).
   It also banks a finished level into the save (Screens.bank). */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const t = (k, v) => MJ.i18n.t(k, v);
  const S = () => MJ.Save.data;
  const tap = () => MJ.Audio.sfx.tap();
  const done = (id) => !!(S().levels[id] && S().levels[id].done);

  const TEST = /[?&]test\b/.test(location.search);
  const Screens = {
    level: null,
    /* a level is open when it is the first one or the level before it has been finished */
    /* add ?test to the address to open every level for testing (nothing is saved as finished) */
    open(id) { const i = MJ.ORDER.indexOf(id); return !!MJ.LEVELS[id] && (TEST || i <= 0 || done(MJ.ORDER[i - 1])); },
    /* the level the Play button goes to: the first one not finished yet */
    nextUp() { return MJ.ORDER.find((id) => MJ.LEVELS[id] && !done(id)) || MJ.ORDER[0]; },
    after(id) { const n = MJ.ORDER[MJ.ORDER.indexOf(id) + 1]; return n && MJ.LEVELS[n] ? n : null; },

    /* the goal was reached: add the tokens to the total and remember the best run */
    bank(L) {
      const s = S(), r = L.run, old = s.levels[L.id] || { done: 0, stars: 0, tokens: 0 };
      s.tokens += r.tokens;
      s.levels[L.id] = { done: old.done + 1, stars: Math.max(old.stars, r.stars), tokens: Math.max(old.tokens, r.tokens) };
      MJ.Save.save(); MJ.emit('progress');
      return { id: L.id, tokens: r.tokens, stars: r.stars, total: L.total };
    },

    /* ---------- world map ---------- */
    map() {
      $('#worlds').innerHTML = MJ.WORLDS.map((w) => {
        const head = `<span class="wn">${w.id}</span><span class="wi" style="--wc:${w.color};background-image:url(art/th${w.id}.webp)"></span><div><b>${t('W.' + w.id)}</b><span></span></div>`;
        if (!Screens.open(w.levels[0])) return `<div class="wcard locked">${head}<img class="wlk" src="art/btn-lock.webp" alt="${t('locked')}"></div>`;
        const lv = w.levels.map((id, i) => {
          const rec = S().levels[id];
          if (!Screens.open(id)) return `<span class="lv lock" aria-label="${t('locked')}"></span>`;
          const st = `<i class="lvs">${[0, 1, 2].map((k) => `<img src="art/${rec && k < rec.stars ? 'star' : 'star-empty'}.webp" alt="">`).join('')}</i>`;
          return `<button class="lv go${rec && rec.done ? ' done' : ''}" data-lv="${id}" aria-label="${t('level')} ${i + 1}">${i + 1}${st}</button>`;
        }).join('');
        return `<div class="wcard open"><div class="whead">${head}</div><div class="lvrow">${lv}</div></div>`;
      }).join('');
    },

    /* ---------- level introduction: choose a hero, then Bismillah ---------- */
    intro(id) {
      /* app: the first half of the road is free */
      if (window.MoStore&&MoStore.paid(MJ.ORDER.indexOf(id) + 1, Math.ceil(MJ.ORDER.length / 2))) { MoStore.open(); return; }
      Screens.level = id; const d = MJ.LEVELS[id], L = new MJ.Level(id);
      $('#inWorld').textContent = `${t('W.' + d.world)} · ${t('level')} ${id.split('-')[1]}`; $('#inName').textContent = MJ.TEXT.en['L.' + id] ? t('L.' + id) : t('roadN', { n: id.split('-')[1] });
      $('#inFind').innerHTML = `<span><img src="${MJ.Art.tokenURL}" alt="">${L.total.tokens}</span><span><img src="art/star.webp" alt="">${L.total.stars}</span>`;
      $('#inBtns').innerHTML = `<button class="bigbtn" data-go="new"><span>${t('bismB')}</span></button>`;
      Screens.pick(); MJ.UI.show('intro'); MJ.Audio.say(t('pickS'));
    },
    pick() {
      const h = S().hero, card = (k) => `<button class="pk ${k}${h === k ? ' on' : ''}" data-h="${k}" aria-pressed="${h === k}"><img class="pp" src="art/${k}-${h === k ? 'cheer' : 'idle'}.webp" alt=""><b>${t(k === 'mo' ? 'hMo' : 'hAis')}</b></button>`;
      $('#inPick').innerHTML = `<p>${t('pickS')}</p><div>${card('mo')}${card('ais')}</div>`;
    },
    begin(id) {
      MJ.Audio.sfx.bism(); MJ.Audio.say(t('bism'));
      MJ.Game.start(id || Screens.level); if (MJ.scene !== 'play') MJ.UI.show('play');
      $('#keys').style.opacity = ''; setTimeout(() => { $('#keys').style.opacity = '.35'; }, 9000);
    },

    /* ---------- pause ---------- */
    pause() { MJ.Game.paused = true; MJ.UI.ov('pause', true); },
    resume() { MJ.UI.ov('pause', false); MJ.Game.paused = false; MJ.Input.clear(); },

    /* ---------- level complete: Alhamdulillah, then the rewards ---------- */
    done(r) {
      const hero = S().hero;
      $('#dHero').src = MJ.Art.heroURL(hero, 'cheer');
      $('#dCount').innerHTML = `<div><img src="${MJ.Art.tokenURL}" alt=""><b>${r.tokens}</b>${t('rTok')}</div>`;
      $('#dStars').innerHTML = [0, 1, 2].map((k) => `<img src="art/${k < r.stars ? 'star' : 'star-empty'}.webp" class="${k < r.stars ? 'on' : ''}" style="animation-delay:${0.3 + k * 0.25}s" alt="">`).join('');
      $('#dFactP').textContent = MJ.L(MJ.FACTS[MJ.ORDER.indexOf(r.id) % MJ.FACTS.length]);
      const nx = Screens.after(r.id); $('#dNext').style.display = nx ? '' : 'none'; $('#dNext').dataset.lv = nx || '';
      MJ.UI.ov('done', true); MJ.UI.confetti($('#doneFx')); MJ.Audio.sfx.unlock();
      MJ.Audio.say(`${t('alham')} ${t('done')}`);
    },

    init() {
      $('#splash').onclick = () => { tap(); MJ.UI.show('home', false); };
      $('#goPlay').onclick = () => { tap(); Screens.intro(Screens.nextUp()); };
      $('#goMap').onclick = () => { tap(); Screens.map(); MJ.UI.show('map'); };
      $('#setBtn').onclick = () => { tap(); MJ.Parents.openSettings(); };
      $('#parBtn').onclick = () => { tap(); MJ.UI.gate(MJ.Parents.open); };
      $('#worlds').addEventListener('click', (e) => {
        const b = e.target.closest('[data-lv]'); if (b) { tap(); Screens.intro(b.dataset.lv); return; }
        if (e.target.closest('.wcard.locked, .lv')) { MJ.Audio.sfx.oops(); MJ.UI.toast(t('lockedS')); }
      });
      $('#inPick').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; S().hero = b.dataset.h; MJ.Save.save(); MJ.Audio.sfx.sw(); MJ.Audio.say(t(S().hero === 'mo' ? 'hMo' : 'hAis')); Screens.pick(); });
      $('#inBtns').addEventListener('click', (e) => { if (e.target.closest('[data-go]')) Screens.begin(); });
      $('#pzResume').onclick = () => { tap(); Screens.resume(); };
      $('#pzRestart').onclick = () => { tap(); MJ.UI.ov('pause', false); MJ.Game.start(MJ.Game.L.id); };
      $('#pzQuit').onclick = () => { tap(); MJ.UI.ov('pause', false); MJ.Game.paused = false; MJ.UI.show('home', false); };
      $('#dNext').onclick = () => { tap(); MJ.UI.ov('done', false); Screens.level = $('#dNext').dataset.lv; Screens.begin(); };
      $('#dAgain').onclick = () => { tap(); MJ.UI.ov('done', false); MJ.Game.start(MJ.Game.L.id); };
      $('#dMap').onclick = () => { tap(); MJ.UI.ov('done', false); Screens.map(); MJ.UI.show('map'); };
      MJ.on('lang', () => { const s = MJ.scene; if (s === 'map') Screens.map(); if (s === 'intro') Screens.intro(Screens.level); });
    },
  };
  MJ.Screens = Screens;
})();
