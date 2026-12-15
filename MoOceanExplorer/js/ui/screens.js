/* Mo Ocean Explorer – menu screens: splash, main menu, world map, world introduction,
   treasures, explorer profile and badges. Each one only reads data and draws it. */
(function () {
  const OX = window.OX, $ = OX.$, A = () => OX.Art;
  const t = (k, v) => OX.i18n.t(k, v);
  const S = () => OX.Save.data;
  const tap = () => OX.Audio.sfx.tap();

  const Home = {
    built: false,
    build() {
      /* fish drifting past, and a little reef along the bottom */
      const fish = [['art/fish/reef-fish-orange.webp', 12, 58, 16, 0, -1], ['art/creatures/clownfish.webp', 30, 46, 22, -7, -1], ['art/fish/reef-fish-blue.webp', 22, 50, 19, -12, -1], ['art/fish/reef-fish-purple.webp', 62, 44, 25, -3, -1], ['art/creatures/green-sea-turtle.webp', 72, 84, 34, -16, 1]];
      $('#homeFish').innerHTML = fish.map(([src, y, w, d, dl, face], i) => { const rtl = i % 2 === 1; return `<img src="${src}" alt="" class="${rtl ? 'rtl' : ''}" style="--y:${y}%;--w:${w}px;--d:${d}s;--dl:${dl}s;--f:${rtl ? (face === -1 ? 1 : -1) : face === 1 ? 1 : -1}">`; }).join('');
      const f = $('#homeFloor'); const at = (html, left, w, b) => `<div class="hf" style="left:${left}%;width:${w};bottom:${b || 16}%">${html}</div>`;
      f.innerHTML = at(A().coralFan('purple'), -3, 'min(26vw,18vh)') + at(A().coralBranch('pink'), 16, 'min(18vw,13vh)', 10) + at(A().seagrass(), 30, 'min(18vw,12vh)', 6) + at(A().coralBrain('orange'), 52, 'min(22vw,14vh)', 4) + at(A().anemone('pink'), 68, 'min(24vw,16vh)', 8) + at(A().coralBranch('orange'), 86, 'min(20vw,15vh)') +
        `<div class="hf-sand" style="background-image:${A().sand()}"></div>`;
      Home.built = true;
    },
    render() { if (!Home.built) Home.build(); OX.UI.renderTop(); OX.Prayer.renderChip(Date.now()); },
    init() {
      $('#splash').addEventListener('click', () => { OX.Audio.sfx.bubbles(); OX.UI.show('home', false); });
      $('#goExplore').onclick = () => { tap(); Worlds.show(); };
      $('#goAqua').onclick = () => { tap(); OX.Aqua.show(); };
      $('#goBook').onclick = () => { tap(); OX.Book.show(); };
      $('#goTreasure').onclick = () => { tap(); Treasures.show(); };
      $('#goProfile').onclick = () => { tap(); Profile.show(); };
      $('#setBtn').onclick = () => { tap(); OX.Parents.openSettings(); };
      OX.on('scene', ({ s }) => { if (s === 'home') Home.render(); });
    },
  };

  /* ---------- world map: six portholes down a winding current ---------- */
  const Worlds = {
    show() { Worlds.render(); OX.UI.show('worlds'); },
    port(w, locked) { return `${A().world[w.id]()}<div class="wpv">${w.preview.map((p) => `<img src="${p}" alt="">`).join('')}</div>`; },
    render() {
      const total = OX.Save.count('found');
      $('#wmap').innerHTML = OX.WORLDS.map((w) => {
        const open = w.ready && total >= w.need && OX.Access.canEnter(w.id), st = w.ready ? OX.Game.stats(w.id) : null;
        const done = st ? st.a + st.t + st.p : 0, all = st ? st.aT + st.tT + st.pT : 1;
        const info = open ? `<i class="wprog"><i style="width:${Math.round((done / all) * 100)}%"></i></i><span>${t('wProg', { a: st.a, b: st.aT })}</span>`
          : `<span>${OX.L(w.tag)}</span><span class="wsoon">${w.ready ? t('needFind', { n: w.need }) : total >= w.need ? t('soon') : t('needFind', { n: w.need })}</span>`;
        return `<button class="wnode${open ? '' : ' locked'}" data-w="${w.id}"><div class="wport">${Worlds.port(w)}${open ? `<img class="wgo" src="ui/play.webp" alt="">` : `<img class="wlock" src="art/ui/padlock.webp" alt="">`}</div><div class="winfo"><b class="fun">${OX.L(w.name)}</b>${info}</div></button>`;
      }).join('');
    },
    init() {
      $('#wmap').addEventListener('click', (e) => {
        const b = e.target.closest('[data-w]'); if (!b) return; const w = OX.world(b.dataset.w);
        if (b.classList.contains('locked')) { OX.Audio.sfx.oops(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); OX.UI.toast(w.ready || OX.Save.count('found') < w.need ? t('needFind', { n: w.need }) : t('soonT')); return; }
        tap(); Intro.show(w.id);
      });
      OX.on('lang', () => { if (OX.scene === 'worlds') Worlds.render(); });
    },
  };

  /* ---------- world introduction, with the Bismillah before the dive ---------- */
  const Intro = {
    show(wid) {
      const w = OX.world(wid); OX.Screens.world = wid;
      $('#inPort').innerHTML = Worlds.port(w); $('#inName').textContent = OX.L(w.name); $('#inLearn').textContent = OX.L(w.learn);
      $('#inFind').innerHTML = OX.CREATURES.filter((c) => c.world === wid).map((c) => `<span class="${S().found[c.id] ? '' : 'off'}">${A().creature(c)}</span>`).join('');
      OX.UI.show('intro');
      setTimeout(() => { if (OX.scene === 'intro') OX.Audio.say(`${OX.L(w.name)}. ${OX.L(w.learn)} ${t('bismS')}`); }, 500);
    },
    init() { $('#inGo').onclick = () => { OX.Audio.sfx.bism(); OX.Audio.say(t('sayBism')); OX.Explore.enter(OX.Screens.world); }; },
  };

  /* ---------- treasures ---------- */
  const RAR = ['common', 'uncommon', 'rare', 'legendary'];
  const Treasures = {
    show() { Treasures.render(); OX.UI.show('treasures'); },
    render() {
      const s = S();
      $('#trN').textContent = `${OX.Save.count('treasures')}/${OX.TREASURES.length}`;
      $('#trShelf').innerHTML = RAR.map((r) => {
        const list = OX.TREASURES.filter((x) => x.rarity === r); if (!list.length) return '';
        return `<h4>${t('rar.' + r)}</h4><div class="trow">${list.map((x) => `<button class="tr ${r}${s.treasures[x.id] ? '' : ' off'}" data-id="${x.id}"><span>${A().treasure(x)}</span><b>${s.treasures[x.id] ? OX.L(x.name) : '???'}</b><em class="rar">${t('rar.' + r)}</em></button>`).join('')}</div>`;
      }).join('');
    },
    init() {
      $('#trShelf').addEventListener('click', (e) => {
        const b = e.target.closest('[data-id]'); if (!b) return; const x = OX.treasure(b.dataset.id);
        if (b.classList.contains('off')) { OX.Audio.sfx.bubble(); OX.UI.toast(t(x.from === 'hidden' ? 'trHintHidden' : x.from.startsWith('puzzle') ? 'trHintPuzzle' : 'trHintWorld')); return; }
        OX.Audio.sfx.sparkle(); OX.UI.burst(b, '#ffc928'); OX.Audio.say(OX.L(x.name));
      });
    },
  };

  /* ---------- explorer profile ---------- */
  const Profile = {
    show() { Profile.render(); OX.UI.show('profile'); },
    render() {
      const s = S(), lv = OX.level(s.xp), L = OX.LEVELS[lv], N = OX.LEVELS[lv + 1];
      const pct = N ? Math.round(((s.xp - L.xp) / (N.xp - L.xp)) * 100) : 100;
      const subs = Object.keys(A().SUBS).map((c) => { const ok = c === 'yellow' || OX.owns('sub:' + c); return `<button data-sub-c="${c}" class="${s.sub === c ? 'on' : ''}${ok ? '' : ' off'}" aria-label="${c}"><div class="sub">${A().sub(c)}</div>${ok ? '' : `<img class="lk" src="ui/lock.webp" alt="">`}</button>`; }).join('');
      const lampOn = OX.owns('lamp');
      $('#profIn').innerHTML = `
        <div class="pcard"><img class="pmo" src="art/mo/mo-jump.webp" alt="Baby Mo"><h3>${OX.L(L.title)}</h3><span class="lvl">${t('level', { n: lv + 1 })}</span>
          <div class="xpbar"><i style="width:${pct}%"></i><b>${N ? `${s.xp} / ${N.xp}` : t('maxLevel')}</b></div>
          <p class="pnext">${N ? t('nextGift', { n: OX.L(OX.GIFTS[(N.gift || [])[0]] || N.title) }) : t('allGifts')}</p>
          <div class="pstats"><div><b>${OX.Save.count('found')}</b>${t('nAnimals')}</div><div><b>${OX.Save.count('treasures')}</b>${t('nTreasures')}</div><div><b>${OX.Save.count('puzzles')}</b>${t('nHelped')}</div><div><b>${OX.Save.count('badges')}</b>${t('badges')}</div></div></div>
        <button class="widebtn" id="toBadges"><img src="art/ui/award.webp" alt=""><span>${t('badges')}</span></button>
        <div class="pcard"><h4>${t('mySub')}</h4><div class="subs">${subs}</div></div>
        <div class="pcard"><h4>${t('myGear')}</h4><div class="gear${lampOn ? '' : ' off'}"><span>${A().lamp()}</span><div><b>${OX.L(OX.GIFTS.lamp)}</b><small>${t(lampOn ? 'lampOn' : 'lampOff')}</small></div></div></div>`;
    },
    init() {
      $('#profIn').addEventListener('click', (e) => {
        if (e.target.closest('#toBadges')) { tap(); Badges.show(); return; }
        const b = e.target.closest('[data-sub-c]'); if (!b) return;
        if (b.classList.contains('off')) { OX.Audio.sfx.oops(); OX.UI.toast(t('subLocked')); return; }
        OX.Audio.sfx.place(); S().sub = b.dataset.subC; OX.Save.save(); Profile.render(); OX.UI.renderTop();
      });
      OX.on('lang', () => { if (OX.scene === 'profile') Profile.render(); });
    },
  };

  /* ---------- badges ---------- */
  const Badges = {
    show() { Badges.render(); OX.UI.show('badges'); },
    render() {
      const s = S();
      $('#bdN').textContent = `${OX.Save.count('badges')}/${OX.BADGES.length}`;
      $('#bdGrid').innerHTML = OX.BADGES.map((b) => `<button class="bd" data-id="${b.id}">${OX.Game.badgeArt(b, !s.badges[b.id])}<b class="fun">${OX.L(b.name)}</b><small>${s.badges[b.id] ? t('earned') : OX.L(b.how)}</small></button>`).join('');
    },
    init() {
      $('#bdGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; const d = OX.BADGES.find((x) => x.id === b.dataset.id); if (S().badges[d.id]) { OX.Audio.sfx.sparkle(); OX.UI.burst(b, '#ffc928'); } else OX.Audio.sfx.bubble(); OX.Audio.say(`${OX.L(d.name)}. ${OX.L(d.how)}`); });
    },
  };

  OX.Screens = { Home, Worlds, Intro, Treasures, Profile, Badges, world: null,
    init() { [Home, Worlds, Intro, Treasures, Profile, Badges].forEach((x) => x.init()); OX.on('lang', () => { if (OX.scene === 'treasures') Treasures.render(); if (OX.scene === 'badges') Badges.render(); }); } };
})();
