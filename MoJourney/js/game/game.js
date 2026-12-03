/* Journey to Jannah – Game: the loop, the camera, hero switching, effects, the HUD and the
   talk bar. One level runs at a time (MJ.Game.L). Physics runs in fixed 1/60 s steps so the
   game feels the same on every screen. */
(function () {
  const MJ = window.MJ, $ = MJ.$, GY = MJ.GY;
  const t = (k, v) => MJ.i18n.t(k, v);
  const STEP = 1 / 60, SKY = '#1db2fd';
  let cv, c, raf = 0, last = 0, acc = 0, cssW = 0, cssH = 0, scale = 1, dpr = 1;

  const G = {
    L: null, heroes: [], active: null, two: false, cam: 0, vw: 800, vh: 540, lift: 0, won: false, paused: false, time: 0,
    fx: [], flies: [], floats: [], shakeT: 0, combo: 0, comboT: 0, news: { badges: [], grew: [] },

    init() {
      cv = $('#cv'); c = cv.getContext('2d');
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
      const overlay = MJ.touch && cssW > cssH;                     // landscape phone: buttons sit on top of the picture
      G.lift = overlay ? Math.min(46, G.vh - 500 > 0 ? 46 : 40) : 0;
      cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
      if (!raf && G.L && MJ.scene === 'play') G.draw();
    },

    /* ---------- starting and stopping ---------- */
    start(id, cont) {
      const s = MJ.Save.data, snap = cont && s.run && s.run.level === id ? s.run : null;
      if (!snap) { s.run = null; }
      const L = (G.L = new MJ.Level(id, snap)), x = snap ? L.flag.x : L.d.start;
      G.heroes = [new MJ.Hero('mo', x, GY), new MJ.Hero('ais', x - 60, GY)];
      G.active = G.heroes[0]; G.two = !!s.settings.two && !MJ.touch;
      G.won = false; G.paused = false; G.fx = []; G.flies = []; G.floats = []; G.news = { badges: [], grew: [] }; G.talkQ = []; G.talkT = 0; $('#talk').classList.remove('on');
      G.cam = MJ.clamp(x - G.vw / 2, 0, Math.max(0, L.w - G.vw)); G.time = 0;
      s.stats.plays++; MJ.Save.save(); MJ.Input.clear();
      document.body.classList.toggle('two', G.two);
      G.hud(); G.objective(); G.who();
    },
    run() { if (raf) return; last = performance.now(); acc = 0; raf = requestAnimationFrame(G.frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; G.saveTime(); },
    saveTime() { if (G.time > 1) { MJ.Save.data.stats.secs += Math.round(G.time); G.time = 0; MJ.Save.save(); } },
    pause() { if (G.won || MJ.scene !== 'play') return; MJ.Audio.sfx.tap(); G.saveTime(); MJ.Screens.pause(); },
    frozen() { return G.paused || G.won === 'done' || MJ.UI.anyOv() || window.praying; },

    frame(now) {
      raf = requestAnimationFrame(G.frame);
      let dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (MJ.Input.take('pause')) { if ($('#pause').classList.contains('on')) MJ.Screens.resume(); else G.pause(); }
      if (!G.frozen()) { acc += dt; G.time += dt; while (acc >= STEP) { G.step(STEP); acc -= STEP; } G.talkTick(dt); }
      G.draw();
    },

    step(dt) {
      const L = G.L, I = MJ.Input;
      if (I.take('sw') && !G.two && !G.won) G.switchHero();
      if (G.two) { G.heroes[0].update(dt, I.pad('p1'), L); G.heroes[1].update(dt, I.pad('p2'), L); }
      else {
        const other = G.heroes.find((h) => h !== G.active);
        G.active.update(dt, I.pad('solo'), L);
        other.update(dt, MJ.companionPad(other, G.active, L, dt), L);
      }
      if (!G.won) L.update(dt, G.heroes, G.active); else L.t += dt;
      /* camera */
      const fx = G.two ? (G.heroes[0].cx + G.heroes[1].cx) / 2 : G.active.cx + G.active.face * 60;
      const target = MJ.clamp(fx - G.vw / 2, 0, Math.max(0, L.w - G.vw));
      G.cam += (target - G.cam) * Math.min(1, dt * 4.5);
      if (G.two) G.heroes.forEach((h) => { h.x = MJ.clamp(h.x, G.cam + 8, G.cam + G.vw - h.w - 8); });
      /* effects */
      G.comboT -= dt; if (G.comboT < 0) G.combo = 0; G.shakeT = Math.max(0, G.shakeT - dt);
      for (const p of G.fx) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.rot += (p.vr || 0) * dt; }
      G.fx = G.fx.filter((p) => p.life > 0);
      for (const f of G.flies) f.k += dt * 1.9; G.flies = G.flies.filter((f) => f.k < 1 || (f.done && f.done(), false));
      for (const f of G.floats) { f.life -= dt; f.y -= 38 * dt; } G.floats = G.floats.filter((f) => f.life > 0);
    },

    switchHero() {
      const other = G.heroes.find((h) => h !== G.active), L = G.L;
      const pl = L.plates.find((p) => p.kind === G.active.kind);
      G.active.hold = !L.f.gate && !!(pl && pl.down);          // a hero on the right plate stays there
      other.hold = false; other.stuck = 0; G.active = other;
      MJ.Audio.sfx.sw(); G.puff(other.cx, other.y + 20, other.kind === 'mo' ? '#ffe066' : '#dcd0ff', 10); G.who();
      MJ.Save.data.stats.switches++;
    },
    who() {
      const k = G.active.kind, w = $('#hWho');
      w.dataset.k = k; $('#hWhoPic').src = k === 'mo' ? 'art/mo/mo.webp' : MJ.Art.aisFace; $('#hWhoSym').src = k === 'mo' ? 'art/w/star.webp' : 'art/w/crescent.webp';
      $('#cPowPic').src = k === 'mo' ? 'art/w/star.webp' : 'art/w/crescent.webp'; $('#cPow').dataset.k = k;
      $('#cSwPic').src = k === 'mo' ? MJ.Art.aisFace : 'art/mo/mo.webp';
    },

    /* ---------- things that happen ---------- */
    collect(it, h) {
      const L = G.L, r = L.run, S = MJ.Audio.sfx;
      if (it.type === 'token') {
        r.tokens++; G.combo = G.comboT > 0 ? G.combo + 1 : 0; G.comboT = 0.7; S.token(G.combo); G.fly(it.x, it.y, '#hTok'); G.float('+1', it.x, it.y - 20);
        if (!MJ.Save.data.seen.tok) { MJ.Save.data.seen.tok = 1; G.banner(t('tok1'), MJ.Art.tokenURL); }
      } else if (it.type === 'star') { r.stars++; S.star(); G.burst(it.x, it.y, '#ffe066'); G.cheer('masya'); }
      else if (it.type === 'cres') { r.cres++; S.cres(); G.burst(it.x, it.y, '#dcd0ff'); G.cheer('masya'); }
      else if (it.type === 'apple') {
        r.apples++; S.fruit(); G.burst(it.x, it.y, '#ff8a8a');
        if (!L.f.met && !L.f.whose) { L.f.whose = 1; G.talk(h.kind === 'ais' && h !== G.active ? G.active.kind : h.kind, 'mWhose'); }
        G.checkApples();
      } else if (it.type === 'berry') { L.f.berry = 1; S.fruit(); G.burst(it.x, it.y, '#ff8a8a'); }
      G.hud(); G.objective();
    },
    checkApples() { const L = G.L; if (L.f.met && !L.f.returned && L.run.apples >= L.total.apples && !L._all) { L._all = 1; G.cheer('masya'); } G.objective(); },

    /* a good-deed mission was completed */
    deed(id, x, y) {
      const d = MJ.DEEDS[id], L = G.L, news = MJ.Progress.deed(id);
      if (news.badge) G.news.badges.push(news.badge); news.grew.forEach((g) => G.news.grew.push(g));
      L.run.tokens += d.reward; for (let i = 0; i < d.reward; i++) setTimeout(() => G.fly(x + MJ.rand(-30, 30), y + MJ.rand(-20, 20), '#hTok'), i * 60);
      MJ.Audio.sfx.deed(); if (!MJ.Save.data.settings.calm) MJ.UI.confetti();
      G.banner(t('deedR'), d.icon, t('D.' + id) + ' · +' + d.reward);
      G.hud(); G.objective();
    },
    checkpoint() { MJ.Save.data.run = G.L.snapshot(); MJ.Save.save(); },

    finish() {
      if (G.won) return; G.won = true; G.heroes.forEach((h) => { h.cheer = true; h.hold = false; });
      const other = G.heroes.find((h) => h !== G.active); if (Math.abs(other.cx - G.active.cx) > 160 || other.bub) other.bubbleTo(G.active.cx - 70, GY);
      MJ.Audio.sfx.win(); MJ.UI.confetti(); G.saveTime();
      setTimeout(() => { const res = MJ.Progress.finish(G.L, G.news); G.won = 'done'; MJ.Screens.done(res); }, 1700);
    },

    /* what to do next, shown under the counters */
    objective() {
      const L = G.L, f = L.f, a = G.active; let k = 'oExplore', v;
      if (f.met && !f.returned) { if (L.run.apples >= L.total.apples) k = 'oReturn'; else if (f.bmet && !f.bfriend && L.run.apples >= L.total.apples - 1) k = 'oShare'; else { k = 'oApples'; v = { n: Math.min(L.run.apples, 5) }; } }
      else if (!f.met && f.whose) k = 'oWhose';
      else if (f.bmet && !f.bfriend) k = 'oShare';
      else if (!f.gate && a && a.cx > 4400) k = 'oGate';
      else if (f.gate) k = 'oExit';
      const el = $('#hObj'), txt = t(k, v); if (el.textContent !== txt) { el.textContent = txt; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
      $('#hBerry').style.display = f.berry ? '' : 'none';
    },
    hud() { const r = G.L.run, T = G.L.total; $('#hTokN').textContent = r.tokens; $('#hStarN').textContent = r.stars + '/' + T.stars; $('#hCresN').textContent = r.cres + '/' + T.cres; },

    /* ---------- talk bar: friends talk, signs teach ---------- */
    talkQ: [], talkT: 0,
    talk(who, key, vars) { G.say({ who, key, text: t(key, vars) }); },
    tip(key, who, force) { if (!force && !MJ.Save.data.settings.hints) return; if (G.talkQ.some((q) => q.key === key) || (G.talkNow && G.talkNow.key === key)) return; G.say({ who: who || 'tip', key, text: t(key), tip: true }); },
    say(o) { G.talkQ.push(o); if (G.talkT <= 0) G.nextTalk(); },
    nextTalk() {
      const o = (G.talkNow = G.talkQ.shift()), el = $('#talk'); if (!o) { el.classList.remove('on'); return; }
      const pic = { mo: 'art/mo/mo.webp', ais: MJ.Art.aisFace, kiki: 'art/w/rabbit.webp', bloop: MJ.Art.bloopURL, tip: 'art/w/signpost.webp' }[o.who];
      $('#talkPic').src = o.tip && o.who !== 'tip' ? (o.who === 'mo' ? 'art/w/star.webp' : 'art/w/crescent.webp') : pic;
      $('#talkP').textContent = o.text; el.dataset.who = o.tip ? 'tip' : o.who; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
      G.talkT = Math.max(2.4, o.text.length * 0.07); MJ.Audio.say(o.text);
    },
    talkTick(dt) { if (G.talkT > 0) { G.talkT -= dt; if (G.talkT <= 0) G.nextTalk(); } },
    toast(key) { MJ.UI.toast(t(key)); },
    cheer(key) { const a = G.active; G.float(t(key), a.cx, a.y - 30, true); },
    banner(title, icon, sub) {
      const b = $('#banner'); $('#bnPic').src = icon; $('#bnT').textContent = title; $('#bnS').textContent = sub || ''; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
      clearTimeout(G._bn); G._bn = setTimeout(() => b.classList.remove('on'), 3200); MJ.Audio.say(title + (sub ? '. ' + sub.split(' · ')[0] : ''));
    },

    /* ---------- little effects ---------- */
    part(o) { if (G.fx.length < 240 && !(MJ.Save.data.settings.calm && Math.random() < 0.6)) G.fx.push(Object.assign({ vx: 0, vy: 0, life: 0.6, max: o.life || 0.6, size: 8, rot: 0 }, o)); },
    puff(x, y, col, n) { for (let i = 0; i < n; i++) G.part({ x: x + MJ.rand(-12, 12), y: y + MJ.rand(-6, 2), vx: MJ.rand(-90, 90), vy: MJ.rand(-90, -10), life: 0.45, max: 0.45, size: MJ.rand(6, 13), col }); },
    spark(x, y, col) { G.part({ x, y, vx: MJ.rand(-30, 30), vy: MJ.rand(-50, 10), life: 0.55, max: 0.55, size: MJ.rand(8, 16), col, star: true }); },
    burst(x, y, col) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; G.part({ x, y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 0.5, max: 0.5, size: 13, col, star: true }); } },
    chip(x, y) { G.part({ x: x + MJ.rand(-24, 24), y: y + MJ.rand(-24, 24), vx: MJ.rand(-260, 260), vy: MJ.rand(-420, -80), g: 1500, life: 0.9, max: 0.9, size: MJ.rand(10, 20), col: Math.random() < 0.5 ? '#ffe9a8' : '#ffc928', vr: MJ.rand(-9, 9), box: true }); },
    hearts(x, y) { for (let i = 0; i < 7; i++) G.part({ x: x + MJ.rand(-30, 30), y: y + MJ.rand(-10, 20), vx: MJ.rand(-30, 30), vy: MJ.rand(-110, -50), life: 1.2, max: 1.2, size: MJ.rand(16, 26), heart: true }); },
    float(text, x, y, big) { G.floats.push({ text, x, y, life: big ? 1.3 : 0.7, max: big ? 1.3 : 0.7, big }); },
    shake(s) { if (!MJ.Save.data.settings.calm) G.shakeT = s; },
    /* a token flies up to its counter */
    fly(x, y, sel) {
      const r = $(sel).getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
      G.flies.push({ x0: x - G.cam, y0: y + G.oy(), x1: (r.left + 18 - s.left) / scale, y1: (r.top + r.height / 2 - s.top) / scale, k: 0, done: () => { const e = $(sel); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } });
    },
    oy() { return G.vh - 540 - G.lift; },

    /* ---------- drawing ---------- */
    draw() {
      const L = G.L; if (!L || !MJ.Art.ready) return;
      const im = MJ.Art.IMG, vw = G.vw, vh = G.vh, oy = G.oy(), A = MJ.Art, time = L.t;
      c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      c.fillStyle = SKY; c.fillRect(0, 0, vw, vh);
      const sh = G.shakeT > 0 ? Math.sin(time * 90) * 5 * (G.shakeT / 0.3) : 0;
      c.save(); c.translate(0, oy + sh);
      const top = -oy - sh;                                           // world y of the top of the screen

      /* far away: sky, clouds and hills from the Mo Games garden backdrop (moves slowly) */
      if (im.sky) {
        /* one wide picture that slides a little as the heroes travel (so there is only one sun) */
        let h = 600, w = h * im.sky.width / im.sky.height; if (w < vw + 160) { w = vw + 160; h = w * im.sky.height / im.sky.width; }
        const y = GY + 12 - h * 0.985, span = Math.max(1, L.w - vw), x = -(G.cam / span) * (w - vw);
        c.drawImage(im.sky, x, y, w, h);
        const fade = c.createLinearGradient(0, y, 0, y + 90); fade.addColorStop(0, SKY); fade.addColorStop(1, 'rgba(29,178,253,0)'); c.fillStyle = fade; c.fillRect(0, y - 2, vw, 92);
        /* extra clouds for tall screens */
        c.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 6; i++) { const cx = ((i * 397 - G.cam * 0.12) % (vw + 300) + vw + 300) % (vw + 300) - 150, cy = y - 60 - i * 95; if (cy < top - 60) break; cloud(c, cx, cy, 34 + (i % 3) * 8); }
      }
      /* middle distance: village and garden things, a little pale */
      c.globalAlpha = 0.6;
      for (const s of L.d.scenery) {
        const sx = (s[1] - (G.cam + vw / 2)) * 0.8 + vw / 2, pic = im[s[0]]; if (!pic || sx < -200 || sx > vw + 200) continue;
        const w = s[2] * 0.92, h = w * pic.height / pic.width; c.drawImage(pic, sx - w / 2, GY + 8 - h, w, h);
      }
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(190,240,255,.16)'; c.fillRect(0, top, vw, GY + 10 - top);

      /* the play layer */
      c.save(); c.translate(-G.cam, 0);
      L.draw(c, G.cam, vw, vh, top);
      const order = G.heroes.slice().sort((a, b) => (a === G.active) - (b === G.active));
      for (const h of order) {
        if (!h.bub && h.onGround) A.shadow(c, h.cx, h.feet + 4, 24);
        if (h.kind === 'ais' && h.gliding) { c.globalAlpha = 0.85; c.drawImage(im.crescent, h.cx - 34, h.y - 46 + Math.sin(time * 9) * 2, 68, 68); c.globalAlpha = 1; }
        A.hero(c, { kind: h.kind, x: h.cx, y: h.feet + 3, face: h.face, pose: h.pose, t: h.t, squash: h.squash }, 96);
        if (h.bub) { c.fillStyle = 'rgba(190,235,255,.35)'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(h.cx, h.y + 22, 62, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(h.cx - 26, h.y - 6, 14, 7, -0.7, 0, 7); c.fill(); }
        if (h === G.active && !G.two && !h.bub && !G.won) { const ay = h.y - 52 + Math.sin(time * 5) * 3; c.drawImage(h.kind === 'mo' ? im.star : im.crescent, h.cx - 13, ay - 13, 26, 26); }
        if (h.hold) { c.globalAlpha = 0.9; c.drawImage(im.sparkle, h.cx - 8, h.y - 50, 16, 20); c.globalAlpha = 1; }
      }
      for (const p of G.fx) {
        const k = p.life / p.max; c.globalAlpha = Math.min(1, k * 1.6);
        if (p.heart) c.drawImage(im.heart, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.88);
        else if (p.star) c.drawImage(im.sparkle, p.x - p.size / 2, p.y - p.size * 0.6, p.size, p.size * 1.2);
        else if (p.box) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = '#4a2c14'; c.fillRect(-p.size / 2 - 2, -p.size / 2 - 2, p.size + 4, p.size + 4); c.fillStyle = p.col; c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size); c.restore(); }
        else { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + (1 - k) * 0.5), 0, 7); c.fill(); }
      }
      c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const f of G.floats) {
        const k = f.life / f.max; c.globalAlpha = Math.min(1, k * 2.5); c.font = `400 ${f.big ? 34 : 22}px "Lilita One", sans-serif`;
        c.lineWidth = f.big ? 8 : 6; c.strokeStyle = '#4a2c14'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.big ? '#fff' : '#ffe066'; c.fillText(f.text, f.x, f.y);
      }
      c.globalAlpha = 1;
      c.restore();

      /* very near: leaves and flowers at the bottom edge, moving a little faster than the floor */
      for (let i = Math.floor((G.cam * 1.25 - 200) / 430); i * 430 < G.cam * 1.25 + vw + 200; i++) {
        const bx = i * 430 - G.cam * 1.25 + ((i * 97) % 120), by = 540 + G.lift + 26 + ((i * 53) % 18);
        bush(c, bx, by, 54 + ((i * 31) % 22), i);
      }
      c.restore();

      /* tokens flying to the counter (screen space) */
      for (const f of G.flies) { const k = f.k * f.k * (3 - 2 * f.k), x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 60; A.token(c, x, y, 15 - k * 4, k * 12); }
    },
  };

  function cloud(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r * 1.1, y + r * 0.2, r * 0.8, 0, 7); c.arc(x - r * 1.1, y + r * 0.25, r * 0.7, 0, 7); c.arc(x + r * 0.2, y + r * 0.45, r * 0.9, 0, 7); c.fill(); }
  function bush(c, x, y, r, i) {
    c.fillStyle = '#128a2e'; c.beginPath(); c.arc(x - r * 0.9, y + 8, r * 0.75, 0, 7); c.arc(x, y, r, 0, 7); c.arc(x + r * 0.95, y + 10, r * 0.7, 0, 7); c.fill();
    c.fillStyle = '#2fbf3f'; c.beginPath(); c.arc(x - r * 0.85, y + 6, r * 0.6, 0, 7); c.arc(x - 4, y - 2, r * 0.84, 0, 7); c.arc(x + r * 0.9, y + 8, r * 0.56, 0, 7); c.fill();
    const cols = ['#ff5fa8', '#ffc928', '#fff'];
    for (let k = 0; k < 3; k++) { const fx = x + (k - 1) * r * 0.6, fy = y - r * 0.45 + (k % 2) * 12; c.fillStyle = cols[(i + k + 30) % 3]; for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(fx + Math.cos(p * 1.257) * 5, fy + Math.sin(p * 1.257) * 5, 4, 0, 7); c.fill(); } c.fillStyle = '#ffa51f'; c.beginPath(); c.arc(fx, fy, 3, 0, 7); c.fill(); }
  }

  MJ.Game = G;
})();
