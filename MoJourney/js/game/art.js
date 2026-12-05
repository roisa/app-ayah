/* Journey to Jannah – pictures.
   Every picture in the game comes from the art/ folder (the 2025 glossy set: heroes, creatures,
   items, blocks, world backdrops). Nothing is drawn by hand here any more except a tiny sparkle.
   To change a picture, replace the file in art/ and keep its name and rough proportions.        */
(function () {
  const MJ = window.MJ;
  const POSES = ['idle', 'run1', 'run2', 'jump', 'swim', 'sit', 'aim', 'cheer'];
  const NAMES = ['bloop1', 'bloop2', 'bloop-flat', 'momo1', 'momo2', 'momo-flat', 'pony', 'pony-run', 'jelly', 'puffer', 'coral',
    'token', 'token-edge', 'star', 'bow', 'arrow', 'peci', 'flag-down', 'flag-up', 'bubble', 'stump', 'masjid',
    'b-token', 'b-plain', 'b-used', 'b-bow', 'b-hat', 'plat-grass', 'plat-cloud'];
  const FILES = {};
  NAMES.forEach((n) => (FILES[n] = `art/${n}.webp`));
  ['mo', 'ais'].forEach((k) => POSES.forEach((p) => (FILES[`${k}-${p}`] = `art/${k}-${p}.webp`)));
  for (let w = 1; w <= 8; w++) { FILES['sky' + w] = `art/sky${w}.webp`; FILES['ground' + w] = `art/ground${w}.webp`; }   // one backdrop per world
  const IMG = {};
  const Art = { IMG, ready: false, tokenURL: 'art/token.webp', starURL: 'art/star.webp' };
  Art.heroURL = (kind, pose) => `art/${kind}-${pose || 'idle'}.webp`;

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

  /* a Hasanat Token turning round: the face, then its edge */
  Art.token = (c, x, y, r, spin) => {
    const k = Math.abs(Math.cos(spin));
    if (k < 0.3) { const im = IMG['token-edge']; if (im) c.drawImage(im, x - r * 0.39, y - r, r * 0.78, r * 2); return; }
    const im = IMG.token; if (!im) return;
    c.save(); c.translate(x, y); c.scale(k, 1); c.drawImage(im, -r, -r, r * 2, r * 2); c.restore();
  };

  /* A Mischief Maker walking. kind 'b' Bloop, 'o' Momoop. h is the height of the first frame. */
  Art.foe = (c, kind, x, y, h, t, face, flat) => {
    const n = kind === 'o' ? 'momo' : 'bloop', ref = IMG[n + '1']; if (!ref) return;
    const im = flat ? IMG[n + '-flat'] : IMG[n + (Math.floor(t * 5) % 2 ? '2' : '1')] || ref;
    Art.stand(c, im, x, y, h * im.height / ref.height, face < 0);
  };

  /* A hero. p: { kind, x (centre), y (feet), face, pose, t, squash }. h is the height of the standing picture;
     every other pose is drawn at the same scale so the head never changes size. */
  Art.hero = (c, p, h) => {
    const ref = IMG[p.kind + '-idle']; if (!ref) return;
    const pose = p.pose === 'run' ? (Math.floor(p.t * 9) % 2 ? 'run2' : 'run1') : p.pose === 'stand' ? 'idle' : p.pose === 'dash' ? 'jump' : p.pose;
    const im = IMG[`${p.kind}-${pose}`] || ref, u = h / ref.height, ih = im.height * u;
    const sy = 1 + (p.squash || 0), sx = 1 - (p.squash || 0) * 0.6;
    if (pose === 'swim') { const w = im.width * u; c.save(); c.translate(p.x, p.y - h * 0.34 + Math.sin(p.t * 5) * 3); c.rotate(Math.sin(p.t * 5) * 0.06); c.scale(p.face < 0 ? -1 : 1, 1); c.drawImage(im, -w / 2, -ih / 2, w, ih); c.restore(); return; }
    const bob = pose === 'idle' ? Math.sin(p.t * 2.4) * 1.2 : pose.startsWith('run') ? Math.abs(Math.sin(p.t * 9 * Math.PI)) * 3 : 0;
    Art.stand(c, im, p.x, p.y - bob, ih, p.face < 0, 0, sx, sy);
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
