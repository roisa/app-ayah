/* Mo Factory – product catalogue (data only).
   Every product has: id, name (EN/ID), category, color, shape, size, difficulty, asset and the
   properties machines sort by. Add a product here and it can be used in any level.
   Fruit and vegetable art is the approved Mo Games icon set (also used in Nur Connect);
   the jelly sweets are drawn by the game (js/game/art.js). */
(function () {
  const MF = window.MF;

  /* Sorting colours: name -> paint colour used on machines and labels. */
  MF.COLORS = {
    red: '#f2453d', yellow: '#ffc928', green: '#2fbf5b', orange: '#ff8a1f',
    purple: '#9b59d0', blue: '#3fa8ff', pink: '#ff5fa8', brown: '#a8733a',
  };
  MF.SHAPES = ['circle', 'square', 'triangle', 'star', 'heart'];
  MF.SIZES = { s: 0.56, m: 0.78, l: 1 };

  const P = {};
  const add = (id, en, idn, category, color, shape, difficulty, juice) =>
    (P[id] = { id, name: { en, id: idn }, category, color, shape, size: 'm', difficulty, asset: 'art/products/' + id + '.webp', juice: juice || MF.COLORS[color] });

  /* World 1 – Happy Fruit Factory */
  add('apple', 'Apple', 'Apel', 'fruit', 'red', 'round', 1, '#e9c46a');
  add('strawberry', 'Strawberry', 'Stroberi', 'fruit', 'red', 'heart', 1, '#f0506e');
  add('cherry', 'Cherry', 'Ceri', 'fruit', 'red', 'round', 1, '#c81e4a');
  add('watermelon', 'Watermelon', 'Semangka', 'fruit', 'red', 'triangle', 2, '#ff5a6e');
  add('pomegranate', 'Pomegranate', 'Delima', 'fruit', 'red', 'round', 2, '#c2185b');
  add('banana', 'Banana', 'Pisang', 'fruit', 'yellow', 'long', 1, '#ffe08a');
  add('lemon', 'Lemon', 'Lemon', 'fruit', 'yellow', 'oval', 1, '#ffe14d');
  add('pineapple', 'Pineapple', 'Nanas', 'fruit', 'yellow', 'oval', 2, '#ffd23f');
  add('avocado', 'Avocado', 'Alpukat', 'fruit', 'green', 'oval', 2, '#a5c95a');
  add('coconut', 'Coconut', 'Kelapa', 'fruit', 'green', 'round', 2, '#f4f4ec');
  add('pear', 'Pear', 'Pir', 'fruit', 'green', 'oval', 2, '#dfe38a');
  add('kiwi', 'Kiwi', 'Kiwi', 'fruit', 'brown', 'oval', 2, '#9bcb3c');
  add('orange', 'Orange', 'Jeruk', 'fruit', 'orange', 'round', 1, '#ff9f1c');
  add('papaya', 'Papaya', 'Pepaya', 'fruit', 'orange', 'oval', 2, '#ff8c42');
  add('mango', 'Mango', 'Mangga', 'fruit', 'orange', 'oval', 2, '#ffb627');
  add('peach', 'Peach', 'Persik', 'fruit', 'orange', 'round', 2, '#ffb38a');
  add('grapes', 'Grapes', 'Anggur', 'fruit', 'purple', 'bunch', 1, '#8e44ad');
  add('fig', 'Fig', 'Buah Tin', 'fruit', 'purple', 'round', 3, '#a0527a');
  add('mangosteen', 'Mangosteen', 'Manggis', 'fruit', 'purple', 'round', 3, '#7b3f8c');

  add('carrot', 'Carrot', 'Wortel', 'vegetable', 'orange', 'long', 1);
  add('broccoli', 'Broccoli', 'Brokoli', 'vegetable', 'green', 'round', 1);
  add('corn', 'Corn', 'Jagung', 'vegetable', 'yellow', 'long', 1);
  add('eggplant', 'Eggplant', 'Terong', 'vegetable', 'purple', 'long', 2);
  add('chili', 'Chili', 'Cabai', 'vegetable', 'red', 'long', 2);
  add('pumpkin', 'Pumpkin', 'Labu', 'vegetable', 'orange', 'round', 2);
  add('potato', 'Potato', 'Kentang', 'vegetable', 'brown', 'oval', 1);
  add('peas', 'Peas', 'Kacang Polong', 'vegetable', 'green', 'long', 2);
  add('lettuce', 'Lettuce', 'Selada', 'vegetable', 'green', 'round', 2);
  add('zucchini', 'Zucchini', 'Zukini', 'vegetable', 'green', 'long', 3);
  add('bell-pepper', 'Bell Pepper', 'Paprika', 'vegetable', 'red', 'round', 2);

  /* Jelly sweets: one product per shape and colour, e.g. "jelly-star-blue". */
  const SHAPE_NAMES = { circle: ['Circle', 'Lingkaran'], square: ['Square', 'Persegi'], triangle: ['Triangle', 'Segitiga'], star: ['Star', 'Bintang'], heart: ['Heart', 'Hati'] };
  const COLOR_NAMES = { red: ['Red', 'Merah'], yellow: ['Yellow', 'Kuning'], green: ['Green', 'Hijau'], orange: ['Orange', 'Oranye'], purple: ['Purple', 'Ungu'], blue: ['Blue', 'Biru'], pink: ['Pink', 'Merah Muda'], brown: ['Brown', 'Cokelat'] };
  MF.SHAPE_NAMES = SHAPE_NAMES; MF.COLOR_NAMES = COLOR_NAMES;
  MF.SHAPES.forEach((sh) => ['red', 'yellow', 'green', 'orange', 'purple', 'blue', 'pink'].forEach((c) => {
    const id = `jelly-${sh}-${c}`;
    P[id] = { id, name: { en: `${COLOR_NAMES[c][0]} ${SHAPE_NAMES[sh][0]} Jelly`, id: `Jeli ${SHAPE_NAMES[sh][1]} ${COLOR_NAMES[c][1]}` }, category: 'sweet', color: c, shape: sh, size: 'm', difficulty: 2, asset: null, jelly: true, juice: MF.COLORS[c] };
  }));

  MF.PRODUCTS = P;

  /* ProductManager: turns the short text used in level data into a full item.
       "apple"       a medium apple            "apple@l"   a big apple (s / m / l)
       "apple#3"     a crate holding 3 apples  "jelly-star-blue"  a blue star jelly          */
  MF.Products = {
    get(id) { return P[id] || null; },
    parse(spec) {
      if (typeof spec !== 'string') return Object.assign({ size: 'm', n: 0, state: 'raw' }, spec);
      const m = /^([a-z-]+?)(?:@([sml]))?(?:#(\d+))?$/.exec(spec);
      if (!m || !P[m[1]]) throw new Error('Unknown product: ' + spec);
      return { p: m[1], size: m[2] || 'm', n: m[3] ? +m[3] : 0, state: 'raw' };
    },
    /* Everything a machine may sort by. */
    attrs(item) {
      const d = P[item.p];
      return { p: item.p, category: d.category, color: d.color, shape: d.shape, size: item.size || 'm', n: item.n || 0, state: item.state || 'raw' };
    },
    name(id) { const d = P[id]; return d ? d.name[MF.i18n.lang] || d.name.en : id; },
    world(id) { const d = P[id]; return d && d.jelly ? 'w1' : 'w1'; },
  };
})();
