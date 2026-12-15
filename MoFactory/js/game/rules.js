/* Mo Factory – game rules (pure logic, no screen code).
   Turns a level's data into a playable round, decides whether a drop is right, and gives stars.
   It has no DOM in it, so the same file runs in the automated tests under Node. */
(function () {
  const MF = (typeof window !== 'undefined' ? window : globalThis).MF;
  const little = (age) => age !== 'big';

  /* A rule matches an item when every property in the rule is equal. */
  function matches(rule, item) {
    const a = MF.Products.attrs(item);
    for (const k in rule) if (String(a[k]) !== String(rule[k])) return false;
    return true;
  }

  /* Ages 3-6 get a shorter round unless the level says exactly what they get. */
  const fewer = (q) => Math.max(1, Math.round(q * 0.67));

  function expand(products, age, hasOverride) {
    const out = [];
    products.forEach(([spec, q]) => {
      const n = little(age) && !hasOverride ? fewer(q) : q;
      for (let i = 0; i < n; i++) out.push(MF.Products.parse(spec));
    });
    return out;
  }

  /* Mix the items, but never start with a long run of the same thing. */
  function mix(items, rnd) {
    let best = MF.shuffle(items, rnd);
    const key = (i) => i.p + i.size + i.n + (i.goal || '');
    const run = (a) => { let m = 1, c = 1; for (let i = 1; i < a.length; i++) { c = key(a[i]) === key(a[i - 1]) ? c + 1 : 1; m = Math.max(m, c); } return m; };
    for (let t = 0; t < 12 && run(best) > 2; t++) { const s = MF.shuffle(items, rnd); if (run(s) < run(best)) best = s; }
    return best;
  }

  /* Build one playable round from level data. */
  function build(level, age, rnd) {
    rnd = rnd || Math.random;
    const lv = Object.assign({}, level, little(age) && level.little ? level.little : {});
    const over = little(age) && !!level.little;
    const round = { id: level.id, type: lv.type, slots: lv.slots || 4, age, targets: [], stream: [], order: [], rounds: null, stations: [] };
    let uid = 1;
    const tag = (it) => ((it.uid = uid++), it);

    if (lv.type === 'sort') {
      round.targets = lv.targets.map((rule, i) => ({ id: 't' + i, kind: 'chute', rule, need: 0, have: 0 }));
      round.stream = mix(expand(lv.products, age, over && !!level.little.products), rnd).map(tag);
      round.stream.forEach((it) => { const t = round.targets.find((t) => matches(t.rule, it)); if (t) t.need++; });
      round.order = round.targets.map((t) => ({ rule: t.rule, n: t.need, have: 0, target: t.id }));
    } else if (lv.type === 'order') {
      round.order = lv.order.map((o) => ({ rule: o.match, n: o.n, have: 0, sum: !little(age) && o.sum ? o.sum : null }));
      round.targets = [{ id: 'box', kind: 'box' }, { id: 'share', kind: 'share' }];
      round.stream = mix(expand(lv.products, age, over && !!level.little.products), rnd).map(tag);
    } else if (lv.type === 'pattern') {
      round.rounds = lv.rounds.map((r) => {
        const len = r.show + r.blanks, seq = [];
        for (let i = 0; i < len; i++) seq.push(r.unit[i % r.unit.length]);
        return { seq, show: r.show, answers: seq.slice(r.show), extras: r.extras || [] };
      });
      round.targets = [{ id: 'tray', kind: 'tray' }, { id: 'share', kind: 'share' }];
      round.order = [{ pattern: true, n: round.rounds.reduce((a, r) => a + r.answers.length, 0), have: 0 }];
      round.patternStream = (k) => mix(round.rounds[k].answers.concat(round.rounds[k].extras).map((s) => MF.Products.parse(s)), rnd).map(tag);
      round.stream = round.patternStream(0);
    } else if (lv.type === 'produce') {
      round.stations = lv.stations.slice();
      round.targets = lv.stations.map((s) => ({ id: s, kind: 'station', station: s })).concat([{ id: 'box', kind: 'box' }]);
      round.order = lv.order.map((o) => ({ make: o.make, p: o.p, n: o.n, have: 0 }));
      const raw = [];
      round.order.forEach((o) => { for (let i = 0; i < o.n; i++) raw.push(Object.assign(MF.Products.parse(o.p), { goal: o.make, step: 0 })); });
      round.stream = mix(raw, rnd).map(tag);
    } else throw new Error('Unknown level type: ' + lv.type);

    round.total = round.type === 'sort' ? round.stream.length : round.order.reduce((a, o) => a + o.n, 0);
    round.newItem = (spec) => tag(MF.Products.parse(spec));
    return round;
  }

  /* Where must this item go next on a production line? Returns a station id or "box". */
  function nextStop(item) {
    const path = MF.RECIPES[item.goal] || [];
    return item.step < path.length ? path[item.step] : 'box';
  }

  /* Decide what happens when `item` is dropped on `target`.
     Returns { ok, why } – `why` is a short reason used for the friendly hint. */
  function judge(round, item, target, state) {
    if (round.type === 'sort') return matches(target.rule, item) ? { ok: true } : { ok: false, why: 'wrongChute' };
    if (round.type === 'order') {
      if (target.kind === 'share') return { ok: true, share: true };
      const line = round.order.find((o) => matches(o.rule, item));
      if (!line) return { ok: false, why: 'notInOrder' };
      if (line.have >= line.n) return { ok: false, why: 'enough' };
      return { ok: true, line };
    }
    if (round.type === 'pattern') {
      if (target.kind === 'share') return { ok: true, share: true };
      return item.p === state.expected ? { ok: true } : { ok: false, why: 'wrongPattern' };
    }
    if (round.type === 'produce') {
      const stop = nextStop(item);
      if (target.id === stop) {
        if (stop !== 'box') return { ok: true };
        const line = round.order.find((o) => o.make === item.goal && o.p === item.p && o.have < o.n);
        return line ? { ok: true, line } : { ok: false, why: 'enough' };
      }
      return { ok: false, why: stop === 'box' ? 'toBox' : 'needs:' + stop };
    }
    return { ok: false };
  }

  /* The right place for an item (used by hints and by the tests). */
  function correctTarget(round, item, state) {
    if (round.type === 'sort') return round.targets.find((t) => matches(t.rule, item)) || null;
    if (round.type === 'order') {
      const line = round.order.find((o) => matches(o.rule, item));
      return round.targets[line && line.have < line.n ? 0 : 1];
    }
    if (round.type === 'pattern') return round.targets[item.p === state.expected ? 0 : 1];
    if (round.type === 'produce') { const s = nextStop(item); return round.targets.find((t) => t.id === s); }
    return null;
  }

  /* Stars come from care, never from speed. Younger children get more room. */
  function stars(mistakes, age) {
    const three = little(age) ? 2 : 1, two = little(age) ? 5 : 3;
    return mistakes <= three ? 3 : mistakes <= two ? 2 : 1;
  }
  const coinsFor = (level, st, first) => (level.rewards && level.rewards.coins || 10) + st * 5 + (first ? 0 : 0);

  /* Check level data for mistakes. Returns a list of problems (empty = fine). */
  function validate(level) {
    const errs = [], id = 'Level ' + level.id + ': ';
    ['little', 'big'].forEach((age) => {
      let r; try { r = build(level, age, MF.rng(level.id * 7 + (age === 'big' ? 1 : 0))); } catch (e) { errs.push(id + e.message); return; }
      if (r.type === 'sort') {
        r.stream.forEach((it) => { const hits = r.targets.filter((t) => matches(t.rule, it)).length; if (hits !== 1) errs.push(`${id}${age}: ${it.p}@${it.size}#${it.n} fits ${hits} chutes`); });
        r.targets.forEach((t) => { if (!t.need) errs.push(`${id}${age}: a chute gets nothing (${JSON.stringify(t.rule)})`); });
        if (r.targets.length > 4) errs.push(id + 'more than 4 chutes');
      }
      if (r.type === 'order') r.order.forEach((o) => { const have = r.stream.filter((it) => matches(o.rule, it)).length; if (have < o.n) errs.push(`${id}${age}: not enough for ${JSON.stringify(o.rule)}`); if (o.sum && o.sum[0] + o.sum[1] !== o.n) errs.push(id + 'sum does not add up'); });
      if (r.type === 'pattern') r.rounds.forEach((p, k) => { if (p.seq.length > 8) errs.push(`${id}pattern ${k} is longer than 8`); p.extras.forEach((x) => { if (p.answers.includes(x)) errs.push(`${id}pattern ${k}: extra "${x}" is also an answer`); }); });
      if (r.type === 'produce') {
        r.order.forEach((o) => { const path = MF.RECIPES[o.make]; if (!path) errs.push(id + 'no recipe for ' + o.make); else path.forEach((s) => { if (!r.stations.includes(s)) errs.push(`${id}recipe ${o.make} needs station ${s}`); }); });
        if (r.stations.length > 4) errs.push(id + 'more than 4 stations');
      }
      if (!r.stream.length) errs.push(id + age + ': nothing on the belt');
    });
    if (!level.name || !level.name.en || !level.name.id) errs.push(id + 'needs a name in EN and ID');
    if (!level.objectives || !level.objectives.length) errs.push(id + 'needs learning objectives');
    return errs;
  }

  MF.Rules = { matches, build, judge, correctTarget, nextStop, stars, coinsFor, validate };
})();
