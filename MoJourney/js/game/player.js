/* Journey to Jannah – the two heroes.
   Hero: player controller with forgiving platform physics (coyote time, jump buffering,
   adjustable jump height, smooth acceleration) and each hero's own powers.
   companionPad(): the simple AI that makes the other hero follow in one-player mode.
   All numbers are pixels and seconds; tune them in TUNE below. */
(function () {
  const MJ = window.MJ;
  const TUNE = {
    run: 250, accG: 2300, accA: 1500, fricG: 2600, fricA: 700, gravity: 2000, maxFall: 900,
    coyote: 0.13, buffer: 0.15, cut: 280,
    mo: { jump: 800, djump: 660 },          // Star Jump: Baby Mo jumps higher
    ais: { jump: 700, djump: 600 },
    glideFall: 115,                          // Crescent Glide: Baby Ais floats down while jump is held
    dash: 640, dashTime: 0.24, dashWait: 0.55,   // Star Dash
    moonWait: 0.9, moonReach: 340,           // Moon Light
    padBounce: 1060,                         // Star Bounce
    bubble: 560,
  };
  MJ.TUNE = TUNE;

  class Hero {
    constructor(kind, x, y) {
      this.kind = kind; this.w = 36; this.h = 62; this.x = x; this.y = y - this.h;
      this.vx = 0; this.vy = 0; this.face = 1; this.onGround = false; this.coyote = 0; this.buffer = 0; this.jumps = 0;
      this.dashT = 0; this.dashCd = 0; this.airDash = false; this.moonCd = 0; this.bounced = false; this.gliding = false;
      this.t = Math.random() * 3; this.squash = 0; this.hold = false; this.bub = null; this.blocked = false; this.pose = 'stand';
      this.safe = { x, y: this.y }; this.stuck = 0; this.cheer = false;
    }
    get cx() { return this.x + this.w / 2; }
    get feet() { return this.y + this.h; }

    /* float to a place inside a bubble (after a splash, or to catch up) */
    bubbleTo(x, y) { this.bub = { x: x - this.w / 2, y: y - this.h }; this.vx = this.vy = 0; this.dashT = 0; this.hold = false; MJ.Audio.sfx.bubble(); }

    update(dt, pad, L) {
      this.t += dt; this.squash *= Math.pow(0.001, dt); this.dashCd -= dt; this.moonCd -= dt;
      if (this.bub) {
        const dx = this.bub.x - this.x, dy = this.bub.y - 14 - this.y, d = Math.hypot(dx, dy), step = Math.max(TUNE.bubble, d * 2.2) * dt;
        if (d <= step) { this.x = this.bub.x; this.y = this.bub.y - 14; this.bub = null; this.vy = 0; MJ.Audio.sfx.pop(); MJ.Game.puff(this.cx, this.y + 30, '#bfe9ff', 8); }
        else { this.x += dx / d * step; this.y += dy / d * step; }
        this.pose = 'jump'; return;
      }
      if (this.cheer) pad = { left: false, right: false, jump: false, jumpP: false, powerP: false };
      const K = TUNE[this.kind], want = (pad.right ? 1 : 0) - (pad.left ? 1 : 0);

      if (pad.powerP) this.power(L);
      if (this.dashT > 0) { this.dashT -= dt; this.vx = this.face * TUNE.dash; this.vy = 0; if (Math.random() < 0.6) MJ.Game.spark(this.cx - this.face * 20, this.y + 20 + Math.random() * 30, '#ffe066'); }
      else {
        if (want) { this.face = want; const a = (this.onGround ? TUNE.accG : TUNE.accA) * dt, tv = want * TUNE.run; this.vx += MJ.clamp(tv - this.vx, -a, a); }
        else { const f = (this.onGround ? TUNE.fricG : TUNE.fricA) * dt; this.vx = Math.abs(this.vx) <= f ? 0 : this.vx - Math.sign(this.vx) * f; }
        this.vy = Math.min(TUNE.maxFall, this.vy + TUNE.gravity * dt);
        this.gliding = this.kind === 'ais' && pad.jump && !this.onGround && this.vy > TUNE.glideFall;
        if (this.gliding) { this.vy = TUNE.glideFall; if (Math.random() < 0.25) MJ.Game.spark(this.cx + MJ.rand(-18, 18), this.feet, '#dcd0ff'); }
      }

      /* jumping: a press is remembered for a moment, and the ground is too */
      if (pad.jumpP) this.buffer = TUNE.buffer; else this.buffer -= dt;
      this.coyote = this.onGround ? TUNE.coyote : this.coyote - dt;
      if (this.buffer > 0) {
        if (this.coyote > 0) { this.vy = -K.jump; this.jumps = 1; this.coyote = 0; this.buffer = 0; this.bounced = false; this.squash = 0.18; MJ.Audio.sfx.jump(); MJ.Game.puff(this.cx, this.feet, '#fff', 4); }
        else if (this.jumps < 2 && this.dashT <= 0) { this.vy = -K.djump; this.jumps = 2; this.buffer = 0; this.bounced = false; this.squash = 0.14; MJ.Audio.sfx.djump(); MJ.Game.puff(this.cx, this.feet, this.kind === 'mo' ? '#ffe066' : '#dcd0ff', 7); }
      }
      if (!pad.jump && !this.bounced && this.vy < -TUNE.cut) this.vy = -TUNE.cut;      // let go early = lower jump

      /* move sideways, then up/down, stopping at solid things */
      this.blocked = false;
      this.x += this.vx * dt;
      for (const s of L.solids) {
        if (s.off || s.oneway || !this.hits(s)) continue;
        if (s.block && this.dashT > 0 && this.kind === 'mo') { L.smash(s); continue; }
        if (s.block || s.gate) L.bumped(this, s);
        if (this.vx > 0) this.x = s.x - this.w; else if (this.vx < 0) this.x = s.x + s.w; else this.x = this.cx < s.x + s.w / 2 ? s.x - this.w : s.x + s.w;
        this.vx = 0; this.blocked = true; this.dashT = 0;
      }
      const was = this.onGround, prevFeet = this.feet, fall = this.vy;
      this.y += this.vy * dt; this.onGround = false;
      for (const s of L.solids) {
        if (s.off || !this.hits(s)) continue;
        if (s.oneway) { if (this.vy < 0 || prevFeet > s.y + 1) continue; }
        if (this.vy >= 0) { this.y = s.y - this.h; this.onGround = true; this.ground = s; } else this.y = s.y + s.h;
        this.vy = 0;
      }
      if (this.onGround) {
        this.jumps = 0; this.airDash = false; this.bounced = false;
        if (!was && fall > 300) { this.squash = -Math.min(0.22, fall / 3600); MJ.Audio.sfx.land(); MJ.Game.puff(this.cx, this.feet, '#e8f7c8', 3); }
        if (!this.ground.temp) this.safe = { x: MJ.clamp(this.x, this.ground.x + 20, this.ground.x + this.ground.w - this.w - 20), y: this.y };
      } else if (was && this.jumps === 0 && this.vy >= 0) this.jumps = 1;                // walked off an edge: one air jump left

      this.pose = this.cheer ? 'cheer' : this.dashT > 0 ? 'dash' : !this.onGround ? 'jump' : Math.abs(this.vx) > 30 ? 'run' : 'stand';
    }

    hits(s) { return this.x < s.x + s.w && this.x + this.w > s.x && this.y < s.y + s.h && this.y + this.h > s.y; }

    power(L) {
      if (this.kind === 'mo') {
        if (this.dashCd > 0 || (this.airDash && !this.onGround)) return;
        this.dashT = TUNE.dashTime; this.dashCd = TUNE.dashWait; this.airDash = true; MJ.Audio.sfx.dash();
      } else {
        if (this.moonCd > 0) return;
        this.moonCd = TUNE.moonWait; L.moon(this);
      }
    }
  }

  /* The other hero, in one-player mode: follow, hop over small gaps and steps, wait nearby,
     never fall behind (a bubble carries the companion when the way is too hard), never block. */
  function companionPad(me, lead, L, dt) {
    const pad = { left: false, right: false, jump: false, jumpP: false, powerP: false };
    if (me.bub || me.cheer) return pad;
    if (me.hold) { me.stuck = 0; return pad; }
    const dx = lead.cx - me.cx, dist = Math.abs(dx), dy = lead.feet - me.feet, dir = Math.sign(dx) || 1;
    /* far away, fallen, or the leader is somewhere this hero cannot walk to: float over */
    const hard = lead.onGround && !lead.bub && (dist > 330 || Math.abs(dy) > 100);
    me.stuck = hard ? me.stuck + dt : Math.max(0, me.stuck - dt * 2);
    if (me.y > 640 || dist > 800 || me.stuck > 1.6) {
      if (lead.onGround && !lead.bub) { me.stuck = 0; me.bubbleTo(lead.cx - lead.face * 58, lead.feet); }
      return pad;
    }
    if (dist > 86) { if (dir > 0) pad.right = true; else pad.left = true; }
    if (me.onGround) {
      const gapAhead = dist > 86 && !L.floorAt(me.cx + dir * 34, me.feet);
      if (dist > 86 && (me.blocked || gapAhead || (dy < -46 && dist < 230 && lead.onGround))) pad.jumpP = true;
    } else {
      pad.jump = true;                                               // full-height jumps; Ais floats over gaps
      const noFloor = !L.floorAt(me.cx, me.feet, 260);
      if (me.vy > 60 && me.jumps < 2 && (noFloor || dy < -40) && dist > 40) pad.jumpP = true;
    }
    return pad;
  }

  MJ.Hero = Hero; MJ.companionPad = companionPad;
})();
