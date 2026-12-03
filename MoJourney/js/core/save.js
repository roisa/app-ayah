/* Journey to Jannah – SaveManager.
   One versioned save object in localStorage ("mojj.save"). Nothing leaves the device.
   - load() never throws: a missing, broken or wrong-shaped save falls back to a clean one
     (the broken text is kept under "mojj.save.bad").
   - MIGRATIONS upgrades older saves step by step, so updates keep children's progress.
   Hasanat Tokens here are game points only; nothing in this file is a record of real deeds. */
(function () {
  const MJ = window.MJ;
  const KEY = 'mojj.save', VERSION = 1;

  const fresh = () => ({
    v: VERSION,
    tokens: 0,                 // Hasanat Tokens in the wallet (game points)
    levels: {},                // level id -> { done, stars, cres, tokens (best run) }
    deeds: {},                 // good-deed mission id -> times completed
    badges: {},                // badge id -> 1
    garden: { decor: {} },     // decorations bought with tokens (what grows comes from `deeds`)
    hero: 'mo',                // the hero the child chose to play (the other one follows and helps)
    run: null,                 // checkpoint snapshot of an unfinished level
    seen: {},                  // one-time hints already shown
    settings: { sound: true, music: true, voice: true, calm: false, hints: true, two: false },
    stats: { plays: 0, secs: 0, switches: 0 },
  });

  /* Upgrade steps for older saves: raise VERSION and add an entry keyed by the OLD version, e.g.
       1: (s) => { s.newField = 0; s.v = 2; return s; }                                        */
  const MIGRATIONS = {};

  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const int = (v, d, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.floor(MJ.clamp(v, lo, hi)) : d);
  const flags = (raw, out, max) => { if (isObj(raw)) for (const k in raw) { const n = int(raw[k], 0, 0, max || 1); if (n) out[k] = n; } };
  const ids = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' || typeof x === 'number').slice(0, 500) : []);

  /* Copy only what we understand, with safe types, on top of a clean save. */
  function sanitize(raw) {
    const s = fresh();
    if (!isObj(raw)) return s;
    s.tokens = int(raw.tokens, 0, 0, 999999);
    if (isObj(raw.levels)) for (const k in raw.levels) {
      const l = raw.levels[k]; if (!isObj(l)) continue;
      s.levels[k] = { done: int(l.done, 0, 0, 9999), stars: int(l.stars, 0, 0, 9), cres: int(l.cres, 0, 0, 9), tokens: int(l.tokens, 0, 0, 9999) };
    }
    if (raw.hero === 'ais') s.hero = 'ais';
    flags(raw.deeds, s.deeds, 9999); flags(raw.badges, s.badges); flags(raw.seen, s.seen);
    if (isObj(raw.garden)) flags(raw.garden.decor, s.garden.decor, 2);
    if (isObj(raw.run) && typeof raw.run.level === 'string') {
      const r = raw.run;
      s.run = { level: r.level, got: ids(r.got), flags: {}, tokens: int(r.tokens, 0, 0, 9999), apples: int(r.apples, 0, 0, 99) };
      flags(r.flags, s.run.flags);
    }
    if (isObj(raw.settings)) for (const k in s.settings) if (typeof raw.settings[k] === 'boolean') s.settings[k] = raw.settings[k];
    if (isObj(raw.stats)) for (const k in s.stats) s.stats[k] = int(raw.stats[k], 0, 0, 1e9);
    return s;
  }

  function load() {
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (e) { return fresh(); }
    if (text == null) return fresh();
    try {
      let raw = JSON.parse(text);
      if (!isObj(raw)) throw new Error('not an object');
      let v = int(raw.v, 1, 1, 999);
      if (v > VERSION) v = VERSION;                 // save from a newer build: read what we can
      while (v < VERSION && MIGRATIONS[v]) { raw = MIGRATIONS[v](raw); v = raw.v; }
      return sanitize(raw);
    } catch (e) {
      try { localStorage.setItem(KEY + '.bad', text); } catch (e2) {}
      return fresh();
    }
  }

  MJ.Save = {
    KEY, VERSION,
    data: load(),
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
    reload() { this.data = load(); return this.data; },
    /* Reset progress but keep the grown-ups' settings. */
    reset() { const keep = { settings: this.data.settings, hero: this.data.hero }; this.data = Object.assign(fresh(), keep); this.save(); MJ.emit('save:reset'); },
    count(k) { return Object.keys(this.data[k]).length; },
    _fresh: fresh, _sanitize: sanitize,
  };
})();
