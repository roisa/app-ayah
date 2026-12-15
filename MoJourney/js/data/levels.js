/* Journey to Jannah – worlds and levels, as plain data.

   THE STORY: Baby Mo (or Baby Ais) is walking to the masjid. Every level is one stretch of the
   way, with small challenges in between, and ends at the masjid door.

   A level is drawn on a grid of 48-pixel tiles, 11 rows tall; the floor is the bottom two rows.
   Positions are [column, height], where height is counted in tiles ABOVE the floor
   (1 = standing on the floor, 4 = where a jump just reaches).

     w        width in tiles
     gaps     [from, to]            holes in the floor (inclusive columns)
     hills    [column, height]      floor raised by `height` tiles (use several for stairs)
     stumps   [column, height]      tree stumps to jump over
     blocks   [column, height, 'B?S']   a row of blocks: B plain, ? token block, S star block
     plats    [column, height, length]  floating platforms (jump up through them)
     tokens   [from, to, height]    a row of Hasanat Tokens ([from, to, height, 'arc'] for an arc)
     stars    [column, height]      free-floating stars (each level has 3 stars in total)
     foes     [column, 'b' | 'o']   Mischief Makers: b = Bloop walks, o = Momoop hops
     flag     column of the checkpoint flag;  goal  column of the masjid door
     horses   [column]              a horse waiting to be ridden
     blocks can also hold 'A' (a bow and arrows) or 'C' (the special hat) instead of a token
     swim     { from, to, top }     columns that are under water and the height of the surface
     foes in water: [column, 'j' | 'p', height]   j = jellyfish bobs, p = pufferfish swims to and fro

   World 1 is written by hand below. Worlds 2–8 are BUILT by `build()` from small tested pieces
   ("chunks"), so that all 24 levels exist now; replace any of them with a hand-made level by
   adding it to MJ.LEVELS under the same id (see README).                                     */
