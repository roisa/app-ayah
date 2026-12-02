/* Mo Ocean Explorer – the exploration scene.
   Builds a world from its map (js/data/worlds.js), moves Baby Mo's sub towards wherever the
   child taps or drags, and handles everything that can be found: animals, treasures, puzzles.

   The sea is drawn in four layers that slide at different speeds (parallax) to give depth:
     far  – reef hills in the distance      mid   – pale coral behind the play area
     main – sand, coral, animals, the sub   front – dark plants close to the glass            */
(function () {
  const OX = window.OX, $ = OX.$, A = () => OX.Art, L = OX.Life;
  const t = (k, v) => OX.i18n.t(k, v);
  const SUB_W = 180, REACH = 150;

  const X = {
    ready: false, world: null, map: null, k: 1, vw: 1000, vh: 1000, cam: 0, camY: 0,
    sub: { x: 260, y: 520, tx: 260, ty: 520, dir: 1 },
    actors: [], els: {}, spots: [], pending: null, keys: {}, session: { a: 0, t: 0, p: 0 }, idle: 0, raf: 0, last: 0,
  };
  const S = () => OX.Save.data;

  /* ---------- building the world ---------- */
  const PROP_W = { coralBranch: 150, coralFan: 190, coralBrain: 200, coralTube: 170, anemone: 240, seagrass: 170, seagrassTall: 200, kelp: 130, rock: 170, rockBig: 320 };
  const COLS = ['pink', 'orange', 'purple', 'mint', 'red', 'yellow', 'blue'];
  function propHTML(kind, col) {
    switch (kind) {
      case 'seagrassTall': return A().seagrass(true);
      case 'rockBig': return A().rock(true);
      case 'rock': return A().rock();
      case 'kelp': return A().kelp();
      case 'seagrass': return A().seagrass();
      case 'coralTube': return A().coralTube();
      default: return A()[kind](col);
    }
  }
  function prop(layer, kind, x, y, s, col, cls) {
    const e = OX.el('div', 'prop ' + (cls || ''), propHTML(kind, col));
    e.style.cssText = `left:${x}px;top:${y}px;width:${Math.round(PROP_W[kind] * (s || 1))}px`;
    layer.appendChild(e); return e;
  }

  function build(wid) {
    const map = OX.MAPS[wid], cam = $('#cam'), s = S(), rnd = OX.rng(wid.length * 7919 + 17);
    X.world = wid; X.map = map; X.actors = []; X.els = {}; X.spots = []; X.pending = null;
    cam.innerHTML = ''; cam.style.width = map.W + 'px';
    const lay = {}; ['far', 'mid', 'main', 'front'].forEach((n) => { lay[n] = OX.el('div', 'lay ' + n); lay[n].style.width = map.W + 'px'; cam.appendChild(lay[n]); });
    X.lay = lay;
    lay.far.innerHTML = `<div class="hills h1" style="background-image:${A().hills('#1c5cc4', 0.5)}"></div><div class="hills h2" style="background-image:${A().hills('#17479e', 0.55)}"></div>`;
    lay.main.innerHTML = `<div class="deep"></div><div class="sandf" style="background-image:${A().sand()}"></div>`;
    const F = map.floor;

    /* scenery: scattered with a seeded random so the reef is the same every visit */
    const keep = map.spots.filter((p) => p.type !== 'puzzle' && (p.y == null || p.y > 700)).map((p) => p.x);
    const free = (x, gap) => keep.every((k) => Math.abs(k - x) > gap) && Math.abs(x - map.cave.x) > map.cave.w / 2 + 60;
    const KINDS = ['coralBranch', 'coralFan', 'coralBrain', 'coralTube', 'seagrass', 'rock', 'coralBranch', 'kelp', 'anemone', 'coralFan'];
    const MID = ['coralBranch', 'kelp', 'coralBranch', 'rock', 'coralBrain', 'seagrass', 'coralFan', 'coralBranch'];
    for (let x = 80; x < map.W - 40; x += 110 + rnd() * 110) prop(lay.mid, MID[(rnd() * MID.length) | 0], x, F - 26 - rnd() * 40, 0.55 + rnd() * 0.35, COLS[(rnd() * COLS.length) | 0]);
    for (let x = 110; x < map.W - 60; x += 120 + rnd() * 100) {
      if (!free(x, 150)) continue;
      const kind = KINDS[(rnd() * KINDS.length) | 0];
      const e = prop(lay.main, kind, x, F + 4 + rnd() * 22, 0.8 + rnd() * 0.5, COLS[(rnd() * COLS.length) | 0], 'tap');
      e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); wiggle(e); swimTo(x, F - 260); });
    }
    for (let x = 420; x < map.W * 1.3; x += 760 + rnd() * 520) prop(lay.front, rnd() > 0.5 ? 'kelp' : 'seagrassTall', x, 1070, 0.8 + rnd() * 0.25);

    /* the cave */
    const cv = map.cave; const cave = OX.el('div', 'prop', A().cave()); cave.style.cssText = `left:${cv.x}px;top:${F + 50}px;width:${cv.w}px`; lay.main.appendChild(cave);

    /* reef fish that are simply part of the scenery */
    [['art/fish/reef-fish-orange.webp', 760, 3, -1], ['art/fish/reef-fish-striped.webp', 2700, 3, 1], ['art/fish/reef-fish-purple.webp', 3900, 2, -1], ['art/fish/reef-fish-blue.webp', 3300, 3, -1]].forEach(([src, cx, n, face]) => {
      let lead = null;
      for (let i = 0; i < n; i++) {
        const a = L.make(`<img src="${src}" alt="" draggable="false">`, { w: 74 - i * 6, cls: 'amb', face, x: cx + i * 40, y: 300 + i * 50, mode: lead ? 'follow' : 'swim', range: [Math.max(120, cx - 700), Math.min(map.W - 120, cx + 700)], band: [190, 560], speed: 70, leader: lead, ox: 70 + i * 46, oy: (i % 2 ? 1 : -1) * (30 + i * 16) });
        if (!lead) lead = a; add(a, lay.main);
        a.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); OX.Audio.sfx.bubble(); fxAt(a.el); X.actors.filter((b) => b === a || b.leader === a || a.leader === b || (a.leader && b.leader === a.leader)).forEach((b) => L.scare(b.leader || b, X.sub.x)); });
      }
    });

    /* things to find */
    map.spots.forEach((sp) => {
      const o = Object.assign({}, sp); X.spots.push(o);
      if (sp.type === 'creature') buildCreature(o, lay.main, s);
      else if (sp.type === 'treasure') buildTreasure(o, lay.main, s);
      else buildPuzzle(o, lay.main, s);
    });
    const dark = OX.el('div', 'cave-dark'); dark.style.cssText = `left:${cv.x - 250}px;top:${F - 330}px;width:500px;height:360px`; lay.main.appendChild(dark);
    const zone = OX.el('div', 'spot'); zone.style.cssText = `left:${cv.x - 10}px;top:${F}px;width:300px;height:250px`; lay.main.appendChild(zone);
    zone.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (OX.owns('lamp')) { swimTo(cv.x - 330, F - 190); return; } swimTo(cv.x - 330, F - 190); say(t('caveDark')); OX.Audio.sfx.oops(); });
    X.caveZone = zone;

    lay.main.insertAdjacentHTML('beforeend', `<div class="sandf low" style="background-image:${A().sand()}"></div>`);   // a strip of sand in front, so rocks and the cave sit in the sand
    /* Baby Mo's sub and its bubble trail */
    const sub = OX.el('div', 'subact', `<div class="tilt"><div class="sub">${A().sub(s.sub)}</div></div>`); sub.style.width = SUB_W + 'px';
    X.trail = Array.from({ length: 7 }, () => { const b = OX.el('i', 'trail-b'); lay.main.appendChild(b); return b; }); X.trailI = 0; X.trailT = 0;
    lay.main.appendChild(sub); X.subEl = sub; X.subIn = sub.querySelector('.sub');
    X.sub = { x: 260, y: 520, tx: 260, ty: 520, dir: 1 }; X.cam = 0; X.camY = 0;
    X.ready = true; fit(); hud(); lamp();
  }
  function add(a, layer) { X.actors.push(a); layer.appendChild(a.el); return a; }
  const wiggle = (e) => { e.classList.remove('wig'); void e.offsetWidth; e.classList.add('wig'); OX.Audio.sfx.bubble(); fxAt(e); };
  function fxAt(el) { const r = el.getBoundingClientRect(); OX.UI.bubbles(r.left + r.width / 2, r.top + r.height / 3, 4); }

  function buildCreature(o, layer, s) {
    const c = OX.creature(o.id), found = !!s.found[o.id], art = A().creature(c), F = X.map.floor;
    const mk = (opt) => { const a = L.make(art, Object.assign({ w: c.w, face: c.face, x: o.x, y: o.y, cls: found ? 'found' : '' }, opt)); a.spot = o; (o.actors = o.actors || []).push(a); add(a, layer); a.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); tapSpot(o, a); }); return a; };
    const q = (a) => { if (!found) a.el.insertAdjacentHTML('beforeend', '<span class="qm fun">?</span>'); };
    if (o.mode === 'rescued') { if (s.puzzles.turtle) spawnTurtle(o, layer, found); return; }
    if (o.mode === 'school') {
      const lead = mk({ mode: 'swim', range: o.range, band: [240, 560], speed: 85, cls: (found ? 'found ' : '') + 'bob' }); q(lead);
      [[110, -50, 0.82], [190, 40, 0.74]].forEach(([ox, oy, sc]) => mk({ w: c.w * sc, mode: 'follow', leader: lead, ox, oy, x: o.x + ox, y: o.y + oy }));
    } else if (o.mode === 'float') {
      [[0, 0, 1, 0], [230, 90, 0.72, 2]].forEach(([dx, dy, sc, ph], i) => { const a = mk({ w: c.w * sc, x: o.x + dx, y: o.y + dy, mode: 'float', ph, cls: (found ? 'found ' : '') + 'pulse' }); if (!i) q(a); });
    } else if (o.mode === 'cruise') {
      q(mk({ mode: 'swim', range: o.range, band: [230, 440], speed: 60 }));
    } else if (o.mode === 'peek') {
      const a = mk({ cls: (found ? 'found ' : '') + 'peek' }); q(a);
      const an = OX.el('div', 'prop', A().anemone('pink')); an.style.cssText = `left:${o.x}px;top:${F + 14}px;width:270px`; layer.appendChild(an);
    } else if (o.mode === 'cling') {
      prop(layer, 'seagrassTall', o.x + 26, F + 12, 1.05); q(mk({ cls: (found ? 'found ' : '') + 'cling' }));
    } else if (o.mode === 'sit') {
      prop(layer, 'rockBig', o.x, F + 16, 0.95); q(mk({ cls: (found ? 'found ' : '') + 'bob' }));
    } else if (o.mode === 'shell') {
      const a = mk({ cls: 'shell' + (found ? ' found out' : '') }); if (!found) a.el.insertAdjacentHTML('beforeend', '<i class="glint"></i>');
    } else if (o.mode === 'buried') {
      if (found) { mk({ mode: 'swim', range: [o.x - 520, o.x + 420], band: [740, 830], speed: 55, cls: 'found bob' }); return; }
      const a = mk({ cls: 'buried' }); a.el.insertAdjacentHTML('beforeend', `<div class="mound">${A().sandMound()}</div><i class="glint"></i>`);
    } else if (o.mode === 'cave') {
      mk({ cls: 'octo bob' + (found ? ' found' : ' camo') });
    }
  }
  function spawnTurtle(o, layer, found) {
    const c = OX.creature('turtle');
    const a = L.make(A().creature(c), { w: c.w, face: c.face, x: o.x, y: o.y, mode: 'swim', range: o.range, band: [300, 620], speed: 48, cls: (found ? 'found ' : '') + 'bob' });
    a.spot = o; o.actors = [a]; add(a, layer); if (!found) a.el.insertAdjacentHTML('beforeend', '<span class="qm fun">?</span>');
    a.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); tapSpot(o, a); });
    return a;
  }

  function buildTreasure(o, layer, s) {
    const tr = OX.treasure(o.id), got = !!s.treasures[o.id], F = X.map.floor, art = `<div class="tr-in">${o.mode === 'chest' ? A().gem('ruby') : A().treasure(tr)}</div>`;
    const e = OX.el('div', `spot t-${o.mode}${got ? ' done up' : ''}`); o.el = e; o.y = F - 40;
    const W = { sand: 86, rock: 84, clam: 190, grass: 90, cave: 96, chest: 200 }[o.mode];
    e.style.cssText = `left:${o.x}px;top:${F + (o.mode === 'chest' ? 20 : o.mode === 'clam' ? 22 : 12)}px;width:${W}px`;
    if (o.mode === 'clam') e.innerHTML = A().clam() + (got ? '' : art);
    else if (o.mode === 'chest') e.innerHTML = `<img src="art/treasures/chest.webp" alt="" draggable="false">` + (got ? '' : art);
    else if (o.mode === 'rock') e.innerHTML = (got ? '' : art) + `<div class="cover">${A().rock()}</div>`;
    else if (o.mode === 'grass') e.innerHTML = (got ? '' : art) + `<div class="cover">${A().seagrass()}</div>`;
    else e.innerHTML = got ? '' : art;
    if (!got) e.insertAdjacentHTML('beforeend', '<i class="glint"></i>');
    if (got && (o.mode === 'sand' || o.mode === 'cave')) e.style.display = 'none';
    layer.appendChild(e);
    e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); tapSpot(o); });
  }

  function buildPuzzle(o, layer, s) {
    const icon = { clean: () => A().bottle(), turtle: () => `<img src="art/creatures/green-sea-turtle.webp" alt="">`, feed: () => A().foodSeagrass() }[o.id]();
    const e = OX.el('div', 'pzspot' + (s.puzzles[o.id] ? ' done' : ''), `<div class="buoy"><span>${icon}</span></div><i></i>`); o.el = e;
    e.style.cssText = `left:${o.x}px;top:${o.y}px`; layer.appendChild(e);
    e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); tapSpot(o); });
  }

  /* ---------- moving ---------- */
  function fit() {
    const w = innerWidth, h = innerHeight;
    X.k = Math.max(h / 1000, w / 1700); X.vw = w / X.k; X.vh = h / X.k;
    $('#cam').style.transform = `scale(${X.k})`;
  }
  function swimTo(x, y) { X.sub.tx = OX.clamp(x, 110, X.map.W - 110); X.sub.ty = OX.clamp(y, 150, X.map.floor - 110); X.idle = 0; }
  function toWorld(e) { return { x: X.cam + e.clientX / X.k, y: X.camY + e.clientY / X.k }; }

  function tapSpot(o, actor) {
    OX.Audio.sfx.tap(); X.idle = 0; clearRing();
    const side = X.sub.x <= o.x ? -1 : 1, ax = actor ? actor.x : o.x, ay = actor ? actor.y : o.y;
    swimTo(ax + side * REACH, ay - 60);
    X.pending = { o, actor, t: 0 };
  }
  function near(p) { const ax = p.actor ? p.actor.x : p.o.x, ay = p.actor ? p.actor.y : p.o.y; return Math.hypot(X.sub.x - ax, X.sub.y - ay) < REACH + 150; }

  function loop(ts) {
    X.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - X.last) / 1000 || 0); X.last = ts;
    if (OX.scene !== 'explore' || OX.UI.anyOv() || window.praying) return;
    const sub = X.sub, map = X.map;
    /* keyboard */
    const kx = (X.keys.right ? 1 : 0) - (X.keys.left ? 1 : 0), ky = (X.keys.down ? 1 : 0) - (X.keys.up ? 1 : 0);
    if (kx || ky) { swimTo(sub.x + kx * 240, sub.y + ky * 200); X.pending = null; }
    /* the sub eases towards its target, never faster than a gentle top speed */
    const dx = sub.tx - sub.x, dy = sub.ty - sub.y, d = Math.hypot(dx, dy), sp = Math.min(d * 2.4, 560) * dt;
    if (d > 1) { sub.x += (dx / d) * sp; sub.y += (dy / d) * sp; }
    if (Math.abs(dx) > 14) { const dir = dx > 0 ? 1 : -1; if (dir !== sub.dir) { sub.dir = dir; X.subEl.classList.toggle('flip', dir < 0); } }
    const bob = Math.sin(ts / 520) * 7;
    X.subEl.style.transform = `translate3d(${(sub.x - SUB_W / 2).toFixed(1)}px,${(sub.y - SUB_W * 0.42 + bob).toFixed(1)}px,0)`;
    X.subEl.firstChild.style.transform = `rotate(${OX.clamp(dy * 0.04, -9, 9) * sub.dir}deg)`;
    /* bubbles behind the sub while it moves */
    X.trailT -= dt;
    if (d > 40 && X.trailT <= 0) {
      X.trailT = 0.28; const b = X.trail[X.trailI++ % X.trail.length], sz = OX.rand(14, 30) | 0;
      b.style.cssText = `--s:${sz}px;transform:translate3d(${(sub.x - sub.dir * 86).toFixed(0)}px,${(sub.y + 10).toFixed(0)}px,0)`; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    }
    /* camera */
    const cx = OX.clamp(sub.x - X.vw * (0.5 - sub.dir * 0.08), 0, Math.max(0, map.W - X.vw)), cy = OX.clamp(sub.y - X.vh * 0.5, 0, Math.max(0, 1000 - X.vh));
    X.cam += (cx - X.cam) * Math.min(1, dt * 3.2); X.camY += (cy - X.camY) * Math.min(1, dt * 3.2);
    const c = X.cam, y = -X.camY;
    X.lay.main.style.transform = `translate3d(${-c}px,${y}px,0)`;
    X.lay.far.style.transform = `translate3d(${-c * 0.2}px,${y}px,0)`;
    X.lay.mid.style.transform = `translate3d(${-c * 0.6}px,${y}px,0)`;
    X.lay.front.style.transform = `translate3d(${-c * 1.3}px,${y}px,0)`;
    /* animals: only the ones near the screen are moved */
    for (const a of X.actors) if (a.mode !== 'still' && (a.mode === 'follow' || Math.abs(a.x - (c + X.vw / 2)) < X.vw + 500)) L.step(a, dt);
    /* reaching what was tapped */
    if (X.pending) { X.pending.t += dt; if ((X.pending.t > 0.3 && near(X.pending)) || X.pending.t > 2.6) { const p = X.pending; X.pending = null; act(p.o, p.actor); } }
    /* the lamp lights the cave when the sub is close */
    const nearCave = Math.abs(sub.x - map.cave.x) < map.cave.w * 0.75, lit = nearCave && OX.owns('lamp');
    if (lit !== X.lit) { X.lit = lit; X.lay.main.classList.toggle('cavelit', lit); X.lay.main.classList.toggle('lit', lit); X.subIn.classList.toggle('lit', lit); X.caveZone.style.pointerEvents = lit ? 'none' : ''; if (lit) OX.Audio.sfx.sparkle(); }
    /* a nudge towards the hint button after a quiet while */
    X.idle += dt; if (X.idle > 14 && S().settings.hints) $('#xHint').classList.add('wait');
  }

  /* ---------- finding things ---------- */
  async function act(o, actor) {
    if (o.type === 'puzzle') { OX.Puzzles.open(o.id); return; }
    if (o.type === 'treasure') return takeTreasure(o);
    const c = OX.creature(o.id), a = actor || (o.actors && o.actors[0]); if (!a) return;
    if (o.mode === 'cave' && !X.lit) { say(t('caveDark')); OX.Audio.sfx.oops(); return; }
    /* little reveals before the hello */
    if (o.mode === 'shell' && !a.el.classList.contains('out')) { a.el.classList.add('out'); OX.Audio.sfx.open(); fxAt(a.el); await OX.wait(650); }
    if (o.mode === 'buried' && !a.el.classList.contains('out')) { a.el.classList.add('out'); OX.Audio.sfx.swim(); fxAt(a.el); await OX.wait(900); }
    if (o.mode === 'cave' && a.el.classList.contains('camo')) { a.el.classList.remove('camo'); OX.Audio.sfx.sparkle(); await OX.wait(900); }
    const r = OX.Game.meet(o.id);
    a.el.classList.remove('hello'); void a.el.offsetWidth; a.el.classList.add('hello');
    if (r.isNew) {
      X.session.a++; (o.actors || []).forEach((b) => { b.el.classList.add('found'); const g = b.el.querySelector('.glint'); if (g) g.remove(); });
      hud('xcFound');
      const v = await OX.UI.found(c, 'new');
      if (o.mode === 'buried') Object.assign(a, { mode: 'swim', range: [o.x - 520, o.x + 420], band: [740, 830], speed: 55, tx: null });
      await OX.UI.news(); lamp();
      if (v === 'book') OX.Book.open(c.id);
    } else if (r.n === 2) {
      const v = await OX.UI.found(c, 'fact'); if (v === 'book') OX.Book.open(c.id);
    } else { OX.Audio.sfx.hello(); fxAt(a.el); say(OX.L(c.name) + '!', 2200); }
  }

  async function takeTreasure(o) {
    const e = o.el, tr = OX.treasure(o.id); if (e.classList.contains('done') || e.classList.contains('busy')) { if (e.classList.contains('done')) wiggle(e); return; }
    if (o.mode === 'cave' && !X.lit) { say(t('caveDark')); OX.Audio.sfx.oops(); return; }
    e.classList.add('busy', 'up'); OX.Audio.sfx.open(); fxAt(e);
    await OX.wait(o.mode === 'sand' || o.mode === 'cave' ? 500 : 900);
    e.classList.add('taken'); OX.Audio.sfx.treasure(); OX.UI.burst(e, '#ffc928');
    await OX.wait(850);
    e.classList.remove('busy'); e.classList.add('done'); const g = e.querySelector('.glint'); if (g) g.remove(); const ti = e.querySelector('.tr-in'); if (ti) ti.remove();
    if (o.mode === 'sand' || o.mode === 'cave') e.style.display = 'none';
    OX.Game.take(o.id); X.session.t++; hud('xcTr');
    await OX.UI.notice(treasureNotice(tr));
    await OX.UI.news(); lamp();
  }
  const RAR = { common: '#e6eef8', uncommon: '#b8f0d8', rare: '#bfe0ff', legendary: '#ffe27a' };
  const treasureNotice = (tr) => ({ art: A().treasure(tr), title: OX.L(tr.name), rar: { text: t('rar.' + tr.rarity), color: RAR[tr.rarity] }, sub: t('trFound'), rib: t('masya'), sfx: 'sparkle', say: `${t('masya')} ${OX.L(tr.name)}` });

  /* called by the puzzle screen when a puzzle is finished */
  async function puzzleDone(id) {
    const o = X.spots.find((s) => s.type === 'puzzle' && s.id === id); if (o && o.el) o.el.classList.add('done');
    hud('xcPz');
    if (id === 'turtle') {
      const ts = X.spots.find((s) => s.id === 'turtle' && s.type === 'creature');
      if (ts && !(ts.actors && ts.actors.length)) {
        const a = spawnTurtle(ts, X.lay.main, false); swimTo(a.x - REACH, a.y - 40);
        await OX.wait(700); await act(ts, a); return;
      }
    }
    await OX.UI.news(); lamp();
  }

  /* ---------- HUD, hints and Baby Mo's voice ---------- */
  function hud(bump) {
    if (!X.world) return; const st = OX.Game.stats(X.world);
    $('#xWorld').textContent = OX.L(OX.world(X.world).name);
    $('#xcFound b').textContent = `${st.a}/${st.aT}`; $('#xcTr b').textContent = `${st.t}/${st.tT}`; $('#xcPz b').textContent = `${st.p}/${st.pT}`;
    if (bump) { const n = $('#' + bump); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
  }
  function lamp() { if (X.subIn) X.subIn.classList.toggle('lamp', OX.owns('lamp')); }
  let sayT = 0;
  function say(text, ms, quiet) {
    const n = $('#moSay'); n.querySelector('p').textContent = text; n.classList.add('on');
    clearTimeout(sayT); sayT = setTimeout(() => n.classList.remove('on'), ms || 4200);
    if (!quiet) OX.Audio.say(text);
  }
  function clearRing() { OX.$$('.ring', $('#cam')).forEach((n) => n.classList.remove('ring')); $('#xArrow').className = 'xhintarrow'; $('#xHint').classList.remove('wait'); }

  /* what is still left to find, nearest first */
  function todo() {
    const s = S(), lampOk = OX.owns('lamp'), out = [];
    X.spots.forEach((o) => {
      if (o.type === 'creature') {
        if (s.found[o.id]) return;
        if (o.mode === 'rescued' && !s.puzzles.turtle) return;      // the turtle puzzle spot covers it
        if (o.mode === 'cave' && !lampOk) return;
        const a = o.actors && o.actors[0]; out.push({ o, el: a && a.el, x: a ? a.x : o.x, y: a ? a.y : o.y });
      } else if (o.type === 'treasure') { if (!s.treasures[o.id] && !(o.mode === 'cave' && !lampOk)) out.push({ o, el: o.el, x: o.x, y: o.y }); }
      else if (!s.puzzles[o.id]) out.push({ o, el: o.el, x: o.x, y: o.y });
    });
    return out.sort((a, b) => Math.abs(a.x - X.sub.x) - Math.abs(b.x - X.sub.x));
  }
  function hint() {
    OX.Audio.sfx.hint(); clearRing(); X.idle = 0; S().stats.hints++;
    const list = todo();
    if (!list.length) { say(OX.Game.stats(X.world).a < OX.Game.stats(X.world).aT ? t('caveDark') : t('hintAll')); return; }
    const h = list[0]; if (h.el) h.el.classList.add('ring');
    const off = h.x - X.sub.x;
    if (Math.abs(off) > X.vw * 0.45) { $('#xArrow').className = 'xhintarrow ' + (off > 0 ? 'r' : 'l'); $('#xArrow').innerHTML = A().arrow(off > 0 ? 1 : -1); }
    swimTo(h.x - Math.sign(off || 1) * (REACH + 120), Math.min(h.y - 80, 700));
    say(t(h.o.type === 'puzzle' ? 'hintHelp' : h.o.type === 'treasure' ? 'hintTreasure' : 'hintAnimal'));
    setTimeout(clearRing, 7000);
  }
  /* easy swimming: hop to the next interesting place */
  function hop(dir) {
    OX.Audio.sfx.swim(); const xs = X.spots.map((o) => o.x).concat([200, X.map.W - 200]).sort((a, b) => a - b);
    const nx = dir > 0 ? xs.find((x) => x > X.sub.x + 160) : xs.slice().reverse().find((x) => x < X.sub.x - 160);
    swimTo(nx == null ? X.sub.x + dir * 500 : nx - dir * 60, 560); X.pending = null;
  }

  async function finish() {
    OX.Audio.sfx.tap();
    const se = X.session, fact = OX.pick(OX.FACTS.dive);
    const v = await OX.UI.notice({ mo: 'cheer', arb: 'الْحَمْدُ لِلَّهِ', title: t('alh'), sub: t('diveEnd'), sfx: 'win', confetti: se.a + se.t + se.p > 0, say: t('sayAlh'), fact: OX.L(fact),
      extra: `<div class="ncount"><div><b>${se.a}</b>${t('nAnimals')}</div><div><b>${se.t}</b>${t('nTreasures')}</div><div><b>${se.p}</b>${t('nHelped')}</div></div>`,
      buttons: [{ label: t('keepGoing'), cls: 'pill', value: 'stay' }, { label: t('goHome'), icon: 'ui/home.webp', value: 'home' }] });
    if (v === 'home') { OX.UI.show('home'); }
  }

  const Explore = {
    get ready() { return X.ready; }, get state() { return X; },
    enter(wid) {
      if (!X.ready || X.world !== wid) build(wid); else { X.subIn.innerHTML = A().sub(S().sub); lamp(); }
      X.session = { a: 0, t: 0, p: 0 }; S().stats.dives++; OX.Save.save();
      OX.UI.show('explore'); hud();
      setTimeout(() => say(t(S().found && OX.Save.count('found') ? 'diveHiAgain' : 'diveHi'), 5200), 700);
    },
    rebuild() { if (X.ready) { const w = X.world; X.ready = false; build(w); } },
    puzzleDone, say, hint, swimTo, hud,
    init() {
      const oc = $('#ocean'); let down = false;
      oc.addEventListener('pointerdown', (e) => {
        if (!X.ready) return; down = true; X.pending = null; const p = toWorld(e); swimTo(p.x, p.y);
        const f = OX.el('i', 'tapfx'); f.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; oc.appendChild(f); setTimeout(() => f.remove(), 620);
        OX.Audio.sfx.swim();
      });
      oc.addEventListener('pointermove', (e) => { if (down && X.ready && !X.pending) { const p = toWorld(e); swimTo(p.x, p.y); } });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => oc.addEventListener(ev, () => (down = false)));
      ['touchmove', 'gesturestart', 'contextmenu', 'dragstart'].forEach((ev) => $('#explore').addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
      const KEY = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
      addEventListener('keydown', (e) => { const k = KEY[e.key]; if (k && OX.scene === 'explore') { X.keys[k] = 1; e.preventDefault(); } });
      addEventListener('keyup', (e) => { const k = KEY[e.key]; if (k) X.keys[k] = 0; });
      addEventListener('resize', () => { if (X.ready) fit(); }); addEventListener('orientationchange', () => setTimeout(() => X.ready && fit(), 250));
      $('#xBack').onclick = finish;
      $('#xHint').onclick = hint;
      $('#xBook').onclick = () => { OX.Audio.sfx.tap(); OX.Book.show(); };
      $('#navL').onclick = () => hop(-1); $('#navR').onclick = () => hop(1);
      OX.on('scene', ({ s }) => { if (s === 'explore' && X.ready) { hud(); lamp(); X.keys = {}; X.last = performance.now(); } else $('#moSay').classList.remove('on'); });
      OX.on('prayer:start', () => { X.pending = null; X.keys = {}; });
      OX.on('save:reset', () => { X.ready = false; X.world = null; });
      OX.on('lang', () => hud());
      X.raf = requestAnimationFrame(loop);
    },
  };
  OX.Explore = Explore;
})();
