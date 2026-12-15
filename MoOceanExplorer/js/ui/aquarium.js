/* Mo Ocean Explorer – My Aquarium and its edit mode.
   A pretend, digital habitat: discovered animals swim in it, and the child decorates it with
   coral, plants, rocks and the treasures they have found. Three layouts are saved.
   Positions are stored as shares of the tank (0–1), so a layout looks the same on any screen. */
(function () {
  const OX = window.OX, $ = OX.$, A = () => OX.Art, L = OX.Life;
  const t = (k, v) => OX.i18n.t(k, v);
  const S = () => OX.Save.data;
  const MAX_ITEMS = 24;
  /* how each animal behaves in the tank */
  const HOW = { clownfish: 'swim', bluetang: 'swim', turtle: 'swim', seahorse: 'slow', reefshark: 'swim', stingray: 'low', jellyfish: 'float', octopus: 'floor', starfish: 'floor', hermitcrab: 'floor' };

  const Q = { edit: false, tab: 'fish', actors: [], W: 0, H: 0, base: 0, last: 0 };

  function build() {
    const tank = $('#tank'), tk = OX.Save.tank(), s = S();
    Q.W = tank.clientWidth; Q.H = tank.clientHeight; Q.base = Math.min(Q.W * 1.6, Q.H * 1.2);
    tank.className = `tank bg-${tk.bg} l-${tk.light}`;
    tank.innerHTML = A().backdrop(8) + `<div class="tsand" style="background-image:${A().sand()}"></div>`;
    tk.items.forEach((it, i) => addItem(it, i));
    Q.actors = [];
    tk.fish.filter((id) => s.found[id] && OX.creature(id)).forEach((id, i) => {
      const c = OX.creature(id), how = HOW[id] || 'swim', w = Math.max(44, (c.w / 1000) * Q.base * 1.15);
      const band = how === 'floor' ? [Q.H * 0.8, Q.H * 0.88] : how === 'low' ? [Q.H * 0.58, Q.H * 0.74] : [Q.H * 0.14, Q.H * 0.66];
      const a = L.make(A().creature(c), { w, face: c.face, x: Q.W * (0.2 + ((i * 0.37) % 0.6)), y: band[0] + (band[1] - band[0]) * ((i * 0.41 + 0.2) % 1), ph: i,
        mode: how === 'float' ? 'float' : 'swim', range: [w * 0.6, Q.W - w * 0.6], band, speed: how === 'floor' ? 9 : how === 'slow' ? 16 : how === 'low' ? 26 : 30 + (i % 3) * 8,
        drift: Q.W * 0.2, amp: Q.H * 0.12, cls: how === 'float' ? 'pulse' : how === 'floor' ? '' : 'bob' });
      if (how === 'float') a.home = { x: Q.W * (0.3 + ((i * 0.23) % 0.4)), y: Q.H * 0.36 };
      a.id = id; Q.actors.push(a); tank.appendChild(a.el);
      a.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (Q.edit) return; OX.Audio.sfx.bubble(); bub(a.el); L.scare(a, e.clientX - tank.getBoundingClientRect().left); a.el.classList.remove('hello'); void a.el.offsetWidth; a.el.classList.add('hello'); OX.Audio.say(OX.L(c.name)); });
    });
    tank.insertAdjacentHTML('beforeend', '<div class="tlight"></div><div class="glass"></div>');
    if (!tk.fish.length) tank.insertAdjacentHTML('beforeend', `<div class="tempty">${t(OX.Save.count('found') ? 'aqEmptyAdd' : 'aqEmpty')}</div>`);
    $('#layTabs').innerHTML = [0, 1, 2].map((i) => `<button class="${s.aqua.cur === i ? 'on' : ''}" data-l="${i}" aria-label="${t('layout')} ${i + 1}">${i + 1}</button>`).join('');
  }
  const bub = (el) => { const r = el.getBoundingClientRect(); OX.UI.bubbles(r.left + r.width / 2, r.top + r.height / 3, 4); };

  function addItem(it) {
    const d = OX.decor(it.k); if (!d) return;
    const tank = $('#tank'), e = OX.el('div', 'titem', d.art());
    const place = () => { e.style.cssText = `left:${it.x * Q.W}px;top:${it.y * Q.H}px;width:${d.w * Q.base * it.s}px;z-index:${2 + Math.round(it.y * 10)}`; };
    place(); tank.insertBefore(e, tank.querySelector('.tlight'));
    let on = false, moved = false, sx = 0, sy = 0;
    e.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      if (!Q.edit) {                                   // just playing: every piece reacts to a tap
        e.classList.remove('spk'); void e.offsetWidth; e.classList.add('spk');
        if (d.need) { OX.Audio.sfx.sparkle(); OX.UI.burst(e, '#ffc928'); } else { OX.Audio.sfx.bubble(); bub(e); Q.actors.forEach((a) => { if (Math.abs(a.x - it.x * Q.W) < Q.W * 0.3) L.scare(a, it.x * Q.W); }); }
        return;
      }
      on = true; moved = false; sx = ev.clientX; sy = ev.clientY; try { e.setPointerCapture(ev.pointerId); } catch (x) {} e.classList.add('drag'); OX.Audio.sfx.pick();
    });
    e.addEventListener('pointermove', (ev) => {
      if (!on) return; if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = true;
      const r = tank.getBoundingClientRect(); it.x = OX.clamp((ev.clientX - r.left) / r.width, 0.04, 0.96); it.y = OX.clamp((ev.clientY - r.top) / r.height + 0.06, 0.3, 0.98); place();
      $('#tbin').classList.toggle('hot', overBin(ev));
    });
    const up = (ev) => {
      if (!on) return; on = false; e.classList.remove('drag'); $('#tbin').classList.remove('hot');
      const tk = OX.Save.tank();
      if (overBin(ev)) { tk.items.splice(tk.items.indexOf(it), 1); e.remove(); OX.Audio.sfx.drop(); }
      else OX.Audio.sfx.place();
      OX.Save.save(); list();
    };
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    return e;
  }
  const overBin = (ev) => { const r = $('#tbin').getBoundingClientRect(); return ev.clientX > r.left - 16 && ev.clientX < r.right + 16 && ev.clientY > r.top - 16 && ev.clientY < r.bottom + 16; };

  /* the edit tray: animals, decorations, look */
  function list() {
    const s = S(), tk = OX.Save.tank();
    $('#aqTabs').innerHTML = [['fish', 'aqAnimals'], ['decor', 'aqDecor'], ['look', 'aqLook']].map(([k, l]) => `<button class="tab${Q.tab === k ? ' on' : ''}" data-tab="${k}">${t(l)}</button>`).join('') + `<button class="done" id="aqDone" aria-label="${t('ok')}"><img src="ui/ok.webp" alt=""></button>`;
    let html = '', hint = '';
    if (Q.tab === 'fish') {
      html = OX.CREATURES.map((c) => { const ok = !!s.found[c.id], on = tk.fish.includes(c.id); return `<button class="aqit${ok ? (on ? ' on' : '') : ' off'}" data-fish="${c.id}"><span>${A().creature(c)}</span><small>${ok ? OX.L(c.name) : '???'}</small></button>`; }).join('');
      hint = t('aqHintFish');
    } else if (Q.tab === 'decor') {
      html = OX.DECOR.map((d) => { const ok = !d.need || s.treasures[d.need]; return `<button class="aqit${ok ? '' : ' off'}" data-decor="${d.k}"><span>${d.art()}</span><small>${ok ? OX.L(d.name || OX.treasure(d.need).name) : '???'}</small></button>`; }).join('');
      hint = t('aqHintDecor');
    } else {
      html = OX.TANK_BG.map((b) => { const ok = !b.gift || OX.owns(b.gift); return `<button class="aqit${ok ? (tk.bg === b.k ? ' on' : '') : ' off'}" data-bg="${b.k}"><span><i class="sw tank bg-${b.k}" style="position:static;box-shadow:none;border-radius:14px"></i></span><small>${OX.L(b.name)}</small></button>`; }).join('') +
        OX.TANK_LIGHT.map((l) => `<button class="aqit${tk.light === l.k ? ' on' : ''}" data-light="${l.k}"><span><i class="sw" style="background:${{ day: 'linear-gradient(#fff,#bfeaff)', gold: 'linear-gradient(#ffe27a,#ff9a3d)', moon: 'linear-gradient(#5a6ad6,#1a1f6a)' }[l.k]}"></i></span><small>${OX.L(l.name)}</small></button>`).join('');
      hint = t('aqHintLook');
    }
    $('#aqList').innerHTML = html; $('#aqHint').textContent = hint;
  }

  function setEdit(on) { Q.edit = on; $('#aqua').classList.toggle('edit', on); if (on) list(); requestAnimationFrame(build); }

  function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - Q.last) / 1000 || 0); Q.last = ts;
    if (OX.scene !== 'aqua' || window.praying) return;
    for (const a of Q.actors) L.step(a, dt);
  }

  const Aqua = {
    get state() { return Q; },
    show() { Q.edit = false; $('#aqua').classList.remove('edit'); OX.UI.show('aqua'); requestAnimationFrame(build); },
    init() {
      $('#aqEdit').onclick = () => { OX.Audio.sfx.tap(); setEdit(true); };
      $('#layTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; OX.Audio.sfx.tap(); S().aqua.cur = +b.dataset.l; OX.Save.save(); build(); });
      $('#aqTabs').addEventListener('click', (e) => {
        if (e.target.closest('#aqDone')) { OX.Audio.sfx.good(1); setEdit(false); return; }
        const b = e.target.closest('[data-tab]'); if (!b) return; OX.Audio.sfx.tap(); Q.tab = b.dataset.tab; list();
      });
      $('#aqList').addEventListener('click', (e) => {
        const b = e.target.closest('.aqit'); if (!b) return; const tk = OX.Save.tank();
        if (b.classList.contains('off')) { OX.Audio.sfx.bubble(); OX.UI.toast(t(b.dataset.fish ? 'aqLockFish' : b.dataset.decor ? 'aqLockDecor' : 'aqLockLook')); return; }
        if (b.dataset.fish) { const id = b.dataset.fish, i = tk.fish.indexOf(id); if (i >= 0) tk.fish.splice(i, 1); else tk.fish.push(id); OX.Audio.sfx[i >= 0 ? 'drop' : 'bubbles'](); }
        else if (b.dataset.decor) {
          if (tk.items.length >= MAX_ITEMS) { OX.Audio.sfx.oops(); OX.UI.toast(t('aqFull')); return; }
          tk.items.push({ k: b.dataset.decor, x: OX.rand(0.15, 0.85), y: OX.rand(0.82, 0.92), s: 1 }); OX.Audio.sfx.place();
        } else if (b.dataset.bg) { tk.bg = b.dataset.bg; OX.Audio.sfx.place(); }
        else if (b.dataset.light) { tk.light = b.dataset.light; OX.Audio.sfx.place(); }
        OX.Save.save(); build(); list();
      });
      ['touchmove', 'gesturestart', 'contextmenu', 'dragstart'].forEach((ev) => $('#tank').addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
      addEventListener('resize', () => { if (OX.scene === 'aqua') build(); });
      OX.on('lang', () => { if (OX.scene === 'aqua') { build(); if (Q.edit) list(); } });
      requestAnimationFrame(loop);
    },
  };
  OX.Aqua = Aqua;
})();