(function () {
  const MJ = window.MJ;
  MJ.TILE = 48; MJ.ROWS = 11; MJ.FLOOR = 9;          // floor row index; its top is at y = 432
  MJ.GY = MJ.FLOOR * MJ.TILE;

  /* The eight worlds. Each has its own painted backdrop (art/sky<n>.webp) and road (art/ground<n>.webp).
     sky is the colour above the backdrop, dirt the earth under the road, pit the dark inside a gap;
     plat is the platform picture. */
  MJ.WORLDS = [
    { id: 1, color: '#00aa0c', sky: '#0088fd', dirt: '#ec6607', pit: '#823804', plat: 'plat-grass' },
    { id: 2, color: '#ff6a00', sky: '#0093fd', dirt: '#e86807', pit: '#803904', plat: 'plat-grass' },
    { id: 3, color: '#1a97eb', sky: '#018afd', dirt: '#fdac19', pit: '#8b5f0e', plat: 'plat-grass' },
    { id: 4, color: '#5edffc', sky: '#008bfd', dirt: '#5edffc', pit: '#347b8b', plat: 'plat-cloud' },
    { id: 5, color: '#18a05a', sky: '#58ba39', dirt: '#ae3d0f', pit: '#602208', plat: 'plat-grass' },
    { id: 6, color: '#f5b83a', sky: '#d26f7e', dirt: '#fb7501', pit: '#8a4001', plat: 'plat-grass' },
    { id: 7, color: '#ba94f7', sky: '#488afc', dirt: '#ba94f7', pit: '#665188', plat: 'plat-cloud' },
    { id: 8, color: '#3b3fa8', sky: '#0a177c', dirt: '#94300b', pit: '#511a06', plat: 'plat-grass' },
    /* worlds 9 to 28: rice fields, bamboo river, orchard, old town, volcano, eruption, magma cave, moon, mars, skyland,
       zoo, mine, dinosaur valley, candy land, pirate island, coral reef, toy room, farm, castle, robot city */
    { id: 9, color: '#3fb52a', sky: '#0086fd', dirt: '#f46603', pit: '#863802', plat: 'plat-grass' },
    { id: 10, color: '#16a9b8', sky: '#008afd', dirt: '#a54310', pit: '#5b2509', plat: 'plat-grass' },
    { id: 11, color: '#f08a1c', sky: '#008ffd', dirt: '#d15508', pit: '#732f04', plat: 'plat-grass' },
    { id: 12, color: '#d98a2b', sky: '#ad6bf3', dirt: '#ec5507', pit: '#822f04', plat: 'plat-grass' },
    { id: 13, color: '#7a5a86', sky: '#008bfd', dirt: '#b93603', pit: '#661e02', plat: 'plat-grass', gap: 'lava' },
    { id: 14, color: '#e2541b', sky: '#252ab5', dirt: '#bf2a07', pit: '#691704', plat: 'plat-grass', gap: 'lava' },
    { id: 15, color: '#c2371f', sky: '#a12719', dirt: '#9b1720', pit: '#550d12', plat: 'plat-grass', gap: 'lava' },
    { id: 16, color: '#7d86c9', sky: '#000861', dirt: '#44508f', pit: '#252c4f', plat: 'plat-cloud', gap: 'none' },
    { id: 17, color: '#e2602a', sky: '#bc64c7', dirt: '#a61705', pit: '#5b0d03', plat: 'plat-grass', gap: 'none' },
    { id: 18, color: '#f2b62e', sky: '#00abe4', dirt: '#fdbe29', pit: '#8b6917', plat: 'plat-grass' },
    { id: 19, color: '#31b54a', sky: '#008dfd', dirt: '#f16505', pit: '#853803', plat: 'plat-grass' },
    { id: 20, color: '#8a6a52', sky: '#0189fd', dirt: '#a33e16', pit: '#5a220c', plat: 'plat-grass', gap: 'none' },
    { id: 21, color: '#2fa84a', sky: '#0096fd', dirt: '#df5009', pit: '#7b2c05', plat: 'plat-grass' },
    { id: 22, color: '#ff6fb5', sky: '#4ce8e3', dirt: '#a5350e', pit: '#5b1d08', plat: 'plat-cloud' },
    { id: 23, color: '#c9872f', sky: '#0092fd', dirt: '#fdcb32', pit: '#8b701c', plat: 'plat-grass' },
    { id: 24, color: '#1bb7d6', sky: '#58fbfd', dirt: '#308ebf', pit: '#1a4e69', plat: 'plat-grass' },
    { id: 25, color: '#ff8a3c', sky: '#84c8df', dirt: '#fc972c', pit: '#8b5318', plat: 'plat-cloud', gap: 'none' },
    { id: 26, color: '#d2402f', sky: '#0094fd', dirt: '#bb4907', pit: '#672804', plat: 'plat-grass' },
    { id: 27, color: '#8e97a8', sky: '#0091fd', dirt: '#f26b03', pit: '#853b02', plat: 'plat-grass' },
    { id: 28, color: '#2aa8e0', sky: '#03aadc', dirt: '#3e6da5', pit: '#223c5b', plat: 'plat-cloud', gap: 'none' },
  ];
  /* How hard a world plays. Worlds 1 to 8 climb from 1 to 8; later worlds go round 6, 7, 8 so they stay fair. */
  MJ.tier = (world) => (world <= 8 ? world : 6 + ((world - 9) % 3));
  const PER_WORLD = 3;
  MJ.WORLDS.forEach((w) => { w.levels = []; for (let i = 1; i <= PER_WORLD; i++) w.levels.push(w.id + '-' + i); });
  MJ.ORDER = MJ.WORLDS.reduce((a, w) => a.concat(w.levels), []);

  /* "Did you know?" cards, shown in turn after each level. Each names its source so a parent or
     teacher can check it. IMPORTANT: written for this prototype; have them reviewed before release. */
  MJ.FACTS = [
    { en: 'Prophet Muhammad (peace be upon him) taught that every step we walk to the masjid for prayer is a good deed. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa setiap langkah menuju masjid untuk sholat adalah kebaikan. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    { en: 'Prophet Muhammad (peace be upon him) taught that Allah is gentle and loves gentleness in all things. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa Allah Mahalembut dan menyukai kelembutan dalam segala hal. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    { en: 'Prophet Muhammad (peace be upon him) taught that feeding others and greeting people with salam are among the best things to do. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa memberi makan dan mengucapkan salam termasuk amalan yang paling baik. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    { en: 'The Qur\'an teaches us to help one another in goodness. (Surah Al-Ma\'idah 5:2)', id: 'Al-Qur\'an mengajarkan kita untuk tolong-menolong dalam kebaikan. (Surah Al-Ma\'idah 5:2)' },
    { en: 'Prophet Muhammad (peace be upon him) taught that removing something harmful from the path is charity. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa menyingkirkan gangguan dari jalan adalah sedekah. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
  ];

  const stairs = (x, n, dir) => { const a = []; for (let i = 0; i < n; i++) a.push([x + i, dir > 0 ? i + 1 : n - i]); return a; };

  /* ---------- World 1, written by hand ---------- */
  MJ.LEVELS = {
    /* 1-1: the gentle first level. Every idea appears once, with room to try it. */
    '1-1': {
      world: 1, w: 122,
      tips: [[4, 'tMove'], [9, 'tJump'], [13, 'tBlock'], [23, 'tStomp']],
      bows: [[18, 1.5]],
      gaps: [[41, 42], [91, 93]],
      hills: [].concat(stairs(64, 4, 1), stairs(68, 4, -1), stairs(104, 4, 1), stairs(108, 4, -1)),
      stumps: [[29, 1], [35, 2]],
      blocks: [[15, 4, '?'], [19, 4, 'B?B?B'], [21, 8, 'S'], [51, 4, 'B?B'], [82, 4, '?B?B?']],
      plats: [[45, 3, 3], [95, 3, 4], [99, 6, 3]],
      tokens: [[9, 12, 1], [31, 33, 1], [40, 43, 3, 'arc'], [45, 47, 4], [56, 59, 1], [65, 70, 6, 'arc'], [74, 78, 1], [90, 94, 3, 'arc'], [95, 98, 4], [105, 110, 6, 'arc']],
      stars: [[67.5, 8], [100, 7]],
      foes: [[25, 'b'], [32, 'b'], [55, 'b'], [58, 'b'], [77, 'b'], [86, 'b']],
      flag: 61, goal: 116,
    },
    /* 1-2: more gaps and platforms, and Momoop the hopper. */
    '1-2': {
      world: 1, w: 134,
      gaps: [[18, 19], [34, 36], [52, 54], [57, 59], [82, 83], [102, 104]],
      hills: [].concat(stairs(26, 3, 1), [[29, 3], [30, 3]], stairs(75, 4, 1), [[79, 4], [80, 4], [81, 4], [84, 4], [85, 4]], stairs(86, 4, -1), stairs(116, 4, 1), stairs(120, 4, -1)),
      stumps: [[10, 1], [44, 2], [47, 3], [96, 2]],
      blocks: [[6, 4, '?A?'], [22, 4, 'B?B'], [40, 4, '?'], [41, 8, 'S'], [39, 4, 'B'], [41, 4, 'B'], [64, 4, 'B?B?B'], [66, 8, '?'], [92, 4, '??'], [110, 4, 'B?B']],
      plats: [[33, 3, 2], [51, 3, 2], [55, 4, 2], [60, 3, 2], [103, 3, 2], [70, 3, 3], [73, 6, 3]],
      tokens: [[3, 5, 1], [17, 20, 3, 'arc'], [27, 30, 5], [33, 37, 4, 'arc'], [51, 52, 4], [55, 56, 5], [60, 61, 4], [70, 72, 4], [80, 84, 7, 'arc'], [98, 100, 1], [103, 104, 4], [108, 112, 1]],
      stars: [[74, 7], [104, 6]],
      foes: [[13, 'b'], [42, 'o'], [63, 'b'], [67, 'o'], [90, 'b'], [94, 'o'], [107, 'b'], [113, 'b']],
      flag: 62, goal: 128,
    },
    /* 1-3: the longest garden walk, with big stairs and a last sprint. */
    '1-3': {
      world: 1, w: 146,
      gaps: [[14, 15], [30, 32], [48, 49], [54, 56], [78, 80], [98, 100], [118, 120]],
      hills: [].concat(stairs(22, 3, 1), stairs(25, 3, -1), stairs(40, 5, 1), stairs(58, 3, -1), stairs(86, 5, 1), stairs(91, 5, -1), stairs(128, 4, 1), stairs(132, 4, -1)),
      stumps: [[36, 1], [66, 2], [70, 3], [74, 2], [108, 2], [112, 3]],
      blocks: [[4, 4, 'A'], [8, 4, 'B?B'], [18, 4, '?B?'], [61, 4, 'B?B?'], [62, 8, '?'], [82, 4, '?'], [104, 4, 'B?B'], [105, 8, 'S'], [122, 4, '???']],
      plats: [[29, 3, 2], [33, 4, 2], [46, 5, 2], [50, 4, 3], [54, 3, 2], [98, 3, 2], [101, 4, 2], [117, 3, 2], [120, 4, 2], [45, 8, 2]],
      tokens: [[5, 7, 1], [13, 16, 3, 'arc'], [23, 27, 5, 'arc'], [29, 34, 5, 'arc'], [41, 44, 7], [46, 47, 6], [50, 52, 5], [54, 55, 4], [67, 69, 1], [71, 73, 1], [77, 81, 3, 'arc'], [87, 95, 7, 'arc'], [98, 102, 5, 'arc'], [109, 111, 1], [117, 121, 5, 'arc'], [124, 126, 1]],
      stars: [[45.5, 9], [90.5, 8]],
      foes: [[11, 'b'], [19, 'b'], [37, 'b'], [63, 'b'], [68, 'o'], [83, 'o'], [106, 'b'], [110, 'b'], [124, 'b'], [126, 'b']],
      flag: 76, goal: 140,
    },
  };

  /* ---------- Worlds 2–8, built from tested pieces ----------
     Rules every piece keeps, so the built levels stay fair for small children:
     gaps are 2 or 3 tiles; a gap always has 4 clear tiles before it; no block sits near a gap
     edge or above a stump; no Mischief Maker starts right before or right after a gap. */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* build(world, n, seed) makes a whole level. With `base` (a hand-made level) it adds `extra`
     more pieces after the old masjid place instead, so the hand-made levels grow longer too. */
  function build(world, n, seed, base, extra) {
    const R = rng(seed), tier = MJ.tier(world), d = tier + (n - 1) * 0.4;                    // difficulty grows a little with every level
    const L = base || { world, gaps: [], hills: [], stumps: [], blocks: [], plats: [], tokens: [[3, 5, 1]], stars: [], foes: [], chunks: [] };
    L.rainbows = []; L.bows = L.bows || []; let gangs = 0, bowN = seed;
    /* the bow: sometimes lying in the open (walk into it), sometimes inside a green block */
    const bow = (c) => { if (bowN++ % 3 === 1) L.blocks.push([c, 4, 'A']); else L.bows.push([c, 1.5]); };
    if (!base) bow(8);
    L.flags = base ? [base.flag] : []; L.chunks = L.chunks || [];
    const pick = (a) => a[Math.floor(R() * a.length)], chance = (p) => R() < p;
    const foe = (x) => L.foes.push([x, chance(Math.min(0.5, 0.12 + d * 0.05)) ? 'o' : 'b']);
    const foeP = Math.min(0.97, 0.66 + d * 0.05), tall = d >= 4 ? 5 : d >= 2 ? 4 : 3;
    let x = base ? base.goal - 3 : 7;
    const C = {
      run(star) { L.tokens.push([x + 1, x + 4, 1]); if (!star && chance(foeP)) { foe(x + 5); if (chance(foeP * 0.6)) { foe(x + 8); return 10; } } return 7; },
      /* a little crowd of Mischief Makers on open ground: the best place for arrows */
      /* every second crowd comes with a rainbow star (a shield for a few seconds); from world 2 a Grumble walks at the back */
      gang() { const k = 3 + (d >= 3 ? 1 : 0) + (d >= 6 ? 1 : 0); for (let i = 0; i < k; i++) { if (i === k - 1 && d >= 2) L.foes.push([x + 7 + i * 3, 'g']); else foe(x + 6 + i * 3); } L.tokens.push([x + 1, x + 2, 1]); if (gangs++ % 2 === 0) L.rainbows.push([x + 3, 1.5]); else L.bows.push([x + 3, 1.5]); return 9 + k * 3; },
      blocks(star) {
        const len = pick([3, 3, 5]); let s = ''; for (let i = 0; i < len; i++) s += i % 2 ? '?' : 'B';
        L.blocks.push([x + 2, 4, s]); if (star) L.blocks.push([x + 2 + (len >> 1), 8, 'S']); else if (chance(0.4)) L.blocks.push([x + 2 + (len >> 1), 8, '?']);
        if (chance(foeP)) foe(x + 3 + len); if (d >= 3 && chance(0.6)) { foe(x + 6 + len); return len + 8; } return len + 5;
      },
      stump() { const h = 1 + Math.floor(R() * Math.min(3, 1 + d / 2.5)); L.stumps.push([x + 3, h]); L.tokens.push([x + 2, x + 4, h + 2.6, 'arc']); if (d >= 5 && chance(0.5)) { L.stumps.push([x + 7, Math.max(1, h - 1)]); return 10; } if (chance(foeP * 0.8)) { foe(x + 7); return 9; } return 6; },
      gap() { const g = d >= 2 && chance(0.65) ? 3 : 2; L.gaps.push([x + 4, x + 3 + g]); L.tokens.push([x + 3, x + 4 + g, 3, 'arc']); return 6 + g; },
      gapPlat(star) { L.gaps.push([x + 4, x + 6]); L.plats.push([x + 4, 3, 3]); L.tokens.push([x + 4, x + 6, 4]); if (star) L.stars.push([x + 5.5, 6]); return 9; },
      stairs(star) { const h = 3 + Math.floor(R() * (tall - 2)); stairs(x + 2, h, 1).forEach((p) => L.hills.push(p)); L.hills.push([x + 2 + h, h]); stairs(x + 3 + h, h, -1).forEach((p) => L.hills.push(p)); L.tokens.push([x + 2, x + 2 + 2 * h, h + 2, 'arc']); if (star) L.stars.push([x + 3 + h, h + 4]); return 2 * h + 5; },
      stairGap() { const h = d >= 4 ? 4 : 3, t0 = x + 2 + h; stairs(x + 2, h, 1).forEach((p) => L.hills.push(p)); for (let i = 0; i < 4; i++) L.hills.push([t0 + i, h]); L.gaps.push([t0 + 4, t0 + 5]); for (let i = 6; i < 9; i++) L.hills.push([t0 + i, h]); stairs(t0 + 9, h, -1).forEach((p) => L.hills.push(p)); L.tokens.push([t0 + 3, t0 + 6, h + 3, 'arc']); return 2 * h + 13; },
      plats(star) { L.plats.push([x + 2, 3, 3], [x + 6, 6, 3]); L.tokens.push([x + 2, x + 4, 4], [x + 6, x + 8, 7]); if (star) L.stars.push([x + 8, 8.4]); if (chance(foeP * 0.85)) foe(x + 9); return 11; },
      islands() { L.gaps.push([x + 4, x + 5], [x + 12, x + 13]); L.tokens.push([x + 3, x + 6, 3, 'arc'], [x + 7, x + 10, 1], [x + 11, x + 14, 3, 'arc']); return 16; },   // the island is 6 tiles: safe to land on even from a horse's long jump
    };
    const plain = ['run', 'run', 'gang', 'gang', 'blocks', 'blocks', 'stump', 'stairs', 'plats', 'gap', 'gapPlat'].concat(d >= 2 ? ['gap', 'stairGap'] : [], d >= 3 ? ['islands', 'stump'] : [], d >= 5 ? ['islands', 'stairGap', 'gap'] : []);
    const afterGap = ['stump', 'stairs', 'plats'], isGap = { gap: 1, gapPlat: 1, stairGap: 1, islands: 1 }, starry = ['blocks', 'stairs', 'plats', 'gapPlat'];
    const count = extra || Math.round((8 + Math.ceil(tier / 2) + n) * 2.5), starAt = base ? [] : [Math.floor(count * 0.2), Math.floor(count * 0.5), Math.floor(count * 0.8)];
    const flagAt = base ? [0, Math.floor(count / 3), Math.floor(count * 2 / 3)] : [Math.floor(count / 4), Math.floor(count / 2), Math.floor(count * 3 / 4)];      // a flag every quarter of the way, each with a bow block beside it and a crowd to shoot right after
    let afterFlag = false;
    let prev = 'run';
    for (let i = 0; i < count; i++) {
      if (flagAt.includes(i)) { L.flags.push(x + 1); bow(x + 4); x += 8; prev = 'run'; afterFlag = true; }
      const star = starAt.includes(i);
      let k = star ? starry[(seed + i) % starry.length] : pick(isGap[prev] ? afterGap : plain);
      if (isGap[prev] && k === 'gapPlat') k = 'plats';
      if (k === prev && !star) k = isGap[k] ? 'stump' : k === 'run' ? 'blocks' : 'run';
      if (isGap[prev] && (k === 'run' || k === 'blocks' || k === 'gang')) k = star ? 'plats' : 'stump';
      if (afterFlag && !star) k = 'gang'; afterFlag = false;
      L.chunks.push([x, k]); x += C[k](star); prev = k;
    }
    L.tokens.push([x + 1, x + 4, 1]); L.goal = x + 8; L.w = x + 14; L.flag = L.flags[0];
    return L;
  }

  /* ---------- the three skills: riding, archery (and the hat), swimming ----------
     powerUps() adds a horse and a weapon block to a built level WITHOUT changing its layout
     (it uses its own random numbers), so the tested layouts stay as they are. */
  function powerUps(L, id, seed) {
    const R = rng(seed * 7 + 1), [world, n] = id.split('-').map(Number);
    L.horses = []; L.tips = L.tips || [];
    const runs = L.chunks.filter((c) => c[1] === 'run' || c[1] === 'stump');
    if (id === '2-1') { L.horses.push(5); L.tips.push([2, 'tHorse']); }
    else if (runs.length && R() < 0.85) L.horses.push(runs[Math.floor(R() * runs.length)][0] + 1);
    if (world >= 3 && world % 2) {                       // the special hat: one surprise block in the odd worlds
      const rows = L.blocks.filter((b) => b[1] === 4 && b[2].includes('?') && b[2].length > 1), row = rows[Math.floor(rows.length / 2)];
      if (row) { row[2] = row[2].replace('?', 'C'); if (n === 1 && world === 3) L.tips.push([row[0] - 3, 'tHat']); }
    }
    return L;
  }

  /* A swimming level: a shore, a stretch of sea or river to swim across, and the far shore with
     the masjid. Under water the jump button is a swimming stroke. Sea animals are not Mischief
     Makers: they cannot be bopped or shot, only swum around. Every obstacle leaves a free lane. */
  function buildSwim(world, n, seed) {
    const R = rng(seed), PL = 5, L = { world, gaps: [], hills: [], stumps: [], blocks: [], plats: [], tokens: [[3, 6, PL + 1]], stars: [], foes: [], horses: [], tips: [[6, 'tSwim']], chunks: [] };
    for (let c = 0; c < 10; c++) L.hills.push([c, PL]);
    const pick = (a) => a[Math.floor(R() * a.length)], count = 23 + n, kinds = ['coral', 'rocks', 'jelly', 'puffer', 'jelly', 'wave'];
    L.flags = [];
    let x = 12, prev = '';
    for (let i = 0; i < count; i++) {
      if (i === Math.floor(count / 4) || i === Math.floor(count / 2) || i === Math.floor(count * 3 / 4)) { L.flags.push(x + 1); x += 3; }
      const forced = i === 0 ? 'wave' : i === 2 ? 'coral' : i === Math.floor(count * 0.55) ? 'rocks' : i === count - 2 ? 'wave' : null;
      let k = forced || pick(kinds); if (!forced && k === prev) k = kinds[(kinds.indexOf(k) + 1) % kinds.length];
      L.chunks.push([x, k]);
      if (k === 'coral') { const h = 1 + Math.floor(R() * 2); L.stumps.push([x + 3, h]); L.tokens.push([x + 1, x + 5, h + 1.6, 'arc']); if (i === 2) L.stars.push([x + 6, 1]); }
      else if (k === 'rocks') { const star = i === Math.floor(count * 0.55); L.blocks.push([x + 2, 4, star ? 'BSB' : pick(['BB', 'B?B', '?B?'])]); L.tokens.push([x + 2, x + 4, 2]); }
      else if (k === 'jelly') { L.foes.push([x + 3, 'j', 1.6]); L.tokens.push([x + 2, x + 4, 4]); }
      else if (k === 'puffer') { L.foes.push([x + 3, 'p', 3.6]); L.tokens.push([x + 1, x + 5, 1]); }
      else { for (let j = 0; j < 6; j++) L.tokens.push([x + j, x + j, 2.4 + Math.sin(j * 1.1) * 1.2]); if (i === count - 2) L.stars.push([x + 4, 4.1]); }
      x += 7; prev = k;
    }
    const E = x + 1; stairs(E, PL, 1).forEach((p) => L.hills.push(p));
    for (let c = E + PL; c < E + PL + 16; c++) L.hills.push([c, PL]);
    L.swim = { from: 10, to: E + PL - 1, top: PL - 0.45 }; L.goal = E + PL + 8; L.w = E + PL + 15; L.flag = L.flags[0];
    return L;
  }
  const SWIM = { '3-2': 1, '5-2': 1, '10-2': 1, '23-2': 1, '24-1': 1, '24-2': 1, '24-3': 1 };          // the sea in the Shore world, the river in the Forest world

  /* one fixed seed per level, so a level is the same every time it is played (change a seed to
     get a different level; every seed below was played through by the test bot) */
  const SEEDS = { '2-1': 21, '2-2': 122, '2-3': 23, '3-1': 31, '3-2': 132, '3-3': 33, '4-1': 41, '4-2': 42, '4-3': 43, '5-1': 51, '5-2': 52, '5-3': 53, '6-1': 61, '6-2': 62, '6-3': 63, '7-1': 71, '7-2': 72, '7-3': 73, '8-1': 81, '8-2': 82, '8-3': 83 };
  SEEDS['10-2'] = 302; SEEDS['24-1'] = 341;
  for (let w = 9; w <= MJ.WORLDS.length; w++) for (let n = 1; n <= PER_WORLD; n++) if (!SEEDS[w + '-' + n]) SEEDS[w + '-' + n] = w * 10 + n;
  MJ.SEEDS = SEEDS; MJ.buildLevel = build;
  MJ.buildAny = (id, seed) => { const [w, n] = id.split('-').map(Number), L = SWIM[id] ? buildSwim(w, n, seed) : powerUps(build(w, n, seed), id, seed); L.tier = MJ.tier(w); return L; };
  /* the hand-made garden levels get a second half built from the same pieces */
  const TAIL = { '1-1': [14, 11], '1-2': [16, 12], '1-3': [18, 13] };
  MJ.TAIL = TAIL; MJ.HAND = {}; for (const id in TAIL) MJ.HAND[id] = JSON.stringify(MJ.LEVELS[id]);
  MJ.buildAny = ((old) => (id, seed) => (TAIL[id] ? build(1, +id.split('-')[1], seed, JSON.parse(MJ.HAND[id]), TAIL[id][0]) : old(id, seed)))(MJ.buildAny);
  for (const id in TAIL) MJ.LEVELS[id] = MJ.buildAny(id, TAIL[id][1]);
  for (const id in SEEDS) if (!MJ.LEVELS[id]) MJ.LEVELS[id] = MJ.buildAny(id, SEEDS[id]);
})();
