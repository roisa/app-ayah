/* Mo Factory – SaveManager.
   One versioned save object in localStorage ("mofa.save"). Nothing leaves the device.
   - load() never throws: a missing, broken or wrong-shaped save falls back to a clean one
     (the broken text is kept under "mofa.save.bad" so nothing is silently destroyed).
   - MIGRATIONS upgrades older saves step by step, so future updates keep children's progress. */
(function () {
  const MF = window.MF;
  const KEY = 'mofa.save', VERSION = 1;

  const fresh = () => ({
    v: VERSION,
    age: 'little',                       // 'little' (3-6) or 'big' (6-10)
    coins: 0,
    worlds: { w1: { open: 1, stars: {} } }, // per world: highest open level, stars per level
    unlockedWorlds: ['w1'],
    machines: ['belt', 'colorSort'],     // machines the child has met so far
    found: {},                           // collection book: product id -> 1
    factory: { belt: 'classic', wall: 'sunny', deco: [], owned: ['belt:classic', 'wall:sunny'] },
    settings: { sound: true, music: true, voice: true, calm: false, hints: true },
    stats: { plays: 0, wins: 0, mistakes: 0, skills: {} },
  });

  /* Upgrade steps for older saves. When the save shape changes: raise VERSION and add an entry
     keyed by the OLD version that returns the object in the next version's shape, e.g.
       1: (s) => { s.newField = 0; s.v = 2; return s; }                                   */
  const MIGRATIONS = {};

  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const num = (v, d, lo, hi) => (typeof v === 'number' && isFinite(v) ? MF.clamp(Math.floor(v), lo, hi) : d);

  /* Copy only what we understand, with safe types, on top of a clean save. */
  function sanitize(raw) {
    const s = fresh();
    if (!isObj(raw)) return s;
    s.age = raw.age === 'big' ? 'big' : 'little';
    s.coins = num(raw.coins, 0, 0, 999999);
    if (isObj(raw.worlds)) for (const w in raw.worlds) {
      const rw = raw.worlds[w]; if (!isObj(rw)) continue;
      const out = { open: num(rw.open, 1, 1, 999), stars: {} };
      if (isObj(rw.stars)) for (const k in rw.stars) { const n = num(rw.stars[k], 0, 0, 3); if (n) out.stars[k] = n; }
      s.worlds[w] = out;
    }
    if (Array.isArray(raw.unlockedWorlds)) s.unlockedWorlds = [...new Set(['w1', ...raw.unlockedWorlds.filter((x) => typeof x === 'string')])];
    if (Array.isArray(raw.machines)) s.machines = [...new Set([...s.machines, ...raw.machines.filter((x) => typeof x === 'string')])];
    if (isObj(raw.found)) for (const k in raw.found) if (raw.found[k]) s.found[k] = 1;
    if (isObj(raw.factory)) {
      const f = raw.factory;
      if (Array.isArray(f.owned)) s.factory.owned = [...new Set([...s.factory.owned, ...f.owned.filter((x) => typeof x === 'string')])];
      if (typeof f.belt === 'string' && s.factory.owned.includes('belt:' + f.belt)) s.factory.belt = f.belt;
      if (typeof f.wall === 'string' && s.factory.owned.includes('wall:' + f.wall)) s.factory.wall = f.wall;
      if (Array.isArray(f.deco)) s.factory.deco = f.deco.filter((d) => typeof d === 'string' && s.factory.owned.includes('deco:' + d));
    }
    if (isObj(raw.settings)) for (const k in s.settings) if (typeof raw.settings[k] === 'boolean') s.settings[k] = raw.settings[k];
    if (isObj(raw.stats)) {
      ['plays', 'wins', 'mistakes'].forEach((k) => (s.stats[k] = num(raw.stats[k], 0, 0, 1e9)));
      if (isObj(raw.stats.skills)) for (const k in raw.stats.skills) s.stats.skills[k] = num(raw.stats.skills[k], 0, 0, 1e9);
    }
    return s;
  }

  function load() {
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (e) { return fresh(); }
    if (text == null) return fresh();
    try {
      let raw = JSON.parse(text);
      if (!isObj(raw)) throw new Error('not an object');
      let v = num(raw.v, 1, 1, 999);
      if (v > VERSION) v = VERSION;                 // save from a newer build: read what we can
      while (v < VERSION && MIGRATIONS[v]) { raw = MIGRATIONS[v](raw); v = raw.v; }
      return sanitize(raw);
    } catch (e) {
      try { localStorage.setItem(KEY + '.bad', text); } catch (e2) {}
      return fresh();
    }
  }

  const Save = {
    KEY, VERSION,
    data: load(),
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
    reload() { this.data = load(); return this.data; },
    /* Reset progress but keep the grown-ups' settings (sound, calm mode, age). */
    reset() {
      const keep = { settings: this.data.settings, age: this.data.age };
      this.data = Object.assign(fresh(), keep);
      this.save();
      MF.emit('save:reset');
    },
    world(id) { return (this.data.worlds[id] = this.data.worlds[id] || { open: 1, stars: {} }); },
    totalStars(id) { const s = this.world(id).stars; return Object.keys(s).reduce((a, k) => a + s[k], 0); },
    addCoins(n) { this.data.coins = Math.max(0, this.data.coins + n); this.save(); MF.emit('coins', this.data.coins); },
    _fresh: fresh, _sanitize: sanitize,
  };
  MF.Save = Save;
})();
