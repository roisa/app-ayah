/* Mo Ocean Explorer – SaveManager.
   One versioned save object in localStorage ("moox.save"). Nothing leaves the device.
   - load() never throws: a missing, broken or wrong-shaped save falls back to a clean one
     (the broken text is kept under "moox.save.bad" so nothing is silently destroyed).
   - MIGRATIONS upgrades older saves step by step, so future updates keep children's progress. */
(function () {
  const OX = window.OX;
  const KEY = 'moox.save', VERSION = 1;

  const tank = () => ({
    bg: 'reef', light: 'day', fish: [],
    items: [
      { k: 'rock-big', x: 0.16, y: 0.86, s: 1 }, { k: 'coral-branch', x: 0.3, y: 0.84, s: 1 },
      { k: 'seagrass', x: 0.74, y: 0.84, s: 1 }, { k: 'coral-brain', x: 0.86, y: 0.88, s: 1 },
    ],
  });

  const fresh = () => ({
    v: VERSION,
    easy: false,                         // simplified navigation for the youngest players
    xp: 0,
    found: {},                           // creature id -> times met (1 = discovered)
    treasures: {},                       // treasure id -> 1
    puzzles: {},                         // puzzle id -> times finished
    badges: {},                          // badge id -> 1
    worldsDone: {},                      // world id -> 1
    sub: 'yellow',                       // colour of Baby Mo's explorer sub
    aqua: { cur: 0, tanks: [tank(), tank(), tank()] },
    settings: { sound: true, music: true, voice: true, calm: false, hints: true },
    stats: { dives: 0, hints: 0, lv: 0 },   // lv: highest explorer level already celebrated
  });

  /* Upgrade steps for older saves. When the save shape changes: raise VERSION and add an entry
     keyed by the OLD version that returns the object in the next version's shape, e.g.
       1: (s) => { s.newField = 0; s.v = 2; return s; }                                   */
  const MIGRATIONS = {};

  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const num = (v, d, lo, hi) => (typeof v === 'number' && isFinite(v) ? OX.clamp(v, lo, hi) : d);
  const int = (v, d, lo, hi) => Math.floor(num(v, d, lo, hi));
  const flags = (raw, out, max) => { if (isObj(raw)) for (const k in raw) { const n = int(raw[k], 0, 0, max || 1); if (n) out[k] = n; } };

  /* Copy only what we understand, with safe types, on top of a clean save. */
  function sanitize(raw) {
    const s = fresh();
    if (!isObj(raw)) return s;
    s.easy = raw.easy === true;
    s.xp = int(raw.xp, 0, 0, 999999);
    flags(raw.found, s.found, 99); flags(raw.treasures, s.treasures); flags(raw.puzzles, s.puzzles, 999);
    flags(raw.badges, s.badges); flags(raw.worldsDone, s.worldsDone);
    if (typeof raw.sub === 'string') s.sub = raw.sub;
    if (isObj(raw.aqua) && Array.isArray(raw.aqua.tanks)) {
      s.aqua.cur = int(raw.aqua.cur, 0, 0, 2);
      raw.aqua.tanks.slice(0, 3).forEach((t, i) => {
        if (!isObj(t)) return;
        const o = s.aqua.tanks[i];
        if (typeof t.bg === 'string') o.bg = t.bg;
        if (typeof t.light === 'string') o.light = t.light;
        if (Array.isArray(t.fish)) o.fish = [...new Set(t.fish.filter((x) => typeof x === 'string'))].slice(0, 20);
        if (Array.isArray(t.items)) o.items = t.items.filter((it) => isObj(it) && typeof it.k === 'string').slice(0, 40)
          .map((it) => ({ k: it.k, x: num(it.x, 0.5, 0, 1), y: num(it.y, 0.8, 0, 1), s: num(it.s, 1, 0.5, 2) }));
      });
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

  const Save = {
    KEY, VERSION,
    data: load(),
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
    reload() { this.data = load(); return this.data; },
    /* Reset progress but keep the grown-ups' settings. */
    reset() {
      const keep = { settings: this.data.settings, easy: this.data.easy };
      this.data = Object.assign(fresh(), keep);
      this.save();
      OX.emit('save:reset');
    },
    tank() { return this.data.aqua.tanks[this.data.aqua.cur]; },
    count(k) { return Object.keys(this.data[k]).length; },
    _fresh: fresh, _sanitize: sanitize, _tank: tank,
  };
  OX.Save = Save;
})();
