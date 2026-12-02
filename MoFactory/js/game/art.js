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
      <g fill="${dark(color, 0.22)}" stroke="${INK}" stroke-width="5" stroke-linejoin="round">${s}</g>
      <g fill="${color}" transform="translate(50 50) scale(.86) translate(-50 -53)">${s}</g>
      <g fill="${light(color, 0.3)}" transform="translate(50 50) scale(.62) translate(-53 -60)" opacity=".75">${s}</g>
      <ellipse cx="${o.hx || 36}" cy="${o.hy || 33}" rx="9" ry="5" transform="rotate(-32 36 33)" fill="#fff" opacity=".85"/>
      <circle cx="${(o.hx || 36) + 13}" cy="${(o.hy || 33) - 7}" r="2.6" fill="#fff" opacity=".8"/>`;
  }
  const jelly = (shape, color) => svg(gloss(shape, MF.COLORS[color] || color, shape === 'triangle' ? { hx: 44, hy: 44 } : shape === 'star' ? { hx: 42, hy: 42 } : null), null, 'jelly');

  /* ---------- label icons shown on machines and order cards ---------- */
  const splat = (color) => svg(`<path d="M50 8C62 6 66 17 76 18C90 20 94 33 88 43C84 50 94 58 90 69C86 81 73 80 66 85C58 91 47 95 38 88C31 82 20 86 13 76C6 66 14 57 11 47C8 35 14 22 27 20C36 18 40 10 50 8Z" fill="${MF.COLORS[color]}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M28 34C32 26 42 22 50 23" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`);
  const sizeBall = (size, color) => {
    const r = { s: 15, m: 26, l: 38 }[size] || 26, c = color ? MF.COLORS[color] : '#fff3d6';
    return svg(`<circle cx="50" cy="${90 - r - 4}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="${50 - r * 0.35}" cy="${90 - r - 4 - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.16}" transform="rotate(-30 ${50 - r * 0.35} ${90 - r - 4 - r * 0.4})" fill="#fff" opacity=".8"/>
      <path d="M12 94H88" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".35"/>`);
  };
  const numIcon = (n) => svg(`<text x="50" y="64" text-anchor="middle" font-family="Lilita One,Baloo 2,sans-serif" font-size="66" fill="#fff" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${n}</text>
      ${Array.from({ length: n }, (_, i) => `<circle cx="${50 + (i - (n - 1) / 2) * 14}" cy="86" r="5" fill="#ffc928" stroke="${INK}" stroke-width="2.5"/>`).join('')}`);
  const pimg = (id, cls) => { const d = MF.PRODUCTS[id]; return d.jelly ? jelly(d.shape, d.color) : `<img class="${cls || ''}" src="${d.asset}" alt="" draggable="false">`; };
  const CAT_ICON = { fruit: 'apple', vegetable: 'carrot', sweet: 'jelly-heart-pink' };

  /* The picture that explains a sorting rule without any words. */
  function label(rule) {
    const k = Object.keys(rule).sort().join('+');
    if (k === 'color') return splat(rule.color);
    if (k === 'shape') return svg(gloss(rule.shape, '#fff3d6'));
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
  function bottle(pid, capped) {
    const d = MF.PRODUCTS[pid], c = d.juice;
    return svg(`<ellipse cx="50" cy="95" rx="22" ry="4" fill="rgba(74,44,20,.18)"/>
      <path d="M40 16H60V30Q60 34 66 38Q72 43 72 52V82Q72 92 62 92H38Q28 92 28 82V52Q28 43 34 38Q40 34 40 30Z" fill="#eaf7ff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M32 50Q50 44 68 50V82Q68 88 62 88H38Q32 88 32 82Z" fill="${c}"/>
      <path d="M32 50Q50 44 68 50V56Q50 50 32 56Z" fill="${light(c, 0.35)}"/>
      <circle cx="50" cy="70" r="13" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      ${d.asset ? `<image href="${d.asset}" x="39.5" y="59.5" width="21" height="21"/>` : ''}
      <path d="M35 44V78" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".7"/>
      ${capped ? `<rect x="35" y="6" width="30" height="14" rx="5" fill="#22c08d" stroke="${INK}" stroke-width="4"/><path d="M40 11H52" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
               : `<ellipse cx="50" cy="16" rx="10" ry="3" fill="${light(c, 0.2)}" stroke="${INK}" stroke-width="3"/>`}`, null, 'bottle');
  }
  function cup(pid) {
    const d = MF.PRODUCTS[pid], c = d.juice;
    const bit = (x, y, r) => `<rect x="${x}" y="${y}" width="15" height="15" rx="5" transform="rotate(${r} ${x + 7} ${y + 7})" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="${x + 3}" y="${y + 3}" width="5" height="3" rx="1.5" transform="rotate(${r} ${x + 7} ${y + 7})" fill="#fff" opacity=".6"/>`;
    return svg(`<ellipse cx="50" cy="95" rx="26" ry="4" fill="rgba(74,44,20,.18)"/>
      ${bit(26, 26, -14)}${bit(44, 18, 10)}${bit(60, 27, 24)}${bit(35, 36, 8)}${bit(52, 36, -8)}
      <path d="M16 50H84L76 86Q74 92 68 92H32Q26 92 24 86Z" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M19 62H81L79 70H21Z" fill="#3fa8ff"/><path d="M26 56L29 84" stroke="#dfefff" stroke-width="4" stroke-linecap="round"/>
      <rect x="12" y="46" width="76" height="9" rx="4.5" fill="#fff" stroke="${INK}" stroke-width="4"/>`, null, 'cup');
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
  const STATION = {
    wash: (c) => `<rect x="10" y="14" width="80" height="78" rx="16" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <rect x="16" y="20" width="68" height="12" rx="6" fill="${light(c, 0.45)}"/>
      <circle cx="26" cy="26" r="3.5" fill="#ffc928" stroke="${INK}" stroke-width="2"/><circle cx="38" cy="26" r="3.5" fill="#ff5fa8" stroke="${INK}" stroke-width="2"/>
      <circle cx="50" cy="62" r="25" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <g class="spin"><circle cx="50" cy="62" r="19" fill="#bfe6ff"/><path d="M33 64Q41 56 50 64T67 64V70Q60 80 50 81Q40 80 33 70Z" fill="#58b6ff"/>
      <circle cx="42" cy="56" r="3" fill="#fff"/><circle cx="57" cy="52" r="2.2" fill="#fff"/><circle cx="60" cy="70" r="2.6" fill="#fff" opacity=".8"/></g>
      <path d="M36 50Q42 43 50 42" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
    juice: (c) => `<path d="M22 12H78L66 40H34Z" fill="${light(c, 0.3)}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M30 18H70" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      <rect x="14" y="38" width="72" height="54" rx="14" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <g class="spin" style="transform-origin:50px 60px"><circle cx="50" cy="60" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M50 47V73M37 60H63M41 51L59 69M59 51L41 69" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/></g>
      <rect x="42" y="82" width="16" height="12" rx="3" fill="#ffc928" stroke="${INK}" stroke-width="4"/>
      <path d="M22 48V76" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
    cap: (c) => `<rect x="12" y="10" width="76" height="24" rx="10" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <path d="M20 17H52" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <g class="press"><rect x="43" y="32" width="14" height="20" fill="#d9dee6" stroke="${INK}" stroke-width="4"/><rect x="33" y="50" width="34" height="12" rx="5" fill="#22c08d" stroke="${INK}" stroke-width="4"/></g>
      <rect x="18" y="34" width="10" height="52" rx="4" fill="${dark(c, 0.1)}" stroke="${INK}" stroke-width="4"/><rect x="72" y="34" width="10" height="52" rx="4" fill="${dark(c, 0.1)}" stroke="${INK}" stroke-width="4"/>
      <rect x="8" y="82" width="84" height="12" rx="6" fill="${c}" stroke="${INK}" stroke-width="5"/>`,
    cut: (c) => `<rect x="10" y="14" width="80" height="78" rx="16" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <rect x="16" y="20" width="68" height="12" rx="6" fill="${light(c, 0.45)}"/>
      <rect x="22" y="40" width="56" height="42" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <g class="spin" style="transform-origin:50px 61px"><path d="${starPts(50, 61, 17, 9)}" fill="#ffc928" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="50" cy="61" r="3.5" fill="${INK}"/></g>`,
    generic: (c) => `<rect x="10" y="14" width="80" height="78" rx="16" fill="${c}" stroke="${INK}" stroke-width="5"/>
      <rect x="16" y="20" width="68" height="12" rx="6" fill="${light(c, 0.45)}"/>
      <g class="spin" style="transform-origin:50px 60px"><circle cx="50" cy="60" r="20" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M50 44V76M34 60H66" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`,
  };
  const station = (id) => svg((STATION[id] || STATION.generic)((MF.MACHINES[id] || {}).color || '#22c08d'), null, 'stn-svg');

  const box = () => svg(`<ellipse cx="50" cy="94" rx="40" ry="5" fill="rgba(74,44,20,.18)"/>
      <path class="flap l" d="M12 40L4 22H38L44 40Z" fill="#e2a55c" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <path class="flap r" d="M88 40L96 22H62L56 40Z" fill="#e2a55c" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M12 40H88V84Q88 92 80 92H20Q12 92 12 84Z" fill="#f0b973" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M12 40H88V50H12Z" fill="#d4954a" opacity=".55"/><rect x="42" y="40" width="16" height="26" fill="#ffe2a8" stroke="${INK}" stroke-width="3"/>
      <path d="${starPts(50, 76, 9, 4.5)}" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M19 56V82" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`, null, 'box-svg');
  const basket = () => svg(`<ellipse cx="50" cy="94" rx="40" ry="5" fill="rgba(74,44,20,.18)"/>
      <path d="M20 44Q50 -4 80 44" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M20 44Q50 -4 80 44" fill="none" stroke="#c98a3c" stroke-width="5" stroke-linecap="round"/>
      <path d="M10 44H90L82 84Q80 92 72 92H28Q20 92 18 84Z" fill="#e8b061" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M14 58H86M17 72H83M32 46L36 90M50 46V90M68 46L64 90" stroke="#c98a3c" stroke-width="3.5"/>
      <rect x="6" y="38" width="88" height="12" rx="6" fill="#f3c98a" stroke="${INK}" stroke-width="4.5"/>
      <g transform="translate(50 70) scale(.26) translate(-50 -50)"><g fill="#ff5fa8" stroke="${INK}" stroke-width="14" stroke-linejoin="round">${SHAPE.heart}</g></g>`, null, 'basket-svg');
  const truck = () => svg(`<ellipse cx="100" cy="92" rx="88" ry="6" fill="rgba(74,44,20,.18)"/>
      <rect x="6" y="18" width="118" height="62" rx="12" fill="#22c08d" stroke="${INK}" stroke-width="5"/>
      <rect x="12" y="24" width="106" height="14" rx="7" fill="#5fe0b4"/>
      <path d="${starPts(65, 56, 15, 7.5)}" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M124 34H158Q168 34 173 43L188 62Q192 66 192 72V80H124Z" fill="#ffa51f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M134 42H156Q162 42 165 47L174 60H134Z" fill="#cfefff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M140 47L146 56" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <rect x="2" y="74" width="192" height="10" rx="5" fill="#ffc928" stroke="${INK}" stroke-width="4"/>
      <g class="wheel" style="transform-origin:42px 84px"><circle cx="42" cy="84" r="13" fill="#4a3a36" stroke="${INK}" stroke-width="5"/><circle cx="42" cy="84" r="5" fill="#fff"/><path d="M42 74V78" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      <g class="wheel" style="transform-origin:156px 84px"><circle cx="156" cy="84" r="13" fill="#4a3a36" stroke="${INK}" stroke-width="5"/><circle cx="156" cy="84" r="5" fill="#fff"/><path d="M156 74V78" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      <circle cx="188" cy="68" r="4" fill="#fff36b" stroke="${INK}" stroke-width="2.5"/>`, '0 0 200 100', 'truck-svg');
  const hopper = () => svg(`<path d="M8 6H92L74 52H26Z" fill="#ffc928" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M18 13H60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <rect x="22" y="50" width="56" height="44" rx="10" fill="#ffa51f" stroke="${INK}" stroke-width="5"/>
      <circle cx="50" cy="72" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/><path class="spin" style="transform-origin:50px 72px" d="M50 64V80M42 72H58" stroke="#ffa51f" stroke-width="4" stroke-linecap="round"/>`, null, 'hopper-svg');
  const coin = () => svg(`<circle cx="50" cy="52" r="42" fill="#e09a00" stroke="${INK}" stroke-width="6"/><circle cx="50" cy="48" r="38" fill="#ffc928" stroke="${INK}" stroke-width="5"/>
      <circle cx="50" cy="48" r="28" fill="#ffdc6b"/><path d="${starPts(50, 49, 19, 9)}" fill="#fff" stroke="#e09a00" stroke-width="4" stroke-linejoin="round"/>
      <path d="M26 34Q34 22 48 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`, null, 'coin-svg');

  /* ---------- world badges ---------- */
  const BADGE = {
    fruit: () => `<image href="art/products/apple.webp" x="14" y="18" width="46" height="46"/><image href="art/products/orange.webp" x="42" y="16" width="44" height="44"/><image href="art/products/strawberry.webp" x="28" y="42" width="46" height="46"/>`,
    toy: () => `<rect x="20" y="52" width="28" height="28" rx="7" fill="#ff5fa8" stroke="${INK}" stroke-width="4"/><rect x="50" y="52" width="28" height="28" rx="7" fill="#ffc928" stroke="${INK}" stroke-width="4"/><rect x="35" y="24" width="28" height="28" rx="7" fill="#3fa8ff" stroke="${INK}" stroke-width="4"/><circle cx="49" cy="38" r="6" fill="#fff" opacity=".8"/>`,
    sweet: () => `<path d="M26 54H74L68 84Q67 88 62 88H38Q33 88 32 84Z" fill="#ffc928" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M22 54Q20 40 34 38Q36 22 50 22Q64 22 66 38Q80 40 78 54Z" fill="#ff8fc0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="20" r="6" fill="#f2453d" stroke="${INK}" stroke-width="3"/><path d="M36 60V80M50 60V82M64 60V80" stroke="#e09a00" stroke-width="3"/>`,
    robot: () => `<path d="M50 14V24" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="13" r="5" fill="#ff5fa8" stroke="${INK}" stroke-width="3"/><rect x="22" y="24" width="56" height="48" rx="14" fill="#9fb4ff" stroke="${INK}" stroke-width="4.5"/><circle cx="38" cy="44" r="8" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="62" cy="44" r="8" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="39" cy="45" r="3.5" fill="${INK}"/><circle cx="63" cy="45" r="3.5" fill="${INK}"/><path d="M40 60Q50 67 60 60" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><rect x="34" y="74" width="32" height="12" rx="5" fill="#22c08d" stroke="${INK}" stroke-width="4"/>`,
    space: () => `<path d="M50 12Q68 30 66 58H34Q32 30 50 12Z" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="50" cy="38" r="8" fill="#3fa8ff" stroke="${INK}" stroke-width="3.5"/><path d="M34 50L22 66H36ZM66 50L78 66H64Z" fill="#f2453d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M42 60Q50 88 58 60Z" fill="#ffc928" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${starPts(22, 26, 6, 3)}" fill="#ffe066"/><path d="${starPts(80, 34, 5, 2.5)}" fill="#ffe066"/>`,
  };
  const badge = (kind) => svg(`<circle cx="50" cy="50" r="46" fill="#fff" opacity=".95"/><circle cx="50" cy="50" r="46" fill="none" stroke="${INK}" stroke-width="4" opacity=".15"/>${(BADGE[kind] || BADGE.fruit)()}`, null, 'badge-svg');

  /* ---------- factory decorations (My Factory) ---------- */
  const DECO = {
    plant: () => svg(`<path d="M50 62Q26 52 26 26Q46 30 50 62ZM50 62Q74 50 76 22Q54 28 50 62ZM50 62Q48 34 50 12Q60 34 50 62Z" fill="#2fbf5b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 60H72L66 90H34Z" fill="#ff8a1f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><rect x="24" y="54" width="52" height="11" rx="5" fill="#ffa94d" stroke="${INK}" stroke-width="4"/>`),
    bunting: () => svg(`<path d="M2 8Q100 40 198 8" fill="none" stroke="${INK}" stroke-width="3"/>${['#ff5fa8', '#ffc928', '#22c08d', '#3fa8ff', '#ff8a1f', '#9b59d0', '#ff5fa8'].map((c, i) => { const x = 16 + i * 28, y = 13 + Math.sin(((i + 0.5) / 7) * Math.PI) * 14; return `<path d="M${x - 10} ${y}H${x + 10}L${x} ${y + 22}Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }).join('')}`, '0 0 200 50'),
    lantern: () => svg(`<path d="M50 4V18" stroke="${INK}" stroke-width="4"/><path d="M36 18H64L60 28H40Z" fill="#e09a00" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M34 28H66Q74 52 66 78H34Q26 52 34 28Z" fill="#fff36b" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M44 28Q38 52 44 78M56 28Q62 52 56 78" fill="none" stroke="#e09a00" stroke-width="3.5"/><path d="M38 78H62L58 90H42Z" fill="#e09a00" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="52" r="7" fill="#fff" opacity=".8"/>`),
    clock: () => svg(`<circle cx="50" cy="50" r="40" fill="#3fa8ff" stroke="${INK}" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M50 50V30M50 50L64 58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#ff5fa8" stroke="${INK}" stroke-width="2"/>`),
    window: () => svg(`<rect x="10" y="10" width="80" height="80" rx="16" fill="#bfe9ff" stroke="${INK}" stroke-width="5"/><circle cx="68" cy="34" r="12" fill="#ffd23f"/><path d="M10 72Q30 54 50 70T90 62V78Q90 90 78 90H22Q10 90 10 78Z" fill="#7ed88f"/><path d="M50 10V90M10 50H90" stroke="${INK}" stroke-width="5"/><rect x="10" y="10" width="80" height="80" rx="16" fill="none" stroke="${INK}" stroke-width="5"/>`),
    crescent: () => svg(`<path d="M62 12A40 40 0 1 0 88 72A32 32 0 1 1 62 12Z" fill="#ffd23f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${starPts(70, 40, 13, 6)}" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`),
  };
  const deco = (id) => (DECO[id] ? DECO[id]() : '');
  const starSvg = (fill) => svg(`<path d="${starPts(50, 54, 44, 21)}" fill="${fill || '#ffc928'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`);

  MF.Art = { jelly, label, item, made, pimg, station, box, basket, truck, hopper, coin, badge, deco, starSvg, splat, light, dark, CAT_ICON };
})();
