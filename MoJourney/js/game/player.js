/* Journey to Jannah – the hero: a simple, classic run-and-jump controller.
   Walk left and right, jump (hold the button longer to jump higher), land on platforms, bump
   blocks from below. Forgiving on purpose: a jump still works a moment after walking off an
   edge (coyote time) and a moment before landing (jump buffering).
   Three skills change how the hero moves: riding a horse (faster, higher), swimming (the jump
   button becomes a stroke) and archery / the special hat (a second button, see Level.fire).
   Baby Mo and Baby Ais move exactly the same for now; give them their own numbers in TUNE to
   make them differ later. All numbers are pixels and seconds. */
(function () {
  const MJ = window.MJ;
  const TUNE = {
    run: 255, accG: 2200, accA: 1500, fricG: 2400, fricA: 600,
    gravity: 2200, maxFall: 900, jump: 980, cut: 300,      // full jump: about 4 tiles high
    coyote: 0.12, buffer: 0.15,
    stomp: 520, stompHold: 800,                            // bounce after landing on a Mischief Maker
    safeTime: 1.6,                                         // seconds of blinking safety after an "oops"
    bubble: 620,
    ride: { run: 335, jump: 1060 },                       // on the horse: faster and higher
    swim: { run: 185, gravity: 520, sink: 150, stroke: 320, wait: 0.16 },   // under water: slow, floaty, jump = a stroke up
    arrow: 640, arrowLife: 0.85, arrowWait: 0.24, shieldTime: 10, stride: 40 /* pixels of ground for one running step */, hatOut: 0.38, hatSpeed: 560,
  };
  MJ.TUNE = TUNE;

  class Hero {
    constructor(kind, x, feet) {
      this.kind = kind; this.w = 32; this.h = 60; this.x = x - 16; this.y = feet - this.h;
      this.vx = 0; this.vy = 0; this.face = 1; this.onGround = false; this.coyote = 0; this.buffer = 0;
      this.t = 0; this.squash = 0; this.pose = 'stand'; this.bub = null; this.safe = 0; this.cheer = false; this.jumping = false;
      this.riding = false; this.weapon = null; this.hatOut = false; this.fireCd = 0; this.inWater = false; this.strokeCd = 0;
    }
    get cx() { return this.x + this.w / 2; }
    get feet() { return this.y + this.h; }

    /* float back to a place inside a bubble (after an "oops") */
    bubbleTo(x, feet) { this.bub = { x: x - this.w / 2, y: feet - this.h }; this.vx = this.vy = 0; MJ.Audio.sfx.bubble(); }

    update(dt, pad, L) {
      this.t += dt; this.aimT = Math.max(0, (this.aimT || 0) - dt);
      /* the rainbow shield counts down; in its last 3 seconds it ticks, faster at the end */
      { const was = this.shield || 0; this.shield = Math.max(0, was - dt); if (was > 0) { const W = 3, n = (v) => Math.ceil(v * (v < 1.2 ? 5 : 2.5)); if (this.shield === 0) MJ.Audio.sfx.shieldEnd(); else if (this.shield < W && n(was) !== n(this.shield)) MJ.Audio.sfx.shieldTick(1 - this.shield / W); } }
      this.squash *= Math.pow(0.001, dt); this.safe = Math.max(0, this.safe - dt);
      if (this.bub) {
        const dx = this.bub.x - this.x, dy = this.bub.y - 10 - this.y, d = Math.hypot(dx, dy), step = Math.max(TUNE.bubble, d * 2.4) * dt;
        if (d <= step) { this.x = this.bub.x; this.y = this.bub.y - 10; this.bub = null; this.safe = TUNE.safeTime; MJ.Audio.sfx.pop(); MJ.Game.puff(this.cx, this.y + 30, '#bfe9ff', 8); }
        else { this.x += dx / d * step; this.y += dy / d * step; }
        this.pose = 'jump'; return;
      }
      if (this.cheer) pad = { left: false, right: false, jump: false, jumpP: false, fireP: false };
      this.fireCd -= dt; this.strokeCd -= dt;
      const wet = L.inWater(this); if (wet && !this.inWater) { MJ.Game.splash(this.cx, L.water.y0); if (this.riding) L.leaveHorse(this); this.vy = Math.min(this.vy, TUNE.swim.sink); }
      this.inWater = wet;
      if (pad.fireP && !wet) L.fire(this);
      const run = wet ? TUNE.swim.run : this.riding ? TUNE.ride.run : TUNE.run, jumpV = this.riding ? TUNE.ride.jump : TUNE.jump;
      const want = (pad.right ? 1 : 0) - (pad.left ? 1 : 0);
      if (want) { this.face = want; const a = (this.onGround ? TUNE.accG : TUNE.accA) * dt, tv = want * run; this.vx += MJ.clamp(tv - this.vx, -a, a); }
      else { const f = (this.onGround ? TUNE.fricG : TUNE.fricA) * dt; this.vx = Math.abs(this.vx) <= f ? 0 : this.vx - Math.sign(this.vx) * f; }
      this.vy = wet ? Math.min(TUNE.swim.sink, this.vy + TUNE.swim.gravity * dt) : Math.min(TUNE.maxFall, this.vy + TUNE.gravity * dt);

      /* jumping: a press is remembered for a moment, and so is the ground */
      if (pad.jumpP) this.buffer = TUNE.buffer; else this.buffer -= dt;
      this.coyote = this.onGround ? TUNE.coyote : this.coyote - dt;
      if (wet) {                                                        // swimming: every press is a stroke upwards
        if (pad.jumpP && this.strokeCd <= 0) { this.vy = -TUNE.swim.stroke; this.strokeCd = TUNE.swim.wait; this.squash = 0.12; MJ.Audio.sfx.bubble(); MJ.Game.puff(this.cx, this.feet, '#dff6ff', 3); }
        this.buffer = 0; this.jumping = false;
      } else if (this.buffer > 0 && this.coyote > 0) { this.vy = -jumpV; this.coyote = 0; this.buffer = 0; this.jumping = true; this.squash = 0.18; MJ.Audio.sfx.jump(); MJ.Game.puff(this.cx, this.feet, '#fff', 4); }
      if (this.jumping && !pad.jump && this.vy < -TUNE.cut) this.vy = -TUNE.cut;        // let go early = lower jump
      if (this.vy >= 0) this.jumping = false;

      /* move sideways, then up/down, stopping at solid tiles */
      const S = MJ.TILE;
      this.x += this.vx * dt;
      if (this.x < 0) { this.x = 0; this.vx = 0; } if (this.x > L.w - this.w) { this.x = L.w - this.w; this.vx = 0; }
      for (let r = Math.floor(this.y / S); r <= Math.floor((this.feet - 0.01) / S); r++) for (let c = Math.floor(this.x / S); c <= Math.floor((this.x + this.w - 0.01) / S); c++) {
        if (!L.solid(c, r)) continue;
        if (this.vx > 0) this.x = c * S - this.w; else if (this.vx < 0) this.x = (c + 1) * S; else continue;
        this.vx = 0;
      }
      const was = this.onGround, prevFeet = this.feet, fall = this.vy;
      this.y += this.vy * dt; this.onGround = false;
      const c0 = Math.floor(this.x / S), c1 = Math.floor((this.x + this.w - 0.01) / S);
      if (this.vy >= 0) {
        const r = Math.floor(this.feet / S);
        for (let c = c0; c <= c1; c++) if (L.solid(c, r) || (L.ledge(c, r) && prevFeet <= r * S + 1)) { this.y = r * S - this.h; this.vy = 0; this.onGround = true; }
      } else {
        const r = Math.floor(this.y / S); let hit = null;
        for (let c = c0; c <= c1; c++) if (L.solid(c, r)) { if (!hit || Math.abs((c + 0.5) * S - this.cx) < Math.abs((hit + 0.5) * S - this.cx)) hit = c; }
        if (hit != null) { this.y = (r + 1) * S; this.vy = 60; this.jumping = false; L.bump(hit, r, this); }
      }
      if (this.onGround && !was && fall > 300) { this.squash = -Math.min(0.22, fall / 3600); MJ.Audio.sfx.land(); MJ.Game.puff(this.cx, this.feet, '#e8f7c8', 3); }
      /* the running phase moves with the ground covered, so the legs keep time with the speed; a puff of dust on each footfall */
      if (this.onGround && !wet && !this.riding && Math.abs(this.vx) > 30) { const was = Math.floor(this.runPh || 0); this.runPh = (this.runPh || 0) + Math.abs(this.vx) * dt / TUNE.stride; if (Math.floor(this.runPh) !== was && Math.abs(this.vx) > TUNE.run * 0.7) MJ.Game.puff(this.cx - this.face * 12, this.feet, 'rgba(255,255,255,.7)', 1); } else this.runPh = Math.round(this.runPh || 0);
      this.pose = this.cheer ? 'cheer' : wet ? 'swim' : !this.onGround ? 'jump' : Math.abs(this.vx) > 30 ? 'run' : 'stand';
    }
  }
  MJ.Hero = Hero;
})();
