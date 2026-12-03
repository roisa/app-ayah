/* Journey to Jannah – Level: builds a level from the data in js/data/levels.js, runs everything
   in it (collectibles, good-deed mission, friendly troublemaker, Star & Crescent gate, checkpoint,
   exit) and draws it. It knows nothing about menus or saving; it reports to MJ.Game. */
(function () {
  const MJ = window.MJ, GY = MJ.GY;
  const A = () => MJ.Art, I = () => MJ.Art.IMG;
  const INK = '#4a2c14';

  class Level {
    constructor(id, snap) {
      const d = (this.d = MJ.LEVELS[id]); this.id = id; this.w = d.w; this.t = 0;
      this.f = {};                                    // what has happened: met, whose, returned, berry, bmet, bfriend, blocks, gate, cp + revealed groups
      this.run = { tokens: 0, stars: 0, cres: 0, apples: 0 };
      this.solids = []; this.items = [];
      d.ground.forEach(([a, b]) => this.solids.push({ x: a, y: GY, w: b - a, h: 400, ground: true }));
      this.solids.push({ x: -260, y: -900, w: 240, h: 1800 }, { x: d.w + 20, y: -900, w: 240, h: 1800 });
      this.plats = d.plats.map((p) => { const s = { x: p.x, y: p.y, w: p.w, h: 24, oneway: true, hid: p.hidden, off: !!p.hidden }; this.solids.push(s); return s; });
      this.pads = d.pads.map((x) => ({ x, t: 9 }));
      this.wall = { x: d.blocks.x, y: GY - 60 * d.blocks.n, w: 60, h: 60 * d.blocks.n, block: true, n: d.blocks.n, pop: 0 }; this.solids.push(this.wall);
      this.posts = d.posts.map((p) => ({ x: p.x, id: p.id, glow: 0, parts: p.bridge.map((b) => { const s = { x: b.x, y: GY, w: b.w, h: 24, oneway: true, hid: p.id, off: true, cloud: true }; this.solids.push(s); return s; }) }));
      this.plates = d.plates.map((p) => ({ kind: p.kind, x: p.x, y: p.y, down: false, t: 0 }));
      this.gate = { x: d.gate.x, open: 0, door: { x: d.gate.x, y: GY - 250, w: 56, h: 250, gate: true }, top: { x: d.gate.x, y: -900, w: 56, h: 900 + GY - 250 } };
      this.solids.push(this.gate.door, this.gate.top);
      this.flag = { x: d.flag, up: 0 }; this.exit = d.exit;
      this.signs = d.signs.map((s) => Object.assign({ seen: false }, s));
      this.kiki = { x: d.kiki, t: 0, say: 0, hop: 0 };
      this.bloop = { x: (d.bloop.x1 + d.bloop.x2) / 2, x1: d.bloop.x1, x2: d.bloop.x2, dir: 1, wait: 0, cd: 0, t: 0, look: 1 };
      const add = (type, a, i) => this.items.push({ id: type[0] + i, type, x: a[0], y: a[1], hid: a[2] || null, got: false, ph: i * 0.7 });
      d.tokens.forEach((a, i) => add('token', a, i)); d.stars.forEach((a, i) => add('star', a, i)); d.cres.forEach((a, i) => add('cres', a, i));
      d.apples.forEach((a, i) => { if (a !== 'bloop') add('apple', a, i); }); add('berry', d.berry, 0);
      this.total = { tokens: d.tokens.length, stars: d.stars.length, cres: d.cres.length, apples: d.apples.length };
      this.rings = []; this.plateWait = 0;
      if (snap) this.restore(snap);
    }

    /* ---------- checkpoint snapshot ---------- */
    snapshot() { return { level: this.id, got: this.items.filter((i) => i.got).map((i) => i.id), flags: Object.assign({}, this.f), tokens: this.run.tokens, apples: this.run.apples }; }
    restore(s) {
      const got = new Set(s.got); this.items.forEach((i) => { if (got.has(i.id)) { i.got = true; if (i.type === 'star') this.run.stars++; if (i.type === 'cres') this.run.cres++; } });
      this.f = Object.assign({}, s.flags); this.run.tokens = s.tokens; this.run.apples = s.apples;
      this.solids.forEach((o) => { if (o.hid && this.f[o.hid]) o.off = false; });
      this.posts.forEach((p) => { if (this.f[p.id]) p.glow = 1; });
      if (this.f.blocks) this.wall.off = true;
      if (this.f.gate) { this.gate.door.off = true; this.gate.open = 1; }
      if (this.f.cp) this.flag.up = 1;
      this.signs.forEach((g) => { if (g.x < this.flag.x) g.seen = true; });
    }
    deeds() { const a = []; if (this.f.returned) a.push('help'); if (this.f.bfriend) a.push('share'); if (this.f.gate) a.push('team'); return a; }

    /* is there something to stand on at x, at or a little below `feet`? */
    floorAt(x, feet, depth) { const d = depth || 70; return this.solids.some((s) => !s.off && x >= s.x && x <= s.x + s.w && s.y >= feet - 6 && s.y <= feet + d); }
    visible(o) { return !o.hid || this.f[o.hid]; }

    /* ---------- powers ---------- */
    smash() {
      if (this.wall.off) return; this.wall.off = true; this.f.blocks = 1; MJ.Audio.sfx.smash();
      for (let i = 0; i < this.wall.n; i++) for (let k = 0; k < 5; k++) MJ.Game.chip(this.wall.x + 30, GY - 30 - i * 60);
      MJ.Game.shake(0.25); MJ.Game.cheer('masya');
    }
    bumped(h, s) {
      if (h !== MJ.Game.active || (this._bump || 0) > this.t) return; this._bump = this.t + 6;
      if (s.gate) MJ.Game.tip('tBoth'); else if (s.block && h.kind === 'mo') MJ.Game.tip('useStar', 'mo');
    }
    /* the nearest hidden group (moon steps, hidden things, a Moon Bridge) close to a hero */
    hiddenNear(h, R) {
      const near = (x, y) => Math.abs(x - h.cx) < R && Math.abs(y - (h.y + 30)) < 330;
      for (const i of this.items) if (i.hid && !this.f[i.hid] && near(i.x, i.y)) return i.hid;
      for (const s of this.solids) if (s.hid && !this.f[s.hid] && near(s.x + s.w / 2, s.y)) return s.hid;
      for (const p of this.posts) if (!this.f[p.id] && near(p.x, GY - 60)) return p.id;
      return null;
    }
    /* One player: the friend uses their own power when it is needed, so the child never has to
       switch heroes. Baby Ais lights hidden things for Baby Mo; Baby Mo breaks star blocks for
       Baby Ais. The child's own power stays in the child's hands (the button glows as a hint). */
    friendHelps(dt, heroes, active) {
      const G = MJ.Game, other = heroes.find((h) => h !== active), w = this.wall;
      const hid = this.hiddenNear(active, 230), atWall = !w.off && Math.abs(active.cx - (w.x + 30)) < 130 && active.feet > GY - 320;
      let hint = false;
      this.helpT = (this.helpT || 0) - dt;
      if (active.kind === 'mo') {
        hint = atWall;
        if (hid && !other.bub && this.helpT <= 0 && Math.abs(other.cx - active.cx) < 260) { this.helpT = 1.2; this.moon(other, hid); G.tip('helpAis', 'ais'); }
      } else {
        hint = !!hid;
        if (hid && this.helpT <= 0) { this.helpT = 12; G.tip('useMoon', 'ais'); }
        if (atWall && !other.bub && other.onGround && Math.abs(other.cx - active.cx) < 260 && this.helpT2 !== 1) {
          this.helpT2 = 1; other.face = Math.sign(w.x + 30 - other.cx) || 1; other.dashT = 0.45; other.dashCd = 1; MJ.Audio.sfx.dash(); G.tip('helpMo', 'mo');
        }
        if (w.off) this.helpT2 = 0; else if (!atWall) this.helpT2 = 0;
      }
      if (hint !== this._hint) { this._hint = hint; document.body.classList.toggle('powhint', hint); }
    }
    /* Moon Light: shows hidden things near Baby Ais and lights Moon Bridge lanterns */
    moon(h, force) {
      const R = MJ.TUNE.moonReach; MJ.Audio.sfx.moon(); this.rings.push({ x: h.cx, y: h.y + 20, r: 10, R });
      const near = (x, y) => Math.hypot(x - h.cx, y - (h.y + 30)) < R;
      const groups = {}; if (force) groups[force] = 1;
      this.items.forEach((i) => { if (i.hid && !this.f[i.hid] && near(i.x, i.y)) groups[i.hid] = 1; });
      this.solids.forEach((s) => { if (s.hid && !this.f[s.hid] && near(s.x + s.w / 2, s.y)) groups[s.hid] = 1; });
      this.posts.forEach((p) => { if (!this.f[p.id] && near(p.x, GY - 60)) groups[p.id] = 1; });
      for (const g in groups) {
        this.f[g] = 1;
        this.solids.forEach((s) => { if (s.hid === g) { s.off = false; s.born = this.t; for (let k = 0; k < 6; k++) MJ.Game.spark(s.x + Math.random() * s.w, s.y + MJ.rand(-10, 20), '#fff'); } });
        this.items.forEach((i) => { if (i.hid === g) for (let k = 0; k < 4; k++) MJ.Game.spark(i.x + MJ.rand(-14, 14), i.y + MJ.rand(-14, 14), '#dcd0ff'); });
        this.posts.forEach((p) => { if (p.id === g) p.glow = 0.01; });
      }
      if (Object.keys(groups).length) { MJ.Game.cheer('masya'); MJ.Game.objective(); }
    }

    /* ---------- one step of the world ---------- */
    update(dt, heroes, active) {
      this.t += dt; const G = MJ.Game, f = this.f;
      this.rings = this.rings.filter((r) => (r.r += dt * 520) < r.R);
      this.posts.forEach((p) => { if (p.glow > 0 && p.glow < 1) p.glow = Math.min(1, p.glow + dt * 2); });
      if (f.gate && this.gate.open < 1) this.gate.open = Math.min(1, this.gate.open + dt * 0.9);
      if (f.cp && this.flag.up < 1) this.flag.up = Math.min(1, this.flag.up + dt * 2);

      for (const h of heroes) {
        if (h.bub) continue;
        /* collectibles */
        for (const it of this.items) {
          if (it.got || !this.visible(it)) continue;
          if (Math.abs(h.cx - it.x) < 34 && Math.abs(h.y + h.h / 2 - it.y) < 46) { it.got = true; G.collect(it, h); }
        }
        /* star pads: Baby Mo bounces high, Baby Ais gets a little hop */
        for (const p of this.pads) {
          if (h.vy >= 0 && Math.abs(h.cx - p.x) < 44 && h.feet >= GY - 16 && h.feet <= GY + 2) {
            if (h.kind === 'mo') { h.vy = -MJ.TUNE.padBounce; h.bounced = true; h.jumps = 1; h.onGround = false; h.coyote = 0; h.buffer = 0; p.t = 0; MJ.Audio.sfx.boing(); G.puff(p.x, GY - 10, '#ffe066', 8); }
            else if (h.onGround && p.t > 1.2 && h === active) { h.vy = -300; p.t = 0.5; MJ.Audio.sfx.bump(); G.tip('needMo', 'ais'); }
          }
        }
        /* falling in the water is never the end: a bubble carries the hero back */
        if (h.y > 600 && (h === active || MJ.Game.two)) { MJ.Audio.sfx.oops(); h.bubbleTo(h.safe.x + h.w / 2, h.safe.y + h.h); if (h === active) G.toast('oops'); }
      }
      this.pads.forEach((p) => (p.t += dt));

      /* Star & Crescent plates */
      let all = true;
      for (const p of this.plates) {
        const was = p.down;
        p.down = heroes.some((h) => h.kind === p.kind && h.onGround && !h.bub && Math.abs(h.cx - p.x) < 44 && Math.abs(h.feet - p.y) < 8);
        if (p.down && !was) { MJ.Audio.sfx.plate(); G.puff(p.x, p.y, p.kind === 'mo' ? '#ffe066' : '#dcd0ff', 8); }
        if (!p.down) all = false;
      }
      if (!f.gate) {
        const some = this.plates.some((p) => p.down);
        this.plateWait = some && !all ? this.plateWait + dt : 0;
        /* one player: while the child's hero stands on its plate, the friend floats to the other
           plate and waits there; step off and the friend comes back */
        if (!G.two) {
          const other = heroes.find((h) => h !== active), mine = this.plates.find((p) => p.kind === active.kind), pl = this.plates.find((p) => p.kind === other.kind);
          if (mine.down) { other.hold = true; if (!pl.down && !other.bub && this.plateWait > 0.5 && (Math.abs(other.cx - pl.x) > 30 || Math.abs(other.feet - pl.y) > 40)) other.bubbleTo(pl.x, pl.y); }
          else if (other.hold) { other.hold = false; other.stuck = 0; }
        }
        if (all) {
          f.gate = 1; this.gate.door.off = true; heroes.forEach((h) => (h.hold = false)); MJ.Audio.sfx.gate(); G.shake(0.3);
          G.talk('mo', 'gateOpen'); G.deed('team', this.gate.x, GY - 200);
        }
      }

      /* checkpoint flag */
      if (!f.cp && Math.abs(active.cx - this.flag.x) < 46) { f.cp = 1; MJ.Audio.sfx.check(); G.toast('checkpoint'); G.puff(this.flag.x, GY - 90, '#ffe066', 12); G.checkpoint(); }

      /* signs teach one thing each, once */
      for (const s of this.signs) if (!s.seen && Math.abs(active.cx - s.x) < 120) { s.seen = true; G.tip(s.t, s.who); }

      if (!G.two) this.friendHelps(dt, heroes, active);
      this.updateKiki(dt, heroes, active); this.updateBloop(dt, heroes, active);
      if (active.cx > this.exit - 6 && !active.bub) G.finish();
    }

    updateKiki(dt, heroes, active) {
      const k = this.kiki, f = this.f, G = MJ.Game; k.t += dt; k.say -= dt; k.hop = Math.max(0, k.hop - dt);
      if (Math.abs(active.cx - k.x) > 120 || Math.abs(active.feet - GY) > 30) return;
      if (!f.met) { f.met = 1; k.hop = 0.5; MJ.Audio.sfx.hello(); G.talk('kiki', 'kHello'); G.talk(active.kind, 'kWa'); G.objective(); G.checkApples(); k.say = 9; }
      else if (!f.returned && this.run.apples >= this.total.apples) {
        f.returned = 1; k.hop = 1.2; G.talk('kiki', 'kThanks'); G.deed('help', k.x, GY - 120); G.hearts(k.x, GY - 80);
      } else if (!f.returned && k.say < 0) { k.say = 12; G.talk('kiki', 'kMore', { n: this.total.apples - this.run.apples }); }
    }

    updateBloop(dt, heroes, active) {
      const b = this.bloop, f = this.f, G = MJ.Game; b.t += dt; b.cd -= dt; b.wait -= dt;
      if (f.bfriend) { b.look = Math.sign(active.cx - b.x) || 1; return; }
      if (b.wait <= 0) { b.x += b.dir * 55 * dt; if (b.x > b.x2) b.dir = -1; if (b.x < b.x1) b.dir = 1; b.look = b.dir; }
      for (const h of heroes) {
        if (h.bub || Math.abs(h.cx - b.x) > 46 || h.feet < GY - 70 || h.feet > GY + 10) continue;
        if (f.berry) {
          f.bfriend = 1; f.berry = 0; this.run.apples++; MJ.Audio.sfx.deed(); G.hearts(b.x, GY - 70);
          G.talk('bloop', 'bThanks'); G.talk(active.kind, 'mForgive'); G.deed('share', b.x, GY - 120); G.checkApples(); G.objective(); return;
        }
        /* a gentle bump: nobody is hurt, Bloop is only grumpy because he is hungry */
        const s = Math.sign(h.cx - b.x) || 1; h.vx = s * 330; h.vy = -360; h.onGround = false; h.dashT = 0; b.wait = 1.1; b.look = s; MJ.Audio.sfx.bump();
        if (b.cd <= 0 && h === active) { b.cd = 9; f.bmet = 1; G.talk('bloop', 'bHungry'); G.talk(active.kind, 'mShare'); G.objective(); }
      }
    }

    /* ---------- drawing ---------- */
    draw(c, cam, vw, vh, top) {
      const t = this.t, x0 = cam - 80, x1 = cam + vw + 80, im = I();
      const on = (x, w) => x + (w || 0) > x0 && x < x1;

      /* water in the gaps */
      const wy = GY + 30; let g = c.createLinearGradient(0, wy, 0, wy + 120); g.addColorStop(0, '#6fd3ff'); g.addColorStop(1, '#2b86e6');
      c.fillStyle = g; c.fillRect(x0, wy, x1 - x0, 700);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) { const y = wy + 4 + Math.sin(t * 2 + x * 0.05) * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 7, x + 24, y); c.stroke(); }

      /* garden floor: the grass-and-earth strip from the Mo Games garden backdrop, tiled */
      const gi = im.ground, tw = 768, th = gi ? tw * gi.height / gi.width : 120;
      for (const s of this.solids) {
        if (!s.ground || !on(s.x, s.w)) continue;
        c.save(); c.beginPath(); rr(c, s.x, GY - 6, s.w, 700, 26); c.clip();
        c.fillStyle = '#b4521a'; c.fillRect(s.x, GY + th - 12, s.w, 700);
        if (gi) for (let i = Math.floor(Math.max(s.x, x0) / tw); i * tw < Math.min(s.x + s.w, x1); i++) {
          if (i % 2) { c.save(); c.translate(i * tw + tw, GY - 5); c.scale(-1, 1); c.drawImage(gi, 0, 0, tw + 1, th); c.restore(); } else c.drawImage(gi, i * tw, GY - 5, tw + 1, th);
        }
        /* a darker edge where the floor ends, so it reads as a solid block */
        [[s.x, 1], [s.x + s.w, -1]].forEach(([ex, sgn]) => { const eg = c.createLinearGradient(ex, 0, ex + sgn * 26, 0); eg.addColorStop(0, 'rgba(60,20,0,.35)'); eg.addColorStop(1, 'rgba(60,20,0,0)'); c.fillStyle = eg; c.fillRect(Math.min(ex, ex + sgn * 26), GY + 30, 26, 700); });
        c.restore();
      }

      /* floating platforms and the Moon Bridge */
      for (const s of this.solids) {
        if (!s.oneway || !on(s.x, s.w)) continue;
        if (s.off) { this.twinkle(c, s.x + s.w / 2, s.y + 6, s.w * 0.4, t); continue; }
        const a = s.born != null ? Math.min(1, (t - s.born) * 2.5) : 1;
        c.globalAlpha = a;
        if (!s.cloud) A().shadow(c, s.x + s.w / 2, GY + 6, s.w * 0.4, 0.13);
        if (s.cloud || s.hid) { c.shadowColor = '#fff'; c.shadowBlur = 16; }
        A().slice3(c, s.cloud || s.hid ? im.cloud : im.plat, s.x - 8, s.y - 12 + (1 - a) * 14, s.w + 16, 62);
        c.shadowBlur = 0; c.globalAlpha = 1;
      }

      /* signs */
      for (const s of this.signs) if (on(s.x - 40, 80)) {
        A().stand(c, im.sign, s.x, GY + 4, 86);
        if (s.who) { const ic = s.who === 'mo' ? im.star : im.crescent, by = GY - 104 + Math.sin(t * 3 + s.x) * 4; bubble(c, s.x, by, 26); c.drawImage(ic, s.x - 17, by - 17, 34, 34); }
      }

      /* star pads */
      for (const p of this.pads) if (on(p.x - 50, 100)) {
        const sq = p.t < 0.4 ? Math.sin(p.t / 0.4 * Math.PI) * 0.45 : 0, h = 26 * (1 - sq * 0.6);
        c.fillStyle = INK; rr(c, p.x - 46, GY - h - 2, 92, h + 8, 12); c.fill();
        g = c.createLinearGradient(0, GY - h, 0, GY); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#ff9a1f'); c.fillStyle = g; rr(c, p.x - 42, GY - h + 2, 84, h, 10); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)'; rr(c, p.x - 34, GY - h + 5, 40, 5, 3); c.fill();
        const sy = GY - h - 20 + Math.sin(t * 4 + p.x) * 3; c.drawImage(im.star, p.x - 17, sy - 17, 34, 32);
      }

      /* the wall of star blocks */
      if (!this.wall.off && on(this.wall.x, 60)) for (let i = 0; i < this.wall.n; i++) {
        const y = GY - 60 * (i + 1); c.drawImage(im.tile, this.wall.x - 2, y - 1, 64, 62);
        c.drawImage(im.star, this.wall.x + 14, y + 14 + Math.sin(t * 3 + i) * 1.5, 32, 30);
      }

      /* Moon Bridge lantern post */
      for (const p of this.posts) if (on(p.x - 60, 120)) {
        c.fillStyle = INK; rr(c, p.x - 9, GY - 74, 18, 80, 6); c.fill(); c.fillStyle = '#c98a4b'; rr(c, p.x - 5, GY - 70, 10, 74, 4); c.fill();
        if (p.glow > 0) { const gl = c.createRadialGradient(p.x, GY - 104, 4, p.x, GY - 104, 90); gl.addColorStop(0, `rgba(255,244,190,${0.75 * p.glow})`); gl.addColorStop(1, 'rgba(255,244,190,0)'); c.fillStyle = gl; c.fillRect(p.x - 90, GY - 194, 180, 180); }
        else { const by = GY - 172 + Math.sin(t * 3) * 4; bubble(c, p.x, by, 24); c.drawImage(im.crescent, p.x - 16, by - 16, 32, 32); }
        c.globalAlpha = p.glow > 0 ? 1 : 0.8; A().stand(c, im.lantern, p.x, GY - 66, 74); c.globalAlpha = 1;
      }

      /* plates */
      for (const p of this.plates) if (on(p.x - 60, 120)) {
        const mo = p.kind === 'mo', dn = p.down ? 5 : 0, col = mo ? ['#ffe066', '#ff9a1f'] : ['#e3d8ff', '#9b7bf0'];
        c.fillStyle = INK; rr(c, p.x - 48, p.y - 14 + dn, 96, 20 - dn, 9); c.fill();
        g = c.createLinearGradient(0, p.y - 12, 0, p.y + 4); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; rr(c, p.x - 44, p.y - 11 + dn, 88, 13 - dn, 7); c.fill();
        const iy = p.y - 84 + Math.sin(t * 3 + p.x) * 4;
        if (p.down) { const gl = c.createRadialGradient(p.x, iy, 4, p.x, iy, 60); gl.addColorStop(0, mo ? 'rgba(255,230,120,.9)' : 'rgba(220,208,255,.95)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(p.x - 60, iy - 60, 120, 120); }
        c.globalAlpha = p.down || this.f.gate ? 1 : 0.6; c.drawImage(mo ? im.star : im.crescent, p.x - 22, iy - 22, 44, 44); c.globalAlpha = 1;
      }

      /* the Star & Crescent gate */
      if (on(this.gate.x - 40, 140)) this.drawGate(c, t, top);

      /* checkpoint flag */
      if (on(this.flag.x - 60, 120)) A().stand(c, im['flag' + Math.round(this.flag.up * 3)], this.flag.x + 14, GY + 6, 120);

      /* garden arch at the end */
      if (on(this.exit - 120, 260)) {
        const ex = this.exit + 20, gl = c.createRadialGradient(ex, GY - 90, 10, ex, GY - 90, 150); gl.addColorStop(0, 'rgba(255,250,200,.85)'); gl.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = gl; c.fillRect(ex - 150, GY - 240, 300, 250);
        [-78, 78].forEach((o) => { c.fillStyle = INK; rr(c, ex + o - 11, GY - 150, 22, 156, 8); c.fill(); c.fillStyle = '#fff4dc'; rr(c, ex + o - 7, GY - 146, 14, 150, 5); c.fill(); A().stand(c, im.lantern, ex + o, GY - 142, 64); });
        if (im.ribbon) c.drawImage(im.ribbon, ex - 104, GY - 262 + Math.sin(t * 2) * 3, 208, 76);
        c.drawImage(im.starItem, ex - 26, GY - 286 + Math.sin(t * 2) * 3, 52, 50);
      }

      /* collectibles */
      for (const it of this.items) {
        if (it.got || !on(it.x - 30, 60)) continue;
        if (!this.visible(it)) { this.twinkle(c, it.x, it.y, 16, t + it.ph); continue; }
        const by = it.y + Math.sin(t * 3 + it.ph) * 4;
        if (it.type === 'token') A().token(c, it.x, by, 17, t * 3 + it.ph);
        else { const pic = { star: im.starItem, cres: im.crescent, apple: im.apple, berry: im.strawberry }[it.type], s = it.type === 'star' || it.type === 'cres' ? 50 : 44; if (it.type !== 'token') { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(it.x, by, s * 0.62 + Math.sin(t * 4 + it.ph) * 3, 0, 7); c.fill(); } c.drawImage(pic, it.x - s / 2, by - s / 2, s, s); }
      }

      this.drawKiki(c, t); this.drawBloop(c, t);

      /* Moon Light rings */
      for (const r of this.rings) { c.strokeStyle = `rgba(235,225,255,${1 - r.r / r.R})`; c.lineWidth = 10; c.beginPath(); c.arc(r.x, r.y, r.r, 0, 7); c.stroke(); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - r.r / r.R)})`; c.lineWidth = 3; c.beginPath(); c.arc(r.x, r.y, r.r * 0.82, 0, 7); c.stroke(); }
    }

    /* a soft glint where something is hidden, so there is always a clue */
    twinkle(c, x, y, spread, t) {
      for (let i = 0; i < 3; i++) {
        const a = (Math.sin(t * 2.2 + i * 2.1) + 1) / 2, px = x + Math.cos(i * 2.4 + 1) * spread, py = y + Math.sin(i * 1.7) * 12, s = 7 + a * 9;
        c.globalAlpha = a * 0.9; c.drawImage(I().sparkle, px - s / 2, py - s * 0.6, s, s * 1.2);
      }
      c.globalAlpha = 1;
    }

    drawGate(c, t, top) {
      const g = this.gate, x = g.x - 12, w = 80, dy = GY - 250, open = g.open, im = I();
      /* tower above the doorway */
      c.fillStyle = INK; c.fillRect(x - 4, top - 40, w + 8, dy - top + 44);
      let gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#fff8e6'); gr.addColorStop(1, '#f1d9a8'); c.fillStyle = gr; c.fillRect(x, top - 40, w, dy - top + 40);
      c.strokeStyle = 'rgba(160,110,50,.35)'; c.lineWidth = 2;
      for (let y = dy - 28; y > top - 40; y -= 34) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); const o = Math.round((dy - y) / 34) % 2 ? 26 : 52; c.beginPath(); c.moveTo(x + o, y); c.lineTo(x + o, y + 34); c.stroke(); }
      c.fillStyle = '#22c08d'; c.strokeStyle = INK; c.lineWidth = 4; rr(c, x - 10, dy - 18, w + 20, 22, 10); c.fill(); c.stroke();
      /* the door slides up when both plates are pressed */
      c.save(); c.beginPath(); c.rect(x - 10, dy + 4, w + 20, 250); c.clip();
      const oy = -open * 250;
      c.fillStyle = INK; rr(c, x + 6, dy + oy, w - 12, 256, 14); c.fill();
      gr = c.createLinearGradient(0, dy, 0, GY); gr.addColorStop(0, '#5fe6c0'); gr.addColorStop(1, '#16a97a'); c.fillStyle = gr; rr(c, x + 10, dy + 4 + oy, w - 20, 248, 11); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, x + 15, dy + 10 + oy, 9, 200, 5); c.fill();
      [['mo', 70], ['ais', 150]].forEach(([k, yy]) => {
        const lit = this.plates.find((p) => p.kind === k).down || this.f.gate, cy = dy + yy + oy;
        c.fillStyle = INK; c.beginPath(); c.arc(x + w / 2, cy, 27, 0, 7); c.fill(); c.fillStyle = lit ? '#fff8c4' : '#0c7f5c'; c.beginPath(); c.arc(x + w / 2, cy, 23, 0, 7); c.fill();
        c.globalAlpha = lit ? 1 : 0.45; c.drawImage(k === 'mo' ? im.star : im.crescent, x + w / 2 - 18, cy - 18, 36, 36); c.globalAlpha = 1;
      });
      c.restore();
    }

    drawKiki(c, t) {
      const k = this.kiki, im = I(), f = this.f; if (k.x < MJ.Game.cam - 200 || k.x > MJ.Game.cam + MJ.Game.vw + 200) return;
      const hop = k.hop > 0 || f.returned ? Math.abs(Math.sin(t * 7)) * (f.returned ? 8 : 14) : 0;
      A().shadow(c, k.x - 66, GY + 4, 30); A().stand(c, im.basket, k.x - 66, GY + 4, 62);
      const n = f.returned ? 5 : f.met ? this.run.apples : 0;
      for (let i = 0; i < n; i++) c.drawImage(im.apple, k.x - 96 + i * 12, GY - 50 - (i % 2) * 8, 26, 26);
      A().shadow(c, k.x, GY + 4, 26); A().stand(c, im.rabbit, k.x, GY + 6 - hop, 84, true);
      if (!f.returned) {
        const by = GY - 122 + Math.sin(t * 3) * 3; bubble(c, k.x, by, 30, f.met ? 54 : 30);
        c.drawImage(im.apple, k.x - (f.met ? 44 : 16), by - 16, 32, 32);
        if (f.met) { c.fillStyle = INK; c.font = '400 22px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.min(this.run.apples, 5) + '/5', k.x + 18, by + 1); }
      }
    }

    drawBloop(c, t) {
      const b = this.bloop, im = I(), f = this.f; if (b.x < MJ.Game.cam - 200 || b.x > MJ.Game.cam + MJ.Game.vw + 200) return;
      const hop = f.bfriend ? Math.abs(Math.sin(t * 6)) * 12 : b.wait > 0 ? 0 : Math.abs(Math.sin(t * 8)) * 4;
      A().shadow(c, b.x, GY + 4, 26); A().bloop(c, b.x, GY + 4 - hop, 68, t, !!f.bfriend, b.look);
      if (!f.bfriend) {
        c.drawImage(im.apple, b.x - 17, GY - 100 - hop, 34, 34);
        if (f.bmet) { const by = GY - 150 + Math.sin(t * 3) * 3; bubble(c, b.x, by, 26); c.drawImage(im.strawberry, b.x - 16, by - 16, 32, 32); }
      } else c.drawImage(im.heart, b.x - 12, GY - 96 - hop - Math.sin(t * 3) * 4, 24, 21);
    }
  }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  /* a little white speech bubble with a tail */
  function bubble(c, x, y, r, halfW) {
    const hw = halfW || r; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3.5;
    rr(c, x - hw, y - r, hw * 2, r * 2, r); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 7, y + r - 2); c.lineTo(x, y + r + 10); c.lineTo(x + 7, y + r - 2); c.fill(); c.stroke();
    c.fillRect(x - 6, y + r - 5, 12, 5);
  }
  MJ.rr = rr;
  MJ.Level = Level;
})();
