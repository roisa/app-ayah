/* Mo Factory – the play scene.
   Draws one round (built by MF.Rules from level data) and handles everything the child does:
   drag and drop (or tap, then tap), the conveyor belt, sorting chutes, the packing box, the Share
   Basket, the pattern tray, production machines and the delivery truck.
   It reports what happened with events ("level:win") and leaves stars, coins and saving to
   js/ui/flow.js. No level is special-cased here: everything comes from the round's data. */
(function () {
  const MF = window.MF, $ = MF.$, el = MF.el;
  const A = () => MF.Audio, t = (k, v) => MF.i18n.t(k, v);
  const BIN = { red: 1, yellow: 1, green: 1, orange: 1, purple: 1, blue: 1, pink: 1 }, BINTINT = ['green', 'blue', 'pink', 'yellow'];
  const CRATE = { red: 'red', yellow: 'yellow', green: 'green', purple: 'purple', blue: 'blue' };
  let P = null;                       // the round being played
  let stage, layer, U = 4;            // stage element, item layer, size unit in px

  /* ---------- layout ---------- */
  function fit() {
    const col = $('#pcol'); if (!col) return;
    const wrap = $('#pwrap'), availH = wrap.clientHeight, availW = wrap.clientWidth;
    /* Portrait: order card on top. Wide screens (landscape phones, desktops): order card moves to
       the side so the factory can use the full height. */
    const wide = availW > availH * 1.25;
    /* height the scene needs, in units: board 31, belt 31, bins 37, lane 19, star bar 10, plus the
       middle strip (machine trays and the pattern tray need more room than plain sorting) */
    const type = P ? P.round.type : 'sort', midU = type === 'produce' ? 21 : type === 'pattern' ? 21 : type === 'order' ? 10 : 3;
    U = wide ? Math.max(2.2, Math.min(availW / 138, 7, availH / (104 + midU))) : Math.max(2.2, Math.min(availW / 100, 7, availH / (137 + midU)));
    col.classList.toggle('wide', wide);
    /* tall phones: spend spare height on breathing room instead of leaving one empty band */
    const spare = Math.max(0, availH / U - (wide ? 104 : 137) - midU);
    col.style.setProperty('--mid', midU + Math.min(spare * 0.45, 12));
    col.style.setProperty('--gap', Math.min(spare * 0.3, 8));
    col.style.setProperty('--u', U + 'px'); col.style.width = U * (wide ? 136 : 100) + 'px';
    if (P) requestAnimationFrame(() => P.items.forEach((r) => { if (!r.flying && r !== drag.rec) goHome(r, false); }));
  }
  const center = (node) => { const r = node.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height }; };
  const put = (rec, x, y) => { rec.x = x; rec.y = y; rec.el.style.transform = `translate(${x}px,${y}px)`; };
  function move(rec, x, y, ms) {
    rec.el.style.transition = `transform ${ms}ms cubic-bezier(.3,.9,.4,1)`; put(rec, x, y);
    return MF.wait(ms).then(() => { rec.el.style.transition = ''; });
  }

  /* ---------- building the scene ---------- */
  function load(world, level) {
    cleanup();
    stage = $('#stage'); layer = $('#items');
    const age = MF.Save.data.age;
    const round = MF.Rules.build(level, age);
    P = { world, level, round, age, mistakes: 0, streak: 0, placed: 0, done: false, busy: true, started: false,
      items: new Map(), queue: round.stream.slice(), slots: new Array(round.slots).fill(null),
      trays: {}, stationBusy: {}, stationQ: {}, pat: { k: 0, i: 0 }, missOn: {}, seen: new Set(), timers: [] };
    $('#play').dataset.type = round.type;
    $('#pLvN').textContent = t('lvl', { n: level.id }); $('#pLvName').textContent = level.name[MF.i18n.lang] || level.name.en;
    $('#pCoins').textContent = MF.Save.data.coins;
    $('#slots').innerHTML = P.slots.map(() => '<span class="slot"></span>').join('');
    layer.innerHTML = ''; $('#lane').querySelectorAll('.cr').forEach((n) => n.remove());
    $('#truck').className = 'truck'; $('#truckN').textContent = '0';
    renderTargets(); renderOrder(); renderDecos(); progress(); mo('idle');
    $('#pBub').classList.remove('on');
    fit();
  }

  function renderTargets() {
    const R = P.round, row = $('#tgts'), mid = $('#mid');
    mid.querySelectorAll('.tray,.outs').forEach((n) => n.remove());
    row.className = 'tgts k' + R.targets.filter((x) => x.kind !== 'tray').length + ' ' + R.type;
    row.innerHTML = R.targets.map((tg, i) => {
      if (tg.kind === 'chute') {
        /* one bin component for every sorting rule: the bin picture, with the rule's icon on its
           white plate and the count on its dark pill */
        const bc = tg.rule.color && BIN[tg.rule.color] ? tg.rule.color : BINTINT[i % 4];
        return `<button class="tgt chute bin b-${bc}" data-t="${tg.id}" data-c="${bc}">${MF.Art.fimg('bin-' + bc, 'binimg')}
          <span class="plate">${MF.Art.label(tg.rule)}</span><span class="cnt"><b>0</b><i>/${tg.need}</i></span><span class="mouth"></span></button>`;
      }
      if (tg.kind === 'box') return `<button class="tgt bigbox" data-t="box">${MF.Art.box()}<span class="mouth"></span><span class="ghosts" id="ghosts"></span></button>`;
      if (tg.kind === 'share') return `<button class="tgt share" data-t="share">${MF.Art.basket()}<span class="mouth"></span><span class="cnt"><b>0</b></span></button>`;
      if (tg.kind === 'station') return `<button class="tgt stn" data-t="${tg.id}"><span class="step">${i + 1}</span>${MF.Art.station(tg.id)}<span class="mouth"></span></button>`;
      return '';
    }).join('');
    if (R.type === 'order') renderGhosts();
    if (R.type === 'produce') {
      const outs = el('div', 'outs k' + R.targets.length); mid.appendChild(outs);
      outs.innerHTML = R.stations.map((s) => `<span class="out" data-s="${s}"></span>`).join('') + '<span class="out none"></span>';
      R.stations.forEach((s) => { P.trays[s] = []; P.stationQ[s] = []; });
    }
    if (R.type === 'pattern') renderTray();
  }
  function renderGhosts() {
    $('#ghosts').innerHTML = P.round.order.map((o, k) => Array.from({ length: o.n }, (_, i) =>
      `<i class="${i < o.have ? 'in' : ''}" data-l="${k}">${MF.Art.label(Object.assign({ size: 'l' }, o.rule))}</i>`).join('')).join('');
  }
  function renderTray() {
    const mid = $('#mid'), old = mid.querySelector('.tray'); if (old) old.remove();
    const pr = P.round.rounds[P.pat.k], tray = el('button', 'tgt tray'); tray.dataset.t = 'tray';
    tray.innerHTML = pr.seq.map((p, i) => i < pr.show + P.pat.i
      ? `<span class="cell">${MF.Art.pimg(p)}</span>`
      : `<span class="cell blank${i === pr.show + P.pat.i ? ' next' : ''}"><b>?</b></span>`).join('');
    tray.style.setProperty('--n', pr.seq.length);
    mid.appendChild(tray);
    P.pat.expected = pr.answers[P.pat.i];
  }
  function renderOrder() {
    const R = P.round;
    $('#oCard').innerHTML = R.order.map((o, k) => {
      let icon, num = `<b>${o.have}</b>/${o.n}`;
      if (o.pattern) icon = `<span class="pat"><i></i><i></i><i></i></span>`;
      else if (o.make) icon = MF.Art.made(o.make, o.p);
      else icon = MF.Art.label(Object.assign(R.type === 'order' ? { size: 'l' } : {}, o.rule));
      if (o.sum) num = `<b>${o.have}</b>/<em>${o.sum[0]}+${o.sum[1]}</em>`;
      return `<div class="oline${o.have >= o.n ? ' done' : ''}" data-k="${k}"><span class="oi">${icon}</span><span class="onum">${num}</span></div>`;
    }).join('');
  }
  /* The factory hall, in the colours and with the decorations chosen in My Factory. */
  function renderDecos() {
    const f = MF.Save.data.factory, play = $('#play');
    const belt = MF.SHOP.belt.find((b) => b.id === f.belt) || MF.SHOP.belt[0], wall = MF.SHOP.wall.find((w) => w.id === f.wall) || MF.SHOP.wall[0];
    $('#belt').style.backgroundImage = `url(art/f/belt-${belt.id}.webp)`;
    const key = wall.id + '|' + f.deco.join(',');
    if (renderDecos.key !== key) { renderDecos.key = key; $('#scene').innerHTML = MF.Art.scene(wall) + f.deco.map((d) => `<span class="deco d-${d}">${MF.Art.deco(d)}</span>`).join(''); }
  }
  /* Star bar: the bar fills as the order is delivered. A star lights when its part of the way is
     reached, and only if it can still be earned, so the bar always agrees with the win screen. */
  function progress() {
    const R = P.round, frac = R.total ? Math.min(1, P.placed / R.total) : 0, can = MF.Rules.stars(P.mistakes, P.age);
    $('#pFill').style.width = (frac * 100).toFixed(1) + '%';
    [1, 2, 3].forEach((k) => { const e = $('#pprog .s' + k), on = frac >= k / 3 - 0.001 && k <= can; if (on && !e.classList.contains('on') && P.started) A().sfx.star(k - 1); e.classList.toggle('on', on); e.classList.toggle('lost', k > can); });
  }

  /* ---------- Baby Mo ---------- */
  function mo(pose, ms) {
    const img = $('#pMo'); img.src = pose === 'idle' ? 'art/mo/mo.webp' : `art/mo/mo-${pose}.webp`; img.className = 'p-' + pose;
    clearTimeout(mo.t); if (ms) mo.t = setTimeout(() => mo('idle'), ms);
  }
  function bubble(text, speak) {
    const b = $('#pBub'); b.textContent = text; b.classList.add('on');
    clearTimeout(bubble.t); bubble.t = setTimeout(() => b.classList.remove('on'), 2600);
    if (speak) A().say(text);
  }

  /* ---------- the belt ---------- */
  function makeItem(it, at) {
    const node = el('div', 'it', MF.Art.item(it)); node.dataset.uid = it.uid;
    const rec = { it, el: node, home: null, x: 0, y: 0, flying: false };
    layer.appendChild(node); P.items.set(it.uid, rec); put(rec, at.x, at.y);
    P.seen.add(it.p);
    return rec;
  }
  const slotPos = (i) => center($('#slots').children[i]);
  const trayPos = (s, i) => { const c = center($(`.out[data-s="${s}"]`)); return { x: c.x + (i - (P.trays[s].length - 1) / 2) * U * 5, y: c.y }; };
  function homePos(rec) { return rec.home.kind === 'slot' ? slotPos(rec.home.i) : trayPos(rec.home.s, P.trays[rec.home.s].indexOf(rec.it.uid)); }
  function goHome(rec, anim) { if (!rec.home) return Promise.resolve(); const p = homePos(rec); if (anim) return move(rec, p.x, p.y, 320); put(rec, p.x, p.y); return Promise.resolve(); }

  /* Slide everything forward and bring new items out of the hopper. */
  function fillBelt() {
    if (!P) return;
    const live = P.slots.filter((u) => u != null); let moved = false;
    P.slots = live.concat(new Array(P.slots.length - live.length).fill(null));
    P.slots.forEach((uid, i) => { if (uid == null) return; const r = P.items.get(uid); if (r.home.i !== i) { r.home.i = i; moved = true; if (r !== drag.rec) goHome(r, true); } });
    const hop = center($('#hop')); let k = 0;
    for (let i = 0; i < P.slots.length; i++) {
      if (P.slots[i] != null || !P.queue.length) continue;
      const it = P.queue.shift(), rec = makeItem(it, { x: hop.x, y: slotPos(i).y });
      rec.home = { kind: 'slot', i }; P.slots[i] = it.uid; rec.el.classList.add('in'); moved = true;
      const d = k++ * 140;
      P.timers.push(setTimeout(() => { if (!P || !P.items.has(it.uid)) return; rec.el.classList.remove('in'); const p = slotPos(rec.home.i); move(rec, p.x, p.y, 520); }, 60 + d));
    }
    if (moved) { const b = $('#belt'), h = $('#hop'); b.classList.add('run'); h.classList.add('run'); A().sfx.belt(); clearTimeout(fillBelt.t); fillBelt.t = setTimeout(() => { b.classList.remove('run'); h.classList.remove('run'); }, 700 + k * 140); }
  }
  const beltCount = () => P.slots.filter((u) => u != null).length + P.queue.length;
  const supply = () => P.slots.filter((u) => u != null).map((u) => P.items.get(u).it).concat(P.queue);

  /* ---------- dragging ---------- */
  const drag = { rec: null, id: null, moved: false, dx: 0, dy: 0, sx: 0, sy: 0 };
  const tgtNodes = () => MF.$$('.tgt', stage);
  const tgtOf = (node) => P.round.targets.find((x) => x.id === node.dataset.t);
  function nearest(x, y) {
    let best = null, bd = 1e9;
    tgtNodes().forEach((n) => {
      const c = center(n), dx = Math.max(0, Math.abs(x - c.x) - c.w / 2), dy = Math.max(0, Math.abs(y - c.y) - c.h / 2), d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = n; }
    });
    return bd <= U * 8 ? best : null;       // forgiving: close is good enough
  }
  function onDown(e) {
    const node = e.target.closest('.it'); if (!node || !P || P.busy || drag.rec) return;
    const rec = P.items.get(+node.dataset.uid); if (!rec || rec.flying || !rec.home) return;
    e.preventDefault(); idle(); clearHint();
    const s = stage.getBoundingClientRect();
    Object.assign(drag, { rec, id: e.pointerId, moved: false, sx: e.clientX, sy: e.clientY, dx: rec.x - (e.clientX - s.left), dy: rec.y - (e.clientY - s.top) });
    try { node.setPointerCapture(e.pointerId); } catch (err) {}
    node.classList.add('held'); A().sfx.pick();
  }
  function onMove(e) {
    if (!drag.rec || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
      drag.moved = true; select(null); drag.rec.el.classList.add('drag'); stage.classList.add('dragging');
    }
    const s = stage.getBoundingClientRect();
    const x = MF.clamp(e.clientX - s.left + drag.dx, 0, s.width), y = MF.clamp(e.clientY - s.top + drag.dy - U * 3, -U * 4, s.height);
    put(drag.rec, x, y);
    /* judge by where the finger is (the picture floats a little above it) */
    drag.fx = x; drag.fy = y + U * 3;
    const n = nearest(drag.fx, drag.fy); tgtNodes().forEach((g) => g.classList.toggle('hover', g === n));
  }
  function onUp(e) {
    if (!drag.rec || e.pointerId !== drag.id) return;
    const rec = drag.rec, moved = drag.moved; drag.rec = null;
    try { rec.el.releasePointerCapture(e.pointerId); } catch (err) {}
    rec.el.classList.remove('held', 'drag'); stage.classList.remove('dragging'); tgtNodes().forEach((g) => g.classList.remove('hover'));
    if (e.type === 'pointercancel') { goHome(rec, true); return; }
    if (!moved) {                                   // a tap: choose this item, say its name
      if (P.selected === rec.it.uid) select(null); else { select(rec); A().say(itemName(rec.it)); }
      return;
    }
    const n = nearest(drag.fx, drag.fy);
    if (n) attempt(rec, n); else { A().sfx.drop(); goHome(rec, true); }
  }
  function select(rec) {
    if (!P) return;
    P.items.forEach((r) => r.el.classList.remove('sel')); P.selected = rec ? rec.it.uid : null;
    stage.classList.toggle('picking', !!rec); if (rec) rec.el.classList.add('sel');
  }
  function onTargetTap(e) {
    const n = e.target.closest('.tgt'); if (!n || !P || P.busy) return;
    if (P.selected == null) { n.classList.remove('boing'); void n.offsetWidth; n.classList.add('boing'); A().sfx.tap(); return; }
    const rec = P.items.get(P.selected); select(null); if (rec && !rec.flying) attempt(rec, n);
  }
  function itemName(it) {
    const nm = MF.Products.name(it.p);
    if (it.n) return it.n + ' ' + nm;
    if (it.state === 'juice' || it.state === 'bottle') return t('n.juice', { p: nm });
    if (it.state === 'cut') return t('n.cut', { p: nm });
    if (it.size === 'l') return t('n.big', { p: nm }); if (it.size === 's') return t('n.small', { p: nm });
    return nm;
  }

  /* ---------- what happens on a drop ---------- */
  function attempt(rec, node) {
    const tg = tgtOf(node), j = MF.Rules.judge(P.round, rec.it, tg, P.pat);
    idle();
    if (!j.ok) return wrong(rec, node, j.why);
    right(rec, node, tg, j);
  }
  function wrong(rec, node, why) {
    P.mistakes++; P.streak = 0; P.missOn[rec.it.uid] = (P.missOn[rec.it.uid] || 0) + 1;
    A().sfx.oops(); node.classList.remove('nope'); void node.offsetWidth; node.classList.add('nope');
    rec.el.classList.add('wob'); setTimeout(() => rec.el.classList.remove('wob'), 500);
    goHome(rec, true); progress();
    const key = why && why.startsWith('needs:') ? 'hint.needs.' + why.slice(6) : 'hint.' + (why || 'wrongChute');
    bubble(t(key), true);
    /* Help quickly instead of letting a small child get stuck. */
    const need = P.age === 'little' ? 1 : 2;
    if (MF.Save.data.settings.hints && P.missOn[rec.it.uid] >= need) setTimeout(() => showHint(rec), 700);
  }
  function right(rec, node, tg, j) {
    const uid = rec.it.uid; rec.flying = true;
    if (rec.home.kind === 'slot') P.slots[rec.home.i] = null; else { const a = P.trays[rec.home.s]; a.splice(a.indexOf(uid), 1); a.forEach((u) => goHome(P.items.get(u), true)); }
    rec.home = null; P.streak++; clearHint();
    const m = center(node.querySelector('.mouth') || node);
    A().sfx.chute();
    move(rec, m.x, m.y, 260).then(() => {
      if (!P) return;
      rec.el.classList.add('gone'); node.classList.remove('chomp'); void node.offsetWidth; node.classList.add('chomp');
      MF.UI.burst(node, tg.kind === 'share' ? '#ff5fa8' : '#ffc928');
      A().sfx.good(P.streak);
      setTimeout(() => { rec.el.remove(); }, 260);
      landed(rec, node, tg, j);
    });
    P.items.delete(uid);
    if (P.streak && P.streak % 3 === 0) cheer();
  }
  function landed(rec, node, tg, j) {
    const R = P.round; setTimeout(() => P && progress(), 0);
    if (R.type === 'sort') {
      tg.have++; node.querySelector('.cnt b').textContent = tg.have; if (tg.have >= tg.need) node.classList.add('full');
      const line = R.order.find((o) => o.target === tg.id); line.have++; P.placed++;
      ride(node, CRATE[node.dataset.c]); renderOrder(); fillBelt();
      if (P.placed >= R.total) finish();
      return;
    }
    if (tg.kind === 'share') {
      const b = node.querySelector('.cnt b'); b.textContent = +b.textContent + 1; P.shared = (P.shared || 0) + 1;
      if (!P.saidShare) { P.saidShare = true; bubble(t('hint.share'), true); }
      refill(); fillBelt(); checkOrderDone(); return;
    }
    if (R.type === 'order') {
      j.line.have++; P.placed++; A().sfx.pack(); renderGhosts(); renderOrder(); refill(); fillBelt(); checkOrderDone(); return;
    }
    if (R.type === 'pattern') {
      P.pat.i++; P.placed++; R.order[0].have++; renderOrder();
      const pr = R.rounds[P.pat.k];
      if (P.pat.i >= pr.answers.length) return patternDone();
      renderTray(); refill(); fillBelt(); return;
    }
    if (R.type === 'produce') {
      if (tg.kind === 'station') { P.stationQ[tg.id].push(rec.it); runStation(tg.id, node); fillBelt(); return; }
      j.line.have++; P.placed++; A().sfx.pack(); renderOrder();
      if (R.order.every((o) => o.have >= o.n)) finish();
    }
  }
  /* If something the order still needs was shared away, the hopper sends another one. */
  function refill() {
    const R = P.round, have = supply();
    if (R.type === 'order') R.order.forEach((o) => {
      let lack = o.n - o.have - have.filter((it) => MF.Rules.matches(o.rule, it)).length;
      while (lack-- > 0) { const it = R.newItem(o.rule.p + '@' + (o.rule.size || 'm')); P.queue.push(it); have.push(it); }
    });
    if (R.type === 'pattern' && P.pat.expected && !have.some((it) => it.p === P.pat.expected)) P.queue.push(R.newItem(P.pat.expected));
  }
  function checkOrderDone() {
    const R = P.round; if (R.type !== 'order' || P.done) return;
    if (R.order.every((o) => o.have >= o.n) && beltCount() === 0) finish();
  }
  function patternDone() {
    const R = P.round; P.busy = true; renderTrayFull(); A().sfx.star(1); cheer();
    /* whatever is left on the belt goes to the Share Basket by itself */
    const share = $('.tgt.share'), m = center(share.querySelector('.mouth'));
    P.slots.forEach((u, i) => { if (u == null) return; const r = P.items.get(u); r.flying = true; P.items.delete(u); P.slots[i] = null; move(r, m.x, m.y, 420).then(() => r.el.remove()); });
    P.queue = [];
    P.timers.push(setTimeout(() => {
      if (!P) return;
      if (P.pat.k + 1 >= R.rounds.length) return finish();
      P.pat.k++; P.pat.i = 0; P.queue = R.patternStream(P.pat.k); renderTray(); P.busy = false; fillBelt(); idle();
    }, 1100));
  }
  function renderTrayFull() { const tr = $('.tray'); const pr = P.round.rounds[P.pat.k]; tr.innerHTML = pr.seq.map((p) => `<span class="cell">${MF.Art.pimg(p)}</span>`).join(''); tr.classList.add('full'); }

  /* A station takes one item at a time, works on it, and puts the result on its tray. */
  function runStation(id, node) {
    if (P.stationBusy[id] || !P.stationQ[id].length) return;
    const it = P.stationQ[id].shift(), M = MF.MACHINES[id]; P.stationBusy[id] = true;
    node.classList.add('busy'); A().sfx[M.sfx] && A().sfx[M.sfx]();
    P.timers.push(setTimeout(() => {
      if (!P) return;
      node.classList.remove('busy'); node.classList.add('ding'); setTimeout(() => node.classList.remove('ding'), 500);
      it.state = M.to; it.step++;
      const c = center(node), rec = makeItem(it, { x: c.x, y: c.y });
      rec.home = { kind: 'tray', s: id }; P.trays[id].push(it.uid); rec.el.classList.add('pop');
      P.trays[id].forEach((u) => goHome(P.items.get(u), true));
      setTimeout(() => rec.el.classList.remove('pop'), 500);
      A().sfx.star(0); MF.UI.burst($(`.out[data-s="${id}"]`), '#fff');
      P.stationBusy[id] = false; runStation(id, node); idle();
    }, MF.Save.data.settings.calm ? M.ms * 0.7 : M.ms));
  }

  /* A little crate rides the bottom belt into the truck. */
  function ride(node, color) {
    const lane = $('#lane'), c = center(node), l = center(lane), tr = center($('#truck'));
    const cr = el('span', 'cr', MF.Art.fimg('crate-' + (color || 'tan'))); cr.style.left = c.x - (l.x - l.w / 2) + 'px';
    lane.appendChild(cr); lane.classList.add('run');
    requestAnimationFrame(() => { cr.style.transform = `translateX(${tr.x - tr.w * 0.2 - c.x}px)`; });
    setTimeout(() => { cr.remove(); const n = $('#truckN'); n.textContent = +n.textContent + 1; const k = $('#truck'); k.classList.remove('bump'); void k.offsetWidth; k.classList.add('bump'); if (!lane.querySelector('.cr')) lane.classList.remove('run'); }, 900);
  }
  function cheer() {
    const list = t('cheer'), i = Math.floor(P.streak / 3 - 1) % list.length;
    bubble(list[i], true); mo('jump', 1400);
  }

  /* ---------- finishing ---------- */
  function finish() {
    if (P.done) return; P.done = true; P.busy = true; clearHint(); clearTimeout(idleT); select(null);
    const R = P.round, box = $('.tgt.bigbox'), tray = $('.tgt.tray');
    const src = box || tray;
    P.timers.push(setTimeout(() => { if (!P) return; if (box) { box.classList.add('closed'); A().sfx.pack(); } if (src) P.timers.push(setTimeout(() => P && ride(src), 350)); }, 300));
    P.timers.push(setTimeout(() => { if (!P) return; $('#truck').classList.add('go'); A().sfx.truck(); mo('jump'); }, src ? 1650 : 1100));
    P.timers.push(setTimeout(() => {
      if (!P) return;
      MF.emit('level:win', { world: P.world, level: P.level, mistakes: P.mistakes, age: P.age, seen: Array.from(P.seen), shared: P.shared || 0 });
    }, src ? 2900 : 2350));
  }

  /* ---------- hints ---------- */
  let idleT = 0, hintAnim = null;
  function idle() {
    clearTimeout(idleT); if (!P || P.done || !MF.Save.data.settings.hints) return;
    idleT = setTimeout(() => showHint(), P.age === 'little' ? 6000 : 12000);
  }
  function clearHint() { if (hintAnim) { hintAnim.cancel(); hintAnim = null; } const h = $('#hand'); if (h) h.classList.remove('on'); MF.$$('.tgt.want').forEach((n) => n.classList.remove('want')); }
  /* The pointing hand shows one correct move: from an item to where it belongs. */
  function showHint(rec) {
    if (!P || P.busy || P.done || drag.rec || window.praying) return;
    clearHint();
    if (!rec || !P.items.has(rec.it.uid)) rec = Array.from(P.items.values()).find((r) => r.home && !r.flying && r.home.kind === 'tray') || P.items.get(P.slots.find((u) => u != null));
    if (!rec) return;
    const tg = MF.Rules.correctTarget(P.round, rec.it, P.pat); if (!tg) return;
    const node = $(`.tgt[data-t="${tg.id}"]`); if (!node) return;
    node.classList.add('want'); A().sfx.hint();
    const hand = $('#hand'), s = stage.getBoundingClientRect(), a = { x: rec.x + s.left, y: rec.y + s.top }, m = node.getBoundingClientRect(), b = { x: m.left + m.width / 2, y: m.top + m.height * 0.35 };
    hand.classList.add('on');
    hintAnim = hand.animate([
      { transform: `translate(${a.x}px,${a.y}px) scale(1.15)`, opacity: 0 },
      { transform: `translate(${a.x}px,${a.y}px) scale(.95)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${b.x}px,${b.y}px) scale(.95)`, opacity: 1, offset: 0.8 },
      { transform: `translate(${b.x}px,${b.y}px) scale(1.1)`, opacity: 0 }], { duration: 1700, iterations: 3, easing: 'ease-in-out' });
    hintAnim.onfinish = () => { clearHint(); idle(); };
  }

  /* ---------- start / stop ---------- */
  function begin() {
    if (!P) return; P.busy = false; P.started = true;
    fillBelt();
    const first = !(MF.Save.world(P.world).stars[P.level.id]) && (P.level.id === 1 || P.level.machine);
    P.timers.push(setTimeout(() => { if (P && !P.done) (first ? showHint() : idle()); }, first ? 1300 : 0));
  }
  function cleanup() {
    clearHint(); clearTimeout(idleT); clearTimeout(fillBelt.t);
    if (P) P.timers.forEach(clearTimeout);
    drag.rec = null; P = null;
    const s = $('#stage'); if (s) s.classList.remove('dragging', 'picking');
  }
  function init() {
    stage = $('#stage'); layer = $('#items');
    layer.addEventListener('pointerdown', onDown);
    layer.addEventListener('pointermove', onMove);
    layer.addEventListener('pointerup', onUp);
    layer.addEventListener('pointercancel', onUp);
    stage.addEventListener('click', onTargetTap);
    /* no scrolling, zooming or long-press menus while playing */
    ['touchmove', 'gesturestart', 'contextmenu', 'dragstart'].forEach((ev) => $('#play').addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
    window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 250));
    MF.on('prayer:start', () => { if (drag.rec) { const r = drag.rec; drag.rec = null; r.el.classList.remove('held', 'drag'); goHome(r, false); } clearHint(); });
    MF.on('prayer:end', idle);
    $('#pMoBtn').onclick = () => { A().sfx.tap(); showHint(); };          // tap Baby Mo for help
  }

  MF.Play = { init, load, begin, cleanup, fit, showHint, renderDecos, progress,
    get state() { return P; },
    /* used by the automated tests: where an item or a target is on the page */
    _pos(uid) { const r = P.items.get(uid), s = stage.getBoundingClientRect(); return r ? { x: r.x + s.left, y: r.y + s.top } : null; },
    _target(id) { const n = $(`.tgt[data-t="${id}"]`), m = (n.querySelector('.mouth') || n).getBoundingClientRect(); return { x: m.left + m.width / 2, y: m.top + m.height / 2 }; } };
})();
