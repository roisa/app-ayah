/* Journey to Jannah – the screens around the game: splash, main menu, world map, level
   introduction (Bismillah), pause, level complete (Alhamdulillah), Garden of Good Deeds,
   badges and heroes. */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const t = (k, v) => MJ.i18n.t(k, v);
  const S = () => MJ.Save.data;
  const tap = () => MJ.Audio.sfx.tap();

  const Screens = {
    level: null, newGrown: [],

    /* ---------- world map ---------- */
    map() {
      $('#worlds').innerHTML = MJ.WORLDS.map((w) => {
        const head = `<span class="wn">${w.id}</span><span class="wi" style="--wc:${w.color}"><img src="${w.icon}" alt=""></span><div><b>${t('W.' + w.id)}</b><span>${t('V.' + w.id)}</span></div>`;
        if (!w.levels) return `<div class="wcard locked">${head}<img class="wlk" src="art/ui/padlock.webp" alt="${t('soon')}"></div>`;
        const lv = w.levels.map((id, i) => {
          const ready = !!MJ.LEVELS[id], rec = S().levels[id];
          if (!ready) return `<span class="lv" aria-label="${t('soon')}"><img class="lk" src="art/ui/padlock.webp" alt=""></span>`;
          const st = rec ? `<i class="lvs">${[0, 1, 2].map((k) => `<img src="art/w/star.webp" class="${k < rec.stars ? '' : 'off'}" alt="">`).join('')}</i>` : '';
          return `<button class="lv go${rec && rec.done ? ' done' : ''}" data-lv="${id}" aria-label="${t('level')} ${i + 1}">${i + 1}${st}</button>`;
        }).join('');
        return `<div class="wcard open"><div class="whead">${head}</div><div class="lvrow">${lv}</div></div>`;
      }).join('');
    },

    /* ---------- level introduction: we begin with Bismillah ---------- */
    intro(id) {
      Screens.level = id; const d = MJ.LEVELS[id], L = new MJ.Level(id), run = S().run && S().run.level === id;
      $('#inWorld').textContent = t('W.' + d.world); $('#inName').textContent = t('L.' + id); $('#inDesc').textContent = t('L.' + id + '.s'); $('#inLearn').textContent = t('V.' + d.world);
      $('#inFind').innerHTML = `<span><img src="${MJ.Art.tokenURL}" alt="">${L.total.tokens}</span><span><img src="art/w/star-item.webp" alt="">${L.total.stars}</span><span><img src="art/w/crescent.webp" alt="">${L.total.cres}</span><span><img src="art/w/heart.webp" alt="">${MJ.DEED_ORDER.length}</span>`;
      $('#inBtns').innerHTML = run
        ? `<button class="bigbtn" data-go="cont"><img src="art/w/flag-3.webp" alt=""><span>${t('cont')}</span></button><button class="pill" data-go="new">${t('fresh')}</button>`
        : `<button class="bigbtn" data-go="new"><img src="ui/play.webp" alt=""><span>${t('bismB')}</span></button>`;
      Screens.pick(); MJ.UI.show('intro'); MJ.Audio.say(t('pickS'));
    },
    /* choose who to play; the other hero comes along and helps */
    pick() {
      const h = S().hero, card = (k, pic, sym) => `<button class="pk ${k}${h === k ? ' on' : ''}" data-h="${k}" aria-pressed="${h === k}"><img class="pp" src="${pic}" alt=""><b><img src="${sym}" alt="">${t(k === 'mo' ? 'hMo' : 'hAis')}</b><small>${t(k === 'mo' ? 'pkMo' : 'pkAis')}</small></button>`;
      $('#inPick').innerHTML = `<p>${t('pickS')}</p><div>${card('mo', 'art/mo/mo.webp', 'art/w/star.webp')}${card('ais', MJ.Art.aisFace, 'art/w/crescent.webp')}</div>`;
    },
    begin(cont) {
      MJ.Audio.sfx.bism(); MJ.Audio.say(t('bism'));
      MJ.Game.start(Screens.level, cont); MJ.UI.show('play');
      setTimeout(() => { $('#keys').style.opacity = '.35'; }, 9000); $('#keys').style.opacity = '';
    },

    /* ---------- pause ---------- */
    pause() { MJ.Game.paused = true; Screens.renderPause(); MJ.UI.ov('pause', true); },
    resume() { MJ.UI.ov('pause', false); MJ.Game.paused = false; MJ.Input.clear(); },
    renderPause() { const on = S().settings.two; $('#togTwo').innerHTML = `<button class="tog${on ? ' on' : ''}" role="switch" aria-checked="${!!on}"><span>${t('two')}</span><i></i></button>`; },

    /* ---------- level complete: Alhamdulillah, then the rewards ---------- */
    done(r) {
      const img = (src) => `<img src="${src}" alt="">`;
      $('#dCount').innerHTML = `<div>${img(MJ.Art.tokenURL)}<b>${r.tokens}</b>${t('rTok')}</div><div>${img('art/w/star-item.webp')}<b>${r.stars}/${r.total.stars}</b>${t('rStar')}</div><div>${img('art/w/crescent.webp')}<b>${r.cres}/${r.total.cres}</b>${t('rCres')}</div>`;
      $('#dDeeds').innerHTML = MJ.DEED_ORDER.map((id) => {
        const ok = r.deeds.includes(id);
        return `<div class="${ok ? '' : 'off'}">${img(MJ.DEEDS[id].icon)}<span><b>${ok ? '✓ ' : ''}${t('D.' + id)}</b>${ok ? t('D.' + id + '.s') : ''}</span></div>`;
      }).join('') + (r.deeds.length ? '' : `<p>${t('noDeeds')}</p>`);
      let news = '';
      if (r.badges.length) news += `<div class="dnews"><b>${t('newBadge')}</b>${r.badges.map((b) => { const bd = MJ.BADGES.find((x) => x.id === b); return `<span><i class="medal" style="--mc:${bd.color}">${img(bd.icon)}</i>${t('B.' + b)}</span>`; }).join('')}</div>`;
      if (r.grew.length) news += `<div class="dnews"><b>${t('gardenGrew')}</b>${r.grew.map((g) => { const it = MJ.GARDEN.grown.find((x) => x.id === g); return `<span>${img(it.id === 'bloop' ? MJ.Art.bloopURL : it.img)}${t('G.' + g)}</span>`; }).join('')}</div>`;
      $('#dNews').innerHTML = news; Screens.newGrown = r.grew.slice();
      const fact = MJ.FACTS[r.deeds[0] || 'help']; $('#dFactP').textContent = MJ.L(fact);
      MJ.UI.ov('done', true); MJ.UI.confetti($('#doneFx')); MJ.Audio.sfx.unlock();
      MJ.Audio.say(`${t('alham')} ${t('done')}`);
    },

    /* ---------- Garden of Good Deeds ---------- */
    garden() {
      const s = S(), G = MJ.GARDEN, st = $('#gStage'); let html = '', any = false;
      const put = (src, x, y, w, cls, z) => (html += `<img src="${src}" class="${cls || ''}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;z-index:${Math.round(y * 100) + (z || 0)}" alt="">`);
      G.grown.forEach((g) => { if (!MJ.Progress.grown(g)) return; any = true; const fresh = Screens.newGrown.includes(g.id) ? ' new' : ''; g.spots.forEach((p) => put(g.face ? MJ.Art.bloopURL : g.img, p[0], p[1], p[2], (g.hop ? 'hop' : '') + fresh)); });
      G.decor.forEach((d) => { if (s.garden.decor[d.id] === 1) { any = true; put(d.img, d.at[0], d.at[1], d.at[2], d.hop ? 'hop' : ''); } });
      st.innerHTML = html; $('#gEmpty').style.display = any ? 'none' : '';
      if (Screens.newGrown.length) { MJ.Audio.sfx.grow(); Screens.newGrown = []; }
      $('#gGrown').innerHTML = G.grown.map((g) => { const on = MJ.Progress.grown(g); return `<span class="${on ? '' : 'off'}"><img src="${g.face ? MJ.Art.bloopURL : g.img}" alt=""><span>${t('G.' + g.id)}<small>${t('D.' + g.deed)}</small></span></span>`; }).join('')
        + G.later.map((g) => `<span class="off"><img src="art/ui/padlock.webp" alt=""><span>${t('G.' + g.id)}<small>${t('D.' + g.deed)}</small></span></span>`).join('');
      $('#gShop').innerHTML = G.decor.map((d) => {
        const o = s.garden.decor[d.id] || 0, poor = !o && s.tokens < d.cost;
        return `<button class="gitem${o === 1 ? ' own' : o === 2 ? ' away' : poor ? ' poor' : ''}" data-d="${d.id}"><img class="pic" src="${d.img}" alt=""><b>${t('X.' + d.id)}</b><span class="cost">${o ? (o === 1 ? '✓ ' + t('gPut') : t('gAway')) : `<img src="${MJ.Art.tokenURL}" alt="">${d.cost}`}</span></button>`;
      }).join('');
    },

    badges() {
      const s = S(); $('#bdN').textContent = `${MJ.Save.count('badges')}/${MJ.BADGES.length}`;
      $('#bdGrid').innerHTML = MJ.BADGES.map((b) => `<div class="bd"><i class="medal${s.badges[b.id] ? '' : ' off'}" style="--mc:${b.color}"><img src="${b.icon}" alt=""></i><b>${t('B.' + b.id)}</b><small>${t('B.' + b.id + '.s')}</small></div>`).join('');
    },

    heroes() {
      const ab = (ids) => ids.map((a) => `<div><b>${t('A.' + a)}</b>${t('A.' + a + '.s')}</div>`).join('');
      $('#hCards').innerHTML = `
        <div class="hcard mo"><img class="hp" src="art/mo/mo.webp" alt=""><h3><img src="art/w/star.webp" alt="">${t('hMo')}</h3><p>${t('hMoS')}</p><h4>${t('star')}</h4><div class="abil">${ab(['jump', 'dash', 'bounce', 'light'])}</div><p class="later">${t('later')}</p></div>
        <div class="hcard ais"><img class="hp" src="${MJ.Art.AIS_OFFICIAL ? 'art/ais/ais.webp' : MJ.Art.aisFace}" alt=""><h3><img src="art/w/crescent.webp" alt="">${t('hAis')}</h3><p>${t('hAisS')}</p><h4>${t('cres')}</h4><div class="abil">${ab(['glide', 'moon', 'bridge', 'mswitch'])}</div><p class="later">${t('later')}</p></div>`;
    },

    init() {
      $('#splash').onclick = () => { tap(); MJ.UI.show('home', false); };
      $('#goPlay').onclick = () => { tap(); Screens.intro('1-1'); };
      $('#goMap').onclick = () => { tap(); Screens.map(); MJ.UI.show('map'); };
      $('#goGarden').onclick = () => { tap(); Screens.garden(); MJ.UI.show('garden'); };
      $('#goBadges').onclick = () => { tap(); Screens.badges(); MJ.UI.show('badges'); };
      $('#goHeroes').onclick = () => { tap(); Screens.heroes(); MJ.UI.show('heroes'); };
      $('#setBtn').onclick = () => { tap(); MJ.Parents.openSettings(); };
      $('#parBtn').onclick = () => { tap(); MJ.UI.gate(MJ.Parents.open); };
      $('#worlds').addEventListener('click', (e) => {
        const b = e.target.closest('[data-lv]'); if (b) { tap(); Screens.intro(b.dataset.lv); return; }
        if (e.target.closest('.wcard.locked, .lv:not(.go)')) { MJ.Audio.sfx.oops(); MJ.UI.toast(t('soon')); }
      });
      $('#inPick').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; S().hero = b.dataset.h; MJ.Save.save(); MJ.Audio.sfx.sw(); MJ.Audio.say(t(S().hero === 'mo' ? 'hMo' : 'hAis')); Screens.pick(); });
      $('#inBtns').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) Screens.begin(b.dataset.go === 'cont'); });
      $('#pzResume').onclick = () => { tap(); Screens.resume(); };
      $('#pzRestart').onclick = () => { tap(); MJ.UI.ov('pause', false); S().run = null; MJ.Game.start(MJ.Game.L.id, false); };
      $('#pzQuit').onclick = () => { tap(); MJ.UI.ov('pause', false); MJ.Game.paused = false; MJ.UI.show('home', false); };
      $('#togTwo').addEventListener('click', () => { const st = S().settings; st.two = !st.two; MJ.Save.save(); tap(); Screens.renderPause(); MJ.Game.two = st.two && !MJ.touch; document.body.classList.toggle('two', MJ.Game.two); MJ.Game.heroes.forEach((h) => (h.hold = false)); MJ.Game.active = MJ.Game.heroes[S().hero === 'ais' && !MJ.Game.two ? 1 : 0]; MJ.Game.who(); });
      $('#dGarden').onclick = () => { tap(); MJ.UI.ov('done', false); Screens.garden(); MJ.UI.show('garden'); };
      $('#dAgain').onclick = () => { tap(); MJ.UI.ov('done', false); MJ.Game.start(MJ.Game.L.id, false); };
      $('#dMap').onclick = () => { tap(); MJ.UI.ov('done', false); Screens.map(); MJ.UI.show('map'); };
      $('#gShop').addEventListener('click', (e) => {
        const b = e.target.closest('[data-d]'); if (!b) return; const r = MJ.Progress.decor(b.dataset.d);
        if (r === 'need') { MJ.Audio.sfx.oops(); MJ.UI.toast(t('gNeed')); return; }
        MJ.Audio.sfx[r === 'put' ? 'grow' : 'place'](); MJ.UI.toast(t(r === 'put' ? 'gPut' : 'gAway')); Screens.garden(); MJ.UI.renderTop();
      });
      MJ.on('lang', () => { const s = MJ.scene; if (s === 'map') Screens.map(); if (s === 'garden') Screens.garden(); if (s === 'badges') Screens.badges(); if (s === 'heroes') Screens.heroes(); if (s === 'play') MJ.Game.objective(); if (s === 'intro') Screens.pick(); });
      MJ.on('save:reset', () => { Screens.newGrown = []; });
    },
  };
  MJ.Screens = Screens;
})();
