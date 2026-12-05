/* Journey to Jannah – worlds and levels, as plain data.

   A level is drawn on a grid of 48-pixel tiles, 11 rows tall; the garden floor is the bottom
   two rows. Positions are [column, height], where height is counted in tiles ABOVE the floor
   (1 = standing on the floor, 4 = where a jump just reaches). To add a level, copy one below,
   change the numbers, add its name to js/data/text.js and its id to its world's `levels`.

     w        width in tiles
     gaps     [from, to]            holes in the floor (inclusive columns)
     hills    [column, height]      floor raised by `height` tiles (use several for stairs)
     stumps   [column, height]      tree stumps to jump over
     blocks   [column, height, 'B?S']   a row of blocks: B plain, ? token block, S star block
     plats    [column, height, length]  floating grass platforms (jump up through them)
     tokens   [from, to, height]    a row of Hasanat Tokens ([from, to, height, 'arc'] for an arc)
     stars    [column, height]      free-floating stars (each level has 3 stars in total)
     foes     [column, 'b' | 'o']   Mischief Makers: b = Bloop walks, o = Momoop hops
     flag     column of the checkpoint flag;  goal  column of the garden arch                */
(function () {
  const MJ = window.MJ;
  MJ.TILE = 48; MJ.ROWS = 11; MJ.FLOOR = 9;          // floor row index; its top is at y = 432
  MJ.GY = MJ.FLOOR * MJ.TILE;

  /* The eight worlds. Only worlds with `levels` can be entered. */
  MJ.WORLDS = [
    { id: 1, icon: 'art/garden/v-garden.webp', color: '#22c08d', levels: ['1-1', '1-2', '1-3'] },
    { id: 2, icon: 'art/garden/v-house.webp', color: '#ffa51f' },
    { id: 3, icon: 'art/garden/v-pond.webp', color: '#3fa8ff' },
    { id: 4, icon: 'art/w/tile.webp', color: '#8fd3ff' },
    { id: 5, icon: 'art/garden/deco-plant.webp', color: '#18a05a' },
    { id: 6, icon: 'art/garden/v-palms.webp', color: '#f5b83a' },
    { id: 7, icon: 'art/w/ped-cloud.webp', color: '#9b8cff' },
    { id: 8, icon: 'art/garden/v-fountain.webp', color: '#ff5fa8' },
  ];
  MJ.ORDER = MJ.WORLDS.reduce((a, w) => a.concat(w.levels || []), []);

  /* "Did you know?" cards, one per level. Each names its source so a parent or teacher can
     check it. IMPORTANT: written for this prototype; have them reviewed before release. */
  MJ.FACTS = {
    '1-1': { en: 'Prophet Muhammad (peace be upon him) taught that Allah is gentle and loves gentleness in all things. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa Allah Mahalembut dan menyukai kelembutan dalam segala hal. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    '1-2': { en: 'Prophet Muhammad (peace be upon him) taught that feeding others and greeting people with salam are among the best things to do. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa memberi makan dan mengucapkan salam termasuk amalan yang paling baik. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    '1-3': { en: 'The Qur\'an teaches us to help one another in goodness. (Surah Al-Ma\'idah 5:2)', id: 'Al-Qur\'an mengajarkan kita untuk tolong-menolong dalam kebaikan. (Surah Al-Ma\'idah 5:2)' },
  };

  const stairs = (x, n, dir) => { const a = []; for (let i = 0; i < n; i++) a.push([x + i, dir > 0 ? i + 1 : n - i]); return a; };
  const SCN = [['v-house', 5], ['v-palms', 21], ['v-garden', 36], ['v-well', 53], ['v-swing', 68], ['v-palms', 77], ['v-garden', 95], ['v-fountain', 107], ['v-palms', 121], ['v-house', 130]];

  MJ.LEVELS = {
    /* 1-1: the gentle first level. Every idea appears once, with room to try it. */
    '1-1': {
      world: 1, w: 116, scenery: SCN,
      tips: [[4, 'tMove'], [9, 'tJump'], [13, 'tBlock'], [21, 'tStomp']],
      gaps: [[41, 42], [91, 93]],
      hills: [].concat(stairs(64, 4, 1), stairs(68, 4, -1), stairs(104, 4, 1), [[108, 4], [109, 4]]),
      stumps: [[29, 1], [35, 2]],
      blocks: [[15, 4, '?'], [19, 4, 'B?B?B'], [21, 8, 'S'], [51, 4, 'B?B'], [82, 4, '?B?B?']],
      plats: [[45, 3, 3], [95, 3, 4], [99, 6, 3]],
      tokens: [[9, 12, 1], [31, 33, 1], [40, 43, 3, 'arc'], [45, 47, 4], [56, 59, 1], [65, 70, 6, 'arc'], [74, 78, 1], [90, 94, 3, 'arc'], [95, 98, 4]],
      stars: [[67.5, 8], [100, 7]],
      foes: [[25, 'b'], [32, 'b'], [55, 'b'], [58, 'b'], [77, 'b'], [86, 'b']],
      flag: 61, goal: 113,
    },
    /* 1-2: more gaps and platforms, and Momoop the hopper. */
    '1-2': {
      world: 1, w: 128, scenery: SCN,
      gaps: [[18, 19], [34, 36], [52, 54], [57, 59], [82, 83], [102, 104]],
      hills: [].concat(stairs(26, 3, 1), [[29, 3], [30, 3]], stairs(76, 4, 1), [[80, 4], [81, 4], [84, 4]], stairs(85, 4, -1), stairs(116, 4, 1), [[120, 4], [121, 4]]),
      stumps: [[10, 1], [44, 2], [47, 3], [96, 2]],
      blocks: [[6, 4, '?B?'], [22, 4, 'B?B'], [40, 4, '?'], [41, 8, 'S'], [39, 4, 'B'], [41, 4, 'B'], [64, 4, 'B?B?B'], [66, 8, '?'], [92, 4, '??'], [110, 4, 'B?B']],
      plats: [[33, 3, 2], [51, 3, 2], [55, 4, 2], [60, 3, 2], [103, 3, 2], [70, 3, 3], [73, 6, 3]],
      tokens: [[3, 5, 1], [17, 20, 3, 'arc'], [27, 30, 5], [33, 37, 4, 'arc'], [51, 52, 4], [55, 56, 5], [60, 61, 4], [70, 72, 4], [80, 84, 7, 'arc'], [98, 100, 1], [103, 104, 4], [108, 112, 1]],
      stars: [[74, 7], [104, 6]],
      foes: [[13, 'b'], [42, 'o'], [63, 'b'], [67, 'o'], [90, 'b'], [94, 'o'], [107, 'b'], [113, 'b']],
      flag: 62, goal: 125,
    },
    /* 1-3: the longest garden walk, with big stairs and a last sprint. */
    '1-3': {
      world: 1, w: 140, scenery: SCN,
      gaps: [[14, 15], [30, 32], [48, 49], [54, 56], [78, 80], [98, 100], [118, 120]],
      hills: [].concat(stairs(22, 3, 1), stairs(25, 3, -1), stairs(40, 5, 1), stairs(58, 3, -1), stairs(86, 5, 1), stairs(91, 5, -1), stairs(128, 4, 1), [[132, 4], [133, 4]]),
      stumps: [[36, 1], [66, 2], [70, 3], [74, 2], [108, 2], [112, 3]],
      blocks: [[4, 4, '?'], [8, 4, 'B?B'], [18, 4, '?B?'], [61, 4, 'B?B?'], [62, 8, '?'], [82, 4, '?'], [104, 4, 'B?B'], [105, 8, 'S'], [122, 4, '???']],
      plats: [[29, 3, 2], [33, 4, 2], [46, 5, 2], [50, 4, 3], [54, 3, 2], [98, 3, 2], [101, 4, 2], [117, 3, 2], [120, 4, 2], [45, 8, 2]],
      tokens: [[5, 7, 1], [13, 16, 3, 'arc'], [23, 27, 5, 'arc'], [29, 34, 5, 'arc'], [41, 44, 7], [46, 47, 6], [50, 52, 5], [54, 55, 4], [67, 69, 1], [71, 73, 1], [77, 81, 3, 'arc'], [87, 95, 7, 'arc'], [98, 102, 5, 'arc'], [109, 111, 1], [117, 121, 5, 'arc'], [124, 126, 1]],
      stars: [[45.5, 9], [90.5, 8]],
      foes: [[11, 'b'], [19, 'b'], [37, 'b'], [63, 'b'], [68, 'o'], [83, 'o'], [106, 'b'], [110, 'b'], [124, 'b'], [126, 'b']],
      flag: 76, goal: 137,
    },
  };
})();
