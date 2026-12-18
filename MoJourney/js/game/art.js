/* Journey to Jannah – pictures.
   Every picture in the game comes from the art/ folder (the 2025 glossy set: heroes, creatures,
   items, blocks, world backdrops). Nothing is drawn by hand here any more except a tiny sparkle.
   To change a picture, replace the file in art/ and keep its name and rough proportions.        */
(function () {
  const MJ = window.MJ;
  const POSES = ['idle', 'run1', 'run2', 'jump', 'swim', 'sit', 'aim', 'cheer'];
  const NAMES = ['bloop1', 'bloop2', 'bloop-flat', 'momo1', 'momo2', 'momo-flat', 'pony', 'pony-run', 'jelly', 'puffer', 'coral', 'grumble',
    'token', 'token-edge', 'star', 'bow', 'arrow', 'peci', 'flag-down', 'flag-up', 'bubble', 'stump', 'masjid',
    'b-token', 'b-plain', 'b-used', 'b-bow', 'b-hat', 'plat-grass', 'plat-cloud'];
  const FILES = {};
  NAMES.forEach((n) => (FILES[n] = `art/${n}.webp`));
  ['mo', 'ais'].forEach((k) => POSES.forEach((p) => (FILES[`${k}-${p}`] = `art/${k}-${p}.webp`)));
  for (let w = 1; w <= 8; w++) { FILES['sky' + w] = `art/sky${w}.webp`; FILES['ground' + w] = `art/ground${w}.webp`; }   // one backdrop per world
  const IMG = {};
  const Art = { IMG, ready: false, tokenURL: 'art/token.webp', starURL: 'art/star.webp' };
  Art.heroURL = (kind, pose) => `art/${kind}-${pose || 'idle'}.webp`;

  /* Backdrops of worlds 9 and up are fetched when a level there starts, so the first load stays small. */
  Art.MASJIDS = 20;   // worlds 1..MASJIDS have their own masjid pictures; later worlds use art/masjid.webp until theirs are added
  Art.world = (n) => { ['sky', 'ground', 'masjid', 'masjido'].forEach((k) => { const key = k === 'masjido' ? 'masjid' + n + 'o' : k + n; if (k.startsWith('masjid') && n > Art.MASJIDS) return; if (IMG[key] || FILES[key]) return; FILES[key] = `art/${key}.webp`; const im = new Image(); im.onload = () => { IMG[key] = im; }; im.src = FILES[key]; }); };
  Art.load = () => Promise.all(Object.keys(FILES).map((k) => new Promise((res) => {
    const im = new Image(); im.onload = () => { IMG[k] = im; res(); }; im.onerror = () => { console.error('missing art', FILES[k]); res(); }; im.src = FILES[k];
  }))).then(() => { Art.ready = true; });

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
  Art.shadow = (c, x, y, w, a) => { c.fillStyle = `rgba(30,40,20,${a == null ? 0.25 : a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.22, 0, 0, 7); c.fill(); };
  /* a small four-point twinkle */
  Art.sparkle = (c, x, y, s) => { c.fillStyle = '#fffbe0'; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s * 0.7, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s * 0.7, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); };

  const RB = ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3ddc5a', '#35b8ff', '#9b6bff'];
  /* the rainbow star: the star with a turning ring of rainbow light */
  Art.rainbowStar = (c, x, y, t) => {
    c.save(); c.translate(x, y);
    c.lineCap = 'round'; c.lineWidth = 13; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke(); c.lineWidth = 8;
    for (let i = 0; i < 6; i++) { c.strokeStyle = RB[i]; c.beginPath(); c.arc(0, 0, 34 + Math.sin(t * 5) * 2, t * 2.4 + i * 1.047, t * 2.4 + i * 1.047 + 0.8); c.stroke(); }
    c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill(); c.globalAlpha = 1;
    const im = IMG.star, s = 1 + Math.sin(t * 6) * 0.06; if (im) c.drawImage(im, -27 * s, -25 * s, 54 * s, 50 * s);
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; Art.sparkle(c, Math.cos(a) * 38, Math.sin(a) * 38, 6); }
    c.restore();
  };
  /* the rainbow shield the hero holds after catching a rainbow star */
  Art.shield = (c, x, y, t, face) => {
    c.save(); c.translate(x, y); c.scale(face < 0 ? -1 : 1, 1); c.rotate(Math.sin(t * 7) * 0.05);
    const path = () => { c.beginPath(); c.moveTo(-17, -24); c.quadraticCurveTo(0, -31, 17, -24); c.quadraticCurveTo(21, 6, 0, 28); c.quadraticCurveTo(-21, 6, -17, -24); c.closePath(); };
    c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 14; path(); c.fillStyle = '#fff'; c.fill(); c.shadowBlur = 0;
    c.save(); path(); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = RB[i]; c.fillRect(-22, -32 + i * 10.2, 44, 11); }
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-8, -16, 6, 12, 0.5, 0, 7); c.fill(); c.restore();
    path(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#c98a1a'; c.stroke();
    const im = IMG.star; if (im) c.drawImage(im, -11, -13, 22, 20.5);
    c.restore();
    for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; Art.sparkle(c, x - (face < 0 ? -1 : 1) * 20 + Math.cos(a) * 46, y - 6 + Math.sin(a) * 50, 5); }
  };

  /* a Hasanat Token turning round: the face, then its edge */
  Art.token = (c, x, y, r, spin) => {
    const k = Math.abs(Math.cos(spin));
    if (k < 0.3) { const im = IMG['token-edge']; if (im) c.drawImage(im, x - r * 0.39, y - r, r * 0.78, r * 2); return; }
    const im = IMG.token; if (!im) return;
    c.save(); c.translate(x, y); c.scale(k, 1); c.drawImage(im, -r, -r, r * 2, r * 2); c.restore();
  };

  /* A Mischief Maker walking. kind 'b' Bloop, 'o' Momoop. h is the height of the first frame. */
  Art.foe = (c, kind, x, y, h, t, face, flat) => {
    if (kind === 'g') { const gi = IMG.grumble; if (flat) { c.save(); c.translate(x, y); c.scale(1.25, 0.38); Art.stand(c, gi, 0, 0, h); c.restore(); } else Art.stand(c, gi, x, y, h, face < 0, 0, 1 + Math.sin(t * 6) * 0.03, 1 - Math.sin(t * 6) * 0.03); return; }
    const n = kind === 'o' ? 'momo' : 'bloop', ref = IMG[n + '1']; if (!ref) return;
    const im = flat ? IMG[n + '-flat'] : IMG[n + (Math.floor(t * 5) % 2 ? '2' : '1')] || ref;
    Art.stand(c, im, x, y, h * im.height / ref.height, face < 0);
  };

  /* Where the head sits in the two running pictures: [centre x, picture height] in the file's own pixels.
     The run is drawn "by the head": both pictures keep the head on one spot, so only the legs and arms change. */
  const RUNHEAD = { mo: { run1: [117, 302], run2: [118, 308] }, ais: { run1: [110, 315], run2: [107, 314] } };
  /* A hero. p: { kind, x (centre), y (feet), face, pose, t, squash, ph (running phase: +1 per step), sp (0..1 speed) }.
     h is the height of the standing picture; every other pose is drawn at the same scale so the head never changes size. */
  Art.hero = (c, p, h) => {
    const ref = IMG[p.kind + '-idle']; if (!ref) return;
    const u = h / ref.height, sq = p.squash || 0, f = p.face < 0 ? -1 : 1;
    if (p.pose === 'run') {
      const ph = p.ph || 0, step = Math.floor(ph) % 2, k = ph - Math.floor(ph), sp = p.sp == null ? 1 : p.sp, RH = RUNHEAD[p.kind];
      const i1 = IMG[p.kind + '-run1'], i2 = IMG[p.kind + '-run2']; if (!i1 || !i2) return;
      const top = Math.max(RH.run1[1], RH.run2[1]) * u, fwd = (RH.run1[0] - i1.width / 2 + RH.run2[0] - i2.width / 2) / 2;   // how far the head leans ahead of the feet
      const bob = Math.sin(k * Math.PI) * 4.5 * sp, lean = 0.05 * sp + Math.sin(k * Math.PI * 2) * 0.012, land = Math.max(0, Math.cos(k * Math.PI * 2)) * 0.035 * sp;
      const one = (name, alpha) => {
        const im = IMG[`${p.kind}-${name}`]; if (!im) return; const w = im.width * u, ih = im.height * u;
        c.globalAlpha = alpha; c.drawImage(im, (fwd - RH[name][0]) * u, -top - bob, w, ih);
      };
      c.save(); c.translate(p.x, p.y); c.scale(f * (1 - sq * 0.6 + land), 1 + sq - land); c.rotate(lean);
      one(step ? 'run2' : 'run1', 1); if (k > 0.78) one(step ? 'run1' : 'run2', (k - 0.78) / 0.22);      // melt into the next step instead of snapping
      c.restore(); c.globalAlpha = 1; return;
    }
    const pose = p.pose === 'stand' ? 'idle' : p.pose === 'dash' ? 'jump' : p.pose;
    const im = IMG[`${p.kind}-${pose}`] || ref, ih = im.height * u;
    const sy = 1 + sq, sx = 1 - sq * 0.6;
    if (pose === 'swim') { const w = im.width * u; c.save(); c.translate(p.x, p.y - h * 0.34 + Math.sin(p.t * 5) * 3); c.rotate(Math.sin(p.t * 5) * 0.06); c.scale(f, 1); c.drawImage(im, -w / 2, -ih / 2, w, ih); c.restore(); return; }
    const bob = pose === 'idle' ? Math.sin(p.t * 2.4) * 1.2 : 0;
    Art.stand(c, im, p.x, p.y - bob, ih, f < 0, 0, sx * (pose === 'idle' ? 1 - Math.sin(p.t * 2.4) * 0.008 : 1), sy * (pose === 'idle' ? 1 + Math.sin(p.t * 2.4) * 0.012 : 1));
  };

  /* Blocks. 'B' stone block, '?' or 'S' golden token block, 'A' bow block, 'C' hat block, 'U' a block already used. */
  const BLK = { B: 'b-plain', '?': 'b-token', S: 'b-token', U: 'b-used', A: 'b-bow', C: 'b-hat' };
  Art.block = (c, kind, x, y, s) => { const im = IMG[BLK[kind]]; if (im) c.drawImage(im, x - 2, y - 2, s + 4, s + 4); };

  /* a tree stump to jump over: the top and the roots keep their shape, the trunk stretches */
  Art.stump = (c, x, y, w, h) => {
    const im = IMG.stump; if (!im) return;
    const dw = w + 30, k = dw / im.width, dx = x - 15, top = im.height * 0.42, bot = im.height * 0.36, th = top * k, bh = bot * k, y1 = y + h + 5;
    if (h + 9 <= im.height * k) { c.drawImage(im, dx, y - 4, dw, h + 9); return; }
    c.drawImage(im, 0, 0, im.width, top, dx, y - 4, dw, th);
    c.drawImage(im, 0, top, im.width, im.height - top - bot, dx, y - 4 + th - 0.5, dw, y1 - bh - (y - 4 + th) + 1);
    c.drawImage(im, 0, im.height - bot, im.width, bot, dx, y1 - bh, dw, bh);
  };

  MJ.Art = Art;
})();
