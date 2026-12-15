/* Mo Ocean Explorer – how sea animals move. Used by the exploration scene and the aquarium.
   An actor is one animal on screen. Its `mode` decides how it moves:
     swim   wanders between random points inside range (x) and band (y)
     float  drifts gently up and down around its home point (jellyfish)
     follow keeps a place beside a leader (schools of fish)
     still  stays where it is (CSS gives it a little life)
   Positions are in the units of whatever scene the actor lives in. */
(function () {
  const OX = window.OX;

  function size(html, w) { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(html); return m ? (w * +m[2]) / +m[1] : w; }

  function make(html, o) {
    const el = OX.el('div', 'act ' + (o.cls || ''));
    const inn = OX.el('div', 'in', html);
    el.appendChild(inn);
    el.style.width = o.w + 'px';
    const a = Object.assign({ el, inn, h: size(html, o.w), x: 0, y: 0, dir: -1, face: -1, mode: 'still', speed: 60, t: Math.random() * 10, boost: 0 }, o);
    a.home = { x: a.x, y: a.y };
    place(a); flip(a);
    return a;
  }
  const place = (a) => { a.el.style.transform = `translate3d(${(a.x - a.w / 2).toFixed(1)}px,${(a.y - a.h / 2).toFixed(1)}px,0)`; };
  const flip = (a) => { const s = a.face === 0 ? 1 : a.face * a.dir; if (a._s !== s) { a._s = s; a.inn.style.transform = `scaleX(${s})`; } };

  function waypoint(a) {
    const [x0, x1] = a.range, [y0, y1] = a.band;
    a.tx = OX.rand(x0, x1); a.ty = OX.rand(y0, y1);
    if (Math.abs(a.tx - a.x) < 80) a.tx = a.x + (a.x < (x0 + x1) / 2 ? 1 : -1) * OX.rand(80, 200);
  }

  function step(a, dt) {
    a.t += dt;
    if (a.mode === 'swim') {
      if (a.tx == null) waypoint(a);
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d < 14) { waypoint(a); return; }
      const sp = a.speed * (a.boost > 0 ? 3.2 : 1) * dt; a.boost -= dt;
      a.x += (dx / d) * sp; a.y += (dy / d) * sp * 0.6 + Math.sin(a.t * 2) * 6 * dt;
      if (Math.abs(dx) > 6) { a.dir = dx > 0 ? 1 : -1; flip(a); }
      place(a);
    } else if (a.mode === 'float') {
      a.x = a.home.x + Math.sin(a.t * 0.22 + a.ph) * (a.drift || 90);
      a.y = a.home.y + Math.sin(a.t * 0.5 + a.ph * 2) * (a.amp || 70);
      place(a);
    } else if (a.mode === 'follow') {
      const L = a.leader, gx = L.x - L.dir * a.ox, gy = L.y + a.oy + Math.sin(a.t * 1.6) * 8;
      a.x += (gx - a.x) * Math.min(1, dt * 2.2); a.y += (gy - a.y) * Math.min(1, dt * 2.2);
      if (a.dir !== L.dir && Math.abs(gx - a.x) < 60) { a.dir = L.dir; flip(a); }
      place(a);
    }
  }

  /* dart away from a point (a tapped fish, or Baby Mo swimming close) */
  function scare(a, fromX) {
    if (a.mode !== 'swim') return;
    const [x0, x1] = a.range; a.boost = 1.1;
    a.tx = OX.clamp(a.x + (a.x >= fromX ? 1 : -1) * OX.rand(260, 420), x0, x1); a.ty = OX.rand(a.band[0], a.band[1]);
  }

  OX.Life = { make, step, place, flip, scare, size };
})();
