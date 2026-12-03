/* Mo Factory – art drawn by the game (vector, no image files).
   Fruit, vegetables, Baby Mo and the round buttons are the approved Mo Games artwork in art/ and ui/.
   Everything here is the factory itself: jelly sweets, machines, bottles, the truck, labels and
   decorations. All of it follows one look: chunky rounded shapes, dark brown outline (#4a2c14),
   light from the top-left, a soft shine on top and a shadow underneath.
   To swap in final production art, change the function for that piece to return an <img>. */
(function () {
  const MF = window.MF;
  const INK = '#4a2c14';

  /* colour helpers */
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (c, to, k) => { const a = hex(c), b = hex(to); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const light = (c, k) => mix(c, '#ffffff', k == null ? 0.35 : k), dark = (c, k) => mix(c, '#3a1c08', k == null ? 0.25 : k);
  const svg = (inner, vb, cls) => `<svg class="${cls || ''}" viewBox="${vb || '0 0 100 100'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  /* ---------- shapes ---------- */
  const starPts = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  const SHAPE = {
    circle: '<circle cx="50" cy="52" r="37"/>',
    square: '<rect x="15" y="17" width="70" height="70" rx="15"/>',
    triangle: '<path d="M50 14Q56 14 59 20L89 74Q93 85 81 87L19 87Q7 85 11 74L41 20Q44 14 50 14Z"/>',
    star: `<path d="${starPts(50, 54, 42, 21)}" stroke-linejoin="round"/>`,
    heart: '<path d="M50 88C22 68 9 50 9 34C9 20 20 12 31 12C39 12 46 16 50 23C54 16 61 12 69 12C80 12 91 20 91 34C91 50 78 68 50 88Z"/>',
  };
  /* A glossy 3D-looking shape: dark base, lighter face, shine. */
  function gloss(shape, color, opt) {
    const s = SHAPE[shape] || SHAPE.circle, o = opt || {};
    return `<ellipse cx="52" cy="93" rx="30" ry="5" fill="rgba(74,44,20,.18)"/>
      <g fill="${dark(color, 0.22)}" stroke="${dark(color, 0.42)}" stroke-width="4" stroke-linejoin="round">${s}</g>
      <g fill="${color}" transform="translate(50 50) scale(.86) translate(-50 -53)">${s}</g>
      <g fill="${light(color, 0.3)}" transform="translate(50 50) scale(.62) translate(-53 -60)" opacity=".75">${s}</g>
      <ellipse cx="${o.hx || 36}" cy="${o.hy || 33}" rx="9" ry="5" transform="rotate(-32 36 33)" fill="#fff" opacity=".85"/>
      <circle cx="${(o.hx || 36) + 13}" cy="${(o.hy || 33) - 7}" r="2.6" fill="#fff" opacity=".8"/>`;
  }
  const fimg = (name, cls) => `<img class="${cls || ''}" src="art/f/${name}.webp" alt="" draggable="false">`;
  const JCOL = { red: 1, yellow: 1, green: 1, orange: 1, purple: 1, blue: 1, pink: 1 };
  /* Jelly sweets, colour badges and machines are the Mo Factory art set in art/f/. */
  const jelly = (shape, color) => (JCOL[color] ? fimg(`jelly-${shape}-${color}`, 'jelly') : svg(gloss(shape, MF.COLORS[color] || color), null, 'jelly'));

  /* ---------- label icons shown on machines and order cards ---------- */
  /* Colour badge: a soft five-petal jelly flower (round petals, so it is never mistaken for a star). */
  const petals = (cx, cy, d, r, fill) => `<g fill="${fill}"><circle cx="${cx}" cy="${cy}" r="${r * 1.05}"/>${[0, 1, 2, 3, 4].map((i) => { const a = (i * 72 - 90) * Math.PI / 180; return `<circle cx="${(cx + Math.cos(a) * d).toFixed(1)}" cy="${(cy + Math.sin(a) * d).toFixed(1)}" r="${r}"/>`; }).join('')}</g>`;
  const splat = (color) => { if (JCOL[color]) return fimg('blob-' + color); const c = MF.COLORS[color]; return svg(`<ellipse cx="51" cy="93" rx="28" ry="4" fill="rgba(60,40,90,.16)"/>
      ${petals(50, 53, 21, 20.5, dark(c, 0.28))}${petals(50, 50, 21, 19.5, c)}${petals(48, 47, 17, 13, light(c, 0.22))}
      <ellipse cx="33" cy="30" rx="9" ry="5" transform="rotate(-34 33 30)" fill="#fff" opacity=".9"/><circle cx="46" cy="22" r="2.6" fill="#fff" opacity=".85"/>`); };
  const sizeBall = (size, color) => {
    const r = { s: 15, m: 26, l: 38 }[size] || 26, c = color ? MF.COLORS[color] : '#fff3d6';
    return svg(`<circle cx="50" cy="${90 - r - 4}" r="${r}" fill="${c}" stroke="${color ? dark(c, 0.4) : '#c9b58a'}" stroke-width="4"/>
      <ellipse cx="${50 - r * 0.35}" cy="${90 - r - 4 - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.16}" transform="rotate(-30 ${50 - r * 0.35} ${90 - r - 4 - r * 0.4})" fill="#fff" opacity=".8"/>
      <path d="M12 94H88" stroke="#8d86b3" stroke-width="4" stroke-linecap="round" opacity=".35"/>`);
  };
  const numIcon = (n) => svg(`<text x="50" y="64" text-anchor="middle" font-family="Lilita One,Baloo 2,sans-serif" font-size="66" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${n}</text>
      ${Array.from({ length: n }, (_, i) => `<circle cx="${50 + (i - (n - 1) / 2) * 14}" cy="86" r="5" fill="#ffc928" stroke="${INK}" stroke-width="2.5"/>`).join('')}`);
  const pimg = (id, cls) => { const d = MF.PRODUCTS[id]; return d.jelly ? jelly(d.shape, d.color) : `<img class="${cls || ''}" src="${d.asset}" alt="" draggable="false">`; };
  const CAT_ICON = { fruit: 'apple', vegetable: 'carrot', sweet: 'jelly-heart-pink' };

  /* The picture that explains a sorting rule without any words. */
  function label(rule) {
    const k = Object.keys(rule).sort().join('+');
    if (k === 'color') return splat(rule.color);
    if (k === 'shape') return fimg('cream-' + rule.shape);
    if (k === 'size') return sizeBall(rule.size);
    if (k === 'category') return pimg(CAT_ICON[rule.category]);
    if (k === 'n') return numIcon(rule.n);
    if (k === 'color+size') return sizeBall(rule.size, rule.color);
    if (k === 'color+shape') return jelly(rule.shape, rule.color);
    if (k === 'category+color') return `<span class="lb2">${splat(rule.color)}${pimg(CAT_ICON[rule.category], 'top')}</span>`;
    if (rule.p) return `<span class="lbp" style="--sc:${MF.SIZES[rule.size || 'l'] || 1}">${pimg(rule.p)}</span>`;
    return '';
  }

  /* ---------- products in their different states ---------- */
  /* Juice bottle: the bottle picture in the nearest juice colour, with the fruit on its label. */
  const JUICE = { orange: 'orange', strawberry: 'red', grapes: 'purple', mango: 'yellow', apple: 'gold' };
  const JBY = { red: 'red', purple: 'purple', orange: 'orange', yellow: 'yellow', green: 'gold', brown: 'gold' };
  function bottle(pid, capped) {
    const d = MF.PRODUCTS[pid], k = JUICE[pid] || JBY[d.color] || 'orange';
    return `<span class="btl${capped ? ' cap' : ''}">${fimg('bottle-' + k + (capped ? '-cap' : ''))}${d.asset ? `<img class="lbl" src="${d.asset}" alt="" draggable="false">` : ''}</span>`;
  }
  /* Cup of cut fruit (the picture shows watermelon; other fruit gets its icon on the band). */
  function cup(pid) {
    const d = MF.PRODUCTS[pid];
    return `<span class="btl cupw">${fimg('cup')}${pid !== 'watermelon' && d.asset ? `<img class="lbl" src="${d.asset}" alt="" draggable="false">` : ''}</span>`;
  }
  const crate = (pid, n) => `<span class="crate n${n}">${Array.from({ length: n }, () => `<i>${pimg(pid)}</i>`).join('')}</span>`;
  const SPARK = '<i class="spk a"></i><i class="spk b"></i><i class="spk c"></i>';

  /* Draw any item: {p, size, n, state}. */
  function item(it) {
    const sc = MF.SIZES[it.size || 'm'] || 0.78;
    let inner;
    if (it.n) inner = crate(it.p, it.n);
    else if (it.state === 'juice') inner = bottle(it.p, false);
    else if (it.state === 'bottle') inner = bottle(it.p, true);
    else if (it.state === 'cut') inner = cup(it.p);
    else inner = pimg(it.p) + (it.state === 'clean' ? SPARK : '');
    const full = it.n || (it.state && it.state !== 'raw' && it.state !== 'clean');
    return `<span class="vis${it.state === 'clean' ? ' clean' : ''}" style="--sc:${full ? 1 : sc}">${inner}</span>`;
  }
  /* What a finished order line looks like (for order cards). */
  const made = (make, p) => item({ p, size: 'l', state: make });

  /* ---------- machines ---------- */
  const HAS_ON = { wash: 1, juice: 1, cap: 1, cut: 1 };
  const station = (id) => { const k = MF.MACHINES[id] ? id : 'mix'; return `<span class="stn-img">${fimg('m-' + k, 'off')}${fimg('m-' + k + (HAS_ON[k] ? '-on' : ''), 'on')}</span>`; };

  const box = () => `<span class="box-img">${fimg('box-open', 'open')}${fimg('box-closed', 'shut')}</span>`;
  const basket = () => fimg('basket', 'basket-img');
  const truck = () => fimg('truck', 'truck-img');
  /* The feeder: a funnel on a rounded yellow machine with a green "go" light. Fruit comes out of its arch. */
  const hopper = () => fimg('feeder', 'hopper-img');
  const gear = (fill) => svg(`<path fill="${fill || '#fff'}" d="M43 6h14l3 12 9 4 11-7 10 10-7 11 4 9 12 3v14l-12 3-4 9 7 11-10 10-11-7-9 4-3 12H43l-3-12-9-4-11 7L10 83l7-11-4-9-12-3V46l12-3 4-9-7-11 10-10 11 7 9-4Z"/><circle cx="50" cy="53" r="15" fill="#3fa8ff" class="hub"/>`, '0 0 100 106');

  /* ---------- the factory hall behind the game ---------- */
  function scene(th) {
    const w1 = th.a, w2 = th.b, fl = th.f, fl2 = dark(th.f, 0.08), frame = th.dark ? '#8a86d8' : '#ffffff', glass = th.dark ? '#2b2a6e' : '#e4f6ff';
    const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${glass}" stroke="${frame}" stroke-width="6" opacity=".9"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.5}H${x + w}" stroke="${frame}" stroke-width="5" opacity=".9"/><path d="M${x + 10} ${y + h * 0.4}L${x + w * 0.4} ${y + 10}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>`;
    const lamp = (x, len) => `<path d="M${x} 0V${len}" stroke="#7d86a8" stroke-width="4"/><path d="M${x - 26} ${len + 20}Q${x} ${len - 16} ${x + 26} ${len + 20}Z" fill="#6f7fb0" stroke="#55648f" stroke-width="2"/><ellipse cx="${x}" cy="${len + 21}" rx="24" ry="5" fill="#fff7c2"/><path d="M${x - 24} ${len + 22}L${x - 70} ${len + 170}H${x + 70}L${x + 24} ${len + 22}Z" fill="#fff8d0" opacity=".14"/>`;
    const crate = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s * 0.8}" rx="5" fill="#e9b877" stroke="#c98f45" stroke-width="2.5"/><path d="M${x} ${y + s * 0.26}H${x + s}" stroke="#c98f45" stroke-width="2.5"/><rect x="${x + s * 0.36}" y="${y + s * 0.36}" width="${s * 0.28}" height="${s * 0.2}" rx="2" fill="#fff" opacity=".7"/>`;
    const leaf = (x, y, r, rot) => `<path transform="rotate(${rot} ${x} ${y})" d="M${x} ${y}Q${x - r * 0.6} ${y - r * 0.6} ${x} ${y - r * 1.5}Q${x + r * 0.6} ${y - r * 0.6} ${x} ${y}Z" fill="#35c26b" stroke="#229a50" stroke-width="2"/>`;
    return `<svg class="scene-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="scW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w2}"/><stop offset="1" stop-color="${w1}"/></linearGradient>
      <linearGradient id="scF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(fl, 0.25)}"/><stop offset="1" stop-color="${fl}"/></linearGradient></defs>
      <rect width="400" height="800" fill="url(#scW)"/>
      <g opacity=".5"><path d="M0 60H400M0 150H400" stroke="#fff" stroke-width="2" opacity=".25"/><path d="M90 0V330M310 0V330" stroke="${dark(w2, 0.12)}" stroke-width="10" opacity=".35"/></g>
      ${win(-20, 96, 96, 150)}${win(324, 96, 96, 150)}${win(152, 70, 96, 120)}
      <rect x="0" y="0" width="400" height="16" fill="${dark(w2, 0.25)}"/>
      <path d="M-10 46H86Q112 46 112 72V118" fill="none" stroke="#b63d55" stroke-width="30" stroke-linecap="round"/><path d="M-10 46H86Q112 46 112 72V118" fill="none" stroke="#e8576f" stroke-width="22" stroke-linecap="round"/><path d="M-6 39H82" stroke="#ff9aaa" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <rect x="96" y="112" width="32" height="14" rx="5" fill="#ffc928" stroke="#d98a00" stroke-width="2"/>
      <path d="M62 -10V30Q62 44 48 44" fill="none" stroke="#d98a00" stroke-width="20"/><path d="M62 -10V30Q62 44 48 44" fill="none" stroke="#ffc928" stroke-width="14"/>
      <path d="M410 190H372Q356 190 356 206V260" fill="none" stroke="#d98a00" stroke-width="20" stroke-linecap="round"/><path d="M410 190H372Q356 190 356 206V260" fill="none" stroke="#ffc928" stroke-width="14" stroke-linecap="round"/>
      ${lamp(118, 150)}${lamp(300, 132)}
      <rect x="0" y="322" width="400" height="14" fill="${dark(w1, 0.14)}" opacity=".7"/>
      <rect x="0" y="334" width="400" height="466" fill="url(#scF)"/>
      <g stroke="${fl2}" stroke-width="2" opacity=".55"><path d="M0 400H400M0 480H400M0 580H400M0 700H400"/><path d="M200 334V800M120 334L40 800M280 334L360 800M50 334L-90 800M350 334L490 800"/></g>
      ${crate(338, 270, 58)}${crate(366, 226, 44)}${crate(8, 286, 40)}
      <g>${leaf(372, 250, 26, -28)}${leaf(384, 250, 30, 4)}${leaf(394, 252, 24, 34)}</g>
      <g opacity=".85"><path d="M-10 688H70L50 716H-10Z" fill="#ffc928"/><path d="M12 688H34L14 716H-8ZM56 688H70L50 716H36Z" fill="#4a4460"/><path d="M410 688H330L350 716H410Z" fill="#ffc928"/><path d="M388 688H366L386 716H408ZM344 688H330L350 716H364Z" fill="#4a4460"/></g>
      ${crate(-14, 728, 92)}<circle cx="34" cy="772" r="13" fill="#f2453d"/><path d="M34 760q6-8 12-4" stroke="#229a50" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g>${leaf(356, 800, 46, -40)}${leaf(380, 804, 54, -8)}${leaf(404, 800, 44, 24)}${leaf(336, 806, 34, -64)}</g>
    </svg>`;
  }
  const coin = () => fimg('coin', 'coin-img');

  /* ---------- world badges ---------- */
  const BADGE = { fruit: 1, toy: 1, sweet: 1, robot: 1, space: 1 };
  const badge = (kind) => fimg('badge-' + (BADGE[kind] ? kind : 'fruit'), 'badge-img');

  /* ---------- factory decorations (My Factory) ---------- */
  const DECO = { plant: 1, bunting: 1, lantern: 1, clock: 1, window: 1, crescent: 1 };
  const deco = (id) => (DECO[id] ? fimg('deco-' + id) : '');
  const starSvg = (fill) => svg(`<path d="${starPts(50, 54, 44, 21)}" fill="${fill || '#ffc928'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`);

  MF.Art = { fimg, jelly, label, item, made, pimg, station, box, basket, truck, hopper, gear, scene, coin, badge, deco, starSvg, splat, light, dark, CAT_ICON };
})();
