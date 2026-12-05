/* Journey to Jannah – Level: turns the level data (js/data/levels.js) into a grid of tiles,
   runs the things in it (tokens, stars, blocks, Mischief Makers, checkpoint, the masjid) and draws
   it. It knows nothing about menus or saving; it reports to MJ.Game.

   Tiles:  '#' garden floor   'T' tree stump   'B' plain block   '?' token block   'S' star block
           'U' used block     '=' grass platform (can be jumped through from below)            */
(function () {
  const MJ = window.MJ, S = MJ.TILE, ROWS = MJ.ROWS, FLOOR = MJ.FLOOR, GY = MJ.GY;
  const A = () => MJ.Art, I = () => MJ.Art.IMG;
  const INK = '#4a2c14', SOLID = '#TB?SU';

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
      this.foes = (d.foes || []).map(([c, kind]) => ({ kind, x: c * S + 5, y: this.topAt(c) - 36, w: 38, h: 36, vx: kind === 'o' ? -34 : -52, vy: 0, t: c, on: true, squash: 0, hop: 1 + (c % 3) * 0.4 }));
      let blockTokens = 0, blockStars = 0; g.forEach((row) => row.forEach((ch) => { if (ch === '?') blockTokens++; if (ch === 'S') blockStars++; }));
      this.total = { tokens: this.items.filter((i) => i.type === 'token').length + blockTokens, stars: this.items.filter((i) => i.type === 'star').length + blockStars };
      this.run = { tokens: 0, stars: 0, bops: 0, oops: 0 };
      this.start = { x: 2.5 * S, feet: this.topAt(2) };
      this.cp = this.start;
      this.flag = { c: d.flag, x: (d.flag + 0.5) * S, feet: this.topAt(d.flag), up: 0, hit: false };
      this.goal = { x: (d.goal + 0.5) * S, feet: this.topAt(d.goal) };
      this.tips = (d.tips || []).map(([c, k]) => ({ x: c * S, k, seen: false }));
      this.bumps = []; this.pops = [];
    }

    at(c, r) { return r < 0 || r >= ROWS || c < 0 || c >= this.cols ? ' ' : this.g[r][c]; }
    solid(c, r) { return SOLID.includes(this.at(c, r)); }
    ledge(c, r) { return this.at(c, r) === '='; }
    /* y of the first thing to stand on in a column, looking down from the top */
    topAt(c) { for (let r = 1; r < ROWS; r++) if (this.g[r][c] === '#' || this.g[r][c] === 'T') return r * S; return GY; }

    /* the hero's head hit a tile from below */
    bump(c, r, hero) {
      const ch = this.at(c, r), G = MJ.Game, x = (c + 0.5) * S, y = r * S;
      if (!'B?SU'.includes(ch)) return;
      this.bumps.push({ c, r, t: 0 });
      if (ch === '?') { this.g[r][c] = 'U'; this.run.tokens++; this.pops.push({ x, y, t: 0, star: false }); MJ.Audio.sfx.token(3); G.fly(x, y - 40, '#hTok', 0.25); G.float('+1', x, y - 30); }
      else if (ch === 'S') { this.g[r][c] = 'U'; this.run.stars++; this.pops.push({ x, y, t: 0, star: true }); MJ.Audio.sfx.star(); G.burst(x, y - 30, '#ffe066'); G.cheer('masya'); }
      else MJ.Audio.sfx.bump();
      /* a Mischief Maker standing on a bumped block is bopped too */
      for (const f of this.foes) if (f.on && !f.squash && Math.abs(f.x + f.w / 2 - x) < S * 0.7 && Math.abs(f.y + f.h - y) < 6) this.bop(f, null);
      G.hud();
    }
    bop(f, hero) {
      f.squash = 0.001; this.run.bops++; this.run.tokens++; MJ.Audio.sfx.boing();
      MJ.Game.fly(f.x + f.w / 2, f.y, '#hTok'); MJ.Game.float('+1', f.x + f.w / 2, f.y - 16); MJ.Game.puff(f.x + f.w / 2, f.y + f.h, '#fff', 6); MJ.Game.hud();
    }

    update(dt, hero, pad) {
      this.t += dt; const G = MJ.Game;
      this.bumps = this.bumps.filter((b) => (b.t += dt) < 0.18); this.pops = this.pops.filter((p) => (p.t += dt) < 0.5);
      if (this.flag.hit && this.flag.up < 1) this.flag.up = Math.min(1, this.flag.up + dt * 2);

      if (!hero.bub) {
        for (const it of this.items) {
          if (it.got || Math.abs(hero.cx - it.x) > 32 || Math.abs(hero.y + hero.h / 2 - it.y) > 44) continue;
          it.got = true;
          if (it.type === 'token') { this.run.tokens++; G.tokenSound(); G.fly(it.x, it.y, '#hTok'); }
          else { this.run.stars++; MJ.Audio.sfx.star(); G.burst(it.x, it.y, '#ffe066'); G.cheer('masya'); }
          G.hud();
        }
        if (!this.flag.hit && Math.abs(hero.cx - this.flag.x) < 40) { this.flag.hit = true; this.cp = { x: this.flag.x, feet: this.flag.feet }; MJ.Audio.sfx.check(); G.toast('checkpoint'); G.puff(this.flag.x, this.flag.feet - 90, '#ffe066', 12); }
        for (const tp of this.tips) if (!tp.seen && hero.cx > tp.x) { tp.seen = true; G.tip(tp.k); }
        if (hero.y > ROWS * S + 40) G.oops();                                   // fell in a gap
        if (hero.cx > this.goal.x + 50 && hero.onGround) G.finish();                // at the masjid door
      }

      /* Mischief Makers: walk (or hop), turn round at walls and edges */
      for (const f of this.foes) {
        if (!f.on) continue;
        if (f.squash) { if ((f.squash += dt) > 0.45) { f.on = false; G.puff(f.x + f.w / 2, f.y + f.h - 6, f.kind === 'o' ? '#ffb86b' : '#8fd0ff', 8); } continue; }
        if (f.x > G.cam + G.vw + 150 || f.x + f.w < G.cam - 300) continue;      // asleep until they are near the screen
        f.t += dt; f.vy = Math.min(900, f.vy + 2200 * dt);
        const dir = Math.sign(f.vx), mid = Math.floor((f.y + f.h / 2) / S), feetR = Math.floor((f.y + f.h + 2) / S);
        const front = Math.floor((f.x + f.w / 2 + dir * (f.w / 2 + 3)) / S), ground = this.solid(Math.floor((f.x + f.w / 2) / S), feetR) || this.ledge(Math.floor((f.x + f.w / 2) / S), feetR);
        if (this.solid(front, mid) || f.x <= 0 || f.x + f.w >= this.w || (ground && !this.solid(front, feetR) && !this.ledge(front, feetR))) f.vx = -f.vx;
        f.x += f.vx * dt; f.y += f.vy * dt;
        const r = Math.floor((f.y + f.h) / S), c = Math.floor((f.x + f.w / 2) / S);
        if (f.vy >= 0 && (this.solid(c, r) || this.ledge(c, r)) && f.y + f.h - f.vy * dt <= r * S + 1) { f.y = r * S - f.h; f.vy = 0; if (f.kind === 'o' && (f.hop -= dt) <= 0) { f.hop = 1.7; f.vy = -560; } }
        if (f.y > ROWS * S + 80) f.on = false;
        /* meeting the hero: land on top = bop and bounce; touch from the side = oops */
        if (hero.bub || hero.safe > 0 || hero.cheer) continue;
        if (hero.x < f.x + f.w - 4 && hero.x + hero.w > f.x + 4 && hero.y < f.y + f.h && hero.feet > f.y + 4) {
          if (hero.vy > 60 && hero.feet - f.y < 26) { this.bop(f, hero); hero.y = f.y - hero.h; hero.vy = -(pad.jump ? MJ.TUNE.stompHold : MJ.TUNE.stomp); hero.jumping = false; hero.squash = 0.15; }
          else G.oops();
        }
      }
    }

    /* ---------- drawing ---------- */
    draw(c, cam, vw, top) {
      const t = this.t, im = I(), c0 = Math.max(0, Math.floor(cam / S) - 1), c1 = Math.min(this.cols - 1, Math.ceil((cam + vw) / S) + 1), g = this.g;
      /* water in the gaps */
      const wy = GY + 34; let gr = c.createLinearGradient(0, wy, 0, wy + 120); gr.addColorStop(0, '#6fd3ff'); gr.addColorStop(1, '#2b86e6');
      c.fillStyle = gr; c.fillRect(cam - 60, wy, vw + 120, 700);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let x = Math.floor((cam - 60) / 46) * 46; x < cam + vw + 60; x += 46) { const y = wy + 4 + Math.sin(t * 2 + x * 0.05) * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 7, x + 24, y); c.stroke(); }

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
        c.beginPath(); c.rect(x0, r * S - 7, wd, th * 0.47); c.clip();
        for (let i = Math.floor(x0 / tw); i * tw < x0 + wd; i++) {
          if (i % 2) { c.save(); c.translate(i * tw + tw, r * S - 5); c.scale(-1, 1); c.drawImage(gi, 0, 0, tw + 1, th); c.restore(); } else c.drawImage(gi, i * tw, r * S - 5, tw + 1, th);
        }
        c.restore(); x = e;
      }

      /* stumps, platforms, blocks */
      for (let x = c0; x <= c1; x++) for (let r = 0; r < ROWS; r++) if (g[r][x] === 'T' && this.at(x, r - 1) !== 'T') { let n = 1; while (this.at(x, r + n) === 'T') n++; A().stump(c, x * S + 2, r * S, S - 4, n * S); }
      for (let r = 0; r < ROWS; r++) for (let x = c0; x <= c1; x++) {
        const ch = g[r][x];
        if (ch === '=') { let s0 = x; while (this.at(s0 - 1, r) === '=') s0--; let e = x; while (this.at(e + 1, r) === '=') e++; A().shadow(c, (s0 + e + 1) / 2 * S, this.topAt(Math.min(this.cols - 1, x)) + 6, (e - s0 + 1) * S * 0.36, 0.1); A().slice3(c, im[this.world.plat], s0 * S - 8, r * S - 12, (e - s0 + 1) * S + 16, 62); x = e; }
        else if ('B?SU'.includes(ch)) { const b = this.bumps.find((q) => q.c === x && q.r === r), oy = b ? -Math.sin(b.t / 0.18 * Math.PI) * 10 : 0; A().block(c, ch, x * S, r * S + oy, S); }
      }
      /* a token or star popping out of a block */
      for (const p of this.pops) { const k = p.t / 0.5, y = p.y - 18 - Math.sin(k * Math.PI) * 60; c.globalAlpha = 1 - k * k; if (p.star) c.drawImage(im.starItem, p.x - 22, y - 22, 44, 44); else A().token(c, p.x, y, 16, k * 14); c.globalAlpha = 1; }

      /* checkpoint flag and the garden arch at the end */
      const f = this.flag; if (f.x > cam - 100 && f.x < cam + vw + 100) A().stand(c, im['flag' + Math.round(f.up * 3)], f.x + 14, f.feet + 6, 120);
      /* the masjid at the end of the road: light glows from it and the door is where the level ends */
      const ex = this.goal.x + 70, ey = this.goal.feet;
      if (ex > cam - 260 && ex < cam + vw + 260) {
        const gl = c.createRadialGradient(ex, ey - 130, 20, ex, ey - 130, 230); gl.addColorStop(0, 'rgba(255,250,200,.8)'); gl.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = gl; c.fillRect(ex - 240, ey - 370, 480, 380);
        A().shadow(c, ex, ey + 6, 150, 0.16); A().stand(c, im.masjid, ex, ey + 10, 300);
        for (let i = 0; i < 4; i++) { const a = (Math.sin(t * 2 + i * 1.7) + 1) / 2; c.globalAlpha = a; c.drawImage(im.sparkle, ex - 150 + i * 95, ey - 300 + (i % 2) * 50, 16, 20); } c.globalAlpha = 1;
      }

      /* tokens and stars */
      for (const it of this.items) {
        if (it.got || it.x < cam - 40 || it.x > cam + vw + 40) continue;
        const by = it.y + Math.sin(t * 3 + it.ph) * 3;
        if (it.type === 'token') A().token(c, it.x, by, 16, t * 3 + it.ph);
        else { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(it.x, by, 30 + Math.sin(t * 4 + it.ph) * 3, 0, 7); c.fill(); c.drawImage(im.starItem, it.x - 24, by - 24, 48, 48); }
      }

      /* Mischief Makers */
      for (const m of this.foes) {
        if (!m.on || m.x > cam + vw + 60 || m.x + m.w < cam - 60) continue;
        const x = m.x + m.w / 2, y = m.y + m.h + 3, pic = m.kind === 'o' ? im.momo : im.bloop;
        if (m.squash) { c.save(); c.translate(x, y); c.scale(1.35, 0.3); A().bloop(c, 0, 0, 54, 0, true, 0, pic); c.restore(); continue; }
        A().shadow(c, x, this.topAt(Math.floor(x / S)) + 4, 20, 0.18);
        A().bloop(c, x, y - Math.abs(Math.sin(m.t * 8)) * 3, 54, m.t, false, Math.sign(m.vx), pic);
      }
    }
  }

  function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  MJ.rr = (c, x, y, w, h, r) => { c.beginPath(); rr(c, x, y, w, h, r); };
  MJ.Level = Level;
})();
