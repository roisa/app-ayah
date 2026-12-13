/* Journey to Jannah – Game: the loop, the camera, effects, the HUD and the hint bar.
   One level runs at a time (MJ.Game.L). Physics runs in fixed 1/60 s steps so the game feels
   the same on every screen.
   Rules of this simple version: collect Hasanat Tokens, bump blocks, bop Mischief Makers by
   landing on them, reach the masjid at the end of the road. An "oops" (touching a Mischief Maker from the side or
   falling in a gap) costs a few tokens and carries the hero back to the last flag. There are no
   lives and no game over. */
(function () {
  const MJ = window.MJ, $ = MJ.$, GY = MJ.GY;
  const t = (k, v) => MJ.i18n.t(k, v);
  const STEP = 1 / 60, OOPS_COST = 5;
  let PROG, cv, c, raf = 0, last = 0, acc = 0, cssW = 0, cssH = 0, scale = 1, dpr = 1;

  const G = {
    L: null, hero: null, cam: 0, vw: 800, vh: 540, lift: 0, won: false, paused: false, time: 0,
    fx: [], flies: [], floats: [], shakeT: 0, combo: 0, comboT: 0,

    init() {
      cv = $('#cv'); c = cv.getContext('2d'); PROG = $('#hProg');
      const ro = () => G.resize(); window.addEventListener('resize', ro); window.addEventListener('orientationchange', () => setTimeout(ro, 200));
      if (window.ResizeObserver) new ResizeObserver(ro).observe($('#stage'));
      $('#hPause').onclick = () => G.pause();
      MJ.on('scene', (e) => { if (e.s === 'play') { G.resize(); G.run(); } else G.stop(); });
      document.addEventListener('visibilitychange', () => { if (document.hidden && MJ.scene === 'play' && !G.won) G.pause(); });
      window.addEventListener('touchstart', () => { if (!MJ.touch) { MJ.touch = true; document.body.classList.add('touch'); G.resize(); } }, { passive: true });
    },

    /* The view is always at least 540 units tall and 640 wide. A tall (portrait) screen simply
       sees more sky; the garden floor stays at the bottom of the picture. */
    resize() {
      const r = $('#stage').getBoundingClientRect(); if (!r.width || !r.height) return;
      cssW = r.width; cssH = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      scale = cssH / 540; if (cssW / scale < 640) scale = cssW / 640;
      G.vw = cssW / scale; G.vh = cssH / scale;
      G.lift = MJ.touch && cssW > cssH ? 44 : 0;                   // landscape phone: buttons sit on top of the picture
      cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
      if (!raf && G.L && MJ.scene === 'play') G.draw();
    },

    /* ---------- starting and stopping ---------- */
    start(id) {
      MJ.Art.world(MJ.LEVELS[id].world);
      const s = MJ.Save.data, L = (G.L = new MJ.Level(id));
      G.hero = new MJ.Hero(s.hero, L.start.x, L.start.feet);
      G.won = false; G.paused = false; G.fx = []; G.flies = []; G.floats = []; G.talkQ = []; G.talkT = 0; G.talkNow = null; $('#talk').classList.remove('on');
      G.cam = 0; G.time = 0; G.armed(); s.stats.plays++; MJ.Save.save(); MJ.Input.clear();
      $('#hWhoPic').src = $('#hProgPic').src = MJ.Art.heroURL(s.hero); $('#hWho').dataset.k = s.hero; G.prog = -1;
      $('#play').style.background = L.world.sky;
      G.hud();
    },
    run() { if (raf) return; last = performance.now(); acc = 0; raf = requestAnimationFrame(G.frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; G.saveTime(); MJ.Audio.rush(false); },
    saveTime() { if (G.time > 1) { MJ.Save.data.stats.secs += Math.round(G.time); G.time = 0; MJ.Save.save(); } },
    pause() { if (G.won || MJ.scene !== 'play') return; MJ.Audio.sfx.tap(); G.saveTime(); MJ.Screens.pause(); },
    frozen() { return G.paused || G.won === 'done' || MJ.UI.anyOv() || window.praying; },

    frame(now) {
      raf = requestAnimationFrame(G.frame);
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      MJ.Audio.rush(MJ.scene === 'play' && G.hero && G.hero.shield > 0 && !G.won);      // the hurry-up tune plays while the rainbow shield lasts
      if (MJ.Input.take('pause')) { if ($('#pause').classList.contains('on')) MJ.Screens.resume(); else G.pause(); }
      if (!G.frozen()) { acc += dt; G.time += dt; while (acc >= STEP) { G.step(STEP); acc -= STEP; } G.talkTick(dt); }
      G.draw();
    },

    step(dt) {
      const L = G.L, h = G.hero, pad = MJ.Input.pad();
      h.update(dt, pad, L);
      if (!G.won) L.update(dt, h, pad); else L.t += dt;
      /* camera: a little ahead of the hero, never past the ends of the level */
      const target = MJ.clamp(h.cx + h.face * 70 - G.vw / 2, 0, Math.max(0, L.w - G.vw));
      G.cam += (target - G.cam) * Math.min(1, dt * 4.5);
      G.comboT -= dt; if (G.comboT < 0) G.combo = 0; G.shakeT = Math.max(0, G.shakeT - dt);
      for (const p of G.fx) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; }
      G.fx = G.fx.filter((p) => p.life > 0);
      for (const f of G.flies) f.k += dt * 1.9; G.flies = G.flies.filter((f) => f.k < 1 || (f.done && f.done(), false));
      for (const f of G.floats) { f.life -= dt; f.y -= 38 * dt; } G.floats = G.floats.filter((f) => f.life > 0);
      /* how far along the road to the masjid */
      const pr = Math.round(MJ.clamp((h.cx - L.start.x) / (L.goal.x - L.start.x), 0, 1) * 200) / 2; if (pr !== G.prog) { G.prog = pr; PROG.style.setProperty('--p', pr + '%'); }
    },

    /* ---------- things that happen ---------- */
    tokenSound() { G.combo = G.comboT > 0 ? G.combo + 1 : 0; G.comboT = 0.7; MJ.Audio.sfx.token(G.combo); },
    /* Touched a Mischief Maker (or a sea animal) from the side, or fell in a gap.
       What is lost, in order: the horse (it trots away), then the bow or hat; only a hero with
       neither loses a few tokens and floats back to the last flag. A fall always goes back to
       the flag. There is never a game over. */
    oops(kind) {
      const h = G.hero, L = G.L; if (h.bub || G.won) return;
      if (kind !== 'pit' && h.shield > 0) return;                    // the rainbow shield keeps every bump away
      if (kind === 'pit') h.shield = 0;
      MJ.Audio.sfx.oops(); G.shake(0.25);
      if (kind !== 'pit' && (h.riding || h.weapon)) {
        const pic = h.riding ? 'horse' : h.weapon === 'bow' ? 'bow' : 'peci';
        if (h.riding) h.riding = false; else { h.weapon = null; h.hatOut = false; L.shots = []; G.armed(); }
        G.part({ x: h.cx, y: h.y + 20, vx: -h.face * 260, vy: -420, g: 1300, life: 1.1, max: 1.1, size: pic === 'horse' ? 70 : 40, pic });
        h.safe = MJ.TUNE.safeTime; h.vy = -480; h.vx = -h.face * 200; h.onGround = false; h.jumping = false; G.toast('oops'); return;
      }
      h.riding = false;                                              // a fall leaves the horse behind
      const lost = Math.min(OOPS_COST, L.run.tokens); L.run.tokens -= lost; L.run.oops++;
      const px = MJ.clamp(h.cx, G.cam + 40, G.cam + G.vw - 40), py = Math.min(h.y, GY - 40);
      for (let i = 0; i < lost; i++) G.part({ x: px, y: py, vx: MJ.rand(-220, 220), vy: MJ.rand(-520, -260), g: 1500, life: 1, max: 1, size: 26, token: true });
      G.toast('oops'); G.hud();
      h.x = px - h.w / 2; h.y = py; h.bubbleTo(L.cp.x, L.cp.feet);
    },
    /* show or hide the second button, with a picture of what the hero is holding */
    armed() { const w = G.hero && G.hero.weapon; document.body.dataset.weapon = w || ''; if (w) $('#cFirePic').src = w === 'bow' ? 'art/bow.webp' : 'art/peci.webp'; },
    splash(x, y) { MJ.Audio.sfx.bubble(); for (let i = 0; i < 9; i++) G.part({ x: x + MJ.rand(-20, 20), y, vx: MJ.rand(-130, 130), vy: MJ.rand(-300, -120), g: 900, life: 0.6, max: 0.6, size: MJ.rand(6, 11), col: '#dff6ff' }); },
    finish() {
      if (G.won) return; G.won = true; G.hero.cheer = true; MJ.Audio.sfx.win(); MJ.UI.confetti(); G.saveTime();
      setTimeout(() => { G.won = 'done'; MJ.Screens.done(MJ.Screens.bank(G.L)); }, 1600);
    },
    hud() { const r = G.L.run, T = G.L.total; $('#hTokN').textContent = r.tokens; $('#hStarN').textContent = r.stars + '/' + T.stars; },

    /* ---------- hint bar ---------- */
    talkQ: [], talkT: 0, talkNow: null,
    tip(key) { if (!MJ.Save.data.settings.hints) return; G.talkQ.push({ key, text: t(key) }); if (G.talkT <= 0) G.nextTalk(); },
    nextTalk() {
      const o = (G.talkNow = G.talkQ.shift()), el = $('#talk'); if (!o) { el.classList.remove('on'); return; }
      $('#talkPic').src = 'art/star.webp'; $('#talkP').textContent = o.text; el.dataset.who = 'tip'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
      G.talkT = Math.max(2.6, o.text.length * 0.07); MJ.Audio.say(o.text);
    },
    talkTick(dt) { if (G.talkT > 0) { G.talkT -= dt; if (G.talkT <= 0) G.nextTalk(); } },
    toast(key) { MJ.UI.toast(t(key)); },
    cheer(key) { G.float(t(key), G.hero.cx, G.hero.y - 30, true); },

    /* ---------- little effects ---------- */
    part(o) { if (G.fx.length < 240 && (o.token || !(MJ.Save.data.settings.calm && Math.random() < 0.6))) G.fx.push(Object.assign({ vx: 0, vy: 0, life: 0.6, max: o.life || 0.6, size: 8 }, o)); },
    puff(x, y, col, n) { for (let i = 0; i < n; i++) G.part({ x: x + MJ.rand(-12, 12), y: y + MJ.rand(-6, 2), vx: MJ.rand(-90, 90), vy: MJ.rand(-90, -10), life: 0.45, max: 0.45, size: MJ.rand(6, 13), col }); },
    burst(x, y, col) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; G.part({ x, y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 0.5, max: 0.5, size: 13, col, star: true }); } },
    float(text, x, y, big) { G.floats.push({ text, x, y, life: big ? 1.3 : 0.7, max: big ? 1.3 : 0.7, big }); },
    shake(s) { if (!MJ.Save.data.settings.calm) G.shakeT = s; },
    /* a token flies up to its counter */
    fly(x, y, sel, delay) {
      const r = $(sel).getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
      G.flies.push({ x0: x - G.cam, y0: y + G.oy(), x1: (r.left + 18 - s.left) / scale, y1: (r.top + r.height / 2 - s.top) / scale, k: -(delay || 0), done: () => { const e = $(sel); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } });
    },
    oy() { return G.vh - 540 - G.lift; },

    /* ---------- drawing ---------- */
    draw() {
      const L = G.L; if (!L || !MJ.Art.ready) return;
      const im = MJ.Art.IMG, vw = G.vw, vh = G.vh, oy = G.oy(), A = MJ.Art, time = L.t, h = G.hero, W = L.world, SKY = W.sky, sky = im['sky' + W.id];
      c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      c.fillStyle = SKY; c.fillRect(0, 0, vw, vh);
      const sh = G.shakeT > 0 ? Math.sin(time * 90) * 5 * (G.shakeT / 0.3) : 0;
      c.save(); c.translate(0, oy + sh);
      const top = -oy - sh;                                           // world y of the top of the screen

      /* far away: the world's own painted backdrop (slides slowly) */
      if (sky) {
        let hh = Math.max(600, Math.min(880, (GY + 12 - top) / 0.985)), w = hh * sky.width / sky.height; if (w < vw + 160) { w = vw + 160; hh = w * sky.height / sky.width; }
        const y = GY + 12 - hh * 0.985, span = Math.max(1, L.w - vw), far = w > vw * 2 ? 0.16 : 0, x = -(far + (1 - 2 * far) * (G.cam / span)) * (w - vw);   // tall screens look at the middle of the picture, away from the big trees at its edges
        c.drawImage(sky, x, y, w, hh);
        const fade = c.createLinearGradient(0, y, 0, y + 90); fade.addColorStop(0, SKY); fade.addColorStop(1, SKY + '00'); c.fillStyle = fade; c.fillRect(0, y - 2, vw, 92);
        /* under the road: the dark of a pit */
        const pg = c.createLinearGradient(0, GY + 10, 0, GY + 150); pg.addColorStop(0, W.pit); pg.addColorStop(1, '#1b1020'); c.fillStyle = pg; c.fillRect(0, GY + 10, vw, 700);
      }
      /* the play layer */
      c.save(); c.translate(-G.cam, 0);
      L.draw(c, G.cam, vw, top);
      if (!h.bub && h.onGround) A.shadow(c, h.cx, h.feet + 4, 22);
      if (!(h.safe > 0 && Math.floor(time * 14) % 2)) {
        const ride = h.riding && !h.bub, lift = ride ? 38 : 0, moving = Math.abs(h.vx) > 30, aim = !ride && h.weapon === 'bow' && h.aimT > 0 && h.pose !== 'swim' && h.pose !== 'cheer';
        if (ride) { const gal = (moving && Math.floor(h.t * 7) % 2) || !h.onGround; A.stand(c, gal ? im['pony-run'] : im.pony, h.cx + h.face * 4, h.feet + 5 - (gal && h.onGround ? 4 : 0), gal ? 85 : 92, h.face < 0, !h.onGround ? -h.face * 0.1 : 0); }
        A.hero(c, { kind: h.kind, x: h.cx - (ride ? h.face * 8 : 0), y: h.feet + 3 - lift, face: h.face, pose: ride ? 'sit' : aim ? 'aim' : h.pose, t: h.t, squash: h.squash, ph: h.runPh, sp: Math.min(1, Math.abs(h.vx) / MJ.TUNE.run) }, ride ? 80 : 92);
        const hy = h.feet - lift - (ride ? 40 : 46);
        if (h.weapon === 'bow' && !aim) { c.save(); c.translate(h.cx + h.face * (ride ? 22 : 24), hy + 8); if (h.face < 0) c.scale(-1, 1); c.drawImage(im.bow, -11, -20, 22, 40); c.restore(); }
        if (h.weapon === 'hat' && !h.hatOut) c.drawImage(im.peci, h.cx - (ride ? h.face * 8 : 0) + h.face * 3 - 19, h.feet - lift - (ride ? 78 : h.pose === 'jump' ? 86 : 101), 38, 26);
      }
      if (h.shield > 0 && !h.bub && (h.shield > 3 || Math.floor(time * 8) % 2)) A.shield(c, h.cx + h.face * (h.riding ? 24 : 22), h.feet - (h.riding ? 74 : 40), time, h.face);
      if (h.bub) { c.globalAlpha = 0.82; c.drawImage(im.bubble, h.cx - 66, h.y + 22 - 66, 132, 132); c.globalAlpha = 1; }
      for (const p of G.fx) {
        const k = p.life / p.max; c.globalAlpha = Math.min(1, k * 1.6);
        if (p.token) A.token(c, p.x, p.y, p.size / 2, p.life * 12);
        else if (p.pic) A.stand(c, im[p.pic], p.x, p.y + p.size / 2, p.size, p.vx < 0);
        else if (p.star) A.sparkle(c, p.x, p.y, p.size * 0.6);
        else { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + (1 - k) * 0.5), 0, 7); c.fill(); }
      }
      c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const f of G.floats) {
        const k = f.life / f.max; c.globalAlpha = Math.min(1, k * 2.5); c.font = `400 ${f.big ? 34 : 22}px "Lilita One", sans-serif`;
        c.lineWidth = f.big ? 8 : 6; c.strokeStyle = '#4a2c14'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.big ? '#fff' : '#ffe066'; c.fillText(f.text, f.x, f.y);
      }
      c.globalAlpha = 1;
      c.restore();

      c.restore();

      /* tokens flying to the counter (screen space) */
      for (const f of G.flies) { if (f.k < 0) continue; const k = f.k * f.k * (3 - 2 * f.k), x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 60; A.token(c, x, y, 15 - k * 4, k * 12); }
    },
  };

  MJ.Game = G;
})();
