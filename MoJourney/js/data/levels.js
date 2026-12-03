/* Journey to Jannah – worlds, levels, badges, good deeds and the garden, as plain data.
   A level is a list of things at world positions; js/game/level.js builds any level from it.
   Ground is at y = 440 (MJ.GY). x grows to the right, y grows downwards. */
(function () {
  const MJ = window.MJ;
  MJ.GY = 440;

  /* The eight worlds. Only worlds with `levels` can be entered. */
  MJ.WORLDS = [
    { id: 1, icon: 'art/garden/v-garden.webp', color: '#22c08d', levels: ['1-1', '1-2', '1-3', '1-4', '1-5'] },
    { id: 2, icon: 'art/garden/v-house.webp', color: '#ffa51f' },
    { id: 3, icon: 'art/garden/v-pond.webp', color: '#3fa8ff' },
    { id: 4, icon: 'art/w/tile.webp', color: '#8fd3ff' },
    { id: 5, icon: 'art/garden/deco-plant.webp', color: '#18a05a' },
    { id: 6, icon: 'art/garden/v-palms.webp', color: '#f5b83a' },
    { id: 7, icon: 'art/w/ped-cloud.webp', color: '#9b8cff' },
    { id: 8, icon: 'art/garden/v-fountain.webp', color: '#ff5fa8' },
  ];

  /* Good-deed missions. `grows` is what appears in the Garden of Good Deeds the first time. */
  MJ.DEEDS = {
    help: { badge: 'kind', grows: ['flowers', 'kiki'], reward: 10, icon: 'art/w/basket.webp' },
    share: { badge: 'share', grows: ['palms', 'bloop'], reward: 5, icon: 'art/w/strawberry.webp' },
    team: { badge: 'friend', grows: ['lights'], reward: 5, icon: 'art/w/crescent.webp' },
  };
  MJ.DEED_ORDER = ['help', 'share', 'team'];

  /* Eight badges; three can be earned in World 1, level 1. */
  MJ.BADGES = [
    { id: 'kind', color: '#ff5fa8', icon: 'art/w/heart.webp' },
    { id: 'share', color: '#ffa51f', icon: 'art/w/strawberry.webp' },
    { id: 'friend', color: '#22c08d', icon: 'art/w/crescent.webp' },
    { id: 'patience', color: '#3fa8ff', icon: 'art/garden/v-pond.webp', later: true },
    { id: 'honest', color: '#f5b83a', icon: 'art/w/basket.webp', later: true },
    { id: 'grateful', color: '#8fd3ff', icon: 'art/garden/deco-plant.webp', later: true },
    { id: 'courage', color: '#9b8cff', icon: 'art/w/star.webp', later: true },
    { id: 'compassion', color: '#18a05a', icon: 'art/w/rabbit.webp', later: true },
  ];

  /* Garden of Good Deeds. Positions are fractions of the garden picture (x, y of the item's foot).
     `grown` items appear by themselves when their good deed has been completed once.
     `decor` items are bought with Hasanat Tokens and can be put away again. */
  MJ.GARDEN = {
    grown: [
      { id: 'flowers', deed: 'help', img: 'art/garden/v-garden.webp', spots: [[0.2, 0.85, 0.15], [0.5, 0.855, 0.15], [0.8, 0.85, 0.15]] },
      { id: 'kiki', deed: 'help', img: 'art/w/rabbit.webp', spots: [[0.345, 0.865, 0.075]], hop: true },
      { id: 'palms', deed: 'share', img: 'art/garden/v-palms.webp', spots: [[0.085, 0.8, 0.19], [0.915, 0.8, 0.19]] },
      { id: 'bloop', deed: 'share', img: 'art/w/blob-blue.webp', spots: [[0.655, 0.865, 0.07]], hop: true, face: true },
      { id: 'lights', deed: 'team', img: 'art/garden/v-lights.webp', spots: [[0.5, 0.2, 0.7]] },
    ],
    later: [{ id: 'river', deed: 'clean' }, { id: 'fountainOn', deed: 'honest' }, { id: 'animals', deed: 'animals' }, { id: 'tree', deed: 'forgive' }],
    decor: [
      { id: 'plant', cost: 8, img: 'art/garden/deco-plant.webp', at: [0.61, 0.82, 0.055] },
      { id: 'lantern', cost: 10, img: 'art/garden/lantern.webp', at: [0.395, 0.82, 0.045] },
      { id: 'duck', cost: 12, img: 'art/garden/duckling.webp', at: [0.745, 0.87, 0.06], hop: true },
      { id: 'well', cost: 20, img: 'art/garden/v-well.webp', at: [0.29, 0.805, 0.11] },
      { id: 'pond', cost: 25, img: 'art/garden/v-pond.webp', at: [0.7, 0.8, 0.17] },
      { id: 'fountain', cost: 30, img: 'art/garden/v-fountain.webp', at: [0.5, 0.79, 0.17] },
      { id: 'swing', cost: 40, img: 'art/garden/v-swing.webp', at: [0.175, 0.795, 0.15] },
      { id: 'house', cost: 50, img: 'art/garden/v-house.webp', at: [0.83, 0.79, 0.15] },
    ],
  };

  /* "Did you know?" cards. Each names its source so a parent or teacher can check it.
     IMPORTANT: written for this prototype; have them reviewed before release (see README). */
  MJ.FACTS = {
    help: { en: 'Prophet Muhammad (peace be upon him) taught that Allah is gentle and loves gentleness in all things. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa Allah Mahalembut dan menyukai kelembutan dalam segala hal. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    share: { en: 'Prophet Muhammad (peace be upon him) taught that feeding others and greeting people with salam are among the best things to do. (Hadith, Sahih al-Bukhari and Sahih Muslim)', id: 'Rasulullah shallallahu \'alaihi wa sallam mengajarkan bahwa memberi makan dan mengucapkan salam termasuk amalan yang paling baik. (Hadits, Shahih al-Bukhari dan Shahih Muslim)' },
    team: { en: 'The Qur\'an teaches us to help one another in goodness. (Surah Al-Ma\'idah 5:2)', id: 'Al-Qur\'an mengajarkan kita untuk tolong-menolong dalam kebaikan. (Surah Al-Ma\'idah 5:2)' },
  };

  /* ---------- World 1, level 1: The Welcome Garden ---------- */
  const line = (x1, x2, y, step) => { const a = []; for (let x = x1; x <= x2; x += step || 50) a.push([x, y]); return a; };
  MJ.LEVELS = {
    '1-1': {
      world: 1, w: 6300, start: 120,
      ground: [[-200, 760], [880, 3900], [4480, 6500]],            // stretches of garden floor; the gaps are water
      plats: [                                                      // floating grass platforms (can be jumped through from below)
        { x: 1230, y: 200, w: 270 }, { x: 990, y: 322, w: 120, hidden: 's1' },
        { x: 1590, y: 345, w: 120, hidden: 'm1' }, { x: 1730, y: 255, w: 130, hidden: 'm1' },
        { x: 2020, y: 345, w: 130 }, { x: 2180, y: 260, w: 150 },
        { x: 2700, y: 350, w: 120, hidden: 'm2' },
        { x: 3010, y: 200, w: 290 }, { x: 2870, y: 322, w: 110, hidden: 's2' },
        { x: 3360, y: 350, w: 130 },
        { x: 4840, y: 200, w: 270 }, { x: 4610, y: 322, w: 120, hidden: 's3' },
        { x: 5620, y: 340, w: 130 },
      ],
      pads: [1170, 2990, 4780],                                     // star pads: Baby Mo bounces high (Baby Ais uses the hidden moon steps beside them)
      blocks: { x: 2440, n: 5 },                                    // a wall of star blocks: Baby Mo's Star Dash breaks it
      posts: [{ x: 3860, id: 'br', bridge: [{ x: 3915, w: 175 }, { x: 4105, w: 175 }, { x: 4295, w: 180 }] }],   // Moon Bridge
      plates: [{ kind: 'mo', x: 4975, y: 200 }, { kind: 'ais', x: 5240, y: 440 }],
      gate: { x: 5400 },
      flag: 3800, exit: 6040,
      signs: [
        { x: 300, t: 'tMove' }, { x: 640, t: 'tJump' }, { x: 1050, t: 'tStar', who: 'mo' }, { x: 1520, t: 'tMoon', who: 'ais' },
        { x: 2340, t: 'tBlocks', who: 'mo' }, { x: 3740, t: 'tBridge', who: 'ais' }, { x: 4620, t: 'tBoth' },
      ],
      kiki: 2640,
      apples: [[1900, 400], [2255, 212], [3090, 152], [2760, 300, 'm2'], 'bloop'],
      berry: [3425, 302],
      bloop: { x1: 3520, x2: 3740 },
      stars: [[1365, 140], [3225, 140], [4885, 140]],
      cres: [[1795, 195, 'm1'], [4200, 330, 'br'], [5685, 285]],
      tokens: [].concat(
        line(400, 600, 395), [[730, 365], [785, 330], [850, 330], [905, 365]], line(960, 1060, 395),
        line(1270, 1320, 160), line(1420, 1470, 160),
        [[1650, 300, 'm1'], [1700, 215, 'm1']],
        line(1960, 2000, 395, 40), line(2055, 2115, 305, 30), line(2200, 2230, 215, 30),
        line(2520, 2580, 395, 30), line(2700, 2860, 395, 40),
        line(3050, 3050, 155), line(3140, 3190, 155),
        line(3560, 3720, 395, 40),
        [[3960, 395, 'br'], [4020, 370, 'br'], [4080, 395, 'br'], [4320, 395, 'br'], [4380, 370, 'br'], [4440, 395, 'br']],
        line(4520, 4680, 395, 40), line(4930, 4930, 155), line(5030, 5080, 155),
        line(5120, 5200, 395, 40), line(5500, 5600, 395), line(5650, 5720, 240, 35), line(5780, 5980, 395)
      ),
      /* mid-ground scenery: [picture, x, width] */
      scenery: [['v-house', 250, 230], ['v-palms', 1000, 200], ['v-garden', 1700, 190], ['v-well', 2550, 170], ['v-swing', 3250, 230], ['v-palms', 3650, 190],
        ['v-garden', 4560, 180], ['v-fountain', 5150, 210], ['v-palms', 5800, 200], ['v-house', 6180, 220]],
    },
  };
})();
