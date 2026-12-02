/* Mo Ocean Explorer – worlds, the reef map, treasures, badges, aquarium pieces and explorer levels.
   Everything the game offers is listed here as data; screens only read these lists. */
(function () {
  const OX = window.OX;

  /* ---------- ocean worlds ----------
     ready: the world can be played.  need: animals to discover (in total) before it opens.
     To add a world: write its map (like OX.MAPS.reef below), add its animals to creatures.js,
     set ready: true. */
  OX.WORLDS = [
    { id: 'reef', ready: true, need: 0, a: '#4fd0ff', b: '#2a7bea', preview: ['art/creatures/clownfish.webp', 'art/creatures/green-sea-turtle.webp', 'art/creatures/seahorse.webp'],
      name: { en: 'Tropical Coral Reef', id: 'Terumbu Karang Tropis' }, tag: { en: 'Sunny water and coral gardens', id: 'Air yang cerah dan taman karang' },
      learn: { en: 'Coral reefs are busy homes. Fish, turtles and crabs all live here together.', id: 'Terumbu karang adalah rumah yang ramai. Ikan, penyu, dan kepiting hidup bersama di sini.' } },
    { id: 'kelp', ready: false, need: 8, a: '#5fe0a8', b: '#1f9a8a', preview: ['art/fish/sea-lion.webp', 'art/fish/pufferfish.webp'],
      name: { en: 'Kelp Forest', id: 'Hutan Kelp' }, tag: { en: 'A tall forest under the sea', id: 'Hutan tinggi di bawah laut' } },
    { id: 'open', ready: false, need: 18, a: '#6fb8ff', b: '#2a52d6', preview: ['art/fish/whale.webp', 'art/fish/dolphin.webp', 'art/fish/manta-ray.webp'],
      name: { en: 'Open Ocean', id: 'Samudra Luas' }, tag: { en: 'Home of the ocean giants', id: 'Rumah para raksasa laut' } },
    { id: 'deep', ready: false, need: 28, a: '#5a6ad6', b: '#1a1f6a', preview: [],
      name: { en: 'Deep Ocean', id: 'Laut Dalam' }, tag: { en: 'Where animals glow in the dark', id: 'Tempat hewan bercahaya dalam gelap' } },
    { id: 'arctic', ready: false, need: 38, a: '#bfeaff', b: '#5fa8e6', preview: [],
      name: { en: 'Arctic Ocean', id: 'Samudra Arktik' }, tag: { en: 'Icy water and blue caves', id: 'Air sedingin es dan gua biru' } },
    { id: 'city', ready: false, need: 48, a: '#7fe6d0', b: '#2a8ab0', preview: [],
      name: { en: 'Lost Sunken City', id: 'Kota yang Tenggelam' }, tag: { en: 'Old ruins and sunken ships', id: 'Reruntuhan tua dan kapal karam' } },
  ];
  OX.world = (id) => OX.WORLDS.find((w) => w.id === id);

  /* Store access. Nothing is sold yet: every ready world is open.
     When purchases are added (through the App Store / Google Play, from the parent area only):
     set premium from the store receipt and keep FREE as the worlds anyone can play.
     The children's screens never show a price or a buy button. */
  OX.Access = { FREE: ['reef'], premium: true, canEnter(id) { return this.premium || this.FREE.includes(id); } };

  /* ---------- the reef map ----------
     The sea is 1000 units tall and W units long; x runs left to right, y runs down from the surface.
     spots are the things a child can find. Scenery is scattered around them by explore.js. */
  OX.MAPS = {
    reef: {
      W: 5600, floor: 892,
      spots: [
        { type: 'treasure', id: 'goldshell', x: 330, mode: 'sand' },
        { type: 'creature', id: 'seahorse', x: 620, y: 730, mode: 'cling' },
        { type: 'creature', id: 'starfish', x: 960, y: 800, mode: 'sit' },
        { type: 'creature', id: 'clownfish', x: 1300, y: 760, mode: 'peek' },
        { type: 'treasure', id: 'coin', x: 1560, mode: 'rock' },
        { type: 'creature', id: 'bluetang', x: 1700, y: 420, mode: 'school', range: [1150, 2350] },
        { type: 'puzzle', id: 'clean', x: 1960, y: 610 },
        { type: 'creature', id: 'jellyfish', x: 2260, y: 320, mode: 'float' },
        { type: 'creature', id: 'hermitcrab', x: 2540, y: 846, mode: 'shell' },
        { type: 'treasure', id: 'pearl', x: 2800, mode: 'clam' },
        { type: 'puzzle', id: 'turtle', x: 3120, y: 600 },
        { type: 'creature', id: 'turtle', x: 3120, y: 470, mode: 'rescued', range: [2500, 3900] },
        { type: 'treasure', id: 'spiral', x: 3420, mode: 'grass' },
        { type: 'creature', id: 'stingray', x: 3700, y: 850, mode: 'buried' },
        { type: 'puzzle', id: 'feed', x: 3980, y: 610 },
        { type: 'creature', id: 'octopus', x: 4420, y: 800, mode: 'cave' },
        { type: 'treasure', id: 'gem', x: 4560, mode: 'cave' },
        { type: 'treasure', id: 'chest', x: 4960, mode: 'chest' },
        { type: 'creature', id: 'reefshark', x: 5150, y: 330, mode: 'cruise', range: [4750, 5450] },
      ],
      cave: { x: 4480, w: 640 },
    },
  };

  /* ---------- treasures ----------  rarity: common | uncommon | rare | legendary
     from: hidden (found in the sea) | puzzle:<id> | world:<id> (finishing the world) */
  OX.TREASURES = [
    { id: 'goldshell', world: 'reef', rarity: 'common', art: 'goldenShell', from: 'hidden', name: { en: 'Golden Shell', id: 'Kerang Emas' } },
    { id: 'coin', world: 'reef', rarity: 'common', art: 'coin', from: 'hidden', name: { en: 'Old Coin', id: 'Koin Kuno' } },
    { id: 'spiral', world: 'reef', rarity: 'common', art: 'spiralShell', from: 'hidden', name: { en: 'Spiral Shell', id: 'Kerang Spiral' } },
    { id: 'pearl', world: 'reef', rarity: 'uncommon', art: 'pearl', from: 'hidden', name: { en: 'Shining Pearl', id: 'Mutiara Berkilau' } },
    { id: 'rainbow', world: 'reef', rarity: 'uncommon', art: 'rainbowCoral', from: 'puzzle:clean', name: { en: 'Rainbow Coral', id: 'Karang Pelangi' } },
    { id: 'gem', world: 'reef', rarity: 'rare', art: 'gem', from: 'hidden', name: { en: 'Sea-Blue Gem', id: 'Permata Biru Laut' } },
    { id: 'chest', world: 'reef', rarity: 'rare', art: 'chest', from: 'hidden', name: { en: 'Explorer\'s Chest', id: 'Peti Penjelajah' } },
    { id: 'compass', world: 'reef', rarity: 'legendary', art: 'compass', from: 'world:reef', name: { en: 'Golden Compass', id: 'Kompas Emas' } },
  ];
  OX.treasure = (id) => OX.TREASURES.find((t) => t.id === id);

  /* ---------- badges ----------  test(save) says whether the badge is earned */
  const n = (o) => Object.keys(o).length;
  const reefAnimals = () => OX.CREATURES.filter((c) => c.world === 'reef');
  OX.BADGES = [
    { id: 'first', icon: 'art/creatures/clownfish.webp', test: (s) => n(s.found) >= 1, name: { en: 'First Discovery', id: 'Penemuan Pertama' }, how: { en: 'Discover your first sea animal', id: 'Temukan hewan laut pertamamu' } },
    { id: 'coral', icon: 'art/decor/coral-tube.webp', test: (s) => n(s.found) >= 5, name: { en: 'Coral Explorer', id: 'Penjelajah Karang' }, how: { en: 'Discover 5 reef animals', id: 'Temukan 5 hewan terumbu karang' } },
    { id: 'turtle', icon: 'art/creatures/green-sea-turtle.webp', test: (s) => !!s.puzzles.turtle, name: { en: 'Turtle Friend', id: 'Sahabat Penyu' }, how: { en: 'Help the sea turtle out of the net', id: 'Bantu penyu lepas dari jaring' } },
    { id: 'protector', icon: 'art:basket', test: (s) => !!s.puzzles.clean, name: { en: 'Ocean Protector', id: 'Penjaga Laut' }, how: { en: 'Clean up the reef', id: 'Bersihkan terumbu karang' } },
    { id: 'helper', icon: 'art:foodSeagrass', test: (s) => !!s.puzzles.feed, name: { en: 'Kind Helper', id: 'Penolong yang Baik' }, how: { en: 'Find the right food for every animal', id: 'Temukan makanan yang tepat untuk setiap hewan' } },
    { id: 'hunter', icon: 'art/treasures/chest.webp', test: (s) => OX.TREASURES.filter((t) => t.from === 'hidden').every((t) => s.treasures[t.id]), name: { en: 'Treasure Hunter', id: 'Pemburu Harta' }, how: { en: 'Find every hidden treasure on the reef', id: 'Temukan semua harta tersembunyi di terumbu karang' } },
    { id: 'biologist', icon: 'art/ui/binoculars.webp', test: (s) => reefAnimals().every((c) => s.found[c.id]), name: { en: 'Master Marine Biologist', id: 'Ahli Biologi Laut' }, how: { en: 'Discover all 10 reef animals', id: 'Temukan 10 hewan terumbu karang' } },
    { id: 'whale', icon: 'art/fish/whale.webp', test: () => false, soon: true, name: { en: 'Whale Watcher', id: 'Pengamat Paus' }, how: { en: 'Waiting in the Open Ocean', id: 'Menunggu di Samudra Luas' } },
    { id: 'deep', icon: 'art:lamp', test: () => false, soon: true, name: { en: 'Deep Sea Explorer', id: 'Penjelajah Laut Dalam' }, how: { en: 'Waiting in the Deep Ocean', id: 'Menunggu di Laut Dalam' } },
  ];

  /* ---------- explorer levels ----------  xp: 20 per new animal, 10 per treasure, 30 per puzzle, 50 for a finished world */
  OX.XP = { creature: 20, treasure: 10, puzzle: 30, world: 50 };
  OX.LEVELS = [
    { xp: 0, title: { en: 'Little Diver', id: 'Penyelam Cilik' } },
    { xp: 40, gift: ['lamp'], title: { en: 'Reef Scout', id: 'Pengintai Karang' } },
    { xp: 120, gift: ['sub:mint'], title: { en: 'Coral Friend', id: 'Sahabat Karang' } },
    { xp: 220, gift: ['bg:lagoon'], title: { en: 'Ocean Helper', id: 'Penolong Laut' } },
    { xp: 320, gift: ['sub:pink'], title: { en: 'Sea Guardian', id: 'Penjaga Samudra' } },
    { xp: 400, gift: ['bg:night', 'sub:sky'], title: { en: 'Master Explorer', id: 'Penjelajah Ulung' } },
  ];
  OX.level = (xp) => { let i = 0; OX.LEVELS.forEach((l, k) => { if (xp >= l.xp) i = k; }); return i; };
  OX.owns = (gift, xp) => { const lv = OX.level(xp == null ? OX.Save.data.xp : xp); return OX.LEVELS.slice(0, lv + 1).some((l) => (l.gift || []).includes(gift)); };
  OX.GIFTS = {
    lamp: { en: 'Explorer Lamp', id: 'Lampu Penjelajah' }, 'sub:mint': { en: 'Mint explorer sub', id: 'Kapal selam hijau mint' }, 'sub:pink': { en: 'Pink explorer sub', id: 'Kapal selam merah muda' },
    'sub:sky': { en: 'Sky-blue explorer sub', id: 'Kapal selam biru langit' }, 'bg:lagoon': { en: 'Sunset Lagoon aquarium', id: 'Akuarium Laguna Senja' }, 'bg:night': { en: 'Starry Night aquarium', id: 'Akuarium Malam Berbintang' },
  };

  /* ---------- aquarium pieces ----------
     w: width as a share of the tank width.  need: a treasure id that unlocks it (none = free). */
  const A = () => OX.Art;
  OX.DECOR = [
    { k: 'coral-branch', w: 0.17, art: () => A().coralBranch('pink'), name: { en: 'Pink coral', id: 'Karang merah muda' } },
    { k: 'coral-orange', w: 0.17, art: () => A().coralBranch('orange'), name: { en: 'Orange coral', id: 'Karang oranye' } },
    { k: 'coral-fan', w: 0.2, art: () => A().coralFan('purple'), name: { en: 'Sea fan', id: 'Kipas laut' } },
    { k: 'coral-brain', w: 0.2, art: () => A().coralBrain('orange'), name: { en: 'Brain coral', id: 'Karang otak' } },
    { k: 'coral-tube', w: 0.2, art: () => A().coralTube(), name: { en: 'Tube coral', id: 'Karang tabung' } },
    { k: 'anemone', w: 0.22, art: () => A().anemone('pink'), name: { en: 'Sea anemone', id: 'Anemon laut' } },
    { k: 'seagrass', w: 0.17, art: () => A().seagrass(), name: { en: 'Seagrass', id: 'Lamun' } },
    { k: 'kelp', w: 0.13, art: () => A().kelp(), name: { en: 'Sea plant', id: 'Tanaman laut' } },
    { k: 'rock', w: 0.16, art: () => A().rock(), name: { en: 'Small rock', id: 'Batu kecil' } },
    { k: 'rock-big', w: 0.3, art: () => A().rock(true), name: { en: 'Big rock', id: 'Batu besar' } },
    { k: 'shells', w: 0.12, art: () => `<img src="art/decor/shells.webp" alt="" draggable="false">`, name: { en: 'Shells', id: 'Kerang' } },
    { k: 't-goldshell', w: 0.11, need: 'goldshell', art: () => A().goldenShell() },
    { k: 't-spiral', w: 0.11, need: 'spiral', art: () => A().spiralShell() },
    { k: 't-pearl', w: 0.09, need: 'pearl', art: () => A().pearl() },
    { k: 't-coin', w: 0.09, need: 'coin', art: () => A().coin() },
    { k: 't-rainbow', w: 0.18, need: 'rainbow', art: () => A().rainbowCoral() },
    { k: 't-gem', w: 0.11, need: 'gem', art: () => A().gem() },
    { k: 't-chest', w: 0.2, need: 'chest', art: () => A().chest() },
    { k: 't-compass', w: 0.13, need: 'compass', art: () => A().compass() },
  ];
  OX.decor = (k) => OX.DECOR.find((d) => d.k === k);
  OX.TANK_BG = [
    { k: 'reef', name: { en: 'Blue Reef', id: 'Karang Biru' } },
    { k: 'lagoon', gift: 'bg:lagoon', name: { en: 'Sunset Lagoon', id: 'Laguna Senja' } },
    { k: 'night', gift: 'bg:night', name: { en: 'Starry Night', id: 'Malam Berbintang' } },
  ];
  OX.TANK_LIGHT = [
    { k: 'day', name: { en: 'Daylight', id: 'Siang' } }, { k: 'gold', name: { en: 'Golden', id: 'Keemasan' } }, { k: 'moon', name: { en: 'Moonlight', id: 'Cahaya bulan' } },
  ];

  /* ---------- "Did you know?" cards ----------
     Short reminders that tie what the child just did to Islam. The references are given so a
     parent or teacher can check them. Please have someone knowledgeable review these before launch. */
  OX.FACTS = {
    clean: { en: 'The Prophet ﷺ taught that removing something harmful from the path is a charity. Picking up litter is like that too.', id: 'Rasulullah ﷺ mengajarkan bahwa menyingkirkan gangguan dari jalan adalah sedekah. Memungut sampah juga seperti itu.' },
    turtle: { en: 'The Prophet ﷺ said there is a reward for kindness to every living creature.', id: 'Rasulullah ﷺ bersabda bahwa berbuat baik kepada setiap makhluk hidup itu berpahala.' },
    feed: { en: 'Allah gives every creature its food. Each animal on the reef finds what is right for it. (Qur\'an 11:6)', id: 'Allah memberi rezeki kepada setiap makhluk. Setiap hewan di terumbu karang menemukan makanan yang tepat untuknya. (QS. Hud: 6)' },
    dive: [
      { en: 'Allah made every living creature from water. (Qur\'an 24:45)', id: 'Allah menciptakan semua makhluk hidup dari air. (QS. An-Nur: 45)' },
      { en: 'Pearls and coral come out of the sea. The Qur\'an mentions them in Surah Ar-Rahman. (55:22)', id: 'Mutiara dan marjan keluar dari laut. Al-Qur\'an menyebutnya dalam Surah Ar-Rahman. (55: 22)' },
      { en: 'Animals live in communities, just like people do. (Qur\'an 6:38)', id: 'Hewan-hewan hidup berkelompok sebagai umat, seperti manusia. (QS. Al-An\'am: 38)' },
      { en: 'Allah made the sea useful for us, with fresh food and beautiful things inside it. (Qur\'an 16:14)', id: 'Allah menundukkan laut untuk kita, dengan makanan segar dan perhiasan di dalamnya. (QS. An-Nahl: 14)' },
      { en: 'If the sea were ink for writing the words of Allah, the sea would run out first. (Qur\'an 18:109)', id: 'Seandainya laut menjadi tinta untuk menulis kalimat-kalimat Allah, laut akan habis lebih dulu. (QS. Al-Kahf: 109)' },
      { en: 'Allah made people caretakers of the earth. Looking after the sea is part of that job. (Qur\'an 6:165)', id: 'Allah menjadikan manusia khalifah di bumi. Menjaga laut adalah bagian dari tugas itu. (QS. Al-An\'am: 165)' },
      { en: 'The Qur\'an reminds us not to be wasteful. Using less plastic is one way. (7:31)', id: 'Al-Qur\'an mengingatkan kita agar tidak berlebih-lebihan. Mengurangi plastik adalah salah satu caranya. (QS. Al-A\'raf: 31)' },
    ],
  };
})();
