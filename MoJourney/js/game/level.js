/* Journey to Jannah – Level: turns the level data (js/data/levels.js) into a grid of tiles,
   runs the things in it (tokens, stars, blocks, Mischief Makers, checkpoint, the masjid) and draws
   it. It knows nothing about menus or saving; it reports to MJ.Game.

   Tiles:  '#' garden floor   'T' tree stump   'B' plain block   '?' token block   'S' star block
           'U' used block     '=' grass platform (can be jumped through from below)
           'A' bow block      'C' hat block                                                     */
(function () {
  const MJ = window.MJ, S = MJ.TILE, ROWS = MJ.ROWS, FLOOR = MJ.FLOOR, GY = MJ.GY;
  const A = () => MJ.Art, I = () => MJ.Art.IMG;
  const INK = '#4a2c14', SOLID = '#TB?SUAC', WET = 'jp';

  class Level {
    constructor(id) {
      const d = (this.d = MJ.LEVELS[id]); this.id = id; this.world = MJ.WORLDS[d.world - 1]; this.cols = d.w; this.w = d.w * S; this.t = 0;
      const g = (this.g = []); for (let r = 0; r < ROWS; r++) g.push(new Array(d.w).fill(' '));
      const gap = new Array(d.w).fill(false); d.gaps.forEach(([a, b]) => { for (let c = a; c <= b; c++) gap[c] = true; });
      for (let c = 0; c < d.w; c++) if (!gap[c]) for (let r = FLOOR; r < ROWS; r++) g[r][c] = '#';
      const col = (list, ch) => list.forEach(([c, h]) => { if (!gap[c]) for (let r = FLOOR - h; r < FLOOR; r++) g[r][c] = ch; });
      col(d.hills || [], '#'); col(d.stumps || [], 'T');
      (d.blocks || []).forEach(([c, y, str]) => { for (let i = 0; i < str.length; i++) g[FLOOR - y][c + i] = str[i]; });
      (d.plats || []).forEach(([c, y, n]) => { for (let i = 0; i < n; i++) g[FLOOR - y][c + i] = '='; });

      this.items = [];
      const put = (type, c, y) => this.items.push({ type, x: (c + 0.5) * S, y: (FLOOR - y + 0.5) * S, got: false, ph: this.items.length * 0.7 });
      (d.tokens || []).forEach(([a, b, y, arc]) => { for (let c = a; c <= b; c++) put('token', c, arc ? y + Math.sin((c - a) / Math.max(1, b - a) * Math.PI) * 1.2 : y); });
      (d.stars || []).forEach(([c, y]) => put('star', c - 0.5, y));
      (d.rainbows || []).forEach(([c, y]) => put('rainbow', c, y));
      (d.bows || []).forEach(([c, y]) => put('bow', c, y));          // a bow lying in the open: just walk into it
      (d.horses || []).forEach((c) => this.items.push({ type: 'horse', x: (c + 0.5) * S, y: this.topAt(c) - 36, got: false, ph: c }));
      /* water (swimming levels): everything between two columns, below the surface */
      this.water = d.swim ? { x0: d.swim.from * S, x1: (d.swim.to + 1) * S, y0: (FLOOR - d.swim.top) * S } : null;
      this.shots = [];
      this.foes = (d.foes || []).map(([c, kind, hgt]) => WET.includes(kind)
        ? { kind, wet: true, x: c * S + 4, y: (FLOOR - hgt) * S - 20, hx: c * S + 4, hy: (FLOOR - hgt) * S - 20, w: 40, h: 40, vx: -1, t: c * 1.3, on: true, squash: 0 }
        : kind === 'g' ? { kind, x: c * S + 1, y: this.topAt(c) - 44, w: 46, h: 44, vx: -(36 + (d.tier || d.world) * 2), vy: 0, t: c, on: true, squash: 0, hop: 9, hp: 2, hurt: 0 }
        : { kind, x: c * S + 5, y: this.topAt(c) - 36, w: 38, h: 36, vx: -(kind === 'o' ? 34 : 50) - (d.tier || d.world) * 4, vy: 0, t: c, on: true, squash: 0, hop: 1 + (c % 3) * 0.4 });
      let blockTokens = 0, blockStars = 0; g.forEach((row) => row.forEach((ch) => { if (ch === '?') blockTokens++; if (ch === 'S') blockStars++; }));
      this.total = { tokens: this.items.filter((i) => i.type === 'token').length + blockTokens, stars: this.items.filter((i) => i.type === 'star').length + blockStars };
      this.run = { tokens: 0, stars: 0, bops: 0, oops: 0 };
      this.start = { x: 2.5 * S, feet: this.topAt(2) };
      this.cp = this.start;
      this.flags = (d.flags || [d.flag]).map((fc) => ({ c: fc, x: (fc + 0.5) * S, feet: this.topAt(fc), up: 0, hit: false })); this.flag = this.flags[0];
      this.goal = { x: (d.goal + 0.5) * S, feet: this.topAt(d.goal) };
      this.tips = (d.tips || []).map(([c, k]) => ({ x: c * S, k, seen: false }));
      this.bumps = []; this.pops = [];
    }

    at(c, r) { return r < 0 || r >= ROWS || c < 0 || c >= this.cols ? ' ' : this.g[r][c]; }
    solid(c, r) { return SOLID.includes(this.at(c, r)); }
    ledge(c, r) { return this.at(c, r) === '='; }
    /* y of the first thing to stand on in a column, looking down from the top */
    topAt(c) { for (let r = 1; r < ROWS; r++) if (this.g[r][c] === '#' || this.g[r][c] === 'T') return r * S; return GY; }

    inWater(h) { const w = this.water; return !!w && h.cx > w.x0 && h.cx < w.x1 && h.y + h.h * 0.55 > w.y0; }
    /* horses do not swim: the horse waits on the shore where the hero got off */
    leaveHorse(h) { h.riding = false; const c = MJ.clamp(Math.floor(this.water.x0 / S) - 2, 0, this.cols - 1); this.items.push({ type: 'horse', x: (c + 0.5) * S, y: this.topAt(c) - 36, got: false, ph: 0 }); }
    /* the second button: shoot an arrow (bow) or throw the special hat, which comes back */
    fire(h) {
      const T = MJ.TUNE;
      if (h.weapon === 'bow') { if (h.fireCd > 0 || this.shots.filter((q) => q.type === 'arrow').length >= 3) return; h.fireCd = T.arrowWait; h.aimT = 0.32; this.shots.push({ type: 'arrow', x: h.cx + h.face * 22, y: h.y + (h.riding ? 14 : 26), dir: h.face, t: 0 }); MJ.Audio.sfx.dash(); }
      else if (h.weapon === 'hat') { if (h.hatOut) return; h.hatOut = true; this.shots.push({ type: 'hat', x: h.cx + h.face * 18, y: h.y + (h.riding ? -20 : 18), dir: h.face, t: 0 }); MJ.Audio.sfx.sw(); }
    }
    updateShots(dt, hero) {
      const T = MJ.TUNE, G = MJ.Game;
      for (const q of this.shots) {
        q.t += dt;
        if (q.type === 'arrow') { q.x += q.dir * T.arrow * dt; if (q.t > T.arrowLife || this.solid(Math.floor(q.x / S), Math.floor(q.y / S))) { q.dead = true; G.puff(q.x, q.y, '#fff', 3); } }
        else if (q.t < T.hatOut) q.x += q.dir * T.hatSpeed * dt;
        else { const dx = hero.cx - q.x, dy = hero.y + 20 - q.y, d = Math.hypot(dx, dy), st = (T.hatSpeed + 120) * dt; if (d < Math.max(24, st) || hero.bub) { q.dead = true; hero.hatOut = false; } else { q.x += dx / d * st; q.y += dy / d * st; } }
        for (const f of this.foes) if (f.on && !f.wet && !f.squash && q.x > f.x - 10 && q.x < f.x + f.w + 10 && q.y > f.y - 30 && q.y < f.y + f.h + 8) { this.bop(f, null); if (q.type === 'arrow') { q.dead = true; break; } }
        /* the hat also picks up tokens on its way */
        if (q.type === 'hat') for (const it of this.items) if (!it.got && it.type === 'token' && Math.abs(it.x - q.x) < 28 && Math.abs(it.y - q.y) < 30) { it.got = true; this.run.tokens++; G.tokenSound(); G.fly(it.x, it.y, '#hTok'); G.hud(); }
      }
      this.shots = this.shots.filter((q) => !q.dead);
    }

    /* the hero's head hit a tile from below */
    bump(c, r, hero) {
      const ch = this.at(c, r), G = MJ.Game, x = (c + 0.5) * S, y = r * S;
      if (!'B?SUAC'.includes(ch)) return;
      this.bumps.push({ c, r, t: 0 });
      if (ch === '?') { this.g[r][c] = 'U'; this.run.tokens++; this.pops.push({ x, y, t: 0, star: false }); MJ.Audio.sfx.token(3); G.fly(x, y - 40, '#hTok', 0.25); G.float('+1', x, y - 30); }
      else if (ch === 'S') { this.g[r][c] = 'U'; this.run.stars++; this.pops.push({ x, y, t: 0, star: true }); MJ.Audio.sfx.star(); G.burst(x, y - 30, '#ffe066'); G.cheer('masya'); }
      else if (ch === 'A' || ch === 'C') { this.g[r][c] = 'U'; hero.weapon = ch === 'A' ? 'bow' : 'hat'; hero.hatOut = false; this.shots = this.shots.filter((q) => q.type !== 'hat'); this.pops.push({ x, y, t: 0, pic: ch === 'A' ? 'bow' : 'peci' }); MJ.Audio.sfx.unlock(); G.burst(x, y - 30, '#b8f5e0'); G.tip(ch === 'A' ? 'gotBow' : 'gotHat'); G.armed(); }
      else MJ.Audio.sfx.bump();
      /* a Mischief Maker standing on a bumped block is bopped too */
      for (const f of this.foes) if (f.on && !f.squash && Math.abs(f.x + f.w / 2 - x) < S * 0.7 && Math.abs(f.y + f.h - y) < 6) this.bop(f, null);
      G.hud();
    }
    /* a Mischief Maker is hit. Grumble (the one with the crown) needs two hits, unless the rainbow shield does it. */
    bop(f, hero, strong) {
      if (f.hp > 1 && !strong) { f.hp--; f.hurt = 0.35; f.vx = -f.vx * 1.25; MJ.Audio.sfx.boing(); MJ.Game.puff(f.x + f.w / 2, f.y, '#e8d0ff', 6); return; }
      f.squash = 0.001; this.run.bops++; this.run.tokens++; MJ.Audio.sfx.boing();
      MJ.Game.fly(f.x + f.w / 2, f.y, '#hTok'); MJ.Game.float('+1', f.x + f.w / 2, f.y - 16); MJ.Game.puff(f.x + f.w / 2, f.y + f.h, '#fff', 6); MJ.Game.hud();
    }

    update(dt, hero, pad) {
      this.t += dt; const G = MJ.Game;
      this.bumps = this.bumps.filter((b) => (b.t += dt) < 0.18); this.pops = this.pops.filter((p) => (p.t += dt) < 0.5);
      for (const fl of this.flags) if (fl.hit && fl.up < 1) fl.up = Math.min(1, fl.up + dt * 2);

      if (!hero.bub) {
        for (const it of this.items) {
          if (it.got || Math.abs(hero.cx - it.x) > 32 || Math.abs(hero.y + hero.h / 2 - it.y) > 44) continue;
          it.got = true;
          if (it.type === 'horse') { if (hero.riding || hero.inWater) { it.got = false; continue; } hero.riding = true; MJ.Audio.sfx.hello(); G.burst(it.x, it.y, '#ffe9a8'); G.tip('gotHorse'); continue; }
          if (it.type === 'bow') { if (hero.weapon === 'bow') { it.got = false; continue; } hero.weapon = 'bow'; hero.hatOut = false; this.shots = this.shots.filter((q) => q.type !== 'hat'); MJ.Audio.sfx.unlock(); G.burst(it.x, it.y, '#b8f5e0'); G.tip('gotBow'); G.armed(); continue; }
          if (it.type === 'rainbow') { hero.shield = MJ.TUNE.shieldTime; MJ.Audio.sfx.unlock(); G.burst(it.x, it.y, '#ff8ad8'); G.burst(it.x, it.y, '#7fe0ff'); G.tip('gotShield'); continue; }
          if (it.type === 'token') { this.run.tokens++; G.tokenSound(); G.fly(it.x, it.y, '#hTok'); }
          else { this.run.stars++; MJ.Audio.sfx.star(); G.burst(it.x, it.y, '#ffe066'); G.cheer('masya'); }
          G.hud();
        }
        for (const fl of this.flags) if (!fl.hit && Math.abs(hero.cx - fl.x) < 40) { fl.hit = true; this.cp = { x: fl.x, feet: fl.feet }; MJ.Audio.sfx.check(); G.toast('checkpoint'); G.puff(fl.x, fl.feet - 90, '#ffe066', 12); }
        for (const tp of this.tips) if (!tp.seen && hero.cx > tp.x) { tp.seen = true; G.tip(tp.k); }
        if (hero.y > ROWS * S + 40) G.oops('pit');                                   // fell in a gap
        if (hero.cx > this.goal.x + 50 && hero.onGround) G.finish();                // at the masjid door
      }

      this.updateShots(dt, hero);
      /* Mischief Makers: walk (or hop), turn round at walls and edges */
      for (const f of this.foes) {
        if (!f.on) continue;
        if (f.squash) { if ((f.squash += dt) > 0.45) { f.on = false; G.puff(f.x + f.w / 2, f.y + f.h - 6, f.kind === 'o' ? '#ffb86b' : '#8fd0ff', 8); } continue; }
        if (f.x > G.cam + G.vw + 150 || f.x + f.w < G.cam - 300) continue;      // asleep until they are near the screen
        if (f.wet) {                                                            // sea animals: only to swim around, never bopped
          f.t += dt; if (f.kind === 'j') f.y = f.hy + Math.sin(f.t * 1.6) * 30; else { const nx = f.hx + Math.sin(f.t * 0.9) * S * 2; f.vx = nx - f.x; f.x = nx; }
          if (!hero.bub && hero.safe <= 0 && !(hero.shield > 0) && !hero.cheer && hero.x < f.x + f.w - 8 && hero.x + hero.w > f.x + 8 && hero.y < f.y + f.h - 8 && hero.feet > f.y + 8) G.oops('foe');
          continue;
        }
        f.t += dt; f.vy = Math.min(900, f.vy + 2200 * dt); if (f.hurt > 0) f.hurt -= dt;
        const dir = Math.sign(f.vx), mid = Math.floor((f.y + f.h / 2) / S), feetR = Math.floor((f.y + f.h + 2) / S);
        const front = Math.floor((f.x + f.w / 2 + dir * (f.w / 2 + 3)) / S), ground = this.solid(Math.floor((f.x + f.w / 2) / S), feetR) || this.ledge(Math.floor((f.x + f.w / 2) / S), feetR);
        if (this.solid(front, mid) || f.x <= 0 || f.x + f.w >= this.w || (ground && !this.solid(front, feetR) && !this.ledge(front, feetR))) f.vx = -f.vx;
        f.x += f.vx * dt; f.y += f.vy * dt;
        const r = Math.floor((f.y + f.h) / S), c = Math.floor((f.x + f.w / 2) / S);
        if (f.vy >= 0 && (this.solid(c, r) || this.ledge(c, r)) && f.y + f.h - f.vy * dt <= r * S + 1) { f.y = r * S - f.h; f.vy = 0; if (f.kind === 'o' && (f.hop -= dt) <= 0) { f.hop = 1.7; f.vy = -560; } }
        if (f.y > ROWS * S + 80) f.on = false;
        /* meeting the hero: land on top = bop and bounce; touch from the side = oops */
        if (hero.bub || hero.cheer) continue;
        if (hero.shield > 0) { if (hero.x < f.x + f.w + 14 && hero.x + hero.w > f.x - 14 && hero.y < f.y + f.h + 6 && hero.feet > f.y - 10) { this.bop(f, hero, true); G.burst(f.x + f.w / 2, f.y + f.h / 2, '#fff3a0'); } continue; }   // the rainbow shield: just run into them
        if (hero.safe > 0 || f.hurt > 0) continue;
        if (hero.x < f.x + f.w - 4 && hero.x + hero.w > f.x + 4 && hero.y < f.y + f.h && hero.feet > f.y + 4) {
          if (hero.vy > 60 && hero.feet - f.y < 26) { this.bop(f, hero); hero.y = f.y - hero.h; hero.vy = -(pad.jump ? MJ.TUNE.stompHold : MJ.TUNE.stomp); hero.jumping = false; hero.squash = 0.15; }
          else G.oops('foe');
        }
      }
    }

    /* ---------- drawing ---------- */
    draw(c, cam, vw, top) {
      const t = this.t, im = I(), c0 = Math.max(0, Math.floor(cam / S) - 1), c1 = Math.min(this.cols - 1, Math.ceil((cam + vw) / S) + 1), g = this.g;
      /* what lies in the gaps: water in most worlds, glowing lava in the fire worlds, nothing (a dark pit) on the moon and other dry places */
      const gapKind = this.world.gap || 'water';
      if (gapKind !== 'none') {
        const lava = gapKind === 'lava', wy = GY + 34; let gr = c.createLinearGradient(0, wy, 0, wy + 120); gr.addColorStop(0, lava ? '#ffc03a' : '#6fd3ff'); gr.addColorStop(1, lava ? '#e2400f' : '#2b86e6');
        c.fillStyle = gr; c.fillRect(cam - 60, wy, vw + 120, 700);
        c.strokeStyle = lava ? 'rgba(255,245,170,.85)' : 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round';
        for (let x = Math.floor((cam - 60) / 46) * 46; x < cam + vw + 60; x += 46) { const y = wy + 4 + Math.sin(t * 2 + x * 0.05) * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 7, x + 24, y); c.stroke(); }
      }

      /* garden floor: earth first, then a strip of grass on every top edge */
      const gi = im['ground' + this.d.world], tw = 768, th = gi ? tw * gi.height / gi.width : 122;
      c.fillStyle = this.world.dirt;
      for (let r = 0; r < ROWS; r++) for (let x = c0; x <= c1; x++) if (g[r][x] === '#') { c.fillRect(x * S - 0.5, r * S, S + 1, r === ROWS - 1 ? 400 : S + 1); }
      /* a soft shade on the open sides of the earth, so steps and gap edges are easy to see in every world */
      for (let r = 0; r < ROWS; r++) for (let x = c0; x <= c1; x++) if (g[r][x] === '#') { const hgt = r === ROWS - 1 ? 400 : S; [[-1, 0], [1, S - 10]].forEach(([dx, off]) => { if (this.at(x + dx, r) === '#' || x + dx < 0 || x + dx >= this.cols) return; const sg = c.createLinearGradient(x * S + (dx < 0 ? 0 : S), 0, x * S + (dx < 0 ? 12 : S - 12), 0); sg.addColorStop(0, 'rgba(40,20,60,.22)'); sg.addColorStop(1, 'rgba(40,20,60,0)'); c.fillStyle = sg; c.fillRect(x * S + (dx < 0 ? 0 : S - 12), r * S, 12, hgt); }); }
      c.fillStyle = this.world.dirt;
      if (gi) for (let r = 0; r < ROWS; r++) for (let x = c0; x <= c1; x++) {
        if (g[r][x] !== '#' || this.at(x, r - 1) === '#') continue;
        let e = x; while (e + 1 <= c1 && g[r][e + 1] === '#' && this.at(e + 1, r - 1) !== '#') e++;
        const x0 = x * S, wd = (e - x + 1) * S, lEdge = this.at(x - 1, r) !== '#', rEdge = this.at(e + 1, r) !== '#';
        c.save(); c.beginPath(); MJ.rr(c, x0 - (lEdge ? 0 : 30), r * S - 7, wd + (lEdge ? 0 : 30) + (rEdge ? 0 : 30), S + 60, 20); c.rect(x0, r * S + 30, wd, 30); c.clip();
        c.beginPath(); c.rect(x0, r * S - 7, wd, th + 4); c.clip();
        for (let i = Math.floor(x0 / tw); i * tw < x0 + wd; i++) {
          if (i % 2) { c.save(); c.translate(i * tw + tw, r * S - 5); c.scale(-1, 1); c.drawImage(gi, 0, 0, tw + 1, th); c.restore(); } else c.drawImage(gi, i * tw, r * S - 5, tw + 1, th);
        }
        c.restore(); x = e;
      }

      /* stumps, platforms, blocks */
      for (let x = c0; x <= c1; x++) for (let r = 0; r < ROWS; r++) if (g[r][x] === 'T' && this.at(x, r - 1) !== 'T') { let n = 1; while (this.at(x, r + n) === 'T') n++; if (this.water) { const ch = n * S + 14, cw = Math.min(S + 36, ch * im.coral.width / im.coral.height); c.drawImage(im.coral, x * S + S / 2 - cw / 2, r * S - 10, cw, ch); } else A().stump(c, x * S + 2, r * S, S - 4, n * S); }
      for (let r = 0; r < ROWS; r++) for (let x = c0; x <= c1; x++) {
        const ch = g[r][x];
        if (ch === '=') { let s0 = x; while (this.at(s0 - 1, r) === '=') s0--; let e = x; while (this.at(e + 1, r) === '=') e++; A().shadow(c, (s0 + e + 1) / 2 * S, this.topAt(Math.min(this.cols - 1, x)) + 6, (e - s0 + 1) * S * 0.36, 0.1); A().slice3(c, im[this.world.plat], s0 * S - 10, r * S - (this.world.plat === 'plat-cloud' ? 8 : 9), (e - s0 + 1) * S + 20, 58); x = e; }
        else if ('B?SU'.includes(ch)) { const b = this.bumps.find((q) => q.c === x && q.r === r), oy = b ? -Math.sin(b.t / 0.18 * Math.PI) * 10 : 0; A().block(c, ch, x * S, r * S + oy, S); }
      }
      /* a token or star popping out of a block */
      for (const p of this.pops) { const k = p.t / 0.5, y = p.y - 18 - Math.sin(k * Math.PI) * 60; c.globalAlpha = 1 - k * k; if (p.pic) A().stand(c, im[p.pic], p.x, y + 22, 44); else if (p.star) c.drawImage(im.star, p.x - 23, y - 22, 46, 43); else A().token(c, p.x, y, 16, k * 14); c.globalAlpha = 1; }

      /* checkpoint flag and the garden arch at the end */
      for (const f of this.flags) if (f.x > cam - 100 && f.x < cam + vw + 100) { const fi = im[f.up > 0.5 ? 'flag-up' : 'flag-down'], fk = 118 / fi.height; c.drawImage(fi, f.x - 6, f.feet + 6 - 118, fi.width * fk, 118); }
      /* the masjid at the end of the road: light glows from it and the door is where the level ends */
      const ex = this.goal.x + 70, ey = this.goal.feet;
      if (ex > cam - 260 && ex < cam + vw + 260) {
        const gl = c.createRadialGradient(ex, ey - 130, 20, ex, ey - 130, 230); gl.addColorStop(0, 'rgba(255,250,200,.8)'); gl.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = gl; c.fillRect(ex - 240, ey - 370, 480, 380);
        /* every world has its own masjid (art/masjidN.webp, and masjidNo.webp with the doors open); the doors swing open as the hero comes near */
        const hr = MJ.Game.hero, near = MJ.Game.won || (hr && hr.cx > this.goal.x - 190), wid = this.world.id;
        if (near && !this.doorOpen) { this.doorOpen = t; MJ.Audio.sfx.unlock(); MJ.Game.burst(ex, ey - 70, '#fff3a0'); }
        const shut = im['masjid' + wid] || im.masjid, mi = (this.doorOpen && im['masjid' + wid + 'o']) || shut, mh = im['masjid' + wid] ? mi.height * 0.6 : 300;
        const pop = this.doorOpen ? Math.max(0, 1 - (t - this.doorOpen) / 0.35) : 0;
        A().shadow(c, ex, ey + 6, 150, 0.16); A().stand(c, mi, ex, ey + 10, mh, false, 0, 1 + pop * 0.05, 1 + pop * 0.05);
        for (let i = 0; i < 4; i++) { const a = (Math.sin(t * 2 + i * 1.7) + 1) / 2; c.globalAlpha = a; A().sparkle(c, ex - 142 + i * 95, ey - 290 + (i % 2) * 50, 11); } c.globalAlpha = 1;
      }

      /* tokens and stars */
      for (const it of this.items) {
        if (it.got || it.x < cam - 40 || it.x > cam + vw + 40) continue;
        const by = it.y + Math.sin(t * 3 + it.ph) * 3;
        if (it.type === 'horse') { A().shadow(c, it.x, it.y + 40, 30, 0.18); A().stand(c, im.pony, it.x, it.y + 42 - Math.abs(Math.sin(t * 3)) * 5, 84); const by2 = it.y - 62 + Math.sin(t * 3) * 3; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(it.x, by2, 17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#00aa0c'; c.beginPath(); c.moveTo(it.x - 8, by2 - 3); c.lineTo(it.x + 8, by2 - 3); c.lineTo(it.x, by2 + 9); c.closePath(); c.fill(); continue; }
        if (it.type === 'rainbow') { A().rainbowStar(c, it.x, by, t); continue; }
        if (it.type === 'bow') { if (MJ.Game.hero && MJ.Game.hero.weapon === 'bow') c.globalAlpha = 0.45; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(it.x, by, 30 + Math.sin(t * 4) * 3, 0, 7); c.fill(); c.drawImage(im.bow, it.x - 14, by - 26, 28, 52); A().sparkle(c, it.x + 22, by - 22 + Math.sin(t * 5) * 3, 6); c.globalAlpha = 1; continue; }
        if (it.type === 'token') A().token(c, it.x, by, 16, t * 3 + it.ph);
        else { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(it.x, by, 30 + Math.sin(t * 4 + it.ph) * 3, 0, 7); c.fill(); c.drawImage(im.star, it.x - 25, by - 23, 50, 47); }
      }

      /* Mischief Makers */
      for (const m of this.foes) {
        if (!m.on || m.x > cam + vw + 60 || m.x + m.w < cam - 60) continue;
        if (m.wet) { const wi = m.kind === 'j' ? im.jelly : im.puffer, pw = m.kind === 'j' ? 56 : 68, ph = pw * wi.height / wi.width; c.save(); c.translate(m.x + m.w / 2, m.y + m.h / 2 + (m.kind === 'j' ? Math.sin(m.t * 4) * 2 : 0)); if (m.kind === 'p' && m.vx < 0) c.scale(-1, 1); c.drawImage(wi, -pw / 2, -ph / 2, pw, ph); c.restore(); continue; }
        const x = m.x + m.w / 2, y = m.y + m.h + 3;
        if (m.squash) { A().foe(c, m.kind, x, y, m.kind === 'g' ? 70 : 56, 0, 1, true); continue; }
        if (m.kind === 'g') { A().shadow(c, x, this.topAt(Math.floor(x / S)) + 4, 26, 0.2); if (!(m.hurt > 0 && Math.floor(t * 20) % 2)) A().foe(c, 'g', x, y - Math.abs(Math.sin(m.t * 6)) * 2, 70, m.t, Math.sign(m.vx) || 1); continue; }
        A().shadow(c, x, this.topAt(Math.floor(x / S)) + 4, 20, 0.18);
        A().foe(c, m.kind, x, y - Math.abs(Math.sin(m.t * 8)) * 3, 56, m.t, Math.sign(m.vx) || 1);
      }

      /* arrows and the flying hat */
      for (const q of this.shots) {
        c.save(); c.translate(q.x, q.y);
        if (q.type === 'arrow') { if (q.dir < 0) c.scale(-1, 1); c.drawImage(im.arrow, -21, -7.5, 42, 15); }
        else { c.rotate(q.t * 16 * q.dir); c.drawImage(im.peci, -20, -13.5, 40, 27); }
        c.restore();
      }

      /* water over everything in a swimming level: a blue veil, a wavy surface, rising bubbles */
      const w = this.water;
      if (w && w.x1 > cam && w.x0 < cam + vw) {
        const a = Math.max(w.x0, cam - 20), b = Math.min(w.x1, cam + vw + 20);
        const wg = c.createLinearGradient(0, w.y0, 0, ROWS * S); wg.addColorStop(0, 'rgba(60,190,255,.30)'); wg.addColorStop(1, 'rgba(20,90,200,.42)'); c.fillStyle = wg; c.fillRect(a, w.y0, b - a, ROWS * S + 200 - w.y0);
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
        for (let x = Math.floor(a / 24) * 24; x <= b; x += 24) { const y = w.y0 + Math.sin(t * 2.2 + x * 0.04) * 4; if (x <= a) c.moveTo(Math.max(x, a), y); else c.lineTo(Math.min(x, b), y); } c.stroke();
        c.fillStyle = 'rgba(255,255,255,.5)';
        for (let i = Math.floor(a / 170); i * 170 < b; i++) { const bx = i * 170 + ((i * 67) % 90), k = ((t * 0.22 + i * 0.37) % 1 + 1) % 1, by = ROWS * S - k * (ROWS * S - w.y0 - 10); if (bx < a || bx > b) continue; c.beginPath(); c.arc(bx + Math.sin(k * 9 + i) * 8, by, 3 + (i % 3) * 2, 0, 7); c.fill(); }
      }
    }
  }

  function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  MJ.rr = (c, x, y, w, h, r) => { c.beginPath(); rr(c, x, y, w, h, r); };
  MJ.Level = Level;
})();
