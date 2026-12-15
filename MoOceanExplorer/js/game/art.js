/* Mo Ocean Explorer – everything the game draws itself.
   Photoreal-ish 3D art (Baby Mo, most sea animals, chest, icons) comes from the shared Mo Games
   icon set in art/. Everything here is vector art made to sit beside it: dark-brown outline
   (#4A2C14), light from the top-left, a glossy highlight on top and a soft shade underneath.
   Each drawing is one function, so final artwork can replace it by returning an <img>. */
(function () {
  const OX = window.OX;
  const K = '#4a2c14';
  let n = 0;
  const id = () => 'g' + (++n);
  const lin = (i, a, b) => `<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (i, a, b, cx, cy) => `<radialGradient id="${i}" cx="${cx || 0.35}" cy="${cy || 0.3}" r="0.8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const svg = (vb, body, cls) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
  const img = (src, cls) => `<img src="${src}" alt="" draggable="false"${cls ? ` class="${cls}"` : ''}>`;
  /* a glossy tube: outline, colour, then a thin highlight along the same path */
  const tube = (d, w, col, hi) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 9}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${hi || '#fff'}" stroke-opacity=".38" stroke-width="${w * 0.26}" stroke-linecap="round" transform="translate(-${w * 0.2},-${w * 0.12})"/>`;
  const eye = (x, y, r, look) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${K}" stroke-width="${Math.max(3, r * 0.34)}"/><circle cx="${x + (look || 0)}" cy="${y + r * 0.08}" r="${r * 0.56}" fill="#2a1a0c"/><circle cx="${x + (look || 0) - r * 0.2}" cy="${y - r * 0.2}" r="${r * 0.22}" fill="#fff"/>`;

  const A = {};

  /* ---------- creatures the icon set does not have ---------- */
  A.blueTang = () => { const g = id(); return svg('0 0 200 150', `<defs>${lin(g, '#4f8dff', '#1c3fd6')}</defs>
    <path d="M148 75 L192 42 Q182 75 192 108 Z" fill="#ffd21f" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M186 47 L192 42 Q188 58 187 66 Z M186 103 L192 108 Q188 92 187 84Z" fill="#1b2452"/>
    <path d="M54 40 Q100 6 152 50 L140 60 Q100 40 62 52Z" fill="#1b2a6b" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M74 112 Q110 140 150 100 L138 92 Q108 112 80 102Z" fill="#1b2a6b" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse cx="95" cy="75" rx="74" ry="43" fill="url(#${g})" stroke="${K}" stroke-width="6"/>
    <path d="M50 60 Q84 36 126 46 Q156 54 162 76 Q144 68 128 78 Q106 98 78 86 Q98 72 118 68 Q96 58 68 68 Z" fill="#141a3c"/>
    <ellipse cx="78" cy="48" rx="34" ry="8" fill="#fff" opacity=".4" transform="rotate(-10 78 48)"/>
    <path d="M30 96 Q80 122 150 96 Q100 112 60 106Z" fill="#0c2a9c" opacity=".35"/>
    <path d="M66 84 q20 2 24 20 q-20 2 -26 -10z" fill="#ffd21f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    ${eye(42, 68, 12, -2)}<path d="M24 86 q7 6 15 2" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`); };

  A.stingray = () => { const g = id(); return svg('0 0 230 170', `<defs>${rad(g, '#f0c88a', '#c98d4f')}</defs>
    <path d="M150 88 Q196 92 220 126" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M150 88 Q196 92 220 126" fill="none" stroke="#d9a366" stroke-width="7" stroke-linecap="round"/>
    <path d="M168 91 Q196 96 214 120" fill="none" stroke="#3fa8ff" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M16 86 Q46 14 108 22 Q168 30 176 88 Q168 146 108 152 Q46 158 16 86Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M30 96 Q70 150 126 142 Q84 140 56 112Z" fill="#a8703a" opacity=".3"/>
    <ellipse cx="88" cy="46" rx="42" ry="10" fill="#fff" opacity=".35" transform="rotate(-8 88 46)"/>
    ${[[96, 60, 8], [130, 74, 7], [112, 100, 8], [142, 108, 6], [76, 120, 7], [120, 130, 5], [150, 60, 5], [70, 76, 5], [100, 82, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4fb6ff" stroke="#1f6fd6" stroke-width="2.5"/>`).join('')}
    ${eye(52, 70, 9, -2)}${eye(52, 102, 9, -2)}<path d="M30 80 q5 6 0 12" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`); };

  A.hermitCrab = () => { const g = id(), h = id(); return svg('0 0 200 170', `<defs>${rad(g, '#ffe6b0', '#f0a94a')}${lin(h, '#ff8a5c', '#e8482c')}</defs>
    <g stroke="${K}" stroke-width="7" stroke-linecap="round"><path d="M60 136 l-12 18 M78 142 l-4 20 M96 142 l6 18"/></g>
    <g stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"><path d="M60 136 l-12 18 M78 142 l-4 20 M96 142 l6 18"/></g>
    <path d="M84 130 Q62 62 118 40 Q176 26 188 84 Q194 134 140 142 Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M100 118 Q92 76 126 60 Q160 50 168 86 M118 122 Q114 92 136 82 Q152 78 154 96" fill="none" stroke="#c97a2b" stroke-width="5" stroke-linecap="round"/>
    <path d="M128 36 q10 -16 24 -10 q-6 10 -4 18z" fill="#f0a94a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="128" cy="56" rx="26" ry="7" fill="#fff" opacity=".5" transform="rotate(-18 128 56)"/>
    <ellipse cx="76" cy="120" rx="38" ry="26" fill="url(#${h})" stroke="${K}" stroke-width="6.5"/>
    <path d="M62 100 L54 72 M84 98 L86 66" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M62 100 L54 72 M84 98 L86 66" stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"/>
    ${eye(53, 66, 11, -2)}${eye(87, 61, 11, -2)}
    <path d="M14 128 Q14 104 40 106 Q60 110 58 130 Q54 148 34 146 Q26 138 36 130 Q24 134 14 128Z" fill="url(#${h})" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <ellipse cx="38" cy="114" rx="12" ry="4" fill="#fff" opacity=".45"/>
    <path d="M64 124 q9 8 20 2" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`); };

  A.reefShark = () => { const g = id(); return svg('0 0 270 160', `<defs>${lin(g, '#b9c8d6', '#7b90a6')}</defs>
    <path d="M206 78 L256 30 Q244 76 258 118 Q228 104 206 86Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M240 46 L256 30 Q250 48 249 62Z M246 104 L258 118 Q250 112 242 104Z" fill="#2b2b36"/>
    <path d="M112 54 Q126 14 154 8 Q148 36 162 58Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M138 16 Q146 10 154 8 Q151 20 152 30Z" fill="#2b2b36"/>
    <path d="M12 86 Q50 44 132 50 Q192 54 218 78 Q188 106 122 112 Q50 116 12 86Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M24 92 Q72 114 126 109 Q178 104 208 84 Q170 96 122 98 Q72 100 24 92Z" fill="#fff" opacity=".92"/>
    <ellipse cx="96" cy="60" rx="54" ry="7" fill="#fff" opacity=".45" transform="rotate(-3 96 60)"/>
    <path d="M94 104 Q102 136 80 150 Q74 126 70 106Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M84 138 Q84 146 80 150 Q78 142 77 136Z" fill="#2b2b36"/>
    <path d="M70 70 q-5 10 0 20 M80 70 q-5 10 0 20 M90 71 q-5 10 0 19" fill="none" stroke="#5d7187" stroke-width="3.5" stroke-linecap="round"/>
    ${eye(42, 76, 9, -2)}<path d="M20 92 q16 9 32 2" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`); };

  /* ---------- reef scenery ---------- */
  const CORAL = { pink: ['#ff7ab8', '#ffd0e6'], orange: ['#ff9a3d', '#ffe0b0'], purple: ['#a77bf0', '#e2d2ff'], mint: ['#3fd6a6', '#d0fff0'], red: ['#ff6464', '#ffd0d0'], yellow: ['#ffc928', '#fff3b8'], blue: ['#5fb4ff', '#d6ecff'] };
  A.coralBranch = (c) => { const [a] = CORAL[c] || CORAL.pink; return svg('0 0 130 170', `<ellipse cx="64" cy="162" rx="40" ry="7" fill="#000" opacity=".12"/>${tube('M62 158 V96 M62 118 Q30 108 28 62 M62 106 Q94 96 98 52 M28 84 Q10 74 12 46 M98 74 Q118 64 116 38 M62 96 Q58 54 64 22', 17, a)}`, 'sway2'); };
  A.coralFan = (c) => { const [a, b] = CORAL[c] || CORAL.purple, g = id(); return svg('0 0 170 170', `<defs>${lin(g, b, a)}</defs><ellipse cx="85" cy="163" rx="34" ry="6" fill="#000" opacity=".12"/>
    <path d="M85 160 V120" stroke="${K}" stroke-width="18" stroke-linecap="round"/><path d="M85 160 V120" stroke="${a}" stroke-width="9" stroke-linecap="round"/>
    <path d="M85 128 Q10 110 16 50 Q40 6 85 10 Q130 6 154 50 Q160 110 85 128Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <g fill="none" stroke="${a}" stroke-width="4.5" stroke-linecap="round" opacity=".85"><path d="M85 122 V22 M85 122 Q50 90 36 40 M85 122 Q120 90 134 40 M85 122 Q36 100 24 70 M85 122 Q134 100 146 70 M60 78 Q85 66 110 78 M46 52 Q85 34 124 52"/></g>
    <ellipse cx="58" cy="34" rx="26" ry="8" fill="#fff" opacity=".45" transform="rotate(-24 58 34)"/>`, 'sway2'); };
  A.coralBrain = (c) => { const [a, b] = CORAL[c] || CORAL.orange, g = id(); return svg('0 0 170 120', `<defs>${rad(g, b, a, 0.35, 0.2)}</defs><ellipse cx="85" cy="112" rx="70" ry="7" fill="#000" opacity=".12"/>
    <path d="M12 108 Q6 30 85 22 Q164 30 158 108Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <g fill="none" stroke="${K}" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"><path d="M34 92 q10 -18 24 -6 t24 -4 t22 2 t26 -2 M30 66 q14 -16 28 -4 t26 -6 t24 6 t22 -4 M50 44 q14 -10 26 0 t28 -2 t20 4"/></g>
    <ellipse cx="60" cy="40" rx="30" ry="8" fill="#fff" opacity=".5" transform="rotate(-14 60 40)"/>`); };
  A.coralTube = () => img('art/decor/coral-tube.webp');
  A.anemone = (c) => { const [a, b] = CORAL[c] || CORAL.pink; const ts = []; for (let i = 0; i < 11; i++) { const x = 30 + i * 13, lean = (i - 5) * 7, top = 34 + Math.abs(i - 5) * 6; ts.push(`M${x} 118 Q${x + lean * 0.4} ${80} ${x + lean} ${top}`); }
    return svg('0 0 190 150', `<ellipse cx="95" cy="143" rx="64" ry="7" fill="#000" opacity=".12"/><g class="tent">${tube(ts.join(' '), 11, a)}${ts.map((d) => { const m = d.match(/([\d.-]+) ([\d.-]+)$/); return `<circle cx="${m[1]}" cy="${m[2]}" r="7" fill="${b}" stroke="${K}" stroke-width="3"/>`; }).join('')}</g>
    <path d="M22 140 Q20 104 95 102 Q170 104 168 140Z" fill="${a}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/><path d="M34 120 Q95 104 156 120" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/>`); };
  A.seagrass = (tall) => { const h = tall ? 230 : 150, g = id(); const blades = [[30, -14], [52, 10], [74, -8], [96, 14], [118, -10]].map(([x, l], i) => `<path class="blade b${i}" d="M${x - 9} ${h} Q${x + l - 6} ${h * 0.5} ${x + l * 1.6} ${12 + (i % 2) * 22} Q${x + l + 10} ${h * 0.5} ${x + 9} ${h}Z" fill="url(#${g})" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/>`).join('');
    return svg(`0 0 150 ${h}`, `<defs>${lin(g, '#7be07a', '#1f9d57')}</defs>${blades}`, 'grass'); };
  A.kelp = () => { const g = id(); return svg('0 0 110 300', `<defs>${lin(g, '#b8d84a', '#5c9a2a')}</defs>${tube('M55 296 Q30 230 58 170 Q84 110 52 50 Q44 30 50 12', 9, '#6aa832')}
    ${[[52, 250, -1], [60, 200, 1], [70, 150, -1], [58, 100, 1], [50, 56, -1]].map(([x, y, s]) => `<path d="M${x} ${y} q${s * 40} -24 ${s * 52} 4 q${-s * 28} 12 ${-s * 52} -4z" fill="url(#${g})" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`).join('')}`, 'sway'); };
  A.rock = (big) => { const g = id(); return big
    ? svg('0 0 260 170', `<defs>${lin(g, '#a9b3d6', '#69709c')}</defs><ellipse cx="130" cy="162" rx="110" ry="8" fill="#000" opacity=".14"/><path d="M14 160 Q4 96 52 70 Q70 22 130 20 Q196 16 212 74 Q258 100 246 160Z" fill="url(#${g})" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M40 150 Q60 120 110 128 Q170 118 220 150Z" fill="#4d5480" opacity=".35"/><ellipse cx="104" cy="46" rx="44" ry="10" fill="#fff" opacity=".4" transform="rotate(-10 104 46)"/><circle cx="170" cy="96" r="9" fill="#5a628e" opacity=".5"/><circle cx="74" cy="104" r="6" fill="#5a628e" opacity=".5"/>`)
    : svg('0 0 140 100', `<defs>${lin(g, '#b4bedf', '#7178a4')}</defs><ellipse cx="70" cy="93" rx="56" ry="6" fill="#000" opacity=".14"/><path d="M10 90 Q4 44 44 26 Q84 6 116 34 Q140 58 130 90Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/><ellipse cx="60" cy="34" rx="26" ry="7" fill="#fff" opacity=".42" transform="rotate(-14 60 34)"/>`); };
  A.cave = () => { const g = id(), d = id(); return svg('0 0 520 380', `<defs>${lin(g, '#9aa6d0', '#5a6194')}${rad(d, '#27305e', '#0d1230', 0.5, 0.6)}</defs>
    <path d="M10 372 Q-10 190 90 120 Q130 20 270 16 Q420 10 452 130 Q540 200 508 372Z" fill="url(#${g})" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M110 372 Q96 220 180 170 Q260 130 340 172 Q420 220 404 372Z" fill="url(#${d})" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>
    <path d="M60 360 Q40 250 100 170 Q70 260 96 360Z M420 360 Q470 280 440 190 Q486 270 470 360Z" fill="#4d5480" opacity=".4"/>
    <ellipse cx="220" cy="54" rx="100" ry="14" fill="#fff" opacity=".34" transform="rotate(-6 220 54)"/>
    <circle cx="96" cy="230" r="12" fill="#5a628e" opacity=".5"/><circle cx="440" cy="250" r="16" fill="#5a628e" opacity=".5"/><circle cx="330" cy="80" r="10" fill="#5a628e" opacity=".5"/>`); };
  A.sandMound = () => { const g = id(); return svg('0 0 220 90', `<defs>${lin(g, '#ffe9b8', '#eccb86')}</defs><path d="M6 86 Q30 20 110 16 Q190 20 214 86Z" fill="url(#${g})" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="84" cy="34" rx="30" ry="6" fill="#fff" opacity=".5" transform="rotate(-8 84 34)"/><g fill="#d6b06a"><circle cx="150" cy="60" r="4"/><circle cx="60" cy="66" r="3"/><circle cx="120" cy="72" r="3"/></g>`); };
  A.clam = () => { const g = id(); return `<div class="clam">${svg('0 0 180 150', `<defs>${lin(g, '#ffb3d9', '#e86aa8')}</defs>
    <g class="clam-top"><path d="M16 92 Q10 26 90 22 Q170 26 164 92 Q90 74 16 92Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/><g stroke="#c74d8c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M50 82 Q52 50 66 32 M90 76 V28 M130 82 Q128 50 114 32"/></g><ellipse cx="62" cy="40" rx="24" ry="6" fill="#fff" opacity=".5" transform="rotate(-18 62 40)"/></g>
    <ellipse class="clam-in" cx="90" cy="100" rx="64" ry="20" fill="#7a2e58"/>
    <path d="M16 96 Q90 80 164 96 Q168 140 90 142 Q12 140 16 96Z" fill="url(#${g})" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/><path d="M28 104 Q90 92 152 104" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`)}</div>`; };

  /* ---------- treasures ---------- */
  A.goldenShell = () => { const g = id(); return svg('0 0 120 120', `<defs>${lin(g, '#fff07a', '#f5a800')}</defs><path d="M60 104 L48 104 Q8 78 14 44 Q26 12 60 12 Q94 12 106 44 Q112 78 72 104Z" fill="url(#${g})" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><g stroke="#c98300" stroke-width="4" stroke-linecap="round" fill="none"><path d="M60 100 V20 M54 100 Q32 70 34 26 M66 100 Q88 70 86 26 M50 100 Q18 76 20 46 M70 100 Q102 76 100 46"/></g><path d="M44 100 h32 l6 10 h-44z" fill="#f5a800" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="44" cy="30" rx="16" ry="5" fill="#fff" opacity=".7" transform="rotate(-24 44 30)"/>`); };
  A.pearl = () => { const g = id(); return svg('0 0 100 100', `<defs>${rad(g, '#ffffff', '#c9d6f0', 0.34, 0.28)}</defs><circle cx="50" cy="50" r="38" fill="url(#${g})" stroke="${K}" stroke-width="6"/><path d="M24 62 Q44 88 76 66 Q58 78 24 62Z" fill="#f7b7da" opacity=".5"/><ellipse cx="38" cy="34" rx="12" ry="7" fill="#fff" transform="rotate(-30 38 34)"/>`); };
  A.coin = () => { const g = id(); return svg('0 0 100 100', `<defs>${lin(g, '#ffe46a', '#f5a800')}</defs><circle cx="50" cy="52" r="40" fill="#c98300" stroke="${K}" stroke-width="6"/><circle cx="50" cy="48" r="40" fill="url(#${g})" stroke="${K}" stroke-width="6"/><circle cx="50" cy="48" r="29" fill="none" stroke="#c98300" stroke-width="4"/><path d="M50 28 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2z" fill="#fff6c2" stroke="#c98300" stroke-width="3" stroke-linejoin="round"/><path d="M22 34 Q36 14 58 14" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>`); };
  A.gem = (c) => { const [a, b, d] = c === 'ruby' ? ['#ff8fa8', '#ff3d6e', '#c41c4a'] : ['#8fd0ff', '#3fa8ff', '#1f6fd6']; return svg('0 0 110 110', `<path d="M30 14 H80 L104 44 L55 100 L6 44Z" fill="${b}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M30 14 L42 44 H6Z M80 14 L68 44 H104Z" fill="${a}"/><path d="M42 44 H68 L55 100Z" fill="${a}" opacity=".7"/><path d="M68 44 H104 L55 100Z" fill="${d}" opacity=".65"/><path d="M6 44 H104 M30 14 L42 44 L55 100 M80 14 L68 44 L55 100 M42 44 L55 14 L68 44" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round" opacity=".5"/><path d="M34 22 L42 22 L36 36 L28 36Z" fill="#fff" opacity=".8"/>`); };
  A.spiralShell = () => { const g = id(); return svg('0 0 120 110', `<defs>${lin(g, '#ffd9a6', '#ff9f5a')}</defs><path d="M8 62 Q30 16 76 18 Q112 22 112 56 Q112 92 74 94 Q44 96 8 62Z" fill="url(#${g})" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M76 82 Q98 78 98 56 Q98 36 76 34 Q58 34 56 52 Q56 66 70 66 Q80 66 80 56" fill="none" stroke="#d9703a" stroke-width="5" stroke-linecap="round"/><path d="M26 58 Q40 44 52 40 M34 70 Q44 62 54 62" fill="none" stroke="#d9703a" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="28" rx="20" ry="5" fill="#fff" opacity=".6" transform="rotate(-6 62 28)"/>`); };
  A.rainbowCoral = () => svg('0 0 130 170', `<ellipse cx="64" cy="162" rx="40" ry="7" fill="#000" opacity=".12"/>${tube('M62 158 V96', 17, '#ff7ab8')}${tube('M62 118 Q30 108 28 62 M28 84 Q10 74 12 46', 15, '#ffc928')}${tube('M62 106 Q94 96 98 52 M98 74 Q118 64 116 38', 15, '#3fd6a6')}${tube('M62 96 Q58 54 64 22', 15, '#5fb4ff')}`);
  A.chest = () => img('art/treasures/chest.webp');
  A.compass = () => img('art/treasures/compass.webp');
  A.rubyChest = () => A.gem('ruby');

  /* ---------- puzzle pieces ---------- */
  A.bottle = () => svg('0 0 70 150', `<rect x="24" y="6" width="22" height="16" rx="5" fill="#ff6a00" stroke="${K}" stroke-width="5"/><path d="M26 22 H44 Q46 40 58 52 V132 Q58 144 46 144 H24 Q12 144 12 132 V52 Q24 40 26 22Z" fill="#bfe9ff" fill-opacity=".85" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><rect x="12" y="76" width="46" height="32" fill="#3fa8ff" stroke="${K}" stroke-width="4"/><path d="M22 54 V126" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/>`);
  A.can = () => { const g = id(); return svg('0 0 80 120', `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#f2453d"/><stop offset="1" stop-color="#b3261e"/></linearGradient></defs><rect x="10" y="12" width="60" height="98" rx="10" fill="url(#${g})" stroke="${K}" stroke-width="5.5"/><ellipse cx="40" cy="14" rx="30" ry="8" fill="#d8dee8" stroke="${K}" stroke-width="5"/><ellipse cx="44" cy="14" rx="8" ry="3" fill="#7a8494"/><path d="M12 50 Q40 62 68 50 V76 Q40 88 12 76Z" fill="#fff" opacity=".9"/><path d="M22 28 V100" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>`); };
  A.bag = () => svg('0 0 110 130', `<path d="M30 30 Q26 8 40 10 Q48 12 46 30 M64 30 Q62 12 70 10 Q84 8 80 30" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/><path d="M18 30 H92 Q104 80 96 122 Q74 112 56 124 Q36 112 14 122 Q6 80 18 30Z" fill="#f4f8ff" fill-opacity=".9" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M34 46 Q28 80 34 104 M56 44 V108 M78 46 Q84 80 78 104" fill="none" stroke="#c3d0e6" stroke-width="4" stroke-linecap="round"/>`);
  A.cup = () => svg('0 0 90 130', `<path d="M56 6 L44 40" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M56 6 L44 40" stroke="#ff5fa8" stroke-width="5" stroke-linecap="round"/><path d="M12 36 H78 L68 120 Q66 126 60 126 H30 Q24 126 22 120Z" fill="#fff" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M15 58 H75 L72 86 H18Z" fill="#22c08d"/><rect x="6" y="28" width="78" height="14" rx="6" fill="#e8eef8" stroke="${K}" stroke-width="5"/><path d="M26 50 L32 112" stroke="#dfe8f5" stroke-width="5" stroke-linecap="round"/>`);
  A.basket = () => { const g = id(); return svg('0 0 220 200', `<defs>${lin(g, '#4fe3ae', '#13a876')}</defs><path d="M22 60 H198 L180 182 Q178 194 164 194 H56 Q42 194 40 182Z" fill="url(#${g})" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><rect x="8" y="40" width="204" height="30" rx="14" fill="#6ff0c4" stroke="${K}" stroke-width="7"/><path d="M20 50 H150" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>
    <g fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M88 112 A26 26 0 0 1 134 116"/><path d="M134 144 A26 26 0 0 1 88 148"/></g><path d="M142 104 L138 124 L122 114Z M80 160 L84 140 L100 150Z" fill="#fff"/>
    <path d="M50 84 L58 176" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>`); };
  A.net = () => svg('0 0 300 240', `<g fill="none" stroke="#6b5a3a" stroke-width="5" stroke-linecap="round" opacity=".95">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${10 + i * 46} 14 Q${24 + i * 46} 120 ${6 + i * 46} 228"/>`).join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M8 ${22 + i * 40} Q150 ${44 + i * 40} 292 ${18 + i * 40}"/>`).join('')}</g><g fill="none" stroke="#a89064" stroke-width="2" opacity=".8">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${9 + i * 46} 14 Q${23 + i * 46} 120 ${5 + i * 46} 228"/>`).join('')}</g>`);
  A.knot = () => svg('0 0 80 80', `<circle cx="40" cy="40" r="26" fill="#ffc928" stroke="${K}" stroke-width="6"/><path d="M26 40 q14 -18 28 0 q-14 18 -28 0z" fill="none" stroke="${K}" stroke-width="5"/><ellipse cx="32" cy="28" rx="9" ry="4" fill="#fff" opacity=".8" transform="rotate(-30 32 28)"/>`);
  /* food for the feeding puzzle */
  A.foodSeagrass = () => svg('0 0 110 110', `<g stroke="${K}" stroke-width="5" stroke-linejoin="round"><path d="M24 100 Q20 50 36 16 Q44 52 40 100Z" fill="#5fd06e"/><path d="M46 100 Q44 40 58 8 Q68 44 62 100Z" fill="#3fbf5f"/><path d="M68 100 Q72 54 90 24 Q90 62 84 100Z" fill="#5fd06e"/></g><path d="M14 100 H96" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`);
  A.foodAlgae = () => svg('0 0 110 110', `<path d="M12 96 Q8 56 44 44 Q84 34 100 66 Q106 86 98 96Z" fill="#9aa6d0" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M22 62 Q30 38 52 40 Q60 26 76 36 Q96 40 94 62 Q70 54 54 62 Q38 56 22 62Z" fill="#4cc46a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><g fill="#2f9a4c"><circle cx="40" cy="50" r="3"/><circle cx="62" cy="46" r="3"/><circle cx="80" cy="52" r="3"/></g>`);
  A.foodPlankton = () => svg('0 0 110 110', `<circle cx="55" cy="55" r="44" fill="#d6f3ff" fill-opacity=".7" stroke="${K}" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>${[[36, 40, '#ff9a3d'], [66, 34, '#22c08d'], [78, 60, '#ff5fa8'], [48, 68, '#3fa8ff'], [60, 52, '#ffc928'], [34, 62, '#22c08d'], [68, 78, '#ff9a3d']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="${K}" stroke-width="2.5"/>`).join('')}`);
  A.foodShrimp = () => svg('0 0 110 110', `<path d="M24 60 Q26 28 60 28 Q92 30 90 60 Q88 84 62 86 Q72 76 70 64 Q60 52 44 60 Q34 66 24 60Z" fill="#ffb49a" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M48 30 Q52 44 46 58 M64 28 Q70 42 66 60 M80 36 Q84 50 78 70" fill="none" stroke="#e8765a" stroke-width="3.5" stroke-linecap="round"/><path d="M62 86 l-14 10 M66 86 l-4 14" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M26 52 Q10 36 8 20 M30 48 Q22 30 26 14" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><circle cx="36" cy="48" r="5" fill="#2a1a0c"/>`);
  A.foodClam = () => { const g = id(); return svg('0 0 110 110', `<defs>${lin(g, '#f4ead8', '#c9b392')}</defs><path d="M10 62 Q8 24 55 22 Q102 24 100 62 Q96 92 55 94 Q14 92 10 62Z" fill="url(#${g})" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M12 64 Q55 50 98 64" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><g stroke="#a88f6a" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M34 56 Q36 40 44 30 M55 54 V28 M76 56 Q74 40 66 30"/></g>`); };
  A.foodCrab = () => img('art/fish/crab.webp');
  A.foodFish = () => img('art/fish/reef-fish-orange.webp');

  /* ---------- Baby Mo's explorer sub ---------- */
  const SUBS = { yellow: ['#ffe46a', '#ffa51f', '#ff6a00'], mint: ['#8ff5d2', '#22c08d', '#ffc928'], pink: ['#ffb3d6', '#ff5fa8', '#ffc928'], sky: ['#a6d8ff', '#3fa8ff', '#ffc928'] };
  A.SUBS = SUBS;
  A.sub = (colour) => { const [a, b, c] = SUBS[colour] || SUBS.yellow, g = id(), w = id(); return `<div class="sub-in">
    ${svg('0 0 260 200', `<defs>${lin(g, a, b)}${rad(w, '#eaf8ff', '#9fd8ff', 0.3, 0.25)}</defs>
      <g class="prop"><ellipse cx="22" cy="128" rx="9" ry="34" fill="#dfe6f2" stroke="${K}" stroke-width="5"/></g>
      <rect x="26" y="118" width="26" height="20" rx="6" fill="${c}" stroke="${K}" stroke-width="5.5"/>
      <path d="M96 172 l-14 22 h44 l-6 -22z" fill="${c}" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M66 86 V54" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M66 86 V54" stroke="#dfe6f2" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="48" r="10" fill="#ff5fa8" stroke="${K}" stroke-width="5"/>
      <rect x="44" y="76" width="196" height="104" rx="52" fill="url(#${g})" stroke="${K}" stroke-width="7"/>
      <path d="M58 150 Q142 176 228 150 Q226 172 190 176 H96 Q62 172 58 150Z" fill="#000" opacity=".12"/>
      <path d="M52 128 H232" stroke="${c}" stroke-width="12"/><path d="M52 122 H232 M52 134 H232" stroke="${K}" stroke-width="3" opacity=".55"/>
      <path d="M72 92 Q130 80 196 90" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="8" stroke-linecap="round"/>
      <circle cx="82" cy="152" r="13" fill="url(#${w})" stroke="${K}" stroke-width="5"/>
      <circle cx="196" cy="152" r="15" fill="#22c08d" stroke="${K}" stroke-width="5"/><path d="M196 142 l3 6.4 7 .9 -5.1 4.9 1.3 7 -6.2 -3.4 -6.2 3.4 1.3 -7 -5.1 -4.9 7 -.9z" fill="#fff"/>
      <g class="lampg"><path d="M236 112 h16 q8 0 8 10 v6 q0 10 -8 10 h-16z" fill="#fff6c2" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>`)}
    <div class="dome"><img class="dome-mo" src="art/mo/mo.webp" alt="" draggable="false">${svg('0 0 100 100', `<circle cx="50" cy="50" r="46.5" fill="none" stroke="${K}" stroke-width="5.5"/><path d="M18 40 Q24 18 46 12" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="52" r="3" fill="#fff" opacity=".9"/>`)}</div>
  </div>`; };

  /* ---------- small icons ---------- */
  A.bowl = () => { const g = id(); return svg('0 0 100 100', `<defs>${lin(g, '#bfeaff', '#4fb6ff')}</defs><rect x="22" y="80" width="56" height="12" rx="6" fill="#ffa51f" stroke="${K}" stroke-width="4.5"/><path d="M26 22 Q6 50 26 80 H74 Q94 50 74 22Z" fill="url(#${g})" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M40 60 q10 -12 22 0 q-12 12 -22 0z M62 60 l10 -8 v16z" fill="#ff8a1f" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 78 q6 -18 10 0 M66 78 q4 -14 8 0" fill="none" stroke="#22c08d" stroke-width="5" stroke-linecap="round"/><path d="M28 34 Q22 46 26 60" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/><rect x="24" y="14" width="52" height="12" rx="6" fill="#fff" stroke="${K}" stroke-width="4.5"/>`); };
  A.book = () => svg('0 0 100 100', `<path d="M10 24 Q30 12 50 24 V88 Q30 76 10 88Z" fill="#fff" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M90 24 Q70 12 50 24 V88 Q70 76 90 88Z" fill="#fff6e0" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><path d="M20 38 Q30 32 40 38 M20 52 Q30 46 40 52 M20 66 Q30 60 40 66" fill="none" stroke="#3fa8ff" stroke-width="4.5" stroke-linecap="round"/><path d="M60 50 q8 -12 20 0 q-12 12 -20 0z" fill="#ff8a1f" stroke="${K}" stroke-width="3.5"/><path d="M50 24 V88" stroke="${K}" stroke-width="5"/>`);
  A.lamp = () => svg('0 0 100 100', `<path d="M58 36 L96 18 V82 L58 64Z" fill="#fff6a8" opacity=".9"/><rect x="14" y="30" width="46" height="40" rx="12" fill="#ffa51f" stroke="${K}" stroke-width="5.5"/><rect x="52" y="34" width="14" height="32" rx="6" fill="#fff6c2" stroke="${K}" stroke-width="5"/><path d="M24 30 Q24 16 37 16 Q50 16 50 30" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/><path d="M22 40 H44" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>`);
  A.heart = () => svg('0 0 100 100', `<path d="M50 88 Q8 58 12 32 Q16 12 34 14 Q46 16 50 28 Q54 16 66 14 Q84 12 88 32 Q92 58 50 88Z" fill="#ff5fa8" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="32" cy="30" rx="10" ry="6" fill="#fff" opacity=".7" transform="rotate(-30 32 30)"/>`);
  A.fishIcon = () => img('art/creatures/clownfish.webp');
  A.arrow = (dir) => svg('0 0 100 100', `<g transform="${dir < 0 ? 'translate(100 0) scale(-1 1)' : ''}"><path d="M30 14 L78 50 L30 86 Q22 90 22 80 V20 Q22 10 30 14Z" fill="#fff" stroke="${K}" stroke-width="7" stroke-linejoin="round"/></g>`);
  A.pencil = () => svg('0 0 100 100', `<path d="M18 82 L24 60 L66 18 Q72 12 80 20 Q88 28 82 34 L40 76Z" fill="#ffc928" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M18 82 L24 60 L40 76Z" fill="#ffe9c4" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M60 24 L76 40" stroke="${K}" stroke-width="5"/>`);
  A.trash = () => svg('0 0 100 100', `<path d="M24 34 H76 L70 86 Q69 92 62 92 H38 Q31 92 30 86Z" fill="#ff8a8a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><rect x="16" y="22" width="68" height="14" rx="7" fill="#f2453d" stroke="${K}" stroke-width="6"/><rect x="40" y="10" width="20" height="14" rx="5" fill="#f2453d" stroke="${K}" stroke-width="5"/><path d="M42 48 V78 M58 48 V78" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`);
  A.badge = (inner, col, off) => { const g = id(); const [a, b] = col || ['#ffe46a', '#f5a800']; return `<span class="badge${off ? ' off' : ''}">${svg('0 0 120 140', `<defs>${lin(g, a, b)}</defs><path d="M36 84 L24 134 L46 122 L60 138 L74 122 L96 134 L84 84Z" fill="#ff5fa8" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="56" r="48" fill="url(#${g})" stroke="${K}" stroke-width="6.5"/><circle cx="60" cy="56" r="36" fill="#fff" fill-opacity=".9" stroke="${K}" stroke-width="4"/><path d="M26 38 Q38 16 62 14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round"/>`)}<i>${inner}</i></span>`; };

  /* ---------- world emblems (round portholes on the world map) ---------- */
  const scene = (sky, body) => { const g = id(), c = id(); return svg('0 0 200 200', `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${sky.map((s, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient><clipPath id="${c}"><circle cx="100" cy="100" r="92"/></clipPath></defs><g clip-path="url(#${c})"><rect width="200" height="200" fill="url(#${g})"/><path d="M40 0 L90 0 L40 200 L-30 200Z M120 0 L150 0 L130 200 L80 200Z" fill="#fff" opacity=".14"/>${body}</g>`); };
  A.world = {
    reef: () => scene(['#7fe3ff', '#2f9fff', '#2a62d6'], `<path d="M0 160 Q50 138 100 156 Q150 172 200 150 V200 H0Z" fill="#ffe2a0"/><g transform="translate(8 86) scale(.5)">${tube('M62 158 V96 M62 118 Q30 108 28 62 M62 106 Q94 96 98 52 M28 84 Q10 74 12 46 M62 96 Q58 54 64 22', 17, '#ff7ab8')}</g><g transform="translate(132 96) scale(.46)">${tube('M62 158 V96 M62 118 Q30 108 28 62 M62 106 Q94 96 98 52 M98 74 Q118 64 116 38 M62 96 Q58 54 64 22', 17, '#ff9a3d')}</g><path d="M74 178 Q70 140 100 136 Q130 140 126 178Z" fill="#a77bf0" stroke="${K}" stroke-width="4"/>`),
    kelp: () => scene(['#b8f0c0', '#3fc0a0', '#1c7a78'], `<path d="M0 170 Q60 150 120 168 Q160 178 200 164 V200 H0Z" fill="#7a8f6a"/>${[20, 62, 104, 150, 184].map((x, i) => `<path d="M${x} 200 Q${x - 18} 140 ${x + 6} 96 Q${x + 22} 50 ${x - 4} ${4 + i * 6}" fill="none" stroke="#2f7d3a" stroke-width="${10 - (i % 2) * 3}" stroke-linecap="round"/><path d="M${x + 2} 130 q26 -14 34 4 q-20 8 -34 -4z M${x} 80 q-26 -14 -34 4 q20 8 34 -4z" fill="#6fb53a"/>`).join('')}`),
    open: () => scene(['#9fe0ff', '#3f8fff', '#1b3fb0'], `<circle cx="100" cy="-10" r="60" fill="#fff" opacity=".3"/>${[[30, 70], [150, 50], [60, 150], [170, 130], [110, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity=".5"/>`).join('')}<path d="M0 176 Q100 160 200 176 V200 H0Z" fill="#1a2f8a" opacity=".6"/>`),
    deep: () => scene(['#2a3a8a', '#141a52', '#070a26'], `<path d="M0 170 L30 130 L60 168 L96 120 L130 170 L164 140 L200 172 V200 H0Z" fill="#0b0f33"/>${[[40, 60, '#7ff5ff'], [150, 44, '#ff9af0'], [100, 96, '#a8ff7a'], [170, 110, '#7ff5ff'], [60, 120, '#ffe46a'], [124, 60, '#ff9af0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join('')}`),
    arctic: () => scene(['#e8fbff', '#8fd6ff', '#3f8fd6'], `<path d="M-10 0 H210 V44 L170 70 L140 40 L110 84 L84 46 L50 72 L20 40 L-10 60Z" fill="#fff" stroke="#bfe6ff" stroke-width="4"/><path d="M0 176 Q60 160 110 172 Q160 182 200 166 V200 H0Z" fill="#d6f3ff"/><path d="M130 176 L150 126 L172 150 L186 132 L200 176Z" fill="#fff" stroke="#bfe6ff" stroke-width="4"/>`),
    city: () => scene(['#bff5e6', '#3fb8c8', '#256a9a'], `<path d="M0 172 Q100 156 200 172 V200 H0Z" fill="#e6d2a0"/><g fill="#f4ead0" stroke="${K}" stroke-width="4" stroke-linejoin="round"><rect x="34" y="92" width="20" height="84"/><rect x="26" y="80" width="36" height="14" rx="4"/><rect x="146" y="112" width="20" height="64"/><rect x="138" y="100" width="36" height="14" rx="4"/><path d="M70 176 V130 Q100 92 130 130 V176 H116 V140 Q100 120 84 140 V176Z"/></g><path d="M40 176 q6 -30 12 0" fill="#3fbf5f"/>`),
  };

  /* ---------- backdrop: water, sunbeams and drifting bubbles (shared by every screen) ---------- */
  A.backdrop = (bubbles) => `<div class="rays"><i></i><i></i><i></i><i></i></div><div class="bubbles">${Array.from({ length: bubbles == null ? 12 : bubbles }, (_, i) => `<b style="left:${(i * 37 + 11) % 100}%;--s:${10 + (i * 7) % 22}px;--d:${7 + (i * 3) % 8}s;animation-delay:-${(i * 1.7) % 9}s"></b>`).join('')}</div>`;
  /* far reef silhouette and sand, tiled along the sea floor */
  const uri = (s) => `url('data:image/svg+xml,${encodeURIComponent(s).replace(/'/g, '%27')}')`;
  A.hills = (col, op) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" preserveAspectRatio="none"><path d="M0 300 V210 Q60 120 130 190 Q170 90 260 170 Q300 60 380 150 Q440 200 500 130 Q570 40 640 160 Q700 110 760 180 Q830 110 900 210 V300Z" fill="${col}" opacity="${op}"/></svg>`);
  A.sand = () => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" preserveAspectRatio="none"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset="1" stop-color="#e9c483"/></linearGradient></defs><path d="M0 160 V34 Q80 6 160 28 Q250 52 330 24 Q420 -4 500 26 Q560 44 600 34 V160Z" fill="url(#s)"/><path d="M0 34 Q80 6 160 28 Q250 52 330 24 Q420 -4 500 26 Q560 44 600 34" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6"/><g fill="#d6ad68"><circle cx="70" cy="80" r="4"/><circle cx="210" cy="110" r="5"/><circle cx="350" cy="70" r="4"/><circle cx="470" cy="120" r="5"/><circle cx="540" cy="76" r="3"/><circle cx="140" cy="134" r="3"/></g></svg>`);

  /* ---------- lookups used by data files ---------- */
  A.creature = (c) => (c.art.endsWith('.webp') ? img(c.art) : A[c.art]());
  A.treasure = (t) => A[t.art](t.arg);
  OX.Art = A;
})();
