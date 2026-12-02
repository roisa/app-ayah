/* Mo Ocean Explorer – small shared helpers. Everything hangs off one global, OX. */
(function () {
  const OX = (window.OX = window.OX || {});

  OX.$ = (s, r) => (r || document).querySelector(s);
  OX.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  OX.el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  OX.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  OX.wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Small seeded random generator, so a level can be replayed the same way in tests. */
  OX.rng = (seed) => {
    let s = seed | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let q = Math.imul(s ^ (s >>> 15), 1 | s);
      q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
      return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
    };
  };
  OX.shuffle = (arr, rnd) => {
    const a = arr.slice(), r = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* Pick the current language from a {en, id} pair (data files keep both side by side). */
  OX.L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[OX.i18n.lang] || o.en || '');
  OX.rand = (a, b) => a + Math.random() * (b - a);
  OX.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* Tiny event bus so systems do not need to know about each other. */
  const subs = {};
  OX.on = (ev, fn) => ((subs[ev] = subs[ev] || []).push(fn), fn);
  OX.emit = (ev, data) => (subs[ev] || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } });

  /* A button that must be held (parent gate, reset). Same behaviour as the other Mo games. */
  OX.holdable = (el, ms, done) => {
    let on = 0, start = 0, raf = 0;
    const ring = el.querySelector('.ring');
    const stop = () => { cancelAnimationFrame(raf); on = 0; ring && ring.style.setProperty('--p', '0%'); };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); start = performance.now(); on = 1;
      const step = (now) => {
        if (!on) return;
        const p = Math.min(1, (now - start) / ms);
        ring && ring.style.setProperty('--p', p * 100 + '%');
        if (p >= 1) { stop(); done(); return; }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, stop));
  };
})();
