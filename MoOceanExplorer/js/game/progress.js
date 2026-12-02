/* Mo Ocean Explorer – player progress: discoveries, treasures, puzzles, badges, explorer levels
   and finishing a world. No screen code here: it changes the save and says what is new. */
(function () {
  const OX = window.OX;
  const S = () => OX.Save.data;
  const t = (k, v) => OX.i18n.t(k, v);

  const Game = {
    /* numbers for one world: animals, hidden treasures and puzzles, found and total */
    stats(wid) {
      const s = S(), cs = OX.CREATURES.filter((c) => c.world === wid), ts = OX.TREASURES.filter((x) => x.world === wid && x.from === 'hidden');
      const pz = OX.MAPS[wid] ? OX.MAPS[wid].spots.filter((x) => x.type === 'puzzle') : [];
      return { a: cs.filter((c) => s.found[c.id]).length, aT: cs.length, t: ts.filter((x) => s.treasures[x.id]).length, tT: ts.length, p: pz.filter((x) => s.puzzles[x.id]).length, pT: pz.length };
    },
    /* meeting an animal. Returns { isNew, n } where n is how many times it has been met. */
    meet(id) {
      const s = S(), isNew = !s.found[id];
      s.found[id] = Math.min(99, (s.found[id] || 0) + 1);
      if (isNew) { s.xp += OX.XP.creature; const tk = s.aqua.tanks[0]; if (!tk.fish.includes(id)) tk.fish.push(id); }   // new friends join the first aquarium
      OX.Save.save(); OX.emit('progress');
      return { isNew, n: s.found[id] };
    },
    /* how many of an animal's facts are open: two at first, the third after meeting it again */
    factsOpen(id) { const n = S().found[id] || 0; return n >= 2 ? 3 : n ? 2 : 0; },
    take(id) {
      const s = S(); if (s.treasures[id]) return false;
      s.treasures[id] = 1; s.xp += OX.XP.treasure; OX.Save.save(); OX.emit('progress'); return true;
    },
    solved(id) {
      const s = S(), first = !s.puzzles[id];
      s.puzzles[id] = Math.min(999, (s.puzzles[id] || 0) + 1);
      if (first) s.xp += OX.XP.puzzle;
      OX.Save.save(); OX.emit('progress');
      return first;
    },
    /* Look for anything newly earned and return it as a list of notices (see UI.notice). */
    news() {
      const s = S(), out = [];
      OX.WORLDS.filter((w) => w.ready && !s.worldsDone[w.id]).forEach((w) => {
        const st = Game.stats(w.id);
        if (st.a < st.aT || st.t < st.tT || st.p < st.pT) return;
        s.worldsDone[w.id] = 1; s.xp += OX.XP.world;
        const gift = OX.TREASURES.find((x) => x.from === 'world:' + w.id);
        if (gift) s.treasures[gift.id] = 1;
        out.push({ mo: 'jump', arb: 'الْحَمْدُ لِلَّهِ', title: t('worldDone'), sub: t('worldDoneS', { w: OX.L(w.name) }), confetti: true, sfx: 'unlock', say: t('sayAlh'),
          extra: gift ? `<div class="ngift"><span>${OX.Art.treasure(gift)}</span><div>${t('legendGift', { n: OX.L(gift.name) })}</div></div>` : '' });
      });
      OX.BADGES.forEach((b) => {
        if (s.badges[b.id] || !b.test(s)) return;
        s.badges[b.id] = 1;
        out.push({ art: Game.badgeArt(b), title: OX.L(b.name), sub: t('badgeNew'), rib: t('masya'), confetti: true, sfx: 'star' });
      });
      const lv = OX.level(s.xp);
      while (s.stats.lv < lv) {
        s.stats.lv++; const L = OX.LEVELS[s.stats.lv];
        out.push({ mo: 'cheer', title: t('levelUp', { n: s.stats.lv + 1 }), sub: OX.L(L.title), rib: t('masya'), sfx: 'unlock', confetti: true,
          extra: (L.gift || []).map((g) => `<div class="ngift"><span>${Game.giftArt(g)}</span><div>${t('giftNew', { n: OX.L(OX.GIFTS[g]) })}</div></div>`).join('') });
      }
      OX.Save.save(); if (out.length) OX.emit('progress');
      return out;
    },
    badgeArt(b, off) { const i = b.icon.startsWith('art:') ? OX.Art[b.icon.slice(4)]() : `<img src="${b.icon}" alt="">`; return OX.Art.badge(i, null, off); },
    giftArt(g) {
      if (g === 'lamp') return OX.Art.lamp();
      if (g.startsWith('sub:')) return `<div class="sub">${OX.Art.sub(g.slice(4))}</div>`;
      return OX.Art.bowl();
    },
  };
  OX.Game = Game;
})();
