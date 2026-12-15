/* Journey to Jannah – SaveManager.
   One versioned save object in localStorage ("mojj.save"). Nothing leaves the device.
   - load() never throws: a missing, broken or wrong-shaped save falls back to a clean one
     (the broken text is kept under "mojj.save.bad").
   - MIGRATIONS upgrades older saves step by step, so updates keep children's progress.
   Hasanat Tokens here are game points only; nothing in this file is a record of real deeds. */
(function () {
  const MJ = window.MJ;
  const KEY = 'mojj.save', VERSION = 2;

  const fresh = () => ({
    v: VERSION,
    tokens: 0,                 // Hasanat Tokens collected so far (game points; kept for later features)
    hero: 'mo',                // the hero the child chose to play
    levels: {},                // level id -> { done, stars (best), tokens (best run) }
    seen: {},                  // one-time hints already shown
    settings: { sound: true, music: true, voice: true, calm: false, hints: true },
    stats: { plays: 0, secs: 0 },
  });

  /* Upgrade steps for older saves, keyed by the OLD version.
     1 -> 2: the game was rebuilt as a simple classic platformer with new levels, so level
     progress starts again; the grown-ups' settings and the chosen hero are kept. */
  const MIGRATIONS = {
    1: (s) => ({ v: 2, hero: s.hero, settings: s.settings, stats: s.stats }),
  };

  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  const int = (v, d, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.floor(MJ.clamp(v, lo, hi)) : d);

  /* Copy only what we understand, with safe types, on top of a clean save. */
  function sanitize(raw) {
    const s = fresh();
    if (!isObj(raw)) return s;
    s.tokens = int(raw.tokens, 0, 0, 999999);
    if (raw.hero === 'ais') s.hero = 'ais';
    if (isObj(raw.levels)) for (const k in raw.levels) {
      const l = raw.levels[k]; if (!isObj(l)) continue;
      s.levels[k] = { done: int(l.done, 0, 0, 9999), stars: int(l.stars, 0, 0, 9), tokens: int(l.tokens, 0, 0, 9999) };
    }
    if (isObj(raw.seen)) for (const k in raw.seen) if (raw.seen[k]) s.seen[k] = 1;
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
    _fresh: fresh, _sanitize: sanitize,
  };
})();
