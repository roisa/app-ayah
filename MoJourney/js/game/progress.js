/* Journey to Jannah – progress: good deeds, badges, the wallet of Hasanat Tokens, the garden.
   No drawing and no screens here, so it can be tested on its own.
   Tokens, badges and the garden are GAME rewards. Nothing here ranks or compares players. */
(function () {
  const MJ = window.MJ;
  const S = () => MJ.Save.data;
  const P = {
    /* a good-deed mission was finished: count it, give its badge, let the garden grow */
    deed(id) {
      const s = S(), d = MJ.DEEDS[id], first = !s.deeds[id], out = { badge: null, grew: [] };
      s.deeds[id] = (s.deeds[id] || 0) + 1;
      if (d.badge && !s.badges[d.badge]) { s.badges[d.badge] = 1; out.badge = d.badge; }
      if (first) out.grew = d.grows.slice();
      MJ.Save.save(); MJ.emit('progress'); return out;
    },
    /* the level's exit was reached: bank the tokens, remember the best collection */
    finish(L, news) {
      const s = S(), r = L.run, old = s.levels[L.id] || { done: 0, stars: 0, cres: 0, tokens: 0 };
      s.tokens += r.tokens;
      s.levels[L.id] = { done: old.done + 1, stars: Math.max(old.stars, r.stars), cres: Math.max(old.cres, r.cres), tokens: Math.max(old.tokens, r.tokens) };
      s.run = null; MJ.Save.save(); MJ.emit('progress');
      return { id: L.id, tokens: r.tokens, stars: r.stars, cres: r.cres, total: L.total, deeds: L.deeds(), badges: news.badges, grew: news.grew };
    },
    grown(g) { return !!S().deeds[g.deed]; },
    /* buy a decoration with tokens, or put a bought one away / back (it stays bought) */
    decor(id) {
      const s = S(), d = MJ.GARDEN.decor.find((x) => x.id === id), st = s.garden.decor[id] || 0;   // 0 not bought, 1 placed, 2 put away
      if (!st) { if (s.tokens < d.cost) return 'need'; s.tokens -= d.cost; s.garden.decor[id] = 1; MJ.Save.save(); MJ.emit('progress'); return 'put'; }
      s.garden.decor[id] = st === 1 ? 2 : 1; MJ.Save.save(); return st === 1 ? 'away' : 'put';
    },
    levelsDone() { return Object.keys(S().levels).filter((k) => S().levels[k].done).length; },
    deedCount() { let n = 0; for (const k in S().deeds) n += S().deeds[k]; return n; },
    /* which values a child has met so far (for the parents' report) */
    values() { const v = []; if (P.levelsDone() || P.deedCount()) v.push('V.1'); return v.concat(Object.keys(S().deeds).map((d) => 'D.' + d)); },
  };
  MJ.Progress = P;
})();
