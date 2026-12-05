/* Journey to Jannah – pictures.
   Loads the Mo Games artwork and draws the few things that have no artwork yet.

   REPLACEMENT POINTS (temporary art, see README "Replacing placeholder art"):
   - Baby Ais: drawn by `drawAis` below. This is NOT her official design. When the official
     reference images arrive, add art/ais/ais.webp, ais-jump.webp, ais-cheer.webp and set
     Art.AIS_OFFICIAL = true; nothing else needs to change.
   - Bloop (and the other Mischief Makers): a Mo Factory jelly shape with a face drawn on it.
   - Hasanat Token, star pad, switches, gate, garden arch: drawn by the functions below.        */
(function () {
  const MJ = window.MJ;
  const INK = '#4a2c14';
  const FILES = {
    mo: 'art/mo/mo.webp', moJump: 'art/mo/mo-jump.webp', moCheer: 'art/mo/mo-cheer.webp', moDua: 'art/mo/mo-dua.webp',
    masjid: 'art/w/masjid.webp', horse: 'art/w/horse.webp', peci: 'art/w/peci.webp', bow: 'art/w/bow.webp', arrow: 'art/w/arrow.webp',
    coral: 'art/w/coral.webp', jelly: 'art/w/jellyfish.webp', puffer: 'art/w/pufferfish.webp', plat: 'art/w/ped-grass.webp', cloud: 'art/w/ped-cloud.webp',
    flag0: 'art/w/flag-0.webp', flag1: 'art/w/flag-1.webp', flag2: 'art/w/flag-2.webp', flag3: 'art/w/flag-3.webp',
    starItem: 'art/w/star-item.webp', star: 'art/w/star.webp', crescent: 'art/w/crescent.webp', sparkle: 'art/w/sparkle.webp', heart: 'art/w/heart.webp',
    tile: 'art/w/tile.webp', lantern: 'art/w/lantern.webp', rabbit: 'art/w/rabbit.webp', apple: 'art/w/apple.webp', strawberry: 'art/w/strawberry.webp',
    sign: 'art/w/signpost.webp', bloop: 'art/w/blob-blue.webp', momo: 'art/w/blob-orange.webp', basket: 'art/w/basket.webp', ribbon: 'art/w/ribbon-green.webp',
    'v-house': 'art/garden/v-house.webp', 'v-palms': 'art/garden/v-palms.webp', 'v-garden': 'art/garden/v-garden.webp', 'v-well': 'art/garden/v-well.webp',
    'v-swing': 'art/garden/v-swing.webp', 'v-fountain': 'art/garden/v-fountain.webp',
  };
  for (let w = 1; w <= 8; w++) { FILES['sky' + w] = `art/w/sky${w}.webp`; FILES['ground' + w] = `art/w/ground${w}.webp`; }   // one backdrop per world
  const IMG = {};
  const Art = { AIS_OFFICIAL: false, IMG, ready: false };

  Art.load = () => Promise.all(Object.keys(FILES).map((k) => new Promise((res) => {
    const im = new Image(); im.onload = () => { IMG[k] = im; res(); }; im.onerror = () => { console.error('missing art', FILES[k]); res(); }; im.src = FILES[k];
  }))).then(() => { build(); Art.ready = true; });

  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- Hasanat Token: a golden game token with a star and crescent ---------- */
  function drawToken(c, r) {
    c.save(); c.translate(r, r);
    c.beginPath(); c.arc(0, 0, r - 2, 0, 7); c.fillStyle = INK; c.fill();
    let g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.45, '#ffc928'); g.addColorStop(1, '#f08a00');
    c.beginPath(); c.arc(0, 0, r - 6, 0, 7); c.fillStyle = g; c.fill();
    c.beginPath(); c.arc(0, 0, r - 12, 0, 7); c.fillStyle = '#ffb300'; c.fill();
    g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#ffab00');
    c.beginPath(); c.arc(0, 1.5, r - 13.5, 0, 7); c.fillStyle = g; c.fill();
    /* crescent */
    const k = r / 32;
    c.fillStyle = '#fff8dc'; c.strokeStyle = '#b45f00'; c.lineWidth = 2 * k; c.lineJoin = 'round';
    c.beginPath(); c.arc(-3 * k, 1 * k, 11.5 * k, 0.75, Math.PI * 2 - 0.75, false); c.arc(3.5 * k, 1 * k, 9.2 * k, Math.PI * 2 - 1.05, 1.05, true); c.closePath(); c.stroke(); c.fill();
    /* star */
    star(c, 6.5 * k, 0.5 * k, 5.6 * k, 2.4 * k); c.stroke(); c.fill();
    /* glossy highlight, top-left */
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.3, r * 0.14, -0.7, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
    c.restore();
  }
  function star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  Art.starPath = star;

  /* ---------- Baby Ais: TEMPORARY placeholder (not the official character design) ---------- */
  function drawAis(c, pose) {
    const up = pose === 'jump' || pose === 'cheer';
    c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    const blob = (x, y, rx, ry, rot, fill) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fillStyle = fill; c.fill(); c.stroke(); };
    /* feet */
    blob(up ? 34 : 38, up ? 150 : 158, 14, 9, up ? 0.5 : 0, '#e0457f'); blob(up ? 68 : 64, up ? 152 : 158, 14, 9, up ? -0.4 : 0, '#e0457f');
    /* arms */
    blob(up ? 16 : 22, up ? 88 : 112, 9, 17, up ? -0.9 : 0.35, '#b99aff'); blob(up ? 86 : 80, up ? 88 : 112, 9, 17, up ? 0.9 : -0.35, '#b99aff');
    /* body */
    let g = c.createLinearGradient(30, 80, 76, 150); g.addColorStop(0, '#ff9fcd'); g.addColorStop(1, '#f2569c');
    blob(51, 118, 27, 33, 0, g);
    /* crescent on the chest */
    c.fillStyle = '#fff'; c.beginPath(); c.arc(50, 120, 10, 0.75, Math.PI * 2 - 0.75); c.arc(55.5, 120, 8, Math.PI * 2 - 1.05, 1.05, true); c.closePath(); c.fill();
    /* hood and face */
    g = c.createLinearGradient(20, 10, 80, 90); g.addColorStop(0, '#ffb3d9'); g.addColorStop(1, '#f2569c');
    blob(51, 52, 40, 41, 0, g);
    blob(51, 57, 30, 30, 0, '#ffdcc0');
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(30, 26, 14, 7, -0.7, 0, 7); c.fill();
    /* eyes, cheeks, smile */
    c.fillStyle = '#5a3418';
    if (pose === 'cheer') { c.lineWidth = 4; c.beginPath(); c.arc(39, 58, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(63, 58, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.beginPath(); c.ellipse(39, 56, 5.5, 7.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(63, 56, 5.5, 7.5, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(37, 53, 2.2, 0, 7); c.arc(61, 53, 2.2, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,110,150,.55)'; c.beginPath(); c.arc(30, 68, 6, 0, 7); c.arc(72, 68, 6, 0, 7); c.fill();
    c.lineWidth = 3.5; c.strokeStyle = '#a8452a'; c.beginPath(); c.arc(51, 66, up ? 8 : 6.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }

  function build() {
    const t = canvas(96, 96); drawToken(t.getContext('2d'), 48); Art.tokenImg = t;
    Art.ais = {};
    ['stand', 'jump', 'cheer'].forEach((p) => { const cv = canvas(204, 336), c = cv.getContext('2d'); c.scale(2, 2); drawAis(c, p); Art.ais[p] = cv; });
    Art.aisFace = Art.ais.stand.toDataURL();
    Art.tokenURL = t.toDataURL();
    /* Bloop faces for the menus */
    const b = canvas(160, 160), bc = b.getContext('2d'); Art.bloop(bc, 80, 150, 150, 0, true, 0); Art.bloopURL = b.toDataURL();
  }

  /* A picture stretched sideways in three parts, so platforms of any width keep their round ends. */
  Art.slice3 = (c, im, x, y, w, h) => {
    if (!im) return; const sw = im.width, sh = im.height, cap = Math.min(sw * 0.3, (w / 2) * (sh / h)), dc = cap * (h / sh);
    c.drawImage(im, 0, 0, cap, sh, x, y, dc, h);
    c.drawImage(im, cap, 0, sw - 2 * cap, sh, x + dc - 0.5, y, w - 2 * dc + 1, h);
    c.drawImage(im, sw - cap, 0, cap, sh, x + w - dc, y, dc, h);
  };
  /* draw a picture standing on (x, y) with the given height */
  Art.stand = (c, im, x, y, h, flip, rot, sx, sy) => {
    if (!im) return; const w = h * im.width / im.height;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale((flip ? -1 : 1) * (sx || 1), sy || 1); c.drawImage(im, -w / 2, -h, w, h); c.restore();
  };
  Art.shadow = (c, x, y, w, a) => { c.fillStyle = `rgba(40,60,20,${a == null ? 0.25 : a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.22, 0, 0, 7); c.fill(); };

  Art.token = (c, x, y, r, spin) => {
    const sx = Math.max(0.18, Math.abs(Math.cos(spin)));
    c.save(); c.translate(x, y); c.scale(sx, 1); c.drawImage(Art.tokenImg, -r, -r, r * 2, r * 2); c.restore();
  };

  /* Bloop: jelly shape + face. mood: false = grumpy, true = happy friend. */
  Art.bloop = (c, x, y, h, t, happy, face, pic) => {
    const im = pic || IMG.bloop, sq = 1 + Math.sin(t * 6) * 0.04;
    Art.stand(c, im, x, y, h, false, 0, 1 / sq, sq);
    const ey = y - h * 0.56, dx = h * 0.16, look = (face || 0) * h * 0.035;
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = Math.max(2, h * 0.035);
    [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(x + s * dx, ey, h * 0.105, h * 0.125, 0, 0, 7); c.fill(); c.stroke(); });
    c.fillStyle = INK;
    if (happy) { c.lineCap = 'round'; [-1, 1].forEach((s) => { c.beginPath(); c.arc(x + s * dx, ey + h * 0.03, h * 0.06, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); }
    else {
      [-1, 1].forEach((s) => { c.beginPath(); c.arc(x + s * dx + look, ey + h * 0.02, h * 0.05, 0, 7); c.fill(); });
      c.lineCap = 'round'; c.beginPath(); c.moveTo(x - dx - h * 0.1, ey - h * 0.17); c.lineTo(x - dx + h * 0.08, ey - h * 0.11); c.moveTo(x + dx + h * 0.1, ey - h * 0.17); c.lineTo(x + dx - h * 0.08, ey - h * 0.11); c.stroke();
    }
    c.beginPath(); if (happy) c.arc(x, ey + h * 0.16, h * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); else c.arc(x, ey + h * 0.26, h * 0.07, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
  };

  /* A hero. p: { kind, x (centre), y (feet), face, pose, t, squash, lean } */
  Art.hero = (c, p, h) => {
    const swim = p.pose === 'swim', up = p.pose === 'jump' || swim, cheer = p.pose === 'cheer';
    const bob = p.pose === 'run' ? Math.abs(Math.sin(p.t * 11)) * 5 : p.pose === 'stand' ? Math.sin(p.t * 2.4) * 1.2 : 0;
    const rot = p.pose === 'run' ? Math.sin(p.t * 11) * 0.07 + p.face * 0.05 : p.pose === 'dash' ? p.face * 0.3 : swim ? p.face * (0.55 + Math.sin(p.t * 6) * 0.08) : p.pose === 'jump' ? p.face * 0.06 : 0;
    const sy = 1 + (p.squash || 0), sx = 1 - (p.squash || 0) * 0.6;
    if (p.kind === 'mo') {
      const im = cheer ? IMG.moCheer : up || p.pose === 'dash' ? IMG.moJump : IMG.mo;
      Art.stand(c, im, p.x, p.y - bob + (up ? 6 : 0), h * (cheer ? 1.22 : up ? 1.08 : 1), p.face < 0, rot, sx, sy);
    } else {
      const im = Art.ais[cheer ? 'cheer' : up ? 'jump' : 'stand'];
      Art.stand(c, im, p.x, p.y - bob + 2, h * 0.98, p.face < 0, rot, sx, sy);
    }
  };

  /* Blocks. kind: 'B' plain garden block, '?' or 'S' golden token block, 'A' bow block, 'C' hat block,
     'U' a block already used. */
  Art.block = (c, kind, x, y, s) => {
    if (kind === 'B') { c.drawImage(IMG.tile, x - 1, y - 1, s + 2, s + 2); return; }
    const used = kind === 'U', r = 9;
    const rr = (px, py, w, h, q) => { c.beginPath(); c.moveTo(px + q, py); c.arcTo(px + w, py, px + w, py + h, q); c.arcTo(px + w, py + h, px, py + h, q); c.arcTo(px, py + h, px, py, q); c.arcTo(px, py, px + w, py, q); c.closePath(); };
    c.fillStyle = INK; rr(x, y, s, s, r); c.fill();
    const power = kind === 'A' || kind === 'C';
    const g = c.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, used ? '#d9b38a' : power ? '#b8f5e0' : '#ffe35a'); g.addColorStop(1, used ? '#b98755' : power ? '#22c08d' : '#ff9d14');
    c.fillStyle = g; rr(x + 3, y + 3, s - 6, s - 6, r - 2); c.fill();
    c.fillStyle = used ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.6)'; rr(x + 7, y + 6, s - 22, 6, 3); c.fill();
    c.fillStyle = used ? '#9a6b3c' : power ? '#0e7a58' : '#c96a00'; [[9, 9], [s - 9, 9], [9, s - 9], [s - 9, s - 9]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 2.2, 0, 7); c.fill(); });
    if (kind === 'A') c.drawImage(IMG.bow, x + s / 2 - 7, y + 7, 14, 34);
    else if (kind === 'C') c.drawImage(IMG.peci, x + s / 2 - 16, y + s / 2 - 15, 32, 32);
    else if (!used) c.drawImage(Art.tokenImg, x + s / 2 - 13, y + s / 2 - 12, 26, 26);
  };
  /* a tree stump to jump over, `n` tiles tall */
  Art.stump = (c, x, y, w, h) => {
    c.fillStyle = INK; c.beginPath(); c.moveTo(x - 2, y + 8); c.lineTo(x + w + 2, y + 8); c.lineTo(x + w - 1, y + h + 3); c.lineTo(x + 1, y + h + 3); c.closePath(); c.fill();
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#c98a4b'); g.addColorStop(0.5, '#b06f33'); g.addColorStop(1, '#8a5122');
    c.fillStyle = g; c.fillRect(x + 3, y + 8, w - 6, h - 6);
    c.strokeStyle = 'rgba(74,44,20,.35)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w / 4, y + 18); c.lineTo(x + i * w / 4 + (i % 2 ? 2 : -2), y + h - 4); c.stroke(); }
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + w / 2, y + 9, w / 2 + 5, 11, 0, 0, 7); c.fill();
    c.fillStyle = '#f3d7a2'; c.beginPath(); c.ellipse(x + w / 2, y + 8, w / 2 + 1, 8, 0, 0, 7); c.fill();
    c.strokeStyle = '#c99a58'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + w / 2, y + 8, w / 4, 3.5, 0, 0, 7); c.stroke();
  };

  MJ.Art = Art;
})();
